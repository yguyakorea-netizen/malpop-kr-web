/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🎭 3턴 미니 롤플레이 10 · roleplay-ui.js (v1.0 · 2027-01-02)
   · 데이터: data-roleplay-10.js (window.MALPOP_KR_ROLEPLAY) — English 3턴 상황 회화 10세트 (3 맛보기 / 7 Pro)
   · 화면: index.html 의 #roleplayMount 안에 #viewRoleplay(드로어)를 그리고, 홈에 배너(#roleplayBanner)를 끼운다
   · 한 세트 = 3턴: ① 상대방 질문(원어민 AI MP3 1.0x/0.8x) → ② 2지선다(❌ 어색한 답 · ✅ 현지인 실제 답, 둘 다 B2 MP3)
                    → ③ 즉시 반응 + 1줄 뉘앙스 팁 + 🎭 3턴 완주 배지 (localStorage malpop_roleplay_done_v1)
   · 오디오: 모두 기존 Backblaze B2 MP3 (kr/audio/b2/<id>.mp3) — 신규 합성 0 · API 0원 · 공용 <audio id="rpAudio">
   · 잠긴 카드(Pro 7세트)는 흐림 + 🔒 → openPaywall('roleplay')
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 공개 API: window.__malpopRoleplay { open, hide, render, ensureData, sets, state, getState }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA_SRC = 'data-roleplay-10.js?v=20270102roleplay';
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz',
    'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewSrs', 'viewToneQuiz',
    'viewConnectors', 'viewDrama', 'viewEmergencyWall', 'viewTravelLines', 'viewTaboos'];

  var rpLoadState = 'idle';   // idle | loading | ready | error
  var rpQueue = [];
  var rpSeq = 0;
  var rpPlayingBtn = null;
  var rpRate = 1;
  var view = null;
  var state = null;           // { setId, step: 1|2|3, picked: idx|null }
  var doneMap = {};
  var LS_DONE = 'malpop_roleplay_done_v1';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function data() { return window.MALPOP_KR_ROLEPLAY || null; }
  function sets() { var D = data(); return (D && Array.isArray(D.sets)) ? D.sets : []; }
  function setById(id) {
    var arr = sets();
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  function isPro() { return window.APP_IS_PRO === true; }
  function isFree(s) { return !!(s && s.tier === 'sample'); }
  function unlocked(s) { return isFree(s) || isPro(); }
  function toastMsg(msg) { if (typeof toast === 'function') { try { toast(msg); } catch (e) {} } }
  function loadDone() {
    try { doneMap = JSON.parse(localStorage.getItem(LS_DONE) || '{}') || {}; } catch (e) { doneMap = {}; }
  }
  function saveDone(id) {
    doneMap[id] = 1;
    try { localStorage.setItem(LS_DONE, JSON.stringify(doneMap)); } catch (e) {}
    renderList();
  }

  /* ── 지연 로드(lazy chunk) — 롤플레이 화면 첫 열기 때 불러온다 ── */
  function ensureData(cb) {
    if (data() && sets().length) { rpLoadState = 'ready'; if (cb) cb(true); return; }
    if (cb) rpQueue.push(cb);
    if (rpLoadState === 'loading') return;
    rpLoadState = 'loading';
    var sc = document.createElement('script');
    sc.src = DATA_SRC;
    sc.async = true;
    sc.onload = function () {
      var ok = !!(data() && sets().length);
      rpLoadState = ok ? 'ready' : 'error';
      var q = rpQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) {} }
      try { document.dispatchEvent(new CustomEvent('malpop:roleplay-ready', { detail: { ok: ok } })); } catch (e) {}
    };
    sc.onerror = function () {
      rpLoadState = 'error';
      var q = rpQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](false); } catch (e) {} }
      try { console.warn('[roleplay] data-roleplay-10.js load failed'); } catch (e) {}
    };
    (document.head || document.documentElement).appendChild(sc);
  }

  /* ── 드로어 마운트: index.html 의 #roleplayMount 안에 #viewRoleplay 를 그린다 ── */
  function mountView() {
    if ($('viewRoleplay')) { view = $('viewRoleplay'); return; }
    var host = $('roleplayMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'roleplayMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewRoleplay" class="pack rp-view" hidden aria-label="3턴 미니 롤플레이 10">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="rpBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🎭 3턴 미니 롤플레이 10</b><span id="rpSubtitle">English 3턴 상황 회화 · 10세트</span></div>' +
          '<span class="free-chip" id="rpChip">맛보기 3세트</span>' +
        '</header>' +
        '<div class="pack-scroll" id="rpScroll">' +
          '<div id="rpListWrap">' +
            '<div class="rp-hero">' +
              '<span class="rp-hero-kicker">🎭 3턴 미니 롤플레이 10 · 상황별 영어 회화</span>' +
              '<h2 class="rp-hero-title">상대의 한마디를 듣고,<br>현지인처럼 답한다.</h2>' +
              '<p class="rp-hero-sub">① 상대방 질문을 듣고 → ② 어색한 답 vs 현지인 실제 답 중에 고르고 → ③ 즉시 반응과 1줄 뉘앙스 팁. 세 턴이면 상황 하나가 내 것이 됩니다.</p>' +
              '<span class="rp-hero-stats">10세트 · 맛보기 3 · Pro 7 · 원어민 AI MP3</span>' +
            '</div>' +
            '<div class="rp-meta">' +
              '<span><span class="count" id="rpCount">10</span>세트</span>' +
              '<span id="rpMetaHint">3세트는 바로 하기 · 7세트는 Pro로</span>' +
            '</div>' +
            '<div class="rp-pro-note" id="rpProNote" hidden></div>' +
            '<div class="rp-list" id="rpList"></div>' +
            '<div class="rp-empty" id="rpEmpty" hidden>표시할 롤플레이가 없어요.</div>' +
            '<div class="rp-empty" id="rpLoading">롤플레이 세트를 불러오는 중이에요…</div>' +
          '</div>' +
          '<div id="rpPlay" hidden></div>' +
        '</div>' +
        '<audio id="rpAudio" preload="none"></audio>' +
      '</section>';
    view = $('viewRoleplay');
  }

  /* ── 홈 배너: 마지막 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('roleplayBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner rp-banner';
    btn.id = 'roleplayBanner';
    btn.setAttribute('aria-label', '3턴 미니 롤플레이 10 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">🎭</span>' +
      '<span class="qb-txt">' +
        '<b>3턴 미니 롤플레이 10 <span class="qb-badge">맛보기 3</span></b>' +
        '<small>듣고 → 고르고 → 뉘앙스까지 · 3턴이면 끝나는 상황 회화</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openRoleplay);
    var anchor = $('taboosBanner') || $('travelLinesBanner') || $('wall916Banner') || $('dramaBanner') ||
      $('connectorsBanner') || $('toneBanner') || $('businessPackBanner') || $('travelKitBanner') ||
      $('mistakesBanner') || $('humorBanner') || $('songsMount') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 🔊 B2 원어민 MP3 (공용 <audio id="rpAudio">) ── */
  function resetPlayBtn() {
    if (rpPlayingBtn) {
      rpPlayingBtn.classList.remove('is-playing');
      rpPlayingBtn.setAttribute('aria-pressed', 'false');
      rpPlayingBtn = null;
    }
  }
  function stopRoleplayAudio() {
    rpSeq++;
    var a = $('rpAudio');
    if (a) { try { a.pause(); } catch (e) {} }
    resetPlayBtn();
  }
  function playClip(file, rate, btn) {
    var a = $('rpAudio');
    var D = data();
    if (!a || !D || !D.audioBase || !file) return;
    if (btn && rpPlayingBtn === btn && !a.paused && rpRate === (rate || 1)) { stopRoleplayAudio(); return; }
    var url = D.audioBase + file;
    if (typeof stopTimer === 'function') { try { stopTimer(); } catch (e) {} }
    if (typeof stopSpeech === 'function') { try { stopSpeech(); } catch (e) {} }
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    if (typeof stopTabooAudio === 'function') { try { stopTabooAudio(); } catch (e) {} }
    stopRoleplayAudio();
    if (a.getAttribute('data-file') !== file) {
      a.setAttribute('data-file', file);
      a.src = url;
      try { a.load(); } catch (e) {}
    }
    try { a.currentTime = 0; } catch (e) {}
    rpRate = rate || 1;
    try { a.defaultPlaybackRate = rpRate; a.playbackRate = rpRate; } catch (e) {}
    try { a.preservesPitch = true; a.webkitPreservesPitch = true; a.mozPreservesPitch = true; } catch (e) {}
    var seq = ++rpSeq;
    if (btn) {
      rpPlayingBtn = btn;
      btn.classList.add('is-playing');
      btn.setAttribute('aria-pressed', 'true');
    }
    var p = null;
    try { p = a.play(); } catch (e) { p = null; }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        if (seq !== rpSeq) return;
        try { a.playbackRate = rpRate; } catch (e) {}
      }).catch(function () {
        if (seq !== rpSeq) return;
        resetPlayBtn();
        toastMsg('소리를 불러오지 못했어요 — 연결을 확인해 주세요.');
      });
    }
    if (!a.getAttribute('data-rp-bound')) {
      a.setAttribute('data-rp-bound', '1');
      a.addEventListener('ended', function () { resetPlayBtn(); });
      a.addEventListener('error', function () {
        if (!a.getAttribute('data-file')) return;
        resetPlayBtn();
        toastMsg('소리를 불러오지 못했어요 — 연결을 확인해 주세요.');
      });
      a.addEventListener('loadedmetadata', function () { try { a.playbackRate = rpRate; } catch (e) {} });
    }
  }

  function openRpPaywall() {
    if (typeof openPaywall === 'function') openPaywall('roleplay');
    else toastMsg('이 롤플레이는 Pro에서 열려요');
  }

  /* ── 카드 1장 ── */
  function buildCard(s, idx) {
    var open = unlocked(s);
    var num = String(s.rank || idx + 1).padStart(2, '0');
    var badge = open
      ? ((s.tier === 'sample' && !isPro()) ? '<span class="rp-tier is-sample">맛보기</span>' : '')
      : '<span class="rp-tier is-pro">👑 PRO</span>';
    var done = (open && doneMap[s.id]) ? '<span class="rp-done">✓ 완주</span>' : '';
    var art = document.createElement('article');
    art.className = 'rp-card' + (open ? '' : ' is-locked');
    art.setAttribute('data-rp-card', s.id);
    art.setAttribute('data-tier', s.tier);

    art.innerHTML =
      '<div class="rp-top">' +
        '<span class="rp-num">' + num + '</span>' +
        '<span class="rp-ico" aria-hidden="true">' + esc(s.icon) + '</span>' +
        '<span class="rp-lv">' + esc(s.level || '') + '</span>' +
        done + badge +
      '</div>' +
      '<h3 class="rp-title' + (open ? '' : ' rp-blur') + '">' + esc(s.title) + '</h3>' +
      '<p class="rp-scene' + (open ? '' : ' rp-blur') + '">' + esc(s.scene) + '</p>' +
      '<div class="rp-say-row' + (open ? '' : ' rp-blur') + '">' +
        '<span class="rp-say-chip">THEY SAY</span>' +
        '<span class="rp-say-en notranslate" translate="no">' + esc(s.say.text) + '</span>' +
      '</div>' +
      (open
        ? '<div class="rp-foot">' +
            '<button type="button" class="rp-start" data-rp-start="' + esc(s.id) + '">시작 <span aria-hidden="true">▶</span></button>' +
            '<span class="rp-turns">3턴</span>' +
          '</div>'
        : '<div class="lock-veil rp-lock">' +
            '<p>🔒 이 롤플레이와 나머지 6세트는 Pro에서 열려요</p>' +
            '<button type="button" data-pro-open="roleplay">Pro 보기</button>' +
          '</div>');
    if (!open) {
      art.setAttribute('role', 'button');
      art.setAttribute('tabindex', '0');
      art.setAttribute('aria-label', esc(s.title + ' — MalPop Pro로 열기'));
    }
    return art;
  }

  /* ── 목록 렌더 ── */
  function renderList() {
    if (!view) return;
    var list = $('rpList');
    if (!list) return;
    var loading = $('rpLoading');
    if (!data() || !sets().length) {
      if (loading) { loading.hidden = (rpLoadState === 'error'); if (rpLoadState === 'error') loading.textContent = '롤플레이 세트를 불러오지 못했어요 — 연결을 확인하고 다시 열어 주세요.'; }
      list.innerHTML = '';
      return;
    }
    if (loading) loading.hidden = true;
    var arr = sets();
    var freeN = 0;
    arr.forEach(function (x) { if (isFree(x)) freeN++; });
    var total = arr.length, proN = total - freeN;

    var cnt = $('rpCount');
    if (cnt) cnt.textContent = String(total);
    var hint = $('rpMetaHint');
    if (hint) hint.textContent = isPro() ? 'Pro로 10세트 모두 열림' : (freeN + '세트는 바로 하기 · ' + proN + '세트는 Pro로');
    var chip = $('rpChip');
    if (chip) chip.textContent = isPro() ? total + '세트 열림' : '맛보기 ' + freeN + '세트';
    var sub = $('rpSubtitle');
    if (sub) sub.textContent = 'English 3턴 상황 회화 · ' + total + '세트';

    var pn = $('rpProNote');
    if (pn) {
      if (isPro()) { pn.hidden = true; pn.innerHTML = ''; }
      else {
        pn.hidden = false;
        pn.innerHTML =
          '<button class="rp-pro-btn" type="button" id="rpProNoteBtn">' +
            '<span class="rp-pro-ico" aria-hidden="true">🔒</span>' +
            '<span class="rp-pro-txt"><b>나머지 ' + proN + '세트, Pro로 전부 열기</b>' +
            '<small>맛보기 ' + freeN + '세트는 열려 있어요 — ' + proN + '세트는 원어민 음성과 뉘앙스 팁까지.</small></span>' +
            '<span class="lock-arrow" aria-hidden="true">›</span>' +
          '</button>';
        var pb = $('rpProNoteBtn');
        if (pb) pb.addEventListener('click', openRpPaywall);
      }
    }

    var frag = document.createDocumentFragment();
    for (var i = 0; i < arr.length; i++) frag.appendChild(buildCard(arr[i], i));
    list.innerHTML = '';
    list.appendChild(frag);
    var empty = $('rpEmpty');
    if (empty) empty.hidden = true;
  }

  /* ── 재생 화면 (3턴) ── */
  function optOrder(s) {
    var o = s.opts.slice();
    if ((s.rank || 1) % 2 === 1) o.reverse();
    return o;
  }
  function openSet(id) {
    var s = setById(id);
    if (!s) return;
    if (!unlocked(s)) { openRpPaywall(); return; }
    state = { setId: id, step: 1, picked: null };
    var lw = $('rpListWrap'), pl = $('rpPlay');
    if (lw) lw.hidden = true;
    if (pl) { pl.hidden = false; }
    renderPlay();
    try { $('rpScroll').scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
  }
  function backToList() {
    stopRoleplayAudio();
    state = null;
    var lw = $('rpListWrap'), pl = $('rpPlay');
    if (pl) { pl.hidden = true; pl.innerHTML = ''; }
    if (lw) lw.hidden = false;
    renderList();
    try { $('rpScroll').scrollTop = 0; } catch (e) {}
  }
  function nextSetId(id) {
    var arr = sets();
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) {
      for (var j = i + 1; j < arr.length; j++) if (unlocked(arr[j])) return arr[j].id;
      return null;
    }
    return null;
  }
  function renderPlay() {
    var pl = $('rpPlay');
    if (!pl || !state) return;
    var s = setById(state.setId);
    if (!s) return;
    var step = state.step;
    var bars = '<div class="rp-steps" aria-hidden="true">' +
      '<span class="rp-step' + (step >= 1 ? (step > 1 ? ' is-past' : ' is-on') : '') + '"></span>' +
      '<span class="rp-step' + (step >= 2 ? (step > 2 ? ' is-past' : ' is-on') : '') + '"></span>' +
      '<span class="rp-step' + (step >= 3 ? ' is-on' : '') + '"></span>' +
      '</div>';
    var label = step === 1 ? '턴 1 / 3 · 상대가 말해요' : step === 2 ? '턴 2 / 3 · 내가 답해요' : '턴 3 / 3 · 반응 & 뉘앙스 팁';
    var head =
      '<div class="rp-play-head">' +
        '<button type="button" class="rp-mini-back" id="rpToListBtn">← 목록</button>' +
        '<span class="rp-ico" aria-hidden="true">' + esc(s.icon) + '</span>' +
        '<div class="rp-play-titlebox"><div class="rp-play-title">' + esc(s.title) + '</div>' +
        '<p class="rp-play-scene">' + esc(s.scene) + '</p></div>' +
      '</div>' + bars + '<div class="rp-step-label">' + esc(label) + '</div>';

    var body = '';
    if (step === 1) {
      body =
        '<div class="rp-stage">' +
          '<div class="rp-bubble">' +
            '<span class="rp-bubble-kicker">THEY SAY</span>' +
            '<p class="rp-bubble-en notranslate" translate="no">' + esc(s.say.text) + '</p>' +
            '<p class="rp-bubble-ko">' + esc(s.say.ko) + '</p>' +
            '<div class="rp-actions">' +
              '<button type="button" class="rp-play" data-rp-play="say" data-rp-file="' + esc(s.say.audio) + '" data-rp-key="say" data-rate="1" aria-pressed="false" aria-label="1.0x로 듣기"><span aria-hidden="true">🔊</span><span>1.0x</span></button>' +
              '<button type="button" class="rp-play" data-rp-play="say" data-rp-file="' + esc(s.say.audio) + '" data-rp-key="say" data-rate="0.8" aria-pressed="false" aria-label="0.8x로 천천히 듣기"><span aria-hidden="true">🐢</span><span>0.8x</span></button>' +
            '</div>' +
          '</div>' +
          '<div class="rp-foot-row"><button type="button" class="rp-btn-ink" data-rp-next="1">내 답 고르기 ▶</button></div>' +
        '</div>';
    } else if (step === 2) {
      var opts = optOrder(s);
      body =
        '<div class="rp-stage">' +
          '<p class="rp-hint">현지인이 실제로 쓸 답을 골라 보세요</p>' +
          opts.map(function (o, i) {
            var key = 'opt' + i;
            return '<div class="rp-opt-wrap">' +
              '<button type="button" class="rp-opt" data-rp-opt="' + i + '">' +
                '<span class="rp-opt-en notranslate" translate="no">' + esc(o.text) + '</span>' +
                '<span class="rp-opt-ko">' + esc(o.ko) + '</span>' +
              '</button>' +
              '<div class="rp-opt-actions">' +
                '<button type="button" class="rp-play" data-rp-play="opt" data-rp-file="' + esc(o.audio) + '" data-rp-key="' + esc(s.id + ':' + key) + '" data-rate="1" aria-pressed="false" aria-label="1.0x로 듣기"><span aria-hidden="true">🔊</span><span>1.0x</span></button>' +
                '<button type="button" class="rp-play" data-rp-play="opt" data-rp-file="' + esc(o.audio) + '" data-rp-key="' + esc(s.id + ':' + key) + '" data-rate="0.8" aria-pressed="false" aria-label="0.8x로 천천히 듣기"><span aria-hidden="true">🐢</span><span>0.8x</span></button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';
    } else {
      var opts3 = optOrder(s);
      var chosen = state.picked != null ? opts3[state.picked] : null;
      var ok = !!(chosen && chosen.ok);
      var good = null, badOpt = null;
      s.opts.forEach(function (o) { if (o.ok) good = o; else badOpt = o; });
      var nextId = nextSetId(s.id);
      body =
        '<div class="rp-stage">' +
          '<div class="rp-result ' + (ok ? 'is-ok' : 'is-no') + '">' +
            '<div class="rp-result-head">' + (ok ? '✅ 완벽해요 — 자연스러운 답이에요!' : '❌ 아쉬워요 — 이 상황에선 어색해요') + '</div>' +
            '<p class="rp-result-react notranslate" translate="no">' + esc(ok ? s.react.ok : s.react.no) + '</p>' +
            (ok ? '' : '<p class="rp-result-why"><b>💡 왜?</b> ' + esc(badOpt && badOpt.why ? badOpt.why : '') + '</p>') +
          '</div>' +
          (ok ? '' :
            '<div class="rp-correct-line">' +
              '<span class="rp-bubble-kicker">✅ 현지인 실제 답</span>' +
              '<p class="rp-correct-en notranslate" translate="no">' + esc(good.text) + '</p>' +
              '<p class="rp-correct-ko">' + esc(good.ko) + '</p>' +
              '<div class="rp-actions">' +
                '<button type="button" class="rp-play" data-rp-play="good" data-rp-file="' + esc(good.audio) + '" data-rp-key="good" data-rate="1" aria-pressed="false" aria-label="1.0x로 듣기"><span aria-hidden="true">🔊</span><span>1.0x</span></button>' +
                '<button type="button" class="rp-play" data-rp-play="good" data-rp-file="' + esc(good.audio) + '" data-rp-key="good" data-rate="0.8" aria-pressed="false" aria-label="0.8x로 천천히 듣기"><span aria-hidden="true">🐢</span><span>0.8x</span></button>' +
              '</div>' +
            '</div>') +
          '<div class="rp-tip"><span class="rp-tip-tag">🎭 1줄 뉘앙스 팁</span><p class="rp-tip-text">' + esc(s.tip) + '</p></div>' +
          '<div class="rp-badge"><div class="rp-badge-ico" aria-hidden="true">🎭</div><div class="rp-badge-title">3턴 완주!</div><div class="rp-badge-sub">좋아요 — 이 상황은 이제 내 것이에요.</div></div>' +
          '<div class="rp-foot-row">' +
            (nextId ? '<button type="button" class="rp-btn-ink" data-rp-open="' + esc(nextId) + '">다음 세트 ▶</button>' : '') +
            '<button type="button" class="rp-btn-line" data-rp-again="' + esc(s.id) + '">다시 하기</button>' +
            '<button type="button" class="rp-btn-line" data-rp-tolist="1">목록으로</button>' +
          '</div>' +
        '</div>';
    }
    pl.innerHTML = head + body;
    var tl = $('rpToListBtn');
    if (tl) tl.addEventListener('click', backToList);
  }

  function pickOption(i) {
    if (!state) return;
    var s = setById(state.setId);
    if (!s) return;
    var opts = optOrder(s);
    if (i < 0 || i >= opts.length) return;
    state.picked = i;
    state.step = 3;
    var chosen = opts[i];
    if (chosen.ok) saveDone(s.id);
    renderPlay();
    try { playClip(chosen.audio, 1); } catch (e) {}
  }

  /* ── 화면 열기/닫기 ── */
  function openRoleplay() {
    if (typeof stopTimer === 'function') { try { stopTimer(); } catch (e) {} }
    if (typeof stopSpeech === 'function') { try { stopSpeech(); } catch (e) {} }
    if (typeof stopListening === 'function') { try { stopListening(); } catch (e) {} }
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    stopRoleplayAudio();
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    state = null;
    var lw = $('rpListWrap'), pl = $('rpPlay');
    if (pl) { pl.hidden = true; pl.innerHTML = ''; }
    if (lw) lw.hidden = false;
    renderList();
    ensureData(function () { if (view && !view.hidden) renderList(); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideRoleplay() {
    if (!view) return;
    stopRoleplayAudio();
    view.hidden = true;
    state = null;
  }
  function goBack() {
    if (state) { backToList(); return; }
    hideRoleplay();
    if (typeof showHome === 'function') showHome();
  }

  function wire() {
    var back = $('rpBackBtn');
    if (back) back.addEventListener('click', goBack);

    /* 카드 목록 — 시작 · 잠긴 카드 */
    var list = $('rpList');
    if (list) {
      list.addEventListener('click', function (e) {
        var tgt = e.target;
        if (!tgt || !tgt.closest) return;
        var startBtn = tgt.closest('[data-rp-start]');
        if (startBtn) { e.stopPropagation(); openSet(startBtn.getAttribute('data-rp-start')); return; }
        var proEl = tgt.closest('[data-pro-open], .rp-card.is-locked');
        if (proEl) openRpPaywall();
      });
      list.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var card = e.target && e.target.closest ? e.target.closest('.rp-card.is-locked') : null;
        if (card) { e.preventDefault(); openRpPaywall(); }
      });
    }

    /* 재생 화면 — 듣기 · 다음 · 선택 · 다시 · 다음 세트 */
    var pl = $('rpPlay');
    if (pl) {
      pl.addEventListener('click', function (e) {
        var tgt = e.target;
        if (!tgt || !tgt.closest) return;
        var playEl = tgt.closest('[data-rp-play]');
        if (playEl) {
          e.stopPropagation();
          playClip(playEl.getAttribute('data-rp-file'), Number(playEl.getAttribute('data-rate')) || 1, playEl);
          return;
        }
        var optEl = tgt.closest('[data-rp-opt]');
        if (optEl) { pickOption(Number(optEl.getAttribute('data-rp-opt'))); return; }
        var nextEl = tgt.closest('[data-rp-next]');
        if (nextEl) {
          if (state && state.step === 1) { state.step = 2; renderPlay(); }
          return;
        }
        var againEl = tgt.closest('[data-rp-again]');
        if (againEl) { stopRoleplayAudio(); openSet(againEl.getAttribute('data-rp-again')); return; }
        var openEl = tgt.closest('[data-rp-open]');
        if (openEl) { stopRoleplayAudio(); openSet(openEl.getAttribute('data-rp-open')); return; }
        if (tgt.closest('[data-rp-tolist]')) { backToList(); return; }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        goBack();
      }
    });

    /* 다른 화면이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) {
            if (!view.hidden) hideRoleplay();
            else stopRoleplayAudio();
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
  loadDone();
  mountView();
  mountBanner();
  wire();

  window.__malpopRoleplay = {
    ensureData: ensureData,
    sets: sets,
    open: openRoleplay,
    hide: hideRoleplay,
    openSet: openSet,
    backToList: backToList,
    pickOption: pickOption,
    render: function () { renderList(); if (state) renderPlay(); },
    stop: stopRoleplayAudio,
    state: function () { return state ? { setId: state.setId, step: state.step, picked: state.picked } : null; },
    audio: function () {
      var a = $('rpAudio');
      return { src: a ? a.src : '', paused: a ? a.paused : true, rate: a ? a.playbackRate : 0, t: a ? a.currentTime : 0, dur: a ? a.duration : 0, ready: a ? a.readyState : 0, err: a && a.error ? a.error.code : 0 };
    },
    done: function () { return Object.keys(doneMap); },
    getState: function () {
      return {
        open: !!(view && !view.hidden),
        loaded: sets().length,
        loadState: rpLoadState,
        pro: isPro(),
        unlocked: sets().filter(function (s) { return unlocked(s); }).length,
        cards: document.querySelectorAll('#rpList .rp-card').length,
        lockedCards: document.querySelectorAll('#rpList .rp-card.is-locked').length,
        modalPlayOpen: !!state
      };
    }
  };
})();
