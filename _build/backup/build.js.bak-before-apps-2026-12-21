// Builds index.html for cascadeshul.org from site.json.
// Hebrew lettering is drawn as outlines from his FbForma (the logo's own font),
// so no font file is ever put on the web.
// Run:  NODE_PATH=C:/Users/User/tzetlach-sheren/node_modules node _build/build.js
const fs = require('fs');
const path = require('path');
const lib = require('C:/Users/User/tzetlach-sheren/lib.js');

const ROOT = path.join(__dirname, '..');
const site = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.json'), 'utf8'));

const BROWN = '#3E3210', GOLD = '#9A8424';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// one fixed line box per size, so every title sits on the same baseline
function heb(t, { weight = 'medium', size = 40, fill = BROWN, latin = false, tracking = 0, cls = '' } = {}) {
  const w = lib.width(t, weight, size, { rtl: !latin, tracking });
  const top = -0.62 * size, h = 0.92 * size;
  const p = lib.text(t, { x: 0, y: 0, weight, size, fill, align: 'left', rtl: !latin, tracking });
  return `<svg class="${cls}" role="img" aria-label="${esc(t)}" viewBox="${-2} ${top.toFixed(1)} ${(w + 4).toFixed(1)} ${h.toFixed(1)}" style="aspect-ratio:${((w + 4) / h).toFixed(4)}">${p}</svg>`;
}

const ICONS = {
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  locker: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.6"/><path d="M12 3.5v17M7 7h2.5M14.5 7H17M7 9h2.5M14.5 9H17M10 13.5v2M14 13.5v2"/>',
  bill: '<path d="M7 3.5h10v17l-2.5-1.6-2.5 1.6-2.5-1.6L7 20.5z"/><path d="M9.5 8h5M9.5 11h5M9.5 14h3"/>',
  drop: '<path d="M12 3.5c3.2 4 5.5 7.1 5.5 10a5.5 5.5 0 0 1-11 0c0-2.9 2.3-6 5.5-10z"/><path d="M9.6 14.2a2.6 2.6 0 0 0 2.4 2.4"/>',
  cup: '<path d="M7 4h10c0 4.6-2.2 7.6-5 7.6S7 8.6 7 4z"/><path d="M12 11.6V18M8.5 20.5h7M9.5 18h5"/>',
  scissors: '<circle cx="7" cy="7" r="2.6"/><circle cx="7" cy="17" r="2.6"/><path d="M9.1 8.6 19.5 17.5M9.1 15.4 19.5 6.5"/>',
  heart: '<path d="M12 19.5s-7-4.3-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.2-7 9.5-7 9.5z"/>',
  chat: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4 3.5v-3.5h-.5a2 2 0 0 1-2-2z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
  office: '<path d="M5 20.5V5.5l7-2 7 2v15"/><path d="M3.5 20.5h17M9 8.5h1.5M13.5 8.5H15M9 12h1.5M13.5 12H15M9 15.5h1.5M13.5 15.5H15"/>',
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;


const soonTag = heb('בקרוב', { weight: 'medium', size: 40, fill: GOLD, cls: 'soon-he' });
const tileHtml = (t) => {
  const live = t.status === 'live' && t.href;
  const title = heb(t.title, { weight: 'medium', size: 40, latin: !!t.latin, cls: 'tt' + (t.latin ? ' lat' : '') });
  const inner = `<span class="ibox">${icon(t.icon)}</span>
      <span class="txt">${title}<span class="en">${esc(t.en)}</span></span>
      ${live ? '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5 9 12l5.5 5.5"/></svg>' : t.status === 'info' ? '' : `<span class="soon">${soonTag}</span>`}`;
  const card = live
    ? `<a class="tile" href="${esc(t.href)}">${inner}</a>`
    : t.status === 'info' ? `<div class="tile">${inner}</div>` : `<div class="tile off" aria-disabled="true">${inner}</div>`;
  if (!t.sms) return card;
  const m = t.sms;
  const feed = t.feed ? `<div class="feed" data-src="${esc(t.feed)}" data-strip="${esc(t.feedStrip || '')}" hidden></div>` : '';
  return `<div class="card">${card}${feed}
      <a class="sms" href="sms:${esc(m.number)}" aria-label="${esc(m.line1 + ' ' + m.show)}">
        <span class="smsicon">${icon('chat')}</span>
        <span class="r1">${heb(m.line1, { weight: 'medium', size: 40, cls: 's1' })}<span class="num" dir="ltr">${esc(m.show)}</span></span>
        ${heb(m.line2, { weight: 'regular', size: 40, fill: '#766C52', cls: 's2' })}
      </a></div>`;
};
const tiles = site.tiles.filter((t) => !t.group).map(tileHtml).join('\n    ');
const cork = fs.readFileSync('C:/Users/User/Downloads/Meshamesh Shtiebel Logo/Icon-Corkscrew.svg', 'utf8').replace(/<title>[^<]*<\/title>/, '')
  .replace(/^<svg /, '<svg class="cork" aria-hidden="true" ').replace(/ width="[^"]*" height="[^"]*"/, '');
const groups = Object.entries(site.groups || {}).map(([k, g]) => {
  const list = site.tiles.filter((t) => t.group === k);
  if (!list.length) return '';
  return `<section class="grp" aria-label="${esc(g.en)}">
    <div class="ghead">${cork}${g.title ? `<span class="gtxt">${heb(g.title, { weight: 'light', size: 40, cls: 'gt' })}<span class="gen">${esc(g.en)}</span></span>` : ''}</div>
    <div class="grid">${list.map(tileHtml).join('\n    ')}</div>
  </section>`;
}).join('\n');

const html = `<!doctype html>
<html lang="yi" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cascade Shul · קהל יטב לב ד׳סאטמאר שכונת קעסקעיד</title>
<meta name="description" content="Cascade Shul, 553 Marcy Ave, Brooklyn: zmanim and minyanim, lockers, bills, and the simcha hall.">
<meta name="facebook-domain-verification" content="2hxwos3hvufhg1nyitgv8y4s00hica" />
<meta name="theme-color" content="#3E3210">
<link rel="icon" href="img/icon.png">
<style>
:root{--brown:#3E3210;--gold:#9A8424;--gold-l:#D9C77A;--cream:#F6F2E7;--paper:#FCFAF3;--card:#FFFEFA;--line:#E6DFC8;--muted:#766C52}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--cream);color:var(--brown);font:15px/1.45 "Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
.top{height:6px;background:var(--brown);border-bottom:2px solid var(--gold)}
header{position:relative;overflow:hidden;background:radial-gradient(120% 80% at 50% 0%,#FFFFFC 0%,var(--paper) 55%,#F1EBD9 100%);border-bottom:1px solid var(--line);text-align:center;padding:22px 20px 40px}
header .frame{position:absolute;inset:12px;border:1px solid rgba(154,132,36,.5);border-radius:2px;pointer-events:none}
header .frame:after{content:"";position:absolute;inset:4px;border:1px solid rgba(62,50,16,.16)}
.bsd{position:absolute;top:22px;right:26px;width:auto;height:14px}
.badge{width:min(68vw,290px);height:auto;display:block;margin:30px auto 14px;position:relative;z-index:1}
.sub{height:17px;width:auto;display:block;margin:0 auto;position:relative;z-index:1}
.date{margin:4px 0 0;font-size:13.5px;color:var(--muted);letter-spacing:.02em;position:relative;z-index:1}
.date b{font-weight:600;color:var(--brown)}
.bld{display:block;width:min(100%,600px);height:auto;margin:16px auto 0;opacity:.16;-webkit-mask-image:linear-gradient(#000 40%,transparent);mask-image:linear-gradient(#000 40%,transparent)}
main{max-width:820px;margin:0 auto;padding:6px 18px 40px}
.div{display:flex;align-items:center;gap:14px;margin:26px auto 24px;max-width:520px;position:relative;z-index:2}
.div:before,.div:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--gold))}
.div:after{background:linear-gradient(270deg,transparent,var(--gold))}
.dia{width:9px;height:9px;transform:rotate(45deg);background:var(--gold);flex:none}
.grid{display:grid;grid-template-columns:1fr;gap:12px}
@media(min-width:640px){.grid{grid-template-columns:1fr 1fr;gap:14px}}

.tile{display:flex;align-items:center;gap:14px;min-height:84px;padding:16px 18px;background:var(--card);border:1px solid var(--line);border-radius:16px;text-decoration:none;color:inherit;box-shadow:0 1px 0 rgba(62,50,16,.03),0 10px 24px -18px rgba(62,50,16,.35);transition:transform .15s,box-shadow .15s,border-color .15s}
a.tile:hover{transform:translateY(-2px);border-color:#D3C690;box-shadow:0 1px 0 rgba(62,50,16,.04),0 16px 30px -18px rgba(62,50,16,.45)}
a.tile:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.ibox{flex:none;width:48px;height:48px;border-radius:13px;display:grid;place-items:center;background:#F3EFDC;color:var(--gold);border:1px solid #E4DCB8}
.ic{width:26px;height:26px}
.txt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px}
.tt{height:22px;width:auto;max-width:100%}
.tt.lat{height:19px}
.en{direction:ltr;text-align:right;font-size:13px;color:var(--muted);align-self:stretch}
.arr{flex:none;width:20px;height:20px;fill:none;stroke:var(--gold);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 1px 0 rgba(62,50,16,.03),0 10px 24px -18px rgba(62,50,16,.35);display:flex;flex-direction:column}
.card>.tile{border:0;box-shadow:none;background:none;border-radius:16px}
.card>a.tile:hover{transform:none;box-shadow:none}
.sms{display:grid;grid-template-columns:48px 1fr;align-items:center;column-gap:14px;row-gap:8px;margin:0 18px;padding:13px 0 15px;border-top:1px dashed #DCD3B4;text-decoration:none;color:inherit}
.smsicon{grid-row:1;display:grid;place-items:center;color:var(--gold)}
.smsicon .ic{width:22px;height:22px}
.s1{height:17px;width:auto;justify-self:start}
.r1{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;min-width:0}
.s2{grid-column:2;height:13px;width:auto;max-width:100%;justify-self:start}
.num{font-weight:700;font-size:15.5px;color:var(--brown);letter-spacing:.01em;background:#F3EFDC;border:1px solid #E4DCB8;border-radius:10px;padding:6px 10px;white-space:nowrap}
.sms:hover .num{border-color:var(--gold)}
.feed{margin:0 18px 4px;padding:12px 14px;background:#F8F5E9;border:1px solid #E9E2C6;border-radius:12px;font-size:15.5px;line-height:1.55;color:var(--brown);font-weight:600;white-space:pre-line}
.grp{margin-top:38px;padding-top:26px;border-top:1px solid var(--line)}
.ghead{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:18px}
.cork{height:38px;width:auto}
.gtxt{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.gt{height:20px;width:auto}
.gen{direction:ltr;font-size:12px;color:var(--muted);letter-spacing:.04em}
.grp .grid:has(> :only-child){grid-template-columns:1fr;max-width:400px;margin:0 auto}
.tile.off{background:#FAF8F1;box-shadow:none}
.tile.off .ibox{background:#F1EEE4;color:#B3AA88;border-color:#E6E0CC}
.tile.off .tt{opacity:.55}
.soon{flex:none;padding:5px 10px;border-radius:999px;background:#F3EFDC;border:1px solid #E4DCB8;line-height:0}
.soon-he{height:13px;width:auto}
footer{background:var(--brown);color:#E9E2C9;font-size:13px;text-align:center;padding:26px 20px 30px;border-top:2px solid var(--gold)}
footer p{margin:4px 0}
footer .links{margin-top:12px}
footer a{color:var(--gold-l);text-decoration:none;margin:0 8px}
footer a:hover{text-decoration:underline}
footer .about{max-width:560px;margin:12px auto 0;color:#BDB28C;font-size:12px}
</style>
</head>
<body>
<div class="top"></div>
<header>
  <div class="frame"></div>
  ${heb('בס״ד', { weight: 'regular', size: 40, fill: BROWN, cls: 'bsd' })}
  <img class="badge" src="img/shul-logo.webp" alt="בית המדרש קהל יטב לב ד'סאטמאר · שכונת קעסקעיד · בנין געלבשטיין" width="848" height="900">
  <p class="date" id="date">&nbsp;</p>
</header>
<main>
  <div class="div"><span class="dia"></span></div>
  <nav class="grid" aria-label="Shul systems">
    ${tiles}
  </nav>
  ${groups}
</main>
<footer dir="ltr">
  <p><b>Cascade Shul</b> · ${esc(site.address)}</p>
  <p class="links"><a href="alerts.html">Building alerts</a> · <a href="privacy.html">Privacy policy</a> · <a href="terms.html">SMS terms</a></p>
  <p class="about">Cascade Shul is a synagogue in Williamsburg, Brooklyn, serving the community with daily minyanim, simchas and community events. Operated by CYL Cascade Inc, 553 Marcy Ave, Brooklyn, NY 11206.</p>
</footer>
<script>
(function(){var d=new Date(),el=document.getElementById('date');
function g(n){var L=[[400,'ת'],[300,'ש'],[200,'ר'],[100,'ק'],[90,'צ'],[80,'פ'],[70,'ע'],[60,'ס'],[50,'נ'],[40,'מ'],[30,'ל'],[20,'כ'],[10,'י'],[9,'ט'],[8,'ח'],[7,'ז'],[6,'ו'],[5,'ה'],[4,'ד'],[3,'ג'],[2,'ב'],[1,'א']],s='';n%=1000;
for(var i=0;i<L.length;i++){while(n>=L[i][0]){if(n==15){s+='טו';n=0;break}if(n==16){s+='טז';n=0;break}s+=L[i][1];n-=L[i][0]}}
return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
try{var p={};new Intl.DateTimeFormat('he-u-ca-hebrew',{day:'numeric',month:'long',year:'numeric'}).formatToParts(d).forEach(function(x){p[x.type]=x.value});
var heb=g(+p.day)+' '+p.month+' '+g(+p.year);
var en=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
el.innerHTML='<b>'+heb+'</b> &nbsp;·&nbsp; <span dir="ltr">'+en+'</span>';}catch(e){el.textContent=d.toDateString();}})();

document.querySelectorAll('.feed[data-src]').forEach(function(el){fetch(el.dataset.src).then(function(r){return r.json()}).then(function(j){
var t=(j&&j.text||'').trim(),st=el.dataset.strip;if(st&&t.indexOf(st)===0)t=t.slice(st.length).replace(/^[\s:–-]+/,'');
if(t){el.textContent=t;el.hidden=false}}).catch(function(){})});
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log('index.html', html.length, 'bytes');
