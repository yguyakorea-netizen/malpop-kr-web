/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🚫 문화·금기 20 · taboos-ui.js (v1.0 · 2027-01-02)
   · 데이터: data-taboos-20.js (window.MALPOP_KR_TABOOS) — 10개국 × 2 = 20장 (5 맛보기 / 15 Pro)
   · 화면: index.html 의 #taboosMount 안에 #viewTaboos(드로어)를 그리고, 홈에 배너(#taboosBanner)를 끼운다
   · 카드 = 국가 국기 + 상황 제목 · ❌ 하면 안 되는 것 · 💡 이유 · ✅ 대신 이렇게 말하세요(현지어 + 한글 발음 + 뜻)
     + 🔊 1.0x / 🐢 0.8x B2 원어민 AI MP3 (공용 <audio id="tabooAudio">)
   · 잠긴 카드(Pro 15장)는 흐림 + 🔒 → openPaywall('taboos')
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 공개 API: window.__malpopTaboos { openTaboos, hideTaboos, render, ensureData, items, getState }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA_SRC = 'data-taboos-20.js?v=20270102taboos';
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz',
    'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewSrs', 'viewToneQuiz',
    'viewConnectors', 'viewDrama', 'viewEmergencyWall', 'viewTravelLines'];

  var tbLoadState = 'idle';   // idle | loading | ready | error
  var tbQueue = [];
  var tbSeq = 0;
  var tbPlayingBtn = null;
  var tbRate = 1;
  var view = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function data() { return window.MALPOP_KR_TABOOS || null; }
  function items() { var D = data(); return (D && Array.isArray(D.items)) ? D.items : []; }
  function itemById(id) {
    var arr = items();
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  function isPro() { return window.APP_IS_PRO === true; }
  function isFree(it) { return !!(it && it.tier === 'sample'); }
  function toastMsg(msg) { if (typeof toast === 'function') { try { toast(msg); } catch (e) {} } }

  /* ── 지연 로드(lazy chunk) — 문화·금기 화면 첫 열기 때 불러온다 ── */
  function ensureData(cb) {
    if (data() && items().length) { tbLoadState = 'ready'; if (cb) cb(true); return; }
    if (cb) tbQueue.push(cb);
    if (tbLoadState === 'loading') return;
    tbLoadState = 'loading';
    var sc = document.createElement('script');
    sc.src = DATA_SRC;
    sc.async = true;
    sc.onload = function () {
      var ok = !!(data() && items().length);
      tbLoadState = ok ? 'ready' : 'error';
      var q = tbQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) {} }
      try { document.dispatchEvent(new CustomEvent('malpop:taboos-ready', { detail: { ok: ok } })); } catch (e) {}
    };
    sc.onerror = function () {
      tbLoadState = 'error';
      var q = tbQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](false); } catch (e) {} }
      try { console.warn('[taboos] data-taboos-20.js load failed'); } catch (e) {}
    };
    (document.head || document.documentElement).appendChild(sc);
  }

  /* ── 드로어 마운트: index.html 의 #taboosMount 안에 #viewTaboos 를 그린다 ── */
  function mountView() {
    if ($('viewTaboos')) { view = $('viewTaboos'); return; }
    var host = $('taboosMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'taboosMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewTaboos" class="pack tb-view" hidden aria-label="문화·금기 20">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="tbBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🚫 문화·금기 20</b><span id="tbSubtitle">10개국 · 하면 안 되는 것 + 대신 할 말</span></div>' +
          '<span class="free-chip" id="tbChip">맛보기 5개</span>' +
        '</header>' +
        '<div class="pack-scroll" id="tbScroll">' +
          '<div class="tb-hero">' +
            '<span class="tb-hero-kicker">🚫 문화·금기 20 · 해외여행 필수 매너</span>' +
            '<h2 class="tb-hero-title">해외에서 하면 안 되는 20가지,<br>대신 쓸 말까지.</h2>' +
            '<p class="tb-hero-sub">일본·중국·미국·스페인·프랑스·독일·이탈리아·브라질·필리핀·베트남 — 10개국 × 2. 실례가 되는 행동과 현지어 한 마디.</p>' +
            '<span class="tb-hero-stats">20가지 · 맛보기 5 · Pro 15 · 원어민 AI MP3</span>' +
          '</div>' +
          '<div class="tb-meta">' +
            '<span><span class="count" id="tbCount">20</span>가지</span>' +
            '<span id="tbMetaHint">5가지는 바로 보기 · 15가지는 Pro로</span>' +
          '</div>' +
          '<div class="tb-pro-note" id="tbProNote" hidden></div>' +
          '<div class="taboo-list" id="tabooList"></div>' +
          '<div class="tb-empty" id="tbEmpty" hidden>표시할 금기가 없어요.</div>' +
          '<div class="tb-empty" id="tbLoading">문화·금기 카드를 불러오는 중이에요…</div>' +
        '</div>' +
        '<audio id="tabooAudio" preload="none"></audio>' +
      '</section>';
    view = $('viewTaboos');
  }

  /* ── 홈 배너: 마지막 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('taboosBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner tb-banner';
    btn.id = 'taboosBanner';
    btn.setAttribute('aria-label', '문화·금기 20 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">🚫</span>' +
      '<span class="qb-txt">' +
        '<b>문화·금기 20 <span class="qb-badge">10개국</span></b>' +
        '<small>해외에서 하면 안 되는 것 + 대신 할 말 · 맛보기 5개</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openTaboos);
    var anchor = $('travelLinesBanner') || $('wall916Banner') || $('dramaBanner') || $('connectorsBanner') ||
      $('toneBanner') || $('businessPackBanner') || $('travelKitBanner') || $('mistakesBanner') ||
      $('humorBanner') || $('songsMount') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 🔊 B2 원어민 MP3 (공용 <audio>) ── */
  function resetPlayBtn() {
    if (tbPlayingBtn) {
      tbPlayingBtn.classList.remove('is-playing');
      tbPlayingBtn.setAttribute('aria-pressed', 'false');
      tbPlayingBtn = null;
    }
  }
  function stopTabooAudio() {
    tbSeq++;
    var a = $('tabooAudio');
    if (a) { try { a.pause(); } catch (e) {} }
    resetPlayBtn();
  }
  function playTaboo(id, rate, btn) {
    var it = itemById(id);
    var a = $('tabooAudio');
    var D = data();
    if (!it || !a || !D || !D.audioBase) return;
    if (btn && tbPlayingBtn === btn && !a.paused) { stopTabooAudio(); return; }
    var url = D.audioBase + it.audio;
    if (a.getAttribute('data-file') !== it.audio) {
      a.setAttribute('data-file', it.audio);
      a.src = url;
      try { a.load(); } catch (e) {}
    }
    try { a.currentTime = 0; } catch (e) {}
    tbRate = rate || 1;
    try { a.playbackRate = tbRate; } catch (e) {}
    stopTabooAudio();
    var seq = ++tbSeq;
    if (btn) {
      tbPlayingBtn = btn;
      btn.classList.add('is-playing');
      btn.setAttribute('aria-pressed', 'true');
    }
    var p = null;
    try { p = a.play(); } catch (e) { p = null; }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        if (seq !== tbSeq) return;
        try { a.playbackRate = tbRate; } catch (e) {}
      }).catch(function () {
        if (seq !== tbSeq) return;
        resetPlayBtn();
        toastMsg('소리를 불러오지 못했어요 — 연결을 확인해 주세요.');
      });
    }
    if (!a.getAttribute('data-tb-bound')) {
      a.setAttribute('data-tb-bound', '1');
      a.addEventListener('ended', function () { resetPlayBtn(); });
      a.addEventListener('error', function () {
        if (!a.getAttribute('data-file')) return;
        resetPlayBtn();
        toastMsg('소리를 불러오지 못했어요 — 연결을 확인해 주세요.');
      });
      a.addEventListener('loadedmetadata', function () { try { a.playbackRate = tbRate; } catch (e) {} });
    }
  }

  /* ── 카드 1장 ── */
  function buildCard(it, idx) {
    var unlocked = isFree(it) || isPro();
    var num = String(idx + 1).padStart(2, '0');
    var badge;
    if (unlocked) {
      badge = (it.tier === 'sample' && !isPro()) ? '<span class="tb-tier is-sample">맛보기</span>' : '';
    } else {
      badge = '<span class="tb-tier is-pro">👑 PRO</span>';
    }
    var art = document.createElement('article');
    art.className = 'taboo-card' + (unlocked ? '' : ' is-locked');
    art.setAttribute('data-taboo-id', it.id);
    art.setAttribute('data-country', it.country);
    art.setAttribute('data-tier', it.tier);

    var top = '<div class="tb-top">' +
      '<span class="tb-num">' + num + '</span>' +
      '<span class="tb-country"><span class="tb-flag" aria-hidden="true">' + esc(it.flag) + '</span> ' + esc(it.countryName) + '</span>' +
      badge +
      '</div>' +
      '<h3 class="tb-title' + (unlocked ? '' : ' tb-blur') + '">' + esc(it.title) + '</h3>';

    var body =
      '<div class="tb-block tb-dont' + (unlocked ? '' : ' tb-blur') + '">' +
        '<span class="tb-tag">❌ 하면 안 되는 것</span>' +
        '<p class="tb-dont-text">' + esc(it.dont) + '</p>' +
      '</div>' +
      '<div class="tb-block tb-why' + (unlocked ? '' : ' tb-blur') + '">' +
        '<span class="tb-tag">💡 이유</span>' +
        '<p class="tb-why-text">' + esc(it.why) + '</p>' +
      '</div>' +
      '<div class="tb-block tb-say' + (unlocked ? '' : ' tb-blur') + '">' +
        '<span class="tb-tag">✅ 대신 이렇게 말하세요 <em class="tb-lang">' + esc(it.langName) + '</em></span>' +
        '<p class="tb-say-line notranslate" lang="' + esc(it.tts) + '" translate="no">' + esc(it.say) + '</p>' +
        '<p class="tb-phon notranslate" translate="no">' + esc(it.lang === 'vi' ? window.malpopViTone(it.say, it.phon) : it.phon) + '</p>' +
        '<p class="tb-mean" translate="no">“' + esc(it.sayT) + '”</p>' +
        (unlocked
          ? '<div class="tb-actions">' +
              '<button type="button" class="tb-play" data-taboo-play="' + esc(it.id) + '" data-rate="1" aria-pressed="false" aria-label="1.0x로 듣기: ' + esc(it.say) + '"><span aria-hidden="true">🔊</span><span>1.0x</span></button>' +
              '<button type="button" class="tb-play" data-taboo-play="' + esc(it.id) + '" data-rate="0.8" aria-pressed="false" aria-label="0.8x로 천천히 듣기: ' + esc(it.say) + '"><span aria-hidden="true">🐢</span><span>0.8x</span></button>' +
            '</div>'
          : '') +
      '</div>';

    var lock = unlocked ? '' :
      '<div class="lock-veil tb-lock">' +
        '<p>🔒 이 금기와 나머지 14가지는 Pro에서 열려요</p>' +
        '<button type="button" data-pro-open="taboos">Pro 보기</button>' +
      '</div>';

    art.innerHTML = top + body + lock;

    if (!unlocked) {
      art.setAttribute('role', 'button');
      art.setAttribute('tabindex', '0');
      art.setAttribute('aria-label', esc(it.dont + ' — MalPop Pro로 열기'));
    }
    return art;
  }

  function openTbPaywall() {
    if (typeof openPaywall === 'function') openPaywall('taboos');
    else toastMsg('이 금기는 Pro에서 열려요');
  }

  /* ── 목록 렌더 ── */
  function renderTaboos() {
    if (!view) return;
    var list = $('tabooList');
    if (!list) return;
    var loading = $('tbLoading');
    if (!data() || !items().length) {
      if (loading) loading.hidden = (tbLoadState === 'error');
      if (loading && tbLoadState === 'error') loading.textContent = '문화·금기 카드를 불러오지 못했어요 — 연결을 확인하고 다시 열어 주세요.';
      list.innerHTML = '';
      return;
    }
    if (loading) loading.hidden = true;
    var arr = items();
    var freeN = 0;
    arr.forEach(function (x) { if (isFree(x)) freeN++; });
    var total = arr.length;
    var proN = total - freeN;

    var cnt = $('tbCount');
    if (cnt) cnt.textContent = String(total);
    var hint = $('tbMetaHint');
    if (hint) hint.textContent = isPro() ? 'Pro로 20가지 모두 열림' : (freeN + '가지는 바로 보기 · ' + proN + '가지는 Pro로');
    var chip = $('tbChip');
    if (chip) chip.textContent = isPro() ? total + '가지 열림' : '맛보기 ' + freeN + '개';

    var pn = $('tbProNote');
    if (pn) {
      if (isPro()) {
        pn.hidden = true;
        pn.innerHTML = '';
      } else {
        pn.hidden = false;
        pn.innerHTML =
          '<button class="tb-pro-btn" type="button" id="tbProNoteBtn">' +
            '<span class="tb-pro-ico" aria-hidden="true">🔒</span>' +
            '<span class="tb-pro-txt"><b>나머지 ' + proN + '가지 금기, Pro로 전부 열기</b>' +
            '<small>맛보기 ' + freeN + '가지는 열려 있어요 — ' + proN + '가지는 정확한 표현과 원어민 음성까지.</small></span>' +
            '<span class="lock-arrow" aria-hidden="true">›</span>' +
          '</button>';
        var pb = $('tbProNoteBtn');
        if (pb) pb.addEventListener('click', openTbPaywall);
      }
    }

    var sub = $('tbSubtitle');
    if (sub) sub.textContent = '10개국 · 하면 안 되는 것 + 대신 할 말 · ' + total + '가지';

    var frag = document.createDocumentFragment();
    for (var i = 0; i < arr.length; i++) frag.appendChild(buildCard(arr[i], i));
    list.innerHTML = '';
    list.appendChild(frag);

    var cta = $('tbCta');
    if (cta) cta.parentNode.removeChild(cta);
    if (!isPro()) {
      cta = document.createElement('div');
      cta.className = 'pack-cta';
      cta.id = 'tbCta';
      cta.innerHTML =
        '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
        '<h3>문화·금기 20가지, 전부 열어볼까요?</h3>' +
        '<p>10개국 × 2 = ' + total + '가지 (' + freeN + '가지 맛보기 / ' + proN + '가지 Pro)<br>❌ 하면 안 되는 것 · 💡 이유 · ✅ 대신 할 말 + 원어민 AI MP3</p>' +
        '<button type="button" id="tbCtaBtn">Pro 월 ₩9,900으로 열기</button>';
      var sc = $('tbScroll');
      if (sc) sc.appendChild(cta);
      var cb = $('tbCtaBtn');
      if (cb) cb.addEventListener('click', openTbPaywall);
    }

    var empty = $('tbEmpty');
    if (empty) empty.hidden = true;
  }

  /* ── 화면 열기/닫기 ── */
  function openTaboos() {
    if (typeof stopTimer === 'function') { try { stopTimer(); } catch (e) {} }
    if (typeof stopSpeech === 'function') { try { stopSpeech(); } catch (e) {} }
    if (typeof stopListening === 'function') { try { stopListening(); } catch (e) {} }
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    stopTabooAudio();
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    renderTaboos();
    ensureData(function () { if (view && !view.hidden) renderTaboos(); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideTaboos() {
    if (!view) return;
    stopTabooAudio();
    view.hidden = true;
  }

  function goHome() {
    hideTaboos();
    if (typeof showHome === 'function') showHome();
  }

  function wire() {
    var back = $('tbBackBtn');
    if (back) back.addEventListener('click', goHome);

    var list = $('tabooList');
    if (list) {
      list.addEventListener('click', function (e) {
        var tgt = e.target;
        var playBtn = tgt && tgt.closest ? tgt.closest('[data-taboo-play]') : null;
        if (playBtn) {
          e.stopPropagation();
          playTaboo(playBtn.getAttribute('data-taboo-play'), Number(playBtn.getAttribute('data-rate')) || 1, playBtn);
          return;
        }
        var proEl = tgt && tgt.closest ? tgt.closest('[data-pro-open], .taboo-card.is-locked') : null;
        if (proEl) openTbPaywall();
      });
      list.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var card = e.target && e.target.closest ? e.target.closest('.taboo-card.is-locked') : null;
        if (card) { e.preventDefault(); openTbPaywall(); }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        goHome();
      }
    });

    /* 다른 화면이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) {
            if (!view.hidden) hideTaboos();
            else stopTabooAudio();
            return;
          }
        }
      });
      for (var i = 0; i < OTHER_VIEWS.length; i++) {
        var n = $(OTHER_VIEWS[i]);
        if (n) mo.observe(n, { attributes: true, attributeFilter: ['hidden'] });
      }
    }
  }

  /* ── 초기화 ── */
  mountView();
  mountBanner();
  wire();

  window.__malpopTaboos = {
    ensureData: ensureData,
    items: items,
    openTaboos: openTaboos,
    hideTaboos: hideTaboos,
    render: renderTaboos,
    stop: stopTabooAudio,
    getState: function () {
      return {
        open: !!(view && !view.hidden),
        loaded: items().length,
        loadState: tbLoadState,
        pro: isPro(),
        unlocked: items().filter(function (x) { return isFree(x) || isPro(); }).length
      };
    }
  };
})();
