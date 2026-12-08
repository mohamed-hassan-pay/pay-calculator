(function () {
  "use strict";
  var KEY = "pay.v2";
  var DEF = { day: "", fri: "", night: "", early: "35", hideNight: false, months: {} };
  var DAYN = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var MON = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  var S = load();
  var cur = { y: 2026, m: 11 };
  var edit = false, confirmClear = false;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEF));
      var o = JSON.parse(raw) || {};
      var s = Object.assign({}, DEF, o);
      s.months = o.months || {};
      return s;
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function mk() { return cur.y + "-" + (cur.m + 1); }
  function md() {
    var v = S.months[mk()] || {};
    return { w: v.w || [], n: v.n || [], plus: v.plus || "", minus: v.minus || "", e: v.e || {} };
  }
  function setMd(p) { var v = Object.assign(md(), p); S.months[mk()] = v; save(); }
  function num(s) {
    var t = parseFloat(String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); }).replace(",", "."));
    return isFinite(t) ? t : 0;
  }
  function r2(v) { return Math.round(v * 100) / 100; }
  function eg(v) { return r2(v) + " جنيه"; }
  function dim() { return new Date(Date.UTC(cur.y, cur.m + 1, 0)).getUTCDate(); }
  function dow(d) { return new Date(Date.UTC(cur.y, cur.m, d)).getUTCDay(); }
  function isFri(d) { return dow(d) === 5; }
  function earlyHours() { var e = md().e || {}, t = 0; for (var k in e) t += Number(e[k]) || 0; return t; }
  function earlyList() { var e = md().e || {}, a = []; for (var k in e) if (e[k] > 0) a.push(Number(k)); return a.sort(function (x, y) { return x - y; }); }

  function calc() {
    var m = md(), dayR = num(S.day), friR = num(S.fri), nightR = num(S.night), eRate = num(S.early);
    var fri = 0, norm = 0;
    for (var i = 0; i < m.w.length; i++) { if (isFri(m.w[i])) fri++; else norm++; }
    var A = norm * dayR, B = fri * friR, C = m.n.length * nightR, P = num(m.plus), M = num(m.minus);
    var eh = earlyHours(), E = eh * eRate;
    return {
      dayR: dayR, friR: friR, nightR: nightR, eRate: eRate,
      norm: norm, fri: fri, night: m.n.length,
      A: A, B: B, C: C, P: P, M: M, eh: eh, E: E,
      total: A + B + C + P - M - E
    };
  }

  var ICON = {
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.1 4M6.6 6.7C3.6 8.6 2 12 2 12s3.5 7 10 7a9.6 9.6 0 004.3-1"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>'
  };

  var root = document.getElementById("root");
  var app = document.createElement("div");
  app.className = "pay-app";
  app.setAttribute("lang", "ar");
  app.setAttribute("dir", "rtl");
  root.appendChild(app);

  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); var f = document.createDocumentFragment(); while (t.content.firstChild) f.appendChild(t.content.firstChild); return f; }

  function build() {
    app.innerHTML = "";
    app.appendChild(h(
      '<div class="pay-bar">' +
        '<div class="pay-top"><h1>حاسبة المرتب</h1>' +
          '<div class="pay-tools">' +
            '<button type="button" class="pay-ib" id="eye" aria-label="إخفاء السهر">' + ICON.eye + '</button>' +
            '<button type="button" class="pay-ib" id="pencil" aria-label="تعديل">' + ICON.pencil + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="pay-mon">' +
          '<button type="button" class="pay-ib" id="prev" aria-label="الشهر اللي قبله">' + ICON.prev + '</button>' +
          '<b id="monlabel"></b>' +
          '<button type="button" class="pay-ib" id="next" aria-label="الشهر اللي بعده">' + ICON.next + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="pay-hero">' +
        '<small>إجمالي مرتب الشهر</small>' +
        '<div class="pay-total"><i id="total">0</i><span>جنيه</span></div>' +
        '<div class="pay-chips" id="chips"></div>' +
      '</div>' +
      '<div id="editwrap"></div>' +
      '<div class="pay-card">' +
        '<h2>الحساب</h2>' +
        '<div id="lines"></div>' +
        '<div class="pay-grid2">' +
          '<label class="pay-fld">إضافات<input id="plus" inputmode="decimal" value=""></label>' +
          '<label class="pay-fld">خصومات وسلف<input id="minus" inputmode="decimal" value=""></label>' +
        '</div>' +
      '</div>' +
      '<div class="pay-card">' +
        '<h2>الأيام</h2>' +
        '<div id="days"></div>' +
        '<p class="pay-hint">دوس على الساعة اللي جنب اليوم لو بصمت بدري: كل دوسة تزود ساعة، وبعد ٣ ساعات بتقفل. الساعة بتتخصم بسعرها اللي في الإعدادات.</p>' +
      '</div>' +
      '<p class="pay-hint pay-foot">البيانات محفوظة على جهازك فقط</p>'
    ));

    app.querySelector("#eye").addEventListener("click", function () { S.hideNight = !S.hideNight; save(); paint(); });
    app.querySelector("#pencil").addEventListener("click", function () { edit = !edit; confirmClear = false; paint(); });
    app.querySelector("#prev").addEventListener("click", function () { shift(-1); });
    app.querySelector("#next").addEventListener("click", function () { shift(1); });
    app.querySelector("#plus").addEventListener("input", function (e) { setMd({ plus: e.target.value }); paintTotals(); });
    app.querySelector("#minus").addEventListener("input", function (e) { setMd({ minus: e.target.value }); paintTotals(); });

    paint();
  }

  function shift(n) {
    var t = cur.y * 12 + cur.m + n;
    cur = { y: Math.floor(t / 12), m: ((t % 12) + 12) % 12 };
    confirmClear = false;
    paint();
  }

  function paint() {
    var c = calc(), m = md();
    var eye = app.querySelector("#eye"), pen = app.querySelector("#pencil");
    eye.innerHTML = S.hideNight ? ICON.eyeoff : ICON.eye;
    eye.setAttribute("aria-label", S.hideNight ? "إظهار السهر" : "إخفاء السهر");
    eye.className = "pay-ib" + (S.hideNight ? " on" : "");
    pen.innerHTML = edit ? ICON.check : ICON.pencil;
    pen.setAttribute("aria-label", edit ? "إنهاء التعديل" : "تعديل");
    pen.className = "pay-ib" + (edit ? " on" : "");
    app.querySelector("#monlabel").textContent = MON[cur.m] + " " + cur.y;
    app.querySelector("#plus").value = m.plus;
    app.querySelector("#minus").value = m.minus;
    paintEdit();
    paintDays();
    paintTotals();
  }

  function paintTotals() {
    var c = calc(), m = md();
    var el = app.querySelector("#total");
    el.textContent = r2(c.total);
    var chips = [];
    chips.push('<span class="pay-chip">' + m.w.length + ' يوم شغل</span>');
    if (!S.hideNight) chips.push('<span class="pay-chip">' + c.night + ' سهر</span>');
    if (c.eh > 0) chips.push('<span class="pay-chip pay-chip-e">' + ICON.clock + '<b>' + c.eh + '</b></span>');
    app.querySelector("#chips").innerHTML = chips.join("");

    var lines = [
      ['أيام عادية', c.norm + ' × ' + r2(c.dayR) + ' = ' + eg(c.A), false],
      ['أيام الجمعة', c.fri + ' × ' + r2(c.friR) + ' = ' + eg(c.B), false]
    ];
    if (!S.hideNight) lines.push(['السهر', c.night + ' × ' + r2(c.nightR) + ' = ' + eg(c.C), false]);
    lines.push(['إضافات', eg(c.P), false]);
    lines.push(['خصومات وسلف', eg(c.M), false]);
    if (c.eh > 0) lines.push(['بدري', c.eh + ' س × ' + r2(c.eRate) + ' = ' + eg(c.E), true]);
    lines.push(['الإجمالي', eg(c.total), false]);
    app.querySelector("#lines").innerHTML = lines.map(function (l) {
      return '<div class="pay-ln' + (l[2] ? ' neg' : '') + '"><span>' + l[0] + '</span><span>' + l[1] + '</span></div>';
    }).join("");
  }

  function paintEdit() {
    var wrap = app.querySelector("#editwrap");
    if (!edit) { wrap.innerHTML = ""; return; }
    wrap.innerHTML =
      '<div class="pay-card pay-edit">' +
        '<h2>الإعدادات (وضع التعديل)</h2>' +
        '<div class="pay-grid2">' +
          '<label class="pay-fld">سعر اليوم<input id="r-day" inputmode="decimal"></label>' +
          '<label class="pay-fld">سعر الجمعة<input id="r-fri" inputmode="decimal"></label>' +
        '</div>' +
        (S.hideNight ? '' : '<label class="pay-fld">سعر السهرة (فوق اليوم)<input id="r-night" inputmode="decimal"></label>') +
        '<label class="pay-fld">خصم ساعة البدري<input id="r-early" inputmode="decimal"></label>' +
        '<button type="button" class="pay-danger" id="clr">' + (confirmClear ? "اضغط تاني للتأكيد" : "مسح تعليمات الشهر ده") + '</button>' +
        '<p class="pay-hint" style="margin:8px 0 0">اقفل التعديل بالقلم تاني لما تخلص.</p>' +
      '</div>';
    wrap.querySelector("#r-day").value = S.day;
    wrap.querySelector("#r-fri").value = S.fri;
    if (!S.hideNight) wrap.querySelector("#r-night").value = S.night;
    wrap.querySelector("#r-early").value = S.early;
    wrap.querySelector("#r-day").addEventListener("input", function (e) { S.day = e.target.value; save(); paintTotals(); });
    wrap.querySelector("#r-fri").addEventListener("input", function (e) { S.fri = e.target.value; save(); paintTotals(); });
    if (!S.hideNight) wrap.querySelector("#r-night").addEventListener("input", function (e) { S.night = e.target.value; save(); paintTotals(); });
    wrap.querySelector("#r-early").addEventListener("input", function (e) { S.early = e.target.value; save(); paintTotals(); });
    wrap.querySelector("#clr").addEventListener("click", function () {
      if (!confirmClear) { confirmClear = true; paintEdit(); return; }
      confirmClear = false;
      setMd({ w: [], n: [], plus: "", minus: "", e: {} });
      paint();
    });
  }

  function paintDays() {
    var m = md(), n = dim(), out = [];
    for (var d = 1; d <= n; d++) {
      var worked = m.w.indexOf(d) >= 0, night = m.n.indexOf(d) >= 0;
      var hrs = Number(m.e[d] || 0);
      out.push(
        '<div class="pay-row' + (isFri(d) ? ' fri' : '') + (hrs > 0 ? ' early' : '') + '" data-day="' + d + '">' +
          '<div class="pay-dn">' +
            '<div class="pay-num">' + d + '</div>' +
            '<b>' + DAYN[dow(d)] + '</b>' +
            '<button type="button" class="pay-eic' + (hrs > 0 ? ' on' : '') + '" data-early="' + d + '" aria-label="بصمت بدري" title="بصمت بدري">' +
              ICON.clock + (hrs > 0 ? '<span>' + hrs + '</span>' : '') +
            '</button>' +
          '</div>' +
          '<div class="pay-btns">' +
            '<button type="button" class="pay-t w' + (worked ? ' on' : '') + '" data-w="' + d + '">اشتغلت</button>' +
            (S.hideNight ? '' : '<button type="button" class="pay-t n' + (night ? ' on' : '') + '" data-n="' + d + '">سهر</button>') +
          '</div>' +
        '</div>'
      );
    }
    var box = app.querySelector("#days");
    box.innerHTML = out.join("");
    box.onclick = function (ev) {
      var t = ev.target.closest("button");
      if (!t) return;
      var d;
      if (t.hasAttribute("data-w")) {
        d = Number(t.getAttribute("data-w"));
        setMd({ w: toggle(md().w, d) });
      } else if (t.hasAttribute("data-n")) {
        d = Number(t.getAttribute("data-n"));
        setMd({ n: toggle(md().n, d) });
      } else if (t.hasAttribute("data-early")) {
        d = Number(t.getAttribute("data-early"));
        var e = Object.assign({}, md().e);
        var cur2 = Number(e[d] || 0);
        var nx = cur2 >= 3 ? 0 : cur2 + 1;
        if (nx === 0) delete e[d]; else e[d] = nx;
        setMd({ e: e });
      } else { return; }
      paint();
    };
  }

  function toggle(arr, d) {
    var a = arr.slice();
    var i = a.indexOf(d);
    if (i >= 0) a.splice(i, 1); else a.push(d);
    return a;
  }

  build();
})();
