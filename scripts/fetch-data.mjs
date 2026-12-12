#!/usr/bin/env node
// Holt Tabellen, Spielpläne und Spielerbilanzen aller CDA-Mannschaften
// aus dem 3K-Portal (2. Bundesliga) und nuLiga (Bezirksligen) und schreibt site/data.json.
//
// Absicherung: Scheitert eine Quelle, bleibt der letzte gute Stand dieser Mannschaft erhalten.
// Fällt eine Quelle länger als 24 Stunden aus, landet sie in .fetch-errors.txt; der Workflow schlägt dann fehl,
// damit GitHub eine Benachrichtigung per E-Mail schickt.

import { readFile, writeFile } from 'node:fs/promises';
import { MiniDocument } from './minidom.mjs';
import { parse3K, parseNuGroup, parseNuTeam, parseNuCup } from './parsers.mjs';

const ROOT = new URL('..', import.meta.url);
const OUT = new URL('site/data.json', ROOT);
const ERR = new URL('.fetch-errors.txt', ROOT);
const API_3K = 'https://backend-ddv.3k-darts.com/2k-backend-ddv/api/v1/frontend/event/';
const UA = 'CDA-Website/1.0 (+https://cda-ev.eu; Vereinsseite Clochard Darter Augsburg)';

const sources = JSON.parse(await readFile(new URL('scripts/sources.json', ROOT), 'utf8'));
let previous = { teams: {} };
try { previous = JSON.parse(await readFile(OUT, 'utf8')); } catch { /* erster Lauf */ }

async function get(url, as = 'json') {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: as === 'json' ? 'application/json' : 'text/html' }, signal: AbortSignal.timeout(45000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (as === 'json') return await res.json();
      // nuLiga liefert je nach Server UTF-8 oder ISO-8859-1 – Zeichensatz aus dem Header übernehmen
      const cs = ((res.headers.get('content-type') || '').match(/charset=([\w-]+)/i) || [, 'utf-8'])[1];
      return new TextDecoder(/8859-1|latin/i.test(cs) ? 'windows-1252' : cs).decode(await res.arrayBuffer());
    } catch (e) {
      if (attempt === 4) throw new Error(`${url}: ${e.message}`);
      await new Promise(r => setTimeout(r, 5000 * attempt));
    }
  }
}
const html = async url => new MiniDocument(await get(url, 'text'));

async function load3K(cfg) {
  const base = API_3K + cfg.eventId;
  const phase = await get(`${base}/phase/${cfg.phaseId}`);
  const rounds = [];
  for (const r of phase.rounds || []) rounds.push(await get(`${base}/phase/${cfg.phaseId}/round/${r.id}`));
  const players = await get(`${base}/player/results?`);
  let stats = null;
  try { stats = await get(`${base}/statistics?`); } catch (e) { console.warn('! 3K-Statistik (Average) nicht abrufbar:', e.message); }
  const res = parse3K(phase, rounds, players, cfg, stats);
  if (!res.table.some(r => r.us)) throw new Error('3K: eigene Mannschaft nicht in der Tabelle gefunden');
  if (!res.matchdays.length) throw new Error('3K: keine Spieltage gefunden');
  return res;
}

async function loadNuLiga(cfg) {
  const { table } = parseNuGroup(await html(cfg.groupUrl), cfg);
  const team = parseNuTeam(await html(cfg.teamUrl), cfg);
  Object.assign(VENUES, team.venues || {});
  if (!table.some(r => r.us)) throw new Error('nuLiga: eigene Mannschaft nicht in der Tabelle gefunden');
  return { table, matches: team.matches, players: team.players };
}

const VENUES = {};
const out = { updated: new Date().toISOString(), season: sources.season, teams: {} };
const errors = [], warnings = [];
// Kurze Aussetzer der Ligaportale (z. B. nuLiga-Zeitüberschreitung) sind normal: Dann bleibt der letzte Stand stehen.
// Eine Fehlermeldung (und damit eine Mail von GitHub) gibt es erst, wenn eine Quelle länger als 24 Stunden ausfällt.
const ALARM_MS = 24 * 3600e3;

for (const [id, cfg] of Object.entries(sources.teams)) {
  try {
    const data = cfg.type === '3k' ? await load3K(cfg) : await loadNuLiga(cfg);
    out.teams[id] = { label: cfg.label, league: cfg.league, source: cfg.type, sourceUrl: cfg.sourceUrl || cfg.groupUrl, fetched: out.updated, ...data };
    console.log(`✓ ${cfg.label}: ${data.table.length} Teams in der Tabelle`);
  } catch (e) {
    const prev = previous.teams && previous.teams[id];
    const failSince = (prev && prev.failSince) || out.updated;
    const longFail = Date.now() - Date.parse(failSince) > ALARM_MS;
    (longFail ? errors : warnings).push(`${cfg.label}: ${e.message}${longFail ? ` (seit ${failSince})` : ''}`);
    console.error(`✗ ${cfg.label}: ${e.message}`);
    if (prev) {
      out.teams[id] = { ...prev, stale: true, failSince };
      console.error(`  → letzter Stand vom ${prev.fetched} bleibt erhalten`);
    }
  }
}

// Pokalwettbewerbe (nuLiga): kompletter Spielplan je Runde, eigene Spiele markiert
const roundKey = r => typeof r === 'number' ? r : { AF: 90, VF: 91, HF: 92, F: 93 }[r] ?? -1;
for (const [id, cfg] of Object.entries(sources.cups || {})) {
  try {
    const { matches, byes } = parseNuCup(await html(cfg.url), cfg);
    matches.forEach(m => { if (m.venue && VENUES[m.venue]) m.venueName = VENUES[m.venue]; });
    // Stand je CDA-Mannschaft: letzte Runde mit Beteiligung
    const ours = {};
    const add = (team, r, st) => { const o = ours[team]; if (!o || roundKey(r) >= roundKey(o.round)) ours[team] = { team, round: r, ...st }; };
    byes.filter(b => b.us).forEach(b => add(b.team, b.round, { status: 'freilos' }));
    matches.filter(m => m.us).forEach(m => {
      const t = /^Clochard Darter Augsburg/.test(m.home) ? m.home : m.away, home = t === m.home;
      if (!m.score) return add(t, m.round, { status: 'offen', opp: home ? m.away : m.home, date: m.date, time: m.time, home });
      const [a, b] = m.score.split(':').map(Number), win = home ? a > b : b > a;
      add(t, m.round, { status: win ? 'weiter' : 'raus', opp: home ? m.away : m.home, score: m.score, home, date: m.date });
    });
    out.cups = out.cups || {};
    out.cups[id] = { label: cfg.label, name: cfg.name, sourceUrl: cfg.url, fetched: out.updated, matches, byes, teams: Object.values(ours) };
    console.log(`✓ ${cfg.label}: ${matches.length} Spiele, ${matches.filter(m => m.us).length} mit CDA`);
  } catch (e) {
    const prev = previous.cups && previous.cups[id];
    const failSince = (prev && prev.failSince) || out.updated;
    const longFail = Date.now() - Date.parse(failSince) > ALARM_MS;
    (longFail ? errors : warnings).push(`${cfg.label}: ${e.message}${longFail ? ` (seit ${failSince})` : ''}`);
    console.error(`✗ ${cfg.label}: ${e.message}`);
    if (prev) { out.cups = out.cups || {}; out.cups[id] = { ...prev, stale: true, failSince }; }
  }
}

// Nur speichern, wenn sich inhaltlich etwas geändert hat – so entstehen keine leeren Commits.
// Einmal pro Kalenderwoche wird trotzdem gespeichert, damit GitHub den Zeitplan
// auch in der Sommerpause nicht wegen Inaktivität abschaltet.
const strip = d => JSON.stringify([d.teams || {}, d.cups || {}].map(g => Object.fromEntries(Object.entries(g).map(([k, t]) => { const { fetched, stale, ...rest } = t; return [k, rest]; }))));
const week = (() => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const y = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return `${d.getUTCFullYear()}-W${String(Math.ceil(((d - y) / 864e5 + 1) / 7)).padStart(2, '0')}`; })();
out.week = week;
const changed = strip(out) !== strip(previous) || previous.week !== week;
if (!errors.length || Object.keys(out.teams).length) {
  if (changed) { await writeFile(OUT, JSON.stringify(out, null, 1) + '\n'); console.log('data.json aktualisiert'); }
  else console.log('Keine inhaltlichen Änderungen');
}
await writeFile(ERR, errors.join('\n'));
for (const w of warnings) console.log(`::warning::Vorübergehend nicht erreichbar, letzter Stand bleibt: ${w}`);
console.log(errors.length ? `${errors.length} Quelle(n) seit über 24 Stunden mit Fehler` : warnings.length ? `${warnings.length} Quelle(n) kurz nicht erreichbar, wird beim nächsten Lauf erneut versucht` : 'Alle Quellen aktuell');
