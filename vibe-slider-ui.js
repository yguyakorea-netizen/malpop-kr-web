/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🌡️ 말투 슬라이더(Vibe) · 말투 온도계 카드 (v1.0 · 2027-01-02)
   · 데이터: data-vibe-10lang.js (window.MALPOP_KR_VIBE) — 10개 언어 × 10세트 × 3단계 = 100세트 · 300문장
   · 화면: 🔥 상황(viewPack) 각 언어 탭에서 검색·카테고리 아코디언 바로 아래(#packIntro 앞)에 #vibeSliderCard 를 끼운다 (2027-01-02 아코디언 개편)
       — smalltalk.js renderPack() 끝에서 window.__malpopVibe.onPackRender(c, packFlirt) 를 호출(1줄 훅)
       — 첫 화면(홈)은 그대로: 복잡도 +0 · 홈 배너 추가 0
   · 카드: 🌡️ 말투 온도계 · 상황(세트) 칩 10개 · 온도 슬라이더(range 0..2) + 1/2/3단계 칩
       1단계 친구/캐주얼 ↔ 2단계 공손/일상 ↔ 3단계 격식/비즈니스
       슬라이더를 밀거나 칩을 누르면 원문 · 한글 발음(zh 4성조 →↗∨↘ · vi 6성조 ↘↗∨∿↓ v1.3) ·
       한국어 뜻 · 1줄 뉘앙스 팁이 즉시 전환 + 🔊 1.0x / 🐢 0.8x 원어민 AI MP3 (Backblaze B2)
   · 맛보기 = 언어별 첫 3세트(30세트 · 90문장) / 나머지 7세트(70세트 · 210문장) = PRO
       — 잠긴 세트는 흐림 + 🔒 → openPaywall('vibe')
   · 공개 API: window.__malpopVibe { onPackRender, render, selectSet, setStage, openSet, getState, stop }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var D = window.MALPOP_KR_VIBE;
  if (!D || !Array.isArray(D.items) || !D.items.length) {
    try { console.warn('[vibe] data-vibe-10lang.js missing'); } catch (e) {}
    return;
  }
  var ITEMS = D.items;
  var LANGS = D.langs || [];
  var STAGES = D.stages || [
    { id: 'casual', no: '1단계', name: '친구/캐주얼', sub: '편하게 · 반말' },
    { id: 'polite', no: '2단계', name: '공손/일상', sub: '예의 바르게' },
    { id: 'formal', no: '3단계', name: '격식/비즈니스', sub: '공식 자리 · 직장' }
  ];

  var cur = { lang: '', setIdx: 0, stage: 1 };
  var langSet = {};             // lang → 마지막으로 보던 세트 index
  var card = null;
  var audio = null;
  var playingBtn = null;
  var playSeq = 0;
  var playRate = 1;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function toastMsg(msg) { if (typeof toast === 'function') { try { toast(msg); } catch (e) {} } }
  function isPro() { return window.APP_IS_PRO === true; }
  function langById(id) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === id) return LANGS[i];
    return null;
  }
  function setsOf(lang) {
    var out = [];
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].lang === lang) out.push(ITEMS[i]);
    out.sort(function (a, b) { return (a.rank || 0) - (b.rank || 0); });
    return out;
  }
  function curSet() {
    var arr = setsOf(cur.lang);
    if (!arr.length) return null;
    if (cur.setIdx < 0) cur.setIdx = 0;
    if (cur.setIdx >= arr.length) cur.setIdx = arr.length - 1;
    return arr[cur.setIdx];
  }
  function curSetAll() { return setsOf(cur.lang); }
  function unlocked(s) { return !!s && (s.tier === 'sample' || isPro()); }
  function stageSafe(i) { i = Number(i); if (!(i >= 0 && i < STAGES.length)) return 1; return i; }

  /* ── 공용 <audio id="vbAudio"> — #packScroll 밖(.app 아래)에 한 번만 만든다 ── */
  function ensureAudio() {
    if (audio) return audio;
    audio = $('vbAudio');
    if (!audio) {
      audio = document.createElement('audio');
      audio.id = 'vbAudio';
      audio.preload = 'none';
      (document.querySelector('.app') || document.body).appendChild(audio);
    }
    if (!audio.getAttribute('data-vb-bound')) {
      audio.setAttribute('data-vb-bound', '1');
      audio.addEventListener('ended', function () { resetPlayBtn(); });
      audio.addEventListener('error', function () {
        if (!audio.getAttribute('data-file')) return;
        resetPlayBtn();
        toastMsg('소리를 불러오지 못했어요 — 연결을 확인해 주세요.');
      });
      audio.addEventListener('loadedmetadata', function () { try { audio.playbackRate = playRate; } catch (e) {} });
    }
    return audio;
  }
  function resetPlayBtn() {
    if (playingBtn) {
      playingBtn.classList.remove('is-playing');
      playingBtn.setAttribute('aria-pressed', 'false');
      playingBtn = null;
    }
  }
  function stop() {
    playSeq++;
    if (audio) { try { audio.pause(); } catch (e) {} }
    resetPlayBtn();
  }
  function stopOthers() {
    try { if (typeof stopTimer === 'function') stopTimer(); } catch (e) {}
    try { if (typeof stopSpeech === 'function') stopSpeech(); } catch (e) {}
    try { if (typeof stopListening === 'function') stopListening(); } catch (e) {}
    try { if (typeof stopPackRec === 'function') stopPackRec(); } catch (e) {}
    try { if (window.MalPopTTS && window.MalPopTTS.stop) window.MalPopTTS.stop(); } catch (e) {}
    try { if (typeof stopTabooAudio === 'function') stopTabooAudio(); } catch (e) {}
    try { if (window.__malpopRoleplay && window.__malpopRoleplay.stop) window.__malpopRoleplay.stop(); } catch (e) {}
  }
  function playClip(file, rate, btn) {
    var a = ensureAudio();
    if (!a || !D.audioBase || !file) return;
    if (btn && playingBtn === btn && !a.paused && playRate === (rate || 1)) { stop(); return; }
    var url = D.audioBase + file;
    stopOthers();
    stop();
    if (a.getAttribute('data-file') !== file) {
      a.setAttribute('data-file', file);
      a.src = url;
      try { a.load(); } catch (e) {}
    }
    try { a.currentTime = 0; } catch (e) {}
    playRate = rate || 1;
    try { a.defaultPlaybackRate = playRate; a.playbackRate = playRate; } catch (e) {}
    try { a.preservesPitch = true; a.webkitPreservesPitch = true; a.mozPreservesPitch = true; } catch (e) {}
    var seq = ++playSeq;
    if (btn) {
      playingBtn = btn;
      btn.classList.add('is-playing');
      btn.setAttribute('aria-pressed', 'true');
    }
    var p = null;
    try { p = a.play(); } catch (e) { p = null; }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        if (seq !== playSeq) return;
        try { a.playbackRate = playRate; } catch (e) {}
      }).catch(function () {
        if (seq !== playSeq) return;
        resetPlayBtn();
        toastMsg('소리를 불러오지 못했어요 — 연결을 확인해 주세요.');
      });
    }
  }

  function openVibePaywall() {
    stop();
    if (typeof openPaywall === 'function') openPaywall('vibe');
    else toastMsg('이 말투 세트는 Pro에서 열려요');
  }

  /* ── 카드 마운트: 검색·카테고리 아코디언(#sitAccordion) 아래 · 인트로(#packIntro) 바로 앞에 끼운다 (2027-01-02) ── */
  function mountCard() {
    var sc = $('packScroll');
    if (!sc) return null;
    var anchor = document.getElementById('packIntro');
    if (anchor && anchor.parentNode !== sc) anchor = null;
    if (card && card.parentNode === sc && (anchor ? card.nextElementSibling === anchor : sc.firstChild === card)) return card;
    if (!card) {
      card = document.createElement('section');
      card.id = 'vibeSliderCard';
      card.className = 'vb-card';
      card.setAttribute('aria-label', '🌡️ 말투 슬라이더 — 말투 온도계');
      card.innerHTML =
        '<div class="vb-head">' +
          '<span class="vb-kicker">🌡️ 말투 온도계</span>' +
          '<span class="vb-lang" id="vbLangTag"></span>' +
          '<span class="vb-pos" id="vbSetPos"></span>' +
        '</div>' +
        '<div class="vb-cats" id="vbCatRail" role="tablist" aria-label="상황 세트 선택"></div>' +
        '<p class="vb-scene" id="vbScene"></p>' +
        '<div class="vb-range-row">' +
          '<input class="vb-range" id="vbRange" type="range" min="0" max="2" step="1" value="1" ' +
            'aria-label="말투 온도: 1단계 친구/캐주얼, 2단계 공손/일상, 3단계 격식/비즈니스">' +
        '</div>' +
        '<div class="vb-stops" id="vbStops" role="group" aria-label="말투 단계"></div>' +
        '<div class="vb-stage" id="vbStage">' +
          '<div class="vb-stage-tag" id="vbStageTag"></div>' +
          '<p class="vb-target notranslate" id="vbTarget" translate="no"></p>' +
          '<p class="vb-pron notranslate" id="vbPron" translate="no"></p>' +
          '<p class="vb-ko" id="vbKo"></p>' +
          '<p class="vb-note"><b>💡 뉘앙스</b> <span id="vbNote"></span></p>' +
          '<div class="vb-actions">' +
            '<button class="vb-play vb-play-1x" type="button" data-vb-rate="1" aria-pressed="false" aria-label="1.0배속으로 듣기"><span aria-hidden="true">🔊</span><span>1.0x</span></button>' +
            '<button class="vb-play vb-play-08" type="button" data-vb-rate="0.8" aria-pressed="false" aria-label="0.8배속으로 천천히 듣기"><span aria-hidden="true">🐢</span><span>0.8x</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="vb-lock" id="vbLock" hidden>' +
          '<p>🔒 이 세트와 나머지 7세트는 Pro에서 열려요</p>' +
          '<button type="button" id="vbLockBtn">Pro 보기</button>' +
        '</div>' +
        '<p class="vb-foot" id="vbFoot"></p>';
    }
    if (anchor) { if (card.nextElementSibling !== anchor) sc.insertBefore(card, anchor); }
    else if (sc.firstChild !== card) sc.insertBefore(card, sc.firstChild);
    if (!card.getAttribute('data-vb-wired')) {
      card.setAttribute('data-vb-wired', '1');
      wire();
    }
    return card;
  }

  function wire() {
    var cats = $('vbCatRail');
    if (cats) cats.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-vb-set]') : null;
      if (!b) return;
      selectSet(Number(b.getAttribute('data-vb-set')));
    });
    var stops = $('vbStops');
    if (stops) stops.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-vb-lv]') : null;
      if (!b) return;
      setStage(Number(b.getAttribute('data-vb-lv')));
    });
    var range = $('vbRange');
    if (range) {
      range.addEventListener('input', function () { setStage(Number(range.value)); });
      range.addEventListener('change', function () { setStage(Number(range.value)); });
    }
    var stage = $('vbStage');
    if (stage) stage.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-vb-rate]') : null;
      if (!b) return;
      var s = curSet();
      if (!s) return;
      if (!unlocked(s)) { openVibePaywall(); return; }
      var lv = s.levels[stageSafe(cur.stage)];
      playClip(lv.f, Number(b.getAttribute('data-vb-rate')) || 1, b);
    });
    var lockBtn = $('vbLockBtn');
    if (lockBtn) lockBtn.addEventListener('click', openVibePaywall);
  }

  /* ── 그리기 ── */
  function paint() {
    if (!card) return;
    var arr = curSetAll();
    var s = curSet();
    if (!s) return;
    var L = langById(cur.lang) || { flag: '🌍', name: cur.lang, tts: '' };
    var st = STAGES[stageSafe(cur.stage)];
    var isLocked = !unlocked(s);
    var wasPlaying = !!playingBtn;

    card.className = 'vb-card' + (isLocked ? ' is-locked' : '');
    card.setAttribute('data-vb-lang', cur.lang);
    card.setAttribute('data-vb-set', s.id);
    card.setAttribute('data-vb-stage', st.id);
    card.setAttribute('data-vb-tier', s.tier);

    var lt = $('vbLangTag'); if (lt) lt.textContent = L.flag + ' ' + L.name;
    var pos = $('vbSetPos'); if (pos) pos.textContent = (cur.setIdx + 1) + ' / ' + arr.length + ' · ' + s.icon + ' ' + (catName(s.cat));

    var rail = $('vbCatRail');
    if (rail) {
      var h = '';
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        var on = i === cur.setIdx;
        var lock = (!unlocked(it) && !isPro()) ? '<span class="vb-cat-lock" aria-hidden="true">🔒</span>' : '';
        h += '<button type="button" class="vb-cat' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') +
          '" data-vb-set="' + i + '">' + esc(it.icon + ' ' + catName(it.cat)) + lock + '</button>';
      }
      rail.innerHTML = h;
      try {
        var onEl = rail.querySelector('.vb-cat.on');
        if (onEl && onEl.scrollIntoView) onEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } catch (e) {}
    }

    var sc = $('vbScene');
    if (sc) sc.innerHTML = '<b>' + esc(s.icon + ' ' + catName(s.cat)) + '</b> · ' + esc(s.scene);

    var range = $('vbRange');
    if (range) {
      var si = stageSafe(cur.stage);
      range.value = String(si);
      range.setAttribute('aria-valuetext', st.no + ' · ' + st.name);
    }

    var stops = $('vbStops');
    if (stops) {
      var hs = '';
      for (var k = 0; k < STAGES.length; k++) {
        var kOn = k === stageSafe(cur.stage);
        hs += '<button type="button" class="vb-stop' + (kOn ? ' on' : '') + '" data-vb-lv="' + k + '" aria-pressed="' + (kOn ? 'true' : 'false') + '" aria-label="' + esc(STAGES[k].no + ' · ' + STAGES[k].name + ' — ' + STAGES[k].sub) + '">' +
          '<span class="vb-stop-no">' + esc(STAGES[k].no) + '</span>' +
          '<span class="vb-stop-nm">' + esc(STAGES[k].name) + '</span>' +
          '<span class="vb-stop-sub">' + esc(STAGES[k].sub) + '</span></button>';
      }
      stops.innerHTML = hs;
    }

    var lv = s.levels[stageSafe(cur.stage)] || s.levels[0];
    var tag = $('vbStageTag'); if (tag) tag.textContent = st.no + ' · ' + st.name;
    var tg = $('vbTarget');
    if (tg) { tg.textContent = lv.target; tg.setAttribute('lang', L.tts || ''); }
    var pr = $('vbPron'); if (pr) pr.textContent = lv.pron;
    var ko = $('vbKo'); if (ko) ko.textContent = '“' + lv.ko + '”';
    var nt = $('vbNote'); if (nt) nt.textContent = lv.note;

    var lock = $('vbLock');
    if (lock) lock.hidden = !isLocked;

    var ft = $('vbFoot');
    if (ft) {
      if (isPro()) ft.innerHTML = '<b>Pro 열림</b> · ' + arr.length + '세트 × 3단계 = 30문장 · 원어민 AI MP3 1.0x / 0.8x';
      else ft.innerHTML = '맛보기 <b>3세트</b> · 나머지 <b>7세트</b>는 Pro · 원어민 AI MP3 1.0x / 0.8x';
    }

    if (wasPlaying) stop();
  }
  function catName(id) {
    var cs = D.categories || [];
    for (var i = 0; i < cs.length; i++) if (cs[i].id === id) return cs[i].name;
    return id;
  }

  function selectSet(i) {
    var arr = curSetAll();
    if (!arr.length) return;
    i = Math.max(0, Math.min(arr.length - 1, Number(i) || 0));
    stop();
    cur.setIdx = i;
    langSet[cur.lang] = i;
    paint();
  }
  function setStage(i) {
    var si = stageSafe(i);
    if (si === cur.stage) { return; }
    stop();
    cur.stage = si;
    paint();
  }

  /* ── smalltalk.js renderPack() 훅 ── */
  function onPackRender(c, isFlirt) {
    var pid = isFlirt ? 'flirt' : (c && c.id);
    if (!pid || pid === 'flirt' || !langById(pid)) {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      stop();
      cur.lang = '';
      return;
    }
    if (cur.lang !== pid) {
      stop();
      cur.lang = pid;
      cur.setIdx = langSet[pid] || 0;
    }
    mountCard();
    paint();
  }

  window.__malpopVibe = {
    onPackRender: onPackRender,
    render: paint,
    selectSet: selectSet,
    setStage: setStage,
    openPaywall: openVibePaywall,
    stop: stop,
    getState: function () {
      var s = curSet();
      var arr = curSetAll();
      return {
        lang: cur.lang, setIdx: cur.setIdx, sets: arr.length, setId: s ? s.id : '',
        tier: s ? s.tier : '', stage: stageSafe(cur.stage), stageId: STAGES[stageSafe(cur.stage)].id,
        locked: s ? !unlocked(s) : true, pro: isPro(),
        cards: document.querySelectorAll('#packScroll #vibeSliderCard').length
      };
    }
  };
})();
