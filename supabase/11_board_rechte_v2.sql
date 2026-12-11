-- =====================================================================
-- CDA Competition – Teil 11: Board-Rechte nachgezogen (Dezember 2026)
-- Im Supabase SQL Editor komplett einfügen und „Run“. Mehrfach ausführen ist ok.
-- Ändert nur die Prüffunktion für Boards, keine Daten.
--
-- Neu erlaubt für Boards (alles Dinge, die beim normalen Spielablauf passieren):
--   • beim Aufrufen des nächsten Spiels: Startzeit (t0) und „Schreiber: Freiwillige“ (vol)
--   • beim letzten Spiel des Abends: Endzeit des Abends (t1)
--   • Schreiber-Zählung der Gruppenphase (gw, nur noch von alten Ständen)
-- Weiterhin verboten: Spiele anderer Boards, fertige Ergebnisse, Teilnehmer,
-- Modus, Gruppen, Legs, Abend abschließen. Die Turnierleitung darf weiter alles.
-- =====================================================================

create or replace function public.cda_check_board(o jsonb, n jsonb, bi integer)
returns text language plpgsql immutable set search_path = public as $$
declare
  free_keys text[] := array['matches','boards','last','tick','prevLoser','hl','mid','writes','groups2','phase','summary','cin','ask','t1','gw'];
  wait_keys text[] := array['status','board','legs','writer','a','b','started','t0','vol'];
  k text; j integer; i integer; olen integer; nlen integer; own text; om jsonb; nm jsonb;
begin
  -- Grunddaten (Teilnehmer, Startwerte, Modus, Gruppen …) bleiben unverändert
  if (o - free_keys) is distinct from (n - free_keys) then return 'Grunddaten des Abends'; end if;
  if (o->>'phase') is distinct from (n->>'phase') and not (o->>'phase' = 'running' and n->>'phase' = 'done') then return 'Phase des Abends'; end if;

  -- Einträge je Board: nur das eigene Board, freie Boards dürfen neu belegt werden
  foreach k in array array['boards','prevLoser','cin'] loop
    for j in 0 .. greatest(jsonb_array_length(coalesce(o->k,'[]')), jsonb_array_length(coalesce(n->k,'[]'))) - 1 loop
      continue when j = bi;
      continue when (o->k->j) is not distinct from (n->k->j);
      continue when k = 'boards' and coalesce(o->k->j, 'null'::jsonb) = 'null'::jsonb;
      return 'Board ' || (j + 1);
    end loop;
  end loop;
  if (coalesce(o->'ask','{}') - bi::text) is distinct from (coalesce(n->'ask','{}') - bi::text) then return 'Rückfrage eines anderen Boards'; end if;

  -- Spiele
  own := nullif(o->'boards'->>bi, '');
  olen := jsonb_array_length(coalesce(o->'matches','[]'));
  nlen := jsonb_array_length(coalesce(n->'matches','[]'));
  if nlen < olen then return 'Spiele entfernt'; end if;
  for i in 0 .. olen - 1 loop
    om := o->'matches'->i; nm := n->'matches'->i;
    if (om->>'id') is distinct from (nm->>'id') then return 'Reihenfolge der Spiele'; end if;
    continue when om = nm;
    continue when own is not null and om->>'id' = own;               -- eigenes laufendes Spiel
    if om->>'status' is distinct from 'wait' then return 'Spiel ' || (om->>'id') || ' (anderes Board oder schon beendet)'; end if;
    -- wartendes Spiel: darf nur aufgerufen bzw. mit Siegern aus der Vorrunde besetzt werden
    if (om - wait_keys) is distinct from (nm - wait_keys) then return 'Spiel ' || (om->>'id'); end if;
    if nm->>'status' not in ('wait','live') then return 'Spiel ' || (om->>'id'); end if;
    if exists (select 1 from jsonb_array_elements(coalesce(nm->'legs','[]')) l where jsonb_array_length(coalesce(l->'visits','[]')) > 0) then return 'Spiel ' || (om->>'id'); end if;
  end loop;
  for i in olen .. nlen - 1 loop                                       -- neu angelegte K.-o.-Spiele (ggf. gleich aufgerufen)
    nm := n->'matches'->i;
    if nm->>'status' not in ('wait','live') then return 'neues Spiel'; end if;
    if exists (select 1 from jsonb_array_elements(coalesce(nm->'legs','[]')) l where jsonb_array_length(coalesce(l->'visits','[]')) > 0) then return 'neues Spiel'; end if;
  end loop;
  return null;
end $$;
