/* ═══════════════════════════════════════════════════════════════════════════
   MalPop — 🎮 오늘의 1분 퀴즈 모듈 (quiz-engine.js) · v1.1.0
   말팝(MalPop, 한국인용) + MalPop Korean (외국인용 Dialect & Slang 퀴즈) 공용 엔진.

   · 5-question daily round (날짜 시드 → 모두에게 같은 문제)
   · 즉시 정답/오답 피드백 · 점수 · 연속일( streak, localStorage ) · 완료 배지 카드
   · Pro 다시 도전 hook: options.isPro / options.onNeedPro / options.onProRetry
       + CustomEvent  malpop:quiz-complete · malpop:quiz-need-pro · malpop:quiz-pro-retry
   · TTS: window.MalPopTTS.speak({text,lang,rate}) 우선 → Web Speech API 폴백
   · 외부 의존성 0. 데이터: quiz-data.json (fetch) 또는 window.MALPOP_QUIZ_DATA / options.data
   · 데이터 규모(2027-01-02 v1.1): ko.questions 100문제(7개 언어 en·zh·ja·es·vi·th·fr × 10 + 보강 30 · dailyCount 5) + global.questions 120문제(외국인용 한국어 퀴즈)
   · 날짜 시드 셔플(fnv1a + mulberry32)은 push/send_daily_phrase.py 와 같은 알고리즘.

   사용:
     <section id="malpopQuiz" class="mpq-app" data-src="quiz-data.json" data-demo="1"> … </section>
     <script src="quiz-engine.js"></script>
   옵션(스크립트보다 먼저): window.MALPOP_QUIZ_OPTIONS = {
     dataUrl:'quiz-data.json', data:null, date:null, storagePrefix:'malpop_quiz_v1',
     isPro:function(){return false;}, onNeedPro:function(ctx){}, onProRetry:function(ctx){}
   }
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var VERSION = '1.1.0';
  var WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var OPT_KEYS = ['A', 'B', 'C', 'D'];
  var LANG_TAG = {
    en: 'en-US', ja: 'ja-JP', zh: 'zh-TW', es: 'es-ES', id: 'id-ID',
    vi: 'vi-VN', th: 'th-TH', pt: 'pt-BR', fr: 'fr-FR', de: 'de-DE'
  };
  var LANG_PILL = {
    en: 'EN', ja: '日本語', zh: '中文', es: 'ES', id: 'ID',
    vi: 'VI', th: 'TH', pt: 'PT', fr: 'FR', de: 'DE'
  };
  var PHRASE_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', es: 'es', vi: 'vi', th: 'th', fr: 'fr' };
  var TAG_EMOJI = {
    '설렘 멘트': '💘', '스몰톡': '💬', '웃긴 드립': '😂', '카페·식당': '☕', '여행·공항': '✈️',
    '일상·인사': '👋', '다정·화해': '🤗', '인사': '👋', '카페': '☕', '음식': '🍜',
    '여행': '✈️', '감정 표현': '💬', '고백·사과': '🤝', '길 찾기': '🗺️'
  };
  var YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

  /* ── tiny helpers ─────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function ymdParts(s) {
    var m = YMD_RE.exec(String(s || ''));
    if (!m) return null;
    var p = s.split('-');
    return { y: +p[0], m: +p[1], d: +p[2] };
  }
  function ymdUTC(s) {
    var p = ymdParts(s);
    if (!p) return NaN;
    return Date.UTC(p.y, p.m - 1, p.d);
  }
  function dayDiff(a, b) { return Math.round((ymdUTC(b) - ymdUTC(a)) / 86400000); }
  function fmtDateKo(s) {
    var p = ymdParts(s); if (!p) return s;
    var wd = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
    return p.m + '월 ' + p.d + '일 ' + WEEKDAY_KO[wd] + '요일';
  }
  function fmtDateShortKo(s) {
    var p = ymdParts(s); if (!p) return s;
    return p.m + '월 ' + p.d + '일';
  }
  function fmtDateIntl(s, lang) {
    var p = ymdParts(s); if (!p) return s;
    try {
      return new Intl.DateTimeFormat(LANG_TAG[lang] || 'en-US', {
        month: 'short', day: 'numeric', weekday: 'short', timeZone: 'UTC'
      }).format(new Date(Date.UTC(p.y, p.m - 1, p.d)));
    } catch (e) { return s; }
  }

  /* ── deterministic daily pick (same algorithm as push/send_daily_phrase.py) */
  function fnv1a(str) {
    var h = 0x811C9DC5 >>> 0;
    str = String(str);
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seedStr) {
    var rnd = mulberry32(fnv1a(seedStr));
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pickDailyKo(data, date) {
    return seededShuffle(data.ko.questions, date + '|ko').slice(0, data.dailyCount || 5);
  }
  function dailyGlobal(data, date) {
    var dial = [], slang = [], qs = data.global.questions, i;
    for (i = 0; i < qs.length; i++) (qs[i].type === 'region' ? dial : slang).push(qs[i]);
    var d = seededShuffle(dial, date + '|global-dialect').slice(0, 2);
    var s = seededShuffle(slang, date + '|global-slang').slice(0, 3);
    return [d[0], s[0], d[1], s[1], s[2]].filter(Boolean);
  }

  /* ── app instance ─────────────────────────────────────────────────────── */
  function mount(root, options) {
    if (!root) return null;
    if (root.getAttribute('data-mpq-mounted') === '1') return root.__mpq || null;
    root.setAttribute('data-mpq-mounted', '1');

    var opts = {};
    var k;
    for (k in (options || {})) opts[k] = options[k];
    for (k in (window.MALPOP_QUIZ_OPTIONS || {})) if (!(k in opts)) opts[k] = window.MALPOP_QUIZ_OPTIONS[k];

    var demo = root.getAttribute('data-demo') === '1';
    var singleMode = root.getAttribute('data-single-mode');
    if (singleMode !== 'ko' && singleMode !== 'global') singleMode = null;
    var defaultMode = root.getAttribute('data-default-mode');
    if (defaultMode !== 'ko' && defaultMode !== 'global') defaultMode = null;
    var prefix = opts.storagePrefix || 'malpop_quiz_v1';
    var data = null;
    var toastTimer = 0;
    var qs = {};      // query parameters
    try { qs = parseQuery(window.location.search); } catch (e) { qs = {}; }

    var S = {
      mode: 'ko', lang: 'en', screen: 'playing', date: todayStr(),
      round: null, done: null, progress: { lastDoneDate: null, streak: 0, best: 0, days: {} },
      prefs: { mode: 'ko', demoPro: false }, practiceCount: 0, prefLang: null
    };
    if (qs.date && YMD_RE.test(qs.date)) S.date = qs.date;
    else if (typeof opts.date === 'string' && YMD_RE.test(opts.date)) S.date = opts.date;

    /* ── element refs ── */
    function $(sel) { return root.querySelector(sel); }
    var el = {};
    ['proPill', 'modeKo', 'modeGlobal', 'langRow', 'hero', 'dateChip', 'streakChip', 'heroTitle', 'heroSub',
      'dots', 'qCount', 'barFill', 'qcard', 'qChip', 'qKind', 'qPrompt', 'qPhrase', 'qPhon', 'listenBtn',
      'listenHint', 'options', 'feedback', 'fbIcon', 'fbHead', 'fbAnswer', 'fbTip', 'srsBtn', 'nextBtn', 'badgeCard',
      'badgeRibbon', 'badgeStamp', 'badgeTitle', 'badgeSub', 'badgeScore', 'badgeAnswers', 'badgeStreak',
      'badgeDate', 'retryBtn', 'retryNote', 'badgeNote', 'resetBtn', 'toast'].forEach(function (id) {
        el[id] = $('#mpq' + id.charAt(0).toUpperCase() + id.slice(1));
      });

    /* ── storage ── */
    function storeGet(key) {
      try { var v = window.localStorage.getItem(prefix + ':' + key); return v ? JSON.parse(v) : null; }
      catch (e) { return null; }
    }
    function storeSet(key, val) {
      try { window.localStorage.setItem(prefix + ':' + key, JSON.stringify(val)); } catch (e) { /* private mode */ }
    }
    function storeRemove(key) { try { window.localStorage.removeItem(prefix + ':' + key); } catch (e) { } }

    function loadPrefs() {
      var p = storeGet('prefs');
      if (p && typeof p === 'object') S.prefs = { mode: p.mode === 'global' ? 'global' : 'ko', demoPro: !!p.demoPro };
    }
    function savePrefs() { storeSet('prefs', S.prefs); }
    function loadProgress(mode) {
      var p = storeGet('progress:' + mode);
      if (!p || typeof p !== 'object') p = {};
      return {
        lastDoneDate: typeof p.lastDoneDate === 'string' ? p.lastDoneDate : null,
        streak: typeof p.streak === 'number' ? p.streak : 0,
        best: typeof p.best === 'number' ? p.best : 0,
        lang: typeof p.lang === 'string' ? p.lang : null,
        days: (p.days && typeof p.days === 'object') ? p.days : {}
      };
    }
    function saveProgress() { storeSet('progress:' + S.mode, S.progress); }

    /* ── hooks ── */
    function isPro() {
      if (typeof opts.isPro === 'function') {
        try { return !!opts.isPro(); } catch (e) { return false; }
      }
      return !!S.prefs.demoPro;
    }
    function ui() { return S.mode === 'ko' ? data.ko.ui : data.global.ui[S.lang]; }
    function curQ() { return (S.round && S.round.qs[S.round.idx]) ? S.round.qs[S.round.idx] : null; }
    /* 🔁 다시 만날 날(SRS) 카드 — 오답·'복습 담기' 시 srs-review.js 로 전달 */
    function buildSrsCard(q) {
      if (!q) return null;
      if (S.mode === 'ko') {
        return {
          id: 'qz:ko:' + q.id, kind: 'quiz',
          front: q.text, meaning: q.ko, phon: q.phonetic || '',
          tts: q.tts || 'en-US', flag: q.flag || '', langName: q.langName || '',
          context: (TAG_EMOJI[q.tag] || '💬') + ' ' + (q.tag || ''), note: q.tip || ''
        };
      }
      if (q.type === 'region') {
        var dobj = data.global.dialects[q.key] || {};
        var reg = data.global.regions[q.answer] || {};
        return {
          id: 'qz:global:region:' + q.id, kind: 'quiz',
          front: dobj.ko || '', meaning: (dobj.meaning && dobj.meaning[S.lang]) || '',
          phon: phonGlobal(dobj), tts: 'ko-KR',
          flag: reg.flag || '🇰🇷', langName: '한국어 방언',
          context: '말팝 Korean · 방언', note: '표준어: ' + ((dobj.standard && dobj.standard.ko) || '')
        };
      }
      var sobj = data.global.slang[q.key] || {};
      return {
        id: 'qz:global:slang:' + q.id, kind: 'quiz',
        front: sobj.ko || '', meaning: (sobj.meaning && sobj.meaning[S.lang]) || '',
        phon: phonGlobal(sobj), tts: 'ko-KR',
        flag: '🇰🇷', langName: '한국어 슬랭',
        context: '말팝 Korean · 슬랭', note: (sobj.tag && sobj.tag[S.lang]) || ''
      };
    }
    function dispatch(name, detail) {
      try {
        var ev = new CustomEvent(name, { detail: detail });
        document.dispatchEvent(ev);
      } catch (e) { /* old WebView: ignore */ }
    }
    function toast(msg) {
      if (!el.toast) return;
      el.toast.textContent = msg;
      el.toast.classList.add('is-show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.toast.classList.remove('is-show'); }, 2600);
    }
    function scrollTopSoft() {
      try {
        if ((window.scrollY || window.pageYOffset || 0) > 48) window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) { try { window.scrollTo(0, 0); } catch (e2) { } }
    }

    /* ── mode / lang switches ── */
    function initMode(mode) {
      if (singleMode) mode = singleMode;
      S.mode = mode === 'global' ? 'global' : 'ko';
      S.prefs.mode = S.mode;
      savePrefs();
      S.progress = loadProgress(S.mode);
      S.practiceCount = 0;
      if (S.mode === 'global') {
        S.lang = (qs.lang && data.global.ui[qs.lang]) ? qs.lang :
          (S.progress.lang && data.global.ui[S.progress.lang]) ? S.progress.lang :
            (opts.lang && data.global.ui[opts.lang]) ? opts.lang :
              (S.prefs.lang && data.global.ui[S.prefs.lang]) ? S.prefs.lang :
                (data.global.defaultLang || 'en');
      } else {
        S.lang = 'ko';
      }
      var saved = S.progress.days && S.progress.days[S.date];
      if (saved && typeof saved === 'object' && Array.isArray(saved.answers)) {
        S.screen = 'done';
        S.done = {
          score: typeof saved.score === 'number' ? saved.score : 0,
          total: typeof saved.total === 'number' ? saved.total : saved.answers.length,
          answers: saved.answers.slice(), practice: false, date: S.date
        };
        S.round = null;
      } else {
        S.screen = 'playing';
        S.done = null;
        S.round = {
          qs: S.mode === 'ko' ? pickDailyKo(data, S.date) : dailyGlobal(data, S.date),
          idx: 0, answers: [], practice: false, lastChoice: null
        };
      }
    }

    function switchMode(mode) {
      if (singleMode) mode = singleMode;
      if ((mode === 'global' ? 'global' : 'ko') === S.mode) return;
      initMode(mode);
      renderAll();
      scrollTopSoft();
      dispatch('malpop:quiz-mode', { mode: S.mode, date: S.date });
    }
    function setLang(lang) {
      if (S.mode !== 'global' || !data.global.ui[lang]) return;
      S.lang = lang;
      S.progress.lang = lang;
      S.prefs.lang = lang;
      savePrefs();
      saveProgress();
      renderAll();
      dispatch('malpop:quiz-lang', { lang: S.lang, mode: S.mode });
    }

    /* ── answering ── */
    function isCorrectChoice(q, i) {
      if (S.mode === 'ko') return i === q.answer;
      return q.options[i] === q.answer;
    }
    function choose(i) {
      if (S.screen !== 'playing' || !S.round) return;
      if (S.round.answers[S.round.idx] !== undefined) return;
      var q = curQ(); if (!q) return;
      if (i < 0 || i >= q.options.length) return;
      S.round.answers[S.round.idx] = isCorrectChoice(q, i);
      S.round.lastChoice = i;
      renderQuestion();
      renderHero();
      /* 🔁 다시 만날 날(SRS) 연동 — 틀리면 srs-review.js 가 오답노트에 자동 등록 */
      dispatch('malpop:quiz-answer', {
        mode: S.mode, date: S.date, qid: q.id,
        correct: S.round.answers[S.round.idx] === true, practice: !!S.round.practice,
        card: buildSrsCard(q)
      });
    }
    function next() {
      if (S.screen !== 'playing' || !S.round) return;
      if (S.round.answers[S.round.idx] === undefined) return;
      if (S.round.idx < S.round.qs.length - 1) {
        S.round.idx++;
        S.round.lastChoice = null;
        renderQuestion();
        renderHero();
        scrollTopSoft();
      } else {
        finishRound();
      }
    }
    function finishRound() {
      var answers = S.round.answers.slice();
      var score = answers.filter(function (x) { return x === true; }).length;
      var total = S.round.qs.length;
      if (S.round.practice) {
        S.done = { score: score, total: total, answers: answers, practice: true, date: S.date };
        S.screen = 'done';
        renderAll();
        dispatch('malpop:quiz-practice-complete', { mode: S.mode, score: score, total: total });
        return;
      }
      var p = S.progress;
      var prev = p.lastDoneDate;
      var streak = p.streak || 0;
      if (prev !== S.date) {
        streak = (prev && dayDiff(prev, S.date) === 1) ? streak + 1 : 1;
      }
      p.lastDoneDate = S.date;
      p.streak = streak;
      p.best = Math.max(p.best || 0, streak);
      p.days[S.date] = { score: score, total: total, answers: answers };
      saveProgress();
      S.done = { score: score, total: total, answers: answers, practice: false, date: S.date };
      S.screen = 'done';
      renderAll();
      if (el.streakChip) {
        el.streakChip.classList.remove('is-bump');
        void el.streakChip.offsetWidth;
        el.streakChip.classList.add('is-bump');
      }
      dispatch('malpop:quiz-complete', {
        mode: S.mode, date: S.date, score: score, total: total, streak: streak
      });
    }

    /* ── Pro retry hook ── */
    function proContext(source) {
      return {
        mode: S.mode, date: S.date, source: source || 'retry',
        score: S.done ? S.done.score : null,
        total: S.done ? S.done.total : null,
        practice: S.done ? !!S.done.practice : false
      };
    }
    function needPro(source) {
      var ctx = proContext(source);
      dispatch('malpop:quiz-need-pro', ctx);
      if (typeof opts.onNeedPro === 'function') {
        try { opts.onNeedPro(ctx); return; } catch (e) { /* fall through to toast */ }
      }
      toast(ui().proToast);
    }
    function startPractice() {
      S.practiceCount++;
      var newQs = [];
      if (S.mode === 'ko') {
        var dailyIds = {};
        pickDailyKo(data, S.date).forEach(function (q) { dailyIds[q.id] = 1; });
        var rest = data.ko.questions.filter(function (q) { return !dailyIds[q.id]; });
        var need = data.dailyCount || 5;
        newQs = seededShuffle(rest, S.date + '|ko-practice|' + S.practiceCount).slice(0, need);
        if (newQs.length < need) {
          newQs = seededShuffle(data.ko.questions, S.date + '|ko-practice|' + S.practiceCount).slice(0, need);
        }
      } else {
        var dg = dailyGlobal(data, S.date);
        var used = {};
        dg.forEach(function (q) { used[q.id] = 1; });
        var dialRest = [], slangRest = [];
        data.global.questions.forEach(function (q) {
          if (used[q.id]) return;
          (q.type === 'region' ? dialRest : slangRest).push(q);
        });
        var d = seededShuffle(dialRest, S.date + '|global-practice-dialect|' + S.practiceCount).slice(0, 2);
        var s = seededShuffle(slangRest, S.date + '|global-practice-slang|' + S.practiceCount).slice(0, 3);
        newQs = [d[0], s[0], d[1], s[1], s[2]].filter(Boolean);
      }
      S.round = { qs: newQs, idx: 0, answers: [], practice: true, lastChoice: null };
      S.done = null;
      S.screen = 'playing';
      renderAll();
      scrollTopSoft();
    }
    function onRetryClick() {
      var ctx = proContext('retry');
      if (!isPro()) { needPro('retry'); return; }
      if (typeof opts.onProRetry === 'function') {
        try { opts.onProRetry(ctx); } catch (e) { /* ignore */ }
      }
      dispatch('malpop:quiz-pro-retry', ctx);
      startPractice();
    }
    function onProPillClick() {
      if (typeof opts.isPro === 'function') {
        if (isPro()) toast(ui().proNote);
        else needPro('pill');
        return;
      }
      S.prefs.demoPro = !S.prefs.demoPro;
      savePrefs();
      renderProPill();
      toast(S.prefs.demoPro
        ? (S.mode === 'ko' ? '👑 데모 Pro 켜짐 — 다시 도전하기가 열렸어요' : '👑 Demo Pro ON — retry unlocked')
        : (S.mode === 'ko' ? '데모 Pro 꺼짐' : 'Demo Pro OFF'));
    }

    /* ── TTS ── */
    function speak(text, lang, btn) {
      if (window.MalPopTTS && typeof window.MalPopTTS.speak === 'function') {
        if (btn) btn.classList.add('is-playing');
        var p;
        try {
          p = window.MalPopTTS.speak({ text: text, lang: lang, rate: 1 });
        } catch (e) {
          if (btn) btn.classList.remove('is-playing');
          return;
        }
        if (p && typeof p.then === 'function') {
          p.then(function () { if (btn) btn.classList.remove('is-playing'); },
            function () { if (btn) btn.classList.remove('is-playing'); });
        } else if (btn) {
          btn.classList.remove('is-playing');
        }
        return;
      }
      if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
        toast(ui().noTts);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = 1;
        u.onerror = function () { if (btn) btn.classList.remove('is-playing'); };
        u.onend = function () { if (btn) btn.classList.remove('is-playing'); };
        window.speechSynthesis.speak(u);
        if (btn) {
          btn.classList.add('is-playing');
          setTimeout(function () { if (btn) btn.classList.remove('is-playing'); }, 2600);
        }
      } catch (e) {
        toast(ui().noTts);
      }
    }
    function onListen() {
      if (S.screen !== 'playing' || !S.round) return;
      var q = curQ(); if (!q) return;
      var text, lang;
      if (S.mode === 'ko') {
        text = q.text; lang = q.tts;
      } else {
        var obj = q.type === 'region' ? data.global.dialects[q.key] : data.global.slang[q.key];
        text = obj.ko; lang = 'ko-KR';
      }
      speak(text, lang, el.listenBtn);
    }

    /* ── render ── */
    function renderProPill() {
      if (!el.proPill) return;
      var pro = isPro();
      el.proPill.setAttribute('aria-pressed', pro ? 'true' : 'false');
      el.proPill.innerHTML = '<span aria-hidden="true">👑</span> ' + (pro ? 'Pro ON' : 'Pro');
    }
    function renderModeButtons() {
      var btns = root.querySelectorAll('.mpq-mode-btn');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute('data-mode') === S.mode;
        btns[i].classList.toggle('is-active', on);
        btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
    function renderLangRow() {
      if (!el.langRow) return;
      if (S.mode !== 'global') { el.langRow.hidden = true; return; }
      el.langRow.hidden = false;
      var langs = data.global.langs || [];
      if (el.langRow.getAttribute('data-built') !== '1') {
        var html = '';
        for (var i = 0; i < langs.length; i++) {
          var lg = langs[i];
          html += '<button type="button" class="mpq-lang-pill" role="tab" data-lang="' + esc(lg) + '" lang="' + esc(lg) + '">' +
            esc(LANG_PILL[lg] || String(lg).toUpperCase()) + '</button>';
        }
        el.langRow.innerHTML = html;
        el.langRow.setAttribute('data-built', '1');
      }
      var pills = el.langRow.querySelectorAll('.mpq-lang-pill');
      for (var j = 0; j < pills.length; j++) {
        var active = pills[j].getAttribute('data-lang') === S.lang;
        pills[j].classList.toggle('is-active', active);
        pills[j].setAttribute('aria-selected', active ? 'true' : 'false');
      }
    }
    function renderHero() {
      var U = ui();
      if (el.heroTitle) el.heroTitle.textContent = '🎮 ' + U.title;
      if (el.heroSub) el.heroSub.textContent = U.sub;
      if (el.dateChip) el.dateChip.textContent = S.mode === 'ko' ? fmtDateKo(S.date) : fmtDateIntl(S.date, S.lang);
      if (el.streakChip) {
        var st = S.progress.streak || 0;
        if (st > 0) el.streakChip.textContent = S.mode === 'ko' ? ('🔥 ' + st + '일 연속') : ('🔥 ' + st + ' ' + U.streak);
        else el.streakChip.textContent = '🌱 ' + U.firstTry;
      }
      var total = S.done ? S.done.total : (S.round ? S.round.qs.length : (data.dailyCount || 5));
      var answers = S.done ? S.done.answers : (S.round ? S.round.answers : []);
      var answeredCount = 0;
      for (var a = 0; a < answers.length; a++) if (answers[a] !== undefined) answeredCount++;
      if (el.dots) {
        var h = '';
        for (var i = 0; i < total; i++) {
          var cls = 'mpq-dot';
          if (i < answers.length && answers[i] !== undefined) cls += answers[i] ? ' is-ok' : ' is-no';
          else if (S.screen === 'playing' && S.round && i === S.round.idx) cls += ' is-cur';
          h += '<span class="' + cls + '"></span>';
        }
        el.dots.innerHTML = h;
      }
      if (el.qCount) {
        el.qCount.textContent = S.screen === 'done' ? (total + ' / ' + total)
          : (S.round ? ((S.round.idx + 1) + ' / ' + total) : ('1 / ' + total));
      }
      if (el.barFill) {
        var pct = S.screen === 'done' ? 100 : Math.round((answeredCount / Math.max(1, total)) * 100);
        el.barFill.style.width = pct + '%';
      }
    }
    function phonGlobal(obj) {
      var U = S.lang;
      if (U === 'ja' && obj.kana) return obj.kana + ' · ' + obj.easy;
      if (U === 'zh' && obj.zhPhon) return obj.zhPhon + ' · ' + obj.easy;
      return obj.easy || '';
    }
    function renderQuestion() {
      var q = curQ();
      if (!q) return;
      var U = ui();
      var idx = S.round.idx;
      var answered = S.round.answers[idx] !== undefined;
      var isOk = answered ? S.round.answers[idx] === true : false;
      var lastChoice = answered ? S.round.lastChoice : null;
      var total = S.round.qs.length;
      var isLast = idx === total - 1;

      var chipText = '', chipCls = 'mpq-chip-tag', kindText = '', promptText = '';
      var phraseText = '', phonText = '', phraseCls = 'mpq-phrase', phraseLang = 'ko';
      var optViews = [];   // {value, text, key}
      var correctValue = null;
      var isRegion = false;
      var answerHtml = '', tipText = '', ttsLang = 'ko-KR';

      if (S.mode === 'ko') {
        chipText = (TAG_EMOJI[q.tag] || '💬') + ' ' + q.tag;
        if (S.round.practice) chipCls += ' is-sand';
        kindText = q.langName;
        promptText = U.qMeaning;
        phraseText = q.text;
        phraseLang = PHRASE_LANG[q.lang] || q.lang;
        if (q.lang === 'zh' || q.lang === 'ja') phraseCls += ' is-cjk';
        if (q.lang === 'th') phraseCls += ' is-thai';
        phonText = q.phonetic || '';
        ttsLang = q.tts;
        for (var a = 0; a < q.options.length; a++) {
          optViews.push({ value: a, text: q.options[a], key: OPT_KEYS[a] });
        }
        correctValue = q.answer;
        if (answered) {
          answerHtml = (isOk ? '<b>' + esc(U.meaningLabel) + ':</b> ' + esc(q.ko) : '<b>정답:</b> ' + esc(q.ko));
          tipText = q.tip || '';
        }
      } else {
        if (q.type === 'region') {
          var dobj = data.global.dialects[q.key];
          isRegion = true;
          chipText = '🗣️ ' + U.dialect;
          chipCls += ' is-sky';
          kindText = '#' + dobj.setId;
          promptText = U.qRegion;
          phraseText = dobj.ko;
          phonText = phonGlobal(dobj);
          ttsLang = 'ko-KR';
          for (var b = 0; b < q.options.length; b++) {
            var reg = data.global.regions[q.options[b]];
            optViews.push({
              value: q.options[b],
              text: reg.name[S.lang],
              key: reg.flag
            });
          }
          correctValue = q.answer;
          if (answered) {
            var cReg = data.global.regions[q.answer];
            answerHtml = '<b>' + esc(U.answerIs) + ':</b> ' + esc(cReg.flag + ' ' + cReg.name[S.lang]) +
              ' — ' + esc(dobj.ko) + ' (' + esc(phonGlobal(dobj)) + ')';
            tipText = U.meaningLabel + ': ' + dobj.meaning[S.lang] + ' · ' +
              U.standardLabel + ': ' + dobj.standard.ko + ' (' + dobj.standard.easy + ')';
          }
        } else {
          var sobj = data.global.slang[q.key];
          chipText = (sobj.emoji || '💬') + ' ' + U.slang;
          chipCls += ' is-sand';
          kindText = (sobj.tag && sobj.tag[S.lang]) ? sobj.tag[S.lang] : '';
          promptText = U.qSlang;
          phraseText = sobj.ko;
          phonText = phonGlobal(sobj);
          ttsLang = 'ko-KR';
          for (var c = 0; c < q.options.length; c++) {
            var sOpt = data.global.slang[q.options[c]];
            optViews.push({
              value: q.options[c],
              text: (sOpt.meaning && sOpt.meaning[S.lang]) ? sOpt.meaning[S.lang] : q.options[c],
              key: OPT_KEYS[c]
            });
          }
          correctValue = q.answer;
          if (answered) {
            answerHtml = '<b>' + esc(U.answerIs) + ':</b> ' + esc(sobj.ko) + ' — ' + esc(sobj.meaning[S.lang]);
            tipText = '';
          }
        }
      }

      if (S.round.practice && S.mode === 'global') kindText = U.practiceChip;

      if (el.qChip) {
        el.qChip.textContent = chipText;
        el.qChip.className = chipCls;
      }
      if (el.qKind) el.qKind.textContent = kindText;
      if (el.qPrompt) el.qPrompt.textContent = promptText;
      if (el.qPhrase) {
        el.qPhrase.textContent = phraseText;
        el.qPhrase.className = phraseCls;
        el.qPhrase.setAttribute('lang', phraseLang);
        el.qPhrase.setAttribute('translate', 'no');
      }
      if (el.qPhon) {
        el.qPhon.textContent = phonText;
        el.qPhon.hidden = !phonText;
        el.qPhon.setAttribute('translate', 'no');
      }
      if (el.listenBtn) {
        el.listenBtn.setAttribute('aria-label', U.listen + ': ' + phraseText);
        el.listenBtn.innerHTML = '<span aria-hidden="true">🔊</span> ' + esc(U.listen);
        el.listenBtn.classList.remove('is-playing');
      }
      if (el.listenHint) {
        el.listenHint.textContent = S.mode === 'ko' ? (q.langName + ' · 1.0x') : ('ko-KR · 1.0x');
      }
      if (el.options) {
        var html = '';
        for (var o = 0; o < optViews.length; o++) {
          var ov = optViews[o];
          var cls = 'mpq-opt' + (isRegion ? ' is-region' : '');
          var mark = '';
          var isRight = ov.value === correctValue;
          if (answered) {
            if (isRight) { cls += ' is-correct'; mark = '✓'; }
            else if (o === lastChoice) { cls += ' is-wrong'; mark = '✕'; }
            else cls += ' is-dim';
          }
          html += '<button type="button" class="' + cls + '" data-i="' + o + '"' +
            (answered ? ' disabled' : '') + ' aria-label="' + esc(ov.key + '. ' + ov.text) + '">' +
            '<span class="mpq-opt-key" aria-hidden="true">' + esc(ov.key) + '</span>' +
            '<span class="mpq-opt-txt">' + esc(ov.text) + '</span>' +
            '<span class="mpq-opt-mark" aria-hidden="true">' + mark + '</span></button>';
        }
        el.options.innerHTML = html;
      }
      if (el.feedback) {
        if (answered) {
          el.feedback.hidden = false;
          el.feedback.className = 'mpq-feedback ' + (isOk ? 'is-ok' : 'is-no');
          if (el.fbIcon) el.fbIcon.textContent = isOk ? '✅' : '💡';
          if (el.fbHead) el.fbHead.textContent = isOk ? U.correct : U.wrong;
          if (el.fbAnswer) el.fbAnswer.innerHTML = answerHtml;
          if (el.fbTip) {
            el.fbTip.textContent = tipText;
            el.fbTip.hidden = !tipText;
          }
          if (el.nextBtn) {
            el.nextBtn.textContent = isLast ? U.results : U.next;
            el.nextBtn.setAttribute('data-action', isLast ? 'results' : 'next');
          }
          if (el.srsBtn) {
            el.srsBtn.hidden = false;
            el.srsBtn.disabled = false;
            el.srsBtn.textContent = '🔁 복습 담기';
          }
        } else {
          el.feedback.hidden = true;
          el.feedback.className = 'mpq-feedback';
          if (el.srsBtn) el.srsBtn.hidden = true;
        }
      }
    }
    function renderBadge() {
      var d = S.done;
      if (!d) return;
      var U = ui();
      var total = d.total || 5;
      var score = d.score || 0;
      if (el.badgeRibbon) {
        el.badgeRibbon.textContent = d.practice ? U.practiceRibbon
          : (S.mode === 'ko' ? U.ribbon : U.doneTitle);
      }
      if (el.badgeStamp) {
        el.badgeStamp.textContent = score === total ? '🏆' : score >= total - 1 ? '🥈' : score >= total - 2 ? '🥉' : '🌱';
      }
      if (el.badgeTitle) {
        el.badgeTitle.textContent = score === total ? U.badgeMaster
          : score >= total - 1 ? U.badgeGreat : score >= total - 2 ? U.badgeGood : U.badgeStart;
      }
      if (el.badgeSub) {
        el.badgeSub.textContent = String(U.outOf).replace('{score}', score).replace('{total}', total);
      }
      if (el.badgeScore) el.badgeScore.textContent = String(score);
      if (el.badgeAnswers) {
        var h = '';
        for (var i = 0; i < d.answers.length; i++) {
          var ok = d.answers[i] === true;
          h += '<span class="mpq-ans-chip ' + (ok ? 'is-ok' : 'is-no') + '" aria-label="' +
            (ok ? 'correct' : 'wrong') + '">' + (ok ? '✓' : '✕') + '</span>';
        }
        el.badgeAnswers.innerHTML = h;
      }
      if (el.badgeStreak) {
        var st = S.progress.streak || 0;
        el.badgeStreak.textContent = st > 0
          ? (S.mode === 'ko' ? ('🔥 ' + st + '일 연속') : ('🔥 ' + st + ' ' + U.streak))
          : ('🌱 ' + U.firstTry);
      }
      if (el.badgeDate) {
        el.badgeDate.textContent = S.mode === 'ko' ? fmtDateShortKo(S.date) : fmtDateIntl(S.date, S.lang);
      }
      if (el.retryBtn) {
        el.retryBtn.innerHTML = '<span aria-hidden="true">👑</span> ' + esc(U.retry) +
          ' <span class="mpq-pro-mini">' + esc(U.proBadge) + '</span>';
      }
      if (el.retryNote) el.retryNote.textContent = U.proNote;
      if (el.badgeNote) el.badgeNote.textContent = U.doneSub;
    }
    function renderAll() {
      renderProPill();
      renderModeButtons();
      renderLangRow();
      renderHero();
      if (S.screen === 'playing') {
        if (el.qcard) el.qcard.hidden = false;
        if (el.badgeCard) el.badgeCard.hidden = true;
        renderQuestion();
      } else {
        if (el.qcard) el.qcard.hidden = true;
        if (el.badgeCard) el.badgeCard.hidden = false;
        renderBadge();
      }
    }

    /* ── events ── */
    function closestEl(node, sel) {
      while (node && node !== root) {
        if (node.nodeType === 1 && node.matches && node.matches(sel)) return node;
        node = node.parentNode;
      }
      return null;
    }
    function bindEvents() {
      if (el.modeKo) el.modeKo.addEventListener('click', function () { switchMode('ko'); });
      if (el.modeGlobal) el.modeGlobal.addEventListener('click', function () { switchMode('global'); });
      if (el.langRow) {
        el.langRow.addEventListener('click', function (ev) {
          var pill = closestEl(ev.target, '.mpq-lang-pill');
          if (pill) setLang(pill.getAttribute('data-lang'));
        });
      }
      if (el.options) {
        el.options.addEventListener('click', function (ev) {
          var btn = closestEl(ev.target, '.mpq-opt');
          if (!btn || btn.disabled) return;
          choose(+btn.getAttribute('data-i'));
        });
      }
      if (el.nextBtn) el.nextBtn.addEventListener('click', next);
      if (el.srsBtn) el.srsBtn.addEventListener('click', function () {
        if (S.screen !== 'playing' || !S.round) return;
        if (S.round.answers[S.round.idx] === undefined) return;
        var q = curQ(); if (!q) return;
        dispatch('malpop:quiz-review-add', { mode: S.mode, date: S.date, qid: q.id, card: buildSrsCard(q) });
        el.srsBtn.textContent = '✓ 복습 노트에 담김';
        el.srsBtn.disabled = true;
      });
      if (el.listenBtn) el.listenBtn.addEventListener('click', onListen);
      if (el.retryBtn) el.retryBtn.addEventListener('click', onRetryClick);
      if (el.proPill) el.proPill.addEventListener('click', onProPillClick);
      if (el.resetBtn) {
        if (!demo) el.resetBtn.hidden = true;
        el.resetBtn.addEventListener('click', resetDemo);
      }
    }
    function resetDemo() {
      if (!demo) return;
      try {
        var kill = [];
        for (var i = 0; i < window.localStorage.length; i++) {
          var key = window.localStorage.key(i);
          if (key && key.indexOf(prefix + ':') === 0) kill.push(key);
        }
        for (var j = 0; j < kill.length; j++) window.localStorage.removeItem(kill[j]);
      } catch (e) { }
      S.prefs = { mode: S.mode, demoPro: false };
      savePrefs();
      initMode(S.mode);
      renderAll();
      toast(S.mode === 'ko' ? '데모 기록을 초기화했어요' : 'Demo data reset');
    }

    /* ── boot ── */
    function showDataError(msg) {
      if (el.heroTitle) el.heroTitle.textContent = '⚠️ 퀴즈 데이터를 불러오지 못했어요';
      if (el.heroSub) el.heroSub.textContent = msg || 'quiz-data.json';
      if (el.qcard) el.qcard.hidden = true;
      if (el.badgeCard) el.badgeCard.hidden = true;
    }
    function startWithData(d) {
      data = d;
      var hadPrefs = !!storeGet('prefs');
      loadPrefs();
      if (singleMode) {
        S.prefs.mode = singleMode;
        var sw = root.querySelector('.mpq-mode-switch');
        if (sw) sw.hidden = true;
      } else if (qs.mode === 'ko' || qs.mode === 'global') S.prefs.mode = qs.mode;
      else if (!hadPrefs && defaultMode) S.prefs.mode = defaultMode;
      if (qs.demoPro === '1') S.prefs.demoPro = true;
      bindEvents();
      initMode(S.prefs.mode || 'ko');
      renderAll();
      root.setAttribute('data-ready', '1');
      dispatch('malpop:quiz-ready', { mode: S.mode, date: S.date });
    }

    var api = {
      version: VERSION,
      root: root,
      getState: function () {
        return {
          mode: S.mode, lang: S.lang, date: S.date, screen: S.screen,
          round: S.round ? {
            idx: S.round.idx, total: S.round.qs.length, practice: S.round.practice,
            answers: S.round.answers.slice(), qid: S.round.qs[S.round.idx] ? S.round.qs[S.round.idx].id : null
          } : null,
          done: S.done,
          streak: S.progress.streak || 0,
          best: S.progress.best || 0,
          lastDoneDate: S.progress.lastDoneDate,
          isPro: isPro(),
          demo: demo
        };
      },
      switchMode: switchMode,
      setLang: setLang,
      resetDemo: resetDemo,
      pickDailyKo: function (date) { return pickDailyKo(data, date || S.date).map(function (q) { return q.id; }); },
      dailyGlobal: function (date) { return dailyGlobal(data, date || S.date).map(function (q) { return q.id; }); }
    };
    root.__mpq = api;

    if (opts.data) { startWithData(opts.data); return api; }
    if (window.MALPOP_QUIZ_DATA) { startWithData(window.MALPOP_QUIZ_DATA); return api; }
    var url = opts.dataUrl || root.getAttribute('data-src') || 'quiz-data.json';
    if (typeof window.fetch !== 'function') { showDataError('fetch unavailable'); return api; }
    window.fetch(url, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (d) {
        if (!d || !d.ko || !d.global) throw new Error('bad quiz-data.json');
        startWithData(d);
      })
      .catch(function (err) {
        showDataError((err && err.message) ? err.message : String(err));
      });
    return api;
  }

  function parseQuery(search) {
    var out = {};
    var s = String(search || '').replace(/^\?/, '');
    if (!s) return out;
    s.split('&').forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf('=');
      var k = decodeURIComponent(i < 0 ? pair : pair.slice(0, i));
      var v = i < 0 ? '' : decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
      out[k] = v;
    });
    return out;
  }

  function autoBoot() {
    var root = document.getElementById('malpopQuiz');
    if (!root) return;
    if (root.getAttribute('data-mpq-auto') === '0') return;
    mount(root, null);
  }

  window.MalPopQuiz = {
    version: VERSION,
    mount: mount,
    util: {
      fnv1a: fnv1a, mulberry32: mulberry32, seededShuffle: seededShuffle,
      pickDailyKo: pickDailyKo, dailyGlobal: dailyGlobal,
      todayStr: todayStr, dayDiff: dayDiff, fmtDateKo: fmtDateKo, fmtDateIntl: fmtDateIntl
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoBoot);
  else autoBoot();
})();
