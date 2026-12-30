/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🧳 여행 실전 한 줄 400 · travel-lines-ui.js (v1.1 · 2026-12-30)
   · 데이터: data-travel-lines-400.js (window.MALPOP_KR_TRAVEL_LINES) — 화면 첫 열기·검색 첫 열기 때 지연 로드(lazy chunk)
   · 10개 언어 × 40줄 = 400개 (5상황 × 8줄: ✈️ 공항 · 🛂 입국 · 🚕 택시 · 💱 환전 · 🆘 비상)
   · 카드: 현지어 한 줄(text) + 쉬운 한글 발음(pron) + 한국어 뜻(ko) + 상황 팁(tip) + 🔊 1.0x / 🐢 0.8x 듣기
   · 듣기 v1.1: 내장 MP3 audio/travel/{id}.mp3(400개) 우선 재생(HTMLAudioElement · playbackRate 1.0 / 0.8) → 파일이 없거나 재생 실패일 때만 MalPopTTS(TTS) 폴백
   · 맛보기 체험 = 언어마다 각 상황 첫 1줄(5개) = 50개 / 나머지 350개는 Pro 잠금 → 탭하면 openPaywall('travelLines')
   · 언어 칩 10개 · 상황 칩 5개 · 화면 안 검색 · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다
   · 공개 API: window.__malpopTravelLines { openTravelLines, hideTravelLines, render, setFilter, ensureData, getState, items, LANGS, CATS }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA_SRC = 'data-travel-lines-400.js?v=1.0.0';
  var LANGS = [
    { id: 'en', flag: '🇺🇸', name: '영어', tts: 'en-US' },
    { id: 'zh', flag: '🇨🇳', name: '중국어', tts: 'zh-CN' },
    { id: 'ja', flag: '🇯🇵', name: '일본어', tts: 'ja-JP' },
    { id: 'es', flag: '🇪🇸', name: '스페인어', tts: 'es-ES' },
    { id: 'vi', flag: '🇻🇳', name: '베트남어', tts: 'vi-VN' },
    { id: 'th', flag: '🇹🇭', name: '태국어', tts: 'th-TH' },
    { id: 'fr', flag: '🇫🇷', name: '프랑스어', tts: 'fr-FR' },
    { id: 'de', flag: '🇩🇪', name: '독일어', tts: 'de-DE' },
    { id: 'id', flag: '🇮🇩', name: '인도네시아어', tts: 'id-ID' },
    { id: 'pt', flag: '🇵🇹', name: '포르투갈어', tts: 'pt-BR' }
  ];
  var CATS = [
    { id: 'airport', emoji: '✈️', name: '공항', desc: '체크인·수하물·탑승구·지연 — 공항 카운터에서 바로 쓰는 한 줄.' },
    { id: 'entry', emoji: '🛂', name: '입국', desc: '입국심사·입국신고서·세관 — 국경을 통과할 때 바로 쓰는 한 줄.' },
    { id: 'taxi', emoji: '🚕', name: '택시', desc: '목적지·미터기·요금·정차 — 택시 문을 열자마자 쓰는 한 줄.' },
    { id: 'exchange', emoji: '💱', name: '환전', desc: '환율·수수료·잔돈·ATM — 돈을 바꾸고 계산할 때 바로 쓰는 한 줄.' },
    { id: 'emergency', emoji: '🆘', name: '비상', desc: '분실·도난·대사관·통역 — 곤란한 순간에 바로 꺼내는 한 줄.' }
  ];
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewSrs', 'viewToneQuiz', 'viewConnectors', 'viewDrama', 'viewEmergencyWall'];

  var tlLang = 'all';
  var tlCat = 'all';
  var tlQuery = '';
  var tlLoadState = 'idle';   // idle | loading | ready | error
  var tlQueue = [];
  var tlPlayingBtn = null;
  var tlSpeakSeq = 0;
  var tlAudioEl = null;
  var tlAudioId = null;
  var tlSearchTimer = null;
  var view = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function count(n) {
    if (typeof fmtCount === 'function') return fmtCount(n);
    return Number(n || 0).toLocaleString('ko-KR');
  }
  function data() { return window.MALPOP_KR_TRAVEL_LINES || null; }
  function items() { var D = data(); return (D && Array.isArray(D.items)) ? D.items : []; }
  function langById(id) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === id) return LANGS[i];
    return { id: id, flag: '🌍', name: id, tts: 'en-US' };
  }
  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return { id: id, emoji: '🧳', name: id, desc: '' };
  }
  function isPro() { return window.APP_IS_PRO === true; }
  function isFree(it) { return it && it.tier === 'sample'; }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function hay(it) {
    if (!it.__tlHay) it.__tlHay = norm([it.text, it.pron, it.ko, it.tip, langById(it.lang).name, catById(it.cat).name].join(' '));
    return it.__tlHay;
  }

  /* ── 지연 로드(lazy chunk) — 여행 한 줄 화면 첫 열기 또는 통합 검색 첫 열기 때 불러온다 ── */
  function ensureData(cb) {
    if (data() && items().length) { tlLoadState = 'ready'; if (cb) cb(true); return; }
    if (cb) tlQueue.push(cb);
    if (tlLoadState === 'loading') return;
    tlLoadState = 'loading';
    var sc = document.createElement('script');
    sc.src = DATA_SRC;
    sc.async = true;
    sc.onload = function () {
      var ok = !!(data() && items().length);
      tlLoadState = ok ? 'ready' : 'error';
      var q = tlQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) {} }
      try { document.dispatchEvent(new CustomEvent('malpop:travel-lines-ready', { detail: { ok: ok } })); } catch (e) {}
    };
    sc.onerror = function () {
      tlLoadState = 'error';
      var q = tlQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](false); } catch (e) {} }
      try { console.warn('[travel-lines] data-travel-lines-400.js load failed'); } catch (e) {}
    };
    (document.head || document.documentElement).appendChild(sc);
  }

  /* ── CSS (index.html 은 건드리지 않고 한 번만 주입) ── */
  function injectCss() {
    if ($('travelLinesStyle')) return;
    var st = document.createElement('style');
    st.id = 'travelLinesStyle';
    st.textContent = [
      '#travelLinesMount{display:block}',
      '.tl-view .pack-top{padding-bottom:6px}',
      '.tl-search{display:flex;align-items:center;gap:8px;margin:0 14px 8px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:0 6px 0 14px;height:44px;box-shadow:var(--shadow)}',
      '.tl-search-ico{flex:none;font-size:15px;line-height:1}',
      '.tl-search input{flex:1;min-width:0;border:0;background:none;font:inherit;font-size:13.5px;font-weight:600;color:var(--ink);outline:none;padding:0}',
      '.tl-search input::placeholder{color:var(--ink-3);font-weight:600}',
      '.tl-search-clear{flex:none;width:32px;height:32px;border-radius:50%;background:var(--bg-2);color:var(--ink-2);font-size:12px;font-weight:800;display:grid;place-items:center}',
      '#tlLangTabs,#tlCatTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '#tlCatTabs{row-gap:5px}',
      '.tl-intro .pack-intro-ico{background:#E3F1FF;color:#1F5FA8}',
      '.tl-guide{margin-top:8px;background:#F1F7FF;border:1px solid #C9DEF5;border-radius:14px;padding:10px 12px}',
      '.tl-guide-t{font-size:12.5px;font-weight:800;color:#1F4E86;line-height:1.4}',
      '.tl-guide-list{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:4px}',
      '.tl-guide-list li{font-size:11.5px;font-weight:600;color:#31567E;line-height:1.45;display:flex;gap:5px;align-items:flex-start}',
      '.tl-guide-list li b{flex:none;font-weight:800;color:#1F4E86}',
      '.tl-card{transition:border-color .12s ease}',
      '.tl-card.locked{cursor:pointer}',
      '.tl-badge{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#E3F1FF;color:#1F5FA8;white-space:nowrap}',
      '.tl-badge.tl-c-entry{background:#EAE4FA;color:#5B3196}',
      '.tl-badge.tl-c-taxi{background:var(--sand);color:var(--sand-ink)}',
      '.tl-badge.tl-c-exchange{background:var(--mint);color:var(--mint-ink)}',
      '.tl-badge.tl-c-emergency{background:var(--coral-soft);color:var(--coral-d)}',
      '.tl-text{font-size:17.5px;font-weight:800;line-height:1.34;letter-spacing:-.01em;color:var(--ink);overflow-wrap:anywhere}',
      '.tl-pron{font-size:13px;font-weight:800;color:var(--coral-d);margin-top:5px;line-height:1.4;overflow-wrap:anywhere}',
      '.tl-ko{font-size:13.5px;font-weight:700;color:var(--ink-2);margin-top:5px;line-height:1.45;overflow-wrap:anywhere}',
      '.tl-tip{font-size:12px;color:#31567E;line-height:1.45;margin-top:8px;padding:8px 10px;background:#F1F7FF;border:1px solid #C9DEF5;border-radius:12px;overflow-wrap:anywhere}',
      '.tl-tip b{display:block;font-size:10.5px;font-weight:800;color:#1F4E86;margin-bottom:1px}',
      '.tl-card.locked .tl-text,.tl-card.locked .tl-pron,.tl-card.locked .tl-ko,.tl-card.locked .tl-tip{filter:blur(5.5px);opacity:.5;user-select:none;pointer-events:none}',
      '.tl-card.locked .lc-actions{display:none}',
      '.tl-card.locked .lock-veil p{font-size:12px}',
      '.tl-state{padding:26px 10px;text-align:center;font-size:13px;font-weight:600;color:var(--ink-2);line-height:1.55}',
      '.quiz-banner.tl-banner{background:linear-gradient(120deg,#E7F2FF 0%,#FFFFFF 62%);border-color:#BFD7F5;margin-top:8px}',
      '.quiz-banner.tl-banner .qb-ico{background:#E3F1FF;color:#1F5FA8}',
      '.quiz-banner.tl-banner .qb-badge{background:#1F5FA8}',
      '.quiz-banner.tl-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.tl-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  .tl-search{margin:0 36px 8px}',
      '  #tlLangTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #tlCatTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px 6px;overflow-x:visible}',
      '  #tlLangTabs .ctab,#tlCatTabs .mtab{justify-content:center;min-width:0;width:100%;overflow:hidden}',
      '  #tlLangTabs .ctab{font-size:12px;padding:8px 8px}',
      '  #tlCatTabs .mtab{font-size:11px;padding:5px 8px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #travelLinesMount 안에 #viewTravelLines 를 그린다 ── */
  function mountView() {
    if ($('viewTravelLines')) { view = $('viewTravelLines'); return; }
    var host = $('travelLinesMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'travelLinesMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewTravelLines" class="pack culture-view tl-view" hidden aria-label="여행 실전 한 줄 400">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="tlBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🧳 여행 실전 한 줄 400</b><span id="tlSubtitle">10개 언어 × 40줄 · 공항·입국·택시·환전·비상</span></div>' +
          '<span class="free-chip" id="tlChip">맛보기 50개</span>' +
        '</header>' +
        '<div class="tl-search">' +
          '<span class="tl-search-ico" aria-hidden="true">🔍</span>' +
          '<input id="tlSearchInput" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="한국어 뜻 · 현지어 · 발음으로 검색" aria-label="여행 한 줄 검색">' +
          '<button type="button" class="tl-search-clear" id="tlSearchClear" aria-label="검색어 지우기" hidden>✕</button>' +
        '</div>' +
        '<div class="ctabs" id="tlLangTabs" role="tablist" aria-label="언어 선택"></div>' +
        '<div class="mtabs" id="tlCatTabs" role="tablist" aria-label="상황 필터"></div>' +
        '<div class="pack-scroll" id="tlScroll"></div>' +
      '</section>';
    view = $('viewTravelLines');
  }

  /* ── 홈 배너: 9:16 비상 배경화면 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('travelLinesBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner tl-banner';
    btn.id = 'travelLinesBanner';
    btn.setAttribute('aria-label', '여행 실전 한 줄 400 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">🧳</span>' +
      '<span class="qb-txt">' +
        '<b>여행 실전 한 줄 400 <span class="qb-badge">10개 언어</span></b>' +
        '<small>공항·입국·택시·환전·비상 — 현지어 + 한글 발음 + 뜻 + 팁 · 맛보기 50개</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openTravelLines);
    var anchor = $('wall916Banner') || $('dramaBanner') || $('connectorsBanner') || $('businessPackBanner') || $('toneBanner') || $('travelKitBanner') || $('mistakesBanner') || $('humorBanner') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 필터 계산 ── */
  function matchQuery(it, q) {
    if (!q) return true;
    return hay(it).indexOf(q) !== -1;
  }
  function langCount(langId) {
    var n = 0, arr = items(), q = norm(tlQuery);
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (langId !== 'all' && it.lang !== langId) continue;
      if (tlCat !== 'all' && it.cat !== tlCat) continue;
      if (!matchQuery(it, q)) continue;
      n++;
    }
    return n;
  }
  function catCount(catId) {
    var n = 0, arr = items(), q = norm(tlQuery);
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (catId !== 'all' && it.cat !== catId) continue;
      if (tlLang !== 'all' && it.lang !== tlLang) continue;
      if (!matchQuery(it, q)) continue;
      n++;
    }
    return n;
  }
  function filtered() {
    var q = norm(tlQuery);
    return items().filter(function (it) {
      return (tlLang === 'all' || it.lang === tlLang) && (tlCat === 'all' || it.cat === tlCat) && matchQuery(it, q);
    });
  }

  /* ── 칩 렌더 ── */
  function renderChips() {
    var langTabs = $('tlLangTabs');
    if (langTabs) {
      var html = '<button type="button" class="ctab' + (tlLang === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (tlLang === 'all' ? 'true' : 'false') + '" data-lang="all">전체 <span class="ctab-n">' + count(langCount('all')) + '</span></button>';
      for (var i = 0; i < LANGS.length; i++) {
        var L = LANGS[i];
        var on = tlLang === L.id;
        html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(L.id) + '">' + esc(L.flag + ' ' + L.name) + ' <span class="ctab-n">' + count(langCount(L.id)) + '</span></button>';
      }
      langTabs.innerHTML = html;
    }
    var catTabs = $('tlCatTabs');
    if (catTabs) {
      var html2 = '<button type="button" class="mtab' + (tlCat === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (tlCat === 'all' ? 'true' : 'false') + '" data-cat="all">전체 <span class="mt-n">' + count(catCount('all')) + '</span></button>';
      for (var j = 0; j < CATS.length; j++) {
        var c = CATS[j];
        var on2 = tlCat === c.id;
        html2 += '<button type="button" class="mtab' + (on2 ? ' on' : '') + '" role="tab" aria-selected="' + (on2 ? 'true' : 'false') + '" data-cat="' + esc(c.id) + '">' + c.emoji + ' ' + esc(c.name) + ' <span class="mt-n">' + count(catCount(c.id)) + '</span></button>';
      }
      catTabs.innerHTML = html2;
    }
  }

  /* ── 🔊 듣기 — 내장 MP3(audio/travel/tl-001~400.mp3) 우선 재생 · 실패 시에만 MalPopTTS 폴백 ── */
  var TL_AUDIO_BASE = 'audio/travel/';

  function resetListenBtn() {
    if (tlPlayingBtn) {
      tlPlayingBtn.classList.remove('playing');
      tlPlayingBtn.textContent = tlPlayingBtn.getAttribute('data-label') || '🔊 듣기 1.0x';
      tlPlayingBtn = null;
    }
  }
  function tlAudioUrl(id) {
    var path = TL_AUDIO_BASE + encodeURIComponent(id) + '.mp3';
    try { return new URL(path, document.baseURI).href; } catch (e) { return path; }
  }
  function stopTlAudio() {
    var el = tlAudioEl;
    tlAudioEl = null; tlAudioId = null;
    if (!el) return;
    try {
      el.onended = null; el.onerror = null; el.onloadedmetadata = null;
      el.pause();
      el.currentTime = 0;
    } catch (e) {}
  }
  /* 기존 TTS(내장 MP3 매핑 → 네이티브 → speechSynthesis) 폴백 — MP3를 못 쓸 때만 호출 */
  function ttsFallback(it, L, rate, seq) {
    if (seq !== tlSpeakSeq) return;
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      resetListenBtn();
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: it.text, lang: L.tts, rate: rate || 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== tlSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== tlSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }
  function speakItem(it, L, rate, btn) {
    if (!it || !btn) return;
    resetListenBtn();
    stopTlAudio();
    if (window.MalPopTTS && typeof window.MalPopTTS.stop === 'function') { try { window.MalPopTTS.stop(); } catch (e) {} }
    var seq = ++tlSpeakSeq;
    tlPlayingBtn = btn;
    var label = btn.textContent;
    btn.setAttribute('data-label', label);
    btn.classList.add('playing');
    btn.textContent = '🔊…';
    var r = (typeof rate === 'number' && rate > 0.1) ? rate : 1.0;

    /* 1순위: 내장 MP3 — audio/travel/{id}.mp3 · playbackRate 1.0x / 0.8x */
    var el = null;
    try { el = new Audio(); } catch (e) { el = null; }
    if (!el) { ttsFallback(it, L, r, seq); return; }
    var done = false;
    var guard = null;
    var finish = function () {
      if (done) return;
      done = true;
      if (guard) { clearTimeout(guard); guard = null; }
      el.onended = el.onerror = el.onloadedmetadata = null;
      if (tlAudioEl === el) { tlAudioEl = null; tlAudioId = null; }
      if (seq === tlSpeakSeq) resetListenBtn();
    };
    var fail = function () {
      if (done) return;
      done = true;
      if (guard) { clearTimeout(guard); guard = null; }
      el.onended = el.onerror = el.onloadedmetadata = null;
      try { el.pause(); } catch (e) {}
      if (tlAudioEl === el) { tlAudioEl = null; tlAudioId = null; }
      ttsFallback(it, L, r, seq);
    };
    el.preload = 'auto';
    el.src = tlAudioUrl(it.id);
    try { el.playbackRate = r; } catch (e) {}
    tlAudioEl = el; tlAudioId = it.id;
    el.onended = finish;
    el.onerror = fail;
    el.onloadedmetadata = function () {
      var d = (isFinite(el.duration) && el.duration > 0) ? el.duration : 0;
      if (!d) return;
      if (guard) clearTimeout(guard);
      guard = setTimeout(function () { if (!done && seq === tlSpeakSeq && tlAudioEl === el) finish(); }, Math.round(d * 1000 / r) + 4000);
    };
    guard = setTimeout(function () { if (!done && el.readyState < 2) fail(); }, 8000);
    var p;
    try { p = el.play(); } catch (e) { fail(); return; }
    if (p && typeof p.then === 'function') {
      p.then(function () {}).catch(function (err) {
        var name = err && err.name;
        if (name === 'AbortError') return; /* 다음 클릭/화면 전환으로 중단됨 */
        fail();
      });
    }
  }

  /* ── 카드 1장 ── */
  function cardHtml(it, idx) {
    var L = langById(it.lang);
    var c = catById(it.cat);
    var locked = !isFree(it) && !isPro();
    var num = String(idx + 1).padStart(2, '0');
    var head = '<div class="lc-top">' +
        '<span class="lc-num">' + num + '</span>' +
        '<span class="lc-tag">' + esc(L.flag + ' ' + L.name) + '</span>' +
        '<span class="tl-badge tl-c-' + esc(it.cat) + '">' + c.emoji + ' ' + esc(c.name) + '</span>' +
        (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">맛보기 체험</span>') +
      '</div>';
    var body = '<p class="tl-text" lang="' + esc(L.tts) + '" translate="no">' + esc(it.text) + '</p>' +
      '<p class="tl-pron" translate="no">🔊 ' + esc(it.pron) + '</p>' +
      '<p class="tl-ko" translate="no">“' + esc(it.ko) + '”</p>' +
      '<div class="tl-tip"><b>💡 여행 팁</b>' + esc(it.tip) + '</div>';
    var acts = locked ? '' :
      '<div class="lc-actions">' +
        '<button type="button" class="act listen" data-tl-play="1" data-rate="1" data-label="🔊 듣기 1.0x" aria-label="' + esc(it.text) + ' 듣기 1.0x">🔊 듣기 1.0x</button>' +
        '<button type="button" class="act slow" data-tl-play="1" data-rate="0.8" data-label="🐢 0.8x" aria-label="' + esc(it.text) + ' 천천히 듣기 0.8x">🐢 0.8x</button>' +
      '</div>';
    var veil = locked ? '<div class="lock-veil"><p>🔒 이 여행 한 줄은 Pro에서 열려요</p><button type="button" data-tl-unlock="1">Pro 보기</button></div>' : '';
    return '<article class="line-card tl-card' + (locked ? ' locked' : '') + '" data-id="' + esc(it.id) + '" data-lang="' + esc(it.lang) + '" data-cat="' + esc(it.cat) + '">' + head + body + acts + veil + '</article>';
  }

  function openTlPaywall() {
    if (typeof openPaywall === 'function') openPaywall('travelLines');
    else if (typeof toast === 'function') toast('이 여행 한 줄은 Pro에서 열려요');
  }

  /* ── 목록 렌더 ── */
  function renderTravelLines() {
    if (!view) return;
    var sc = $('tlScroll');
    if (!sc) return;
    if (!data() || !items().length) {
      renderChips();
      sc.innerHTML = '<p class="tl-state">🧳 여행 실전 한 줄 400을 불러오는 중이에요…</p>';
      return;
    }
    renderChips();
    var list = filtered();
    var total = items().length;
    var freeN = 0;
    items().forEach(function (x) { if (isFree(x)) freeN++; });

    var guide = '<div class="tl-guide">' +
        '<div class="tl-guide-t">🧳 언제 쓰는 한 줄인가요?</div>' +
        '<ul class="tl-guide-list">' +
          CATS.map(function (c) {
            return '<li><b>' + c.emoji + ' ' + esc(c.name) + '</b><span>' + esc(c.desc) + '</span></li>';
          }).join('') +
        '</ul>' +
      '</div>';

    var intro = document.createElement('div');
    intro.className = 'pack-intro tl-intro';
    intro.innerHTML =
      '<div class="pack-intro-top">' +
        '<span class="pack-intro-ico pat-intro-ico tl-intro-ico">🧳</span>' +
        '<div class="pack-intro-txt">' +
          '<b>여행 실전 한 줄 400 — 공항에서 비상 순간까지</b>' +
          '<span class="tutor-tag">10개 언어 × 40줄 = 400개 · 5상황 × 8줄</span>' +
        '</div>' +
        '<span class="pack-intro-cnt" id="tlCnt">' + count(list.length) + '개</span>' +
      '</div>' +
      '<p class="pack-intro-desc">해외여행에서 공항·입국·택시·환전·비상 순간에 바로 꺼내 쓰는 현지어 한 줄 400개. 카드마다 쉬운 한글 발음과 한국어 뜻, 상황 팁이 있어요. 언어마다 각 상황 첫 1줄(총 ' + freeN + '개)은 맛보기 체험 · 나머지 ' + count(total - freeN) + '개는 Pro.</p>' +
      guide;

    var frag = document.createDocumentFragment();
    frag.appendChild(intro);
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'voc-state-card';
      empty.innerHTML = '<span class="voc-state-ico">🔍</span><b>조건에 맞는 여행 한 줄이 없어요</b><p>다른 언어·상황을 고르거나 검색어를 지워 보세요</p>';
      frag.appendChild(empty);
    } else {
      var html = '';
      for (var i = 0; i < list.length; i++) html += cardHtml(list[i], i);
      var wrap = document.createElement('div');
      wrap.innerHTML = html;
      while (wrap.firstChild) frag.appendChild(wrap.firstChild);
    }

    var cta = document.createElement('div');
    cta.className = 'pack-cta';
    cta.innerHTML =
      '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
      '<h3>여행 실전 한 줄 400, 전부 열어볼까요?</h3>' +
      '<p>10개 언어 × 40줄 = 400개 (' + freeN + '개 맛보기 체험 / ' + count(total - freeN) + '개 Pro)<br>공항·입국·택시·환전·비상 + 쉬운 한글 발음·뜻·상황 팁·🔊 1.0x/🐢 0.8x 듣기</p>' +
      '<button type="button" id="tlCtaBtn">Pro 월 ₩9,900으로 열기</button>';
    frag.appendChild(cta);

    sc.innerHTML = '';
    sc.appendChild(frag);
    var cbtn = $('tlCtaBtn');
    if (cbtn) cbtn.addEventListener('click', openTlPaywall);
    try { sc.scrollTop = 0; } catch (e) {}

    var sub = $('tlSubtitle');
    if (sub) {
      var parts = [];
      parts.push(tlLang === 'all' ? '10개 언어' : langById(tlLang).flag + ' ' + langById(tlLang).name);
      if (tlCat !== 'all') parts.push(catById(tlCat).name);
      parts.push(count(list.length) + '개');
      sub.textContent = parts.join(' · ');
    }
    var chip = $('tlChip');
    if (chip) chip.textContent = (tlLang === 'all' && tlCat === 'all' && !norm(tlQuery)) ? '맛보기 ' + freeN + '개' : count(list.length) + '개';
    var clear = $('tlSearchClear');
    if (clear) clear.hidden = !tlQuery;
  }

  /* ── 화면 열기/닫기 ── */
  function openTravelLines() {
    if (typeof stopTimer === 'function') stopTimer();
    if (typeof stopSpeech === 'function') stopSpeech();
    if (typeof stopListening === 'function') stopListening();
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    tlSpeakSeq++;
    stopTlAudio();
    resetListenBtn();
    if (!view) mountView();
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    renderTravelLines();
    ensureData(function () { if (view && !view.hidden) renderTravelLines(); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideTravelLines() {
    if (!view) return;
    view.hidden = true;
    tlSpeakSeq++;
    stopTlAudio();
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function onScrollClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var play = t.closest('[data-tl-play]');
    if (play) {
      e.stopPropagation();
      var art = play.closest('.tl-card');
      var id = art && art.getAttribute('data-id');
      var it = null, arr = items();
      for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { it = arr[i]; break; }
      if (it) speakItem(it, langById(it.lang), parseFloat(play.getAttribute('data-rate')) || 1, play);
      return;
    }
    var unlock = t.closest('[data-tl-unlock]');
    if (unlock) { e.stopPropagation(); openTlPaywall(); return; }
    var card = t.closest('.tl-card');
    if (card && card.classList.contains('locked')) { openTlPaywall(); return; }
  }

  function wire() {
    var back = $('tlBackBtn');
    if (back) back.addEventListener('click', function () {
      hideTravelLines();
      if (typeof showHome === 'function') showHome();
    });

    var langTabs = $('tlLangTabs');
    if (langTabs) langTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.dataset.lang || 'all';
      if (v === tlLang) return;
      tlLang = v;
      renderTravelLines();
    });
    var catTabs = $('tlCatTabs');
    if (catTabs) catTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
      if (!b) return;
      var v = b.dataset.cat || 'all';
      if (v === tlCat) return;
      tlCat = v;
      renderTravelLines();
    });

    var sc = $('tlScroll');
    if (sc) sc.addEventListener('click', onScrollClick);

    var inp = $('tlSearchInput');
    if (inp) {
      inp.addEventListener('input', function () {
        clearTimeout(tlSearchTimer);
        tlSearchTimer = setTimeout(function () {
          tlQuery = inp.value || '';
          if (view && !view.hidden) renderTravelLines();
        }, 150);
      });
    }
    var clear = $('tlSearchClear');
    if (clear) clear.addEventListener('click', function () {
      var i2 = $('tlSearchInput');
      if (i2) { i2.value = ''; i2.focus(); }
      tlQuery = '';
      renderTravelLines();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideTravelLines();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈·유머·직역 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideTravelLines(); return; }
        }
      });
      for (var i = 0; i < OTHER_VIEWS.length; i++) {
        var n = $(OTHER_VIEWS[i]);
        if (n) mo.observe(n, { attributes: true, attributeFilter: ['hidden'] });
      }
    }
  }

  /* ── 초기화 ── */
  injectCss();
  mountView();
  mountBanner();
  wire();

  window.__malpopTravelLines = {
    LANGS: LANGS,
    CATS: CATS,
    ensureData: ensureData,
    items: items,
    openTravelLines: openTravelLines,
    hideTravelLines: hideTravelLines,
    render: renderTravelLines,
    getState: function () { return { lang: tlLang, cat: tlCat, query: tlQuery, filtered: filtered().length, loaded: items().length, playing: tlAudioId || null }; },
    setFilter: function (lang, cat) {
      if (typeof lang === 'string') tlLang = lang;
      if (typeof cat === 'string') tlCat = cat;
    },
    setQuery: function (q) { tlQuery = String(q == null ? '' : q); }
  };
})();
