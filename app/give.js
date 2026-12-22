/* cascadeshul.org/give - give to one of the shul's funds: fund -> amount -> name + phone -> charity card. */
(function () {
  var C = window.CS, $ = C.$, esc = C.esc, fmt = C.fmt, money = C.money;
  var CFG = null, G = { fund: null, amount: 0, tier: '', day: '' };
  /* a זכות for a day: he picks the day, and it goes with the donation (Yiddish date + the regular date) */
  var isDay = function () { return /טאג/.test(G.tier); };
  function gem(n) { var o = '', t = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
    if (n === 15) return 'ט״ו'; if (n === 16) return 'ט״ז';
    t.forEach(function (x) { while (n >= x[0]) { o += x[1]; n -= x[0]; } });
    return o.length > 1 ? o.slice(0, -1) + '״' + o.slice(-1) : o + '׳'; }
  var WD = ['זונטאג', 'מאנטאג', 'דינסטאג', 'מיטוואך', 'דאנערשטאג', 'פרייטאג', 'שבת קודש'];
  function dayHeb(v) {
    var d = new Date(v + 'T12:00:00'); if (isNaN(d)) return '';
    var parts = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d);
    var day = +((parts.find(function (p) { return p.type === 'day'; }) || {}).value || 0), mon = ((parts.find(function (p) { return p.type === 'month'; }) || {}).value || '').replace(/^ב/, '');
    return { full: WD[d.getDay()] + ' ' + gem(day) + ' ' + mon, short: gem(day) + ' ' + mon + ' (' + (d.getMonth() + 1) + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(2) + ')' };
  }
  var ICON = {
    building: '<path d="M4 20.5h16M5.5 20.5V9.5L12 4l6.5 5.5v11"/><path d="M10 20.5v-5h4v5"/>',
    scroll: '<path d="M7 4.5h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7"/><path d="M7 4.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2M9.5 9h5M9.5 12h5M9.5 15h3"/>',
    seat: '<path d="M7 11V5.5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1V11M5.5 11h13v3.5h-13zM7 14.5v5M17 14.5v5"/>',
    cup: '<path d="M7 4h10c0 4.6-2.2 7.6-5 7.6S7 8.6 7 4z"/><path d="M12 11.6V18M8.5 20.5h7M9.5 18h5"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.6"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14v2.5"/>',
    leaf: '<path d="M6 18c0-8 5-12.5 13-13-.5 8-5 13-13 13z"/><path d="M6 18l7-7"/>',
    coins: '<ellipse cx="12" cy="7" rx="6" ry="2.5"/><path d="M6 7v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7M6 12v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5"/>',
    heart: '<path d="M12 19.5s-7-4.3-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.2-7 9.5-7 9.5z"/>',
  };
  var ic = function (k) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || ICON.coins) + '</svg>'; };

  async function boot() {
    try { CFG = await C.start('give'); }
    catch (e) { return C.closed(e.closed ? 'מען קען יעצט נישט געבן דא. ביטע רעדט מיט׳ן אפיס.' : e.message); }
    if (!CFG.give || !(CFG.funds || []).length) return C.closed('מען קען יעצט נישט געבן דא. ביטע רעדט מיט׳ן אפיס.');
    $('fund-list').innerHTML = CFG.funds.map(function (f, i) {
      return '<button class="tile" data-i="' + i + '"><span class="ibox">' + ic(f.icon) + '</span><span class="txt"><span class="fn" dir="auto">' + esc(f.name) + '</span>' + (f.sub ? '<span class="fs" dir="auto">' + esc(f.sub) + '</span>' : '') + '</span><svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5 9 12l5.5 5.5"/></svg></button>';
    }).join('');
    $('fund-list').querySelectorAll('button').forEach(function (b) { b.onclick = function () { fund(+b.dataset.i); }; });
    C.show('s-fund');
  }

  /* amount: the fund's own choices (a named one, like a זכות, shows its name), or the general amounts; or any amount */
  function fund(i) {
    var f = G.fund = CFG.funds[i]; G.amount = 0; G.tier = '';
    var raw = f.presets && f.presets.length ? f.presets : CFG.presets || [];
    var list = raw.map(function (p) { return typeof p === 'object' && p ? { a: +p.amount, l: String(p.label || '') } : { a: +p, l: '' }; });
    $('amt-fund').textContent = f.name;
    $('amt-list').innerHTML = list.map(function (p, k) { return '<button class="amt' + (p.l ? ' named' : '') + '" data-k="' + k + '"><b>$' + fmt(p.a) + '</b>' + (p.l ? '<span dir="auto">' + esc(p.l) + '</span>' : '') + '</button>'; }).join('');
    $('amt-list').querySelectorAll('button').forEach(function (b) { b.onclick = function () { var p = list[+b.dataset.k]; G.amount = p.a; G.tier = p.l; $('amt-other').value = ''; amtShow(); }; });
    $('amt-other').value = ''; err('amt-err', ''); amtShow();
    C.show('s-amount');
  }
  $('amt-other').addEventListener('input', function () { var a = Math.round(parseFloat(this.value.replace(/[^\d.]/g, '')) * 100) / 100; G.amount = a > 0 ? a : 0; G.tier = ''; amtShow(); });
  function amtShow() {
    $('amt-list').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', !$('amt-other').value && b.querySelector('b').textContent === '$' + fmt(G.amount) && (b.querySelector('span') ? b.querySelector('span').textContent : '') === G.tier); });
    $('day-wrap').hidden = !isDay();
    $('amt-go').disabled = !(G.amount >= (CFG.minAmount || 1));
    $('amt-go').textContent = G.amount ? 'ווייטער · \u2066$' + money(G.amount) + '\u2069' : 'ווייטער';
    err('amt-err', '');
  }
  (function () { var t = new Date(); $('day').min = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); })();
  $('day').addEventListener('change', function () { var h = dayHeb(this.value); $('day-heb').textContent = h ? h.full : ''; err('amt-err', ''); });
  $('amt-go').onclick = function () {
    if (G.amount > (CFG.maxAmount || 5000) && !G.tier) return err('amt-err', 'דא קען מען געבן ביז $' + fmt(CFG.maxAmount || 5000) + '.');
    G.day = '';
    if (isDay()) { var h = $('day').value && dayHeb($('day').value); if (!h) return err('amt-err', 'ביטע קלייבט אויס דעם טאג.'); G.day = h.short; }
    err('who-err', ''); C.show('s-who');
  };

  /* name + phone - for the receipt */
  $('who-go').onclick = function () {
    var n = $('who-name').value.replace(/\s+/g, ' ').trim(), p = $('who-phone').value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (n.length < 2) return err('who-err', 'ביטע שרייבט אייער נאמען.');
    if (p.length !== 10) return err('who-err', 'ביטע לייגט אריין אייער גאנצן טעלעפאן נומער (10 ציפערן).');
    err('who-err', ''); cardOpen();
  };

  function payLabel() { return 'געבן $' + money(G.amount); }
  function cardOpen() {
    C.cardClear('cc'); err('cc-err', '');
    $('cc-what').textContent = G.fund.name + (G.tier ? ' · ' + G.tier + (G.day ? ' – ' + G.day : '') : '');
    $('cc-amt').textContent = money(G.amount);
    $('cc-go').textContent = payLabel(); $('cc-go').disabled = true;
    if (!WAYS) WAYS = C.cardWays(CFG, $('cc-go'));
    WAYS.open();
    C.show('s-card');
  }
  var WAYS = null;
  C.cardWire('cc', function () { if (WAYS) WAYS.refresh(); err('cc-err', ''); });
  $('cc-go').onclick = async function () {
    var c = C.card('cc'); if (WAYS.way === 'charity' && !c.ok) return;
    if (WAYS.way === 'charity' && C.bankCard(c.number)) { C.cardClear('cc'); this.disabled = true; return err('cc-err', 'דאס איז א באנק קארד, נישט קיין צדקה קארד. דא גייט נאר א צדקה קארד.'); }
    C.busy(this, true, 'א מאמענט...');
    try {
      var pay = await WAYS.payload();
      var j = await C.post('/api/give/charge', Object.assign({ target: { kind: 'fund', id: G.fund.id }, amount: G.amount, tier: G.day ? (G.tier + ' – ' + G.day).slice(0, 40) : G.tier, donor: { name: $('who-name').value.trim(), phone: $('who-phone').value } }, pay));
      C.cardClear('cc'); C.busy(this, false, payLabel()); this.disabled = true;
      result(j);
    } catch (e) { C.busy(this, false, payLabel()); WAYS.refresh(); err('cc-err', e.message); }
  };

  function result(j) {
    var ok = j.state === 'approved';
    $('s-result').classList.toggle('bad', !ok);
    $('res-h').textContent = ok ? 'יישר כח!' : j.state === 'unclear' ? 'מיר ווייסן נישט צי ס׳איז דורכגעגאנגען' : 'די קארד איז נישט דורכגעגאנגען';
    $('res-m').innerHTML = ok
      ? 'מיר האבן באקומען אייער נדבה פון <b>$' + money(G.amount) + '</b>' + (G.tier ? ' <b>(' + esc(G.tier + (G.day ? ' – ' + G.day : '')) + ')</b>' : '') + ' פאר <b>' + esc(G.fund.name) + '</b>.<br>תזכו למצוות!'
      : esc(C.yi(j.message) || (j.state === 'unclear' ? 'ביטע רעדט מיט׳ן אפיס איידער איר גיט נאכאמאל.' : 'ביטע פרובירט נאכאמאל, אדער מיט אן אנדערע קארד.'));
    $('res-ref').textContent = ok && (j.ref || j.masked) ? [j.ref ? 'Ref ' + j.ref : '', j.masked || ''].join('  ').trim() : '';
    $('res-again').hidden = ok || j.state === 'unclear';
    C.show('s-result');
  }
  $('res-again').onclick = function () { cardOpen(); };

  function err(id, m) { $(id).textContent = m || ''; }
  boot();
})();
