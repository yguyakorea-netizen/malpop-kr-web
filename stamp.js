/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 말팝 여권 스탬프 (Daily Passport Stamp) · stamp.js v1.0.0 · 2026-12-31
   · 하루에 문장/오디오 1개 이상 재생하면(audio.play() 성공 · MalPopTTS.speak ·
     카드 듣기 버튼 클릭) 그날(YYYY-MM-DD, 기기 로컬 시간)의 미니멀 오렌지 여권 스탬프
     1개가 조용히 찍힌다. 로그인·서버 0원 (localStorage 하나).
   · 연속이 끊겨도 초기화·벌주기 없음. 표시는 누적 스탬프 수 · 최근 7일 도트(●/○) ·
     오늘 완료 여부(Today · Done / 오늘 1분 · 완료) 세 가지만.
   · 12개국 공용 모듈: 각 사이트에서 window.MALPOP_STAMP_CFG = {...} 만 바꾸면 동작.
       window.MALPOP_STAMP_CFG = {
         anchor: '#superQuestMount',   // 이 요소 바로 뒤에 카드를 끼워 넣는다
         hostInset: true,              // 카드를 .home 밖에 끼울 때 사이트 좌우 여백을 맞춘다 (또는 hostMargin: '8px 16px 0')
         storageKey: 'malpop_passport_stamp_v1',
         brand: 'MALPOP', eyebrow: 'MALPOP · PASSPORT', sealBottom: 'KOREA',
         title: '말팝 여권 스탬프', totalLabel: '누적',
         todayDone: '오늘 1분 · 완료', todayPending: '오늘 1분 · 시작 전',
         hintDone: '…', hintPending: '…',
         weekAria: '최근 7일 스탬프', weekdays: ['일','월','화','수','목','금','토'],
         dayDoneTitle: '도장 찍힘', dayPendingTitle: '여백',
         cardAria: '말팝 여권 스탬프', sealAriaDone: '…', sealAriaPending: '…',
         weeklyDropUrl: null,         // 주간 드롭 JSON 주소 (예: 'weekly_drop.json') — null이면 표시 안 함
         weeklyDropLabel: '이번 주 드롭',
         locales: null                // 선택: { ja: { title: '…', … }, zh: {…} } — html[lang]에 맞춰 자동 적용
       };
   · 확장 hook:
       - 주간 드롭: CFG.weeklyDropUrl 을 켜면 { label?, items: [...] } (또는 { count }) 를 읽어
         카드 하단 한 줄(작은 오렌지 점)로 조용히 표시. window.MalPopStamp.setWeeklyDrop(data) /
         document 'malpop:weekly-drop' 이벤트 / MalPopStamp.loadWeeklyDrop().
       - 다른 모듈에서 직접: window.MalPopStamp.stampToday('source'),
         MalPopStamp.on('malpop:stamp', fn), MalPopStamp.refresh(), MalPopStamp.getState().
   · 저장 형식: localStorage['malpop_passport_stamp_v1'] =
       {"v":1,"total":12,"days":{"2026-12-31":1, …}}   (total 은 누적, days 는 최근 ~1년만 유지)
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  if (window.MalPopStamp && window.MalPopStamp.version) return;

  var VERSION = '1.0.0';
  var USER = (window.MALPOP_STAMP_CFG && typeof window.MALPOP_STAMP_CFG === 'object') ? window.MALPOP_STAMP_CFG : {};

  var DEFAULTS = {
    anchor: null,
    hostId: 'stampMount',
    hostInset: false,         /* true = 카드를 .home 밖에 끼울 때 사이트 좌우 여백(16/32/12px)을 입힌다 */
    hostMargin: '',
    storageKey: 'malpop_passport_stamp_v1',
    brand: 'MALPOP',
    eyebrow: 'MALPOP · PASSPORT',
    sealBottom: 'KOREA',
    title: 'Passport Stamp',
    totalLabel: 'Total',
    todayDone: 'Today · Done',
    todayPending: 'Today · 1 min',
    hintDone: "Today's stamp is in your passport.",
    hintPending: "Listen to one line to earn today's stamp.",
    weekAria: 'Last 7 days of stamps',
    weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    dayDoneTitle: 'stamped',
    dayPendingTitle: 'open',
    cardAria: 'MalPop Passport Stamp',
    sealAriaDone: 'Today\u2019s stamp is stamped',
    sealAriaPending: 'Today\u2019s stamp is waiting',
    weeklyDropUrl: null,
    weeklyDropLabel: 'This week\u2019s drop',
    listenSelectors: '[data-speak], .speak-big, .pack-play, .say-btn, [data-stamp-listen]',
    locales: null
  };

  function pageLang() {
    var l = '';
    try { l = String(document.documentElement.lang || '').toLowerCase().split('-')[0]; } catch (e) {}
    if (!l) {
      try { if (window.__malpopKr && window.__malpopKr.getLang) l = String(window.__malpopKr.getLang()).toLowerCase().split('-')[0]; } catch (e) {}
    }
    return l;
  }
  function mergeCfg() {
    var out = {}, k;
    for (k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) out[k] = (USER[k] !== undefined ? USER[k] : DEFAULTS[k]);
    var L = USER.locales && pageLang() && USER.locales[pageLang()];
    if (L && typeof L === 'object') for (k in L) if (Object.prototype.hasOwnProperty.call(L, k)) out[k] = L[k];
    return out;
  }

  var CFG = mergeCfg();
  var STORE_KEY = CFG.storageKey || DEFAULTS.storageKey;

  /* ── 날짜 (YYYY-MM-DD · 기기 로컬 시간) ── */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr() { return ymd(new Date()); }
  function addDays(dateStr, n) {
    var p = String(dateStr).split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return ymd(d);
  }

  /* ── 저장 ── */
  function emptyState() { return { v: 1, total: 0, days: {} }; }
  function load() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    var s = emptyState(), k;
    if (raw && typeof raw === 'object') {
      if (raw.days && typeof raw.days === 'object') {
        for (k in raw.days) {
          if (Object.prototype.hasOwnProperty.call(raw.days, k) && /^\d{4}-\d{2}-\d{2}$/.test(k) && raw.days[k]) s.days[k] = 1;
        }
      }
      if (typeof raw.total === 'number' && isFinite(raw.total)) s.total = Math.max(0, Math.floor(raw.total));
    }
    var keys = 0;
    for (k in s.days) if (Object.prototype.hasOwnProperty.call(s.days, k)) keys++;
    if (s.total < keys) s.total = keys;
    return s;
  }
  function save(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, total: s.total, days: s.days })); } catch (e) {}
  }
  function prune(s, today) {
    var cut = addDays(today, -370); /* 최근 1년 도트만 보관 — total(누적)은 그대로 유지 */
    for (var k in s.days) if (Object.prototype.hasOwnProperty.call(s.days, k) && k < cut) delete s.days[k];
  }

  function emit(name, detail) {
    try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── DOM ── */
  var built = false;
  var refs = {};
  var renderedDate = '';
  var freshTimer = null;

  function findHost() {
    var hid = CFG.hostId || DEFAULTS.hostId;
    var host = document.getElementById(hid);
    if (host) return host;
    host = document.createElement('div');
    host.id = hid;
    host.className = 'pst-host';
    var anchor = CFG.anchor ? document.querySelector(CFG.anchor) : null;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(host, anchor.nextSibling);
    else {
      var app = document.querySelector('.app') || document.body;
      var first = app.firstElementChild;
      if (first && first.nextSibling) app.insertBefore(host, first.nextSibling);
      else app.appendChild(host);
    }
    return host;
  }

  function build() {
    if (built) return true;
    if (!document.body) return false;
    var host = findHost();
    if (!host) return false;
    host.classList.add('pst-host');
    if (CFG.hostInset) host.classList.add('pst-inset');
    if (CFG.hostMargin) host.style.margin = CFG.hostMargin;

    var sec = document.createElement('section');
    sec.className = 'pst-card';
    sec.id = 'pstCard';
    sec.innerHTML =
      '<div class="pst-head">' +
        '<div class="pst-titles">' +
          '<span class="pst-eyebrow" id="pstEyebrow"></span>' +
          '<span class="pst-title" id="pstTitle"></span>' +
        '</div>' +
        '<span class="pst-total"><span id="pstTotalLbl"></span><b id="pstTotalNum">0</b></span>' +
      '</div>' +
      '<div class="pst-body">' +
        '<div class="pst-seal" id="pstSeal" role="img"><span class="pst-seal-in">' +
          '<span class="pst-seal-top" id="pstSealTop"></span>' +
          '<span class="pst-seal-date" id="pstSealDate"></span>' +
          '<span class="pst-seal-bot" id="pstSealBot"></span>' +
        '</span></div>' +
        '<div class="pst-info">' +
          '<p class="pst-status" id="pstStatus" aria-live="polite"></p>' +
          '<p class="pst-hint" id="pstHint"></p>' +
          '<div class="pst-week" id="pstWeek" role="group"></div>' +
        '</div>' +
      '</div>' +
      '<p class="pst-drop" id="pstDrop" hidden></p>';
    host.appendChild(sec);

    refs.card = sec;
    refs.eyebrow = document.getElementById('pstEyebrow');
    refs.title = document.getElementById('pstTitle');
    refs.totalLbl = document.getElementById('pstTotalLbl');
    refs.totalNum = document.getElementById('pstTotalNum');
    refs.seal = document.getElementById('pstSeal');
    refs.sealTop = document.getElementById('pstSealTop');
    refs.sealDate = document.getElementById('pstSealDate');
    refs.sealBot = document.getElementById('pstSealBot');
    refs.status = document.getElementById('pstStatus');
    refs.hint = document.getElementById('pstHint');
    refs.week = document.getElementById('pstWeek');
    refs.drop = document.getElementById('pstDrop');
    built = true;
    return true;
  }

  function render(animate) {
    if (!build()) return;
    var t = todayStr();
    var s = load();
    var done = !!s.days[t];
    var p = t.split('-');
    var md = (+p[1]) + '\u00B7' + (+p[2]);

    refs.card.classList.toggle('is-done', done);
    refs.card.setAttribute('aria-label', CFG.cardAria || DEFAULTS.cardAria);
    refs.eyebrow.textContent = CFG.eyebrow || '';
    refs.title.textContent = CFG.title || '';
    refs.totalLbl.textContent = CFG.totalLabel || '';
    refs.totalNum.textContent = String(s.total);
    refs.sealTop.textContent = CFG.brand || '';
    refs.sealBot.textContent = CFG.sealBottom || '';
    refs.sealDate.textContent = md;
    refs.seal.setAttribute('aria-label', done ? CFG.sealAriaDone : CFG.sealAriaPending);
    refs.seal.setAttribute('title', done ? CFG.sealAriaDone : CFG.sealAriaPending);
    refs.status.textContent = done ? CFG.todayDone : CFG.todayPending;
    refs.status.classList.toggle('is-done', done);
    refs.hint.textContent = done ? CFG.hintDone : CFG.hintPending;
    refs.week.setAttribute('aria-label', CFG.weekAria || '');

    var html = '';
    for (var i = 6; i >= 0; i--) {
      var ds = addDays(t, -i);
      var q = ds.split('-');
      var wd = new Date(+q[0], +q[1] - 1, +q[2]).getDay();
      var on = !!s.days[ds];
      var isToday = ds === t;
      var cls = 'pst-day' + (on ? ' is-on' : '') + (isToday ? ' is-today' : '');
      var label = (+q[1]) + '-' + (+q[2]) + ' \u00B7 ' + (on ? CFG.dayDoneTitle : CFG.dayPendingTitle);
      html += '<span class="' + cls + '" role="img" title="' + esc(label) + '" aria-label="' + esc(label) + '">' +
        '<small aria-hidden="true">' + esc((CFG.weekdays && CFG.weekdays[wd]) || '') + '</small>' +
        '<i aria-hidden="true"></i></span>';
    }
    refs.week.innerHTML = html;

    if (animate) {
      refs.seal.classList.remove('is-fresh');
      /* eslint-disable no-unused-expressions */
      void refs.seal.offsetWidth;
      refs.seal.classList.add('is-fresh');
      if (freshTimer) clearTimeout(freshTimer);
      freshTimer = setTimeout(function () {
        if (refs.seal) refs.seal.classList.remove('is-fresh');
      }, 900);
    }
    renderedDate = t;
  }

  /* ── 오늘의 스탬프 찍기 (하루 1개 · 조용히) ── */
  function stampToday(source) {
    var t = todayStr();
    var s = load();
    if (s.days[t]) return false;
    s.days[t] = 1;
    s.total = s.total + 1;
    prune(s, t);
    save(s);
    render(true);
    emit('malpop:stamp', { date: t, total: s.total, source: source || '' });
    return true;
  }

  /* ── 재생 감지 1: HTMLMediaElement.play() 성공 ── */
  function hookMedia() {
    if (!window.HTMLMediaElement || !HTMLMediaElement.prototype) return;
    if (HTMLMediaElement.prototype.__pstPlayWrapped) return;
    var orig = HTMLMediaElement.prototype.play;
    if (typeof orig !== 'function') return;
    HTMLMediaElement.prototype.play = function () {
      var p = orig.apply(this, arguments);
      if (p && typeof p.then === 'function') {
        p.then(function () { try { stampToday('audio'); } catch (e) {} }, function () {});
      } else {
        try { stampToday('audio'); } catch (e) {}
      }
      return p;
    };
    HTMLMediaElement.prototype.__pstPlayWrapped = true;
  }

  /* ── 재생 감지 2: MalPopTTS.speak 호출 (모든 화면의 🔊 듣기 공통 경로) ── */
  function hookTts() {
    var T = window.MalPopTTS;
    if (!T || typeof T.speak !== 'function') return;
    if (T.speak.__pstSpeakWrapped) return;
    var orig = T.speak;
    var wrapped = function (opts) {
      try { stampToday('tts'); } catch (e) {}
      return orig.apply(this, arguments);
    };
    wrapped.__pstSpeakWrapped = true;
    T.speak = wrapped;
  }

  /* ── 재생 감지 3: 카드 듣기 버튼 클릭 (Web Speech 폴백처럼 media.play()가 없는 경우) ── */
  var clickBound = false;
  function hookClicks() {
    if (clickBound) return;
    clickBound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || typeof t.closest !== 'function') return;
      var sel = CFG.listenSelectors;
      if (!sel) return;
      var hit = null;
      try { hit = t.closest(sel); } catch (err) { hit = null; }
      if (hit) { try { stampToday('click'); } catch (err2) {} }
    }, true);
  }

  /* ── 주간 드롭 hook (기본 꺼짐 · CFG.weeklyDropUrl 을 켜면 동작) ── */
  var weeklyDrop = null;
  function renderDrop() {
    if (!refs.drop) return;
    if (!weeklyDrop) { refs.drop.hidden = true; refs.drop.textContent = ''; return; }
    var n = 0;
    if (Array.isArray(weeklyDrop.items)) n = weeklyDrop.items.length;
    else if (typeof weeklyDrop.count === 'number') n = weeklyDrop.count;
    var txt = weeklyDrop.label || CFG.weeklyDropLabel || '';
    if (n > 0) txt += (txt ? ' \u00B7 ' : '') + n;
    refs.drop.textContent = txt;
    refs.drop.hidden = false;
  }
  function setWeeklyDrop(data) {
    weeklyDrop = (data && typeof data === 'object') ? data : null;
    if (!built) build();
    renderDrop();
  }
  function loadWeeklyDrop() {
    if (!CFG.weeklyDropUrl || typeof fetch !== 'function') return;
    try {
      fetch(CFG.weeklyDropUrl, { cache: 'no-store' })
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (d) { if (d) { setWeeklyDrop(d); emit('malpop:weekly-drop', d); } })
        .catch(function () {});
    } catch (e) {}
  }

  /* ── 언어 전환 감지 (CFG.locales 가 있을 때만 실질 변화) ── */
  function watchLang() {
    if (!window.MutationObserver || !document.documentElement) return;
    try {
      new MutationObserver(function () {
        var next = mergeCfg();
        CFG = next;
        if (built) render(false);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
  }

  /* ── 초기화 ── */
  function init() {
    if (!build()) return;
    hookMedia();
    hookTts();
    hookClicks();
    render(false);
    loadWeeklyDrop();
    watchLang();
    window.setTimeout(function () { hookTts(); }, 1200);
    window.addEventListener('load', function () { hookTts(); render(false); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') render(false);
    });
    window.addEventListener('pageshow', function () { render(false); });
    window.setInterval(function () { if (renderedDate !== todayStr()) render(false); }, 30000);
  }

  window.MalPopStamp = {
    version: VERSION,
    cfg: function () { return CFG; },
    key: STORE_KEY,
    today: todayStr,
    hasToday: function () { return !!load().days[todayStr()]; },
    total: function () { return load().total; },
    last7: function () {
      var t = todayStr(), s = load(), out = [];
      for (var i = 6; i >= 0; i--) {
        var ds = addDays(t, -i);
        var q = ds.split('-');
        out.push({ date: ds, weekday: new Date(+q[0], +q[1] - 1, +q[2]).getDay(), stamped: !!s.days[ds], today: ds === t });
      }
      return out;
    },
    stampToday: function (source) { return stampToday(source); },
    refresh: function () { render(false); },
    getState: function () { return load(); },
    setWeeklyDrop: setWeeklyDrop,
    loadWeeklyDrop: loadWeeklyDrop,
    on: function (name, fn) { if (typeof fn === 'function') document.addEventListener(name, fn); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
