/* Shared by cascadeshul.org/pay and /give. The pages live on the shul's site; the shul kiosk system only does the
   charging behind the scenes (it answers only these few calls from this site). Nothing about a card is kept here. */
(function () {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8789' : 'https://lockers.cascadeshul.org';   // the shul's own address: home filters stop workers.dev (2026-12-23)
  var C = window.CS = {};
  C.$ = function (id) { return document.getElementById(id); };
  C.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  C.fmt = function (n) { n = +n || 0; return n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  C.money = function (n) { return (+n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  /* one step on screen at a time; the phone's Back button goes back a step */
  var hist = [];
  C.show = function (id, noPush) {
    document.querySelectorAll('.step').forEach(function (s) { s.hidden = s.id !== id; });
    if (!noPush && hist[hist.length - 1] !== id) { hist.push(id); history.pushState({ s: id }, ''); }
    window.scrollTo(0, 0);
    var f = document.querySelector('#' + id + ' [data-focus]'); if (f && matchMedia('(min-width:700px)').matches) setTimeout(function () { f.focus(); }, 60);
  };
  C.back = function () { history.back(); };
  window.addEventListener('popstate', function () {
    hist.pop(); var id = hist[hist.length - 1];
    if (!id) { location.href = '/'; return; }
    if (C.onBack && C.onBack(id) === false) return;
    C.show(id, true);
  });

  var kind = '', tok = '';
  C.start = async function (what) {
    kind = what; tok = sessionStorage.getItem('cs-' + what) || '';
    if (!tok) await pass();
    return C.get('/api/kiosk');
  };
  async function pass() {
    var r = await fetch(API + '/api/web/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ for: kind }) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || !j.token) { var e = new Error(j.error || 'not open'); e.status = r.status; e.closed = true; throw e; }
    tok = j.token; sessionStorage.setItem('cs-' + kind, tok);
  }
  async function call(path, body, again) {
    var r;
    try {
      r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: body ? JSON.stringify(body) : undefined });
    } catch (e) { var n = new Error('ס׳איז נישט דורכגעגאנגען. ביטע פרובירט נאכאמאל.'); n.net = true; throw n; }
    var j = await r.json().catch(function () { return {}; });
    if (r.status === 401 && !again) { sessionStorage.removeItem('cs-' + kind); await pass(); return call(path, body, true); }
    if (!r.ok) { var x = new Error(C.yi(j.error) || 'ס׳איז עפעס נישט גוט געגאנגען. ביטע פרובירט נאכאמאל.'); x.status = r.status; throw x; }
    return j;
  }
  /* the kiosk answers in English; the common answers are said here in plain Yiddish */
  var YI = [
    [/^That PIN is not right/, 'דער קאוד איז נישט ריכטיג.'],
    [/^That PIN has expired/, 'דער קאוד איז שוין אלט. שיקט א נייעם.'],
    [/^Too many wrong PINs/, 'צופיל מאל פאלש. שיקט א נייעם קאוד.'],
    [/^Too many PINs were sent/, 'מיר האבן שוין געשיקט צופיל קאודס צו דעם נומער. ביטע ווארט 15 מינוט.'],
    [/^Too many look-ups/, 'צופיל מאל פרובירט. ביטע ווארט א פאר מינוט.'],
    [/already has a bill on your Donor Fuse page/, 'פאר דעם לאקער איז שוין געמאכט א חשבון אין Donor Fuse. ביטע באצאלט עס דארט מיט א קרעדיט קארד.'],
    [/^We did not find a locker for this cell/, 'מיר האבן נישט געטראפן קיין לאקער אויף דעם סעלפאון נומער. ביטע רופט די שול אפיס.'],
    [/^Locker renewals are not open/, 'מען קען נאך נישט באצאלן פאר לאקערס. ביטע רופט די שול אפיס.'],
    [/^We did not find that phone number/, 'מיר האבן נישט געטראפן דעם נומער. ביטע רעדט מיט׳ן אפיס.'],
    [/^Please enter the full 10-digit phone number|^Please enter your full 10-digit phone number/, 'ביטע לייגט אריין א גאנצן טעלעפאן נומער (10 ציפערן).'],
    [/^Please enter your own cell phone number/, 'ביטע לייגט אריין אייער אייגענעם סעלפאון נומער.'],
    [/^There is no cell phone on file/, 'מיר האבן נישט אייער סעלפאון נומער. ביטע רעדט מיט׳ן אפיס.'],
    [/^Card was declined|^The card was declined|^Card declined/, 'די קארד איז נישט דורכגעגאנגען.'],
    [/^Please check the card number/, 'ביטע קוקט איבער דעם קארד נומער.'],
    [/^Please check the expiry date/, 'ביטע קוקט איבער דעם Exp (MM/YY).'],
    [/^That is a (bank|credit) card, not a charity card/, 'דאס איז א באנק קארד, נישט קיין צדקה קארד. דא גייט נאר א צדקה קארד.'],
    [/^A payment is already in progress|^Your payment is already going through/, 'עס גייט שוין דורך. ביטע ווארט א מאמענט.'],
    [/^The amount must be between \$([\d.]+) and \$([\d.]+)/, function (m) { return 'דער סכום דארף זיין צווישן $' + m[1] + ' און $' + m[2] + '.'; }],
    [/^Please go back and enter your phone number again/, 'ביטע גייט צוריק און לייגט אריין אייער נומער נאכאמאל.'],
    [/not open|not switched on/, 'מען קען דאס יעצט נישט טון דא. ביטע רעדט מיט׳ן אפיס.'],
    [/^This link is not valid/, 'דער לינק איז נישט גוט. ביטע רופט די שול אפיס.'],
    [/^Please call the shul office|^Please see the office|^Please call the office/, 'ביטע רופט די שול אפיס.'],
  ];
  C.yi = function (m) {
    m = String(m || ''); if (!m) return m;
    for (var i = 0; i < YI.length; i++) { var x = YI[i][0].exec(m); if (x) return typeof YI[i][1] === 'function' ? YI[i][1](x) : YI[i][1]; }
    return m;
  };
  C.get = function (p) { return call(p); };
  C.post = function (p, b) { return call(p, b || {}); };

  /* the charity card: number, MM/YY, CVV - typed on the phone's own number pad */
  C.bankCard = function (n) { return /^4/.test(n) || /^5[1-5]/.test(n) || /^3[47]/.test(n) || (+n.slice(0, 4) >= 2221 && +n.slice(0, 4) <= 2720); };
  C.cardWire = function (pre, onChange) {
    var num = C.$(pre + '-num'), exp = C.$(pre + '-exp'), cvv = C.$(pre + '-cvv');
    num.addEventListener('input', function () { var d = num.value.replace(/\D/g, '').slice(0, 19); num.value = d.replace(/(.{4})/g, '$1 ').trim(); if (d.length >= 16) exp.focus(); onChange(); });
    exp.addEventListener('input', function () { var d = exp.value.replace(/\D/g, '').slice(0, 4); exp.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; if (d.length === 4) cvv.focus(); onChange(); });
    cvv.addEventListener('input', function () { cvv.value = cvv.value.replace(/\D/g, '').slice(0, 4); onChange(); });
  };
  C.card = function (pre) {
    var n = C.$(pre + '-num').value.replace(/\D/g, ''), e = C.$(pre + '-exp').value.replace(/\D/g, ''), v = C.$(pre + '-cvv').value.replace(/\D/g, '');
    return { number: n, exp: e, cvv: v, ok: n.length >= 12 && e.length === 4 && +e.slice(0, 2) >= 1 && +e.slice(0, 2) <= 12 };
  };
  C.cardClear = function (pre) { ['num', 'exp', 'cvv'].forEach(function (k) { C.$(pre + '-' + k).value = ''; }); };

  /* the typed credit card (2026-12-22): Donor Fuse's own secure boxes (hosted.js), so the number never passes through us.
     Shown only once the office has put Donor Fuse's public key in (kiosk admin > Bills); until then the page is charity card only. */
  C.cardWays = function (CFG, go, onPick) {
    var b = CFG.bills || {}, avail = !!(b.ways && b.ways.card && b.publicKey && !b.dfDemo), ready = false, loading = null;
    var W = { way: 'charity', avail: avail };
    function hosted() {
      if (ready || loading) return;
      loading = (async function () {
        if (typeof DonorFuseHostedClient === 'undefined') await new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'https://donate.donorfuse.com/assets/hosted.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
        await DonorFuseHostedClient.Init({ publicApiKey: b.publicKey, ccFieldId: 'CrecitCardNumberId', expFieldId: 'expDateId', cvvFieldId: 'cvvId' }, function () { ready = true; W.refresh(); });
      })().catch(function () { loading = null; C.$('cc-err').textContent = 'די קרעדיט קארד איז נישט ארויפגעקומען. ביטע פרובירט נאכאמאל, אדער ניצט א צדקה קארד.'; });
    }
    W.refresh = function () { if (!go.classList.contains('busy')) go.disabled = W.way === 'card' ? !ready : !C.card('cc').ok; };
    W.pick = function (w) {
      W.way = w; C.$('cc-err').textContent = '';
      C.$('w-charity').classList.toggle('on', w === 'charity'); C.$('w-card').classList.toggle('on', w === 'card');
      C.$('f-charity').hidden = w !== 'charity'; C.$('f-card').hidden = w !== 'card';
      if (w === 'card') hosted();
      W.refresh(); if (onPick) onPick(w);
    };
    W.open = function () {
      C.$('cc-ways').hidden = !avail; C.$('bar-one').hidden = avail; C.$('bar-two').hidden = !avail;
      W.pick('charity');
    };
    /* what goes with the charge: the charity card typed here, or a one-time token from Donor Fuse's boxes */
    W.payload = async function () {
      if (W.way === 'charity') { var c = C.card('cc'); return { method: 'charity', charity: { number: c.number, exp: c.exp, cvv: c.cvv } }; }
      var t = await new Promise(function (res) { DonorFuseHostedClient.GenerateToken(res); });
      if (!t || !t.success) throw new Error(C.yi(t && t.error) || 'ביטע קוקט איבער די קארד.');
      return { method: 'card', card: { token: t.token, expDate: t.expDate, isDuplicate: !!t.isDuplicate } };
    };
    C.$('w-charity').onclick = function () { W.pick('charity'); };
    C.$('w-card').onclick = function () { W.pick('card'); };
    return W;
  };

  C.busy = function (btn, on, label) { btn.disabled = !!on; if (label != null) btn.textContent = label; btn.classList.toggle('busy', !!on); };
  C.closed = function (msg) { C.$('closed-msg').textContent = msg || ''; C.show('s-closed'); };
})();
