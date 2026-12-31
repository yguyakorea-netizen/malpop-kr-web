/* ═════════════════════════════════════════════════════════════
   MalPop kr — 👑 에르메스 대청소 1호 (LOCAL PREVIEW ONLY, 2026-12-31)
   · 1) 오늘의 3분 코스(#superQuestMount) + 말팝 여권 스탬프(#stampMount) → 한 줄 슬림 카드(#hxBar)
        원본 DOM·ID·리스너는 그대로 두고 CSS로만 숨김 → super-quest.js / stamp.js 무수정 · 에러 0
        · 날짜 · 스트릭(🔥 N일) · 진행도 점 3개(window.__malpopQuest.getState()) · 3D 말팝이 왁스 씰 버튼
        · 씰 탭: 오늘 스탬프 전 → 오늘의 도장 찍기(MalPopStamp.stampToday)
                  오늘 스탬프 후 → 오늘의 여권 티켓 저장(MalPopStamp.shareCard)
   · 2) 홈 모드 13개 배너 → 핵심 5개 + 더보기 ▾ (나머지 8개 부드럽게 펼침)
   · 3) 잔글씨 정리는 hermes.css
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var CORE_IDS = ['quizBanner', 'vocabBanner', 'songsMount', 'mistakesBanner', 'travelKitBanner'];
  var EXTRA_IDS = ['humorBanner', 'businessPackBanner', 'connectorsBanner', 'dramaBanner',
    'wall916Banner', 'travelLinesBanner', 'toneBanner', 'toneQuizBanner'];
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var SEAL_IMG = 'assets/malpop-3d-handglobe-kr-256.webp';
  var bar, seal, elMd, elWd, elStreak, elCount, dots = [], lastState = '';

  function $(id) { return document.getElementById(id); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function readJson(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  function build() {
    var anchor = $('superQuestMount');
    if (!anchor || !anchor.parentNode) return false;
    var sec = document.createElement('section');
    sec.className = 'hx-bar';
    sec.id = 'hxBar';
    sec.setAttribute('aria-label', '오늘의 3분 코스 · 말팝 여권');
    sec.innerHTML =
      '<span class="hx-date"><b id="hxDateMd"></b><i id="hxDateWd"></i></span>' +
      '<span class="hx-rule" aria-hidden="true"></span>' +
      '<span class="hx-streak" id="hxStreak"></span>' +
      '<span class="hx-gap" aria-hidden="true"></span>' +
      '<span class="hx-dots" id="hxDots" role="img" aria-label=""></span>' +
      '<span class="hx-count" id="hxCount" aria-hidden="true"></span>' +
      '<button type="button" class="hx-seal" id="hxSeal">' +
        '<img src="' + SEAL_IMG + '" alt="" width="28" height="28">' +
      '</button>';
    anchor.parentNode.insertBefore(sec, anchor);
    bar = sec;
    elMd = $('hxDateMd');
    elWd = $('hxDateWd');
    elStreak = $('hxStreak');
    elCount = $('hxCount');
    seal = $('hxSeal');
    var box = $('hxDots');
    ['listen', 'review', 'quiz'].forEach(function (k) {
      var d = document.createElement('i');
      d.className = 'hx-dot';
      d.setAttribute('data-k', k);
      box.appendChild(d);
      dots.push(d);
    });
    seal.addEventListener('click', onSeal);
    return true;
  }

  function onSeal() {
    var S = window.MalPopStamp;
    if (!S) return;
    var done = false;
    try { done = S.hasToday(); } catch (e) { done = false; }
    if (!done) {
      var ok = false;
      try { ok = S.stampToday('hx-seal'); } catch (e) { ok = false; }
      if (ok) {
        seal.classList.remove('is-fresh');
        /* eslint-disable no-unused-expressions */
        void seal.offsetWidth;
        seal.classList.add('is-fresh');
      }
    } else {
      try { S.shareCard(); } catch (e) {}
    }
    sync(true);
  }

  function questState() {
    try {
      if (window.__malpopQuest && typeof window.__malpopQuest.getState === 'function') {
        var s = window.__malpopQuest.getState();
        if (s && typeof s === 'object') return s;
      }
    } catch (e) {}
    var raw = readJson('malpop_kr_quest_v2');
    if (raw && typeof raw === 'object') {
      if (!Array.isArray(raw.done)) raw.done = [];
      return raw;
    }
    return {};
  }

  function sync(force) {
    if (!bar) return;
    var now = new Date();
    var today = todayStr();
    var q = questState();
    var same = !q.date || q.date === today;
    var doneArr = same && Array.isArray(q.done) ? q.done : [];
    var listen = same ? (Number(q.listen) || 0) : 0;
    var dL = doneArr.indexOf('listen') >= 0, dR = doneArr.indexOf('review') >= 0, dQ = doneArr.indexOf('quiz') >= 0;
    var done = (dL ? 1 : 0) + (dR ? 1 : 0) + (dQ ? 1 : 0);
    var streak = Math.max(0, Number(q.streak) || 0);
    var S = window.MalPopStamp;
    var stamped = false;
    try { stamped = !!(S && S.hasToday()); } catch (e) { stamped = false; }

    var sig = [today, done, streak, stamped, listen].join('|');
    if (!force && sig === lastState) return;
    lastState = sig;

    elMd.textContent = (now.getMonth() + 1) + '·' + now.getDate();
    elWd.textContent = WD[now.getDay()];
    elStreak.textContent = streak > 0 ? ('🔥 ' + streak + '일') : '🌱 시작';
    elStreak.classList.toggle('zero', streak === 0);
    dots[0].classList.toggle('is-on', dL);
    dots[1].classList.toggle('is-on', dR);
    dots[2].classList.toggle('is-on', dQ);
    dots[0].setAttribute('aria-label', '듣기 3회 ' + (dL ? '3/3' : listen + '/3'));
    dots[1].setAttribute('aria-label', '복습·북마크 1회 ' + (dR ? '1/1' : '0/1'));
    dots[2].setAttribute('aria-label', '퀴즈 1회 ' + (dQ ? '1/1' : '0/1'));
    elCount.textContent = done + '/3';
    bar.classList.toggle('is-done', stamped);
    var al = stamped ? '오늘의 여권 티켓 저장' : '오늘의 여권 도장 찍기';
    seal.setAttribute('aria-label', al);
    seal.setAttribute('title', al);
    seal.setAttribute('aria-pressed', stamped ? 'true' : 'false');
  }

  function setupModes() {
    var home = document.getElementById('viewHome');
    if (!home) return;
    CORE_IDS.forEach(function (id) { var el = $(id); if (el) el.classList.add('hx-slim'); });
    var extras = EXTRA_IDS.map(function (id) { return $(id); }).filter(Boolean);
    if (!extras.length) return;
    var lastCore = $(CORE_IDS[CORE_IDS.length - 1]);
    if (!lastCore) return;

    var wrap = document.createElement('div');
    wrap.id = 'hxMore';
    wrap.className = 'hx-more';
    var inner = document.createElement('div');
    inner.className = 'hx-more-in';
    wrap.appendChild(inner);
    extras.forEach(function (el) { el.classList.add('hx-slim'); });
    extras.forEach(function (el) { inner.appendChild(el); });
    lastCore.parentNode.insertBefore(wrap, lastCore.nextSibling);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'hxMoreBtn';
    btn.className = 'hx-more-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'hxMore');
    btn.innerHTML = '<span class="hx-more-t">더보기</span><span class="hx-more-c" aria-hidden="true">▾</span><span class="hx-more-n">' + extras.length + '</span>';
    wrap.parentNode.insertBefore(btn, wrap.nextSibling);
    wrap.inert = true;

    btn.addEventListener('click', function () {
      var open = !wrap.classList.contains('is-open');
      wrap.classList.toggle('is-open', open);
      wrap.inert = !open;
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('.hx-more-t').textContent = open ? '접기' : '더보기';
    });
  }

  function init() {
    if (!build()) return;
    setupModes();
    sync(true);
    try {
      if (window.MalPopStamp && window.MalPopStamp.on) window.MalPopStamp.on('malpop:stamp', function () { sync(true); });
    } catch (e) {}
    try {
      if (window.MutationObserver) {
        var host = $('superQuestMount');
        if (host) new MutationObserver(function () { sync(false); }).observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      }
    } catch (e) {}
    window.setInterval(function () { sync(false); }, 600);
    document.addEventListener('visibilitychange', function () { sync(true); });
    window.__malpopHermes = { refresh: function () { sync(true); }, render: sync };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
