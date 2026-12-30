/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🔗 연결어·접속사·부사 100팩 · connectors-ui.js (v1.0 · 2026-12-28)
   · 데이터: data-connectors-100.js (window.MALPOP_KR_CONNECTORS) — 화면 첫 열기·검색 첫 열기 때 지연 로드(lazy chunk)
   · 10개 언어 × 10 = 100 (5분류 × 20: 연결어 · 접속사 · 부사 · 추임새 · 반말↔존댓말)
   · 초보자용 한 줄 쉬운 뜻풀이(easy) + 실제 예시(ex) + 한글 발음(중국어 병음 · 일본어 로마지) + 🔊 듣기
   · 맛보기 체험 = 언어별 대표 2개(연결어 1 + 반말↔존댓말 1) = 20개 / 나머지 80개는 Pro 잠금 → 탭하면 openPaywall('connectors')
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 공개 API: window.__malpopConnectors { openConnectors, hideConnectors, render, setFilter, ensureData, getState }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA_SRC = 'data-connectors-100.js?v=1.0.0';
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
    { id: 'connector', emoji: '🔗', name: '연결어', plain: '이어 주는 풀', guide: '하던 얘기를 접거나 하나 더 얹을 때 문장 앞에 놓는 말이에요.' },
    { id: 'conjunction', emoji: '🧷', name: '접속사', plain: '문장을 붙이는 풀', guide: '두 문장을 붙이는 말 — but(하지만) · because(왜냐하면)처럼 관계를 알려 줘요.' },
    { id: 'adverb', emoji: '✨', name: '부사', plain: '느낌 꾸며 주는 말', guide: '정도나 기분을 꾸며 주는 말 — really(정말) · a little(좀).' },
    { id: 'filler', emoji: '🗣️', name: '추임새', plain: '쿠션 말', guide: '생각이 정리될 때까지 받쳐 주는 쿠션 말 — Well…(음…).' },
    { id: 'pair', emoji: '⚖️', name: '반말↔존댓말', plain: '같은 말, 두 가지 온도', guide: '같은 뜻을 가볍게(반말) ↔ 격식 있게(존댓말) 나란히 놓은 쌍이에요.' }
  ];
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewSrs', 'viewToneQuiz'];

  var cnLang = 'all';
  var cnCat = 'all';
  var cnLoadState = 'idle';   // idle | loading | ready | error
  var cnQueue = [];
  var cnPlayingBtn = null;
  var cnSpeakSeq = 0;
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
  function data() { return window.MALPOP_KR_CONNECTORS || null; }
  function items() { var D = data(); return (D && Array.isArray(D.items)) ? D.items : []; }
  function langById(id) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === id) return LANGS[i];
    return { id: id, flag: '🌍', name: id, tts: 'en-US' };
  }
  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return { id: id, emoji: '🔗', name: id, plain: '', guide: '' };
  }
  function isPro() { return window.APP_IS_PRO === true; }
  function isFree(it) { return it && it.tier === 'sample'; }

  /* ── 지연 로드(lazy chunk) — 연결어 화면 첫 열기 또는 통합 검색 첫 열기 때 불러온다 ── */
  function ensureData(cb) {
    if (data() && items().length) { cnLoadState = 'ready'; if (cb) cb(true); return; }
    if (cb) cnQueue.push(cb);
    if (cnLoadState === 'loading') return;
    cnLoadState = 'loading';
    var sc = document.createElement('script');
    sc.src = DATA_SRC;
    sc.async = true;
    sc.onload = function () {
      var ok = !!(data() && items().length);
      cnLoadState = ok ? 'ready' : 'error';
      var q = cnQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) {} }
      try { document.dispatchEvent(new CustomEvent('malpop:connectors-ready', { detail: { ok: ok } })); } catch (e) {}
    };
    sc.onerror = function () {
      cnLoadState = 'error';
      var q = cnQueue.splice(0);
      for (var i = 0; i < q.length; i++) { try { q[i](false); } catch (e) {} }
      try { console.warn('[connectors] data-connectors-100.js load failed'); } catch (e) {}
    };
    (document.head || document.documentElement).appendChild(sc);
  }

  /* ── CSS (index.html 은 건드리지 않고 한 번만 주입) ── */
  function injectCss() {
    if ($('connectorsStyle')) return;
    var st = document.createElement('style');
    st.id = 'connectorsStyle';
    st.textContent = [
      '#connectorsMount{display:block}',
      '.cn-view .pack-top{padding-bottom:6px}',
      '#cnLangTabs,#cnCatTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '#cnCatTabs{row-gap:5px}',
      '.cn-intro .pack-intro-ico{background:#FFF1CC;color:#8A5B00}',
      '.cn-guide{margin-top:8px;background:#FFF8E6;border:1px solid #F0D9A8;border-radius:14px;padding:10px 12px}',
      '.cn-guide-t{font-size:12.5px;font-weight:800;color:#7A5200;line-height:1.4}',
      '.cn-guide-list{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:4px}',
      '.cn-guide-list li{font-size:11.5px;font-weight:600;color:#6B4B14;line-height:1.45;display:flex;gap:5px;align-items:flex-start}',
      '.cn-guide-list li b{flex:none;font-weight:800;color:#7A5200}',
      '.cn-card{transition:border-color .12s ease}',
      '.cn-card.locked{cursor:pointer}',
      '.cn-badge{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#FFF1CC;color:#7A5200;white-space:nowrap}',
      '.cn-badge.cn-c-connector{background:#FFF1CC;color:#7A5200}',
      '.cn-badge.cn-c-conjunction{background:var(--sky);color:var(--sky-ink)}',
      '.cn-badge.cn-c-adverb{background:var(--mint);color:var(--mint-ink)}',
      '.cn-badge.cn-c-filler{background:var(--sand);color:var(--sand-ink)}',
      '.cn-badge.cn-c-pair{background:var(--coral-soft);color:var(--coral-d)}',
      '.cn-main{display:flex;align-items:flex-start;gap:8px;margin-top:8px;background:linear-gradient(150deg,#FFF8E8 0%,#FFFFFF 86%);border:1px solid #F0DDB4;border-radius:14px;padding:10px 11px}',
      '.cn-main-txt{flex:1;min-width:0}',
      '.cn-text{font-size:18px;font-weight:800;line-height:1.32;letter-spacing:-.01em;color:var(--ink);overflow-wrap:anywhere}',
      '.cn-rom{font-size:12.5px;font-weight:800;color:var(--coral-d);margin-top:3px;overflow-wrap:anywhere}',
      '.cn-ko{font-size:13px;font-weight:700;color:var(--ink-2);line-height:1.45;margin-top:5px;overflow-wrap:anywhere}',
      '.cn-listen{flex:none;width:36px;height:36px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;font-size:16px;line-height:1}',
      '.cn-listen.playing{background:var(--coral-soft);border-color:var(--coral-line)}',
      '.cn-listen:focus-visible{outline:2px solid var(--coral);outline-offset:2px}',
      '.cn-pair-box{margin-top:7px;border-radius:13px;padding:9px 11px;background:var(--bg-2);border:1px solid var(--line)}',
      '.cn-pair-box.polite{background:#FFF8E8;border-color:#F0DDB4}',
      '.cn-pair-lab{display:inline-block;font-size:10.5px;font-weight:800;color:var(--ink-3);margin-bottom:3px}',
      '.cn-pair-row{display:flex;align-items:flex-start;gap:8px}',
      '.cn-pair-row .cn-text{font-size:16.5px}',
      '.cn-easy{margin-top:8px;font-size:12.5px;font-weight:600;color:#6B4B14;line-height:1.5;padding:8px 10px;background:#FFF7E3;border:1px solid #F0D9A8;border-radius:12px;overflow-wrap:anywhere}',
      '.cn-easy b{display:block;font-size:11px;font-weight:800;color:#8A5B00;margin-bottom:1px}',
      '.cn-ex{margin-top:6px;background:var(--bg-2);border-radius:12px;padding:8px 10px}',
      '.cn-ex-lab{display:block;font-size:10.5px;font-weight:800;color:var(--ink-3);margin-bottom:2px}',
      '.cn-ex-t{font-size:13.5px;font-weight:700;line-height:1.4;color:var(--ink);overflow-wrap:anywhere}',
      '.cn-ex-ko{font-size:12px;font-weight:600;color:var(--ink-2);line-height:1.4;margin-top:2px;overflow-wrap:anywhere}',
      '.cn-card.locked .cn-main,.cn-card.locked .cn-pair-box,.cn-card.locked .cn-easy,.cn-card.locked .cn-ex{filter:blur(5px);opacity:.5;user-select:none;pointer-events:none}',
      '.cn-card.locked .lock-veil p{font-size:12px}',
      '.cn-state{padding:26px 10px;text-align:center;font-size:13px;font-weight:600;color:var(--ink-2);line-height:1.55}',
      '.quiz-banner.cn-banner{background:linear-gradient(120deg,#FFF4D6 0%,#FFFFFF 62%);border-color:#F0D9A8;margin-top:8px}',
      '.quiz-banner.cn-banner .qb-ico{background:#FFF1CC;color:#8A5B00}',
      '.quiz-banner.cn-banner .qb-badge{background:#D99422}',
      '.quiz-banner.cn-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.cn-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  #cnLangTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #cnCatTabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px 6px;overflow-x:visible}',
      '  #cnLangTabs .ctab,#cnCatTabs .mtab{justify-content:center;min-width:0;width:100%;overflow:hidden}',
      '  #cnScroll{align-items:start}',
      '  #cnLangTabs .ctab{font-size:12px;padding:8px 8px}',
      '  #cnCatTabs .mtab{font-size:11px;padding:5px 8px}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #connectorsMount 안에 #viewConnectors 를 그린다 ── */
  function mountView() {
    if ($('viewConnectors')) { view = $('viewConnectors'); return; }
    var host = $('connectorsMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'connectorsMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewConnectors" class="pack culture-view cn-view" hidden aria-label="연결어·접속사·부사 100팩">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="cnBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🔗 연결어·접속사·부사 100팩</b><span id="cnSubtitle">10개 언어 · 이어 주는 풀 · 느낌 꾸며 주는 말 · 쿠션 말</span></div>' +
          '<span class="free-chip" id="cnChip">맛보기 20개</span>' +
        '</header>' +
        '<div class="ctabs" id="cnLangTabs" role="tablist" aria-label="언어 선택"></div>' +
        '<div class="mtabs" id="cnCatTabs" role="tablist" aria-label="분류 필터"></div>' +
        '<div class="pack-scroll" id="cnScroll"></div>' +
      '</section>';
    view = $('viewConnectors');
  }

  /* ── 홈 배너: 직장·비즈니스 팩 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('connectorsBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner cn-banner';
    btn.id = 'connectorsBanner';
    btn.setAttribute('aria-label', '연결어·접속사·부사 100팩 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">🔗</span>' +
      '<span class="qb-txt">' +
        '<b>연결어·접속사·부사 100팩 <span class="qb-badge">10개 언어</span></b>' +
        '<small>이어 주는 풀 · 느낌 꾸며 주는 말 · 쿠션 말 · 반말↔존댓말 · 20개 맛보기 체험</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openConnectors);
    var anchor = $('businessPackBanner') || $('travelKitBanner') || $('mistakesBanner') || $('humorBanner') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 필터 계산 ── */
  function langCount(langId) {
    var n = 0, arr = items();
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (langId !== 'all' && it.lang !== langId) continue;
      if (cnCat !== 'all' && it.cat !== cnCat) continue;
      n++;
    }
    return n;
  }
  function catCount(catId) {
    var n = 0, arr = items();
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (catId !== 'all' && it.cat !== catId) continue;
      if (cnLang !== 'all' && it.lang !== cnLang) continue;
      n++;
    }
    return n;
  }
  function filtered() {
    return items().filter(function (it) {
      return (cnLang === 'all' || it.lang === cnLang) && (cnCat === 'all' || it.cat === cnCat);
    });
  }

  /* ── 칩 렌더 ── */
  function renderChips() {
    var langTabs = $('cnLangTabs');
    if (langTabs) {
      var html = '<button type="button" class="ctab' + (cnLang === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (cnLang === 'all' ? 'true' : 'false') + '" data-lang="all">전체 <span class="ctab-n">' + count(langCount('all')) + '</span></button>';
      for (var i = 0; i < LANGS.length; i++) {
        var L = LANGS[i];
        var on = cnLang === L.id;
        html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(L.id) + '">' + esc(L.flag + ' ' + L.name) + ' <span class="ctab-n">' + count(langCount(L.id)) + '</span></button>';
      }
      langTabs.innerHTML = html;
    }
    var catTabs = $('cnCatTabs');
    if (catTabs) {
      var html2 = '<button type="button" class="mtab' + (cnCat === 'all' ? ' on' : '') + '" role="tab" aria-selected="' + (cnCat === 'all' ? 'true' : 'false') + '" data-cat="all">전체 <span class="mt-n">' + count(catCount('all')) + '</span></button>';
      for (var j = 0; j < CATS.length; j++) {
        var c = CATS[j];
        var on2 = cnCat === c.id;
        html2 += '<button type="button" class="mtab' + (on2 ? ' on' : '') + '" role="tab" aria-selected="' + (on2 ? 'true' : 'false') + '" data-cat="' + esc(c.id) + '">' + c.emoji + ' ' + esc(c.name) + ' <span class="mt-n">' + count(catCount(c.id)) + '</span></button>';
      }
      catTabs.innerHTML = html2;
    }
  }

  /* ── 🔊 듣기 (MalPopTTS) ── */
  function resetListenBtn() {
    if (cnPlayingBtn) {
      cnPlayingBtn.classList.remove('playing');
      cnPlayingBtn.textContent = '🔊';
      cnPlayingBtn = null;
    }
  }
  function speakText(text, L, btn) {
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetListenBtn();
    cnPlayingBtn = btn;
    var seq = ++cnSpeakSeq;
    btn.classList.add('playing');
    btn.textContent = '🔊…';
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: text, lang: L.tts, rate: 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== cnSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== cnSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }

  /* ── 카드 1장 ── */
  function buildCard(it, idx) {
    var L = langById(it.lang);
    var c = catById(it.cat);
    var locked = !isFree(it) && !isPro();
    var num = String(idx + 1).padStart(2, '0');
    var art = document.createElement('article');
    art.className = 'line-card cn-card' + (locked ? ' locked' : '');
    art.dataset.id = it.id;
    art.dataset.lang = it.lang;
    art.dataset.cat = it.cat;

    var head = '<div class="lc-top">' +
      '<span class="lc-num">' + num + '</span>' +
      '<span class="lc-tag">' + esc(L.flag + ' ' + L.name) + '</span>' +
      '<span class="cn-badge cn-c-' + esc(it.cat) + '">' + c.emoji + ' ' + esc(c.name) + '</span>' +
      (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">맛보기 체험</span>') +
      '</div>';

    var body = '';
    if (it.cat === 'pair' && it.casual && it.polite) {
      body += '<div class="cn-pair-box">' +
          '<span class="cn-pair-lab">😎 반말 · 친구에게</span>' +
          '<div class="cn-pair-row">' +
            '<div class="cn-main-txt">' +
              '<p class="cn-text" lang="' + esc(L.tts) + '" translate="no">' + esc(it.casual.text) + '</p>' +
              '<p class="cn-rom" translate="no">🔊 ' + esc(it.casual.pron) + '</p>' +
              '<p class="cn-ko" translate="no">“' + esc(it.casual.ko) + '”</p>' +
            '</div>' +
            (locked ? '' : '<button type="button" class="cn-listen" data-say="casual" aria-label="반말 듣기" title="반말 듣기">🔊</button>') +
          '</div>' +
        '</div>' +
        '<div class="cn-pair-box polite">' +
          '<span class="cn-pair-lab">🙇 존댓말 · 어른·가게에서</span>' +
          '<div class="cn-pair-row">' +
            '<div class="cn-main-txt">' +
              '<p class="cn-text" lang="' + esc(L.tts) + '" translate="no">' + esc(it.polite.text) + '</p>' +
              '<p class="cn-rom" translate="no">🔊 ' + esc(it.polite.pron) + '</p>' +
              '<p class="cn-ko" translate="no">“' + esc(it.polite.ko) + '”</p>' +
            '</div>' +
            (locked ? '' : '<button type="button" class="cn-listen" data-say="polite" aria-label="존댓말 듣기" title="존댓말 듣기">🔊</button>') +
          '</div>' +
        '</div>';
    } else {
      body += '<div class="cn-main">' +
          '<div class="cn-main-txt">' +
            '<p class="cn-text" lang="' + esc(L.tts) + '" translate="no">' + esc(it.text) + '</p>' +
            (it.pron ? '<p class="cn-rom" translate="no">🔊 ' + esc(it.pron) + '</p>' : '') +
            '<p class="cn-ko" translate="no">“' + esc(it.ko) + '”</p>' +
          '</div>' +
          (locked ? '' : '<button type="button" class="cn-listen" data-say="main" aria-label="' + esc(it.text) + ' 듣기" title="원어 듣기">🔊</button>') +
        '</div>';
    }

    var tail = '<p class="cn-easy"><b>💡 쉬운 한 줄 뜻풀이</b>' + esc(it.easy) + '</p>' +
      '<div class="cn-ex"><span class="cn-ex-lab">🗣️ 예시</span>' +
        '<p class="cn-ex-t" lang="' + esc(L.tts) + '" translate="no">' + esc(it.ex.text) + '</p>' +
        '<p class="cn-ex-ko" translate="no">' + esc(it.ex.ko) + '</p>' +
      '</div>' +
      (locked ? '<div class="lock-veil"><p>🔒 이 연결어는 Pro에서 열려요</p><button type="button" class="cn-unlock-btn">Pro 보기</button></div>' : '');

    art.innerHTML = head + body + tail;

    if (locked) {
      art.addEventListener('click', openCnPaywall);
    } else {
      var btns = art.querySelectorAll('.cn-listen');
      for (var b = 0; b < btns.length; b++) {
        (function (btn) {
          btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var which = btn.getAttribute('data-say');
            var t = which === 'casual' ? it.casual.text : (which === 'polite' ? it.polite.text : it.text);
            speakText(t, L, btn);
          });
        })(btns[b]);
      }
    }
    return art;
  }

  function openCnPaywall() {
    if (typeof openPaywall === 'function') openPaywall('connectors');
    else if (typeof toast === 'function') toast('이 연결어는 Pro에서 열려요');
  }

  /* ── 목록 렌더 ── */
  function renderConnectors() {
    if (!view) return;
    var sc = $('cnScroll');
    if (!sc) return;
    if (!data() || !items().length) {
      renderChips();
      sc.innerHTML = '<p class="cn-state">🔗 연결어 100팩을 불러오는 중이에요…</p>';
      return;
    }
    renderChips();
    var list = filtered();
    var total = items().length;
    var freeN = 0;
    items().forEach(function (x) { if (isFree(x)) freeN++; });

    var guide = '<div class="cn-guide">' +
        '<div class="cn-guide-t">🔎 이게 뭐예요? — 쉬운 한 줄 설명</div>' +
        '<ul class="cn-guide-list">' +
          CATS.map(function (c) {
            return '<li><b>' + c.emoji + ' ' + esc(c.name) + ' = ' + esc(c.plain) + '</b><span>' + esc(c.guide) + '</span></li>';
          }).join('') +
        '</ul>' +
      '</div>';

    var intro = document.createElement('div');
    intro.className = 'pack-intro cn-intro';
    intro.innerHTML =
      '<div class="pack-intro-top">' +
        '<span class="pack-intro-ico pat-intro-ico cn-intro-ico">🔗</span>' +
        '<div class="pack-intro-txt">' +
          '<b>연결어·접속사·부사 100팩 — 말문을 이어 주는 작은 말들</b>' +
          '<span class="tutor-tag">10개 언어 × 10개 = 100개 · 5분류 × 20개</span>' +
        '</div>' +
        '<span class="pack-intro-cnt" id="cnCnt">' + count(list.length) + '개</span>' +
      '</div>' +
      '<p class="pack-intro-desc">한국인이 외국어로 말할 때 문장을 자연스럽게 이어 주는 연결어·접속사·부사·추임새·반말↔존댓말 100개. 카드마다 초보자용 쉬운 한 줄 뜻풀이와 예시가 있어요. 언어별 대표 2개(총 ' + freeN + '개)는 맛보기 체험 · 나머지 ' + count(total - freeN) + '개는 Pro.</p>' +
      guide;

    var frag = document.createDocumentFragment();
    frag.appendChild(intro);
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'voc-state-card';
      empty.innerHTML = '<span class="voc-state-ico">🔍</span><b>조건에 맞는 연결어가 없어요</b><p>다른 언어나 분류를 골라 보세요</p>';
      frag.appendChild(empty);
    } else {
      for (var i = 0; i < list.length; i++) frag.appendChild(buildCard(list[i], i));
    }

    var cta = document.createElement('div');
    cta.className = 'pack-cta';
    cta.innerHTML =
      '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
      '<h3>연결어·접속사·부사 100팩, 전부 열어볼까요?</h3>' +
      '<p>10개 언어 × 10개 = 100개 (' + freeN + '개 맛보기 체험 / ' + count(total - freeN) + '개 Pro)<br>연결어·접속사·부사·추임새·반말↔존댓말 + 쉬운 한 줄 뜻풀이·예시·🔊 듣기</p>' +
      '<button type="button" id="cnCtaBtn">Pro 월 ₩9,900으로 열기</button>';
    frag.appendChild(cta);

    sc.innerHTML = '';
    sc.appendChild(frag);
    var cbtn = $('cnCtaBtn');
    if (cbtn) cbtn.addEventListener('click', openCnPaywall);
    try { sc.scrollTop = 0; } catch (e) {}

    var sub = $('cnSubtitle');
    if (sub) {
      var parts = [];
      parts.push(cnLang === 'all' ? '10개 언어' : langById(cnLang).flag + ' ' + langById(cnLang).name);
      if (cnCat !== 'all') parts.push(catById(cnCat).name);
      parts.push(count(list.length) + '개');
      sub.textContent = parts.join(' · ');
    }
    var chip = $('cnChip');
    if (chip) chip.textContent = (cnLang === 'all' && cnCat === 'all') ? '맛보기 ' + freeN + '개' : count(list.length) + '개';
  }

  /* ── 화면 열기/닫기 ── */
  function openConnectors() {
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
    renderConnectors();
    ensureData(function () { if (view && !view.hidden) renderConnectors(); });
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideConnectors() {
    if (!view) return;
    view.hidden = true;
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('cnBackBtn');
    if (back) back.addEventListener('click', function () {
      hideConnectors();
      if (typeof showHome === 'function') showHome();
    });

    var langTabs = $('cnLangTabs');
    if (langTabs) langTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.dataset.lang || 'all';
      if (v === cnLang) return;
      cnLang = v;
      renderConnectors();
    });
    var catTabs = $('cnCatTabs');
    if (catTabs) catTabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.mtab') : null;
      if (!b) return;
      var v = b.dataset.cat || 'all';
      if (v === cnCat) return;
      cnCat = v;
      renderConnectors();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideConnectors();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈·유머·직역 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideConnectors(); return; }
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

  window.__malpopConnectors = {
    LANGS: LANGS,
    CATS: CATS,
    ensureData: ensureData,
    items: items,
    openConnectors: openConnectors,
    hideConnectors: hideConnectors,
    render: renderConnectors,
    getState: function () { return { lang: cnLang, cat: cnCat, filtered: filtered().length, loaded: items().length }; },
    setFilter: function (lang, cat) {
      if (typeof lang === 'string') cnLang = lang;
      if (typeof cat === 'string') cnCat = cat;
    }
  };
})();
