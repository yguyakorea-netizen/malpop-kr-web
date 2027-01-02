/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 💼 직장·비즈니스 팩 200 · business-pack-ui.js (v1.2 · 2027-01-02)
   · 데이터: business-pack-data.js (window.MALPOP_BUSINESS_PACK) — en 30 + ja 20 + zh 20 + es·th·de·pt 각 19 + vi·fr·id 각 18 = 200
   · 화면: index.html 의 #businessPackMount 안에 #viewBusinessPack(드로어)를 그리고, 홈에 배너를 끼운다
   · 10개 언어 칩 + 분류 칩(전체 / ✉️ 이메일 / 🎥 화상회의 / ☕ 스몰토크 / 🙅 정중한 거절·협상)
   · 맛보기 = 언어별 첫 2개(총 20개) · 나머지 180개는 Pro 잠금 → 탭하면 기존 페이월(openPaywall('business'))
   · 맛보기 카드의 🔊 = 원어 문장(text)을 MalPopTTS 로 듣기
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 로드 순서: index.html(인라인) → tts.js → data-*.js → … → mistakes-ui.js → business-pack-data.js → 이 파일
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA = window.MALPOP_BUSINESS_PACK;
  if (!DATA || !Array.isArray(DATA.items) || !DATA.items.length) {
    try { console.warn('[business-pack] data missing — business-pack-data.js 를 먼저 불러 주세요'); } catch (e) {}
    return;
  }

  var ITEMS = DATA.items;
  var LANGS = DATA.langs || [];
  var CATS = DATA.categories || [];
  var TONES = DATA.tones || [];
  var CAT_META = {
    email:     { emoji: '✉️', cls: 'bp-c-1' },
    meeting:   { emoji: '🎥', cls: 'bp-c-2' },
    smalltalk: { emoji: '☕', cls: 'bp-c-3' },
    decline:   { emoji: '🙅', cls: 'bp-c-4' }
  };
  var TONE_META = {
    formal:      { emoji: '🎩', name: '격식', cls: 'bp-t-1' },
    polite:      { emoji: '🙂', name: '정중', cls: 'bp-t-2' },
    casual_work: { emoji: '🤝', name: '캐주얼(직장)', cls: 'bp-t-3' }
  };
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewTone'];

  var bpLang = 'all';          // 'all' | lang id
  var bpCat = 'all';           // 'all' | category id
  var bpPlayingBtn = null;
  var bpSpeakSeq = 0;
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
  function catMeta(id) { return CAT_META[id] || { emoji: '💼', cls: 'bp-c-1' }; }
  function toneMeta(id) { return TONE_META[id] || { emoji: '💬', name: id, cls: 'bp-t-2' }; }

  /* ── CSS (index.html 은 건드리지 않고 여기서 한 번만 주입) ── */
  function injectCss() {
    if ($('businessPackStyle')) return;
    var st = document.createElement('style');
    st.id = 'businessPackStyle';
    st.textContent = [
      '#businessPackMount{display:block}',
      '.bp-view .pack-top{padding-bottom:6px}',
      '#bpLangTabs,#bpCatTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '#bpCatTabs{row-gap:5px}',
      '.bp-intro .pack-intro-ico{background:#E7ECF6;color:#24385E}',
      '.bp-card{transition:border-color .12s ease}',
      '.bp-card.locked{cursor:pointer}',
      '.bp-badge{font-size:11px;font-weight:600;padding:2px 7px;border-radius:999px;white-space:nowrap}',
      '.bp-c-1{background:var(--sky);color:var(--sky-ink)}',
      '.bp-c-2{background:var(--sand);color:var(--sand-ink)}',
      '.bp-c-3{background:var(--mint);color:var(--mint-ink)}',
      '.bp-c-4{background:var(--coral-soft);color:var(--coral-d)}',
      '.bp-t-1{background:#24385E;color:#FFF4E8}',
      '.bp-t-2{background:var(--bg-2);color:var(--ink-2)}',
      '.bp-t-3{background:#EEF1F7;color:#3B4A66}',
      '.bp-sit{font-size:13px;font-weight:600;color:var(--ink);line-height:1.45;overflow-wrap:anywhere}',
      '.bp-lab{display:inline-block;font-size:10.5px;font-weight:600;color:var(--ink-3);background:var(--bg-2);padding:1px 7px;border-radius:999px;margin-right:5px;vertical-align:1px}',
      '.bp-main{display:flex;align-items:flex-start;gap:8px;margin-top:8px;background:linear-gradient(150deg,#F1F5FB 0%,#FFFFFF 84%);border:1px solid #D5DFEF;border-radius:14px;padding:10px 11px}',
      '.bp-main-txt{flex:1;min-width:0}',
      '.bp-text{font-size:17px;font-weight:600;line-height:1.35;letter-spacing:-.01em;color:var(--ink);overflow-wrap:anywhere}',
      '.bp-rom{font-size:12px;font-weight:500;color:var(--ink-3);margin-top:3px;overflow-wrap:anywhere}',
      '.bp-ko{font-size:13px;font-weight:500;color:var(--ink-2);line-height:1.45;margin-top:6px;overflow-wrap:anywhere}',
      '.bp-listen{flex:none;width:34px;height:34px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;font-size:16px;line-height:1}',
      '.bp-listen.playing{background:var(--coral-soft);border-color:var(--coral-line)}',
      '.bp-listen:focus-visible{outline:2px solid var(--coral);outline-offset:2px}',
      '.bp-alt{margin-top:8px;background:var(--bg-2);border-radius:12px;padding:8px 10px}',
      '.bp-alt-lab{display:block;font-size:10.5px;font-weight:600;color:var(--ink-3);margin-bottom:2px}',
      '.bp-alt-t{font-size:13.5px;font-weight:500;line-height:1.4;color:var(--ink);overflow-wrap:anywhere}',
      '.bp-tip{margin-top:8px;font-size:12px;color:#6B4B14;line-height:1.45;padding:8px 10px;background:#FFF7E3;border:1px solid var(--sand-line);border-radius:12px;overflow-wrap:anywhere}',
      '.bp-tip b{color:var(--sand-ink)}',
      '.bp-card.locked .bp-main,.bp-card.locked .bp-alt,.bp-card.locked .bp-tip{filter:blur(5px);opacity:.5;user-select:none;pointer-events:none}',
      '.bp-card.locked .lock-veil p{font-size:12px}',
      '.quiz-banner.bp-banner{background:linear-gradient(120deg,#EEF1F7 0%,#FFFFFF 62%);border-color:#CBD5E6;margin-top:8px}',
      '.quiz-banner.bp-banner .qb-ico{background:#E7ECF6;color:#24385E}',
      '.quiz-banner.bp-banner .qb-badge{background:#24385E}',
      '.quiz-banner.bp-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.bp-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  #bpLangTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #bpCatTabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px 6px;overflow-x:visible}',
      '  #bpLangTabs .ctab,#bpCatTabs .mtab{justify-content:center;min-width:0;width:100%;overflow:hidden}',
      '  #bpScroll{align-items:start}',
      '  #bpLangTabs .ctab{font-size:12px;padding:8px 8px}',
      '  #bpCatTabs .mtab{font-size:11px;padding:5px 8px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #businessPackMount 안에 #viewBusinessPack 을 그린다 ── */
  function mountView() {
    if ($('viewBusinessPack')) { view = $('viewBusinessPack'); return; }
    var host = $('businessPackMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'businessPackMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewBusinessPack" class="pack culture-view bp-view" hidden aria-label="직장·비즈니스 팩 200">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="bpBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>💼 직장·비즈니스 팩 200</b><span id="bpSubtitle">10개 언어 · 이메일·화상회의·스몰토크·거절</span></div>' +
          '<span class="free-chip" id="bpChip">맛보기 20개</span>' +
        '</header>' +
        '<div class="ctabs" id="bpLangTabs" role="tablist" aria-label="언어 선택"></div>' +
        '<div class="mtabs" id="bpCatTabs" role="tablist" aria-label="분류 필터"></div>' +
        '<div class="pack-scroll" id="bpScroll"></div>' +
      '</section>';
    view = $('viewBusinessPack');
  }

  /* ── 홈 배너: 여행 키트 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('businessPackBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner bp-banner';
    btn.id = 'businessPackBanner';
    btn.setAttribute('aria-label', '직장·비즈니스 팩 200 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">💼</span>' +
      '<span class="qb-txt">' +
        '<b>직장·비즈니스 팩 200 <span class="qb-badge">10개 언어</span></b>' +
        '<small>이메일·화상회의·스몰토크·정중한 거절 · 20개 맛보기 · 🔊 듣기</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openBusinessPack);
    var anchor = $('travelKitBanner') || $('mistakesBanner') || $('humorBanner') || $('songsMount') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 필터 계산 ── */
  function langCount(langId) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (langId !== 'all' && it.lang !== langId) continue;
      if (bpCat !== 'all' && it.category !== bpCat) continue;
      n++;
    }
    return n;
  }
  function catCount(catId) {
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (catId !== 'all' && it.category !== catId) continue;
      if (bpLang !== 'all' && it.lang !== bpLang) continue;
      n++;
    }
    return n;
  }
  function filtered() {
    return ITEMS.filter(function (it) {
      return (bpLang === 'all' || it.lang === bpLang) && (bpCat === 'all' || it.category === bpCat);
    });
  }

  /* ── 칩 렌더 ── */
  function renderChips() {
    var langTabs = $('bpLangTabs');
    if (langTabs) {
      var html = '<button type="button" class="ctab' + (bpLang === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (bpLang === 'all' ? 'true' : 'false') + '" data-lang="all">전체 <span class="ctab-n">' + count(langCount('all')) + '</span></button>';
      for (var i = 0; i < LANGS.length; i++) {
        var L = LANGS[i];
        var on = bpLang === L.id;
        html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(L.id) + '" title="' + esc(L.region || L.name) + '">' + esc(L.flag + ' ' + L.name) + ' <span class="ctab-n">' + count(langCount(L.id)) + '</span></button>';
      }
      langTabs.innerHTML = html;
    }
    var catTabs = $('bpCatTabs');
    if (catTabs) {
      var html2 = '<button type="button" class="mtab' + (bpCat === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (bpCat === 'all' ? 'true' : 'false') + '" data-cat="all">전체 <span class="mt-n">' + count(catCount('all')) + '</span></button>';
      for (var j = 0; j < CATS.length; j++) {
        var c = CATS[j];
        var cm = catMeta(c.id);
        var on2 = bpCat === c.id;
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
    var tm = toneMeta(it.tone);
    var locked = !it.free_sample && window.APP_IS_PRO !== true;

    var art = document.createElement('article');
    art.className = 'line-card bp-card' + (locked ? ' locked' : '');
    art.dataset.id = it.id;
    art.dataset.lang = it.lang;
    art.dataset.cat = it.category;
    art.innerHTML =
      '<div class="lc-top">' +
        '<span class="lc-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
        '<span class="lc-tag">' + esc(L.flag + ' ' + L.name) + '</span>' +
        '<span class="bp-badge ' + cm.cls + '">' + cm.emoji + ' ' + esc(c.name) + '</span>' +
        '<span class="bp-badge ' + tm.cls + '">' + tm.emoji + ' ' + esc(tm.name) + '</span>' +
        (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">맛보기 체험</span>') +
      '</div>' +
      '<p class="bp-sit"><span class="bp-lab">상황</span>' + esc(it.situation_ko) + '</p>' +
      '<div class="bp-main">' +
        '<div class="bp-main-txt">' +
          '<p class="bp-text" lang="' + esc(L.tts) + '" translate="no">' + esc(it.text) + '</p>' +
          (it.rom ? '<p class="bp-rom" translate="no">🔊 ' + esc(it.rom) + '</p>' : '') +
          '<p class="bp-ko" translate="no">“' + esc(it.ko) + '”</p>' +
        '</div>' +
        (locked ? '' : '<button type="button" class="bp-listen" aria-label="' + esc(it.text) + ' 듣기" title="원어 듣기">🔊</button>') +
      '</div>' +
      (it.alt_casual ? '<div class="bp-alt"><span class="bp-alt-lab">💬 더 캐주얼하게 한마디</span><p class="bp-alt-t" lang="' + esc(L.tts) + '" translate="no">' + esc(it.alt_casual) + '</p></div>' : '') +
      '<p class="bp-tip"><b>💡 꿀팁</b> ' + esc(it.tip_ko) + '</p>' +
      (locked ? '<div class="lock-veil"><p>🔒 이 비즈니스 표현은 Pro에서 열려요</p><button type="button" class="bp-unlock-btn">Pro 보기</button></div>' : '');

    if (locked) {
      art.addEventListener('click', function () { openBpPaywall(); });
    } else {
      var lb = art.querySelector('.bp-listen');
      if (lb) lb.addEventListener('click', function (e) {
        e.stopPropagation();
        speakText(it.text, L, lb);
      });
    }
    return art;
  }

  function openBpPaywall() {
    if (typeof openPaywall === 'function') openPaywall('business');
    else if (typeof toast === 'function') toast('이 비즈니스 표현은 Pro에서 열려요');
  }

  /* ── 🔊 원어 듣기 (MalPopTTS) ── */
  function resetListenBtn() {
    if (bpPlayingBtn) {
      bpPlayingBtn.classList.remove('playing');
      bpPlayingBtn.textContent = '🔊';
      bpPlayingBtn = null;
    }
  }
  function speakText(text, L, btn) {
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetListenBtn();
    bpPlayingBtn = btn;
    var seq = ++bpSpeakSeq;
    btn.classList.add('playing');
    btn.textContent = '🔊…';
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: text, lang: L.tts, rate: 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== bpSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== bpSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }

  /* ── 목록 렌더 ── */
  function renderBusinessPack() {
    if (!view) return;
    renderChips();
    var sc = $('bpScroll');
    if (!sc) return;
    var list = filtered();

    var intro = document.createElement('div');
    intro.className = 'pack-intro bp-intro';
    intro.innerHTML =
      '<div class="pack-intro-top">' +
        '<span class="pack-intro-ico pat-intro-ico bp-intro-ico">💼</span>' +
        '<div class="pack-intro-txt">' +
          '<b>직장·비즈니스 팩 200 — 이메일·화상회의·스몰토크·정중한 거절</b>' +
          '<span class="tutor-tag">🇺🇸 영어 30 · 🇯🇵🇨🇳 각 20 · es·th·de·pt 각 19 · vi·fr·id 각 18 = 200개</span>' +
        '</div>' +
        '<span class="pack-intro-cnt" id="bpCnt">' + count(list.length) + '개</span>' +
      '</div>' +
      '<p class="pack-intro-desc">각 언어 첫 2개(총 20개)는 맛보기 체험 · 나머지 180개는 Pro. 맛보기 카드의 🔊를 누르면 원어 문장을 들어요.</p>';

    var frag = document.createDocumentFragment();
    frag.appendChild(intro);
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'voc-state-card';
      empty.innerHTML = '<span class="voc-state-ico">🔍</span><b>조건에 맞는 비즈니스 표현이 없어요</b><p>다른 언어나 분류를 골라 보세요</p>';
      frag.appendChild(empty);
    } else {
      for (var i = 0; i < list.length; i++) frag.appendChild(buildCard(list[i], i));
    }

    var cta = document.createElement('div');
    cta.className = 'pack-cta';
    cta.innerHTML =
      '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
      '<h3>직장·비즈니스 팩 200, 전부 열어볼까요?</h3>' +
      '<p>영어 30 · 일본어·중국어 각 20 · es·th·de·pt 각 19 · vi·fr·id 각 18 = 200개 (20개 맛보기 / 180개 Pro)<br>이메일·화상회의·스몰토크·정중한 거절 + 한글 발음·팁·🔊 듣기</p>' +
      '<button type="button" id="bpCtaBtn">Pro 월 ₩9,900으로 열기</button>';
    frag.appendChild(cta);

    sc.innerHTML = '';
    sc.appendChild(frag);
    var cbtn = $('bpCtaBtn');
    if (cbtn) cbtn.addEventListener('click', openBpPaywall);
    try { sc.scrollTop = 0; } catch (e) {}

    var sub = $('bpSubtitle');
    if (sub) {
      var parts = [];
      if (bpLang === 'all') parts.push('10개 언어'); else parts.push(langById(bpLang).flag + ' ' + langById(bpLang).name);
      if (bpCat !== 'all') parts.push(catById(bpCat).name);
      parts.push(count(list.length) + '개');
      sub.textContent = parts.join(' · ');
    }
    var chip = $('bpChip');
    if (chip) chip.textContent = (bpLang === 'all' && bpCat === 'all') ? '맛보기 20개' : count(list.length) + '개';
  }

  /* ── 화면 열기/닫기 ── */
  function openBusinessPack() {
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
    renderBusinessPack();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideBusinessPack() {
    if (!view) return;
    view.hidden = true;
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('bpBackBtn');
    if (back) back.addEventListener('click', function () {
      hideBusinessPack();
      if (typeof showHome === 'function') showHome();
    });

    var langTabs = $('bpLangTabs');
    if (langTabs) langTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.dataset.lang || 'all';
      if (v === bpLang) return;
      bpLang = v;
      renderBusinessPack();
    });
    var catTabs = $('bpCatTabs');
    if (catTabs) catTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
      if (!b) return;
      var v = b.dataset.cat || 'all';
      if (v === bpCat) return;
      bpCat = v;
      renderBusinessPack();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideBusinessPack();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈·유머·직역 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideBusinessPack(); return; }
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

  window.__malpopBusiness = {
    ITEMS: ITEMS,
    LANGS: LANGS,
    CATS: CATS,
    TONES: TONES,
    openBusinessPack: openBusinessPack,
    hideBusinessPack: hideBusinessPack,
    renderBusinessPack: renderBusinessPack,
    getState: function () { return { lang: bpLang, cat: bpCat, filtered: filtered().length }; },
    setFilter: function (lang, cat) {
      if (typeof lang === 'string') bpLang = lang;
      if (typeof cat === 'string') bpCat = cat;
      renderBusinessPack();
    }
  };
})();
