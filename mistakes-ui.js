/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — ❌ 콩글리시·직역 교정 200쌍 · mistakes-ui.js (v1.0 · 2026-12-27)
   · 데이터: mistakes-data.js (window.MALPOP_MISTAKES) — 10개 언어 × 20쌍 = 200쌍
   · 화면: index.html 의 #mistakesMount 안에 #viewMistakes(드로어)를 그리고, 홈에 배너를 끼운다
   · 10개 언어 칩(전체 + 10개 언어) + 분류 칩(전체 / 직역 / 뉘앙스 / 예절 / 단어 함정)
   · 맛보기 = 언어별 앞 2쌍(총 20쌍) · 나머지 180쌍은 Pro 잠금 → 탭하면 기존 페이월(openPaywall('mistakes'))
   · 맛보기 카드의 🔊 = 원어민 표현(right)을 MalPopTTS 로 듣기
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 로드 순서: index.html(인라인) → tts.js → data-*.js → … → culture-humor-ui.js → mistakes-data.js → 이 파일
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA = window.MALPOP_MISTAKES;
  if (!DATA || !Array.isArray(DATA.items) || !DATA.items.length) {
    try { console.warn('[mistakes] data missing — mistakes-data.js 를 먼저 불러 주세요'); } catch (e) {}
    return;
  }

  var ITEMS = DATA.items;
  var LANGS = DATA.langs || [];
  var CATS = DATA.categories || [];
  var CAT_META = {
    literal:    { emoji: '🔤', cls: 'mk-c-1' },
    nuance:     { emoji: '🎭', cls: 'mk-c-2' },
    politeness: { emoji: '🙇', cls: 'mk-c-3' },
    vocab:      { emoji: '⚠️', cls: 'mk-c-4' }
  };
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewTravelKit', 'viewBusinessPack', 'viewTone'];

  var mkLang = 'all';          // 'all' | lang id
  var mkCat = 'all';           // 'all' | category id
  var mkPlayingBtn = null;
  var mkSpeakSeq = 0;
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
    return { id: id, name: id };
  }
  function catMeta(id) { return CAT_META[id] || { emoji: '❌', cls: 'mk-c-1' }; }

  /* ── CSS (index.html 은 건드리지 않고 여기서 한 번만 주입) ── */
  function injectCss() {
    if ($('mistakesStyle')) return;
    var st = document.createElement('style');
    st.id = 'mistakesStyle';
    st.textContent = [
      '#mistakesMount{display:block}',
      '.mk-view .pack-top{padding-bottom:6px}',
      '#mkLangTabs,#mkCatTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '#mkCatTabs{row-gap:5px}',
      '.mk-intro .pack-intro-ico{background:var(--coral-soft);color:var(--coral-d)}',
      '.mk-card{transition:border-color .12s ease}',
      '.mk-card.locked{cursor:pointer}',
      '.mk-badge{font-size:11px;font-weight:600;padding:2px 7px;border-radius:999px;white-space:nowrap}',
      '.mk-c-1{background:var(--coral-soft);color:var(--coral-d)}',
      '.mk-c-2{background:var(--sky);color:var(--sky-ink)}',
      '.mk-c-3{background:var(--sand);color:var(--sand-ink)}',
      '.mk-c-4{background:var(--mint);color:var(--mint-ink)}',
      '.mk-intent{font-size:13.5px;font-weight:600;color:var(--ink);line-height:1.4;overflow-wrap:anywhere}',
      '.mk-lab{display:inline-block;font-size:10.5px;font-weight:600;color:var(--ink-3);background:var(--bg-2);padding:1px 7px;border-radius:999px;margin-right:5px;vertical-align:1px}',
      '.mk-row{display:flex;align-items:flex-start;gap:8px;border-radius:14px;padding:9px 10px;margin-top:8px}',
      '.mk-wrong{background:var(--bg-2);border:1px solid var(--line)}',
      '.mk-right{background:linear-gradient(150deg,#EAF7F0 0%,#FFFFFF 82%);border:1px solid #BFE3D2}',
      '.mk-mark{flex:none;font-size:15px;line-height:1.35}',
      '.mk-row-txt{flex:1;min-width:0}',
      '.mk-wrong-t{font-size:15px;font-weight:500;line-height:1.4;color:var(--ink-2);overflow-wrap:anywhere}',
      '.mk-right-t{font-size:18px;font-weight:600;line-height:1.3;letter-spacing:-.01em;color:var(--ink);overflow-wrap:anywhere}',
      '.mk-rom{font-size:12px;font-weight:500;color:var(--ink-3);margin-top:2px;overflow-wrap:anywhere}',
      '.mk-right .mk-rom{color:#0F7A57}',
      '.mk-listen{flex:none;margin-left:auto;width:34px;height:34px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;font-size:16px;line-height:1}',
      '.mk-listen.playing{background:var(--coral-soft);border-color:var(--coral-line)}',
      '.mk-listen:focus-visible{outline:2px solid var(--coral);outline-offset:2px}',
      '.mk-why{margin-top:8px;font-size:12.5px;color:var(--ink-2);line-height:1.5;overflow-wrap:anywhere}',
      '.mk-why b{color:var(--coral-d);margin-right:3px}',
      '.mk-tip{margin-top:7px;font-size:12px;color:#6B4B14;line-height:1.45;padding:8px 10px;background:#FFF7E3;border:1px solid var(--sand-line);border-radius:12px;overflow-wrap:anywhere}',
      '.mk-tip b{color:var(--sand-ink)}',
      '.mk-card.locked .mk-wrong,.mk-card.locked .mk-right,.mk-card.locked .mk-why,.mk-card.locked .mk-tip{filter:blur(5px);opacity:.5;user-select:none;pointer-events:none}',
      '.mk-card.locked .lock-veil p{font-size:12px}',
      '.quiz-banner.mk-banner{background:linear-gradient(120deg,#FFECE7 0%,#FFFFFF 62%);border-color:var(--coral-line);margin-top:8px}',
      '.quiz-banner.mk-banner .qb-ico{background:var(--coral-soft);color:var(--coral-d)}',
      '.quiz-banner.mk-banner .qb-badge{background:var(--coral-cta)}',
      '.quiz-banner.mk-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.mk-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  #mkLangTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #mkCatTabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px 6px;overflow-x:visible}',
      '  #mkLangTabs .ctab,#mkCatTabs .mtab{justify-content:center;min-width:0;width:100%;overflow:hidden}',
      '  #mkScroll{align-items:start}',
      '  #mkLangTabs .ctab{font-size:12px;padding:8px 8px}',
      '  #mkCatTabs .mtab{font-size:11px;padding:5px 8px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #mistakesMount 안에 #viewMistakes 를 그린다 ── */
  function mountView() {
    if ($('viewMistakes')) { view = $('viewMistakes'); return; }
    var host = $('mistakesMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'mistakesMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewMistakes" class="pack culture-view mk-view" hidden aria-label="콩글리시·직역 교정 200쌍">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="mkBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>❌ 콩글리시·직역 교정 200쌍</b><span id="mkSubtitle">10개 언어 × 20쌍 · ❌ → ✅</span></div>' +
          '<span class="free-chip" id="mkChip">맛보기 20쌍</span>' +
        '</header>' +
        '<div class="ctabs" id="mkLangTabs" role="tablist" aria-label="언어 선택"></div>' +
        '<div class="mtabs" id="mkCatTabs" role="tablist" aria-label="분류 필터"></div>' +
        '<div class="pack-scroll" id="mkScroll"></div>' +
      '</section>';
    view = $('viewMistakes');
  }

  /* ── 홈 배너: 유머 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('mistakesBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner mk-banner';
    btn.id = 'mistakesBanner';
    btn.setAttribute('aria-label', '콩글리시·직역 교정 200쌍 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">❌</span>' +
      '<span class="qb-txt">' +
        '<b>콩글리시·직역 교정 200쌍 <span class="qb-badge">10개 언어</span></b>' +
        '<small>언어별 앞 2쌍 맛보기 20쌍 · ❌ 내가 하던 말 → ✅ 원어민 표현</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openMistakes);
    var anchor = $('humorBanner') || $('songsMount') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 필터 계산 ── */
  function langCount(langId) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (langId !== 'all' && it.lang !== langId) continue;
      if (mkCat !== 'all' && it.category !== mkCat) continue;
      n++;
    }
    return n;
  }
  function catCount(catId) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (catId !== 'all' && it.category !== catId) continue;
      if (mkLang !== 'all' && it.lang !== mkLang) continue;
      n++;
    }
    return n;
  }
  function filtered() {
    return ITEMS.filter(function (it) {
      return (mkLang === 'all' || it.lang === mkLang) && (mkCat === 'all' || it.category === mkCat);
    });
  }

  /* ── 칩 렌더 ── */
  function renderChips() {
    var langTabs = $('mkLangTabs');
    if (langTabs) {
      var html = '<button type="button" class="ctab' + (mkLang === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (mkLang === 'all' ? 'true' : 'false') + '" data-lang="all">전체 <span class="ctab-n">' + count(langCount('all')) + '</span></button>';
      for (var i = 0; i < LANGS.length; i++) {
        var L = LANGS[i];
        var on = mkLang === L.id;
        html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(L.id) + '" title="' + esc(L.region || L.name) + '">' + esc(L.flag + ' ' + L.name) + ' <span class="ctab-n">' + count(langCount(L.id)) + '</span></button>';
      }
      langTabs.innerHTML = html;
    }
    var catTabs = $('mkCatTabs');
    if (catTabs) {
      var html2 = '<button type="button" class="mtab' + (mkCat === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (mkCat === 'all' ? 'true' : 'false') + '" data-cat="all">전체 <span class="mt-n">' + count(catCount('all')) + '</span></button>';
      for (var j = 0; j < CATS.length; j++) {
        var c = CATS[j];
        var cm = catMeta(c.id);
        var on2 = mkCat === c.id;
        html2 += '<button type="button" class="mtab' + (on2 ? ' on' : '') + '" role="tab" aria-selected="' + (on2 ? 'true' : 'false') + '" data-cat="' + esc(c.id) + '">' + cm.emoji + ' ' + esc(c.name) + ' <span class="mt-n">' + count(catCount(c.id)) + '</span></button>';
      }
      catTabs.innerHTML = html2;
    }
  }

  /* ── 카드 1장 ── */
  function buildCard(it, idx) {
    var L = langById(it.lang);
    var c = catById(it.category);
    var cm = catMeta(it.category);
    var locked = !it.free_sample && window.APP_IS_PRO !== true;

    var art = document.createElement('article');
    art.className = 'line-card mk-card' + (locked ? ' locked' : '');
    art.dataset.id = it.id;
    art.dataset.lang = it.lang;
    art.dataset.cat = it.category;
    art.innerHTML =
      '<div class="lc-top">' +
        '<span class="lc-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
        '<span class="lc-tag">' + esc(L.flag + ' ' + L.name) + '</span>' +
        '<span class="mk-badge ' + cm.cls + '">' + cm.emoji + ' ' + esc(c.name) + '</span>' +
        (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">맛보기 체험</span>') +
      '</div>' +
      '<p class="mk-intent"><span class="mk-lab">하려던 말</span>' + esc(it.ko_intent) + '</p>' +
      '<div class="mk-row mk-wrong">' +
        '<span class="mk-mark" aria-hidden="true">❌</span>' +
        '<div class="mk-row-txt">' +
          '<p class="mk-wrong-t" lang="' + esc(L.tts) + '" translate="no">' + esc(it.wrong) + '</p>' +
          (it.wrong_rom ? '<p class="mk-rom" translate="no">' + esc(it.wrong_rom) + '</p>' : '') +
        '</div>' +
      '</div>' +
      '<div class="mk-row mk-right">' +
        '<span class="mk-mark" aria-hidden="true">✅</span>' +
        '<div class="mk-row-txt">' +
          '<p class="mk-right-t" lang="' + esc(L.tts) + '" translate="no">' + esc(it.right) + '</p>' +
          (it.right_rom ? '<p class="mk-rom" translate="no">🔊 ' + esc(it.right_rom) + '</p>' : '') +
        '</div>' +
        (locked ? '' : '<button type="button" class="mk-listen" aria-label="' + esc(it.right) + ' 듣기" title="원어민 표현 듣기">🔊</button>') +
      '</div>' +
      '<p class="mk-why"><b>왜?</b>' + esc(it.why_ko) + '</p>' +
      '<p class="mk-tip"><b>💡 꿀팁</b> ' + esc(it.tip_ko) + '</p>' +
      (locked ? '<div class="lock-veil"><p>🔒 이 교정은 Pro에서 열려요</p><button type="button" class="mk-unlock-btn">Pro 보기</button></div>' : '');

    if (locked) {
      art.addEventListener('click', function () { openMkPaywall(); });
    } else {
      var lb = art.querySelector('.mk-listen');
      if (lb) lb.addEventListener('click', function (e) {
        e.stopPropagation();
        speakText(it.right, L, lb);
      });
    }
    return art;
  }

  function openMkPaywall() {
    if (typeof openPaywall === 'function') openPaywall('mistakes');
    else if (typeof toast === 'function') toast('이 교정은 Pro에서 열려요');
  }

  /* ── 🔊 원어민 표현 듣기 (MalPopTTS) ── */
  function resetListenBtn() {
    if (mkPlayingBtn) {
      mkPlayingBtn.classList.remove('playing');
      mkPlayingBtn.textContent = '🔊';
      mkPlayingBtn = null;
    }
  }
  function speakText(text, L, btn) {
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetListenBtn();
    mkPlayingBtn = btn;
    var seq = ++mkSpeakSeq;
    btn.classList.add('playing');
    btn.textContent = '🔊…';
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: text, lang: L.tts, rate: 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== mkSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== mkSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }

  /* ── 목록 렌더 ── */
  function renderMistakes() {
    if (!view) return;
    renderChips();
    var sc = $('mkScroll');
    if (!sc) return;
    var list = filtered();

    var intro = document.createElement('div');
    intro.className = 'pack-intro mk-intro';
    intro.innerHTML =
      '<div class="pack-intro-top">' +
        '<span class="pack-intro-ico pat-intro-ico mk-intro-ico">❌</span>' +
        '<div class="pack-intro-txt">' +
          '<b>콩글리시·직역 교정 200쌍 — ❌ 내가 하던 말 → ✅ 원어민 표현</b>' +
          '<span class="tutor-tag">🇺🇸🇯🇵🇨🇳🇪🇸🇫🇷🇩🇪🇻🇳🇹🇭🇮🇩🇵🇹 10개 언어 × 20쌍</span>' +
        '</div>' +
        '<span class="pack-intro-cnt" id="mkCnt">' + count(list.length) + '쌍</span>' +
      '</div>' +
      '<p class="pack-intro-desc">언어별 앞 2쌍(총 20쌍)은 맛보기 체험 · 나머지 180쌍은 Pro. 맛보기 카드의 🔊를 누르면 원어민 표현을 들어요.</p>';

    var frag = document.createDocumentFragment();
    frag.appendChild(intro);
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'voc-state-card';
      empty.innerHTML = '<span class="voc-state-ico">🔍</span><b>조건에 맞는 교정이 없어요</b><p>다른 언어나 분류를 골라 보세요</p>';
      frag.appendChild(empty);
    } else {
      for (var i = 0; i < list.length; i++) frag.appendChild(buildCard(list[i], i));
    }

    var cta = document.createElement('div');
    cta.className = 'pack-cta';
    cta.innerHTML =
      '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
      '<h3>콩글리시·직역 교정 200쌍, 전부 열어볼까요?</h3>' +
      '<p>10개 언어 × 20쌍 · 언어별 앞 2쌍 맛보기 체험 20쌍<br>Pro는 나머지 180쌍 전체 + 한글 발음·이유·꿀팁·🔊 듣기</p>' +
      '<button type="button" id="mkCtaBtn">Pro 월 ₩9,900으로 열기</button>';
    frag.appendChild(cta);

    sc.innerHTML = '';
    sc.appendChild(frag);
    var cbtn = $('mkCtaBtn');
    if (cbtn) cbtn.addEventListener('click', openMkPaywall);
    try { sc.scrollTop = 0; } catch (e) {}

    var sub = $('mkSubtitle');
    if (sub) {
      sub.textContent = (mkLang === 'all' ? '10개 언어 × 20쌍' : (langById(mkLang).flag + ' ' + langById(mkLang).name + ' 20쌍'))
        + (mkCat === 'all' ? '' : ' · ' + catById(mkCat).name)
        + ' · ' + count(list.length) + '쌍';
    }
    var chip = $('mkChip');
    if (chip) chip.textContent = (mkLang === 'all' && mkCat === 'all') ? '맛보기 20쌍' : count(list.length) + '쌍';
  }

  /* ── 화면 열기/닫기 ── */
  function openMistakes() {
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
    renderMistakes();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideMistakes() {
    if (!view) return;
    view.hidden = true;
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('mkBackBtn');
    if (back) back.addEventListener('click', function () {
      hideMistakes();
      if (typeof showHome === 'function') showHome();
    });

    var langTabs = $('mkLangTabs');
    if (langTabs) langTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.dataset.lang || 'all';
      if (v === mkLang) return;
      mkLang = v;
      renderMistakes();
    });
    var catTabs = $('mkCatTabs');
    if (catTabs) catTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
      if (!b) return;
      var v = b.dataset.cat || 'all';
      if (v === mkCat) return;
      mkCat = v;
      renderMistakes();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideMistakes();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈·유머 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideMistakes(); return; }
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

  window.__malpopMistakes = {
    ITEMS: ITEMS,
    LANGS: LANGS,
    CATS: CATS,
    openMistakes: openMistakes,
    hideMistakes: hideMistakes,
    renderMistakes: renderMistakes,
    getState: function () { return { lang: mkLang, cat: mkCat, filtered: filtered().length }; },
    setFilter: function (lang, cat) {
      if (typeof lang === 'string') mkLang = lang;
      if (typeof cat === 'string') mkCat = cat;
      renderMistakes();
    }
  };
})();
