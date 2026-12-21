/* Shared by cascadeshul.org/pay and /give. The pages live on the shul's site; the shul kiosk system only does the
   charging behind the scenes (it answers only these few calls from this site). Nothing about a card is kept here. */
(function () {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8789' : 'https://shul-kiosk.cylc11206.workers.dev';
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
    } catch (e) { var n = new Error('עס איז נישט געלונגען צו פארבינדן. ביטע פרובירט נאכאמאל.'); n.net = true; throw n; }
    var j = await r.json().catch(function () { return {}; });
    if (r.status === 401 && !again) { sessionStorage.removeItem('cs-' + kind); await pass(); return call(path, body, true); }
    if (!r.ok) { var x = new Error(j.error || 'Something went wrong.'); x.status = r.status; throw x; }
    return j;
  }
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

  C.busy = function (btn, on, label) { btn.disabled = !!on; if (label != null) btn.textContent = label; btn.classList.toggle('busy', !!on); };
  C.closed = function (msg) { C.$('closed-msg').textContent = msg || ''; C.show('s-closed'); };
})();
