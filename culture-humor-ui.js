/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 😂 나라별 유머·속뜻 100 · culture-humor-ui.js (v1.0 · 2026-12-27)
   · 데이터: culture-humor-data.js (window.MALPOP_CULTURE_HUMOR) — 10개국 × 10개 = 100개
   · 화면: index.html 의 #cultureHumorMount 안에 #viewHumor(드로어)를 그리고, 홈에 배너를 끼운다
   · 10개 언어 칩 + 유형 칩(전체 / 유머·드립 / 속뜻·완곡 / 말장난 / 문화 반전)
   · 카드 탭 → 속뜻·꿀팁·원어민 대화 열림 (다시 탭하면 접힘) · 🔊 원어 듣기(MalPopTTS)
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 로드 순서: index.html(인라인) → tts.js → data-*.js → … → vocab-ui.js → culture-humor-data.js → 이 파일
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA = window.MALPOP_CULTURE_HUMOR;
  if (!DATA || !Array.isArray(DATA.items) || !DATA.items.length) {
    try { console.warn('[culture-humor] data missing — culture-humor-data.js 를 먼저 불러 주세요'); } catch (e) {}
    return;
  }

  var ITEMS = DATA.items;
  var LANGS = DATA.langs || [];
  var TYPES = DATA.types || ['유머·드립', '속뜻·완곡', '말장난', '문화 반전'];
  var TYPE_META = {
    '유머·드립': { emoji: '🤣', cls: 'hm-t-1' },
    '속뜻·완곡': { emoji: '🙊', cls: 'hm-t-2' },
    '말장난':   { emoji: '🔁', cls: 'hm-t-3' },
    '문화 반전': { emoji: '🌍', cls: 'hm-t-4' }
  };
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz'];

  var hmLang = 'all';          // 'all' | lang id
  var hmType = 'all';          // 'all' | type name
  var hmOpen = {};             // id → true (펼친 카드 기억)
  var hmPlayingBtn = null;
  var hmSpeakSeq = 0;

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
  function typeMeta(t) { return TYPE_META[t] || { emoji: '😂', cls: 'hm-t-1' }; }

  /* ── CSS (index.html 은 건드리지 않고 여기서 한 번만 주입) ── */
  function injectCss() {
    if ($('cultureHumorStyle')) return;
    var st = document.createElement('style');
    st.id = 'cultureHumorStyle';
    st.textContent = [
      '#cultureHumorMount{display:block}',
      '.culture-view .pack-top{padding-bottom:6px}',
      '#humorLangTabs,#humorTypeTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '#humorTypeTabs{row-gap:5px}',
      '.hm-intro .hm-intro-ico{background:var(--sand);color:var(--sand-ink)}',
      '.hm-card{cursor:pointer;transition:border-color .12s ease,background .12s ease}',
      '.hm-card.open{border-color:var(--coral-line);background:linear-gradient(170deg,#FFF9F4 0%,#FFFFFF 58%)}',
      '.hm-reveal-btn:focus-visible,.hm-listen:focus-visible{outline:2px solid var(--coral);outline-offset:2px}',
      '.hm-type{font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;white-space:nowrap}',
      '.hm-t-1{background:var(--coral-soft);color:var(--coral-d)}',
      '.hm-t-2{background:var(--sand);color:var(--sand-ink)}',
      '.hm-t-3{background:var(--sky);color:var(--sky-ink)}',
      '.hm-t-4{background:var(--mint);color:var(--mint-ink)}',
      '.hm-listen{flex:none;margin-left:auto;width:32px;height:32px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;font-size:15px;line-height:1}',
      '.hm-listen.playing{background:var(--coral-soft);border-color:var(--coral-line)}',
      '.hm-phrase{font-size:22px;font-weight:800;line-height:1.3;letter-spacing:-.01em;overflow-wrap:anywhere}',
      '.hm-pron{font-size:13.5px;color:var(--coral-d);font-weight:800;margin-top:3px}',
      '.hm-literal{margin-top:8px;font-size:13px;color:var(--ink-2);line-height:1.45}',
      '.hm-lab{display:inline-block;font-size:10.5px;font-weight:800;color:var(--ink-3);background:var(--bg-2);padding:1px 7px;border-radius:999px;margin-right:5px}',
      '.hm-reveal-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;margin-top:10px;padding:8px 10px;border-radius:12px;background:var(--coral-soft);border:1px dashed var(--coral-line);color:var(--coral-d);font-size:12.5px;font-weight:800}',
      '.hm-card.open .hm-reveal-btn{background:var(--bg-2);border-color:var(--line);color:var(--ink-2)}',
      '.hm-more{margin-top:10px;animation:hmIn .18s ease both}',
      '@keyframes hmIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}',
      '.hm-real{background:linear-gradient(150deg,#FFF3EC 0%,#FFFFFF 70%);border:1px solid var(--coral-line);border-radius:14px;padding:10px 12px}',
      '.hm-real-lab{display:inline-block;font-size:10.5px;font-weight:800;background:var(--coral-cta);color:#fff;padding:2px 8px;border-radius:999px}',
      '.hm-real-txt{font-size:14px;font-weight:700;line-height:1.45;color:var(--ink);margin-top:5px;overflow-wrap:anywhere}',
      '.hm-tip{margin-top:8px;font-size:12px;color:#6B4B14;line-height:1.45;padding:8px 10px;background:#FFF7E3;border:1px solid var(--sand-line);border-radius:12px;overflow-wrap:anywhere}',
      '.hm-tip b{color:var(--sand-ink)}',
      '.hm-ex{margin-top:8px;background:var(--bg-2);border-radius:12px;padding:8px 10px}',
      '.hm-ex-lab{display:block;font-size:10.5px;font-weight:800;color:var(--ink-3);margin-bottom:2px}',
      '.hm-ex-txt{font-size:13.5px;font-weight:700;line-height:1.4;overflow-wrap:anywhere}',
      '.quiz-banner.humor-banner{background:linear-gradient(120deg,#FFF1D4 0%,#FFFFFF 62%);border-color:var(--sand-line);margin-top:8px}',
      '.quiz-banner.humor-banner .qb-ico{background:var(--sand);color:var(--sand-ink)}',
      '.quiz-banner.humor-banner .qb-badge{background:var(--sand-ink)}',
      '@media (min-width:900px){',
      '  #humorLangTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #humorTypeTabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px 6px;overflow-x:visible}',
      '  #humorLangTabs .ctab,#humorTypeTabs .mtab{justify-content:center;min-width:0;width:100%;overflow:hidden}',
      '  #humorScroll{align-items:start}',
      '  #humorLangTabs .ctab{font-size:12px;padding:8px 8px}',
      '  #humorTypeTabs .mtab{font-size:11px;padding:5px 8px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #cultureHumorMount 안에 #viewHumor 를 그린다 ── */
  function mountView() {
    if ($('viewHumor')) { view = $('viewHumor'); return; }
    var host = $('cultureHumorMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'cultureHumorMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewHumor" class="pack culture-view" hidden aria-label="나라별 유머·속뜻 100">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="humorBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>😂 나라별 유머·속뜻 100</b><span id="humorSubtitle">10개국 × 10개 · 겉뜻과 진짜 속뜻</span></div>' +
          '<span class="free-chip" id="humorChip">100개</span>' +
        '</header>' +
        '<div class="ctabs" id="humorLangTabs" role="tablist" aria-label="나라(언어) 필터"></div>' +
        '<div class="mtabs" id="humorTypeTabs" role="tablist" aria-label="유형 필터"></div>' +
        '<div class="pack-scroll" id="humorScroll"></div>' +
      '</section>';
    view = $('viewHumor');
  }

  /* ── 홈 배너 버튼: vocabBanner/songsMount 아래에 끼운다 ── */
  function mountBanner() {
    if ($('humorBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner humor-banner';
    btn.id = 'humorBanner';
    btn.setAttribute('aria-label', '나라별 유머·속뜻 100 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">😂</span>' +
      '<span class="qb-txt">' +
        '<b>나라별 유머·속뜻 100 <span class="qb-badge">10개국</span></b>' +
        '<small>겉뜻과 진짜 속뜻이 다른 100마디 · 탭해서 열기</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openHumor);
    var anchor = $('songsMount') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 필터 계산 ── */
  function langCount(langId) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (langId !== 'all' && it.lang !== langId) continue;
      if (hmType !== 'all' && it.type !== hmType) continue;
      n++;
    }
    return n;
  }
  function typeCount(type) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (type !== 'all' && it.type !== type) continue;
      if (hmLang !== 'all' && it.lang !== hmLang) continue;
      n++;
    }
    return n;
  }
  function filtered() {
    return ITEMS.filter(function (it) {
      return (hmLang === 'all' || it.lang === hmLang) && (hmType === 'all' || it.type === hmType);
    });
  }

  /* ── 칩 렌더 ── */
  function renderChips() {
    var langTabs = $('humorLangTabs');
    if (langTabs) {
      var html = '<button type="button" class="ctab' + (hmLang === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (hmLang === 'all' ? 'true' : 'false') + '" data-lang="all">전체 <span class="ctab-n">' + count(langCount('all')) + '</span></button>';
      for (var i = 0; i < LANGS.length; i++) {
        var L = LANGS[i];
        var on = hmLang === L.id;
        html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(L.id) + '" title="' + esc(L.region || L.name) + '">' + esc(L.flag + ' ' + L.name) + ' <span class="ctab-n">' + count(langCount(L.id)) + '</span></button>';
      }
      langTabs.innerHTML = html;
    }
    var typeTabs = $('humorTypeTabs');
    if (typeTabs) {
      var html2 = '<button type="button" class="mtab' + (hmType === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (hmType === 'all' ? 'true' : 'false') + '" data-type="all">전체 <span class="mt-n">' + count(typeCount('all')) + '</span></button>';
      for (var j = 0; j < TYPES.length; j++) {
        var t = TYPES[j];
        var tm = typeMeta(t);
        var on2 = hmType === t;
        html2 += '<button type="button" class="mtab' + (on2 ? ' on' : '') + '" role="tab" aria-selected="' + (on2 ? 'true' : 'false') + '" data-type="' + esc(t) + '">' + tm.emoji + ' ' + esc(t) + ' <span class="mt-n">' + count(typeCount(t)) + '</span></button>';
      }
      typeTabs.innerHTML = html2;
    }
  }

  /* ── 카드 1장 ── */
  function buildCard(it, idx) {
    var L = langById(it.lang);
    var tm = typeMeta(it.type);
    var isOpen = !!hmOpen[it.id];
    var moreId = 'hm-more-' + it.id;

    var art = document.createElement('article');
    art.className = 'line-card hm-card' + (isOpen ? ' open' : '');
    art.dataset.id = it.id;
    art.dataset.type = it.type;
    art.dataset.lang = it.lang;
    art.innerHTML =
      '<div class="lc-top">' +
        '<span class="lc-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
        '<span class="lc-tag">' + esc(L.flag + ' ' + L.name) + '</span>' +
        '<span class="lc-mood hm-type ' + tm.cls + '">' + tm.emoji + ' ' + esc(it.type) + '</span>' +
        '<button type="button" class="hm-listen" aria-label="' + esc(it.phrase) + ' 듣기" title="원어 듣기">🔊</button>' +
      '</div>' +
      '<p class="hm-phrase" lang="' + esc(L.tts) + '" translate="no">' + esc(it.phrase) + '</p>' +
      '<p class="hm-pron" translate="no">🔊 ' + esc(it.pron) + '</p>' +
      '<p class="hm-literal"><span class="hm-lab">겉뜻</span>' + esc(it.literal) + '</p>' +
      '<button type="button" class="hm-reveal-btn" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-controls="' + moreId + '">' +
        '<span class="hm-reveal-ico" aria-hidden="true">' + (isOpen ? '▲' : '👉') + '</span>' +
        '<span class="hm-reveal-txt">' + (isOpen ? '속뜻 접기' : '눌러서 진짜 속뜻 보기') + '</span>' +
      '</button>' +
      '<div class="hm-more" id="' + moreId + '"' + (isOpen ? '' : ' hidden') + '>' +
        '<div class="hm-real"><span class="hm-real-lab">속뜻</span><p class="hm-real-txt">' + esc(it.real) + '</p></div>' +
        '<p class="hm-tip"><b>💡 꿀팁</b> ' + esc(it.tip) + '</p>' +
        '<div class="hm-ex"><span class="hm-ex-lab">💬 원어민 한마디</span><p class="hm-ex-txt" lang="' + esc(L.tts) + '" translate="no">' + esc(it.example) + '</p></div>' +
      '</div>';

    art.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.hm-listen')) return;
      toggleCard(art);
    });

    var lb = art.querySelector('.hm-listen');
    if (lb) lb.addEventListener('click', function (e) {
      e.stopPropagation();
      speakItem(it, lb);
    });
    return art;
  }

  function toggleCard(card) {
    var id = card.dataset.id;
    var more = card.querySelector('.hm-more');
    var btn = card.querySelector('.hm-reveal-btn');
    var willOpen = !card.classList.contains('open');
    if (willOpen) hmOpen[id] = true; else delete hmOpen[id];
    card.classList.toggle('open', willOpen);
    if (more) more.hidden = !willOpen;
    if (btn) {
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      var ico = btn.querySelector('.hm-reveal-ico');
      var txt = btn.querySelector('.hm-reveal-txt');
      if (ico) ico.textContent = willOpen ? '▲' : '👉';
      if (txt) txt.textContent = willOpen ? '속뜻 접기' : '눌러서 진짜 속뜻 보기';
    }
  }

  /* ── 🔊 원어 듣기 (MalPopTTS) ── */
  function resetListenBtn() {
    if (hmPlayingBtn) {
      hmPlayingBtn.classList.remove('playing');
      hmPlayingBtn.textContent = '🔊';
      hmPlayingBtn = null;
    }
  }
  function speakItem(it, btn) {
    var L = langById(it.lang);
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetListenBtn();
    hmPlayingBtn = btn;
    var seq = ++hmSpeakSeq;
    btn.classList.add('playing');
    btn.textContent = '🔊…';
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: it.phrase, lang: L.tts, rate: 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== hmSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== hmSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }

  /* ── 목록 렌더 ── */
  function renderHumor() {
    if (!view) return;
    renderChips();
    var sc = $('humorScroll');
    if (!sc) return;
    var list = filtered();

    var intro = document.createElement('div');
    intro.className = 'pack-intro hm-intro';
    intro.innerHTML =
      '<div class="pack-intro-top">' +
        '<span class="pack-intro-ico pat-intro-ico hm-intro-ico">😂</span>' +
        '<div class="pack-intro-txt">' +
          '<b>겉뜻과 속뜻이 완전 다른 100마디</b>' +
          '<span class="tutor-tag">🇺🇸🇯🇵🇨🇳🇪🇸🇫🇷🇩🇪🇻🇳🇹🇭🇮🇩🇵🇹 10개국 × 10개</span>' +
        '</div>' +
        '<span class="pack-intro-cnt" id="humorCnt">' + count(list.length) + '개</span>' +
      '</div>' +
      '<p class="pack-intro-desc">카드를 누르면 진짜 속뜻 · 꿀팁 · 원어민 한마디가 열려요. 위 칩으로 나라와 유형을 골라 보세요.</p>';

    var frag = document.createDocumentFragment();
    frag.appendChild(intro);
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'voc-state-card';
      empty.innerHTML = '<span class="voc-state-ico">🔍</span><b>조건에 맞는 카드가 없어요</b><p>다른 나라나 유형을 골라 보세요</p>';
      frag.appendChild(empty);
    } else {
      for (var i = 0; i < list.length; i++) frag.appendChild(buildCard(list[i], i));
    }
    sc.innerHTML = '';
    sc.appendChild(frag);
    try { sc.scrollTop = 0; } catch (e) {}

    var sub = $('humorSubtitle');
    if (sub) sub.textContent = (hmLang === 'all' ? '10개국 × 10개' : (langById(hmLang).flag + ' ' + langById(hmLang).region)) + ' · ' + count(list.length) + '개 · 카드 탭 → 속뜻';
    var chip = $('humorChip');
    if (chip) chip.textContent = count(list.length) + '개';
  }

  /* ── 화면 열기/닫기 ── */
  function openHumor() {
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
    renderHumor();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideHumor() {
    if (!view) return;
    view.hidden = true;
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('humorBackBtn');
    if (back) back.addEventListener('click', function () {
      hideHumor();
      if (typeof showHome === 'function') showHome();
    });

    var langTabs = $('humorLangTabs');
    if (langTabs) langTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.dataset.lang || 'all';
      if (v === hmLang) return;
      hmLang = v;
      renderHumor();
    });
    var typeTabs = $('humorTypeTabs');
    if (typeTabs) typeTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
      if (!b) return;
      var v = b.dataset.type || 'all';
      if (v === hmType) return;
      hmType = v;
      renderHumor();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideHumor();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideHumor(); return; }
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

  window.__malpopHumor = {
    ITEMS: ITEMS,
    LANGS: LANGS,
    TYPES: TYPES,
    openHumor: openHumor,
    hideHumor: hideHumor,
    renderHumor: renderHumor,
    getState: function () { return { lang: hmLang, type: hmType, open: Object.keys(hmOpen), filtered: filtered().length }; },
    setFilter: function (lang, type) {
      if (typeof lang === 'string') hmLang = lang;
      if (typeof type === 'string') hmType = type;
      renderHumor();
    }
  };
})();
