/* cascadeshul.org/pay - see your balance and pay it. Phone number -> PIN to the cell on file -> balance -> charity card. */
(function () {
  var C = window.CS, $ = C.$, esc = C.esc, fmt = C.fmt, money = C.money;
  var CFG = null, B = { phone: '', to: '', via: '', token: '', members: [], m: null, sel: [], amount: 0, months: 0 };

  C.onBack = function (id) { if (id === 's-bal' || id === 's-pick') { B.months = 0; } };

  async function boot() {
    try { CFG = await C.start('pay'); }
    catch (e) { return C.closed(e.closed ? 'באצאלן אנליין איז יעצט נישט אפן. ביטע רעדט מיט׳ן אפיס.' : e.message); }
    if (!CFG.bills) return C.closed('באצאלן אנליין איז יעצט נישט אפן. ביטע רעדט מיט׳ן אפיס.');
    C.show('s-phone');
  }

  /* 1 - phone number */
  $('ph-go').onclick = async function () {
    var p = $('ph').value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (p.length !== 10) return err('ph-err', 'ביטע לייגט אריין א גאנצן טעלעפאן נומער (10 ציפערן).');
    B.phone = p; err('ph-err', '');
    C.busy(this, true, 'מען זוכט...');
    try { got(await C.post('/api/bill/lookup', { phone: p })); }
    catch (e) { err('ph-err', e.message); }
    C.busy(this, false, 'ווייטער');
  };
  $('ph').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('ph-go').click(); });

  function got(j) {
    if (j.step === 'choose') { B.to = j.to; $('pin-to').textContent = String(j.to).slice(-4); return C.show('s-pin'); }
    if (j.step === 'code') { B.via = j.via; B.to = j.to; return codeShow(); }
    if (j.step === 'pick') return found(j);
  }
  /* 2 - how to get the PIN */
  async function pinSend(via, btn) {
    err('pin-err', ''); C.busy(btn, true);
    try { got(await C.post('/api/bill/lookup', { phone: B.phone, via: via })); }
    catch (e) { err('pin-err', e.message); err('code-err', e.message); }
    C.busy(btn, false);
  }
  $('pin-sms').onclick = function () { pinSend('sms', this); };
  $('pin-call').onclick = function () { pinSend('call', this); };
  function codeShow() {
    var to = 'דעם סעל וואס ענדיגט זיך מיט ' + String(B.to).slice(-4);
    $('code-to').textContent = B.via === 'call' ? 'מיר רופן יעצט ' + to + '. לייגט אריין דעם PIN וואס איר הערט.' : 'לייגט אריין דעם PIN וואס מיר האבן געטעקסט צו ' + to;
    $('code').value = ''; err('code-err', ''); C.show('s-code');
  }
  /* 3 - the PIN */
  $('code').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 5); if (this.value.length === 5) $('code-go').click(); });
  $('code-go').onclick = async function () {
    var c = $('code').value; if (c.length !== 5) return err('code-err', 'דער PIN האט 5 ציפערן.');
    C.busy(this, true, 'מען קוקט...');
    try { found(await C.post('/api/bill/verify', { phone: B.phone, code: c })); }
    catch (e) { err('code-err', e.message); $('code').value = ''; }
    C.busy(this, false, 'עפענען');
  };
  $('code-again').onclick = function () { $('pin-to').textContent = String(B.to).slice(-4); C.show('s-pin'); };

  /* 4 - which account */
  function found(j) {
    B.token = j.token; B.members = j.members || [];
    if (B.members.length === 1) return bal(0);
    $('pick-list').innerHTML = B.members.map(function (m, i) { return '<button class="row" data-i="' + i + '"><span dir="auto">' + esc(m.name) + '</span><b>$' + money(Math.max(0, m.balance)) + '</b></button>'; }).join('');
    $('pick-list').querySelectorAll('button').forEach(function (b) { b.onclick = function () { bal(+b.dataset.i); }; });
    C.show('s-pick');
  }
  /* 5 - the balance, and what to pay */
  function bal(i) {
    var m = B.m = B.members[i], due = m.balance > 0.004;
    B.sel = []; B.months = 0;
    $('bal-name').textContent = m.name;
    $('bal-amt').textContent = money(Math.max(0, m.balance));
    var items = due ? (m.items || []) : [], plans = due ? (m.plans || []) : [];
    var sd = function (s) { var x = new Date(s + 'T12:00:00'); return isNaN(x) ? '' : x.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
    var more = function (it) { return [sd(it.date), it.paid > 0.004 && it.amount ? 'התחייבות $' + fmt(it.amount) : '', it.paid > 0.004 ? 'באצאלט $' + fmt(it.paid) : '', it.plan > 0.004 ? '$' + fmt(it.plan) + ' איז אויף א צאל־פלאן' : ''].filter(Boolean).join(' · '); };
    var pick = items.length > 1;
    $('bal-items').innerHTML = (pick ? '<p class="hint">צייכנט אן וואס איר ווילט באצאלן — אדער באצאלט דעם גאנצן באלאנס</p>' : '')
      + items.map(function (it) {
        return (pick ? '<button class="item" data-id="' + esc(it.id) + '"><span class="ck"></span>' : '<div class="item still">')
          + '<span class="tx"><span class="l" dir="auto">' + esc(it.label) + '</span><span class="d">' + esc(more(it)) + '</span></span><b>$' + money(it.open) + '</b>' + (pick ? '</button>' : '</div>');
      }).join('')
      + (plans.length ? '<p class="hint">שוין אויף א חודש׳ליכן פלאן</p>' + plans.map(function (p) { return '<div class="item still"><span class="tx"><span class="l">חודש׳ליכער פלאן</span><span class="d">' + esc((p.per ? '$' + fmt(p.per) + ' א חודש · ' : '') + 'נאך $' + fmt(p.open) + ' צו קומען') + '</span></span></div>'; }).join('') : '');
    $('bal-items').querySelectorAll('button.item').forEach(function (b) { b.onclick = function () { var id = b.dataset.id; B.sel = B.sel.indexOf(id) >= 0 ? B.sel.filter(function (x) { return x !== id; }) : B.sel.concat(id); selShow(); }; });
    $('bal-none').hidden = due; $('bal-pay').hidden = !due;
    $('other').value = '';
    selShow(); C.show('s-bal');
  }
  function cap() { var m = B.m, its = (m.items || []).filter(function (i) { return B.sel.indexOf(i.id) >= 0; }); return its.length ? Math.round(its.reduce(function (a, i) { return a + i.open; }, 0) * 100) / 100 : m.balance; }
  function selShow() {
    var c = cap(), n = B.sel.length;
    $('bal-items').querySelectorAll('button.item').forEach(function (b) { b.classList.toggle('on', B.sel.indexOf(b.dataset.id) >= 0); });
    $('pay-full').innerHTML = (n ? 'באצאלן די ' + n + ' אויסגעקליבענע' : 'באצאלן דעם גאנצן באלאנס') + '<small dir="ltr">$' + money(c) + '</small>';
    $('other-wrap').hidden = !(c > 1);
    $('pay-month').hidden = !months(c).length;
    err('bal-err', '');
  }
  function months(a) {
    var mo = CFG.bills && CFG.bills.monthly; if (!mo) return [];
    return [2, 3, 4, 5, 6, 8, 10, 12, 18, 24, 36].filter(function (n) { return n <= mo.maxMonths && a / n >= mo.minPer - 0.004; });
  }
  $('pay-full').onclick = function () { B.amount = cap(); B.months = 0; cardOpen(); };
  $('other-go').onclick = function () {
    var a = Math.round(parseFloat($('other').value.replace(/[^\d.]/g, '')) * 100) / 100, c = cap();
    if (!(a >= 1)) return err('bal-err', 'ביטע שרייבט א סכום.');
    if (a > c + 0.004) return err('bal-err', 'דאס מערסטע איז $' + money(c) + '.');
    B.amount = a; B.months = 0; cardOpen();
  };
  $('pay-month').onclick = function () {
    B.amount = cap();
    $('plan-amt').textContent = money(B.amount);
    $('plan-list').innerHTML = months(B.amount).map(function (n) { return '<button class="row" data-n="' + n + '"><span>' + n + ' חדשים</span><b>$' + money(Math.round(B.amount / n * 100) / 100) + ' א חודש</b></button>'; }).join('');
    $('plan-list').querySelectorAll('button').forEach(function (b) { b.onclick = function () { B.months = +b.dataset.n; cardOpen(); }; });
    C.show('s-plan');
  };

  /* 6 - the charity card */
  function payLabel() { return B.months ? 'אנהייבן · \u2066$' + money(Math.round(B.amount / B.months * 100) / 100) + '\u2069 א חודש × ' + B.months : 'באצאלן \u2066$' + money(B.amount) + '\u2069'; }
  function cardOpen() {
    C.cardClear('cc'); err('cc-err', '');
    $('cc-what').textContent = B.months ? B.months + ' חודש׳ליכע צאלונגען פון $' + money(Math.round(B.amount / B.months * 100) / 100) + ' · די ערשטע היינט' : B.m.name;
    $('cc-amt').textContent = money(B.amount);
    $('cc-go').textContent = payLabel(); $('cc-go').disabled = true;
    C.show('s-card');
  }
  C.cardWire('cc', function () { if (!$('cc-go').classList.contains('busy')) $('cc-go').disabled = !C.card('cc').ok; err('cc-err', ''); });
  $('cc-go').onclick = async function () {
    var c = C.card('cc'); if (!c.ok) return;
    if (C.bankCard(c.number)) { C.cardClear('cc'); this.disabled = true; return err('cc-err', 'דאס איז א באנק קארטל, נישט קיין צדקה קארטל. דא קען מען באצאלן נאר מיט א צדקה קארטל.'); }
    C.busy(this, true, 'מען באצאלט...');
    try {
      var j = await C.post('/api/bill/charge', { target: { kind: 'bill', id: B.m.id, pledges: B.sel.length ? B.sel : undefined }, amount: B.amount, bill: B.token, method: 'charity', months: B.months || undefined, charity: { number: c.number, exp: c.exp, cvv: c.cvv } });
      C.cardClear('cc'); C.busy(this, false, payLabel()); this.disabled = true;
      result(j);
    } catch (e) { C.busy(this, false, payLabel()); this.disabled = !C.card('cc').ok; err('cc-err', e.message); }
  };

  /* 7 - the answer */
  function result(j) {
    var ok = j.state === 'approved', r = $('s-result');
    r.classList.toggle('bad', !ok);
    $('res-h').textContent = ok ? 'ישר כח!' : j.state === 'unclear' ? 'מיר האבן נישט באקומען קיין ענטפער' : 'די קארטל איז נישט דורכגעגאנגען';
    var b = +j.balance || 0;
    $('res-m').innerHTML = ok
      ? (j.planIssue ? 'אייער קארטל איז געטשארדזשט געווארן <b>$' + money(B.amount) + '</b>. ביטע רעדט מיט׳ן אפיס וועגן דעם חודש׳ליכן פלאן.'
        : j.plan ? 'אייער חודש׳ליכער פלאן איז אויפגעשטעלט. <b>$' + money(j.plan.per) + '</b> היינט, און יעדן חודש ביז ' + j.plan.months + ' צאלונגען.'
          : 'אייער צאלונג פון <b>$' + money(B.amount) + '</b> איז אנגענומען געווארן.' + (b > 0 ? '<br>עס בלייבט: <b>$' + money(b) + '</b>' : ''))
      : esc(j.message || (j.state === 'unclear' ? 'ביטע רעדט מיט׳ן אפיס איידער איר צאלט נאכאמאל.' : 'ביטע פרובירט נאכאמאל, אדער מיט אן אנדערע קארטל.'));
    $('res-ref').textContent = ok && (j.ref || j.masked) ? [j.ref ? 'Ref ' + j.ref : '', j.masked || ''].join('  ').trim() : '';
    $('res-again').hidden = ok || j.state === 'unclear';
    C.show('s-result');
  }
  $('res-again').onclick = function () { cardOpen(); };

  function err(id, m) { $(id).textContent = m || ''; }
  boot();
})();
