/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🎬 미드 실전 표현 600 · drama-ui.js (v1.0 · 2026-12-29)
   · 데이터: data-us-drama-600.js (window.MALPOP_KR_DRAMA) — 화면 첫 열기·검색 첫 열기 때 지연 로드(lazy chunk)
   · 6장르 × 100 = 600문장 (일상·시트콤 · 직장·오피스 · 연애·썸 · 갈등·응수 · 스릴러·범죄 · 코미디·리액션)
   · 카드: 영어 원문(en) + 쉬운 한글 발음(pron) + 자연스러운 한국어 뜻(ko) + 뉘앙스/상황 1줄 팁(tip)
   · 맛보기 체험 = 장르마다 앞 5개(총 30개) / 나머지 570개 Pro 잠금 → 탭하면 openPaywall('drama')
   · 장르 필터 · 화면 안 검색(영어·한국어 뜻·발음) · 20장씩 더 보기 · 🔊 1.0x / 🐢 0.8x TTS(en-US)
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 공개 API: window.__malpopDrama { openDrama, hideDrama, render, setFilter, ensureData, getState, items }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA_SRC = 'data-us-drama-600.js?v=1.0.0';
  var PAGE = 20;
  var TTS_LANG = 'en-US';
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewSrs', 'viewToneQuiz', 'viewConnectors'];

  var drCat = 'all';
  var drQuery = '';
  var drLimit = PAGE;
  var drLoadState = 'idle';   // idle | loading | ready | error
  var drQueue = [];
  var drPlayingBtn = null;
  var drSpeakSeq = 0;
  var drSearchTimer = null;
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
  function data() { return window.MALPOP_KR_DRAMA || null; }
  function items() { var D = data(); return (D && Array.isArray(D.items)) ? D.items : []; }
  function cats() {
    var D = data();
    return (D && Array.isArray(D.categories)) ? D.categories : [];
  }
  function catById(id) {
    var arr = cats();
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return { id: id, icon: '🎬', name: id, short: id, desc: '' };
  }
  function isPro() { return window.APP_IS_PRO === true; }
  function isFree(it) { return it && it.tier === 'sample'; }
  function itemById(id) {
    var arr = items();
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
  }
  function hay(it) {
    if (!it.__hay) it.__hay = norm([it.en, it.pron, it.ko, it.tip].join(' '));
    return it.__hay;
  }

  /* ── 지연 로드(lazy chunk) — 미드 화면 첫 열기 또는 통합 검색 첫 열기 때 불러온다 ── */
  function ensureData(cb) {
    if (data() && items().length) { drLoadState = 'ready'; if (cb) cb(true); return; }
    if (cb) drQueue.push(cb);
    if (drLoadState === 'loading') return;
    drLoadState = 'loading';
    var sc = document.createElement('script');
    sc.src = DATA_SRC;
    sc.async = true;
    sc.onload = function () {
      var ok = !!(data() && items().length);
      drLoadState = ok ? 'ready' : 'error';
      var q = drQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) {} }
      try { document.dispatchEvent(new CustomEvent('malpop:drama-ready', { detail: { ok: ok } })); } catch (e) {}
    };
    sc.onerror = function () {
      drLoadState = 'error';
      var q = drQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](false); } catch (e) {} }
      try { console.warn('[drama] data-us-drama-600.js load failed'); } catch (e) {}
    };
    (document.head || document.documentElement).appendChild(sc);
  }

  /* ── CSS (index.html 은 건드리지 않고 한 번만 주입) ── */
  function injectCss() {
    if ($('dramaStyle')) return;
    var st = document.createElement('style');
    st.id = 'dramaStyle';
    st.textContent = [
      '#dramaMount{display:block}',
      '.dr-view .pack-top{padding-bottom:6px}',
      '.dr-search{display:flex;align-items:center;gap:8px;margin:0 14px 8px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:0 6px 0 14px;height:44px;box-shadow:var(--shadow)}',
      '.dr-search-ico{flex:none;font-size:15px;line-height:1}',
      '.dr-search input{flex:1;min-width:0;border:0;background:none;font:inherit;font-size:13.5px;font-weight:600;color:var(--ink);outline:none;padding:0}',
      '.dr-search input::placeholder{color:var(--ink-3);font-weight:600}',
      '.dr-search-clear{flex:none;width:32px;height:32px;border-radius:50%;background:var(--bg-2);color:var(--ink-2);font-size:12px;font-weight:800;display:grid;place-items:center}',
      '#drCatTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '.dr-intro .pack-intro-ico{background:#FFE8E2;color:var(--coral-d)}',
      '.dr-guide{margin-top:8px;background:#FFF8E6;border:1px solid #F0D9A8;border-radius:14px;padding:10px 12px}',
      '.dr-guide-t{font-size:12.5px;font-weight:800;color:#7A5200;line-height:1.4}',
      '.dr-guide-list{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:4px}',
      '.dr-guide-list li{font-size:11.5px;font-weight:600;color:#6B4B14;line-height:1.45;display:flex;gap:5px;align-items:flex-start}',
      '.dr-guide-list li b{flex:none;font-weight:800;color:#7A5200}',
      '.dr-card{transition:border-color .12s ease}',
      '.dr-card.locked{cursor:pointer}',
      '.dr-badge{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;white-space:nowrap;background:var(--coral-soft);color:var(--coral-d)}',
      '.dr-badge.dr-c-sitcom{background:var(--coral-soft);color:var(--coral-d)}',
      '.dr-badge.dr-c-office{background:var(--sky);color:var(--sky-ink)}',
      '.dr-badge.dr-c-romance{background:#FFE3EE;color:#B8285A}',
      '.dr-badge.dr-c-clash{background:var(--sand);color:var(--sand-ink)}',
      '.dr-badge.dr-c-investigation{background:#EAE4FA;color:#5B3196}',
      '.dr-badge.dr-c-reaction{background:var(--mint);color:var(--mint-ink)}',
      '.dr-en{font-size:17.5px;font-weight:800;line-height:1.34;letter-spacing:-.01em;color:var(--ink);overflow-wrap:anywhere}',
      '.dr-pron{font-size:13px;font-weight:800;color:var(--coral-d);margin-top:5px;line-height:1.4;overflow-wrap:anywhere}',
      '.dr-ko{font-size:13.5px;font-weight:700;color:var(--ink-2);margin-top:5px;line-height:1.45;overflow-wrap:anywhere}',
      '.dr-tip{font-size:12px;color:#6B4B14;line-height:1.45;margin-top:8px;padding:8px 10px;background:#FFF7E3;border:1px solid var(--sand-line);border-radius:12px;overflow-wrap:anywhere}',
      '.dr-tip b{display:block;font-size:10.5px;font-weight:800;color:#8A5B00;margin-bottom:1px}',
      '.dr-card.locked .dr-en,.dr-card.locked .dr-pron,.dr-card.locked .dr-ko,.dr-card.locked .dr-tip{filter:blur(5.5px);opacity:.5;user-select:none;pointer-events:none}',
      '.dr-card.locked .lc-actions{display:none}',
      '.dr-card.locked .lock-veil p{font-size:12px}',
      '.dr-state{padding:26px 10px;text-align:center;font-size:13px;font-weight:600;color:var(--ink-2);line-height:1.55}',
      '.quiz-banner.dr-banner{background:linear-gradient(120deg,#FFEAF4 0%,#FFFFFF 62%);border-color:#F5C6DA;margin-top:8px}',
      '.quiz-banner.dr-banner .qb-ico{background:#FFE3EE;color:#B8285A}',
      '.quiz-banner.dr-banner .qb-badge{background:#C2336B}',
      '.quiz-banner.dr-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.dr-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  .dr-search{margin:0 36px 8px}',
      '  #drCatTabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #drCatTabs .mtab{justify-content:center;min-width:0;width:100%;overflow:hidden;font-size:11.5px;padding:5px 8px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #dramaMount 안에 #viewDrama 를 그린다 ── */
  function mountView() {
    if ($('viewDrama')) { view = $('viewDrama'); return; }
    var host = $('dramaMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'dramaMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewDrama" class="pack culture-view dr-view" hidden aria-label="미드 실전 표현 600">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="drBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🎬 미드 실전 표현 600</b><span id="drSubtitle">6장르 × 100문장 · 100% 오리지널 구어체</span></div>' +
          '<span class="free-chip" id="drChip">맛보기 30개</span>' +
        '</header>' +
        '<div class="dr-search">' +
          '<span class="dr-search-ico" aria-hidden="true">🔍</span>' +
          '<input id="drSearchInput" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="영어 · 한국어 뜻 · 발음으로 검색" aria-label="미드 표현 검색">' +
          '<button type="button" class="dr-search-clear" id="drSearchClear" aria-label="검색어 지우기" hidden>✕</button>' +
        '</div>' +
        '<div class="mtabs" id="drCatTabs" role="tablist" aria-label="장르 필터"></div>' +
        '<div class="pack-scroll" id="drScroll"></div>' +
      '</section>';
    view = $('viewDrama');
  }

  /* ── 홈 배너: 연결어 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('dramaBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner dr-banner';
    btn.id = 'dramaBanner';
    btn.setAttribute('aria-label', '미드 실전 표현 600개 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">🎬</span>' +
      '<span class="qb-txt">' +
        '<b>미드 실전 표현 600개 <span class="qb-badge">6장르</span></b>' +
        '<small>일상·직장·연애·갈등·스릴러·코미디 — 쉬운 한글 발음 · 뜻 · 뉘앙스 팁 · 30개 맛보기</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openDrama);
    var anchor = $('connectorsBanner') || $('businessPackBanner') || $('toneBanner') || $('travelKitBanner') || $('mistakesBanner') || $('humorBanner') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 필터 계산 ── */
  function matchQuery(it, q) {
    if (!q) return true;
    return hay(it).indexOf(q) !== -1;
  }
  function catCount(catId) {
    var n = 0, arr = items(), q = norm(drQuery);
    for (var i = 0; i < arr.length; i++) {
      if (catId !== 'all' && arr[i].cat !== catId) continue;
      if (!matchQuery(arr[i], q)) continue;
      n++;
    }
    return n;
  }
  function filtered() {
    var q = norm(drQuery);
    return items().filter(function (it) {
      return (drCat === 'all' || it.cat === drCat) && matchQuery(it, q);
    });
  }

  /* ── 장르 칩 렌더 ── */
  function renderChips() {
    var box = $('drCatTabs');
    if (!box) return;
    var cs = cats();
    var html = '<button type="button" class="mtab' + (drCat === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (drCat === 'all' ? 'true' : 'false') + '" data-cat="all">전체 <span class="mt-n">' + count(catCount('all')) + '</span></button>';
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i], on = drCat === c.id;
      html += '<button type="button" class="mtab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-cat="' + esc(c.id) + '">' + esc((c.icon || '🎬') + ' ' + (c.name || c.id)) + ' <span class="mt-n">' + count(catCount(c.id)) + '</span></button>';
    }
    box.innerHTML = html;
  }

  /* ── 🔊 듣기 (MalPopTTS · en-US · 1.0x / 0.8x) ── */
  function resetListenBtn() {
    if (drPlayingBtn) {
      drPlayingBtn.classList.remove('playing');
      drPlayingBtn.textContent = drPlayingBtn.getAttribute('data-label') || '🔊 듣기 1.0x';
      drPlayingBtn = null;
    }
  }
  function speakText(text, rate, btn) {
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetListenBtn();
    drPlayingBtn = btn;
    var seq = ++drSpeakSeq;
    var label = btn.textContent;
    btn.setAttribute('data-label', label);
    btn.classList.add('playing');
    btn.textContent = '🔊…';
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: text, lang: TTS_LANG, rate: rate || 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== drSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== drSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }

  /* ── 카드 1장 ── */
  function cardHtml(it, idx) {
    var c = catById(it.cat);
    var locked = !isFree(it) && !isPro();
    var num = String(idx + 1).padStart(2, '0');
    var head = '<div class="lc-top">' +
        '<span class="lc-num">' + num + '</span>' +
        '<span class="dr-badge dr-c-' + esc(it.cat) + '">' + esc((c.icon || '🎬') + ' ' + (c.name || it.cat)) + '</span>' +
        (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">맛보기 체험</span>') +
      '</div>';
    var body = '<p class="dr-en" lang="' + TTS_LANG + '" translate="no">' + esc(it.en) + '</p>' +
      '<p class="dr-pron" translate="no">🔊 ' + esc(it.pron) + '</p>' +
      '<p class="dr-ko" translate="no">“' + esc(it.ko) + '”</p>' +
      '<div class="dr-tip"><b>💡 뉘앙스 · 상황 팁</b>' + esc(it.tip) + '</div>';
    var acts = locked ? '' :
      '<div class="lc-actions">' +
        '<button type="button" class="act listen" data-dr-play="1" data-rate="1" data-label="🔊 듣기 1.0x" aria-label="' + esc(it.en) + ' 듣기 1.0x">🔊 듣기 1.0x</button>' +
        '<button type="button" class="act slow" data-dr-play="1" data-rate="0.8" data-label="🐢 0.8x" aria-label="' + esc(it.en) + ' 천천히 듣기 0.8x">🐢 0.8x</button>' +
      '</div>';
    var veil = locked ? '<div class="lock-veil"><p>🔒 이 미드 표현은 Pro에서 열려요</p><button type="button" data-dr-unlock="1">Pro 보기</button></div>' : '';
    return '<article class="line-card dr-card' + (locked ? ' locked' : '') + '" data-id="' + esc(it.id) + '" data-cat="' + esc(it.cat) + '">' + head + body + acts + veil + '</article>';
  }

  function openDrPaywall() {
    if (typeof openPaywall === 'function') openPaywall('drama');
    else if (typeof toast === 'function') toast('이 미드 표현은 Pro에서 열려요');
  }

  /* ── 목록 렌더 ── */
  function renderDrama() {
    if (!view) return;
    var sc = $('drScroll');
    if (!sc) return;
    if (!data() || !items().length) {
      renderChips();
      sc.innerHTML = '<p class="dr-state">🎬 미드 실전 표현 600을 불러오는 중이에요…</p>';
      return;
    }
    renderChips();
    var list = filtered();
    var total = items().length;
    var freeN = 0;
    items().forEach(function (x) { if (isFree(x)) freeN++; });
    var show = Math.min(list.length, drLimit);

    var guide = '<div class="dr-guide">' +
        '<div class="dr-guide-t">🎬 카드 읽는 법</div>' +
        '<ul class="dr-guide-list">' +
          '<li><b>🔊 한글 발음</b><span>실제 말할 때처럼 이어 읽은 소리예요 — 아니면 그냥 🎧로 들어 보세요.</span></li>' +
          '<li><b>“한국어 뜻”</b><span>직역이 아닌 미드에서 실제로 쓰는 말투로 옮겼어요.</span></li>' +
          '<li><b>💡 팁</b><span>언제, 어떤 뉘앙스로 쓰는지 한 줄 — 단어 뜻까지 챙겨요.</span></li>' +
        '</ul>' +
      '</div>';

    var intro = '<div class="pack-intro dr-intro">' +
        '<div class="pack-intro-top">' +
          '<span class="pack-intro-ico pat-intro-ico dr-intro-ico">🎬</span>' +
          '<div class="pack-intro-txt">' +
            '<b>미드 실전 표현 600 — 6장르 × 100문장</b>' +
            '<span class="tutor-tag">100% 오리지널 구어체 · 일상·직장·연애·갈등·스릴러·코미디</span>' +
          '</div>' +
          '<span class="pack-intro-cnt" id="drCnt">' + count(list.length) + '개</span>' +
        '</div>' +
        '<p class="pack-intro-desc">미드에서 매일 듣는 진짜 같은 한마디 600개. 장르마다 앞 5개(총 ' + freeN + '개)는 맛보기 체험 · 나머지 ' + count(total - freeN) + '개는 Pro. 카드마다 쉬운 한글 발음 · 자연스러운 한국어 뜻 · 뉘앙스 팁이 들어 있어요.</p>' +
        guide +
      '</div>';

    var html = intro;
    if (!list.length) {
      html += '<div class="voc-state-card"><span class="voc-state-ico">🔍</span><b>조건에 맞는 미드 표현이 없어요</b><p>다른 장르를 고르거나 검색어를 바꿔 보세요</p></div>';
    } else {
      for (var i = 0; i < show; i++) html += cardHtml(list[i], i);
      var rest = list.length - show;
      if (rest > 0) html += '<button type="button" class="more-btn dr-more-btn" id="drMoreBtn">더 보기 · ' + count(rest) + '개 남음</button>';
    }
    html += '<div class="pack-cta">' +
        '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
        '<h3>미드 실전 표현 600개, 전부 열어볼까요?</h3>' +
        '<p>6장르 × 100 = 600문장 (' + freeN + '개 맛보기 체험 / ' + count(total - freeN) + '개 Pro)<br>쉬운 한글 발음 · 자연스러운 뜻 · 뉘앙스 팁 · 🔊 1.0x / 🐢 0.8x 듣기</p>' +
        '<button type="button" id="drCtaBtn">Pro 월 ₩9,900으로 열기</button>' +
      '</div>';

    sc.innerHTML = html;
    var cbtn = $('drCtaBtn');
    if (cbtn) cbtn.addEventListener('click', openDrPaywall);
    try { sc.scrollTop = 0; } catch (e) {}

    var sub = $('drSubtitle');
    if (sub) {
      var parts = [];
      parts.push(drCat === 'all' ? '6장르' : (catById(drCat).icon + ' ' + catById(drCat).name));
      if (norm(drQuery)) parts.push('“' + drQuery.trim() + '” 검색');
      parts.push(count(list.length) + '개');
      sub.textContent = parts.join(' · ');
    }
    var chip = $('drChip');
    if (chip) chip.textContent = (drCat === 'all' && !norm(drQuery)) ? '맛보기 ' + freeN + '개' : count(list.length) + '개';
  }

  /* ── 화면 열기/닫기 ── */
  function openDrama() {
    if (typeof stopTimer === 'function') stopTimer();
    if (typeof stopSpeech === 'function') stopSpeech();
    if (typeof stopListening === 'function') stopListening();
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    resetListenBtn();
    drLimit = Math.max(drLimit, PAGE);
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    renderDrama();
    ensureData(function () { if (view && !view.hidden) renderDrama(); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideDrama() {
    if (!view) return;
    view.hidden = true;
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function applySearch(v) {
    drQuery = String(v == null ? '' : v);
    drLimit = PAGE;
    var clr = $('drSearchClear');
    if (clr) clr.hidden = !drQuery;
    renderDrama();
  }

  function wire() {
    var back = $('drBackBtn');
    if (back) back.addEventListener('click', function () {
      hideDrama();
      if (typeof showHome === 'function') showHome();
    });

    var catTabs = $('drCatTabs');
    if (catTabs) catTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
      if (!b) return;
      var v = b.dataset.cat || 'all';
      if (v === drCat) return;
      drCat = v;
      drLimit = PAGE;
      renderDrama();
    });

    var input = $('drSearchInput');
    if (input) {
      input.addEventListener('input', function () {
        clearTimeout(drSearchTimer);
        drSearchTimer = setTimeout(function () { applySearch(input.value); }, 120);
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); clearTimeout(drSearchTimer); applySearch(input.value); }
      });
    }
    var clearBtn = $('drSearchClear');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      var inp = $('drSearchInput');
      if (inp) { inp.value = ''; inp.focus(); }
      clearTimeout(drSearchTimer);
      applySearch('');
    });

    var sc = $('drScroll');
    if (sc) sc.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#drMoreBtn')) {
        drLimit += PAGE;
        renderDrama();
        return;
      }
      var play = t.closest('[data-dr-play]');
      if (play) {
        var card = play.closest('.dr-card');
        var it = card ? itemById(card.dataset.id) : null;
        if (it) speakText(it.en, parseFloat(play.getAttribute('data-rate')) || 1, play);
        return;
      }
      if (t.closest('[data-dr-unlock]') || t.closest('.dr-card.locked')) {
        openDrPaywall();
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideDrama();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈·유머·직역 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideDrama(); return; }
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

  window.__malpopDrama = {
    DATA_SRC: DATA_SRC,
    ensureData: ensureData,
    items: items,
    categories: cats,
    openDrama: openDrama,
    hideDrama: hideDrama,
    render: renderDrama,
    getState: function () { return { cat: drCat, query: drQuery, filtered: filtered().length, shown: Math.min(filtered().length, drLimit), loaded: items().length, loadState: drLoadState }; },
    setFilter: function (cat, query) {
      if (typeof cat === 'string') drCat = cat;
      if (typeof query === 'string') {
        drQuery = query;
        var inp = $('drSearchInput');
        if (inp) inp.value = query;
        var clr = $('drSearchClear');
        if (clr) clr.hidden = !query;
      }
      drLimit = PAGE;
    }
  };
})();
