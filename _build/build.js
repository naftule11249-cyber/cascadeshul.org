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

// the shul's bar on top of every page (same words as the kiosk bar)
const svgFile = (name, svg) => { require('fs').writeFileSync(require('path').join(__dirname, '..', 'img', name), svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); return '/img/' + name; };
const SB_N = svgFile('bar-name.svg', heb('ביהמ״ד בנין געלבשטיין דקיט״ל ד׳סאטמאר', { weight: 'C:/Windows/Fonts/FbVilna-Bold.otf', size: 40, fill: '#FFFFFF' }));
const SB_S = svgFile('bar-sub.svg', heb('בנשיאות כ״ק מרן אדמו״ר הגה״ק שליט״א', { weight: 'regular', size: 40, fill: '#E9DFC0' }));
const SHULBAR = `<div class="shulbar"><img src="/img/shul-bld.webp" alt="" width="396" height="420"><div class="t"><img class="n" src="${SB_N}" alt="ביהמ״ד בנין געלבשטיין דקיט״ל ד׳סאטמאר"><img class="s" src="${SB_S}" alt="בנשיאות כ״ק מרן אדמו״ר הגה״ק שליט״א"></div></div>`;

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
/* the shul's bar, same as the top of the kiosk in shul */
.shulbar{position:relative;overflow:hidden;background:linear-gradient(120deg,#33290C,#4E3F14 60%,#3A2F0F);border-bottom:2px solid var(--gold);display:flex;align-items:center;justify-content:center;gap:22px;padding:12px 16px;direction:rtl}
.shulbar:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 10px,transparent 10px 30px),repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 7px,transparent 7px 28px)}
.shulbar>img{position:relative;height:84px;width:auto;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}
.shulbar .t{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px}
.shulbar .n{height:38px;width:auto;max-width:72vw}
.shulbar .s{height:19px;width:auto;max-width:70vw;opacity:.92}
@media(max-width:560px){.shulbar{gap:10px;padding:8px 10px}.shulbar>img{height:46px}.shulbar .n{height:auto;width:min(68vw,330px)}.shulbar .s{height:auto;width:min(56vw,250px)}}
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
/* this week's time in its own box, bigger than the standing winter line (his ask 2026-12-23) */
.fweek{margin-top:10px;padding:12px 14px;background:#FFFDF6;border:1.5px solid #D3C690;border-radius:12px;text-align:center}
.fweek .fwl{display:block;font-size:14px;font-weight:600;color:var(--muted)}
.fweek b{display:block;font-size:25px;font-weight:700;line-height:1.3;margin-top:2px}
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
${SHULBAR}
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
if(t){var m=t.search(/ *די וואך/);if(m>0){var gen=t.slice(0,m).trim(),wk=t.slice(m).trim().replace(/[.]$/,''),c=wk.indexOf(':');el.textContent=gen;var bx=document.createElement('div');bx.className='fweek';var l=document.createElement('span');l.className='fwl';l.textContent=c>0?wk.slice(0,c):'די וואך';var b=document.createElement('b');b.textContent=c>0?wk.slice(c+1).trim():wk;bx.appendChild(l);bx.appendChild(b);el.appendChild(bx)}else el.textContent=t;el.hidden=false}}).catch(function(){})});
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log('index.html', html.length, 'bytes');

/* ------------------------------------------------------------------ /pay and /give: the shul's own pages for paying and giving.
   Same look as the home page; the shul kiosk system only does the charging behind the scenes (app/core.js). */
const BASE_CSS = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const APP_CSS = `
header.sm{padding:16px 20px 22px}
header.sm .frame{inset:8px}
.home{display:inline-block;position:relative;z-index:1}
.logo-sm{display:block;height:92px;width:auto;margin:6px auto 10px}
.ptitle{height:24px;width:auto;display:block;margin:0 auto;position:relative;z-index:1}
.pen{display:block;margin-top:6px;font-size:13px;color:var(--muted);position:relative;z-index:1;direction:ltr}
main.app{max-width:560px;padding-top:22px}
/* a photo of the main shul behind the tiles (his pick 2026-12-21: Desktop/ביתי פד בעזה/בילדער ביהמד, PHOTO-2024-05-24-01-36-04 (1).jpg) */
.stage{position:relative;flex:1}
body:has(.stage){min-height:100vh;display:flex;flex-direction:column}
body:has(.stage) footer{margin-top:auto}
.bgv{position:absolute;inset:0;overflow:hidden;z-index:0}
.bgv{background:url(/img/shul-bg.jpg) 50% 40%/cover no-repeat}
.bgv:after{content:"";position:absolute;inset:0;background:rgba(247,243,233,.38)}
.stage main.app{position:relative;z-index:1;padding-bottom:28px}
.stage .bk{background:rgba(255,253,246,.94)}

[hidden]{display:none!important}
.panel{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px 18px 22px;box-shadow:0 1px 0 rgba(62,50,16,.03),0 10px 24px -18px rgba(62,50,16,.35)}
.bar{display:flex;align-items:center;gap:10px;margin:0 0 14px}
.bk{flex:none;display:inline-flex;align-items:center;gap:4px;background:none;border:1px solid var(--line);border-radius:999px;padding:6px 12px 6px 10px;color:var(--muted);font:inherit;font-size:13.5px;cursor:pointer}
.bk svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transform:scaleX(-1)}
.bk:hover{border-color:var(--gold);color:var(--brown)}
.st{height:21px;width:auto;display:block}
.sten{margin:0;font-size:19px;font-weight:700;color:var(--brown);line-height:1.2}
/* English words read left to right inside the Yiddish page */
.btn,.bk,.link,.way b,label.f,.sum2 span,.who,.tagb small,.cap,.seg button,.row span,.row b,#res-h,#d-h{unicode-bidi:plaintext}
.who{font-weight:600;font-size:16px;color:var(--brown)}
p.lead{margin:0 0 14px;font-size:15.5px;color:var(--brown)}
p.hint,.hint{margin:12px 0 8px;font-size:13.5px;color:var(--muted)}
.nlink{display:block;width:100%;background:none;border:0;font:inherit;font-size:15px;font-weight:600;color:var(--muted);text-decoration:underline;text-underline-offset:3px;padding:12px 0 2px;cursor:pointer}
textarea.in{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:12px 14px;border:1px solid #DCD3B4;border-radius:12px;background:#FFFEFA;color:var(--brown);outline:none;resize:vertical}
textarea.in:focus{border-color:var(--gold)}
.nok{color:#2E7D46!important;font-weight:600;text-align:center}
label.f{display:block;font-size:13.5px;color:var(--muted);margin:12px 0 6px}
input.in{width:100%;font:inherit;font-size:19px;padding:13px 14px;border:1px solid #DCD3B4;border-radius:12px;background:#FFFEFA;color:var(--brown);outline:none}
input.in:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(154,132,36,.15)}
input.ltr{direction:ltr;text-align:left;letter-spacing:.03em}
input.pin{font-size:28px;text-align:center;letter-spacing:.5em;direction:ltr}
.btn{display:block;width:100%;margin-top:16px;font:inherit;font-size:17px;font-weight:600;padding:15px 16px;border-radius:13px;border:1px solid var(--brown);background:var(--brown);color:#FBF7EA;cursor:pointer}
.btn:hover{background:#2F260B}
.btn:disabled{background:#CFC7AE;border-color:#CFC7AE;color:#F7F3E6;cursor:default}
.btn.busy{opacity:.75}
.btn.lt{background:var(--card);color:var(--brown);border-color:#DCD3B4;font-weight:600}
.btn.lt:hover{border-color:var(--gold);background:#FBF8EE}
.btn small{display:block;font-size:12.5px;font-weight:400;color:var(--muted);margin-top:2px}
#pay-full small{color:#E9DFB8;font-size:15px;font-weight:600}
.link{display:block;margin:14px auto 0;background:none;border:0;color:var(--gold);font:inherit;font-size:14px;text-decoration:underline;cursor:pointer}
.err{min-height:0;margin:10px 0 0;color:#9B2C1F;font-size:14px}
.err:empty{display:none}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin-top:10px;padding:15px 16px;font:inherit;font-size:16px;color:var(--brown);background:var(--card);border:1px solid var(--line);border-radius:13px;cursor:pointer;text-align:right}
.row:hover{border-color:var(--gold)}
.row b{direction:ltr;white-space:nowrap}
.big{display:flex;align-items:baseline;justify-content:center;gap:3px;direction:ltr;margin:6px 0 4px;color:var(--brown)}
.big small{font-size:20px;color:var(--gold);font-weight:600}
.big span{font-size:40px;font-weight:700;letter-spacing:-.01em}
.cap{text-align:center;font-size:13px;color:var(--muted);margin:0}
.item{display:flex;align-items:center;gap:12px;width:100%;margin-top:8px;padding:12px 14px;font:inherit;color:var(--brown);background:#FBF9F1;border:1px solid var(--line);border-radius:12px;text-align:right;cursor:pointer}
.item.still{cursor:default}
.item .ck{flex:none;width:22px;height:22px;border-radius:7px;border:1.5px solid #CFC39A;background:#fff;display:grid;place-items:center}
.item.on{border-color:var(--gold);background:#F6F1DD}
.item.on .ck{background:var(--gold);border-color:var(--gold)}
.item.on .ck:after{content:"";width:9px;height:5px;border:2px solid #fff;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
.item .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.item .l{font-weight:600;font-size:15px}
.item .d{font-size:12.5px;color:var(--muted)}
.item b{direction:ltr;white-space:nowrap;font-size:15px}
.other{display:flex;gap:8px;margin-top:10px}
.other input{flex:1}
.other .btn{width:auto;margin:0;padding:0 18px;font-size:15px}
.amts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px}
.amt{font:inherit;padding:14px 6px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--brown);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px}
.amt b{font-size:19px;direction:ltr}
.amt span{font-size:12.5px;color:var(--gold);font-weight:600}
.amt.named{grid-column:1/-1;flex-direction:row;justify-content:center;gap:12px;background:#FBF8EC;border-color:#E4DCB8}
.amt:hover{border-color:var(--gold)}
.amt.on{border-color:var(--brown);box-shadow:inset 0 0 0 1px var(--brown);background:#F6F1DD}
.money{position:relative}
.money:before{content:"$";position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--gold);font-size:19px;font-weight:600}
.money input{padding-left:30px}
.cardf{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cardf .n{grid-column:1/-1}
.cards{margin:2px 0 0;font-size:12.5px;color:var(--muted);direction:ltr;text-align:right}
.sum{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;margin-bottom:6px;border-radius:12px;background:#F8F5E9;border:1px solid #E9E2C6}
.sum span{font-size:14.5px;font-weight:600}
.sum b{direction:ltr;font-size:20px}
.tile{width:100%;font:inherit;text-align:right;cursor:pointer;margin-top:10px}
#fund-list{gap:0 14px}#fund-list .tile{min-height:84px;padding:14px 18px;margin-top:12px}
#fund-list .fn{font-size:20px}#fund-list .ibox{width:54px;height:54px}
/* the shul's own נדבה first and much bigger, across the whole row (his ask 2026-12-23) */
#fund-list .tile:first-child{grid-column:1/-1;min-height:118px;padding:20px 22px;border-color:#D3C690;background:linear-gradient(#FFFDF6,#FBF7E8)}
#fund-list .tile:first-child .fn{font-size:27px;font-weight:700}
#fund-list .tile:first-child .ibox{width:68px;height:68px;border-radius:16px}
#fund-list .tile:first-child .ibox svg{width:34px;height:34px}
.tile:hover{border-color:#D3C690}
.fn{font-weight:600;font-size:17px}
.fs{font-size:13px;color:var(--muted)}
#s-result{text-align:center}
.mark{width:64px;height:64px;border-radius:50%;margin:6px auto 12px;display:grid;place-items:center;background:#EEF4E6;color:#3F6B2A;border:1px solid #D3E3C3}
.mark svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.bad .mark{background:#F8ECE8;color:#9B2C1F;border-color:#EBCFC6}
.mark .x{display:none}.bad .mark .v{display:none}.bad .mark .x{display:block}
#res-h{margin:0 0 8px;font-size:22px;color:var(--brown)}
#res-m{margin:0;font-size:15.5px;line-height:1.6}
#res-ref{margin:8px 0 0;font-size:12.5px;color:var(--muted);direction:ltr}
.lock{display:flex;align-items:center;justify-content:center;gap:6px;margin:16px 0 0;font-size:12.5px;color:var(--muted);direction:ltr}
.lock svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.6}
.demo{margin:0 0 12px;padding:8px 10px;border-radius:10px;background:#FBF1DC;color:#8A5A10;font-size:13px;font-weight:600;text-align:center;direction:ltr}
.tags{display:flex;justify-content:center;gap:10px;margin:14px 0 8px}
.tagb{min-width:120px;padding:10px 16px;border-radius:13px;background:#F8F5E9;border:1px solid #E9E2C6;text-align:center}
.tagb small{display:block;font-size:12px;color:var(--muted)}
.tagb b{display:block;font-size:24px;margin-top:2px}
#keep small,#go small{font-size:17px;font-weight:600;margin-inline-start:4px;display:inline;color:#E9DFB8}
.bad{color:#9B2C1F}
.seg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.seg button{font:inherit;font-size:14.5px;font-weight:600;padding:10px 6px;border-radius:11px;border:1px solid var(--line);background:var(--card);color:var(--brown);cursor:pointer}
.seg button.on{border-color:var(--brown);box-shadow:inset 0 0 0 1px var(--brown);background:#F6F1DD}
.seg button[hidden]{display:none}
.seg:has(button[hidden]){grid-template-columns:1fr}
#mon-row select{margin-top:10px;font-size:16px}
.sum2{margin:14px 0 4px;padding:10px 14px;border-radius:12px;background:#F8F5E9;border:1px solid #E9E2C6;font-size:14.5px}
.sum2 div{display:flex;justify-content:space-between;gap:10px;padding:2px 0}
.sum2 .tot{font-weight:700;font-size:16px;border-top:1px solid #E2D9B9;margin-top:6px;padding-top:7px}
.ways{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.ways:has(.way[hidden]){grid-template-columns:1fr}
.way{font:inherit;padding:13px 8px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--brown);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px}
.way b{font-size:15.5px}
.way small{font-size:11.5px;color:var(--muted)}
.way.on{border-color:var(--brown);box-shadow:inset 0 0 0 1px var(--brown);background:#F6F1DD}
.hf{height:50px;border:1px solid #DCD3B4;border-radius:12px;padding:0 12px;background:#FFFEFA;display:flex;align-items:center;overflow:hidden}
.hf iframe{width:100%!important;height:46px!important}
.mark .w{display:none}
#s-done.no .mark,#s-done.wait .mark{background:#F4F0E2;color:var(--muted);border-color:var(--line)}
#s-done.no .mark .v,#s-done.wait .mark .v{display:none}
#s-done.no .mark .x{display:block}
#s-done.wait .mark .w{display:block}
.xnote{margin-top:12px;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.5}
.xnote.ok{background:#EEF4E6;color:#2F5320}.xnote.bad{background:#F8ECE8;color:#9B2C1F}
`;
const backBtn = `<button class="bk" type="button" onclick="CS.back()"><svg viewBox="0 0 24 24"><path d="M14.5 6.5 9 12l5.5 5.5"/></svg>Back</button>`;
const st = (t) => /[A-Za-z]/.test(t) ? `<h2 class="sten" dir="ltr">${esc(t)}</h2>` : heb(t, { weight: 'medium', size: 40, cls: 'st' });
const bar = (t, back = true) => `<div class="bar">${back ? backBtn : ''}${st(t)}</div>`;
const lock = `<p class="lock"><svg viewBox="0 0 24 24"><rect x="5.5" y="10.5" width="13" height="9.5" rx="1.6"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>Secure · the card is not saved</p>`;
const cardStep = (title, title2) => `<section class="step panel" id="s-card" hidden>
    <div id="bar-one">${bar(title)}</div><div id="bar-two" hidden>${bar(title2)}</div>
    <div class="sum"><span id="cc-what" dir="auto"></span><b>$<span id="cc-amt"></span></b></div>
    <div id="cc-ways" hidden>
      <label class="f">How would you like to pay?</label>
      <div class="ways">
        <button class="way" id="w-charity" type="button"><b>Charity card</b><small dir="ltr">OJC · Matbia · Pledger · Donors Fund</small></button>
        <button class="way" id="w-card" type="button"><b>Credit card</b><small dir="ltr">Visa · Mastercard · Amex · Discover</small></button>
      </div>
    </div>
    <div id="f-charity">
    <div class="cardf">
      <div class="n"><label class="f" for="cc-num">Card number</label><input class="in ltr" id="cc-num" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" data-focus></div>
      <div><label class="f" for="cc-exp">Exp (MM/YY)</label><input class="in ltr" id="cc-exp" inputmode="numeric" autocomplete="off" placeholder="MM/YY"></div>
      <div><label class="f" for="cc-cvv">CVV (if any)</label><input class="in ltr" id="cc-cvv" inputmode="numeric" autocomplete="off" placeholder="123"></div>
    </div>
    <p class="cards">OJC · Matbia · Pledger · Donors Fund</p>
    </div>
    <div id="f-card" hidden dir="ltr">
      <label class="f">Card number</label><div class="hf" id="CrecitCardNumberId"></div>
      <div class="cardf"><div><label class="f">Exp (MM/YY)</label><div class="hf" id="expDateId"></div></div><div><label class="f">CVV</label><div class="hf" id="cvvId"></div></div></div>
    </div>
    <p class="err" id="cc-err"></p>
    <button class="btn" id="cc-go" disabled></button>
    ${lock}
  </section>`;
const resultStep = `<section class="step panel" id="s-result" hidden>
    <div class="mark"><svg class="v" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg><svg class="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></div>
    <h2 id="res-h"></h2><p id="res-m"></p><p id="res-ref"></p>
    <button class="btn" id="res-again" hidden>Try again</button>
    <a class="btn lt" href="/" style="text-decoration:none;text-align:center">Done</a>
  </section>
  <section class="step panel" id="s-closed" hidden>
    <p class="lead" id="closed-msg"></p>
    <a class="btn lt" href="/" style="text-decoration:none;text-align:center">Done</a>
  </section>`;
// each script gets its own content stamp, so phones never keep an old copy after a change
const ver = f => require('crypto').createHash('md5').update(require('fs').readFileSync(require('path').join(__dirname, '..', 'app', f))).digest('hex').slice(0, 8);
const appPage = ({ file, title, en, docTitle, steps, js, bg }) => `<!doctype html>
<html lang="yi" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(docTitle)}</title>
<meta name="theme-color" content="#3E3210">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="/img/icon.png">
<style>${BASE_CSS}${APP_CSS}</style>
</head>
<body>
${SHULBAR}
<header class="sm">
  <div class="frame"></div>
  ${heb('בס״ד', { weight: 'regular', size: 40, fill: BROWN, cls: 'bsd' })}
  <a class="home" href="/" aria-label="Cascade Shul home"><img class="logo-sm" src="/img/shul-logo.webp" alt="Cascade Shul" width="848" height="900"></a>
  ${heb(title, { weight: 'medium', size: 40, cls: 'ptitle' })}
  <span class="pen">${esc(en)}</span>
</header>
${bg ? '<div class="stage">' : ''}${bg ? `<div class="bgv" aria-hidden="true"></div>` : ''}
<main class="app">
  <noscript><p class="panel">Please turn on JavaScript to use this page.</p></noscript>
  ${steps}
</main>${bg ? '</div>' : ''}
<footer dir="ltr">
  <p><b>Cascade Shul</b> · ${esc(site.address)}</p>
  <p class="links"><a href="/">cascadeshul.org</a> · <a href="/privacy.html">Privacy policy</a></p>
</footer>
<script src="/app/core.js?v=${ver('core.js')}"></script>
<script src="/app/${js}?v=${ver(js)}"></script>
</body>
</html>
`;

const payPage = appPage({
  title: 'באצאלן א חשבון', en: 'See your balance and pay', docTitle: 'Pay my bill · Cascade Shul', js: 'pay.js',
  steps: `<section class="step panel" id="s-phone" hidden>
    ${bar('Enter your cell phone')}
    <p class="lead">מיר שיקן א קאוד צו אייער סעלפאון.</p>
    <input class="in ltr" id="ph" type="tel" inputmode="tel" autocomplete="tel" placeholder="(718) 555-0123" data-focus>
    <p class="err" id="ph-err"></p>
    <button class="btn" id="ph-go">Next</button>
  </section>
  <section class="step panel" id="s-pin" hidden>
    ${bar('Your account')}
    <p class="lead">מיר שיקן א קאוד צו אייער סעלפאון וואס ענדיגט זיך מיט <b id="pin-to"></b>.</p>
    <button class="btn" id="pin-sms">Text me</button>
    <button class="btn lt" id="pin-call">Call me</button>
    <p class="err" id="pin-err"></p>
    <p class="hint">אזוי קען נאר איר זען אייער חשבון.</p>
  </section>
  <section class="step panel" id="s-code" hidden>
    ${bar('Your account')}
    <p class="lead" id="code-to"></p>
    <input class="in pin" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="5" placeholder="•••••" data-focus>
    <p class="err" id="code-err"></p>
    <button class="btn" id="code-go">Next</button>
    <button class="link" id="code-again" type="button">Send again</button>
  </section>
  <section class="step panel" id="s-pick" hidden>
    ${bar('Choose the account')}
    <div id="pick-list"></div>
  </section>
  <section class="step panel" id="s-bal" hidden>
    ${bar('Your account')}
    <p class="who" id="bal-name" dir="auto" style="text-align:center;margin:0"></p>
    <div class="big"><small>$</small><span id="bal-amt"></span></div>
    <p class="lead" id="bal-none" style="text-align:center" hidden>איר זענט גארנישט שולדיג. א שיינעם דאנק!</p>
    <div id="bal-pay">
      <div id="bal-items"></div>
      <button class="btn" id="pay-full"></button>
      <div id="other-wrap"><label class="f" for="other">Or type an amount</label>
        <div class="other"><div class="money" style="flex:1"><input class="in ltr" id="other" inputmode="decimal" autocomplete="off" placeholder="0.00"></div><button class="btn lt" id="other-go">Pay</button></div></div>
      <button class="btn lt" id="pay-month">Monthly<small>א טייל היינט, און דער רעשט יעדן חודש</small></button>
      <a class="btn lt" id="pay-cc" hidden>Pay by credit card<small>Opens Donor Fuse</small></a>
      <p class="err" id="bal-err"></p>
    </div>
  </section>
  <section class="step panel" id="s-plan" hidden>
    ${bar('Monthly')}
    <p class="cap">Total</p><div class="big"><small>$</small><span id="plan-amt"></span></div>
    <div id="plan-list"></div>
    <p class="hint">דער ערשטער טייל ווערט באצאלט היינט, און דערנאך יעדן חודש פון די זעלבע קארד.</p>
  </section>
  ${cardStep('Charity card', 'Pay')}
  ${resultStep}`,
});
const givePage = appPage({ bg: true,
  title: 'געבן א נדבה', en: "Give to the shul's funds", docTitle: 'Give · Cascade Shul', js: 'give.js',
  steps: `<section class="step" id="s-fund" hidden>
    <div class="bar">${backBtn}</div>
    <div id="fund-list" class="grid"></div>
  </section>
  <section class="step panel" id="s-amount" hidden>
    <div class="bar">${backBtn}<span class="who" id="amt-fund" dir="auto"></span></div>
    <div class="amts" id="amt-list"></div>
    <label class="f" for="amt-other">Or type an amount</label>
    <div class="money"><input class="in ltr" id="amt-other" inputmode="decimal" autocomplete="off" placeholder="0.00"></div>
    <div id="day-wrap" hidden><label class="f" for="day">Which day?</label><input class="in ltr" id="day" type="date"><p class="hint" id="day-heb" style="margin:6px 0 0"></p></div>
    <p class="err" id="amt-err"></p>
    <button class="btn" id="amt-go" disabled>Next</button>
  </section>
  <section class="step panel" id="s-who" hidden>
    ${bar('Your name')}
    <p class="lead">פאר די קבלה.</p>
    <label class="f" for="who-name">Name</label><input class="in" id="who-name" autocomplete="name" dir="auto" data-focus>
    <label class="f" for="who-phone">Phone</label><input class="in ltr" id="who-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(718) 555-0123">
    <p class="err" id="who-err"></p>
    <button class="btn" id="who-go">Next</button>
  </section>
  ${cardStep('Charity card', 'Pay')}
  ${resultStep}`,
});
const lockersPage = appPage({
  title: 'לאקערס', en: 'Renew your locker', docTitle: 'Locker · Cascade Shul', js: 'lockers.js',
  steps: `<section class="step panel" id="s-find" hidden>
    ${bar('Enter your cell phone')}
    <p class="lead">מיר שיקן א קאוד צו אייער סעלפאון.</p>
    <input class="in ltr" id="fph" type="tel" inputmode="tel" autocomplete="tel" placeholder="(347) 555-0123" data-focus>
    <p class="err" id="fph-err"></p>
    <button class="btn" id="fph-go">Next</button>
  </section>
  <section class="step panel" id="s-fpin" hidden>
    ${bar('Your locker')}
    <p class="lead">מיר שיקן א קאוד צו אייער סעלפאון וואס ענדיגט זיך מיט <b id="fpin-to"></b>.</p>
    <button class="btn" id="fpin-sms">Text me</button>
    <button class="btn lt" id="fpin-call">Call me</button>
    <p class="err" id="fpin-err"></p>
  </section>
  <section class="step panel" id="s-fcode" hidden>
    ${bar('Your locker')}
    <p class="lead" id="fcode-to"></p>
    <input class="in pin" id="fcode" inputmode="numeric" autocomplete="one-time-code" maxlength="5" placeholder="•••••" data-focus>
    <p class="err" id="fcode-err"></p>
    <button class="btn" id="fcode-go">Next</button>
    <button class="link" id="fcode-again" type="button">Send again</button>
  </section>
  <section class="step panel" id="s-fpick" hidden>
    ${bar('Choose the locker')}
    <div id="fpick-list"></div>
  </section>
  <section class="step panel" id="s-main" hidden>
    <div class="bar">${backBtn}</div>
    <p class="demo" hidden>Test mode — nothing will be charged</p>
    <p class="who" id="who" dir="auto" style="text-align:center;margin:0 0 2px"></p>
    <p class="cap">אייער לאקער פון פאריגן יאר</p>
    <div class="tags"><div class="tagb"><small>Locker</small><b id="lk" dir="ltr"></b></div><div class="tagb"><small id="yr"></small><b id="pr" dir="ltr"></b></div></div>
    <div id="more" hidden>
      <p class="hint" style="margin-top:0">איר האט נאך לאקערס. וועלכע ווילט איר אויך נאכמאל ארויס נעמען?</p>
      <div id="more-list"></div>
    </div>
    <p class="cap" id="when"></p>
    <button class="btn" id="keep"></button>
    <button class="btn lt" id="nope">I don't need this locker</button>
    <p class="hint" style="text-align:center">דער לאקער בלייבט אייערס ווען איר באצאלט.</p>
    <div id="nb">
      <button class="nlink" id="n-open" type="button" dir="rtl">עפעס שטימט נישט? שרייבט פאר די אפיס</button>
      <div id="n-box" hidden>
        <p class="hint" dir="rtl" style="text-align:center">למשל: דער לאקער נומער שטימט נישט, אדער א חוב איז אנדערש</p>
        <textarea class="in" id="n-text" maxlength="500" dir="auto" rows="3"></textarea>
        <p class="err" id="n-err"></p>
        <button class="btn lt" id="n-send" type="button">שיקן פאר די אפיס</button>
      </div>
      <p class="hint nok" id="n-done" dir="rtl" hidden>באקומען – די אפיס וועט זיך מעלדן</p>
    </div>
  </section>
  <section class="step panel" id="s-pay" hidden>
    <div class="bar">${backBtn}<span class="who">Locker <bdi dir="ltr" id="lk2"></bdi></span></div>
    <p class="demo" hidden>Test mode — nothing will be charged</p>
    <div id="bal" hidden>
      <p class="hint" style="margin-top:0">איר זענט אויך נאך שולדיג דאס. אויב איר ווילט, קענט איר עס באצאלן מיט׳ן לאקער.</p>
      <div id="bal-list"></div>
      <div id="bal-how" hidden>
        <div class="seg"><button type="button" id="h-now" class="on">All at once</button><button type="button" id="h-mon">Monthly</button></div>
        <div id="mon-row" hidden><select class="in" id="months"></select><p class="cap" id="permo" style="margin-top:6px"></p></div>
      </div>
    </div>
    <div class="sum2" id="sum"></div>
    <label class="f">How would you like to pay?</label>
    <div class="ways">
      <button class="way" id="w-charity" data-w="charity" type="button"><b>Charity card</b><small dir="ltr">OJC · Matbia · Pledger · Donors Fund</small></button>
      <button class="way" id="w-card" data-w="card" type="button"><b>Credit card</b><small dir="ltr">Visa · Mastercard · Amex · Discover</small></button>
    </div>
    <div id="f-charity" hidden>
      <div class="cardf">
        <div class="n"><label class="f" for="cc-num">Card number</label><input class="in ltr" id="cc-num" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000"></div>
        <div><label class="f" for="cc-exp">Exp (MM/YY)</label><input class="in ltr" id="cc-exp" inputmode="numeric" autocomplete="off" placeholder="MM/YY"></div>
        <div><label class="f" for="cc-cvv">CVV (if any)</label><input class="in ltr" id="cc-cvv" inputmode="numeric" autocomplete="off" placeholder="123"></div>
      </div>
    </div>
    <p class="hint" id="f-cardlink" hidden>מיר שיקן אייך צו Donor Fuse, דארט באצאלט איר מיט א קרעדיט קארד. דער לאקער ווערט אייערס ווען ס׳איז באצאלט.</p>
    <div id="f-card" hidden dir="ltr">
      <label class="f">Card number</label><div class="hf" id="CrecitCardNumberId"></div>
      <div class="cardf"><div><label class="f">Exp (MM/YY)</label><div class="hf" id="expDateId"></div></div><div><label class="f">CVV</label><div class="hf" id="cvvId"></div></div></div>
    </div>
    <p class="err" id="perr"></p>
    <button class="btn" id="go" hidden></button>
    <p class="hint" style="text-align:center">דער לאקער ווערט באצאלט אויף איינמאל.</p>
    ${lock}
  </section>
  <section class="step panel" id="s-done" hidden style="text-align:center">
    <div class="mark"><svg class="v" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg><svg class="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg><svg class="w" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></div>
    <h2 id="d-h" style="margin:0 0 8px;font-size:22px"></h2><p id="d-m" style="margin:0;font-size:15.5px;line-height:1.6"></p><p id="d-ref" class="cap" style="margin-top:8px;direction:ltr"></p>
    <a class="btn lt" href="/" style="text-decoration:none;text-align:center">Done</a>
  </section>
  <section class="step panel" id="s-closed" hidden>
    <p class="lead" id="closed-msg"></p>
    <a class="btn lt" href="/" style="text-decoration:none;text-align:center">Done</a>
  </section>`,
});
for (const [dir, page] of [['pay', payPage], ['give', givePage], ['lockers', lockersPage]]) {
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
  fs.writeFileSync(path.join(ROOT, dir, 'index.html'), page);
  console.log(dir + '/index.html', page.length, 'bytes');
}
