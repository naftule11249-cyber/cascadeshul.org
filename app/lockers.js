/* cascadeshul.org/lockers/?c=<code> - his own locker renewal link (texted to him). Keep the locker by paying, or let it go.
   His other open balances can be ticked and paid with it (now or monthly). The shul kiosk system does the charging. */
(function () {
  var C = window.CS, $ = C.$, esc = C.esc;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = (local ? 'http://localhost:8789' : 'https://lockers.cascadeshul.org') + '/api/renew/';   // the shul's own address: home filters let it through (workers.dev was stopped on his iPad 2026-12-23)
  var CODE = new URLSearchParams(location.search).get('c') || location.hash.slice(1) || '';
  var V = null, LINK = false, ALSO = {}, WAY = '', BUSY = false, HOSTED = false, PICK = {}, MODE = 'now', EXTRA = null;
  var money = function (n) { n = +n || 0; return '$' + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var usDate = function (d) { if (!d) return ''; var p = d.split('-'); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); };
  var lr = function (t) { return '\u2066' + t + '\u2069'; };

  // when a step fails on someone's phone, the server log gets one quiet line saying which step and why (no name, no phone)
  function tell(where, e) { try { navigator.sendBeacon(API + 'oops?w=' + encodeURIComponent(where) + '&m=' + encodeURIComponent(String(e && e.message ? e.name + ': ' + e.message : e).slice(0, 160))); } catch (x) {} }
  window.addEventListener('error', function (ev) { tell('js', ev.error || ev.message); });
  window.addEventListener('unhandledrejection', function (ev) { tell('promise', ev.reason); });
  async function api(path, body) {
    var r;
    try { r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ c: CODE }, body || {})) }); }
    catch (e) { tell(path, e); throw new Error('ס׳איז נישט דורכגעגאנגען. ביטע פרובירט נאכאמאל.'); }
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) { var x = new Error(C.yi(j.error) || 'ס׳איז עפעס נישט גוט געגאנגען. ביטע פרובירט נאכאמאל.'); x.status = r.status; throw x; }
    return j;
  }
  // 30 Dec 2026 his ask: a note to the office (wrong locker number, a balance that is different) - with or without paying
  function noteReset() { $('n-open').hidden = false; $('n-box').hidden = true; $('n-done').hidden = true; $('n-text').value = ''; $('n-send').disabled = false; $('n-err').textContent = ''; }
  $('n-open').onclick = function () { $('n-open').hidden = true; $('n-box').hidden = false; $('n-text').focus(); };
  $('n-send').onclick = async function () {
    var t = $('n-text').value.trim(); $('n-err').textContent = '';
    if (t.length < 2) { $('n-err').textContent = 'ביטע שרייבט וואס שטימט נישט.'; return; }
    $('n-send').disabled = true;
    try { await api('note', { note: t, from: 'link' }); $('n-box').hidden = true; $('n-done').hidden = false; }
    catch (e) { $('n-err').textContent = e.message; $('n-send').disabled = false; }
  };
  function done(kind, title, text, ref) {
    var s = $('s-done'); s.className = 'step panel ' + kind;
    $('d-h').textContent = title; $('d-m').innerHTML = text; $('d-ref').textContent = ref || '';
    var nb = $('nb'); if (kind === 'ok' && V) $('d-ref').after(nb); else if (nb.parentNode === s) $('s-main').appendChild(nb);
    C.show('s-done');
  }
  var callLine = function () { return V && V.phone ? '<br><span dir="ltr">' + esc(V.phone) + '</span>' : ''; };

  async function load() {
    if (!CODE) return C.show('s-find');
    try { V = await api('view'); }
    catch (e) { return C.closed(e.message); }
    var st = V.status;
    if (st === 'paid') {
      var all = [V.locker].concat((V.mine || []).filter(function (x) { return x.status === 'paid'; }).map(function (x) { return x.locker; }));
      return done('ok', 'Paid — thank you!', (all.length > 1 ? 'לאקערס ' : 'לאקער ') + all.map(function (l) { return '<b dir="ltr">' + esc(l) + '</b>'; }).join(', ') + (all.length > 1 ? ' זענען' : ' איז') + ' אייערס פאר ' + esc(V.year) + '.' + extraNote(), V.ref ? 'Confirmation: ' + V.ref : '');
    }
    if (st === 'no') return done('no', 'Noted', 'מיר האבן פארשריבן אז איר דארפט נישט דעם לאקער. אויב ס׳איז א טעות, ביטע רופט די שול אפיס.' + callLine());
    if (st === 'unclear') return done('wait', 'Please call the office', 'מיר ווייסן נישט צי ס׳איז דורכגעגאנגען. ביטע רופט די שול אפיס איידער איר באצאלט נאכאמאל.' + callLine());
    if (st === 'released' || st === 'late') return done('no', 'The time has passed', 'די צייט צו באצאלן פאר׳ן לאקער איז שוין פארביי. ביטע רופט די שול אפיס.' + callLine());
    $('who').textContent = V.name || '';
    $('lk').textContent = $('lk2').textContent = V.locker;
    $('yr').textContent = V.year;
    $('pr').textContent = money(V.price);
    var more = (V.mine || []).filter(function (x) { return x.status !== 'paid'; });
    $('more').hidden = !more.length;
    $('more-list').innerHTML = more.map(function (x) { if (!(x.c in ALSO)) ALSO[x.c] = true; return '<button class="item" data-c="' + esc(x.c) + '"><span class="ck"></span><span class="tx"><span class="l">Locker <bdi dir="ltr">' + esc(x.locker) + '</bdi></span></span><b>' + money(x.price) + '</b></button>'; }).join('');
    $('more-list').querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (BUSY) return; ALSO[b.dataset.c] = !ALSO[b.dataset.c]; keepLabel(); balChanged(); }; });
    keepLabel();
    $('when').innerHTML = V.deadline ? 'באצאלט ביז <b>' + esc((V.deadlineYi || '').replace(/ \(.*\)$/, '')) + '</b><br><span dir="ltr">' + esc(usDate(V.deadline)) + '</span>' : '';
    if (st === 'declined') $('when').innerHTML += '<br><span class="bad">די לעצטע קארד איז נישט דורכגעגאנגען. ביטע פרובירט נאכאמאל.</span>';
    document.querySelectorAll('.demo').forEach(function (d) { d.hidden = !V.demo; });
    LINK = !V.ways.card && !!V.cardLink;
    var BILLED = (V.cardWaiting || []).indexOf(V.locker) >= 0;
    $('w-card').hidden = !(V.ways.card || LINK); $('w-charity').hidden = !V.ways.charity || BILLED;
    if (V.cardWaiting && V.cardWaiting.length) $('when').innerHTML += '<br><span>אויב איר האט שוין באצאלט מיט א קרעדיט קארד, קען עס נעמען א פאר מינוט ביז עס ווייזט זיך דא.</span>';
    drawBal();
    noteReset(); $('s-main').appendChild($('nb'));
    C.show('s-main');
  }

  var alsoList = function () { return (V.mine || []).filter(function (x) { return x.status !== 'paid' && ALSO[x.c]; }); };
  var lockSum = function () { return Math.round(alsoList().reduce(function (a, x) { return a + x.price; }, V.price) * 100) / 100; };
  function keepLabel() {
    $('more-list').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', !!ALSO[b.dataset.c]); });
    var n = alsoList().length; $('lk2').textContent = [V.locker].concat(alsoList().map(function (x) { return x.locker; })).join(', ');
    $('keep').innerHTML = (n ? 'Keep my lockers ' : 'Keep my locker ') + '<small dir="ltr">' + money(lockSum()) + '</small>';
  }
  /* his other open balances: optional, paid with the same card after the locker - all now, or monthly */
  var items = function () { return V.other && V.other.items ? V.other.items : []; };
  var picked = function () { return items().filter(function (i) { return PICK[i.id]; }); };
  var pickedSum = function () { return Math.round(picked().reduce(function (a, i) { return a + i.open; }, 0) * 100) / 100; };
  var any = function () { return picked().length > 0; };
  function drawBal() {
    var list = items();
    $('bal').hidden = !list.length;
    if (!list.length) return;
    $('bal-list').innerHTML = list.map(function (i) {
      var d = i.date ? new Date(i.date + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
      return '<button class="item" data-id="' + esc(i.id) + '"><span class="ck"></span><span class="tx"><span class="l" dir="auto">' + esc(i.label) + '</span><span class="d">' + esc(d) + (i.amount && i.amount !== i.open ? ' · פון ' + money(i.amount) : '') + '</span></span><b>' + money(i.open) + '</b></button>';
    }).join('');
    $('bal-list').querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (BUSY) return; PICK[b.dataset.id] = !PICK[b.dataset.id]; balChanged(); }; });
    $('h-mon').hidden = !V.monthly;
    balChanged();
  }
  function monthsOk() {
    var m = V.monthly; if (!m) return [];
    var s = pickedSum(), out = [];
    for (var n = 2; n <= m.maxMonths; n++) if (s / n >= m.minPer - 0.004) out.push(n);
    return out;
  }
  function balChanged() {
    var ok = monthsOk();
    $('bal-list').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', !!PICK[b.dataset.id]); });
    $('bal-how').hidden = !any() || !V.monthly;
    $('h-mon').disabled = !ok.length;
    if (MODE === 'mon' && !ok.length) MODE = 'now';
    $('h-now').classList.toggle('on', MODE === 'now'); $('h-mon').classList.toggle('on', MODE === 'mon');
    $('mon-row').hidden = MODE !== 'mon';
    if (MODE === 'mon') {
      var cur = +$('months').value || 0;
      $('months').innerHTML = ok.map(function (n) { return '<option value="' + n + '"' + (n === cur ? ' selected' : '') + '>' + n + ' חדשים</option>'; }).join('');
      var n = +$('months').value;
      $('permo').textContent = money(Math.round(pickedSum() / n * 100) / 100) + ' יעדן חודש, ' + n + ' חדשים. דער ערשטער היינט.';
    }
    var s = pickedSum(), n2 = +$('months').value || 0, today = MODE === 'mon' && n2 ? Math.round(s / n2 * 100) / 100 : s;
    $('sum').innerHTML = [{ locker: V.locker, price: V.price }].concat(alsoList()).map(function (x) { return '<div><span>Locker ' + lr(esc(x.locker)) + '</span><b dir="ltr">' + money(x.price) + '</b></div>'; }).join('')
      + (any() ? '<div><span>וואס איר זענט נאך שולדיג' + (MODE === 'mon' ? ' (ערשטער חודש)' : '') + '</span><b dir="ltr">' + money(today) + '</b></div>' : '')
      + '<div class="tot"><span>Today</span><b dir="ltr">' + money(todayTotal()) + '</b></div>';
    if (WAY) payLabel();
  }
  function todayTotal() { var s = pickedSum(), n = +$('months').value || 0; return Math.round((lockSum() + (any() ? (MODE === 'mon' && n ? s / n : s) : 0)) * 100) / 100; }
  function payLabel() { $('go').innerHTML = (WAY === 'card' && LINK ? 'Next' : 'Pay') + ' <small dir="ltr">' + money(todayTotal()) + '</small>'; }
  $('h-now').onclick = function () { MODE = 'now'; balChanged(); };
  $('h-mon').onclick = function () { if (!monthsOk().length) return; MODE = 'mon'; balChanged(); };
  $('months').onchange = balChanged;
  function extraNote() {
    var x = EXTRA; if (!x) return '';
    if (x.state === 'approved') return '<div class="xnote ok">' + (x.months ? 'די ' + lr(money(x.amount)) + ' וואס איר זענט נאך שולדיג ווערט באצאלט יעדן חודש, ' + x.months + ' חדשים.' : 'די ' + lr(money(x.amount)) + ' וואס איר זענט נאך שולדיג איז אויך באצאלט.') + '</div>';
    if (x.state === 'declined') return '<div class="xnote bad">דער לאקער איז באצאלט. די ' + lr(money(x.amount)) + ' וואס איר זענט נאך שולדיג איז נישט דורכגעגאנגען, און מען האט דערפאר גארנישט גענומען.</div>';
    return '<div class="xnote bad">דער לאקער איז באצאלט. ביי די ' + lr(money(x.amount)) + ' וואס איר זענט נאך שולדיג ' + (x.state === 'unclear' ? 'ווייסן מיר נישט צי ס׳איז דורכגעגאנגען. ביטע רופט די אפיס איידער איר באצאלט נאכאמאל.' : 'איז נישט דורכגעגאנגען: ' + esc(C.yi(x.message || ''))) + '</div>';
  }

  $('keep').onclick = function () {
    C.show('s-pay');
    var only = (V.cardWaiting || []).indexOf(V.locker) >= 0 && LINK ? 'card' : V.ways.card && !V.ways.charity ? 'card' : !V.ways.card && V.ways.charity ? 'charity' : '';
    if (only) pick(only);
  };
  $('nope').onclick = async function () {
    if (!confirm('איר דארפט נישט דעם לאקער? מען וועט אים געבן פאר אן אנדערן.')) return;
    try { await api('no'); load(); } catch (e) { alert(e.message); }
  };
  document.querySelectorAll('.way').forEach(function (b) { b.onclick = function () { pick(b.dataset.w); }; });
  function pick(w) {
    if (BUSY) return;
    WAY = w; err('');
    document.querySelectorAll('.way').forEach(function (b) { b.classList.toggle('on', b.dataset.w === w); });
    $('f-card').hidden = w !== 'card' || LINK; $('f-charity').hidden = w !== 'charity'; $('f-cardlink').hidden = !(w === 'card' && LINK);
    $('bal').hidden = (w === 'card' && LINK) || !items().length;
    if (w === 'card' && LINK) { PICK = {}; balChanged(); }
    $('go').hidden = false; payLabel();
    $('go').disabled = w === 'card' && !LINK && !V.demo && !HOSTED;
    if (w === 'card' && !LINK) hosted();
  }
  async function hosted() {
    if (V.demo) { ['CrecitCardNumberId', 'expDateId', 'cvvId'].forEach(function (id) { $(id).innerHTML = '<span style="color:#B9B09A;letter-spacing:.3em">• • • •</span>'; }); return; }
    if (HOSTED) return;
    try {
      if (typeof DonorFuseHostedClient === 'undefined') await new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'https://donate.donorfuse.com/assets/hosted.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
      await DonorFuseHostedClient.Init({ publicApiKey: V.publicKey, ccFieldId: 'CrecitCardNumberId', expFieldId: 'expDateId', cvvFieldId: 'cvvId' }, function () { HOSTED = true; if (WAY === 'card' && !BUSY) $('go').disabled = false; });
    } catch (e) { err('ס׳איז נישט ארויפגעקומען. ביטע פרובירט נאכאמאל, אדער ניצט א צדקה קארד.'); }
  }
  C.cardWire('cc', function () { err(''); });
  function err(t) { $('perr').textContent = t || ''; }
  $('go').onclick = async function () {
    if (BUSY || !WAY) return;
    var go = this, pay = {};
    err('');
    if (WAY === 'charity') {
      var c = C.card('cc');
      if (c.number.length < 12) return err('ביטע שרייבט דעם גאנצן קארד נומער.');
      if (!c.ok) return err('ביטע שרייבט דעם Exp (MM/YY).');
      pay = { charity: { number: c.number, exp: c.exp, cvv: c.cvv } };
    }
    if (WAY === 'card' && LINK) {
      BUSY = true; C.busy(go, true, 'One moment...');
      try { var k = await api('cardbill', { also: alsoList().map(function (x) { return x.c; }) }); location.href = k.link; }
      catch (e) { err(e.message); BUSY = false; C.busy(go, false); payLabel(); }
      return;
    }
    BUSY = true; C.busy(go, true, 'One moment...');
    try {
      if (WAY === 'card') {
        if (V.demo) pay = { card: { token: 'demo-token', expDate: '', isDuplicate: false } };
        else {
          var t = await new Promise(function (res) { DonorFuseHostedClient.GenerateToken(res); });
          if (!t || !t.success) throw new Error((t && t.error) || 'ביטע קוקט איבער די קארד.');
          pay = { card: { token: t.token, expDate: t.expDate, isDuplicate: !!t.isDuplicate } };
        }
      }
      var ids = Object.keys(PICK).filter(function (k) { return PICK[k]; });
      var extra = ids.length ? { pledges: ids, months: MODE === 'mon' ? +$('months').value || 0 : 0 } : undefined;
      var j = await api('pay', Object.assign({ method: WAY, extra: extra, also: alsoList().map(function (x) { return x.c; }) }, pay));
      C.cardClear('cc');
      BUSY = false; C.busy(go, false); payLabel();
      if (j.state === 'approved') { EXTRA = j.extra || null; return load(); }
      if (j.state === 'unclear') return done('wait', 'Please call the office', esc(C.yi(j.message)) + callLine());
      err(C.yi(j.message || 'Card was declined') + ' ביטע פרובירט אן אנדערע קארד.');
    } catch (e) {
      BUSY = false; C.busy(go, false); payLabel(); go.disabled = WAY === 'card' && !V.demo && !HOSTED; err(e.message);
    }
  };
  /* no link? find the locker by his cell: phone -> code to that cell -> his locker(s) */
  var F = {};
  var ferr = function (id, m) { $(id).textContent = m || ''; };
  async function fpost(path, body) {
    var r;
    try { r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); }
    catch (e) { tell(path, e); throw new Error('ס׳איז נישט דורכגעגאנגען. ביטע פרובירט נאכאמאל.'); }
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(C.yi(j.error) || 'ס׳איז עפעס נישט גוט געגאנגען. ביטע פרובירט נאכאמאל.');
    return j;
  }
  function fgot(j) {
    F.to = String(j.to || '').slice(-4);
    if (j.step === 'choose') { $('fpin-to').textContent = F.to; return C.show('s-fpin'); }
    $('fcode-to').textContent = j.via === 'call' ? 'מיר רופן יעצט אייער סעלפאון וואס ענדיגט זיך מיט ' + F.to + '. לייגט אריין דעם קאוד וואס איר הערט.' : 'מיר האבן געשיקט א קאוד צו אייער סעלפאון וואס ענדיגט זיך מיט ' + F.to + '. לייגט עס אריין דא.';
    $('fcode').value = ''; ferr('fcode-err'); C.show('s-fcode');
  }
  $('fph-go').onclick = async function () {
    var p = $('fph').value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (p.length !== 10) return ferr('fph-err', 'ביטע לייגט אריין א גאנצן סעלפאון נומער (10 ציפערן).');
    F.phone = p; ferr('fph-err'); C.busy(this, true, 'One moment...');
    try { fgot(await fpost('find', { phone: p })); } catch (e) { ferr('fph-err', e.message); }
    C.busy(this, false, 'Next');
  };
  $('fph').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('fph-go').click(); });
  async function fsend(via, btn) {
    ferr('fpin-err'); C.busy(btn, true);
    try { fgot(await fpost('find', { phone: F.phone, via: via })); } catch (e) { ferr('fpin-err', e.message); }
    C.busy(btn, false);
  }
  $('fpin-sms').onclick = function () { fsend('sms', this); };
  $('fpin-call').onclick = function () { fsend('call', this); };
  $('fcode').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 5); if (this.value.length === 5) $('fcode-go').click(); });
  $('fcode-again').onclick = function () { $('fpin-to').textContent = F.to; C.show('s-fpin'); };
  function open(c) { CODE = c; history.replaceState(history.state, '', '?c=' + c); load(); }
  $('fcode-go').onclick = async function () {
    var c = $('fcode').value; if (c.length !== 5) return ferr('fcode-err', 'דער קאוד האט 5 ציפערן.');
    C.busy(this, true, 'One moment...');
    try {
      var L = (await fpost('found', { phone: F.phone, code: c })).lockers || [];
      var first = L.filter(function (x) { return x.status !== 'paid' && x.status !== 'no'; })[0] || L[0];
      if (first) open(first.c);
      else {
        $('fpick-list').innerHTML = L.map(function (x, i) { return '<button class="btn lt" data-i="' + i + '">Locker <bdi dir="ltr">' + esc(x.locker) + '</bdi></button>'; }).join('');
        [].forEach.call($('fpick-list').querySelectorAll('button'), function (b) { b.onclick = function () { open(L[+b.dataset.i].c); }; });
        C.show('s-fpick');
      }
    } catch (e) { ferr('fcode-err', e.message); $('fcode').value = ''; }
    C.busy(this, false, 'Next');
  };

  load();
})();
