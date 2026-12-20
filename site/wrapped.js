/* =====================================================================
   CDA Wrapped – eigener Reiter im Grafik-Studio
   Animierte Folien (Reel 9:16) und Standbilder (Beitrag 4:5 / Story)
   in eigenen Designs. Daten kommen aus WF (Jahresrückblick-Folien).
   ===================================================================== */
(function(){
'use strict';
var A=function(){return window.__wrApi||{};};
var GR='#1f8a3b',GB='#2BC653',RD='#e3261b',RD2='#b3161c',CR='#f3efe6',BK='#070a08',GD='#e8c25a';
var F_HEAD='"Anton", "Big Shoulders Display", Impact, sans-serif',F_BIG='"Big Shoulders Display", "Anton", sans-serif',F_TXT='"Archivo", Arial, sans-serif';
var X={theme:'pulse',fmt:'reel',slides:null,off:{},cur:0,play:true,busy:false,url:null,t0:0,raf:0,cache:{},photoImg:{},logo:null,ready:false};

/* ---------- Designs ---------- */
var THEMES=[
  {id:'pulse',label:'Neon Pulse',sub:'Leuchtende Farbwolken in Vereinsfarben'},
  {id:'board',label:'Dartboard',sub:'Riesige Scheibe, dreht sich langsam'},
  {id:'stadion',label:'Flutlicht',sub:'Scheinwerfer, Konfetti, Bühne'},
  {id:'retro',label:'Pop Wrapped',sub:'Knallige Farbflächen, jede Folie anders'},
  {id:'foto',label:'Foto-Duoton',sub:'Vereinsfotos in Grün-Schwarz'}
];
var FOTO={intro:'pyro',zahlen:'tafel',teams:'huddle',buli:'pk_ruecken',siege:'faust',quote:'fokus',avg:'zielen',spiel:'t180',doppel:'handschlag2',masters:'pokal',danke:'prost',outro:'bb_runde'};
var RETRO=[[GR,CR,BK],[CR,GR,RD],[RD,CR,BK],[BK,GB,CR],[GB,BK,CR],[CR,RD,GR],[GR,GD,CR],[RD2,CR,GD],[BK,RD,CR],[CR,BK,GR],[GD,BK,RD],[GR,CR,RD]];

/* ---------- Helfer ---------- */
function clamp(x,a,b){return x<a?a:x>b?b:x;}
function eo(x){x=clamp(x,0,1);return 1-Math.pow(1-x,3);}
function eb(x){x=clamp(x,0,1);var c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);}
function ph(t,s,d){return clamp((t-s)/d,0,1);}
function seeded(n){var s=n*9301+49297;return function(){s=(s*9301+49297)%233280;return s/233280;};}
function deNum(v,dec){return v.toLocaleString('de-DE',{minimumFractionDigits:dec,maximumFractionDigits:dec});}
/* Zahl im Text hochzählen lassen: "77,27" → 0,00 … 77,27; "13 Siege" → 0 Siege … */
function countUp(str,p){str=String(str==null?'':str);var m=str.match(/-?\d+(?:[.,]\d+)?/);if(!m||p>=1)return str;var raw=m[0],dec=(raw.split(',')[1]||raw.split('.')[1]||'').length,v=parseFloat(raw.replace(',','.'));
  return str.replace(raw,deNum(v*eo(p),dec));}
function fit(ctx,txt,font,size,maxW,minS){var s=size;ctx.font=font.replace('%s',s+'px');while(s>(minS||12)&&ctx.measureText(txt).width>maxW){s-=2;ctx.font=font.replace('%s',s+'px');}return s;}
function lines(s){return String(s||'').split('\n').filter(Boolean).map(function(l){return l.split('|');});}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function wrapTxt(ctx,txt,maxW){var w=String(txt).split(' '),o=[],c='';w.forEach(function(x){var t=c?c+' '+x:x;if(ctx.measureText(t).width>maxW&&c){o.push(c);c=x;}else c=t;});if(c)o.push(c);return o;}
function load(src){if(X.photoImg[src]!==undefined)return Promise.resolve(X.photoImg[src]);return new Promise(function(ok){var i=new Image();i.onload=function(){X.photoImg[src]=i;ok(i);};i.onerror=function(){X.photoImg[src]=null;ok(null);};i.src=src;});}
function off(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}

/* ---------- vorberechnete Ebenen (schnell genug fürs Echtzeit-Reel) ---------- */
function grain(){if(X.cache.grain)return X.cache.grain;var c=off(256,256),x=c.getContext('2d'),d=x.createImageData(256,256),r=seeded(7);
  for(var i=0;i<d.data.length;i+=4){var v=Math.floor(r()*255);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=22;}x.putImageData(d,0,0);X.cache.grain=c;return c;}
function boardImg(){if(X.cache.board)return X.cache.board;var S=1400,c=off(S,S),x=c.getContext('2d'),R=S/2;x.translate(R,R);
  var seg=function(r0,r1,cols){for(var i=0;i<20;i++){var a0=(i-.5)/20*Math.PI*2-Math.PI/2,a1=(i+.5)/20*Math.PI*2-Math.PI/2;x.beginPath();x.arc(0,0,r1,a0,a1);x.arc(0,0,r0,a1,a0,true);x.closePath();x.fillStyle=cols[i%2];x.fill();}};
  x.fillStyle='#111';x.beginPath();x.arc(0,0,R,0,7);x.fill();
  seg(R*.70,R*.76,[RD,GR]);seg(R*.45,R*.70,['#151515',CR]);seg(R*.41,R*.45,[RD,GR]);seg(R*.10,R*.41,['#151515',CR]);
  x.fillStyle=GR;x.beginPath();x.arc(0,0,R*.10,0,7);x.fill();x.fillStyle=RD;x.beginPath();x.arc(0,0,R*.045,0,7);x.fill();
  x.strokeStyle='rgba(200,200,200,.55)';x.lineWidth=3;for(var i=0;i<20;i++){var a=(i-.5)/20*Math.PI*2-Math.PI/2;x.beginPath();x.moveTo(Math.cos(a)*R*.10,Math.sin(a)*R*.10);x.lineTo(Math.cos(a)*R*.76,Math.sin(a)*R*.76);x.stroke();}
  [.10,.41,.45,.70,.76].forEach(function(f){x.beginPath();x.arc(0,0,R*f,0,7);x.stroke();});
  x.fillStyle='rgba(255,255,255,.85)';x.font='700 '+Math.round(R*.09)+'px '+F_BIG;x.textAlign='center';x.textBaseline='middle';
  [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5].forEach(function(n,i){var a=i/20*Math.PI*2-Math.PI/2;x.fillText(n,Math.cos(a)*R*.87,Math.sin(a)*R*.87);});
  X.cache.board=c;return c;}
function duo(img,key){if(X.cache['d_'+key])return X.cache['d_'+key];var w=540,h=Math.round(img.height/img.width*540),c=off(w,h),x=c.getContext('2d');x.drawImage(img,0,0,w,h);var d=x.getImageData(0,0,w,h),p=d.data;
  for(var i=0;i<p.length;i+=4){var l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255;l=Math.pow(l,1.15);p[i]=8+l*(48-8)+Math.max(0,l-.75)*400;p[i+1]=14+l*(200-14);p[i+2]=10+l*(80-10)+Math.max(0,l-.75)*300;}
  x.putImageData(d,0,0);X.cache['d_'+key]=c;return c;}

/* ---------- Hintergründe (τ = Sekunden seit Start, für Bewegung) ---------- */
function bg(ctx,W,H,id,idx,tau,still){var th=X.theme;ctx.save();
  if(th==='pulse'){ctx.fillStyle=BK;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
    var B=[[GR,.95,.25,.55,.8],[RD,.6,.75,.45,1.1],[GB,.4,.5,.3,1.4],[RD2,.3,.2,.85,.7]];B.forEach(function(b,i){var ang=tau*.35*b[4]+i*1.7+idx*.9,cx=W*(b[2]+.22*Math.cos(ang)),cy=H*(b[3]+.16*Math.sin(ang*1.3)),r=W*(.55+.08*Math.sin(tau+i));
      var g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,b[0]);g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=.55*b[1];ctx.fillStyle=g;ctx.fillRect(0,0,W,H);});
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;var v=ctx.createLinearGradient(0,0,0,H);v.addColorStop(0,'rgba(0,0,0,.35)');v.addColorStop(.5,'rgba(0,0,0,.1)');v.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);}
  else if(th==='board'){ctx.fillStyle='#0b0d0c';ctx.fillRect(0,0,W,H);var bi=boardImg(),sz=W*1.45,cx=W*(idx%2?.05:.95),cy=H*(.55+.12*((idx%3)-1));ctx.save();ctx.translate(cx,cy);ctx.rotate(tau*.12+idx*.6);ctx.globalAlpha=.8;ctx.drawImage(bi,-sz/2,-sz/2,sz,sz);ctx.restore();
    var g=ctx.createLinearGradient(idx%2?0:W,0,idx%2?W:0,0);g.addColorStop(0,'rgba(7,10,8,.35)');g.addColorStop(.4,'rgba(7,10,8,.86)');g.addColorStop(1,'rgba(7,10,8,.95)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
  else if(th==='stadion'){var g2=ctx.createLinearGradient(0,0,0,H);g2.addColorStop(0,'#0d1a12');g2.addColorStop(1,'#020403');ctx.fillStyle=g2;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
    for(var i=0;i<4;i++){var a=Math.sin(tau*.6+i*1.4+idx)*.35,x0=W*(i<2?-.05:1.05),y0=-H*.05;ctx.save();ctx.translate(x0,y0);ctx.rotate((i<2?-1:1)*(.35+i%2*.18)+a*(i<2?-1:1));var lg=ctx.createLinearGradient(0,0,0,H*1.3);lg.addColorStop(0,i%2?'rgba(43,198,83,.38)':'rgba(255,255,240,.30)');lg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(18,0);ctx.lineTo(W*.32,H*1.3);ctx.lineTo(-W*.32,H*1.3);ctx.closePath();ctx.fill();ctx.restore();}
    ctx.globalCompositeOperation='source-over';var r=seeded(idx+3);for(var k=0;k<70;k++){var px=r()*W,sp=.35+r()*.6,py=((r()*H+tau*sp*260)%(H+60))-30,rot=tau*(1+r()*3)+k;ctx.save();ctx.translate(px+Math.sin(tau*1.3+k)*18,py);ctx.rotate(rot);ctx.fillStyle=[GB,RD,CR,GD][k%4];ctx.globalAlpha=.75;ctx.fillRect(-7,-3.5,14,7);ctx.restore();}
    ctx.globalAlpha=1;var v2=ctx.createRadialGradient(W/2,H*.5,W*.2,W/2,H*.5,H*.8);v2.addColorStop(0,'rgba(0,0,0,0)');v2.addColorStop(1,'rgba(0,0,0,.6)');ctx.fillStyle=v2;ctx.fillRect(0,0,W,H);}
  else if(th==='retro'){var c=RETRO[idx%RETRO.length];ctx.fillStyle=c[0];ctx.fillRect(0,0,W,H);ctx.fillStyle=c[1];var k2=idx%4,m=tau*.5;
    if(k2===0){ctx.beginPath();ctx.arc(W*1.02+Math.sin(m)*20,H*.55,W*.22,0,7);ctx.fill();ctx.fillStyle=c[2];ctx.beginPath();ctx.arc(-W*.02,H*.98+Math.cos(m)*20,W*.26,0,7);ctx.fill();}
    else if(k2===1){ctx.save();ctx.beginPath();ctx.moveTo(W*.55,H);ctx.lineTo(W,H*.62);ctx.lineTo(W,H);ctx.closePath();ctx.clip();for(var s=0;s<14;s++){ctx.save();ctx.translate(W*.85,H*.85);ctx.rotate(-.7);ctx.fillRect(-W,(s*2-14)*44+((m*60)%88),W*2,30);ctx.restore();}ctx.restore();ctx.fillStyle=c[2];ctx.beginPath();ctx.arc(-W*.02,H*.42,W*.1+Math.sin(m)*6,0,7);ctx.fill();}
    else if(k2===2){ctx.beginPath();ctx.arc(W/2,H*1.06,W*.4+Math.sin(m)*12,Math.PI,0);ctx.fill();ctx.fillStyle=c[2];ctx.beginPath();ctx.arc(W/2,H*1.06,W*.22,Math.PI,0);ctx.fill();}
    else{ctx.save();ctx.translate(W*.98,H*.98);ctx.rotate(m*.4);for(var q=0;q<12;q++){ctx.rotate(Math.PI/6);ctx.fillRect(0,-12,W*.45,24);}ctx.restore();ctx.fillStyle=c[2];ctx.beginPath();ctx.arc(-W*.02,H*.5,W*.12,0,7);ctx.fill();}
    var dk=ctx.createLinearGradient(0,0,0,H);dk.addColorStop(0,'rgba(0,0,0,.0)');dk.addColorStop(1,'rgba(0,0,0,.18)');ctx.fillStyle=dk;ctx.fillRect(0,0,W,H);}
  else if(th==='foto'){ctx.fillStyle=BK;ctx.fillRect(0,0,W,H);var pid=FOTO[id]||'bb_runde',im=X.photoImg['studio-bg/'+pid+'.jpg'];
    if(im){var dimg=duo(im,pid),z=1.08+.06*Math.sin(tau*.25),sc=Math.max(W/dimg.width,H/dimg.height)*z,dw=dimg.width*sc,dh=dimg.height*sc;ctx.drawImage(dimg,(W-dw)/2+Math.sin(tau*.2)*20,(H-dh)/2,dw,dh);}
    var fg=ctx.createLinearGradient(0,0,0,H);fg.addColorStop(0,'rgba(4,8,5,.55)');fg.addColorStop(.45,'rgba(4,8,5,.45)');fg.addColorStop(1,'rgba(4,8,5,.88)');ctx.fillStyle=fg;ctx.fillRect(0,0,W,H);}
  ctx.globalAlpha=1;var gp=ctx.createPattern(grain(),'repeat');ctx.save();ctx.translate(still?0:Math.floor(tau*60)%256,still?0:Math.floor(tau*37)%256);ctx.fillStyle=gp;ctx.fillRect(-256,-256,W+512,H+512);ctx.restore();
  ctx.restore();}
function lum(h){h=h.replace('#','');var r=parseInt(h.substr(0,2),16),g=parseInt(h.substr(2,2),16),b=parseInt(h.substr(4,2),16);return (r*299+g*587+b*114)/255000;}
function ink(h){return lum(h)>.55?BK:'#fff';}
function shade(h,f){h=h.replace('#','');var c=[0,2,4].map(function(i){var v=parseInt(h.substr(i,2),16);v=f<0?v*(1+f):v+(255-v)*f;return Math.round(clamp(v,0,255));});return 'rgb('+c.join(',')+')';}
function pal(idx){if(X.theme==='retro'){var c=RETRO[idx%RETRO.length],light=c[0]===CR||c[0]===GD||c[0]===GB;return{fg:light?BK:'#fff',mute:light?'rgba(0,0,0,.62)':'rgba(255,255,255,.75)',acc:c[2]===c[0]?c[1]:c[2],acc2:c[1],card:light?shade(c[0],-.10):shade(c[0],.14),light:light};}
  return{fg:'#fff',mute:'rgba(235,245,238,.74)',acc:X.theme==='stadion'?GD:GB,acc2:RD,card:'rgba(255,255,255,.08)',light:false};}

/* ---------- Kopfzeile: Logo, Titel, Story-Fortschritt ---------- */
function head(ctx,W,H,i,n,P,p){ctx.save();ctx.globalAlpha=eo(p*2);var top=H>1600?120:58,lg=X.logo;
  if(lg){var h=86,w=lg.width/lg.height*h;ctx.drawImage(lg,60,top,w,h);}
  ctx.fillStyle=P.fg;ctx.font='800 30px '+F_TXT;ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillText('CDA WRAPPED',170,top+40);ctx.fillStyle=P.acc;ctx.font='800 30px '+F_TXT;ctx.fillText(X.year,170+ctx.measureText('CDA WRAPPED ').width+0,top+40);
  ctx.fillStyle=P.mute;ctx.font='600 22px '+F_TXT;ctx.fillText('Clochard Darter Augsburg e.V.',170,top+74);
  ctx.textAlign='right';ctx.fillStyle=P.fg;ctx.font='900 34px '+F_BIG;ctx.fillText(String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'),W-60,top+50);
  var bw=(W-120-(n-1)*8)/n;for(var k=0;k<n;k++){ctx.fillStyle=P.light?'rgba(0,0,0,.18)':'rgba(255,255,255,.22)';rr(ctx,60+k*(bw+8),top-34,bw,7,4);ctx.fill();var f=k<i?1:k>i?0:p;if(f>0){ctx.fillStyle=P.light?BK:'#fff';rr(ctx,60+k*(bw+8),top-34,bw*f,7,4);ctx.fill();}}
  ctx.restore();return top+130;}
function foot(ctx,W,H,txt,P,p){if(!txt)return;ctx.save();ctx.globalAlpha=eo(p);ctx.fillStyle=P.mute;ctx.font='800 26px '+F_TXT;ctx.textAlign='center';ctx.letterSpacing='6px';ctx.fillText(String(txt).toUpperCase(),W/2,H-(H>1600?150:70));ctx.restore();}

/* großer Titel mit Echo-Konturen */
function bigTitle(ctx,txt,x,y,size,maxW,P,p,align){ctx.save();var s=fit(ctx,String(txt).toUpperCase(),'%s '+F_HEAD,size,maxW,40);ctx.font=s+'px '+F_HEAD;ctx.textAlign=align||'left';ctx.textBaseline='alphabetic';
  var e=eb(p),dy=(1-e)*80;ctx.globalAlpha=clamp(p*2.5,0,1);
  for(var k=3;k>=1;k--){ctx.strokeStyle=P.acc;ctx.globalAlpha=clamp(p*2.5,0,1)*.22*k/3;ctx.lineWidth=2;ctx.strokeText(String(txt).toUpperCase(),x+k*7*e,y+dy+k*9*e);}
  ctx.globalAlpha=clamp(p*2.5,0,1);ctx.fillStyle=P.fg;ctx.fillText(String(txt).toUpperCase(),x,y+dy);ctx.restore();return s;}
function kicker(ctx,txt,x,y,P,p,align){if(!txt)return;ctx.save();ctx.globalAlpha=eo(p);ctx.font='800 28px '+F_TXT;ctx.textAlign=align||'left';ctx.fillStyle=P.acc;var w=ctx.measureText(String(txt).toUpperCase()).width;
  var dx=(1-eo(p))*-60;ctx.fillText(String(txt).toUpperCase(),x+dx,y);ctx.restore();}

/* Rangliste: Platz 1 groß, Rest als Zeilen */
function photoOf(name){var P=A().PLAYERS||{};var q=P[name];return q&&q.photo?X.photoImg[q.photo]:null;}
function heroList(ctx,W,H,y,f,P,t,still){var L=lines(f.list),top=L[0];if(!top)return;var hasPh=!!photoOf(top[1]);
  var BIGR=H>1600,hy=y+(BIGR?60:20),ph1=ph(t,.35,.7);
  if(hasPh){var im=photoOf(top[1]),pw=W*(BIGR?.46:.42),pH=pw*1.25,px=W-60-pw;ctx.save();ctx.globalAlpha=eo(ph1);var s=.85+.15*eb(ph1);ctx.translate(px+pw/2,hy+pH/2);ctx.scale(s,s);ctx.rotate(-.04*(1-eo(ph1))+.02);
    rr(ctx,-pw/2,-pH/2,pw,pH,28);ctx.save();ctx.clip();ctx.drawImage(im,-pw/2,-pH/2,pw,pH);ctx.restore();ctx.strokeStyle=P.acc;ctx.lineWidth=8;rr(ctx,-pw/2,-pH/2,pw,pH,28);ctx.stroke();ctx.restore();}
  var tw=hasPh?W*.5:W-120;ctx.save();ctx.globalAlpha=eo(ph(t,.5,.5));ctx.fillStyle=P.acc;ctx.font='900 '+(BIGR?150:100)+'px '+F_BIG;ctx.textAlign='left';ctx.fillText('#1',60,hy+(BIGR?140:95));ctx.restore();
  var nm=top[1].split(' ');ctx.save();ctx.globalAlpha=eo(ph(t,.65,.5));ctx.fillStyle=P.fg;var ny=hy+(BIGR?150:100);nm.forEach(function(w,i){var s=fit(ctx,w.toUpperCase(),'%s '+F_HEAD,BIGR?(hasPh?135:156):(hasPh?88:84),tw,40);ctx.font=s+'px '+F_HEAD;ctx.fillText(w.toUpperCase(),60+(1-eo(ph(t,.65+i*.1,.5)))*-80,ny+s);ny+=s+6;});ctx.restore();
  ctx.save();ctx.globalAlpha=eo(ph(t,.9,.4));ctx.fillStyle=P.fg;var KV=BIGR?1.3:.78;ctx.font='900 '+Math.round((hasPh?96:120)*(BIGR?1.35:.78))+'px '+F_BIG;ctx.fillText(still?top[2]:countUp(top[2],ph(t,.9,1.3)),60,ny+(hasPh?100:120)*KV);
  ctx.fillStyle=P.mute;ctx.font='600 30px '+F_TXT;if(top[3])ctx.fillText(top[3],60,ny+(hasPh?150:175)*KV);ctx.restore();
  var ly=Math.max(ny+(hasPh?200:230)*KV,hasPh?hy+pwH()+40:0),rh=BIGR?Math.min(175,(H-ly-250)/Math.max(1,L.length-1)):Math.min(96,(H-ly-130)/Math.max(1,L.length-1));
  function pwH(){return W*(BIGR?.46:.42)*1.25;}
  L.slice(1).forEach(function(r,i){var pp=ph(t,1.3+i*.16,.45);ctx.save();ctx.globalAlpha=eo(pp);var yy=ly+i*rh+(1-eo(pp))*40;ctx.fillStyle=P.card;rr(ctx,60,yy,W-120,rh-14,18);ctx.fill();
    ctx.fillStyle=P.acc;ctx.font='900 52px '+F_BIG;ctx.textAlign='left';ctx.fillText(r[0],86,yy+rh/2+12);ctx.fillStyle=P.fg;var s=fit(ctx,r[1],'700 %s '+F_TXT,36,W*.46,20);ctx.fillText(r[1],160,yy+rh/2-(r[3]?2:-10));
    if(r[3]){ctx.fillStyle=P.mute;ctx.font='500 22px '+F_TXT;ctx.fillText(r[3],160,yy+rh/2+28);}ctx.textAlign='right';ctx.fillStyle=P.fg;ctx.font='900 46px '+F_BIG;ctx.fillText(r[2],W-86,yy+rh/2+14);ctx.restore();});}

/* ---------- Folien ---------- */
var DRAW={
  intro:function(ctx,W,H,f,P,t,still){var cy=H*.5;kicker(ctx,'Clochard Darter Augsburg',W/2,cy-H*.2,P,ph(t,.1,.5),'center');
    var word='WRAPPED';ctx.save();var s=fit(ctx,word,'%s '+F_HEAD,230,W-100,60);ctx.font=s+'px '+F_HEAD;var tw=ctx.measureText(word).width,x0=(W-tw)/2,x=x0;ctx.textAlign='left';
    word.split('').forEach(function(c,i){var p=ph(t,.25+i*.07,.45),e=eb(p);ctx.save();ctx.globalAlpha=clamp(p*3,0,1);ctx.translate(x+ctx.measureText(c).width/2,cy-60);ctx.scale(.4+.6*e,.4+.6*e);ctx.rotate((1-e)*(i%2?.3:-.3));ctx.fillStyle=P.fg;ctx.textAlign='center';ctx.fillText(c,0,0);ctx.restore();x+=ctx.measureText(c).width;});ctx.restore();
    var py=ph(t,1.0,.7);ctx.save();ctx.font='900 '+Math.round(W*.42)+'px '+F_BIG;ctx.textAlign='center';var e2=eb(py);ctx.globalAlpha=clamp(py*2,0,1);ctx.translate(W/2,cy+H*.2);ctx.scale(.6+.4*e2,.6+.4*e2);
    for(var k=4;k>=1;k--){ctx.strokeStyle=k%2?P.acc:P.acc2;ctx.lineWidth=3;ctx.globalAlpha=clamp(py*2,0,1)*.5;ctx.strokeText(X.year,k*9,k*9);}ctx.globalAlpha=clamp(py*2,0,1);ctx.fillStyle=P.acc;ctx.fillText(X.year,0,0);ctx.restore();
    ctx.save();ctx.globalAlpha=eo(ph(t,1.6,.5));ctx.fillStyle=P.fg;ctx.font='700 40px '+F_TXT;ctx.textAlign='center';ctx.fillText(f.sub||'Unser Dartjahr in Zahlen',W/2,cy+H*.27);ctx.restore();
    foot(ctx,W,H,X.fmt==='post'?'Wischen für mehr →':'Unser Jahr. Unsere Zahlen.',P,ph(t,2,.5));},
  zahlen:function(ctx,W,H,f,P,t,still,y){kicker(ctx,f.kicker2,60,y,P,ph(t,.1,.4));bigTitle(ctx,f.title,60,y+135,110,W-120,P,ph(t,.15,.6));
    var by=y+(H>1600?520:420);ctx.save();var p=ph(t,.5,1.4);ctx.font='900 '+(H>1600?360:250)+'px '+F_BIG;ctx.fillStyle=P.acc;ctx.globalAlpha=eo(ph(t,.45,.3));ctx.fillText(still?f.big:countUp(f.big,p),50,by);
    ctx.fillStyle=P.fg;ctx.font='800 44px '+F_TXT;ctx.fillText(f.biglabel||'',60,by+64);ctx.restore();
    var st=[f.s1,f.s2,f.s3].filter(Boolean).map(function(s){return s.split('|');}),sw=(W-120-2*20)/3,sy=by+(H>1600?140:110);
    st.forEach(function(s,i){var pp=ph(t,1.2+i*.15,.45);ctx.save();ctx.globalAlpha=eo(pp);var yy=sy+(1-eo(pp))*50;ctx.fillStyle=P.card;rr(ctx,60+i*(sw+20),yy,sw,150,22);ctx.fill();ctx.fillStyle=P.fg;ctx.font='900 72px '+F_BIG;ctx.textAlign='center';ctx.fillText(still?s[1]:countUp(s[1],ph(t,1.25+i*.15,1)),60+i*(sw+20)+sw/2,yy+82);ctx.fillStyle=P.mute;ctx.font='700 24px '+F_TXT;ctx.fillText(s[0].toUpperCase(),60+i*(sw+20)+sw/2,yy+124);ctx.restore();});
    var L=lines(f.list),ly=sy+(H>1600?260:190),rh=H>1600?Math.min(150,(H-ly-260)/Math.max(1,lines(f.list).length)):70;L.forEach(function(r,i){var m=r[1].match(/(\d+)\s*Spiele\D+(\d+)\s*Siege/),g=m?+m[1]:0,w=m?+m[2]:0,pp=ph(t,1.7+i*.14,.6);ctx.save();ctx.globalAlpha=eo(ph(t,1.6+i*.14,.3));
      var yy=ly+i*rh;ctx.fillStyle=P.fg;ctx.font='800 30px '+F_TXT;ctx.textAlign='left';ctx.fillText(r[0],60,yy+30);ctx.fillStyle=P.mute;ctx.font='600 24px '+F_TXT;ctx.textAlign='right';ctx.fillText(w+' Siege · '+g+' Spiele',W-60,yy+30);
      ctx.fillStyle=P.card;rr(ctx,60,yy+44,W-120,16,8);ctx.fill();ctx.fillStyle=P.acc;rr(ctx,60,yy+44,Math.max(16,(W-120)*(g?w/g:0)*eo(pp)),16,8);ctx.fill();ctx.restore();});
    foot(ctx,W,H,f.slogan,P,ph(t,2.4,.5));},
  teams:function(ctx,W,H,f,P,t,still,y){kicker(ctx,f.kicker2,60,y,P,ph(t,.1,.4));bigTitle(ctx,f.title,60,y+135,120,W-120,P,ph(t,.15,.6));
    var L=lines(f.list),ty=y+(H>1600?230:180),rh=H>1600?(H-ty-330)/L.length:(H-ty-170)/L.length;
    L.forEach(function(r,i){var pp=ph(t,.6+i*.22,.55),e=eb(pp),yy=ty+i*rh;ctx.save();ctx.globalAlpha=clamp(pp*2,0,1);ctx.translate((1-e)*W*.6,0);
      var first=r[0]==='1',ik=ink(P.acc);ctx.fillStyle=first?P.acc:P.card;rr(ctx,60,yy,W-120,rh-22,26);ctx.fill();
      ctx.fillStyle=first?ik:P.acc;ctx.font='900 '+Math.round(rh*.62)+'px '+F_BIG;ctx.textAlign='left';ctx.fillText(r[0]+'.',90,yy+rh*.62);
      ctx.fillStyle=first?ik:P.fg;ctx.font=Math.round(rh*.34)+'px '+F_HEAD;ctx.fillText(r[1].toUpperCase(),90+rh*.75,yy+rh*.42);ctx.font='600 '+Math.round(Math.min(26,rh*.17))+'px '+F_TXT;ctx.fillStyle=first?(ik===BK?'rgba(0,0,0,.7)':'rgba(255,255,255,.8)'):P.mute;
      var sub=r[3]||'';ctx.fillText(sub.length>44?sub.slice(0,43)+'…':sub,90+rh*.75,yy+rh*.42+Math.min(40,rh*.27));
      ctx.textAlign='right';ctx.fillStyle=first?ik:P.fg;ctx.font='900 '+Math.round(rh*.36)+'px '+F_BIG;ctx.fillText(r[2],W-90,yy+rh*.44);ctx.font='700 20px '+F_TXT;ctx.fillText('PUNKTE',W-90,yy+rh*.44+28);ctx.restore();});
    foot(ctx,W,H,f.slogan,P,ph(t,1.8,.5));},
  buli:function(ctx,W,H,f,P,t,still,y){kicker(ctx,f.kicker2,60,y,P,ph(t,.1,.4));bigTitle(ctx,f.title,60,y+135,120,W-120,P,ph(t,.15,.6));
    var L=lines(f.list),cy=y+(H>1600?260:200),cw=(W-120-30)/2;[f.a,f.b].forEach(function(lb,i){ctx.save();ctx.globalAlpha=eo(ph(t,.5+i*.15,.4));ctx.fillStyle=i?P.acc:P.mute;ctx.font='800 30px '+F_TXT;ctx.textAlign='center';ctx.fillText((lb||'').toUpperCase(),60+i*(cw+30)+cw/2,cy);ctx.restore();});
    var rh=H>1600?Math.min(260,(H-cy-300)/L.length):Math.min(170,(H-cy-200)/L.length);L.forEach(function(r,i){var yy=cy+40+i*rh,pp=ph(t,.8+i*.25,.7);ctx.save();ctx.globalAlpha=eo(ph(t,.75+i*.25,.3));ctx.fillStyle=P.mute;ctx.font='800 24px '+F_TXT;ctx.textAlign='center';ctx.fillText(r[0].toUpperCase(),W/2,yy+20);
      [1,2].forEach(function(j){var v=r[j],num=parseFloat(String(v).replace(',','.'))||0,o=parseFloat(String(r[3-j]).replace(',','.'))||0,mx=Math.max(num,o,1),better=r[3]==='low'?num<o:num>o,x=60+(j-1)*(cw+30);
        ctx.fillStyle=P.card;rr(ctx,x,yy+38,cw,rh-60,20);ctx.fill();if(j===2&&better){ctx.fillStyle=P.acc;ctx.globalAlpha=.25+.75*eo(pp);rr(ctx,x,yy+38,cw,rh-60,20);ctx.fill();ctx.globalAlpha=eo(ph(t,.75+i*.25,.3));}
        ctx.fillStyle=j===2&&better?ink(P.acc):P.fg;ctx.font='900 '+Math.round((rh-60)*.6)+'px '+F_BIG;ctx.textAlign='center';ctx.fillText(still||!/^\d+$/.test(v)?v:countUp(v,pp),x+cw/2,yy+38+(rh-60)*.72);});ctx.restore();});
    foot(ctx,W,H,f.slogan,P,ph(t,2.2,.5));},
  list:function(ctx,W,H,f,P,t,still,y){kicker(ctx,f.kicker2,60,y,P,ph(t,.1,.4));bigTitle(ctx,f.title,60,y+135,120,W-120,P,ph(t,.15,.6));heroList(ctx,W,H,y+130,f,P,t,still);foot(ctx,W,H,f.slogan,P,ph(t,2.4,.5));},
  spiel:function(ctx,W,H,f,P,t,still,y){kicker(ctx,f.kicker2,60,y,P,ph(t,.1,.4));bigTitle(ctx,f.title,60,y+135,120,W-120,P,ph(t,.15,.6));
    var im=photoOf(f.biglabel||f.foto),by=y+(H>1600?(im?860:520):400);if(im){var pw=H>1600?W*.5:W*.40,pH=pw*1.25,pp=ph(t,.4,.7);ctx.save();ctx.globalAlpha=eo(pp)*.95;ctx.translate(W-60-pw/2,y+170+pH/2);ctx.rotate(.03);rr(ctx,-pw/2,-pH/2,pw,pH,28);ctx.clip();ctx.drawImage(im,-pw/2,-pH/2,pw,pH);ctx.restore();}
    ctx.save();ctx.globalAlpha=eo(ph(t,.5,.3));ctx.fillStyle=P.acc;var nsz=fit(ctx,f.big,'900 %s '+F_BIG,H>1600?300:250,im&&H<=1600?W*.52:W-110,80);ctx.font='900 '+nsz+'px '+F_BIG;ctx.fillText(still?f.big:countUp(f.big,ph(t,.5,1.5)),50,by);ctx.fillStyle=P.fg;ctx.font='800 34px '+F_TXT;ctx.fillText('AVERAGE',62,by+50);ctx.restore();
    ctx.save();ctx.globalAlpha=eo(ph(t,1.2,.5));var s=fit(ctx,(f.biglabel||'').toUpperCase(),'%s '+F_HEAD,110,W-120,40);ctx.font=s+'px '+F_HEAD;ctx.fillStyle=P.fg;ctx.fillText((f.biglabel||'').toUpperCase(),60,by+60+s+20);ctx.restore();
    var L=lines(f.list),ly=by+(H>1600?250:220),rh=H>1600?Math.min(96,(H-ly-260)/L.length):Math.min(64,(H-ly-120)/L.length);L.forEach(function(r,i){var pp=ph(t,1.6+i*.14,.4);ctx.save();ctx.globalAlpha=eo(pp);var yy=ly+i*rh+(1-eo(pp))*30;ctx.strokeStyle=P.light?'rgba(0,0,0,.2)':'rgba(255,255,255,.2)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(60,yy+rh-12);ctx.lineTo(W-60,yy+rh-12);ctx.stroke();
      ctx.fillStyle=P.mute;ctx.font='700 26px '+F_TXT;ctx.textAlign='left';ctx.fillText(r[0].toUpperCase(),60,yy+rh-30);ctx.fillStyle=P.fg;ctx.font='700 30px '+F_TXT;ctx.textAlign='right';ctx.fillText(r[1],W-60,yy+rh-30);ctx.restore();});
    foot(ctx,W,H,f.slogan,P,ph(t,2.4,.5));},
  doppel:function(ctx,W,H,f,P,t,still,y){kicker(ctx,f.kicker2,60,y,P,ph(t,.1,.4));bigTitle(ctx,f.title,60,y+135,120,W-120,P,ph(t,.15,.6));
    var nm=String(f.sub||'').split(' & '),ny=y+(H>1600?230:180),im=[photoOf(nm[0]),photoOf(nm[1])];
    if(im[0]||im[1]){var pw=H>1600?W*.38:W*.3,pH=pw*1.25;[0,1].forEach(function(i){if(!im[i])return;var pp=ph(t,.4+i*.2,.6);ctx.save();ctx.globalAlpha=eo(pp);ctx.translate(W/2+(i?1:-1)*(pw*.55)+(1-eb(pp))*(i?200:-200),ny+pH/2);ctx.rotate(i?.05:-.05);rr(ctx,-pw/2,-pH/2,pw,pH,26);ctx.save();ctx.clip();ctx.drawImage(im[i],-pw/2,-pH/2,pw,pH);ctx.restore();ctx.strokeStyle=i?P.acc2:P.acc;ctx.lineWidth=7;rr(ctx,-pw/2,-pH/2,pw,pH,26);ctx.stroke();ctx.restore();});ny+=pH+40;}
    ctx.save();ctx.globalAlpha=eo(ph(t,.9,.5));ctx.textAlign='center';var ns=0;nm.forEach(function(n){ns=Math.max(ns,fit(ctx,n.toUpperCase(),'%s '+F_HEAD,84,W-120,30));});ns=Math.min(ns,84);nm.forEach(function(n,i){var s=fit(ctx,n.toUpperCase(),'%s '+F_HEAD,ns,W-120,30);ctx.font=s+'px '+F_HEAD;ctx.fillStyle=P.fg;ctx.fillText(n.toUpperCase(),W/2,ny+ns+i*(ns+80));});ctx.fillStyle=P.acc;ctx.font='900 46px '+F_BIG;ctx.fillText('&',W/2,ny+ns+58);ctx.restore();ny+=ns-84+24;
    var st=[f.s1,f.s2,f.s3].filter(Boolean).map(function(s){return s.split('|');}),sy=ny+(H>1600?250:220),sw=(W-120-40)/3;st.forEach(function(s,i){var pp=ph(t,1.4+i*.15,.45);ctx.save();ctx.globalAlpha=eo(pp);ctx.fillStyle=P.card;rr(ctx,60+i*(sw+20),sy,sw,140,22);ctx.fill();ctx.fillStyle=P.fg;ctx.font='900 64px '+F_BIG;ctx.textAlign='center';ctx.fillText(s[1],60+i*(sw+20)+sw/2,sy+76);ctx.fillStyle=P.mute;ctx.font='700 22px '+F_TXT;ctx.fillText(s[0].toUpperCase(),60+i*(sw+20)+sw/2,sy+114);ctx.restore();});
    if(H>1600){var L=lines(f.list),ly=sy+190;L.slice(0,3).forEach(function(r,i){var pp=ph(t,1.9+i*.14,.4);ctx.save();ctx.globalAlpha=eo(pp)*.95;ctx.fillStyle=P.mute;ctx.font='600 26px '+F_TXT;ctx.textAlign='left';ctx.fillText(r[0]+'. '+r[1],60,ly+i*50);ctx.textAlign='right';ctx.fillText(r[2]+'  '+(r[3]||''),W-60,ly+i*50);ctx.restore();});}
    foot(ctx,W,H,f.slogan,P,ph(t,2.4,.5));},
  danke:function(ctx,W,H,f,P,t,still){var lg=X.logo,cy=H*.42;if(lg){var pp=ph(t,.1,.7),s=eb(pp),h=W*.34,w=lg.width/lg.height*h;ctx.save();ctx.globalAlpha=clamp(pp*2,0,1);ctx.translate(W/2,cy-h*.75);ctx.scale(s,s);ctx.rotate((1-s)*.5);ctx.drawImage(lg,-w/2,-h/2,w,h);ctx.restore();}
    bigTitle(ctx,f.title||'Danke!',W/2,cy+H*.14,230,W-100,P,ph(t,.5,.6),'center');
    ctx.save();ctx.globalAlpha=eo(ph(t,1,.6));ctx.fillStyle=P.fg;ctx.font='600 38px '+F_TXT;ctx.textAlign='center';var ls=wrapTxt(ctx,f.sub||'',W-180),n=still?999:Math.floor(ph(t,1,1.6)*(f.sub||'').length),used=0;
    ls.forEach(function(l,i){var show=l.slice(0,Math.max(0,n-used));used+=l.length+1;ctx.fillText(show,W/2,cy+H*.22+i*52);});ctx.restore();
    ctx.save();var pp2=ph(t,2.2,.5);ctx.globalAlpha=eo(pp2);ctx.fillStyle=P.acc;var tx=(f.slogan||'').toUpperCase();ctx.font='800 40px '+F_TXT;var tw=ctx.measureText(tx).width+70;rr(ctx,(W-tw)/2,H*.8-52,tw,80,40);ctx.fill();ctx.fillStyle=ink(P.acc);ctx.textAlign='center';ctx.fillText(tx,W/2,H*.8+2);ctx.restore();},
  outro:function(ctx,W,H,f,P,t){var lg=X.logo,cy=H*.4;if(lg){var pp=ph(t,.1,.6),h=W*.42,w=lg.width/lg.height*h;ctx.save();ctx.globalAlpha=eo(pp);ctx.translate(W/2,cy);var s=.8+.2*eb(pp)+.02*Math.sin(t*3);ctx.scale(s,s);ctx.drawImage(lg,-w/2,-h/2,w,h);ctx.restore();}
    ctx.save();ctx.textAlign='center';ctx.globalAlpha=eo(ph(t,.6,.5));ctx.fillStyle=P.fg;ctx.font=Math.round(W*.085)+'px '+F_HEAD;ctx.fillText('GOOD DARTS.',W/2,cy+W*.36);ctx.fillStyle=P.acc;ctx.fillText('GOOD PEOPLE.',W/2,cy+W*.36+W*.095);
    ctx.globalAlpha=eo(ph(t,1.2,.5));ctx.fillStyle=P.mute;ctx.font='700 36px '+F_TXT;ctx.fillText('cda-ev.eu · Link in der Bio',W/2,cy+W*.36+W*.2);ctx.fillText('Auf ein starkes '+(+X.year+1)+'! 💚❤️',W/2,cy+W*.36+W*.2+56);ctx.restore();}
};
function slideFn(id){return DRAW[id]||({siege:1,quote:1,avg:1,masters:1}[id]?DRAW.list:DRAW.list);}

/* ---------- Ablauf ---------- */
function slideList(){var all=(A().wsl?A().wsl():[]).filter(function(x){return !X.off[x[0]];});return all;}
function data(id){if(id==='outro')return{};try{return A().WF&&A().WF[id]?A().WF[id]():{};}catch(e){return{};}}
function durOf(id){return id==='intro'?3.4:id==='outro'?3.6:{siege:5,quote:5,avg:5,spiel:5,doppel:5,zahlen:5,teams:4.6,buli:4.8,danke:4.6}[id]||4.4;}
function timeline(){var L=slideList().map(function(x){return{id:x[0],label:x[1]};});if(X.fmt==='reel')L.push({id:'outro',label:'Abspann'});var t=0;L.forEach(function(s){s.t0=t;s.d=durOf(s.id);t+=s.d;});return{L:L,T:t};}
function renderSlide(ctx,W,H,s,i,n,t,still,tau){var f=X.fcache[s.id]||(X.fcache[s.id]=data(s.id)),P=pal(i);bg(ctx,W,H,s.id,i,tau,still);var y=s.id==='intro'||s.id==='danke'||s.id==='outro'?0:head(ctx,W,H,i,n-(X.fmt==='reel'?1:0),P,still?1:clamp(t/s.d,0,1));
  slideFn(s.id)(ctx,W,H,f,P,still?9:t,still,y+(H>1600?40:10));}
/* Übergang: diagonales Farbband in Vereinsfarben */
function wipe(ctx,W,H,p,i){if(p<=0||p>=1)return;ctx.save();var c=[GR,RD,CR][i%3],c2=[RD,CR,GR][i%3],x=(eo(p)*2.4-1.2)*W;ctx.translate(x,0);ctx.rotate(-.18);ctx.fillStyle=c;ctx.fillRect(-W*.35,-H*.2,W*.7,H*1.5);ctx.fillStyle=c2;ctx.fillRect(W*.35,-H*.2,W*.09,H*1.5);ctx.fillRect(-W*.44,-H*.2,W*.05,H*1.5);ctx.restore();}
function frame(ctx,W,H,T,TL){var L=TL.L,i=0;while(i<L.length-1&&T>=L[i].t0+L[i].d)i++;var s=L[i],t=T-s.t0;renderSlide(ctx,W,H,s,i,L.length,t,false,T);
  var tr=.42,end=s.t0+s.d;if(i<L.length-1&&T>end-tr){wipe(ctx,W,H,(T-(end-tr))/(tr*2),i);}if(i>0&&t<tr){wipe(ctx,W,H,.5+t/(tr*2),i-1);}
  if(T<.35){ctx.fillStyle='rgba(0,0,0,'+(1-T/.35)+')';ctx.fillRect(0,0,W,H);}if(T>TL.T-.5){ctx.fillStyle='rgba(0,0,0,'+clamp((T-(TL.T-.5))/.5,0,1)+')';ctx.fillRect(0,0,W,H);}}

/* ---------- Vorbereitung: Schriften, Logo, Fotos ---------- */
function prep(){X.year=A().wYear?A().wYear():String(new Date().getFullYear());X.fcache={};
  var fonts=document.fonts?Promise.all(['900 100px "Big Shoulders Display"','100px "Anton"','700 40px "Archivo"','800 40px "Archivo"','600 30px "Archivo"'].map(function(f){return document.fonts.load(f).catch(function(){});})):Promise.resolve();
  var ims=[load('logo.png').then(function(i){X.logo=i;})];Object.keys(FOTO).forEach(function(k){ims.push(load('studio-bg/'+FOTO[k]+'.jpg'));});
  var P=A().PLAYERS||{};slideList().forEach(function(x){var f=data(x[0]);X.fcache[x[0]]=f;var names=[];lines(f.list).forEach(function(r){names.push(r[1]);});if(f.biglabel)names.push(f.biglabel);if(f.sub)String(f.sub).split(' & ').forEach(function(n){names.push(n);});
    names.forEach(function(n){var q=P[n];if(q&&q.photo)ims.push(load(q.photo));});});
  return Promise.all([fonts].concat(ims)).then(function(){X.ready=true;});}

/* ---------- Ansicht ---------- */
function el(id){return document.getElementById(id);}
function view(){var v=el('wrv');if(!v)return;var TL=timeline();
  var thumbs=TL.L.map(function(s,i){return '<button type="button" class="wr-th'+(X.cur===i?' on':'')+'" data-wi="'+i+'"><canvas width="216" height="'+(X.fmt==='reel'||X.fmt==='story'?384:270)+'"></canvas><span>'+(i+1)+'. '+s.label+'</span></button>';}).join('');
  var all=(A().wsl?A().wsl():[]);
  v.innerHTML='<div class="wr-wrap"><div class="wr-side"><h2 style="margin:0 0 4px">🎁 CDA Wrapped '+X.year+'</h2><p class="hint" style="margin:0 0 12px">Eigene Designs für den Jahresrückblick: als Reel mit Animation oder als Beitrag (Karussell) und Story.</p>'+
    '<label class="f">Format</label><div class="seg wr-seg">'+[['reel','🎬 Reel (animiert)'],['post','🖼️ Beitrag 4:5'],['story','📱 Story 9:16']].map(function(x){return '<button type="button" data-wf="'+x[0]+'" aria-pressed="'+(X.fmt===x[0])+'">'+x[1]+'</button>';}).join('')+'</div>'+
    '<label class="f">Design</label><div class="wr-themes">'+THEMES.map(function(t){return '<button type="button" data-wt="'+t.id+'" aria-pressed="'+(X.theme===t.id)+'"><canvas width="120" height="150"></canvas><b>'+t.label+'</b><span>'+t.sub+'</span></button>';}).join('')+'</div>'+
    '<label class="f">Folien</label><div class="wr-sl">'+all.map(function(x){return '<label><input type="checkbox" data-ws="'+x[0]+'"'+(X.off[x[0]]?'':' checked')+'> '+x[1]+'</label>';}).join('')+'</div>'+
    '<div class="wr-act">'+(X.fmt==='reel'?'<button type="button" class="pbtn" id="wrRec">🎬 Reel erstellen (ca. '+Math.round(TL.T)+' s)</button>':'<button type="button" class="pbtn" id="wrZip">⬇️ Alle '+TL.L.length+' Bilder als ZIP</button><button type="button" class="btn" id="wrShare">📤 Teilen</button>')+'</div><p class="hint" id="wrStat"></p><div id="wrOut"></div>'+
    '<label class="f">Bildunterschrift</label><textarea id="wrCap" rows="12" style="width:100%"></textarea><div class="wr-act"><button type="button" class="btn" id="wrCopy">Kopieren</button><button type="button" class="btn" id="wrNew">🎲 Neue Variante</button><button type="button" class="btn" id="wrAI">✨ Text für Claude kopieren</button></div>'+
    (X.fmt==='reel'?'<p class="hint">Tipp: In Instagram beim Hochladen einen angesagten Song dazulegen – das Reel ist auf schnelle Schnitte ausgelegt (ein Wechsel alle 4–5 Sekunden).</p>':'')+
    '</div><div class="wr-main"><div class="wr-stage"><canvas id="wrCv"></canvas><button type="button" class="btn small" id="wrPlay">'+(X.play?'⏸ Pause':'▶ Abspielen')+'</button></div><div class="wr-strip">'+thumbs+'</div></div></div>';
  var cv=el('wrCv'),dims=size();cv.width=dims[0]/2;cv.height=dims[1]/2;
  v.querySelectorAll('[data-wf]').forEach(function(b){b.onclick=function(){X.fmt=b.getAttribute('data-wf');X.cur=0;view();};});
  v.querySelectorAll('[data-wt]').forEach(function(b){b.onclick=function(){X.theme=b.getAttribute('data-wt');X.cache.board=X.cache.board;view();};});
  v.querySelectorAll('[data-ws]').forEach(function(b){b.onchange=function(){X.off[b.getAttribute('data-ws')]=!b.checked;X.cur=0;view();};});
  v.querySelectorAll('[data-wi]').forEach(function(b){b.onclick=function(){X.cur=+b.getAttribute('data-wi');X.t0=performance.now()-TL.L[X.cur].t0*1000;v.querySelectorAll('.wr-th').forEach(function(x){x.classList.toggle('on',x===b);});if(!X.play)still();};});
  el('wrPlay').onclick=function(){X.play=!X.play;this.textContent=X.play?'⏸ Pause':'▶ Abspielen';if(X.play)loop();else still();};
  if(el('wrRec'))el('wrRec').onclick=record;if(el('wrZip'))el('wrZip').onclick=function(){exportImgs('zip');};if(el('wrShare')){el('wrShare').onclick=shareNow;prerender();}
  el('wrCopy').onclick=function(){copy(el('wrCap').value,this);};el('wrNew').onclick=function(){X.capSeed=(X.capSeed||0)+1;el('wrCap').value=caption();};el('wrAI').onclick=function(){copy(aiText(),this);};
  el('wrCap').value=caption();
  /* Vorschaubilder */
  var tw=document.querySelectorAll('.wr-th canvas');TL.L.forEach(function(s,i){var c=tw[i];if(!c)return;stillTo(c,s,i,TL);});
  document.querySelectorAll('.wr-themes canvas').forEach(function(c,i){var keep=X.theme;X.theme=THEMES[i].id;var x=c.getContext('2d');x.save();x.scale(c.width/1080,c.height/1350);bg(x,1080,1350,'zahlen',1,2,true);x.fillStyle=pal(1).acc;x.font='900 420px '+F_BIG;x.fillText(X.year.slice(2),90,900);x.restore();X.theme=keep;});
  X.t0=performance.now()-((TL.L[X.cur]||{t0:0}).t0*1000);if(X.play)loop();else still();}
function size(){return X.fmt==='post'?[1080,1350]:[1080,1920];}
function stillTo(c,s,i,TL){var d=size(),x=c.getContext('2d');x.save();x.scale(c.width/d[0],c.height/d[1]);renderSlide(x,d[0],d[1],s,i,TL.L.length,s.d,true,2);x.restore();}
function still(){var cv=el('wrCv');if(!cv)return;var TL=timeline(),s=TL.L[X.cur];if(!s)return;stillTo(cv,s,X.cur,TL);}
function loop(){cancelAnimationFrame(X.raf);var cv=el('wrCv');if(!cv||!X.play)return;var x=cv.getContext('2d'),TL=timeline(),d=size();
  if(X.fmt!=='reel'){/* Beitrag/Story: Folie animiert sich ein und bleibt stehen */}
  var step=function(){if(!el('wrCv')||!X.play||el('wrv').hidden){return;}var T=(performance.now()-X.t0)/1000;if(X.fmt!=='reel'){var s=TL.L[X.cur];if(!s)return;var tt=Math.min(T-s.t0,s.d);x.save();x.scale(cv.width/d[0],cv.height/d[1]);renderSlide(x,d[0],d[1],s,X.cur,TL.L.length,tt,false,T);x.restore();if(T-s.t0>s.d+1.2){X.t0=performance.now()-s.t0*1000;}}
    else{if(T>TL.T){X.t0=performance.now();T=0;}x.save();x.scale(cv.width/d[0],cv.height/d[1]);frame(x,d[0],d[1],T,TL);x.restore();
      var i=0;while(i<TL.L.length-1&&T>=TL.L[i].t0+TL.L[i].d)i++;if(i!==X.cur){X.cur=i;document.querySelectorAll('.wr-th').forEach(function(b,k){b.classList.toggle('on',k===i);});}}
    X.raf=requestAnimationFrame(step);};X.raf=requestAnimationFrame(step);}
function stat(t){var s=el('wrStat');if(s)s.textContent=t;}
function copy(t,b){var o=b.textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='✅ Kopiert';setTimeout(function(){b.textContent=o;},1800);}).catch(function(){window.prompt('Zum Kopieren markieren:',t);});}

/* ---------- Export ---------- */
function exportImgs(how){if(X.busy)return;X.busy=true;var TL=timeline(),d=size(),c=off(d[0],d[1]),x=c.getContext('2d'),files=[],ch=Promise.resolve();stat('Bilder werden erstellt …');
  TL.L.forEach(function(s,i){ch=ch.then(function(){renderSlide(x,d[0],d[1],s,i,TL.L.length,s.d,true,2);return new Promise(function(ok){c.toBlob(function(b){files.push({n:'CDA-Wrapped-'+X.year+'-'+String(i+1).padStart(2,'0')+'.png',b:b});ok();},'image/png');});});});
  ch.then(function(){X.busy=false;
    return Promise.all(files.map(function(f){return f.b.arrayBuffer().then(function(a){return{n:f.n,u:new Uint8Array(a)};});})).then(function(fs){var z=A().zipBlob?A().zipBlob(fs):null;if(!z){stat('ZIP nicht möglich');return;}var a=document.createElement('a');a.href=URL.createObjectURL(z);a.download='CDA-Wrapped-'+X.year+(X.fmt==='story'?'-Story':'-Karussell')+'.zip';document.body.appendChild(a);a.click();a.remove();stat('✅ '+files.length+' Bilder gespeichert – in Instagram als Karussell in dieser Reihenfolge hochladen.');});})
  .catch(function(e){X.busy=false;stat('Fehler: '+e.message);});}
/* Teilen (iPhone/Android): Bilder vorher fertig erzeugen, damit das Teilen direkt beim Tippen startet –
   sonst bietet iOS Instagram nicht an. Ohne Text teilen (mit Text fehlt Instagram oft); die Bildunterschrift kommt in die Zwischenablage. */
function pkey(){return X.fmt+'|'+X.theme+'|'+timeline().L.map(function(s){return s.id;}).join(',');}
function prerender(){var k=pkey();if(X.pre&&X.pre.k===k)return;var my={k:k,files:null};X.pre=my;var b=el('wrShare');if(b){b.disabled=true;b.textContent='⏳ Bilder werden vorbereitet …';}
  var TL=timeline(),d=size(),c=off(d[0],d[1]),x=c.getContext('2d'),out=[],i=0;
  var next=function(){if(X.pre!==my)return;if(i>=TL.L.length){my.files=out;var bb=el('wrShare');if(bb&&pkey()===k){bb.disabled=false;bb.textContent='📤 Teilen (Instagram)';}return;}
    var s=TL.L[i];renderSlide(x,d[0],d[1],s,i,TL.L.length,s.d,true,2);var n='CDA-Wrapped-'+X.year+'-'+String(i+1).padStart(2,'0')+'.jpg';c.toBlob(function(bl){out.push(new File([bl],n,{type:'image/jpeg'}));i++;setTimeout(next,30);},'image/jpeg',.93);};next();}
function shareNow(){var p=X.pre;if(!p||!p.files||p.k!==pkey()){prerender();stat('Bilder werden noch vorbereitet – gleich nochmal tippen.');return;}
  var cap=el('wrCap')?el('wrCap').value:'';try{if(navigator.clipboard)navigator.clipboard.writeText(cap).catch(function(){});}catch(e){}
  if(!(navigator.canShare&&navigator.canShare({files:p.files}))){stat('Teilen geht in diesem Browser nicht – bitte „Alle Bilder als ZIP“ nutzen.');return;}
  navigator.share({files:p.files}).then(function(){stat('✅ Geteilt. Die Bildunterschrift liegt in der Zwischenablage – in Instagram einfach einfügen.');}).catch(function(e){if(e&&e.name!=='AbortError')stat('Teilen hat nicht geklappt ('+e.message+').');});}
function mime(){if(A().rMime)return A().rMime();var c=['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp9','video/webm'];for(var i=0;i<c.length;i++)if(window.MediaRecorder&&MediaRecorder.isTypeSupported(c[i]))return c[i];return '';}
function record(){if(X.busy)return;if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){stat('Dieser Browser kann keine Videos aufnehmen – bitte Chrome, Edge oder Safari (aktuell) verwenden.');return;}
  X.busy=true;X.play=false;cancelAnimationFrame(X.raf);var TL=timeline(),W=1080,H=1920,c=off(W,H),x=c.getContext('2d'),m=mime(),st=c.captureStream(30),rec=new MediaRecorder(st,m?{mimeType:m,videoBitsPerSecond:10e6}:{videoBitsPerSecond:10e6}),chunks=[];
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};var prev=el('wrCv'),px=prev.getContext('2d');frame(x,W,H,0,TL);rec.start(250);var t0=performance.now(),btn=el('wrRec');if(btn)btn.disabled=true;
  var step=function(){var T=(performance.now()-t0)/1000;if(T>TL.T+.2){rec.stop();return;}frame(x,W,H,Math.min(T,TL.T),TL);if(prev){px.drawImage(c,0,0,prev.width,prev.height);}stat('🎬 Aufnahme läuft … '+Math.min(100,Math.round(T/TL.T*100))+' % – Tab bitte offen lassen');requestAnimationFrame(step);};requestAnimationFrame(step);
  rec.onstop=function(){X.busy=false;if(btn)btn.disabled=false;var b=new Blob(chunks,{type:(rec.mimeType||m||'video/webm').split(';')[0]}),mp4=/mp4/.test(b.type),nm='CDA-Wrapped-'+X.year+'-Reel'+(mp4?'.mp4':'.webm');if(X.url)URL.revokeObjectURL(X.url);X.url=URL.createObjectURL(b);
    el('wrOut').innerHTML='<video src="'+X.url+'" controls playsinline style="width:100%;max-width:320px;border-radius:12px;margin:8px 0"></video><div class="wr-act"><a class="pbtn" href="'+X.url+'" download="'+nm+'">⬇️ Reel speichern</a><button type="button" class="btn" id="wrVShare">📤 Teilen</button></div>'+(mp4?'':'<p class="hint">Dieser Browser speichert WebM. Instagram nimmt MP4 am zuverlässigsten – am besten in Chrome/Edge (Windows/Mac) oder Safari aufnehmen.</p>');
    el('wrVShare').onclick=function(){var f=new File([b],nm,{type:b.type});if(navigator.canShare&&navigator.canShare({files:[f]})){try{navigator.clipboard&&navigator.clipboard.writeText(el('wrCap').value).catch(function(){});}catch(e){}navigator.share({files:[f]}).catch(function(){});}else stat('Teilen geht in diesem Browser nicht – bitte speichern.');};
    stat('✅ Reel fertig ('+Math.round(TL.T)+' s).');X.play=true;loop();};}

/* ---------- Bildunterschrift ---------- */
function caption(){var R=seeded(7+(X.capSeed||0)*13),one=function(a){return a[Math.floor(R()*a.length)];},y=X.year,g=function(id){return X.fcache[id]||data(id);},top=function(id){var L=lines(g(id).list);return L[0]||null;};
  var z=g('zahlen'),te=g('teams'),si=top('siege'),qu=top('quote'),av=top('avg'),sp=g('spiel'),dp=g('doppel');
  var L=[one(['🎁🎯 CDA WRAPPED '+y+' – UNSER DARTJAHR IN ZAHLEN! 🎯🎁','🔥 DAS WAR '+y+'! Unser CDA Wrapped ist da 🎁','💚❤️ CDA WRAPPED '+y+' – was für ein Jahr! 🎯']),''];
  L.push(one([X.fmt==='reel'?'Lehnt euch zurück und schaut, was wir dieses Jahr gerissen haben 👀👇':'Wischt euch durch unser Jahr 👉 – es lohnt sich!','Siege, Rekorde, Helden: Hier kommt der Rückblick auf ein verrücktes Dartjahr 🚀','Zeit für Zahlen! Was '+y+' bei uns passiert ist, passt kaum in einen Beitrag 😅👇']),'');
  if(z.big)L.push('✅ '+z.big+' Siege in '+((z.s1||'').split('|')[1]||'')+' Ligaspielen – '+(z.slogan||''));
  var t1=lines(te.list).filter(function(r){return r[0]==='1';});if(t1.length)L.push('🥇 '+t1.map(function(r){return r[1];}).join(' & ')+' an der Tabellenspitze'+(/ungeschlagen/.test(te.list)?' – die Erste sogar ungeschlagen!':'!'));
  if(si)L.push('💪 Siegmaschine: '+si[1]+' mit '+si[2]);if(qu)L.push('🎯 Beste Quote: '+qu[1]+' mit '+qu[2]);if(av)L.push('📈 Bester Average: '+av[1]+' ('+av[2]+')');
  if(sp&&sp.big)L.push('🤯 Spiel des Jahres: '+sp.biglabel+' mit '+sp.big+' Average');if(dp&&dp.sub)L.push('🤝 Doppel des Jahres: '+dp.sub);
  L.push('',one(['Danke an alle Spielerinnen und Spieler, Fans, Helfer und Partner – ihr macht diesen Verein aus! 🙌','Ohne euch wäre das alles nichts: DANKE an Team, Fans und Partner! 🙏💚❤️','Danke für jeden Wurf, jedes Bier und jeden Jubel – auf ein starkes '+(+y+1)+'! 🍻']),'');
  L.push(one(['Wer war euer Highlight des Jahres? Ab in die Kommentare! 👇','Markiert euren Doppelpartner des Jahres 👇','Welche Zahl hat euch am meisten überrascht? 👇']),'','🔗 Alle Ergebnisse und Statistiken: Link in der Bio','','GOOD DARTS. GOOD PEOPLE. 🎯','','#ClochardDarterAugsburg #CDAWrapped #Darts #Steeldarts #DartsAugsburg');
  return L.join('\n');}
function aiText(){var TL=timeline(),L=['Schreib mir bitte eine Instagram-Bildunterschrift für unseren Jahresrückblick „CDA Wrapped '+X.year+'“ (Steeldart-Verein Clochard Darter Augsburg e.V.). Format: '+(X.fmt==='reel'?'Reel (animiert)':X.fmt==='post'?'Karussell-Beitrag':'Story')+' mit '+TL.L.length+' Folien.',''];
  TL.L.forEach(function(s,i){var f=X.fcache[s.id]||{};L.push('Folie '+(i+1)+' – '+s.label+':');Object.keys(f).filter(function(k){return k[0]!=='_'&&f[k];}).forEach(function(k){L.push('  '+k+': '+String(f[k]).split('\n').join(' | '));});});
  L.push('','Bitte: 3 Varianten (mitreißend, locker, kurz), Emojis gezielt, genau 5 Hashtags, Links nicht klickbar → „Link in der Bio“, nur Namen und Zahlen von oben verwenden.');return L.join('\n');}

/* ---------- Einbau ins Studio ---------- */
function css(){if(el('wrcss'))return;var s=document.createElement('style');s.id='wrcss';s.textContent=
  '.wr-wrap{display:grid;grid-template-columns:minmax(280px,380px) 1fr;gap:22px;align-items:start}@media(max-width:860px){.wr-wrap{grid-template-columns:1fr}}'+
  '.wr-seg{display:flex;flex-wrap:wrap;gap:6px}.wr-seg button{flex:1}'+
  '.wr-themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.wr-themes button{display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:12px;border:2px solid transparent;background:rgba(255,255,255,.04);color:inherit;text-align:left;cursor:pointer}.wr-themes button[aria-pressed=true]{border-color:#2BC653}.wr-themes canvas{width:100%;border-radius:8px;aspect-ratio:4/5}.wr-themes b{font-size:.86rem}.wr-themes span{font-size:.7rem;opacity:.7;line-height:1.25}'+
  '.wr-sl{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:.88rem}.wr-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}'+
  '.wr-stage{position:sticky;top:8px;display:flex;flex-direction:column;align-items:center;gap:8px}.wr-stage .btn{flex:none;height:auto;align-self:center}.wr-stage canvas{width:min(100%,420px);border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.45);background:#000}'+
  '.wr-strip{display:flex;gap:8px;overflow-x:auto;padding:12px 2px}.wr-th{flex:0 0 96px;display:flex;flex-direction:column;gap:4px;background:none;border:2px solid transparent;border-radius:10px;padding:3px;color:inherit;cursor:pointer;font-size:.68rem;text-align:left}.wr-th canvas{width:100%;border-radius:7px}.wr-th.on{border-color:#2BC653}';
  document.head.appendChild(s);}
function install(){var nav=el('vtabs');if(!nav||el('wrtab'))return;css();var b=document.createElement('button');b.type='button';b.id='wrtab';b.setAttribute('data-view','x');b.setAttribute('aria-pressed','false');b.textContent='🎁 Wrapped';var r=nav.querySelector('[data-view="r"]');nav.insertBefore(b,r?r.nextSibling:null);
  var sec=document.createElement('section');sec.className='statsv';sec.id='wrv';sec.hidden=true;var rv=el('reelv');rv.parentNode.insertBefore(sec,rv.nextSibling);
  nav.addEventListener('click',function(e){var x=e.target.closest('[data-view]');if(!x)return;var on=x.getAttribute('data-view')==='x';sec.hidden=!on;if(on){['statsv','profv','gegv','wav','apv','hpv','memv','reelv','app'].forEach(function(id){var n=el(id);if(n)n.hidden=true;});open();}else{cancelAnimationFrame(X.raf);}});}
function open(){var v=el('wrv');if(!A().DATA){v.innerHTML='<p class="hint">Daten werden geladen …</p>';setTimeout(open,600);return;}if(A().ligaLoad)try{A().ligaLoad();}catch(e){}
  v.innerHTML='<p class="hint">Designs werden vorbereitet …</p>';(A().LIGAP||Promise.resolve()).then(function(){return prep();}).then(view);}
window.cdaWrapped={open:open,X:X,
  _still:function(theme,fmt,i,t){X.theme=theme;X.fmt=fmt;var TL=timeline(),d=size(),c=off(d[0],d[1]),x=c.getContext('2d'),s=TL.L[i];if(t==null)renderSlide(x,d[0],d[1],s,i,TL.L.length,s.d,true,2);else frame(x,d[0],d[1],s.t0+t,TL);return c.toDataURL('image/jpeg',.85);},
  _n:function(fmt){X.fmt=fmt;return timeline().L.length;}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
