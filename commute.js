/* ═════════════════════════════════════════════════════════════
   MalPop (kr.malpop.com) — 🚇 Commute 10 · Offline pack · Story card  (2027-01-02 · server cost ₩0)
   · ① 10-minute hands-free commute playlist — follows the language tab you picked
        (en·zh·ja·es·vi·th·fr·de·id·pt). Per line (existing native MP3 only, nothing new uploaded):
        target 1.0x → pause to say it (2.6 s) → target 0.8x → next.
        Media Session API (lock-screen play / pause / prev / next) + a 10-minute countdown timer
        + a cream / deep-navy mini player docked above the bottom nav.
   · ② Offline pack — Cache API 'malpop-kr-offline-v1' stores ONLY audio files (no Service Worker,
        nothing touches the app's own cache-busting). Cached clips play back as blob URLs, so they
        work with no signal. Saved packs are listed with size and a Remove button.
   · ③ Story card — a clean share icon on every unlocked card renders a 1080 × 1920 canvas locally
        (line + pronunciation incl. zh 4-tone arrows →↗∨↘ and vi 6-tone arrows ↘↗∨∿↓ + Korean meaning
        + kr.malpop.com · by ONVIA) → Save image / Share (Web Share API).
   Daily allowance (localStorage malpop_kr_commute_daily_v1): 600 seconds of listening a day,
   unlimited with MalPop Pro. Nothing is sent anywhere.
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var CACHE_NAME = 'malpop-kr-offline-v1';
  var LS_META = 'malpop_kr_offline_meta_v1';
  var LS_DAILY = 'malpop_kr_commute_daily_v1';
  var LS_THEME = 'malpop_kr_commute_theme_v1';
  var LS_LANG = 'malpop_kr_commute_lang_v1';
  var LS_BM = 'malpop_saved_v1';
  var SESSION_SEC = 600;
  var GAP_MS = 2600;   /* follow-along pause after 1.0x */
  var NEXT_MS = 900;   /* breath before the next line */
  var MAX_LINES = 20;
  var CM_FONT = "'Noto Sans KR','Noto Sans CJK KR','Noto Sans CJK JP','Noto Sans Thai','Pretendard','Apple SD Gothic Neo','Malgun Gothic','FreeSans','FreeSerif',sans-serif";
  var SHARE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="M8 7.5 12 3.5l4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';

  /* ───────── 10 learner languages (real kr.malpop.com tabs) ───────── */
  var ORDER = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'];
  var META = {
    en: { flag: '🇺🇸', name: '영어', tts: 'en-US' },
    zh: { flag: '🇨🇳', name: '중국어', tts: 'zh-CN' },
    ja: { flag: '🇯🇵', name: '일본어', tts: 'ja-JP' },
    es: { flag: '🇪🇸', name: '스페인어', tts: 'es-ES' },
    vi: { flag: '🇻🇳', name: '베트남어', tts: 'vi-VN' },
    th: { flag: '🇹🇭', name: '태국어', tts: 'th-TH' },
    fr: { flag: '🇫🇷', name: '프랑스어', tts: 'fr-FR' },
    de: { flag: '🇩🇪', name: '독일어', tts: 'de-DE' },
    id: { flag: '🇮🇩', name: '인도네시아어', tts: 'id-ID' },
    pt: { flag: '🇵🇹', name: '포르투갈어', tts: 'pt-BR' }
  };
  /* en·zh·ja situation tags differ from the 7 expanded languages (see smalltalk.js PACK_SITUATIONS) */
  var CJK = { en: 1, zh: 1, ja: 1 };

  /* ───────── Theme definitions (20 lines each · every clip already exists as local / B2 MP3) ───────── */
  var THEMES = [
    { id: 'airport', icon: '✈️',
      picks: { cjk: [['여행·공항', 10], ['숙박', 5], ['병원·긴급', 5]],
               lat: [['여행', 10], ['숙박', 5], ['긴급 상황', 3], ['길 찾기', 2]] } },
    { id: 'cafe', icon: '☕',
      picks: { cjk: [['카페·식당', 12], ['쇼핑', 8]],
               lat: [['카페', 10], ['음식', 10]] } },
    { id: 'daily', icon: '🏠',
      picks: { cjk: [['일상·인사', 8], ['전화', 4], ['관광·촬영', 4], ['스몰톡', 4]],
               lat: [['인사', 8], ['전화', 4], ['관광·촬영', 4], ['감정 표현', 4]] } },
    { id: 'fav', icon: '🔖' }
  ];
  var THEME_KO = { airport: '공항·여행', cafe: '카페·식당', daily: '일상·생활', fav: '저장한 표현' };
  var THEME_SUB = { airport: '공항·숙박·병원·긴급', cafe: '주문·결제·쇼핑·음식', daily: '인사·전화·관광·일상', fav: '저장 탭에 모아 둔 표현' };

  /* ───────── UI copy (Korean — kr.malpop.com) — no "무료/free" wording ───────── */
  var UI = {
    entryTitle: '🚇 Commute 10',
    entrySub: '10분 연속 오디오 · 오프라인 · 스토리 카드',
    sheetTitle: '🚇 Commute 10',
    sheetSub: '20문장을 10분 동안 반복 — 원어민 1.0x로 듣고, 따라 말하기 텀에 소리 내어 말하고, 0.8x로 한 번 더.',
    langHead: '언어 선택',
    play: '▶ 10분 듣기',
    linesWord: '문장',
    save: '⬇ 오프라인 저장',
    saving: '저장 중 {n} / {m}',
    saveDone: '저장됨 · {n}개 · {size}',
    remove: '삭제',
    removeDone: '오프라인 팩을 삭제했어요',
    saveFail: '일부 음성을 저장하지 못했어요. 연결을 확인해 주세요.',
    offUnsupported: '이 브라우저에서는 오프라인 저장을 쓸 수 없어요.',
    offNote: '음성은 이 기기에만 저장되어 신호가 없어도 재생돼요. 어디에도 업로드하지 않아요.',
    favEmpty: '이 언어로 저장한 표현이 아직 없어요. 카드의 ☆를 누른 뒤 다시 오세요.',
    share: '공유',
    shareAria: '이 문장을 스토리 카드로 공유',
    shareTitle: '스토리 카드',
    shareSub: '1080 × 1920 — 이미지를 저장해 스토리에 올려보세요.',
    saveImg: '이미지 저장',
    shareImg: '공유',
    imgSaved: '이미지를 저장했어요',
    shared: '공유했어요',
    shareErr: '이미지를 만들지 못했어요.',
    shareFallback: '이미지를 저장했어요 — 갤러리에서 공유해 보세요.',
    pause: '일시정지',
    resume: '재생',
    next: '다음',
    prev: '이전',
    phaseListen: '듣기 · 1.0x',
    phaseGap: '따라 말하기 · 내 차례',
    phaseSlow: '천천히 · 0.8x',
    phasePaused: '일시정지',
    done: '10분 완주',
    doneToast: '🚇 Commute 10 · 10분 완주',
    limitShort: '오늘 10분 완료',
    limitToast: '오늘의 10분을 다 들었어요. MalPop Pro로 무제한으로 이어가세요.',
    gatePro: 'Commute 10은 MalPop Pro에서 무제한이에요. 오늘의 10분은 완료되었어요.',
    noPlay: '이 테마에서 재생할 문장이 없어요.',
    noSignal: '연결이 없고 이 테마는 오프라인 저장되어 있지 않아요.',
    offlineOn: '오프라인',
    sheetAria: '닫기'
  };

  /* ───────── small helpers ───────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(s, o) { return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? o[k] : m; }); }
  function setText(id, v) { var el = $(id); if (el) el.textContent = v == null ? '' : v; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function fmtSize(b) {
    b = Number(b) || 0;
    if (b >= 1048576) return (b / 1048576).toFixed(1) + ' MB';
    if (b >= 1024) return Math.round(b / 1024) + ' KB';
    return b + ' B';
  }
  function absUrl(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }
  function isPro() { return window.APP_IS_PRO === true; }
  function toast(msg) {
    try { if (window.__malpop && typeof window.__malpop.toast === 'function') { window.__malpop.toast(msg); return; } } catch (e) {}
    try { if (typeof window.toast === 'function') { window.toast(msg); return; } } catch (e) {}
  }
  function langMeta(id) {
    var m = META[id] || META.en;
    var D = (window.MALPOP_DATA || {})[id];
    if (D) m = { flag: D.flag || m.flag, name: D.name || m.name, tts: D.tts || m.tts };
    return { id: id, flag: m.flag, name: m.name, tts: m.tts };
  }
  function baseOf(tts) { return String(tts || '').toLowerCase().split(/[-_]/)[0]; }
  function tx(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function cleanQuote(s) { return String(s == null ? '' : s).replace(/^[“”"]+|[“”"]+$/g, '').trim(); }
  function stripSpeak(s) { return String(s == null ? '' : s).replace(/^🔊\s*/, '').trim(); }
  function cleanEmoji(s) { return String(s == null ? '' : s).replace(/^[^0-9A-Za-z\uac00-\ud7a3]+/, '').trim(); }

  /* ───────── pronunciation (Korean reading; zh 4-tone arrows →↗∨↘ · vi 6-tone arrows ↘↗∨∿↓) ───────── */
  function phonFor(id, line) {
    if (!line) return '';
    try {
      var P = window.MalPopPhonetic;
      if (id === 'zh') {
        if (P && typeof P.toNative === 'function') {
          var hang = P.toNative('zh', line.text, 'ko', line.pinyin || '');
          if (hang) return hang;
        }
        return line.pinyin || '';
      }
      if (id === 'vi') {
        if (P && typeof P.toneify === 'function') {
          var t = P.toneify('vi', line.text, line.phonetic_ko || '');
          if (t) return t;
        }
        return line.phonetic_ko || '';
      }
      if (id === 'ja') return line.romaji || line.reading || '';
      return line.phonetic_ko || '';
    } catch (e) {
      return line.phonetic_ko || line.pinyin || '';
    }
  }

  /* ───────── MP3 url via the site's own audio bridge (local MP3 → B2 stream · 31,867 keys) ───────── */
  function clipUrl(tts, text) {
    try {
      if (window.MalPopTTS && typeof window.MalPopTTS.audioUrl === 'function') return window.MalPopTTS.audioUrl(tts, text) || '';
    } catch (e) {}
    return '';
  }

  /* ───────── daily allowance (600 s a day · unlimited with Pro) ───────── */
  function readSec() {
    try {
      var o = JSON.parse(localStorage.getItem(LS_DAILY) || 'null');
      if (o && o.date === todayStr()) return Math.max(0, Number(o.sec) || 0);
    } catch (e) {}
    return 0;
  }
  function writeSec(sec) {
    try { localStorage.setItem(LS_DAILY, JSON.stringify({ date: todayStr(), sec: Math.max(0, Math.round(sec)) })); } catch (e) {}
  }
  function dailyLeft() { return isPro() ? SESSION_SEC : Math.max(0, SESSION_SEC - readSec()); }

  /* ───────── offline pack store (Cache API · audio files only) ───────── */
  function cacheSupported() {
    try { return typeof caches !== 'undefined' && !!caches && typeof caches.open === 'function' && window.isSecureContext !== false; } catch (e) { return false; }
  }
  function readMeta() { try { return JSON.parse(localStorage.getItem(LS_META) || '{}') || {}; } catch (e) { return {}; } }
  function writeMeta(m) { try { localStorage.setItem(LS_META, JSON.stringify(m)); } catch (e) {} }

  /* ───────── theme builders ───────── */
  function keyOf(langId, tid) { return langId + ':' + tid; }
  function getTheme(tid) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === tid) return THEMES[i]; return THEMES[0]; }
  function themeTitle(tid) { return THEME_KO[tid] || tid; }

  function recFromLine(id, line, idx) {
    var m = langMeta(id);
    return {
      say: String(line.text || ''), ko: cleanQuote(line.ko), phon: phonFor(id, line),
      url: absUrl(clipUrl(m.tts, line.text)), lang: id, tts: m.tts, tag: line.tag || '', idx: idx
    };
  }
  function readSaved() {
    try { var a = JSON.parse(localStorage.getItem(LS_BM) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function buildFav(id) {
    var D = (window.MALPOP_DATA || {})[id];
    var out = [], seen = {};
    readSaved().forEach(function (it) {
      if (!it || !it.text) return;
      if (it.lang && it.lang !== id) return;
      var m = langMeta(id);
      var tts = it.tts || m.tts;
      var url = clipUrl(tts, it.text);
      if (!url || seen[url]) return;
      seen[url] = 1;
      var phon = '';
      if (it.type === 'line' && D && D.lines && D.lines[it.i] && D.lines[it.i].text === it.text) phon = phonFor(id, D.lines[it.i]);
      if (!phon) phon = stripSpeak(it.sub);
      var tag = it.type === 'pattern' ? '패턴' : (it.type === 'vocab' ? '단어' : '저장');
      out.push({ say: it.text, ko: cleanQuote(it.ko), phon: phon, url: absUrl(url), lang: id, tts: tts, tag: tag, idx: -1 });
    });
    return out.slice(0, MAX_LINES);
  }
  function buildTheme(key) {
    var p = String(key).split(':'), id = p[0], tid = p[1];
    if (!META[id]) return [];
    if (tid === 'fav') return buildFav(id);
    var D = (window.MALPOP_DATA || {})[id];
    if (!D || !D.lines) return [];
    var th = null;
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === tid) th = THEMES[i];
    if (!th || !th.picks) return [];
    var picks = CJK[id] ? th.picks.cjk : th.picks.lat;
    var m = langMeta(id);
    var out = [], used = {}, seenText = {};
    picks.forEach(function (pk) {
      var tag = pk[0], need = pk[1], got = 0;
      for (var j = 0; j < D.lines.length && got < need && out.length < MAX_LINES; j++) {
        var l = D.lines[j];
        if (!l || l.tag !== tag || used[j] || seenText[l.text]) continue;
        var url = clipUrl(m.tts, l.text);
        if (!url) continue;
        used[j] = 1; seenText[l.text] = 1;
        out.push(recFromLine(id, l, j));
        got++;
      }
    });
    return out;
  }

  var themesCache = {}, loadingTheme = {}, themeWaiters = {};
  function ensureTheme(key, cb) {
    if (themesCache[key]) { cb(themesCache[key]); return; }
    if (loadingTheme[key]) { (themeWaiters[key] = themeWaiters[key] || []).push(cb); return; }
    loadingTheme[key] = true; themeWaiters[key] = [cb];
    var items = [];
    try { items = buildTheme(key); } catch (e) { console.warn('[commute]', e); items = []; }
    themesCache[key] = items;
    loadingTheme[key] = false;
    var ws = themeWaiters[key] || []; themeWaiters[key] = [];
    ws.forEach(function (fn) { try { fn(items); } catch (e) { console.warn('[commute]', e); } });
  }

  /* ───────── language follows the tab you picked (상황·패턴·단어장·여행 한 줄) ───────── */
  function savedLang() {
    try { var l = localStorage.getItem(LS_LANG) || ''; if (META[l]) return l; } catch (e) {}
    return 'en';
  }
  function detectLangFromView() {
    try {
      var map = [['viewPack', '#ctabs .ctab.on'], ['viewPatterns', '#patLangTabs .ctab.on'], ['viewVocab', '#vocabLangTabs .ctab.on'], ['viewTravelLines', '#tlLangTabs .ctab.on']];
      for (var i = 0; i < map.length; i++) {
        var v = $(map[i][0]);
        if (v && !v.hidden) {
          var b = document.querySelector(map[i][1]);
          var id = b && b.dataset ? b.dataset.lang : '';
          if (id && META[id]) return id;
        }
      }
    } catch (e) {}
    return '';
  }
  var cmLang = savedLang();
  function setLang(id, quiet) {
    if (!META[id]) id = 'en';
    cmLang = id;
    try { localStorage.setItem(LS_LANG, id); } catch (e) {}
    if (quiet) return;
    renderLangs();
    renderThemes();
    THEMES.forEach(function (th) { ensureTheme(keyOf(cmLang, th.id), function () { var s = $('cmSheet'); if (s && !s.hidden) renderThemes(); }); });
  }

  /* ───────── player state ───────── */
  var cm = {
    open: false, lang: 'en', themeId: '', items: [], idx: 0, phase: 0,
    playing: false, elapsed: 0, dur: SESSION_SEC, done: false, limited: false,
    tick: null, gapT: null, token: 0, audio: null, blobUrl: null,
    srcOffline: false, failStreak: 0, suppressed: false
  };
  var progress = {};     /* key → { done, total } while saving */
  var busy = {};         /* key → true while saving */

  /* ───────── Media Session API (lock screen · background controls) ───────── */
  function mediaAvailable() { try { return 'mediaSession' in navigator; } catch (e) { return false; } }
  function setMediaState() {
    if (!mediaAvailable()) return;
    try { navigator.mediaSession.playbackState = cm.playing ? 'playing' : (cm.open ? 'paused' : 'none'); } catch (e) {}
  }
  function updateMedia(item) {
    if (!mediaAvailable()) return;
    try {
      if (!item) { navigator.mediaSession.metadata = null; return; }
      var L = langMeta(item.lang || cm.lang);
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: item.say,
        artist: 'MalPop · ' + themeTitle(cm.themeId) + ' · ' + L.name,
        album: 'Commute 10',
        artwork: (navigator.onLine === false) ? [] : [{ src: absUrl('icon-192.png'), sizes: '192x192', type: 'image/png' }]
      });
    } catch (e) {}
  }
  function updateMediaPos() {
    if (!mediaAvailable()) return;
    try {
      if (navigator.mediaSession.setPositionState && cm.dur > 0) {
        navigator.mediaSession.setPositionState({ duration: cm.dur, playbackRate: 1, position: Math.min(cm.dur, Math.max(0, cm.elapsed)) });
      }
    } catch (e) {}
  }
  function bindMediaHandlers() {
    if (!mediaAvailable()) return;
    try {
      navigator.mediaSession.setActionHandler('play', function () { if (cm.open) cmPlay(); });
      navigator.mediaSession.setActionHandler('pause', function () { cmPause(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { cmStep(-1); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { cmStep(1); });
      navigator.mediaSession.setActionHandler('stop', function () { cmCloseBar(); });
    } catch (e) {}
  }

  /* ───────── stopping other audio / pausing when other audio starts ───────── */
  function stopOtherMedia() {
    cm.suppressed = true;
    try { if (window.MalPopTTS && typeof window.MalPopTTS.stop === 'function') window.MalPopTTS.stop(); } catch (e) {}
    try {
      var list = document.querySelectorAll('audio, video');
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el === cm.audio) continue;
        try { if (!el.paused) el.pause(); } catch (e) {}
      }
    } catch (e) {}
    cm.suppressed = false;
  }
  function onOtherAudio() {
    if (cm.suppressed) return;
    if (cm.playing) cmPause();
  }
  function hookOtherAudio() {
    /* any MalPopTTS.speak() from a card 🔊, quiz, handsfree loop … pauses Commute 10 first */
    try {
      if (window.MalPopTTS && typeof window.MalPopTTS.speak === 'function' && !window.MalPopTTS.__cmWrapped) {
        var prev = window.MalPopTTS.speak;
        window.MalPopTTS.speak = function () {
          if (!cm.suppressed) { try { onOtherAudio(); } catch (e) {} }
          return prev.apply(this, arguments);
        };
        window.MalPopTTS.__cmWrapped = true;
      }
    } catch (e) {}
    /* direct <audio> players (#whyAudio, #vbAudio, travel lines, songs …) */
    try {
      document.addEventListener('play', function (ev) {
        if (cm.suppressed) return;
        var t = ev.target;
        if (!t || t === cm.audio) return;
        if (t.tagName === 'AUDIO' || t.tagName === 'VIDEO') onOtherAudio();
      }, true);
    } catch (e) {}
  }

  /* ───────── offline cache read for playback ───────── */
  function resolveSrc(item, cb) {
    var url = item && item.url;
    if (!url) { cb(null, false); return; }
    if (!cacheSupported()) { cb(url, false); return; }
    var p;
    try { p = caches.open(CACHE_NAME).then(function (c) { return c.match(url); }); }
    catch (e) { cb(url, false); return; }
    p.then(function (res) {
      if (!res) { cb(url, false); return; }
      return res.blob().then(function (b) { cb(URL.createObjectURL(b), true); });
    }).catch(function () { cb(url, false); });
  }
  function revokeBlob() {
    if (cm.blobUrl) { try { URL.revokeObjectURL(cm.blobUrl); } catch (e) {} cm.blobUrl = null; }
  }
  function revokeUrl(u) { try { URL.revokeObjectURL(u); } catch (e) {} }

  /* ───────── player ───────── */
  function clearGap() { if (cm.gapT) { clearTimeout(cm.gapT); cm.gapT = null; } }
  function stopTick() { if (cm.tick) { clearInterval(cm.tick); cm.tick = null; } }
  function startTick() { stopTick(); cm.tick = setInterval(onTick, 1000); }
  function advanceIdx(d) {
    var n = cm.items.length; if (!n) return;
    cm.idx = (cm.idx + d + n) % n;
    updateMedia(cm.items[cm.idx]);
  }
  function onTick() {
    if (!cm.playing) return;
    cm.elapsed++;
    writeSec(readSec() + 1);
    if (cm.elapsed >= cm.dur) { renderBar(); cmFinish(); return; }
    renderBar();
    updateMediaPos();
  }
  function cmPlay() {
    if (!cm.open || cm.playing || !cm.items.length) return;
    var left = dailyLeft();
    if (left <= 0) { cmGate(); return; }
    if (cm.done) { cm.done = false; cm.elapsed = 0; cm.phase = 0; }
    if (cm.limited) { cm.limited = false; cm.elapsed = 0; cm.phase = 0; }
    if (cm.dur <= 0 || cm.elapsed >= cm.dur) { cm.elapsed = 0; cm.phase = 0; }
    if (cm.elapsed === 0) cm.dur = isPro() ? SESSION_SEC : Math.min(SESSION_SEC, left);
    cm.playing = true;
    stopOtherMedia();
    updateMedia(cm.items[cm.idx]);
    setMediaState();
    startTick();
    renderBar();
    runPhase();
  }
  function cmPause() {
    if (!cm.playing) return;
    cm.playing = false;
    cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    setMediaState();
    renderBar();
  }
  function cmToggle() { if (cm.playing) cmPause(); else cmPlay(); }

  function onClipError() {
    cm.failStreak = (cm.failStreak || 0) + 1;
    if (cm.failStreak >= 3) { cmPause(); toast(UI.noSignal); return; }
    cm.phase = 0;
    advanceIdx(1);
    cm.token++;
    var my = cm.token;
    clearGap();
    cm.gapT = setTimeout(function () {
      cm.gapT = null;
      if (my !== cm.token || !cm.playing) return;
      runPhase();
    }, 250);
  }

  function runPhase() {
    if (!cm.playing) return;
    if (cm.elapsed >= cm.dur) { cmFinish(); return; }
    var my = ++cm.token;
    var item = cm.items[cm.idx];
    if (!item) { cmCloseBar(); return; }
    if (cm.phase === 1 || cm.phase === 3) {
      renderBar();
      cm.gapT = setTimeout(function () {
        cm.gapT = null;
        if (my !== cm.token || !cm.playing) return;
        if (cm.phase === 3) { cm.phase = 0; advanceIdx(1); }
        else cm.phase = 2;
        runPhase();
      }, cm.phase === 1 ? GAP_MS : NEXT_MS);
      return;
    }
    var rate = cm.phase === 2 ? 0.8 : 1;
    renderBar();
    resolveSrc(item, function (src, cached) {
      if (my !== cm.token || !cm.playing) { if (cached && src) revokeUrl(src); return; }
      if (!src) { onClipError(); return; }
      cm.srcOffline = !!cached;
      var a = new Audio();
      a.preload = 'auto';
      try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
      a.src = src;
      try { a.defaultPlaybackRate = rate; a.playbackRate = rate; } catch (e) {}
      cm.audio = a;
      if (cached) cm.blobUrl = src;
      var fin = false, guard = null;
      function end(ok) {
        if (fin) return; fin = true;
        if (guard) { clearTimeout(guard); guard = null; }
        if (cm.audio === a) cm.audio = null;
        if (cm.blobUrl === src) revokeBlob();
        if (my !== cm.token || !cm.playing) return;
        if (!ok) { onClipError(); return; }
        cm.failStreak = 0;
        cm.phase = cm.phase === 0 ? 1 : 3;
        runPhase();
      }
      a.addEventListener('ended', function () { end(true); });
      a.addEventListener('error', function () { end(false); });
      a.addEventListener('loadedmetadata', function () { try { a.playbackRate = rate; } catch (e) {} });
      guard = setTimeout(function () { end(false); }, 9000);
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { end(false); });
      renderBar();
    });
  }

  function cmStep(d) {
    if (!cm.open || !cm.items.length) return;
    var was = cm.playing;
    if (cm.playing) cmPause();
    cm.phase = 0; cm.failStreak = 0;
    advanceIdx(d);
    renderBar();
    if (was) cmPlay();
  }

  function cmFinish() {
    cm.playing = false;
    cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    cm.elapsed = cm.dur; cm.done = true; cm.phase = 0;
    setMediaState();
    renderBar();
    toast(UI.doneToast);
  }

  function cmGate() {
    cm.playing = false;
    cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    cm.limited = true;
    if (!cm.open) cm.open = true;
    setMediaState();
    renderBar();
    toast(UI.limitToast);
    try { if (window.__malpop && typeof window.__malpop.openPaywall === 'function') window.__malpop.openPaywall('commute'); } catch (e) {}
  }

  function cmStartTheme(tid) {
    var key = keyOf(cmLang, tid);
    var langId = cmLang;
    ensureTheme(key, function (items) {
      if (!items || !items.length) { toast(UI.noPlay); return; }
      cm.playing = false; cm.token++;
      clearGap(); stopTick();
      if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
      revokeBlob();
      cm.lang = langId; cm.themeId = tid; cm.items = items; cm.idx = 0; cm.phase = 0; cm.elapsed = 0;
      cm.done = false; cm.limited = false; cm.failStreak = 0; cm.srcOffline = false;
      cm.dur = isPro() ? SESSION_SEC : Math.min(SESSION_SEC, dailyLeft());
      cm.open = true;
      try { localStorage.setItem(LS_THEME, key); } catch (e) {}
      closeSheet();
      updateMedia(cm.items[0]);
      if (dailyLeft() <= 0 && !isPro()) { cmGate(); return; }
      renderBar();
      cmPlay();
    });
  }

  function cmCloseBar() {
    cm.playing = false; cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    cm.open = false; cm.done = false; cm.limited = false; cm.elapsed = 0; cm.phase = 0;
    try { if (mediaAvailable()) navigator.mediaSession.metadata = null; } catch (e) {}
    setMediaState();
    renderBar();
  }

  /* ───────── mini player render ───────── */
  function renderBar() {
    var bar = $('cmBar'); if (!bar) return;
    bar.hidden = !cm.open;
    document.body.classList.toggle('cm-open', !!cm.open);
    if (!cm.open) return;
    var th = getTheme(cm.themeId);
    var L = langMeta(cm.lang);
    var item = cm.items[cm.idx] || null;
    setText('cmBarKicker', '🚇 ' + themeTitle(cm.themeId) + ' · ' + L.flag + ' ' + L.name);
    bar.setAttribute('aria-label', 'Commute 10 · ' + themeTitle(cm.themeId) + ' · ' + L.name);
    setText('cmCount', cm.items.length ? (cm.idx + 1) + ' / ' + cm.items.length : '0 / 0');
    var say = $('cmSay');
    if (say) { say.textContent = item ? item.say : ''; if (item) say.setAttribute('lang', item.tts || ''); }
    var mean = $('cmMean');
    if (mean) mean.textContent = item ? ((item.phon ? item.phon + ' · ' : '') + (item.ko || '')) : '';
    var off = $('cmOffBadge'); if (off) { off.hidden = !cm.srcOffline; off.textContent = UI.offlineOn; }
    var pr = $('cmProg'); if (pr) pr.style.width = (cm.dur ? Math.min(100, cm.elapsed / cm.dur * 100) : 0).toFixed(2) + '%';
    var ph = $('cmPhase');
    if (ph) {
      var txt;
      if (cm.done) txt = '✓ ' + UI.done;
      else if (cm.limited) txt = '🔒 ' + UI.limitShort;
      else if (!cm.playing) txt = UI.phasePaused;
      else if (cm.phase === 1) txt = UI.phaseGap;
      else if (cm.phase === 2) txt = UI.phaseSlow;
      else txt = UI.phaseListen;
      ph.textContent = txt;
      ph.classList.toggle('is-live', cm.playing && !cm.done);
    }
    setText('cmTime', fmtTime(Math.max(0, cm.dur - cm.elapsed)));
    var pb = $('cmPlay');
    if (pb) {
      pb.textContent = (cm.playing ? '⏸ ' : '▶ ') + (cm.playing ? UI.pause : UI.resume);
      pb.setAttribute('aria-label', cm.playing ? UI.pause : UI.resume);
    }
    setText('cmPrevTxt', UI.prev); setText('cmNextTxt', UI.next);
    var sc = $('cmShareCur'); if (sc) sc.setAttribute('aria-label', UI.shareAria);
    setText('cmShareCurTxt', UI.share);
    var cl = $('cmClose'); if (cl) cl.setAttribute('aria-label', UI.sheetAria);
  }

  /* ───────── sheet: language chips + themes + offline pack ───────── */
  function openSheet() {
    var sh = $('cmSheet'); if (!sh) return;
    var dv = detectLangFromView();
    if (dv && dv !== cmLang) { cmLang = dv; try { localStorage.setItem(LS_LANG, dv); } catch (e) {} }
    sh.hidden = false;
    renderLangs();
    renderThemes();
    THEMES.forEach(function (th) { ensureTheme(keyOf(cmLang, th.id), function () { var s = $('cmSheet'); if (s && !s.hidden) renderThemes(); }); });
    try { var first = sh.querySelector('.cm-lang.on') || sh.querySelector('.sheet-close'); if (first) first.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeSheet() {
    var sh = $('cmSheet'); if (!sh) return;
    sh.hidden = true;
  }

  function renderLangs() {
    var host = $('cmLangs'); if (!host) return;
    var html = '';
    ORDER.forEach(function (id) {
      var m = langMeta(id);
      html += '<button type="button" class="cm-lang' + (id === cmLang ? ' on' : '') + '" data-cm-lang="' + id + '" role="tab" aria-selected="' + (id === cmLang ? 'true' : 'false') + '">' + m.flag + ' ' + esc(m.name) + '</button>';
    });
    host.innerHTML = html;
  }

  function renderThemes() {
    var host = $('cmThemes'); if (!host) return;
    var meta = readMeta();
    var html = '';
    THEMES.forEach(function (th) {
      var key = keyOf(cmLang, th.id);
      var items = themesCache[key];
      var n = items ? items.length : null;
      var m = meta[key];
      var pg = progress[key];
      html += '<section class="cm-theme" data-cm-theme="' + th.id + '">' +
        '<div class="cm-theme-head">' +
          '<span class="cm-theme-ico" aria-hidden="true">' + th.icon + '</span>' +
          '<div class="cm-theme-txt"><b>' + esc(THEME_KO[th.id]) + '</b><small>' + esc(THEME_SUB[th.id]) + '</small></div>' +
          '<span class="cm-theme-n">' + (n == null ? '…' : (n + ' ' + esc(UI.linesWord))) + '</span>' +
        '</div>';
      if (th.id === 'fav' && items && !items.length) {
        html += '<p class="cm-fav-empty">' + esc(UI.favEmpty) + '</p>';
      } else {
        html += '<div class="cm-theme-acts">' +
          '<button class="cm-btn cm-btn-play" type="button" data-cm-play="' + th.id + '"' + (items && !items.length ? ' disabled' : '') + '>' + esc(UI.play) + '</button>' +
          (cacheSupported() ? '<button class="cm-btn cm-btn-save" type="button" data-cm-save="' + th.id + '"' + ((m || pg || busy[key]) ? ' disabled' : '') + '>' + esc(UI.save) + '</button>' : '') +
        '</div>';
        if (pg) {
          var pct = Math.round(pg.done / Math.max(1, pg.total) * 100);
          html += '<div class="cm-save" data-cm-savebox="' + th.id + '"><div class="cm-save-bar"><i style="width:' + pct + '%"></i></div>' +
            '<div class="cm-save-row"><span class="cm-save-txt">' + esc(fmt(UI.saving, { n: pg.done, m: pg.total })) + '</span></div></div>';
        } else if (m) {
          html += '<div class="cm-save" data-cm-savebox="' + th.id + '"><div class="cm-save-row"><span class="cm-save-txt is-ok">' + esc(fmt(UI.saveDone, { n: m.count, size: fmtSize(m.bytes) })) + '</span>' +
            '<button class="cm-save-del" type="button" data-cm-remove="' + th.id + '">' + esc(UI.remove) + '</button></div></div>';
        }
      }
      html += '</section>';
    });
    html += cacheSupported() ? '' : '<p class="cm-offline-note">' + esc(UI.offUnsupported) + '</p>';
    host.innerHTML = html;
  }

  function updateSaveBox(tid) {
    var host = $('cmThemes'); if (!host) return;
    var key = keyOf(cmLang, tid);
    var box = host.querySelector('[data-cm-savebox="' + tid + '"]');
    var pg = progress[key], m = readMeta()[key];
    if (!box) { renderThemes(); return; }
    if (pg) {
      var pct = Math.round(pg.done / Math.max(1, pg.total) * 100);
      box.innerHTML = '<div class="cm-save-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="cm-save-row"><span class="cm-save-txt">' + esc(fmt(UI.saving, { n: pg.done, m: pg.total })) + '</span></div>';
    } else if (m) {
      box.innerHTML = '<div class="cm-save-row"><span class="cm-save-txt is-ok">' + esc(fmt(UI.saveDone, { n: m.count, size: fmtSize(m.bytes) })) + '</span>' +
        '<button class="cm-save-del" type="button" data-cm-remove="' + tid + '">' + esc(UI.remove) + '</button></div>';
    }
  }

  function cmSaveTheme(tid) {
    var key = keyOf(cmLang, tid);
    var langId = cmLang;
    if (busy[key]) return;
    if (!cacheSupported()) { toast(UI.offUnsupported); return; }
    ensureTheme(key, function (items) {
      if (!items || !items.length) { toast(UI.noPlay); return; }
      var urls = [], seen = {};
      items.forEach(function (it) { if (it.url && !seen[it.url]) { seen[it.url] = 1; urls.push(it.url); } });
      busy[key] = true;
      progress[key] = { done: 0, total: urls.length };
      if (langId === cmLang) renderThemes();
      var saved = [], bytes = 0, fails = 0;
      caches.open(CACHE_NAME).then(function (cache) {
        return (function step(i) {
          if (i >= urls.length) return Promise.resolve();
          var u = urls[i];
          return cache.match(u).then(function (hit) {
            if (hit) {
              return hit.blob().then(function (b) { bytes += b.size; saved.push(u); });
            }
            return fetch(u, { mode: 'cors', credentials: 'omit' }).then(function (res) {
              if (!res || !res.ok) throw new Error('http');
              return res.clone().blob().then(function (b) {
                return cache.put(u, res).then(function () { bytes += b.size; saved.push(u); });
              });
            });
          }).catch(function () { fails++; }).then(function () {
            progress[key].done = i + 1;
            if (cmLang === langId) updateSaveBox(tid);
            return step(i + 1);
          });
        })(0);
      }).then(function () {
        delete progress[key]; delete busy[key];
        if (saved.length) {
          var meta = readMeta();
          meta[key] = { savedAt: Date.now(), count: saved.length, bytes: bytes, urls: saved, lang: langId, theme: tid };
          writeMeta(meta);
          if (fails === 0) toast(fmt(UI.saveDone, { n: saved.length, size: fmtSize(bytes) }));
          else toast(UI.saveFail);
        } else {
          toast(UI.saveFail);
        }
        if (cmLang === langId) renderThemes();
      }).catch(function () {
        delete progress[key]; delete busy[key];
        toast(UI.saveFail);
        if (cmLang === langId) renderThemes();
      });
    });
  }

  function cmRemoveTheme(tid) {
    var key = keyOf(cmLang, tid);
    var meta = readMeta();
    var m = meta[key];
    if (!m) { renderThemes(); return; }
    var urls = m.urls || [];
    var keep = {};
    Object.keys(meta).forEach(function (k) {
      if (k === key) return;
      (meta[k].urls || []).forEach(function (u) { keep[u] = 1; });
    });
    var done = function () { delete meta[key]; writeMeta(meta); renderThemes(); toast(UI.removeDone); };
    if (!cacheSupported()) { done(); return; }
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(urls.filter(function (u) { return !keep[u]; }).map(function (u) { return cache.delete(u).catch(function () {}); }));
    }).then(done).catch(done);
  }

  /* ───────── story card (canvas 1080 × 1920 · 9:16) ───────── */
  var shareFull = null, shareBlob = null, shareInfo = null, shareImg = null, shareImgTried = false, shareGen = 0;

  function loadShareLogo() {
    if (shareImg || shareImgTried) return;
    shareImgTried = true;
    var im = new Image();
    im.onload = function () { shareImg = im; if (shareInfo) { drawShare(shareInfo); } };
    im.onerror = function () { shareImg = null; shareImgTried = false; };
    im.src = 'assets/malpop-3d-handglobe-kr-256.webp';
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function wrapLines(c, text, maxW) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    if (!s) return [];
    /* CJK / Thai have no spaces between words — break per character when a "word" is too wide */
    var words = s.split(' ');
    var lines = [], cur = '';
    for (var w = 0; w < words.length; w++) {
      var word = words[w];
      var trial = cur ? cur + ' ' + word : word;
      if (c.measureText(trial).width <= maxW) { cur = trial; continue; }
      if (cur) { lines.push(cur); cur = ''; }
      if (c.measureText(word).width <= maxW) { cur = word; continue; }
      var part = '';
      var chars = Array.from(word);
      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        var tr = part + ch;
        if (c.measureText(tr).width <= maxW || !part) part = tr;
        else { lines.push(part); part = ch; }
      }
      cur = part;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function fitBlock(c, text, maxW, maxLines, weight, sizes, maxH) {
    for (var i = 0; i < sizes.length; i++) {
      var sz = sizes[i];
      c.font = weight + ' ' + sz + 'px ' + CM_FONT;
      var lines = wrapLines(c, text, maxW);
      var lh = Math.round(sz * 1.24);
      if (lines.length <= maxLines && lines.length * lh <= maxH) return { size: sz, lh: lh, lines: lines };
    }
    var last = sizes[sizes.length - 1];
    c.font = weight + ' ' + last + 'px ' + CM_FONT;
    var ls = wrapLines(c, text, maxW).slice(0, maxLines);
    return { size: last, lh: Math.round(last * 1.24), lines: ls };
  }

  function drawShare(info) {
    if (!info || !info.text) return;
    var W = 1080, H = 1920;
    if (!shareFull) { shareFull = document.createElement('canvas'); shareFull.width = W; shareFull.height = H; }
    var c = shareFull.getContext('2d');
    var cx = W / 2;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';

    /* cream ground + soft coral glow */
    c.fillStyle = '#FAF7F2'; c.fillRect(0, 0, W, H);
    try {
      var g = c.createRadialGradient(W - 40, 40, 20, W - 40, 40, 620);
      g.addColorStop(0, 'rgba(201,65,43,0.10)'); g.addColorStop(1, 'rgba(201,65,43,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, 760);
    } catch (e) {}

    /* mascot seal */
    var my0 = 150, mr = 92;
    c.save();
    c.beginPath(); c.arc(cx, my0 + mr, mr, 0, Math.PI * 2); c.closePath();
    c.fillStyle = '#FFFFFF'; c.fill();
    c.strokeStyle = '#EADFCB'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(cx, my0 + mr, mr - 10, 0, Math.PI * 2); c.clip();
    if (shareImg) { try { c.drawImage(shareImg, cx - 96, my0 + mr - 96, 192, 192); } catch (e) {} }
    c.restore();

    /* brand wordmark: MalPop */
    var by = 452;
    c.font = '900 62px ' + CM_FONT;
    var segs = [{ t: 'Mal', col: '#15243F' }, { t: 'Pop', col: '#C9412B' }];
    var tw = 0, i;
    for (i = 0; i < segs.length; i++) tw += c.measureText(segs[i].t).width;
    var bx = cx - tw / 2;
    c.textAlign = 'left';
    for (i = 0; i < segs.length; i++) { c.fillStyle = segs[i].col; c.fillText(segs[i].t, bx, by); bx += c.measureText(segs[i].t).width; }
    c.textAlign = 'center';

    /* eyebrow */
    c.fillStyle = '#C9412B'; c.font = '800 26px ' + CM_FONT;
    c.fillText('C O M M U T E   1 0', cx, 510);

    /* white card */
    var cardX = 72, cardY = 558, cardW = 936, cardH = 944;
    roundRect(c, cardX, cardY, cardW, cardH, 54);
    c.fillStyle = '#FFFFFF'; c.fill();
    c.strokeStyle = '#EFE5D3'; c.lineWidth = 4; c.stroke();

    /* language · situation label */
    var lbl = (info.langName || '') + (info.tag ? ' · ' + info.tag : '');
    if (lbl) {
      c.fillStyle = '#C9412B'; c.font = '800 34px ' + CM_FONT;
      c.fillText(lbl, cx, cardY + 92);
    }

    var innerW = cardW - 136;
    var kb = fitBlock(c, info.text, innerW, 4, '900', [104, 96, 88, 80, 72, 64, 56, 48], 520);
    var pb = (info.phon && info.phon !== info.text) ? fitBlock(c, info.phon, innerW, 2, '700', [42, 38, 34, 30, 26], 160) : null;
    var mb = info.mean ? fitBlock(c, info.mean, innerW, 3, '600', [46, 42, 38, 34, 30], 300) : null;
    var totalH = 7 + 44 + kb.lines.length * kb.lh;
    if (pb) totalH += 36 + pb.lines.length * pb.lh;
    if (mb) totalH += (pb ? 34 : 44) + 3 + 46 + mb.lines.length * mb.lh;
    var areaTop = cardY + 142, areaBot = cardY + cardH - 68;
    var y = areaTop + Math.max(0, Math.round(((areaBot - areaTop) - totalH) / 2));
    /* coral rule */
    c.fillStyle = '#C9412B';
    roundRect(c, cx - 42, y, 84, 7, 3.5); c.fill();
    y += 7 + 44;

    /* target line (foreign language) */
    c.fillStyle = '#15243F'; c.font = '900 ' + kb.size + 'px ' + CM_FONT;
    for (i = 0; i < kb.lines.length; i++) c.fillText(kb.lines[i], cx, y + kb.size * 0.86 + i * kb.lh);
    y += kb.lines.length * kb.lh + 36;

    /* pronunciation (Korean reading · zh 4-tone arrows · vi 6-tone arrows) */
    if (pb) {
      c.fillStyle = '#4E5B73'; c.font = '700 ' + pb.size + 'px ' + CM_FONT;
      for (i = 0; i < pb.lines.length; i++) c.fillText(pb.lines[i], cx, y + pb.size * 0.84 + i * pb.lh);
      y += pb.lines.length * pb.lh + 34;
    }

    /* divider + Korean meaning */
    if (mb) {
      if (!pb) y += 6;
      c.fillStyle = '#E7DBC7'; c.fillRect(cx - 70, y, 140, 3);
      y += 3 + 46;
      c.fillStyle = '#15243F'; c.font = '600 ' + mb.size + 'px ' + CM_FONT;
      for (i = 0; i < mb.lines.length; i++) c.fillText(mb.lines[i], cx, y + mb.size * 0.84 + i * mb.lh);
    }

    /* navy footer band */
    c.fillStyle = '#15243F'; c.fillRect(0, 1622, W, H - 1622);
    c.fillStyle = '#C9412B'; roundRect(c, cx - 30, 1622 - 4, 60, 8, 4); c.fill();
    c.textAlign = 'center';
    c.fillStyle = '#FAF7F2'; c.font = '800 50px ' + CM_FONT;
    c.fillText('kr.malpop.com', cx, 1740);
    c.fillStyle = 'rgba(250,247,242,0.72)'; c.font = '600 30px ' + CM_FONT;
    c.fillText('by ONVIA · 말팝', cx, 1796);

    /* preview */
    var pv = $('cmShareCanvas');
    if (pv) {
      var pc = pv.getContext('2d');
      pc.clearRect(0, 0, pv.width, pv.height);
      pc.drawImage(shareFull, 0, 0, pv.width, pv.height);
    }
    shareBlob = null;
    var myGen = ++shareGen;
    try { shareFull.toBlob(function (b) { if (myGen === shareGen) shareBlob = b; }, 'image/png'); } catch (e) { shareBlob = null; }
  }

  function normInfo(info) {
    if (!info || !info.text) return null;
    return {
      text: String(info.text || ''), phon: String(info.phon || ''), mean: String(info.mean || ''),
      langName: String(info.langName || ''), tag: String(info.tag || ''), langId: String(info.langId || '')
    };
  }
  function openShare(info) {
    var n = normInfo(info);
    if (!n) return;
    shareInfo = n;
    var m = $('cmShareModal'); if (!m) return;
    setText('cmShareStatus', '');
    m.hidden = false;
    drawShare(shareInfo);
    loadShareLogo();
    try { var cl = $('cmShareClose'); if (cl) cl.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeShare() {
    var m = $('cmShareModal'); if (!m) return;
    m.hidden = true;
  }
  function shareFileName() { return 'malpop-' + (shareInfo && shareInfo.langId ? shareInfo.langId : 'kr') + '-story-' + todayStr() + '.png'; }
  function triggerDownload(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name || 'malpop-story.png'; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) {} }, 3000);
  }
  function cmShareSave() {
    if (!shareFull || !shareInfo) return;
    var go = function (blob) {
      if (!blob) { setText('cmShareStatus', UI.shareErr); return; }
      shareBlob = blob;
      triggerDownload(blob, shareFileName());
      setText('cmShareStatus', UI.imgSaved);
    };
    try { shareFull.toBlob(function (b) { go(b); }, 'image/png'); } catch (e) { setText('cmShareStatus', UI.shareErr); }
  }
  function cmShareSend() {
    if (!shareFull || !shareInfo) return;
    var send = function (blob) {
      if (!blob) { setText('cmShareStatus', UI.shareErr); return; }
      shareBlob = blob;
      var file = null;
      try { file = new File([blob], shareFileName(), { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        try {
          var p = navigator.share({ files: [file], title: 'MalPop', text: shareInfo.text + ' — kr.malpop.com' });
          if (p && p.then) p.then(function () { setText('cmShareStatus', UI.shared); }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            triggerDownload(blob, shareFileName()); setText('cmShareStatus', UI.shareFallback);
          });
          return;
        } catch (e) {}
      }
      triggerDownload(blob, shareFileName()); setText('cmShareStatus', UI.shareFallback);
    };
    try { shareFull.toBlob(function (b) { send(b); }, 'image/png'); } catch (e) { setText('cmShareStatus', UI.shareErr); }
  }

  /* ───────── extract { text, phon, mean, langName, tag } from a rendered card ───────── */
  function zhHangFrom(text, pinyin) {
    try {
      var P = window.MalPopPhonetic;
      if (P && typeof P.toNative === 'function' && pinyin) {
        var h = P.toNative('zh', text, 'ko', pinyin);
        if (h) return h;
      }
    } catch (e) {}
    return '';
  }
  function extractCard(card) {
    if (!card || !card.classList) return null;
    if (card.classList.contains('locked') || card.classList.contains('is-locked')) return null;
    var text = '', phon = '', mean = '', tts = '', tag = '';
    if (card.classList.contains('saved-card')) {
      var sm = card.querySelector('.saved-main'); if (!sm) return null;
      text = tx(sm); tts = sm.getAttribute('lang') || 'en-US';
      phon = stripSpeak(tx(card.querySelector('.saved-sub')));
      mean = cleanQuote(tx(card.querySelector('.lc-ko')));
      tag = '저장';
      var sid = baseOf(tts);
      if (sid === 'zh' && phon) { var sh = zhHangFrom(text, phon); if (sh) phon = sh; }
    } else if (card.classList.contains('pat-card')) {
      var pm = card.querySelector('.pat-main'); if (!pm) return null;
      text = tx(pm); tts = pm.getAttribute('lang') || 'en-US';
      phon = stripSpeak(tx(card.querySelector('.pat-phon')));
      mean = cleanQuote(tx(card.querySelector('.pat-ko')));
      tag = cleanEmoji(tx(card.querySelector('.lc-mood')));
    } else if (card.classList.contains('voc-card')) {
      var vw = card.querySelector('.voc-word'); if (!vw) return null;
      text = tx(vw); tts = vw.getAttribute('lang') || 'en-US';
      phon = stripSpeak(tx(card.querySelector('.voc-phon')));
      var vpy = card.querySelector('.voc-pinyin');
      if (baseOf(tts) === 'zh' && vpy) { var vh = zhHangFrom(text, tx(vpy)); if (vh) phon = vh; }
      mean = cleanQuote(tx(card.querySelector('.lc-ko')));
      tag = cleanEmoji(tx(card.querySelector('.lc-mood')));
    } else if (card.classList.contains('dr-card')) {
      var de = card.querySelector('.dr-en'); if (!de) return null;
      text = tx(de); tts = de.getAttribute('lang') || 'en-US';
      phon = stripSpeak(tx(card.querySelector('.dr-pron')));
      mean = cleanQuote(tx(card.querySelector('.dr-ko')));
      tag = cleanEmoji(tx(card.querySelector('.dr-badge')));
    } else if (card.classList.contains('tl-card')) {
      var te = card.querySelector('.tl-text'); if (!te) return null;
      text = tx(te); tts = te.getAttribute('lang') || 'en-US';
      phon = stripSpeak(tx(card.querySelector('.tl-pron')));
      mean = cleanQuote(tx(card.querySelector('.tl-ko')));
      tag = cleanEmoji(tx(card.querySelector('.tl-badge')));
    } else {
      /* pack line-card: .lc-en / .lc-zh (+ .lc-hang) / .lc-jp (+ .lc-romaji) / .lc-phon */
      var tel = card.querySelector('.lc-zh') || card.querySelector('.lc-jp') || card.querySelector('.lc-en');
      if (!tel) return null;
      text = tx(tel); tts = tel.getAttribute('lang') || 'en-US';
      var hang = card.querySelector('.lc-hang');
      var ph = card.querySelector('.lc-phon');
      var rom = card.querySelector('.lc-romaji');
      var pin = card.querySelector('.lc-pin');
      if (hang) phon = tx(hang);
      else if (ph) phon = stripSpeak(tx(ph));
      else if (rom) phon = tx(rom);
      else if (pin) phon = tx(pin);
      mean = cleanQuote(tx(card.querySelector('.lc-ko')));
      tag = cleanEmoji(tx(card.querySelector('.lc-mood')));
    }
    if (!text) return null;
    var lid = baseOf(tts);
    if (!META[lid]) { lid = 'en'; tts = 'en-US'; }
    return { text: text, phon: phon, mean: mean, tts: tts, langId: lid, langName: langMeta(lid).name, tag: tag };
  }

  /* ───────── share icon on every unlocked card (zero layout cost: sits in .lc-top) ───────── */
  function makeShareIco() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cm-sh-ico';
    b.setAttribute('data-cm-share', '1');
    b.setAttribute('aria-label', UI.shareAria);
    b.title = UI.share;
    b.innerHTML = SHARE_SVG;
    return b;
  }
  function decorateCard(card) {
    if (!card || !card.classList) return;
    if (card.getAttribute('data-cm-deco') === '1') return;
    if (card.classList.contains('locked') || card.classList.contains('is-locked')) return;
    var isCard = card.classList.contains('line-card') || card.classList.contains('saved-card');
    if (!isCard) return;
    var info = extractCard(card);
    if (!info) return;
    var top = card.querySelector('.lc-top');
    if (!top) return;
    card.setAttribute('data-cm-deco', '1');
    top.appendChild(makeShareIco());
  }
  function scanRoot(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('.line-card, .saved-card')) decorateCard(root);
    if (!root.querySelectorAll) return;
    var list = root.querySelectorAll('.line-card, .saved-card');
    for (var i = 0; i < list.length; i++) decorateCard(list[i]);
  }
  function initDecorator() {
    var main = document.querySelector('.app') || document.body;
    scanRoot(document.body);
    if (!window.MutationObserver) return;
    var pend = false, queue = [];
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var add = muts[i].addedNodes;
        for (var j = 0; j < add.length; j++) { if (add[j].nodeType === 1) queue.push(add[j]); }
      }
      if (pend || !queue.length) return;
      pend = true;
      setTimeout(function () {
        pend = false;
        var q = queue; queue = [];
        for (var k = 0; k < q.length; k++) { try { scanRoot(q[k]); } catch (e) {} }
      }, 40);
    });
    try { mo.observe(main, { childList: true, subtree: true }); } catch (e) {}
  }

  /* ───────── static UI injection ───────── */
  function injectUI() {
    var mount = $('cmEntryMount');
    if (mount) {
      mount.innerHTML = '<button class="cm-entry-btn" id="cmEntryBtn" type="button">' +
        '<span class="cm-entry-ico" aria-hidden="true">🚇</span>' +
        '<span class="cm-entry-txt"><b id="cmEntryTitle"></b><small id="cmEntrySub"></small></span>' +
        '<span class="cm-entry-go" aria-hidden="true">›</span></button>';
      setText('cmEntryTitle', UI.entryTitle);
      setText('cmEntrySub', UI.entrySub);
      var eb = $('cmEntryBtn'); if (eb) eb.setAttribute('aria-label', 'Commute 10 — ' + UI.entrySub);
    }
    if (!document.body) return;
    document.body.insertAdjacentHTML('beforeend',
      /* theme sheet */
      '<div class="backdrop" id="cmSheet" hidden role="dialog" aria-modal="true" aria-labelledby="cmSheetTitle">' +
        '<div class="sheet cm-sheet" role="document">' +
          '<div class="grab" aria-hidden="true"></div>' +
          '<div class="sheet-wrap">' +
            '<button class="close" id="cmSheetClose" type="button" data-cm-close="cmSheet" aria-label="' + esc(UI.sheetAria) + '">✕</button>' +
            '<span class="cm-kicker">MALPOP · COMMUTE 10</span>' +
            '<h2 class="cm-title" id="cmSheetTitle">' + esc(UI.sheetTitle) + '</h2>' +
            '<p class="cm-sub" id="cmSheetSub">' + esc(UI.sheetSub) + '</p>' +
            '<div class="cm-langs-head">' + esc(UI.langHead) + '</div>' +
            '<div class="cm-langs" id="cmLangs" role="tablist" aria-label="' + esc(UI.langHead) + '"></div>' +
            '<div class="cm-themes" id="cmThemes"></div>' +
            '<p class="cm-offline-note" id="cmOfflineNote">' + esc(UI.offNote) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      /* mini player */
      '<div class="cm-bar" id="cmBar" hidden role="region" aria-label="Commute 10">' +
        '<div class="cm-inner">' +
          '<div class="cm-head">' +
            '<span class="cm-bar-kicker" id="cmBarKicker"></span>' +
            '<span class="cm-off" id="cmOffBadge" hidden></span>' +
            '<span class="cm-count" id="cmCount">0 / 0</span>' +
            '<button class="cm-x" id="cmClose" type="button" aria-label="' + esc(UI.sheetAria) + '">✕</button>' +
          '</div>' +
          '<div class="cm-now">' +
            '<p class="cm-say notranslate" id="cmSay" translate="no"></p>' +
            '<p class="cm-mean notranslate" id="cmMean" translate="no"></p>' +
          '</div>' +
          '<div class="cm-progress" aria-hidden="true"><i id="cmProg"></i></div>' +
          '<div class="cm-meta"><span class="cm-phase" id="cmPhase"></span><span class="cm-time" id="cmTime">10:00</span></div>' +
          '<div class="cm-ctrls">' +
            '<button class="cm-btn2" id="cmPrev" type="button"><span aria-hidden="true">◀</span> <span id="cmPrevTxt"></span></button>' +
            '<button class="cm-btn2 cm-play" id="cmPlay" type="button"></button>' +
            '<button class="cm-btn2" id="cmNext" type="button"><span id="cmNextTxt"></span> <span aria-hidden="true">▶</span></button>' +
            '<button class="cm-btn2 cm-share-cur" id="cmShareCur" type="button">' + SHARE_SVG + '<span id="cmShareCurTxt"></span></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      /* story card modal */
      '<div class="backdrop" id="cmShareModal" hidden role="dialog" aria-modal="true" aria-labelledby="cmShareTitle">' +
        '<div class="sheet cm-share-sheet" role="document">' +
          '<div class="grab" aria-hidden="true"></div>' +
          '<div class="sheet-wrap">' +
            '<button class="close" id="cmShareClose" type="button" data-cm-close="cmShareModal" aria-label="' + esc(UI.sheetAria) + '">✕</button>' +
            '<span class="cm-kicker" id="cmShareKicker">9:16 · 1080 × 1920</span>' +
            '<h2 class="cm-title" id="cmShareTitle">' + esc(UI.shareTitle) + '</h2>' +
            '<p class="cm-sub" id="cmShareSub">' + esc(UI.shareSub) + '</p>' +
            '<div class="cm-share-prev"><canvas id="cmShareCanvas" width="270" height="480" role="img" aria-label="' + esc(UI.shareTitle) + '"></canvas></div>' +
            '<div class="cm-share-acts">' +
              '<button class="cm-btn cm-btn-play" id="cmShareSave" type="button">' + esc(UI.saveImg) + '</button>' +
              '<button class="cm-btn cm-btn-save" id="cmShareSend" type="button">' + esc(UI.shareImg) + '</button>' +
            '</div>' +
            '<p class="cm-share-status" id="cmShareStatus" role="status" aria-live="polite"></p>' +
          '</div>' +
        '</div>' +
      '</div>');
  }

  /* ───────── events ───────── */
  function closeBackdropIfSelf(ev) {
    var t = ev.target;
    if (t && t.id === 'cmSheet') { closeSheet(); return true; }
    if (t && t.id === 'cmShareModal') { closeShare(); return true; }
    return false;
  }
  function onDocClick(ev) {
    var tgt = ev.target instanceof Element ? ev.target : null;
    if (!tgt) return;
    var el;
    if (tgt.closest('#cmEntryBtn')) { openSheet(); return; }
    if ((el = tgt.closest('[data-cm-close]'))) { ev.preventDefault(); if (el.getAttribute('data-cm-close') === 'cmSheet') closeSheet(); else closeShare(); return; }
    if ((el = tgt.closest('[data-cm-lang]'))) { ev.preventDefault(); setLang(el.getAttribute('data-cm-lang')); return; }
    if ((el = tgt.closest('[data-cm-play]'))) { ev.preventDefault(); cmStartTheme(el.getAttribute('data-cm-play')); return; }
    if ((el = tgt.closest('[data-cm-save]'))) { ev.preventDefault(); cmSaveTheme(el.getAttribute('data-cm-save')); return; }
    if ((el = tgt.closest('[data-cm-remove]'))) { ev.preventDefault(); cmRemoveTheme(el.getAttribute('data-cm-remove')); return; }
    if ((el = tgt.closest('[data-cm-share]'))) {
      ev.preventDefault(); ev.stopPropagation();
      var host = el.closest('.line-card, .saved-card');
      if (host) openShare(extractCard(host));
      return;
    }
    if (tgt.closest('#cmPlay')) { cmToggle(); return; }
    if (tgt.closest('#cmNext')) { cmStep(1); return; }
    if (tgt.closest('#cmPrev')) { cmStep(-1); return; }
    if (tgt.closest('#cmClose')) { cmCloseBar(); return; }
    if (tgt.closest('#cmShareCur')) {
      var it = cm.items[cm.idx];
      if (it) openShare({ text: it.say, phon: it.phon, mean: it.ko, langName: langMeta(it.lang || cm.lang).name, tag: it.tag, langId: it.lang || cm.lang });
      return;
    }
    if (tgt.closest('#cmShareSave')) { cmShareSave(); return; }
    if (tgt.closest('#cmShareSend')) { cmShareSend(); return; }
    /* remember the language tab picked anywhere in the app — Commute 10 follows it */
    var lt = tgt.closest('.ctab[data-lang]');
    if (lt) { var lid = lt.getAttribute('data-lang'); if (META[lid]) { cmLang = lid; try { localStorage.setItem(LS_LANG, lid); } catch (e) {} } }
    closeBackdropIfSelf(ev);
  }
  function onKey(ev) {
    if (ev.key !== 'Escape') return;
    var sm = $('cmShareModal'), sh = $('cmSheet');
    if (sm && !sm.hidden) { closeShare(); return; }
    if (sh && !sh.hidden) { closeSheet(); return; }
  }
  /* Android back button (index.html wireBackButton calls MalPopCommute.onBack first) */
  function onBack() {
    var sm = $('cmShareModal'), sh = $('cmSheet');
    if (sm && !sm.hidden) { closeShare(); return true; }
    if (sh && !sh.hidden) { closeSheet(); return true; }
    return false;
  }

  /* ───────── init ───────── */
  function init() {
    injectUI();
    bindMediaHandlers();
    hookOtherAudio();
    cmLang = savedLang();
    renderLangs();
    renderThemes();
    renderBar();
    initDecorator();
    try { loadShareLogo(); } catch (e) {}
    document.addEventListener('click', onDocClick, false);
    document.addEventListener('keydown', onKey, false);
  }

  window.MalPopCommute = {
    onOtherAudio: onOtherAudio,
    onBack: onBack,
    openSheet: openSheet,
    closeSheet: closeSheet,
    setLang: setLang,
    startTheme: cmStartTheme,
    saveTheme: cmSaveTheme,
    removeTheme: cmRemoveTheme,
    openShare: openShare,
    shareSave: cmShareSave,
    shareSend: cmShareSend,
    play: cmPlay, pause: cmPause, toggle: cmToggle, step: cmStep, close: cmCloseBar,
    extract: extractCard,
    _draw: drawShare,
    _canvas: function () { return shareFull || null; },
    state: function () {
      var meta = readMeta();
      return {
        open: cm.open, lang: cm.lang, uiLang: cmLang, themeId: cm.themeId, idx: cm.idx, total: cm.items.length, phase: cm.phase,
        playing: cm.playing, elapsed: cm.elapsed, dur: cm.dur, done: cm.done, limited: cm.limited,
        srcOffline: cm.srcOffline, failStreak: cm.failStreak,
        dailyUsed: readSec(), dailyLeft: dailyLeft(), pro: isPro(),
        cur: cm.items[cm.idx] ? { say: cm.items[cm.idx].say, ko: cm.items[cm.idx].ko, phon: cm.items[cm.idx].phon, url: cm.items[cm.idx].url, lang: cm.items[cm.idx].lang, tag: cm.items[cm.idx].tag } : null,
        barHidden: $('cmBar') ? $('cmBar').hidden : true,
        barText: ($('cmBar') && !$('cmBar').hidden) ? $('cmBar').innerText : '',
        sheetHidden: $('cmSheet') ? $('cmSheet').hidden : true,
        shareHidden: $('cmShareModal') ? $('cmShareModal').hidden : true,
        shareInfo: shareInfo, shareCanvas: shareFull ? [shareFull.width, shareFull.height] : null,
        shareBlob: !!shareBlob,
        media: (function () {
          try {
            if (!('mediaSession' in navigator)) return null;
            var m = navigator.mediaSession.metadata;
            return { state: navigator.mediaSession.playbackState, title: m ? m.title : '', artist: m ? m.artist : '', album: m ? m.album : '' };
          } catch (e) { return null; }
        })(),
        meta: meta, themes: Object.keys(themesCache).reduce(function (o, k) { o[k] = themesCache[k].length; return o; }, {}),
        shareIcons: document.querySelectorAll('[data-cm-share]').length
      };
    },
    _cacheCount: function () {
      if (!cacheSupported()) return Promise.resolve(-1);
      return caches.open(CACHE_NAME).then(function (c) { return c.keys(); }).then(function (ks) { return ks.length; }).catch(function () { return -2; });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
