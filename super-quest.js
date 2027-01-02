/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🔥 오늘의 3분 코스 + 불꽃 달력 (주 1회 냉동권) v1.0 · 2026-12-28
   · 홈 히어로 바로 아래 compact 위젯(#superQuestMount)
   · 오늘의 3미션: 🎧 듣기 3회 · 🔁 복습/북마크 1회 · 🎮 퀴즈 1회 → 진행률 바
   · 7일 미니 불꽃 달력 · 연속 일수 불꽃 · 주 1회 자동 충전 '불꽃 냉동권'(하루 빠져도 자동으로 지켜 줌)
   · 벌점·하트·광고 강제 충전 없음 — 끊겨도 0으로 돌아가지 않고 '오늘 시작하면 1일째'
   · 저장: localStorage.malpop_kr_quest_v2
       { date, done:[], listen, streak, best, lastDone, calendar:{'YYYY-MM-DD':1=완료|2=냉동},
         freezes, freezeWeek, bridged }
   · 듣기는 MalPopTTS.speak 래핑으로 집계(모든 화면의 🔊 듣기 공통)
   · 다른 모듈 이벤트: malpop:saved-added(저장) · malpop:srs-add/review(복습) ·
                       malpop:quiz-answer(1분 퀴즈) · malpop:tonequiz-answer(온도 퀴즈)
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var STORE_KEY = 'malpop_kr_quest_v2';
  var MISSIONS = ['listen', 'review', 'quiz'];
  var LISTEN_GOAL = 3;
  var WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var state = null;
  var widgetBuilt = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function T(msg) {
    if (typeof toast === 'function') { try { toast(msg); return; } catch (e) {} }
    if (window.__malpop && typeof window.__malpop.toast === 'function') window.__malpop.toast(msg);
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr() { return ymd(new Date()); }
  function yesterdayStr() { var d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); }
  function addDays(dateStr, n) {
    var p = String(dateStr).split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return ymd(d);
  }
  function dayDiff(a, b) {
    var pa = String(a).split('-'), pb = String(b).split('-');
    if (pa.length < 3 || pb.length < 3) return 999;
    return Math.round((Date.UTC(+pb[0], +pb[1] - 1, +pb[2]) - Date.UTC(+pa[0], +pa[1] - 1, +pa[2])) / 86400000);
  }
  /* 주간 키 — 월요일 시작 기준 (예: 2026-W53) */
  function weekKey() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    var day = (d.getDay() + 6) % 7;       // 월=0 … 일=6
    d.setDate(d.getDate() - day + 3);      // 목요일 기준 ISO 주
    var firstThu = new Date(d.getFullYear(), 0, 4);
    var fday = (firstThu.getDay() + 6) % 7;
    firstThu.setDate(firstThu.getDate() - fday + 3);
    var week = 1 + Math.round((d - firstThu) / (7 * 86400000));
    return d.getFullYear() + '-W' + pad2(week);
  }
  function dispatch(name, detail) {
    try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) {}
  }

  function emptyState() {
    return {
      date: todayStr(), done: [], listen: 0,
      streak: 0, best: 0, lastDone: '',
      calendar: {}, freezes: 1, freezeWeek: weekKey(), bridged: ''
    };
  }
  function pruneCalendar(s) {
    var t = todayStr();
    var cut = addDays(t, -60);
    for (var k in s.calendar) {
      if (Object.prototype.hasOwnProperty.call(s.calendar, k) && k < cut) delete s.calendar[k];
    }
  }

  /* ── 불러오기 + 날짜/주간 냉동권/빈 날 자동 냉동 처리 ── */
  function loadState() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    var t = todayStr();
    var wk = weekKey();
    var s = emptyState();
    if (raw && typeof raw === 'object') {
      if (typeof raw.streak === 'number') s.streak = Math.max(0, Math.floor(raw.streak));
      if (typeof raw.best === 'number') s.best = Math.max(0, Math.floor(raw.best));
      if (typeof raw.lastDone === 'string') s.lastDone = raw.lastDone;
      if (raw.calendar && typeof raw.calendar === 'object') s.calendar = raw.calendar;
      if (typeof raw.freezes === 'number') s.freezes = Math.max(0, Math.floor(raw.freezes));
      if (typeof raw.freezeWeek === 'string') s.freezeWeek = raw.freezeWeek;
      if (raw.date === t) {
        s.date = t;
        if (Array.isArray(raw.done)) s.done = raw.done.filter(function (k) { return MISSIONS.indexOf(k) >= 0; });
        if (typeof raw.listen === 'number') s.listen = Math.max(0, Math.min(LISTEN_GOAL, Math.floor(raw.listen)));
      }
      if (typeof raw.bridged === 'string' && raw.bridged === yesterdayStr()) s.bridged = raw.bridged;
    }
    /* 주 1회 자동 냉동권 충전 (새 주가 되면 1장으로 채워진다) */
    if (s.freezeWeek !== wk) { s.freezes = 1; s.freezeWeek = wk; }
    /* 어제 하루를 빠졌으면 냉동권 1장을 자동으로 써서 불꽃을 지켜 준다 */
    s.justBridged = false;
    if (s.lastDone && s.lastDone !== t) {
      var diff = dayDiff(s.lastDone, t);
      if (diff === 2 && s.streak > 0 && s.freezes > 0) {
        var y = yesterdayStr();
        s.calendar[y] = 2;
        s.freezes -= 1;
        s.lastDone = y;
        s.bridged = y;
        s.justBridged = true;
      } else if (diff >= 2) {
        s.streak = 0;
      }
    }
    pruneCalendar(s);
    return s;
  }
  function saveState() {
    if (!state) return;
    var out = {
      date: state.date, done: state.done.slice(), listen: state.listen,
      streak: state.streak, best: state.best, lastDone: state.lastDone,
      calendar: state.calendar, freezes: state.freezes, freezeWeek: state.freezeWeek,
      bridged: state.bridged
    };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(out)); } catch (e) {}
  }
  function ensureToday() {
    if (!state) state = loadState();
    if (state.date !== todayStr()) {
      state = loadState();
      saveState();
      if (state.justBridged) {
        state.justBridged = false;
        setTimeout(function () { T('🧊 불꽃 냉동권이 어제를 지켜 줬어요 — 오늘 3분으로 불꽃을 이어요!'); }, 500);
      }
    }
  }

  /* ── 미션 완료 처리 ── */
  function completeDayIfReady() {
    if (state.done.length < MISSIONS.length) return;
    var t = todayStr();
    if (state.calendar[t] === 1) return;
    state.calendar[t] = 1;
    if (state.lastDone === yesterdayStr()) state.streak = Math.max(1, state.streak) + 1;
    else if (state.lastDone === t) { /* 이미 오늘 반영 */ }
    else state.streak = 1;
    state.lastDone = t;
    state.best = Math.max(state.best || 0, state.streak);
    saveState();
    T('🎉 오늘의 3분 코스 완주! 🔥 ' + state.streak + '일 연속 불꽃');
    dispatch('malpop:quest-complete', { date: t, streak: state.streak });
  }
  function markDone(key) {
    ensureToday();
    if (MISSIONS.indexOf(key) < 0) return;
    var newly = state.done.indexOf(key) < 0;
    if (newly) {
      state.done.push(key);
      saveState();
      completeDayIfReady();
    }
    render();
    return newly;
  }
  function onListen() {
    ensureToday();
    if (state.listen >= LISTEN_GOAL) { render(); return; }
    state.listen += 1;
    saveState();
    if (state.listen >= LISTEN_GOAL) {
      if (state.done.indexOf('listen') < 0) {
        T('🎧 듣기 3회 완료!');
        markDone('listen');
        return;
      }
    }
    render();
  }

  /* ── MalPopTTS.speak 래핑: 모든 화면의 🔊 듣기 집계 ── */
  function wrapTts() {
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') return;
    if (window.MalPopTTS.__malpopQuestWrapped) return;
    var orig = window.MalPopTTS.speak;
    window.MalPopTTS.speak = function (opts) {
      var res = orig.apply(this, arguments);
      try {
        var txt = opts && opts.text != null ? String(opts.text).trim() : '';
        if (txt) onListen();
      } catch (e) {}
      return res;
    };
    window.MalPopTTS.__malpopQuestWrapped = true;
  }

  /* ── CSS ── */
  function injectCss() {
    if ($('sqStyle')) return;
    var st = document.createElement('style');
    st.id = 'sqStyle';
    st.textContent = [
      '#superQuestMount{display:block}',
      '.sq-card{margin-top:10px;background:linear-gradient(135deg,#FFF7EC 0%,#FFFFFF 62%);border:1px solid var(--coral-line);border-radius:22px;padding:11px 13px 12px;box-shadow:var(--shadow)}',
      '.sq-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
      '.sq-title{font-size:13.5px;font-weight:800;letter-spacing:-.02em;color:var(--ink);white-space:nowrap}',
      '.sq-streak{margin-left:auto;font-size:11px;font-weight:800;color:var(--coral-d);background:var(--coral-soft);padding:3px 8px;border-radius:999px;white-space:nowrap}',
      '.sq-streak.zero{color:var(--ink-2);background:var(--bg-2)}',
      '.sq-freeze{font-size:11px;font-weight:800;color:#1F5FA8;background:var(--sky);padding:3px 8px;border-radius:999px;white-space:nowrap}',
      '.sq-freeze.off{color:var(--ink-3);background:var(--bg-2)}',
      '.sq-prog{display:flex;align-items:center;gap:8px;margin-top:8px}',
      '.sq-bar{flex:1;height:7px;border-radius:99px;background:#EFE7D8;overflow:hidden}',
      '.sq-bar i{display:block;height:100%;background:linear-gradient(90deg,#FFB199,var(--coral));border-radius:99px;transition:width .25s ease}',
      '.sq-count{font-size:11px;font-weight:800;color:var(--ink-2);white-space:nowrap}',
      '.sq-count.done{color:var(--green)}',
      '.sq-missions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}',
      '.sq-m{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:54px;min-width:0;padding:6px 3px;border-radius:14px;border:1px solid var(--line);background:var(--card);font-size:10.5px;font-weight:700;color:var(--ink-2);line-height:1.2}',
      '.sq-m b{font-size:11px;font-weight:800;color:var(--ink-2);white-space:nowrap}',
      '.sq-m small{font-size:10px;font-weight:800;color:var(--ink-3)}',
      '.sq-m .sq-mi{font-size:15px;line-height:1.1}',
      '.sq-m.done{border-color:#BFE3D2;background:var(--mint);color:var(--mint-ink)}',
      '.sq-m.done b,.sq-m.done small{color:var(--mint-ink)}',
      '.sq-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:8px}',
      '.sq-day{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;height:42px;border-radius:12px;background:var(--bg-2);border:1px solid transparent}',
      '.sq-day small{font-size:9.5px;font-weight:700;color:var(--ink-3);line-height:1}',
      '.sq-day i{font-style:normal;font-size:14px;line-height:1.1;height:16px}',
      '.sq-day.on{background:#FFE8DF;border-color:var(--coral-line)}',
      '.sq-day.freeze{background:#E5EFFB;border-color:#BFD8F5}',
      '.sq-day.today{border:1.5px solid var(--coral)}',
      '.sq-links{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:6px;margin-top:8px}',
      '.sq-link{display:inline-flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px;min-height:38px;min-width:0;padding:4px 8px;border-radius:12px;font-size:11px;font-weight:800;line-height:1.2;border:1px solid var(--line);background:var(--card);color:var(--ink-2)}',
      '.sq-link.sq-srs{background:#FFF1D4;border-color:#F2D79E;color:#94570B}',
      '.sq-badge{font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:999px;background:#fff;color:#94570B;white-space:nowrap}',
      '.sq-link.sq-srs.has .sq-badge{background:var(--coral-cta);color:#fff}',
      '.sq-link.sq-tq{background:linear-gradient(120deg,#F0E9FC,#fff);border-color:#DDD0F5;color:#5A3CA8}',
      '.sq-link.sq-hf{grid-column:1 / -1;min-height:42px;background:linear-gradient(120deg,#15243F 0%,#2B3F66 100%);border-color:#15243F;color:#FFF4E8;font-size:12px}',
      '.sq-hf .sq-badge{background:#FFB4A5;color:#15243F}',
      '@media (max-width:380px){.sq-links{grid-template-columns:1fr}}',
      '@media (min-width:900px){',
      '  .sq-card{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);column-gap:20px;row-gap:8px;padding:14px 18px;margin-top:16px}',
      '  .sq-head{grid-column:1 / -1;margin-bottom:0}',
      '  .sq-title{font-size:15px}',
      '  .sq-prog{grid-column:1}',
      '  .sq-missions{grid-column:1;margin-top:0}',
      '  .sq-cal{grid-column:2;grid-row:2 / span 2;margin-top:0;align-self:center}',
      '  .sq-links{grid-column:1 / -1;margin-top:2px}',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── 위젯 마운트 ── */
  function mountWidget() {
    if (widgetBuilt) return;
    var host = $('superQuestMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'superQuestMount';
      var home = $('viewHome');
      var top = home ? home.querySelector('.home-top') : null;
      if (top && top.parentNode) top.parentNode.insertBefore(host, top.nextSibling);
      else if (home) home.insertBefore(host, home.firstChild);
      else document.querySelector('.app') ? document.querySelector('.app').appendChild(host) : document.body.appendChild(host);
    }
    host.innerHTML =
      '<section class="sq-card" id="sqCard" aria-label="오늘의 3분 코스">' +
        '<div class="sq-head">' +
          '<span class="sq-title">🔥 오늘의 3분 코스</span>' +
          '<span class="sq-streak" id="sqStreak">🌱 오늘 시작하면 1일째</span>' +
          '<span class="sq-freeze" id="sqFreeze" title="주 1회 자동 충전 — 하루 빠져도 불꽃을 지켜 줘요">🧊 냉동권 1</span>' +
        '</div>' +
        '<div class="sq-prog">' +
          '<div class="sq-bar" id="sqBar" role="progressbar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0" aria-label="오늘의 3분 코스 진행률"><i id="sqBarFill" style="width:0%"></i></div>' +
          '<span class="sq-count" id="sqCount">0 / 3</span>' +
        '</div>' +
        '<div class="sq-missions" role="group" aria-label="오늘의 3미션">' +
          '<button type="button" class="sq-m" id="sqMListen" data-m="listen" aria-label="듣기 3회 미션 — 듣기 화면 열기"><span class="sq-mi" aria-hidden="true">🎧</span><b>듣기 3회</b><small id="sqListenTxt">0/3</small></button>' +
          '<button type="button" class="sq-m" id="sqMReview" data-m="review" aria-label="복습·북마크 1회 미션 — 다시 만날 날 열기"><span class="sq-mi" aria-hidden="true">🔁</span><b>복습·북마크</b><small id="sqReviewTxt">0/1</small></button>' +
          '<button type="button" class="sq-m" id="sqMQuiz" data-m="quiz" aria-label="퀴즈 1회 미션 — 온도 퀴즈 열기"><span class="sq-mi" aria-hidden="true">🎮</span><b>퀴즈 1회</b><small id="sqQuizTxt">0/1</small></button>' +
        '</div>' +
        '<div class="sq-cal" id="sqCal" aria-label="최근 7일 불꽃 달력"></div>' +
        '<div class="sq-links">' +
          '<button type="button" class="sq-link sq-srs" id="sqSrsBtn" aria-label="다시 만날 날 SRS 오답노트 열기">🔁 다시 만날 날 <span class="sq-badge" id="sqSrsBadge">오늘 복습할 0개</span></button>' +
          '<button type="button" class="sq-link sq-tq" id="sqToneQuizBtn" aria-label="눈치·온도 퀴즈 열기">🌡️ 온도 퀴즈 <span aria-hidden="true">›</span></button>' +
          '<button type="button" class="sq-link sq-hf" id="sqHfBtn" aria-label="핸즈프리 연속 듣기 열기">🎧 핸즈프리 연속 듣기 <span class="sq-badge" id="sqHfBadge">3문장 맛보기</span></button>' +
        '</div>' +
      '</section>';
    widgetBuilt = true;

    var bSrs = $('sqSrsBtn'); if (bSrs) bSrs.addEventListener('click', function () { if (window.__malpopSrs) window.__malpopSrs.open(); });
    var bTq = $('sqToneQuizBtn'); if (bTq) bTq.addEventListener('click', function () { if (window.__malpopToneQuiz) window.__malpopToneQuiz.open(); });
    var bHf = $('sqHfBtn'); if (bHf) bHf.addEventListener('click', function () { if (window.__malpopHandsfree) window.__malpopHandsfree.open(); });
    var mL = $('sqMListen'); if (mL) mL.addEventListener('click', function () { if (window.__malpopToneQuiz) window.__malpopToneQuiz.open(); });
    var mR = $('sqMReview'); if (mR) mR.addEventListener('click', function () { if (window.__malpopSrs) window.__malpopSrs.open(); });
    var mQ = $('sqMQuiz'); if (mQ) mQ.addEventListener('click', function () { if (window.__malpopToneQuiz) window.__malpopToneQuiz.open(); });
  }

  /* ── 렌더 ── */
  function render() {
    if (!state) state = loadState();
    if (!widgetBuilt) mountWidget();
    var t = todayStr();
    var doneCount = state.done.length;
    var allDone = doneCount >= MISSIONS.length;

    var streakEl = $('sqStreak');
    if (streakEl) {
      if (state.streak > 0) {
        streakEl.textContent = '🔥 ' + state.streak + '일 연속';
        streakEl.className = 'sq-streak';
      } else {
        streakEl.textContent = '🌱 오늘 완주하면 1일째';
        streakEl.className = 'sq-streak zero';
      }
    }
    var freezeEl = $('sqFreeze');
    if (freezeEl) {
      if (state.freezes > 0) {
        freezeEl.textContent = '🧊 냉동권 ' + state.freezes;
        freezeEl.className = 'sq-freeze';
        freezeEl.title = '주 1회 자동 충전 — 하루 빠져도 불꽃을 지켜 줘요';
      } else {
        freezeEl.textContent = '🧊 냉동권 0';
        freezeEl.className = 'sq-freeze off';
        freezeEl.title = '이번 주 냉동권을 다 썼어요 — 다음 주 월요일에 다시 충전돼요';
      }
    }
    var fill = $('sqBarFill'); if (fill) fill.style.width = Math.round((doneCount / MISSIONS.length) * 100) + '%';
    var bar = $('sqBar'); if (bar) bar.setAttribute('aria-valuenow', String(doneCount));
    var cnt = $('sqCount');
    if (cnt) { cnt.textContent = allDone ? '3 / 3 · 완주! 🎉' : doneCount + ' / 3'; cnt.className = 'sq-count' + (allDone ? ' done' : ''); }

    var ml = $('sqMListen'), mr = $('sqMReview'), mq = $('sqMQuiz');
    var dL = state.done.indexOf('listen') >= 0, dR = state.done.indexOf('review') >= 0, dQ = state.done.indexOf('quiz') >= 0;
    if (ml) { ml.classList.toggle('done', dL); var lt = $('sqListenTxt'); if (lt) lt.textContent = dL ? '3/3 ✓' : state.listen + '/3'; }
    if (mr) { mr.classList.toggle('done', dR); var rt = $('sqReviewTxt'); if (rt) rt.textContent = dR ? '1/1 ✓' : '0/1'; }
    if (mq) { mq.classList.toggle('done', dQ); var qt = $('sqQuizTxt'); if (qt) qt.textContent = dQ ? '1/1 ✓' : '0/1'; }

    /* 최근 7일 불꽃 달력 */
    var cal = $('sqCal');
    if (cal) {
      var html = '';
      for (var i = 6; i >= 0; i--) {
        var ds = addDays(t, -i);
        var p = ds.split('-');
        var wd = WEEKDAY_KO[new Date(+p[0], +p[1] - 1, +p[2]).getDay()];
        var v = state.calendar[ds];
        var cls = 'sq-day';
        var ico = '';
        var desc = '';
        if (v === 1) { cls += ' on'; ico = '🔥'; desc = '완료'; }
        else if (v === 2) { cls += ' freeze'; ico = '🧊'; desc = '냉동권으로 지킴'; }
        else { desc = ds === t ? '오늘' : '기록 없음'; }
        if (ds === t) cls += ' today';
        html += '<span class="' + cls + '" title="' + (+p[1]) + '월 ' + (+p[2]) + '일 · ' + desc + '"><small>' + wd + '</small><i aria-hidden="true">' + ico + '</i></span>';
      }
      cal.innerHTML = html;
    }

    /* SRS 배지 — 오늘 복습할 N개 */
    var badge = $('sqSrsBadge');
    var srsBtn = $('sqSrsBtn');
    var dueN = 0;
    try { dueN = window.__malpopSrs ? window.__malpopSrs.dueCount() : 0; } catch (e) { dueN = 0; }
    if (badge) badge.textContent = '오늘 복습할 ' + dueN + '개';
    if (srsBtn) srsBtn.classList.toggle('has', dueN > 0);
  }

  /* ── 이벤트 연결 ── */
  function wireEvents() {
    document.addEventListener('malpop:saved-added', function () { markDone('review'); });
    document.addEventListener('malpop:srs-add', function () { markDone('review'); });
    document.addEventListener('malpop:srs-review', function () { markDone('review'); });
    document.addEventListener('malpop:srs-change', function () { ensureToday(); render(); });
    document.addEventListener('malpop:quiz-answer', function () { markDone('quiz'); });
    document.addEventListener('malpop:tonequiz-answer', function () { markDone('quiz'); });
    /* 홈이 다시 보이면 날짜·냉동권 상태 갱신 */
    var home = $('viewHome');
    if (home && window.MutationObserver) {
      try {
        new MutationObserver(function () { if (!home.hidden) { ensureToday(); render(); } })
          .observe(home, { attributes: true, attributeFilter: ['hidden'] });
      } catch (e) {}
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { ensureToday(); render(); }
    });
    window.addEventListener('pageshow', function () { ensureToday(); render(); });
  }

  /* ── 초기화 ── */
  injectCss();
  state = loadState();
  saveState();
  mountWidget();
  wrapTts();
  wireEvents();
  render();
  if (state.justBridged) {
    state.justBridged = false;
    setTimeout(function () { T('🧊 불꽃 냉동권이 어제를 지켜 줬어요 — 오늘 3분으로 불꽃을 이어요!'); }, 900);
  }

  window.__malpopQuest = {
    STORE_KEY: STORE_KEY,
    MISSIONS: MISSIONS,
    LISTEN_GOAL: LISTEN_GOAL,
    refresh: function () { ensureToday(); render(); },
    getState: function () { ensureToday(); return JSON.parse(JSON.stringify({ date: state.date, done: state.done, listen: state.listen, streak: state.streak, best: state.best, lastDone: state.lastDone, calendar: state.calendar, freezes: state.freezes, freezeWeek: state.freezeWeek, bridged: state.bridged })); },
    /* QA·테스트용: 듣기 이벤트를 직접 발생시킨다 */
    _simulateListen: function () { onListen(); }
  };
})();
