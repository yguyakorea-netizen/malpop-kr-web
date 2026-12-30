/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🎭 눈치·온도 3단계 슬라이더 100세트 · tone-slider-ui.js (v1.0 · 2026-12-27)
   · 데이터: tone-slider-data.js (window.MALPOP_KR_TONE) — 10개 언어 × 10세트 = 100세트
   · 화면: index.html 의 #toneMount 안에 #viewTone(드로어)를 그리고, 홈에 배너를 끼운다
   · 10개 언어 칩 + 분류 칩(전체 / 인사 / 감사 / 사과 / 부탁·요청 / 카페 / 식당 / 길 묻기 / 초대·약속 / 거절 / 직장·업무)
   · 카드마다 🔥 캐주얼 ↔ 🙂 정중 ↔ 🎩 격식 3단계 슬라이더(input[type=range] + 단계 버튼)
     → 움직이면 원어 문장 · 발음 · 같은 온도의 한국어 대응 표현이 함께 바뀐다 · 🔊 현재 온도로 듣기(MalPopTTS)
   · 맛보기 = 언어별 첫 2세트(총 20세트) · 나머지 80세트는 Pro 잠금 → 탭하면 기존 페이월(openPaywall('tone'))
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 로드 순서: index.html(인라인) → tts.js → data-*.js → … → business-pack-ui.js → tone-slider-data.js → 이 파일
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA = window.MALPOP_KR_TONE;
  if (!DATA || !Array.isArray(DATA.items) || !DATA.items.length) {
    try { console.warn('[tone-slider] data missing — tone-slider-data.js 를 먼저 불러 주세요'); } catch (e) {}
    return;
  }

  var ITEMS = DATA.items;
  var LANGS = DATA.langs || [];
  var CATS = DATA.categories || [];
  var STAGES = DATA.stages || [
    { id: 'casual', emoji: '🔥', name: '캐주얼', desc: '친구·또래' },
    { id: 'polite', emoji: '🙂', name: '정중', desc: '가게·동료·모르는 사람' },
    { id: 'formal', emoji: '🎩', name: '격식', desc: '윗사람·호텔·이메일' }
  ];
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack'];

  var tsLang = 'all';          // 'all' | lang id
  var tsCat = 'all';           // 'all' | category id
  var tsStage = {};            // id → 0|1|2 (한 카드의 현재 온도 · 기본 1 = 정중)
  var tsPlayingBtn = null;
  var tsSpeakSeq = 0;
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
  function langById(id) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === id) return LANGS[i];
    return { id: id, flag: '🌍', name: id, region: '', tts: 'en-US' };
  }
  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return { id: id, emoji: '🎭', name: id };
  }
  function stageSafe(idx) {
    idx = Number(idx);
    if (!(idx >= 0 && idx < STAGES.length)) return 1;
    return idx;
  }

  /* ── CSS (index.html 은 건드리지 않고 여기서 한 번만 주입) ── */
  function injectCss() {
    if ($('toneSliderStyle')) return;
    var st = document.createElement('style');
    st.id = 'toneSliderStyle';
    st.textContent = [
      '#toneMount{display:block}',
      '.ts-view .pack-top{padding-bottom:6px}',
      '#tsLangTabs,#tsCatTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '#tsCatTabs{row-gap:5px}',
      '.ts-intro .pack-intro-ico{background:#EFE3FA;color:#6A3FA0}',
      '.ts-card{transition:border-color .12s ease}',
      '.ts-card.locked{cursor:pointer}',
      '.ts-badge{font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;white-space:nowrap;background:#EFE3FA;color:#6A3FA0}',
      '.ts-sit{font-size:13px;font-weight:800;color:var(--ink);line-height:1.45;overflow-wrap:anywhere}',
      '.ts-lab{display:inline-block;font-size:10.5px;font-weight:800;color:var(--ink-3);background:var(--bg-2);padding:1px 7px;border-radius:999px;margin-right:5px;vertical-align:1px}',
      '.ts-ctl{margin-top:9px}',
      '.ts-stage-btns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}',
      '.ts-stage-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;min-height:34px;padding:4px 4px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-size:11.5px;font-weight:800;color:var(--ink-2);white-space:nowrap}',
      '.ts-stage-btn.on{background:var(--ink);border-color:var(--ink);color:#FFF4E8}',
      '.ts-stage-btn[data-stage="0"].on{background:#B4590A;border-color:#B4590A}',
      '.ts-stage-btn[data-stage="2"].on{background:#3A2B6E;border-color:#3A2B6E}',
      '.ts-range{-webkit-appearance:none;appearance:none;display:block;width:100%;height:26px;margin:4px 0 0;background:transparent;cursor:pointer;accent-color:var(--coral)}',
      '.ts-range::-webkit-slider-runnable-track{height:8px;border-radius:999px;background:linear-gradient(90deg,#F3C27A 0%,#9FD8C0 50%,#A9B8E8 100%)}',
      '.ts-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:26px;height:26px;border-radius:50%;background:#fff;border:3px solid var(--coral-cta);margin-top:-9px;box-shadow:0 4px 10px -5px rgba(201,62,41,.7)}',
      '.ts-range::-moz-range-track{height:8px;border-radius:999px;background:linear-gradient(90deg,#F3C27A 0%,#9FD8C0 50%,#A9B8E8 100%)}',
      '.ts-range::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#fff;border:3px solid var(--coral-cta)}',
      '.ts-range:focus-visible{outline:2px solid var(--coral);outline-offset:2px}',
      '.ts-ticks{display:flex;justify-content:space-between;gap:4px;font-size:10px;font-weight:700;color:var(--ink-3);padding:0 2px}',
      '.ts-now{margin-top:8px;background:linear-gradient(150deg,#F6F0FC 0%,#FFFFFF 84%);border:1px solid #DCC8F2;border-radius:14px;padding:10px 11px}',
      '.ts-now-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap;row-gap:3px;margin-bottom:4px}',
      '.ts-now-badge{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#6A3FA0;color:#fff;white-space:nowrap}',
      '.ts-now-desc{font-size:11px;font-weight:700;color:var(--ink-3)}',
      '.ts-text{font-size:19px;font-weight:800;line-height:1.32;letter-spacing:-.01em;color:var(--ink);overflow-wrap:anywhere}',
      '.ts-rom{font-size:12.5px;font-weight:700;color:#6A3FA0;margin-top:3px;overflow-wrap:anywhere}',
      '.ts-ko{font-size:13px;font-weight:700;color:var(--ink-2);line-height:1.45;margin-top:5px;overflow-wrap:anywhere}',
      '.ts-listen{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:38px;margin-top:9px;padding:7px 13px;border-radius:12px;background:#EFE3FA;border:1px solid #DCC8F2;color:#5A338C;font-size:12.5px;font-weight:800}',
      '.ts-listen.playing{background:#6A3FA0;color:#fff;border-color:#6A3FA0}',
      '.ts-listen:focus-visible{outline:2px solid var(--coral);outline-offset:2px}',
      '.ts-vibe{margin-top:8px;font-size:12px;color:#6B4B14;line-height:1.45;padding:8px 10px;background:#FFF7E3;border:1px solid var(--sand-line);border-radius:12px;overflow-wrap:anywhere}',
      '.ts-vibe b{color:var(--sand-ink)}',
      '.ts-locked-demo{margin-top:9px;background:var(--bg-2);border:1px solid var(--line);border-radius:14px;padding:10px 11px}',
      '.ts-card.locked .ts-locked-demo{filter:blur(5px);opacity:.5;user-select:none;pointer-events:none}',
      '.ts-card.locked .lock-veil p{font-size:12px}',
      '.quiz-banner.ts-banner{background:linear-gradient(120deg,#F4ECFB 0%,#FFFFFF 62%);border-color:#DCC8F2;margin-top:8px}',
      '.quiz-banner.ts-banner .qb-ico{background:#EFE3FA;color:#6A3FA0}',
      '.quiz-banner.ts-banner .qb-badge{background:#6A3FA0}',
      '.quiz-banner.ts-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.ts-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  #tsLangTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #tsCatTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px 6px;overflow-x:visible}',
      '  #tsLangTabs .ctab,#tsCatTabs .mtab{justify-content:center;min-width:0;width:100%;overflow:hidden}',
      '  #tsScroll{align-items:start}',
      '  #tsLangTabs .ctab{font-size:12px;padding:8px 8px}',
      '  #tsCatTabs .mtab{font-size:11px;padding:5px 8px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #toneMount 안에 #viewTone 을 그린다 ── */
  function mountView() {
    if ($('viewTone')) { view = $('viewTone'); return; }
    var host = $('toneMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toneMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewTone" class="pack culture-view ts-view" hidden aria-label="눈치·온도 3단계 슬라이더 100세트">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="tsBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🎭 눈치·온도 3단계 슬라이더 100</b><span id="tsSubtitle">10개 언어 × 10세트 · 캐주얼 ↔ 정중 ↔ 격식</span></div>' +
          '<span class="free-chip" id="tsChip">맛보기 20세트</span>' +
        '</header>' +
        '<div class="ctabs" id="tsLangTabs" role="tablist" aria-label="언어 선택"></div>' +
        '<div class="mtabs" id="tsCatTabs" role="tablist" aria-label="상황 분류"></div>' +
        '<div class="pack-scroll" id="tsScroll"></div>' +
      '</section>';
    view = $('viewTone');
  }

  /* ── 홈 배너: 비즈니스 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('toneBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner ts-banner';
    btn.id = 'toneBanner';
    btn.setAttribute('aria-label', '눈치·온도 3단계 슬라이더 100세트 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">🎭</span>' +
      '<span class="qb-txt">' +
        '<b>눈치·온도 3단계 슬라이더 100 <span class="qb-badge">10개 언어</span></b>' +
        '<small>🔥 캐주얼 ↔ 🙂 정중 ↔ 🎩 격식 · 언어별 2세트 맛보기 · 슬라이더로 눈치 보기</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openTone);
    var anchor = $('businessPackBanner') || $('travelKitBanner') || $('mistakesBanner') || $('humorBanner') || $('songsMount') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 필터 계산 ── */
  function langCount(langId) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (langId !== 'all' && it.lang !== langId) continue;
      if (tsCat !== 'all' && it.category !== tsCat) continue;
      n++;
    }
    return n;
  }
  function catCount(catId) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (catId !== 'all' && it.category !== catId) continue;
      if (tsLang !== 'all' && it.lang !== tsLang) continue;
      n++;
    }
    return n;
  }
  function filtered() {
    return ITEMS.filter(function (it) {
      return (tsLang === 'all' || it.lang === tsLang) && (tsCat === 'all' || it.category === tsCat);
    });
  }

  /* ── 칩 렌더 ── */
  function renderChips() {
    var langTabs = $('tsLangTabs');
    if (langTabs) {
      var html = '<button type="button" class="ctab' + (tsLang === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (tsLang === 'all' ? 'true' : 'false') + '" data-lang="all">전체 <span class="ctab-n">' + count(langCount('all')) + '</span></button>';
      for (var i = 0; i < LANGS.length; i++) {
        var L = LANGS[i];
        var on = tsLang === L.id;
        html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(L.id) + '" title="' + esc(L.region || L.name) + '">' + esc(L.flag + ' ' + L.name) + ' <span class="ctab-n">' + count(langCount(L.id)) + '</span></button>';
      }
      langTabs.innerHTML = html;
    }
    var catTabs = $('tsCatTabs');
    if (catTabs) {
      var html2 = '<button type="button" class="mtab' + (tsCat === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (tsCat === 'all' ? 'true' : 'false') + '" data-cat="all">전체 <span class="mt-n">' + count(catCount('all')) + '</span></button>';
      for (var j = 0; j < CATS.length; j++) {
        var c = CATS[j];
        var on2 = tsCat === c.id;
        html2 += '<button type="button" class="mtab' + (on2 ? ' on' : '') + '" role="tab" aria-selected="' + (on2 ? 'true' : 'false') + '" data-cat="' + esc(c.id) + '">' + (c.emoji || '🎭') + ' ' + esc(c.name) + ' <span class="mt-n">' + count(catCount(c.id)) + '</span></button>';
      }
      catTabs.innerHTML = html2;
    }
  }

  /* ── 카드 1장 ── */
  function buildCard(it, idx) {
    var L = langById(it.lang);
    var c = catById(it.category);
    var locked = !it.free_sample && window.APP_IS_PRO !== true;

    var art = document.createElement('article');
    art.className = 'line-card ts-card' + (locked ? ' locked' : '');
    art.dataset.id = it.id;
    art.dataset.lang = it.lang;
    art.dataset.cat = it.category;

    if (locked) {
      var demo = it.polite || it.casual || it.formal || { text: '', rom: '', ko: '' };
      art.innerHTML =
        '<div class="lc-top">' +
          '<span class="lc-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
          '<span class="lc-tag">' + esc(L.flag + ' ' + L.name) + '</span>' +
          '<span class="ts-badge">' + (c.emoji || '🎭') + ' ' + esc(c.name) + '</span>' +
          '<span class="lc-pro">🔒 Pro</span>' +
        '</div>' +
        '<p class="ts-sit"><span class="ts-lab">이럴 때</span>' + esc(it.situation_ko) + '</p>' +
        '<div class="ts-locked-demo" aria-hidden="true">' +
          '<p class="ts-text" lang="' + esc(L.tts) + '" translate="no">' + esc(demo.text) + '</p>' +
          (demo.rom ? '<p class="ts-rom" translate="no">🔊 ' + esc(demo.rom) + '</p>' : '') +
          '<p class="ts-ko" translate="no">“' + esc(demo.ko) + '”</p>' +
        '</div>' +
        '<div class="lock-veil"><p>🔒 이 온도 세트는 Pro에서 열려요</p><button type="button" class="ts-unlock-btn">Pro 보기</button></div>';
      art.addEventListener('click', function () { openTsPaywall(); });
      return art;
    }

    var cur = stageSafe(tsStage[it.id]);
    tsStage[it.id] = cur;
    var curStage = STAGES[cur];
    var curSay = it[curStage.id] || { text: '', rom: '', ko: '' };

    var btns = '';
    for (var i = 0; i < STAGES.length; i++) {
      btns += '<button type="button" class="ts-stage-btn' + (i === cur ? ' on' : '') + '" data-stage="' + i + '" aria-pressed="' + (i === cur ? 'true' : 'false') + '">' + STAGES[i].emoji + ' ' + esc(STAGES[i].name) + '</button>';
    }

    art.innerHTML =
      '<div class="lc-top">' +
        '<span class="lc-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
        '<span class="lc-tag">' + esc(L.flag + ' ' + L.name) + '</span>' +
        '<span class="ts-badge">' + (c.emoji || '🎭') + ' ' + esc(c.name) + '</span>' +
        '<span class="lc-free">맛보기 체험</span>' +
      '</div>' +
      '<p class="ts-sit"><span class="ts-lab">이럴 때</span>' + esc(it.situation_ko) + '</p>' +
      '<div class="ts-ctl">' +
        '<div class="ts-stage-btns" role="group" aria-label="온도 3단계">' + btns + '</div>' +
        '<input type="range" class="ts-range" min="0" max="' + (STAGES.length - 1) + '" step="1" value="' + cur + '" aria-label="온도 3단계 슬라이더 — ' + esc(it.situation_ko) + '" aria-valuetext="' + esc(curStage.name) + '">' +
        '<div class="ts-ticks" aria-hidden="true">' + STAGES.map(function (s) { return '<span>' + esc(s.desc || s.name) + '</span>'; }).join('') + '</div>' +
        '<div class="ts-now">' +
          '<div class="ts-now-head"><span class="ts-now-badge">' + curStage.emoji + ' ' + esc(curStage.name) + '</span><span class="ts-now-desc">' + esc(curStage.desc || '') + '</span></div>' +
          '<p class="ts-text" lang="' + esc(L.tts) + '" translate="no">' + esc(curSay.text) + '</p>' +
          (curSay.rom ? '<p class="ts-rom" translate="no">🔊 ' + esc(curSay.rom) + '</p>' : '') +
          '<p class="ts-ko" translate="no">“' + esc(curSay.ko) + '”</p>' +
          '<button type="button" class="ts-listen" aria-label="현재 온도의 표현 듣기">🔊 이 온도로 듣기</button>' +
        '</div>' +
        '<p class="ts-vibe"><b>👃 눈치 포인트</b> ' + esc(it.vibe_note_ko) + '</p>' +
      '</div>';

    var range = art.querySelector('.ts-range');
    var onlyBtns = art.querySelectorAll('.ts-stage-btn');
    var badge = art.querySelector('.ts-now-badge');
    var desc = art.querySelector('.ts-now-desc');
    var txt = art.querySelector('.ts-text');
    var rom = art.querySelector('.ts-rom');
    var ko = art.querySelector('.ts-ko');
    var lbtn = art.querySelector('.ts-listen');

    function applyStage(idx2, speak) {
      idx2 = stageSafe(idx2);
      tsStage[it.id] = idx2;
      var s = STAGES[idx2];
      var say = it[s.id] || { text: '', rom: '', ko: '' };
      if (range) { range.value = String(idx2); range.setAttribute('aria-valuetext', s.name); }
      for (var k = 0; k < onlyBtns.length; k++) {
        var on = Number(onlyBtns[k].dataset.stage) === idx2;
        onlyBtns[k].classList.toggle('on', on);
        onlyBtns[k].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (badge) badge.textContent = s.emoji + ' ' + s.name;
      if (desc) desc.textContent = s.desc || '';
      if (txt) txt.textContent = say.text;
      if (ko) ko.textContent = '“' + say.ko + '”';
      if (say.rom) {
        if (!rom) {
          rom = document.createElement('p');
          rom.className = 'ts-rom';
          rom.setAttribute('translate', 'no');
          if (txt && txt.parentNode) txt.parentNode.insertBefore(rom, txt.nextSibling);
        }
        rom.textContent = '🔊 ' + say.rom;
        rom.hidden = false;
      } else if (rom) {
        rom.hidden = true;
      }
      if (speak) speakCurrent();
    }
    function speakCurrent() {
      var s = STAGES[stageSafe(tsStage[it.id])];
      var say = it[s.id] || { text: '', rom: '', ko: '' };
      speakText(say.text, L, lbtn, s.emoji + ' ' + s.name);
    }

    if (range) {
      range.addEventListener('input', function () { applyStage(range.value, false); });
      range.addEventListener('change', function () { applyStage(range.value, false); });
    }
    art.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ts-stage-btn') : null;
      if (!b) return;
      applyStage(b.dataset.stage, false);
    });
    if (lbtn) lbtn.addEventListener('click', function (e) { e.stopPropagation(); speakCurrent(); });
    return art;
  }

  function openTsPaywall() {
    if (typeof openPaywall === 'function') openPaywall('tone');
    else if (typeof toast === 'function') toast('이 온도 세트는 Pro에서 열려요');
  }

  /* ── 🔊 현재 온도의 표현 듣기 (MalPopTTS) ── */
  function resetListenBtn() {
    if (tsPlayingBtn) {
      tsPlayingBtn.classList.remove('playing');
      tsPlayingBtn.textContent = '🔊 이 온도로 듣기';
      tsPlayingBtn = null;
    }
  }
  function speakText(text, L, btn, stageName) {
    if (!text) return;
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetListenBtn();
    tsPlayingBtn = btn;
    var seq = ++tsSpeakSeq;
    if (btn) {
      btn.classList.add('playing');
      btn.textContent = '🔊 재생 중…';
    }
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: text, lang: L.tts, rate: 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== tsSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== tsSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }

  /* ── 목록 렌더 ── */
  function renderTone() {
    if (!view) return;
    renderChips();
    var sc = $('tsScroll');
    if (!sc) return;
    var list = filtered();

    var intro = document.createElement('div');
    intro.className = 'pack-intro ts-intro';
    intro.innerHTML =
      '<div class="pack-intro-top">' +
        '<span class="pack-intro-ico pat-intro-ico ts-intro-ico">🎭</span>' +
        '<div class="pack-intro-txt">' +
          '<b>눈치·온도 3단계 슬라이더 100세트 — 같은 말도 온도가 바뀐다</b>' +
          '<span class="tutor-tag">🇺🇸🇯🇵🇨🇳🇪🇸🇫🇷🇩🇪🇻🇳🇹🇭🇮🇩🇵🇹 10개 언어 × 10세트</span>' +
        '</div>' +
        '<span class="pack-intro-cnt" id="tsCnt">' + count(list.length) + '세트</span>' +
      '</div>' +
      '<p class="pack-intro-desc">슬라이더를 움직이면 같은 상황의 말투가 🔥 캐주얼 → 🙂 정중 → 🎩 격식으로 바뀌어요. 언어별 첫 2세트(총 20세트) 맛보기 · 나머지 80세트 Pro.</p>';

    var frag = document.createDocumentFragment();
    frag.appendChild(intro);
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'voc-state-card';
      empty.innerHTML = '<span class="voc-state-ico">🔍</span><b>조건에 맞는 온도 세트가 없어요</b><p>다른 언어나 분류를 골라 보세요</p>';
      frag.appendChild(empty);
    } else {
      for (var i = 0; i < list.length; i++) frag.appendChild(buildCard(list[i], i));
    }

    var cta = document.createElement('div');
    cta.className = 'pack-cta';
    cta.innerHTML =
      '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
      '<h3>눈치·온도 3단계 슬라이더 100세트, 전부 열어볼까요?</h3>' +
      '<p>10개 언어 × 10세트 · 언어별 첫 2세트 맛보기 체험 20세트<br>Pro는 나머지 80세트 전체 + 🔥 캐주얼 ↔ 🙂 정중 ↔ 🎩 격식 + 👃 눈치 포인트·🔊 듣기</p>' +
      '<button type="button" id="tsCtaBtn">Pro 월 ₩9,900으로 열기</button>';
    frag.appendChild(cta);

    sc.innerHTML = '';
    sc.appendChild(frag);
    var cbtn = $('tsCtaBtn');
    if (cbtn) cbtn.addEventListener('click', openTsPaywall);
    try { sc.scrollTop = 0; } catch (e) {}

    var sub = $('tsSubtitle');
    if (sub) {
      var parts = [];
      if (tsLang === 'all') parts.push('10개 언어'); else parts.push(langById(tsLang).flag + ' ' + langById(tsLang).name);
      if (tsCat !== 'all') parts.push(catById(tsCat).name);
      parts.push(count(list.length) + '세트');
      sub.textContent = parts.join(' · ');
    }
    var chip = $('tsChip');
    if (chip) chip.textContent = (tsLang === 'all' && tsCat === 'all') ? '맛보기 20세트' : count(list.length) + '세트';
  }

  /* ── 화면 열기/닫기 ── */
  function openTone() {
    if (typeof stopTimer === 'function') stopTimer();
    if (typeof stopSpeech === 'function') stopSpeech();
    if (typeof stopListening === 'function') stopListening();
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    resetListenBtn();
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    renderTone();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideTone() {
    if (!view) return;
    view.hidden = true;
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('tsBackBtn');
    if (back) back.addEventListener('click', function () {
      hideTone();
      if (typeof showHome === 'function') showHome();
    });

    var langTabs = $('tsLangTabs');
    if (langTabs) langTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.dataset.lang || 'all';
      if (v === tsLang) return;
      tsLang = v;
      renderTone();
    });
    var catTabs = $('tsCatTabs');
    if (catTabs) catTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
      if (!b) return;
      var v = b.dataset.cat || 'all';
      if (v === tsCat) return;
      tsCat = v;
      renderTone();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideTone();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈·유머·직역·비즈니스 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideTone(); return; }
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

  window.__malpopTone = {
    ITEMS: ITEMS,
    LANGS: LANGS,
    CATS: CATS,
    STAGES: STAGES,
    openTone: openTone,
    hideTone: hideTone,
    renderTone: renderTone,
    getState: function () { return { lang: tsLang, cat: tsCat, filtered: filtered().length, stages: tsStage }; },
    setFilter: function (lang, cat) {
      if (typeof lang === 'string') tsLang = lang;
      if (typeof cat === 'string') tsCat = cat;
      renderTone();
    }
  };
})();
