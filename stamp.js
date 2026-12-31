/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 말팝 여권 스탬프 (Daily Passport Stamp) · stamp.js v1.2.0 · 2026-12-31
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
         shareLabel: 'Share card',    // 조용한 버튼 문구 (kr: '티켓 저장')
         shareAria: '…', shareSaved: 'Saved',   // 버튼 접근성 이름 · 저장 직후 잠깐 보이는 문구
         shareCode: '',               // 공유 카드 하단 malpop.com/go/<code> — 비우면 호스트 첫 라벨(jp.malpop.com → jp) 자동 · 예: 'kr' · 'korean'
         sealImage: '',               // 공유 카드 왁스 씰 메달리온 안 3D 말팝이 이미지 (같은 출처 경로) — 예: 'assets/malpop-3d-handglobe-kr-256.webp'
         shareSlogan: '1 min today · Quietly fluent.', shareBy: 'by ONVIA TRADING',
         locales: null                // 선택: { ja: { title: '…', … }, zh: {…} } — html[lang]에 맞춰 자동 적용
       };
   · 확장 hook:
       - 공유 카드(에르메스 영수증 · 1080×1920 인스타 스토리 9:16 PNG · 순수 HTML5 canvas · 서버·라이브러리 0):
         카드 안 조용한 버튼 1개(shareLabel) → 모바일 navigator.share({ files }) 지원 시 공유 시트,
         미지원(PC 등) 시 <a download="malpop-passport-YYYYMMDD.png"> 즉시 저장.
         MalPopStamp.renderShareCard() → <canvas> (1080×1920) · MalPopStamp.shareCard() → Promise<{ method }>
         · document 'malpop:share-card' 이벤트.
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

  var VERSION = '1.2.0';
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
    shareLabel: 'Share card',
    shareAria: 'Save your passport ticket as an image',
    shareSaved: 'Saved',
    shareCode: '',
    sealImage: '',
    shareSlogan: '1 min today \u00B7 Quietly fluent.',
    shareBy: 'by ONVIA TRADING',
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
      '<p class="pst-drop" id="pstDrop" hidden></p>' +
      '<div class="pst-foot"><button type="button" class="pst-share" id="pstShareBtn"></button></div>';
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
    refs.shareBtn = document.getElementById('pstShareBtn');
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
    if (refs.shareBtn) {
      if (!savedTimer) refs.shareBtn.textContent = CFG.shareLabel || DEFAULTS.shareLabel;
      refs.shareBtn.setAttribute('aria-label', CFG.shareAria || DEFAULTS.shareAria);
    }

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
        ensureSealImage();
        if (built) render(false);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
  }

  /* ═════════════════════════════════════════════════════════════
     공유 카드 — 에르메스 영수증 (1080×1920 · 인스타 스토리 9:16)
     · 크림 종이 #FFF6EC + 깊은 차콜 + 오렌지 #FF5E1A 단 1색 · 느낌표·폭죽 0
     · 순수 HTML5 canvas · 외부 라이브러리 0 · 서버 0원 · 저장/공유 모두 기기 안에서 끝.
     · 상단 MALPOP · PASSPORT / NO. 0000(localStorage 누적 4자리) / 날짜 YYYY.MM.DD
     · 중앙 말팝 왁스 씰 도장(MALPOP / KOREA · 12·31 + 3D 말팝이 메달리온) + 오늘 완료 문장
     · 하단 미니멀 바코드 + 1 min today · Quietly fluent. + malpop.com/go/<shareCode> + by ONVIA TRADING
     ═════════════════════════════════════════════════════════════ */
  var CARD_W = 1080, CARD_H = 1920;
  var CC = {
    cream: '#FFF6EC', ink: '#1E1915', muted: '#8C7E6D', faint: '#C9B8A4',
    hair: 'rgba(30,25,21,0.20)', orange: '#FF5E1A', orangeD: '#E85A19',
    orangeInk: '#D9511A', orangeDeep: '#B8431A'
  };
  var F_SANS = '"Helvetica Neue", Helvetica, "Segoe UI", Roboto, "Noto Sans", "Noto Sans KR", "Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", Arial, sans-serif';
  var F_SERIF = '"Didot", "Bodoni 72", Georgia, "Times New Roman", "Noto Serif", "Noto Serif KR", "Noto Serif CJK KR", "AppleMyungjo", serif';
  var F_MONO = '"SF Mono", Menlo, Consolas, "Liberation Mono", "Noto Sans Mono CJK KR", "Courier New", monospace';

  function pad4(n) {
    var s = String(Math.max(0, Math.floor(n || 0)));
    while (s.length < 4) s = '0' + s;
    return s;
  }
  function hash32(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function spacedWidth(ctx, text, tracking) {
    var chars = String(text == null ? '' : text).split('');
    var w = 0;
    for (var i = 0; i < chars.length; i++) w += ctx.measureText(chars[i]).width + (i < chars.length - 1 ? tracking : 0);
    return w;
  }
  function drawSpaced(ctx, text, x, y, tracking, align) {
    var chars = String(text == null ? '' : text).split('');
    var total = spacedWidth(ctx, text, tracking);
    var cx = x;
    if (align === 'center') cx = x - total / 2;
    else if (align === 'right') cx = x - total;
    var prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    for (var i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cx, y);
      cx += ctx.measureText(chars[i]).width + tracking;
    }
    ctx.textAlign = prevAlign;
    return total;
  }
  function last7Calc() {
    var t = todayStr(), s = load(), out = [];
    for (var i = 6; i >= 0; i--) {
      var ds = addDays(t, -i);
      var q = ds.split('-');
      out.push({ date: ds, weekday: new Date(+q[0], +q[1] - 1, +q[2]).getDay(), stamped: !!s.days[ds], today: ds === t });
    }
    return out;
  }

  function hostCode() {
    var h = '';
    try { h = String(window.location.hostname || '').toLowerCase(); } catch (e) {}
    var sub = h.split('.')[0] || '';
    if (sub && sub !== 'localhost' && sub !== '127' && sub !== 'www' && sub !== 'malpop' && /^[a-z0-9-]{2,12}$/.test(sub)) return sub;
    return 'kr';
  }
  /* ── 왁스 씰 도장 (v1.2.0) — 크림 메달리온 안 3D 말팝이 + 아치 텍스트 ── */
  var sealImg = null, sealImgSrc = '';
  function ensureSealImage() {
    var src = (CFG && CFG.sealImage) || '';
    if (!src || sealImgSrc === src) return;
    sealImgSrc = src;
    sealImg = null;
    try {
      var im = new Image();
      im.onload = function () { if (sealImgSrc === src) sealImg = im; };
      im.onerror = function () { if (sealImgSrc === src) { sealImgSrc = ''; sealImg = null; } };
      im.src = src;
    } catch (e) {}
  }
  function waxEdge(ctx, R, scale) {
    var N = 220, i, a, wob, r, x, y;
    ctx.beginPath();
    for (i = 0; i <= N; i++) {
      a = i / N * Math.PI * 2;
      wob = 1 + 0.014 * Math.sin(7 * a + 0.6) + 0.009 * Math.sin(11 * a + 2.1) + 0.006 * Math.sin(17 * a + 4.0);
      r = R * scale * wob;
      x = Math.cos(a) * r; y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function arcText(ctx, text, radius, mid, tracking, dir) {
    var chars = String(text == null ? '' : text).split(''), i;
    var widths = [], total = 0;
    for (i = 0; i < chars.length; i++) { widths[i] = ctx.measureText(chars[i]).width; total += widths[i] + tracking; }
    if (chars.length) total -= tracking;
    var ang = total / radius, step = dir > 0 ? 1 : -1;
    var pos = mid - step * ang / 2;
    for (i = 0; i < chars.length; i++) {
      var ca = pos + step * (widths[i] / 2 + tracking / 2) / radius;
      ctx.save();
      ctx.translate(Math.cos(ca) * radius, Math.sin(ca) * radius);
      ctx.rotate(ca + (dir > 0 ? Math.PI / 2 : -Math.PI / 2));
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      pos += step * (widths[i] + tracking) / radius;
    }
  }
  function paintSeal(ctx, R, done, md, img) {
    var mR = R * 0.48;
    var topText = CFG.brand || 'MALPOP';
    var botText = (CFG.sealBottom || 'KOREA') + ' \u00B7 ' + md;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!done) {
      waxEdge(ctx, R, 0.94);
      ctx.setLineDash([16, 13]); ctx.strokeStyle = '#D8C7B4'; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
      waxEdge(ctx, R, 0.86);
      ctx.setLineDash([3, 10]); ctx.strokeStyle = '#E4D6C5'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0, 0, mR, 0, Math.PI * 2); ctx.fillStyle = 'rgba(216,199,180,0.26)'; ctx.fill();
      if (img) {
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, mR, 0, Math.PI * 2); ctx.clip();
        ctx.globalAlpha = 0.24;
        try { ctx.drawImage(img, -mR, -mR, mR * 2, mR * 2); } catch (e) {}
        ctx.restore();
      }
      ctx.fillStyle = CC.faint;
      ctx.font = '800 42px ' + F_SANS;
      arcText(ctx, topText, R * 0.735, -Math.PI / 2, R * 0.06, 1);
      ctx.font = '800 33px ' + F_SANS;
      arcText(ctx, botText, R * 0.735, Math.PI / 2, R * 0.05, -1);
      ctx.restore();
      return;
    }
    /* 1. 왁스 방울 — 그림자 + 방사형 그라데이션 + 물결 가장자리 */
    ctx.save();
    ctx.shadowColor = 'rgba(110,38,10,0.30)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
    waxEdge(ctx, R, 0.985);
    var g = ctx.createRadialGradient(-R * 0.34, -R * 0.42, R * 0.04, R * 0.06, R * 0.06, R * 1.04);
    g.addColorStop(0, '#FF9A5C');
    g.addColorStop(0.32, '#FA6B27');
    g.addColorStop(0.70, '#E55117');
    g.addColorStop(1, '#B83A0F');
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();

    /* 2. 엠보싱 림 — 좌상단 하이라이트 · 우하단 음영 */
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.905, Math.PI * 1.06, Math.PI * 1.64); ctx.strokeStyle = 'rgba(255,216,184,0.58)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.905, Math.PI * 0.10, Math.PI * 0.64); ctx.strokeStyle = 'rgba(112,34,6,0.38)'; ctx.stroke();

    /* 3. 눌린 링 */
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.815, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,224,198,0.42)'; ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.80, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(120,38,8,0.32)'; ctx.stroke();

    /* 4. 크림 메달리온 + 3D 말팝이 */
    ctx.beginPath(); ctx.arc(0, 0, mR + 8, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,230,206,0.55)'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, mR, 0, Math.PI * 2);
    var mg = ctx.createRadialGradient(-mR * 0.3, -mR * 0.3, mR * 0.1, 0, 0, mR);
    mg.addColorStop(0, '#FFF8EE'); mg.addColorStop(1, '#F6E4CC');
    ctx.fillStyle = mg; ctx.fill();
    var iR = mR - 11;
    if (img) {
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, iR, 0, Math.PI * 2); ctx.clip();
      try { ctx.drawImage(img, -iR, -iR, iR * 2, iR * 2); } catch (e) {}
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, iR, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(112,36,10,0.34)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, mR, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(112,36,10,0.40)'; ctx.stroke();

    /* 5. 아치 텍스트 — MALPOP / KOREA · 12·31 */
    ctx.fillStyle = '#FFF3E6';
    ctx.font = '800 42px ' + F_SANS;
    arcText(ctx, topText, R * 0.735, -Math.PI / 2, R * 0.06, 1);
    ctx.font = '800 33px ' + F_SANS;
    arcText(ctx, botText, R * 0.735, Math.PI / 2, R * 0.05, -1);

    /* 6. 좌우 다이아몬드 */
    ctx.fillStyle = 'rgba(255,240,224,0.85)';
    var dxx = R * 0.725, ds = 7, k;
    for (k = -1; k <= 1; k += 2) {
      ctx.save(); ctx.translate(k * dxx, 0); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-ds / 2, -ds / 2, ds, ds);
      ctx.restore();
    }
    ctx.restore();
  }
  function paintShareCard(ctx, s, t) {
    var p = t.split('-');
    var md = (+p[1]) + '\u00B7' + (+p[2]);
    var dateDot = p[0] + '.' + p[1] + '.' + p[2];
    var done = !!s.days[t];
    var total = s.total;
    var code = CFG.shareCode || hostCode();
    var seed = hash32(t + '|' + total + '|' + code);
    var rnd = mulberry32(seed);
    var i, x, y;

    /* 1. 크림 종이 + 결 (deterministic grain) */
    ctx.fillStyle = CC.cream;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    for (i = 0; i < 3400; i++) {
      x = rnd() * CARD_W; y = rnd() * CARD_H;
      ctx.fillStyle = 'rgba(146,110,70,' + (0.012 + rnd() * 0.026).toFixed(3) + ')';
      ctx.fillRect(x, y, 1 + rnd() * 2.2, 1 + rnd() * 2.2);
    }
    for (i = 0; i < 170; i++) {
      x = rnd() * CARD_W; y = rnd() * CARD_H;
      ctx.fillStyle = 'rgba(146,110,70,' + (0.010 + rnd() * 0.018).toFixed(3) + ')';
      ctx.fillRect(x, y, 10 + rnd() * 30, 1);
    }
    var vg = ctx.createRadialGradient(CARD_W / 2, CARD_H * 0.48, CARD_W * 0.30, CARD_W / 2, CARD_H * 0.5, CARD_H * 0.72);
    vg.addColorStop(0, 'rgba(255,94,26,0)');
    vg.addColorStop(1, 'rgba(255,94,26,0.055)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, CARD_W, CARD_H);

    /* 2. 헤어라인 프레임 */
    ctx.strokeStyle = CC.hair; ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, CARD_W - 116, CARD_H - 116);
    ctx.strokeStyle = 'rgba(30,25,21,0.08)'; ctx.lineWidth = 1;
    ctx.strokeRect(72, 72, CARD_W - 144, CARD_H - 144);

    /* 3. 상단 — MALPOP · PASSPORT / NO. 0000 / YYYY.MM.DD */
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = CC.orangeInk;
    ctx.font = '800 27px ' + F_SANS;
    drawSpaced(ctx, CFG.eyebrow || 'MALPOP \u00B7 PASSPORT', CARD_W / 2, 178, 9.5, 'center');

    ctx.fillStyle = CC.ink;
    ctx.font = '700 34px ' + F_MONO;
    drawSpaced(ctx, 'NO. ' + pad4(total), 128, 264, 3.5, 'left');
    drawSpaced(ctx, dateDot, 952, 264, 3.5, 'right');

    ctx.strokeStyle = CC.hair; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(128, 320); ctx.lineTo(952, 320); ctx.stroke();

    /* 4. 중앙 — 말팝 왁스 씰 도장 (MALPOP · KOREA · 12·31 + 3D 말팝이 메달리온) */
    var cx = CARD_W / 2, cy = 792, R = 252;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-6 * Math.PI / 180);
    paintSeal(ctx, R, done, md, sealImg);
    ctx.restore();

    /* 5. 오늘 완료 문장 */
    ctx.textAlign = 'center';
    ctx.font = '800 50px ' + F_SANS;
    ctx.fillStyle = done ? CC.orangeDeep : CC.muted;
    ctx.fillText(done ? CFG.todayDone : CFG.todayPending, CARD_W / 2, 1176);
    ctx.textAlign = 'left';

    /* 6. 최근 7일 스탬프 도트 */
    var week = last7Calc();
    var gap = 48, y0 = 1272, x0 = CARD_W / 2 - (week.length - 1) * gap / 2;
    for (i = 0; i < week.length; i++) {
      x = x0 + i * gap;
      if (week[i].stamped) {
        ctx.beginPath(); ctx.arc(x, y0, 12, 0, Math.PI * 2);
        ctx.fillStyle = CC.orange; ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(x, y0, 12, 0, Math.PI * 2);
        ctx.strokeStyle = '#D8C7B4'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      if (week[i].today) {
        ctx.beginPath(); ctx.arc(x, y0, 21, 0, Math.PI * 2);
        ctx.strokeStyle = '#F0C7AC'; ctx.lineWidth = 2; ctx.stroke();
      }
    }

    /* 7. 구분 헤어라인 */
    ctx.strokeStyle = CC.hair; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(128, 1440); ctx.lineTo(952, 1440); ctx.stroke();

    /* 8. 미니멀 바코드 */
    var bw = 460, bh = 104, bx = (CARD_W - bw) / 2, by = 1486;
    var rb = mulberry32(seed ^ 0x9e3779b9);
    ctx.fillStyle = CC.ink;
    var cursor = bx;
    while (cursor < bx + bw - 1) {
      var w = 2 + Math.floor(rb() * 5);
      if (cursor + w > bx + bw) w = bx + bw - cursor;
      ctx.fillRect(cursor, by, w, bh);
      cursor += w;
      cursor += 2 + Math.floor(rb() * 5);
    }
    ctx.fillStyle = CC.muted;
    ctx.font = '700 21px ' + F_MONO;
    drawSpaced(ctx, 'MP-' + p[0] + p[1] + p[2] + '-' + pad4(total), CARD_W / 2, 1626, 5, 'center');

    /* 9. 슬로건 · 링크 · 서명 */
    ctx.fillStyle = CC.ink;
    ctx.font = '700 34px ' + F_SANS;
    drawSpaced(ctx, CFG.shareSlogan || DEFAULTS.shareSlogan, CARD_W / 2, 1700, 1.2, 'center');

    ctx.fillStyle = CC.orange;
    ctx.font = '800 44px ' + F_SANS;
    drawSpaced(ctx, 'malpop.com/go/' + code, CARD_W / 2, 1774, 1.5, 'center');

    ctx.fillStyle = CC.muted;
    ctx.font = '700 22px ' + F_SANS;
    drawSpaced(ctx, CFG.shareBy || DEFAULTS.shareBy, CARD_W / 2, 1826, 8, 'center');
  }

  function renderShareCard(canvas) {
    ensureSealImage();
    var c = canvas || document.createElement('canvas');
    c.width = CARD_W; c.height = CARD_H;
    var ctx = null;
    try { ctx = c.getContext('2d'); } catch (e) { ctx = null; }
    if (!ctx) return c;
    try { paintShareCard(ctx, load(), todayStr()); } catch (e) {}
    return c;
  }
  function dataUrlToBlob(dataUrl) {
    var comma = dataUrl.indexOf(',');
    if (comma < 0) return null;
    var head = dataUrl.slice(0, comma);
    var body = dataUrl.slice(comma + 1);
    var mime = (head.match(/data:([^;]+)/) || [])[1] || 'image/png';
    var bin = atob(body);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }
  function downloadBlob(blob, fname) {
    return new Promise(function (resolve) {
      var url = null, a = null;
      try {
        url = URL.createObjectURL(blob);
        a = document.createElement('a');
        a.href = url; a.download = fname; a.rel = 'noopener';
        a.style.position = 'fixed'; a.style.left = '-9999px'; a.style.top = '0';
        document.body.appendChild(a);
        a.click();
      } catch (e) {}
      window.setTimeout(function () {
        try { if (a && a.parentNode) a.parentNode.removeChild(a); } catch (e) {}
        try { if (url) URL.revokeObjectURL(url); } catch (e) {}
      }, 1500);
      resolve();
    });
  }
  function shareCard() {
    var t = todayStr();
    var fname = 'malpop-passport-' + t.replace(/-/g, '') + '.png';
    var res = { method: 'none', filename: fname, width: CARD_W, height: CARD_H };
    var canvas, dataUrl;
    try {
      canvas = renderShareCard();
      dataUrl = canvas.toDataURL('image/png');
    } catch (e) { return Promise.resolve(res); }
    var blob = null, file = null;
    try { blob = dataUrlToBlob(dataUrl); } catch (e) { blob = null; }
    if (!blob) return Promise.resolve(res);
    try { file = new File([blob], fname, { type: 'image/png' }); } catch (e) { file = null; }

    var nav = window.navigator || {};
    var can = false;
    if (file && typeof nav.share === 'function' && typeof nav.canShare === 'function') {
      try { can = !!nav.canShare({ files: [file] }); } catch (e) { can = false; }
    }
    if (can) {
      try {
        return Promise.resolve(nav.share({ files: [file] })).then(function () {
          res.method = 'share'; return res;
        }, function (err) {
          if (err && err.name === 'AbortError') { res.method = 'cancelled'; return res; }
          return downloadBlob(blob, fname).then(function () { res.method = 'download'; res.fallback = true; return res; });
        });
      } catch (e2) { /* 동기 예외 → 아래 다운로드 폴백 */ }
    }
    return downloadBlob(blob, fname).then(function () { res.method = 'download'; return res; });
  }

  var savedTimer = null;
  function onShareClick() {
    var btn = refs.shareBtn;
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    shareCard().then(function (res) {
      btn.disabled = false;
      emit('malpop:share-card', res || {});
      if (res && res.method === 'download') {
        btn.textContent = CFG.shareSaved || DEFAULTS.shareSaved;
        if (savedTimer) clearTimeout(savedTimer);
        savedTimer = setTimeout(function () {
          savedTimer = null;
          if (refs.shareBtn) refs.shareBtn.textContent = CFG.shareLabel || DEFAULTS.shareLabel;
        }, 1700);
      }
    }, function () { btn.disabled = false; });
  }

  /* ── 초기화 ── */
  function init() {
    ensureSealImage();
    if (!build()) return;
    hookMedia();
    hookTts();
    hookClicks();
    if (refs.shareBtn) refs.shareBtn.addEventListener('click', onShareClick);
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
    last7: last7Calc,
    stampToday: function (source) { return stampToday(source); },
    refresh: function () { render(false); },
    getState: function () { return load(); },
    setWeeklyDrop: setWeeklyDrop,
    loadWeeklyDrop: loadWeeklyDrop,
    renderShareCard: renderShareCard,
    shareCard: shareCard,
    on: function (name, fn) { if (typeof fn === 'function') document.addEventListener(name, fn); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
