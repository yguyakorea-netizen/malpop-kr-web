/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — ✨ WHY hero: 3-second scene chips + slim 1-card sample (2027-01-02)
   · WHY 헤드라인 → ✈️ 여행 / 💕 연애·일상 / 💼 직장·기회 칩 탭 → 바로 아래 슬림 1카드에
     기존 로컬/B2 원어민 MP3 대표 문장 1개(원어 + 쉬운 한글 발음 + 한국어 뜻)를 1.0x / 0.8x 로 실재생.
     · 여행   「Please take me to this address.」   audio/travel/tl-161.mp3  (로컬 MP3 · 여행 한 줄 400)
     · 연애   「Can I hold your hand, or is that too fast…」  B2 dr-208.mp3  (미드 실전 표현 600 · 연애·썸)
     · 직장   「We've made the short list for the promotion…」  B2 dr-125.mp3  (미드 실전 표현 600 · 직장·오피스)
     신규 MP3 합성 0 — 이미 있는 클립만 재사용한다.
   · 한 번에 한 소리: WHY 재생 시 MalPopTTS.stop() · 곡/핸즈프리 정지, 다른 소리(사이트 카드 🔊 · 노래 ·
     여행 한 줄 · TTS)가 시작되면 document 'play'(capture) + MalPopTTS.speak 래핑으로 WHY 클립을 즉시 정지.
   · 공개 API(QA용): window.__malpopWhy {SCENES, select, play, stop, getState} · window.__malpopWhyStop
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/';
  var ERR_MSG = '소리를 재생하지 못했어요. 연결을 확인해 주세요.';

  /* 기존 kr 데이터 그대로 — text · pron(쉬운 한글 발음) · ko */
  var SCENES = {
    travel: {
      lang: 'en-US', langName: '영어',
      text: 'Please take me to this address.',
      pron: '플리즈 테이크 미 투 디스 어드레스.',
      ko: '이 주소까지 가 주세요.',
      src: 'audio/travel/tl-161.mp3',
      audioId: 'tl-161', where: '여행 한 줄 400'
    },
    love: {
      lang: 'en-US', langName: '영어',
      text: 'Can I hold your hand, or is that too fast for a second date?',
      pron: '캔 아이 홀드 유어 핸드, 오어 이즈 댓 투 패스트 포 어 세컨드 데이트?',
      ko: '손 잡아도 돼? 아니면 두 번째 데이트엔 너무 빠른가?',
      src: '',
      audioId: 'dr-208', where: '미드 실전 표현 600'
    },
    work: {
      lang: 'en-US', langName: '영어',
      text: "We've made the short list for the promotion, and you're on it.",
      pron: '위브 메이드 더 쇼트 리스트 포 더 프로모션, 앤 유어 온 잇.',
      ko: '승진 후보 명단을 추렸는데, 거기에 있으세요.',
      src: '',
      audioId: 'dr-125', where: '미드 실전 표현 600'
    }
  };

  var whyScene = null;
  var whyBtn = null;
  var whyBound = false;
  var whyErred = false;
  var whySeq = 0;

  function q(s) { return document.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function audioEl() { return document.getElementById('whyAudio'); }

  function whySrc(it) {
    if (!it) return '';
    if (it.src) return it.src;
    var u = '';
    try {
      if (window.MalPopTTS && typeof window.MalPopTTS.audioUrl === 'function') u = window.MalPopTTS.audioUrl(it.lang, it.text);
    } catch (e) { u = ''; }
    return u || (B2_BASE + it.audioId + '.mp3');
  }

  function whyToast(msg) {
    try {
      if (window.__malpop && typeof window.__malpop.toast === 'function') { window.__malpop.toast(msg); return; }
      if (typeof toast === 'function') { toast(msg); }
    } catch (e) { /* ignore */ }
  }

  function whyPaint() {
    var a = audioEl();
    var playing = !!(a && !a.paused && !a.ended && whyBtn);
    qa('.why-play').forEach(function (b) {
      var on = playing && b === whyBtn;
      b.classList.toggle('is-playing', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function whyStop() {
    var a = audioEl();
    if (a && !a.paused) { try { a.pause(); } catch (e) { /* ignore */ } }
    whyBtn = null;
    whyPaint();
  }

  function whyPlayFailed() {
    whyBtn = null;
    whyPaint();
    if (!whyErred) { whyErred = true; whyToast(ERR_MSG); }
  }

  function whySelect(sceneId, autoplay) {
    var it = SCENES[sceneId];
    if (!it) return null;
    whyScene = sceneId;
    whyErred = false;
    var card = q('#whyCard'), tx = q('#whyText'), pr = q('#whyPron'), ko = q('#whyKo'), lg = q('#whyLang');
    if (lg) lg.textContent = it.langName;
    if (tx) { tx.textContent = it.text; tx.setAttribute('lang', it.lang); }
    if (pr) pr.textContent = it.pron;
    if (ko) ko.textContent = it.ko;
    if (card) card.hidden = false;
    qa('.why-chip').forEach(function (b) {
      var on = b.getAttribute('data-scene') === sceneId;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (autoplay) whyPlay(1.0);
    return it;
  }

  function whyPlay(rate) {
    var it = whyScene ? SCENES[whyScene] : null;
    var a = audioEl();
    if (!it || !a) return;
    var src = whySrc(it);
    if (!src) { whyPlayFailed(); return; }
    var r = (rate === 0.8) ? 0.8 : 1.0;
    whyErred = false;
    /* 한 번에 한 소리 — 사이트 TTS · 학습곡 · 핸즈프리 연속 듣기를 먼저 멈춘다 */
    try { if (window.MalPopTTS && typeof window.MalPopTTS.stop === 'function') window.MalPopTTS.stop(); } catch (e) { /* ignore */ }
    try { if (window.__malpopSongs && typeof window.__malpopSongs.pause === 'function') window.__malpopSongs.pause(); } catch (e) { /* ignore */ }
    try { if (window.__malpopHandsfree && typeof window.__malpopHandsfree.pause === 'function') window.__malpopHandsfree.pause(); } catch (e) { /* ignore */ }
    try { a.pause(); } catch (e) { /* ignore */ }
    if (a.getAttribute('data-src') !== src) {
      a.setAttribute('data-src', src);
      a.src = src;
    }
    try { a.currentTime = 0; } catch (e) { /* ignore */ }
    a.defaultPlaybackRate = r;
    a.playbackRate = r;
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) { /* ignore */ }
    whyBtn = (r < 1) ? q('#whyPlaySlow') : q('#whyPlay1x');
    whyPaint();
    var seq = ++whySeq;
    var p = null;
    try { p = a.play(); } catch (e) { whyPlayFailed(); return; }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        if (seq === whySeq) { whyErred = false; whyPaint(); }
      }).catch(function (err) {
        if (seq !== whySeq) return;
        if (err && err.name === 'AbortError') return;
        if (err && err.name === 'NotAllowedError') { whyBtn = null; whyPaint(); return; }
        whyPlayFailed();
      });
    }
  }

  function initWhy() {
    if (whyBound) return;
    var wrap = q('#whyTry');
    if (!wrap) return;
    whyBound = true;

    qa('.why-chip').forEach(function (b) {
      b.addEventListener('click', function () { whySelect(b.getAttribute('data-scene'), true); });
    });
    var p1 = q('#whyPlay1x'), p08 = q('#whyPlaySlow');
    if (p1) p1.addEventListener('click', function () { whyPlay(1.0); });
    if (p08) p08.addEventListener('click', function () { whyPlay(0.8); });

    var a = audioEl();
    if (a) {
      a.addEventListener('playing', whyPaint);
      a.addEventListener('pause', function () { if (a.paused) { whyBtn = null; whyPaint(); } });
      a.addEventListener('ended', function () { whyBtn = null; whyPaint(); });
      a.addEventListener('error', function () { if (a.getAttribute('data-src')) whyPlayFailed(); });
    }

    /* 다른 소리(사이트 카드 🔊 · 학습곡 · 여행 한 줄 · TTS 내장 MP3)가 시작되면 WHY 클립 정지 */
    document.addEventListener('play', function (e) {
      if (e && e.target && e.target !== audioEl()) whyStop();
    }, true);

    /* MalPopTTS.speak(내장 MP3 → 네이티브 → speechSynthesis)도 WHY 클립을 정지시킨다 (tts.js 무수정 래핑) */
    try {
      if (window.MalPopTTS && typeof window.MalPopTTS.speak === 'function' && !window.MalPopTTS.__whyWrapped) {
        var origSpeak = window.MalPopTTS.speak;
        window.MalPopTTS.speak = function (opts) {
          try { whyStop(); } catch (e) { /* ignore */ }
          return origSpeak.call(this, opts);
        };
        window.MalPopTTS.__whyWrapped = true;
      }
    } catch (e) { /* ignore */ }
  }

  window.__malpopWhyStop = whyStop;
  window.__malpopWhy = {
    SCENES: SCENES,
    select: whySelect,
    play: whyPlay,
    stop: whyStop,
    getState: function () {
      var a = audioEl();
      var act = qa('.why-chip.is-active')[0];
      return {
        scene: whyScene,
        activeChip: act ? act.getAttribute('data-scene') : null,
        cardHidden: q('#whyCard') ? q('#whyCard').hidden : null,
        lang: q('#whyLang') ? q('#whyLang').textContent : null,
        text: q('#whyText') ? q('#whyText').textContent : null,
        pron: q('#whyPron') ? q('#whyPron').textContent : null,
        ko: q('#whyKo') ? q('#whyKo').textContent : null,
        audio: a ? {
          src: a.currentSrc || a.src || '',
          paused: a.paused, ended: a.ended,
          t: +Number(a.currentTime || 0).toFixed(2),
          dur: (isFinite(a.duration) && a.duration > 0) ? +a.duration.toFixed(2) : null,
          rate: a.playbackRate, err: a.error ? a.error.code : 0, readyState: a.readyState
        } : null,
        playingBtn: qa('.why-play.is-playing').map(function (b) { return b.id; })[0] || null
      };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initWhy);
  else initWhy();
})();
