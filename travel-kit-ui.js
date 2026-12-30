/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — ✈️ 해외여행 생존 키트 10개국 · travel-kit-ui.js (v1.0 · 2026-12-27)
   · 데이터: travel-kit-data.js (window.MALPOP_TRAVEL_KIT) — 10개 언어권 × (앱 6 · 꿀팁 4 · 생존 문장 3 · 긴급번호)
   · 화면: index.html 의 #travelKitMount 안에 #viewTravelKit(드로어)를 그리고, 홈에 배너를 끼운다
   · 10개 국가(언어) 칩 — 고르면 그 나라의 훅·요약·긴급번호(tel: 링크)를 바로 보여준다
   · 맛보기 = hook_ko · summary_ko · 긴급번호(영사콜센터 0404 포함, 탭하면 전화)
     Pro 보너스 = 필수 앱 6개(공식 링크) · 현지 꿀팁 4가지 · 도착 1초 생존 문장 3개(🔊 MalPopTTS)
   · Pro 상태 = window.APP_IS_PRO === true (Google Play Billing 연결 전에는 항상 false = 맛보기 미리보기)
   · Pro 잠금 화면의 'Pro 보너스 보기' → 기존 페이월(openPaywall('travelkit'))
   · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다 (다른 파일 수정 없이 동작)
   · 로드 순서: index.html(인라인) → tts.js → data-*.js → … → mistakes-ui.js → travel-kit-data.js → 이 파일
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA = window.MALPOP_TRAVEL_KIT;
  if (!DATA || !Array.isArray(DATA.countries) || !DATA.countries.length) {
    try { console.warn('[travel-kit] data missing — travel-kit-data.js 를 먼저 불러 주세요'); } catch (e) {}
    return;
  }

  var COUNTRIES = DATA.countries;
  var ORDER = DATA.country_order || COUNTRIES.map(function (c) { return c.id; });
  var CATS = DATA.categories || [];
  var UI = DATA.ui_ko || {};
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewBusinessPack', 'viewTone'];

  var KLOOK_AFFILIATE_URL = 'https://saleinfo.co.kr/rO5HgH';   // Adpick Klook 수익링크 (제휴 고지 필수)
  var tkLang = ORDER[0] || COUNTRIES[0].id;   // 언어(국가) id
  var tkPlayingBtn = null;
  var tkSpeakSeq = 0;
  var view = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function isPro() { return window.APP_IS_PRO === true; }
  function countryById(id) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].id === id) return COUNTRIES[i];
    return COUNTRIES[0];
  }
  function catLabel(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return (CATS[i].emoji ? CATS[i].emoji + ' ' : '') + (CATS[i].name_ko || id);
    return '📱';
  }
  function safeUrl(u) {
    var s = String(u || '').trim();
    return /^(https:\/\/|tel:)/i.test(s) ? s : '';
  }
  function emgTotal(c) {
    var e = c.emergency || {};
    var n = (e.lines || []).length + (e.consular ? 1 : 0) + (e.embassy ? 1 : 0) + (e.embassy_alt ? 1 : 0);
    return n;
  }
  function statsLine(c) {
    var t = UI.statsTemplate || '앱 {apps}개 · 꿀팁 {rules}가지 · 생존 문장 {phrases}개 · 긴급번호 {lines}개';
    return t.replace('{apps}', String(c.apps.length)).replace('{rules}', String(c.culture_rules.length))
      .replace('{phrases}', String(c.one_line_phrases.length)).replace('{lines}', String(emgTotal(c)));
  }

  /* ── CSS (index.html 은 건드리지 않고 여기서 한 번만 주입) ── */
  function injectCss() {
    if ($('travelKitStyle')) return;
    var st = document.createElement('style');
    st.id = 'travelKitStyle';
    st.textContent = [
      '#travelKitMount{display:block}',
      '.tk-view .pack-top{padding-bottom:6px}',
      '#tkTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '.tk-intro .pack-intro-ico{background:var(--sky);color:var(--sky-ink)}',
      '.tk-hook{font-size:13px;font-weight:800;color:var(--coral-d);line-height:1.45;background:var(--coral-soft);border:1px solid var(--coral-line);border-radius:12px;padding:8px 10px;overflow-wrap:anywhere}',
      '.tk-stats{font-size:11.5px;font-weight:800;color:var(--sky-ink);background:var(--sky);border-radius:999px;padding:4px 10px;align-self:flex-start;overflow-wrap:anywhere}',
      '.tk-sec-title{display:flex;align-items:center;gap:6px;flex-wrap:wrap;row-gap:2px;margin:8px 2px 0;font-size:14px;font-weight:800;letter-spacing:-.01em;color:var(--ink)}',
      '.tk-sec-title small{font-size:11px;font-weight:700;color:var(--ink-3)}',
      '.tk-emg{display:flex;align-items:center;gap:9px;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--coral-cta);border-radius:16px;padding:10px 11px;box-shadow:var(--shadow);text-decoration:none;color:inherit;min-width:0}',
      '.tk-emg:active{transform:scale(.99)}',
      '.tk-emg-ico{flex:none;width:36px;height:36px;border-radius:12px;background:var(--coral-soft);display:grid;place-items:center;font-size:18px}',
      '.tk-emg-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}',
      '.tk-emg-num{font-size:19px;font-weight:800;line-height:1.2;color:var(--ink);letter-spacing:-.01em;overflow-wrap:anywhere}',
      '.tk-emg-lab{font-size:11.5px;font-weight:800;color:var(--ink-2);line-height:1.35;overflow-wrap:anywhere}',
      '.tk-emg-note{font-size:11px;font-weight:600;color:var(--ink-3);line-height:1.35;overflow-wrap:anywhere}',
      '.tk-emg-go{flex:none;font-size:18px;line-height:1}',
      '.tk-emg.consular{border-left-color:#1F5FA8;background:linear-gradient(150deg,#EEF5FE 0%,#FFFFFF 70%)}',
      '.tk-emg.consular .tk-emg-ico{background:var(--sky);color:var(--sky-ink)}',
      '.tk-emg.embassy{border-left-color:#94570B;background:linear-gradient(150deg,#FFF8E8 0%,#FFFFFF 70%)}',
      '.tk-emg.embassy .tk-emg-ico{background:var(--sand);color:var(--sand-ink)}',
      '.tk-emg-tip{font-size:12px;color:var(--ink-2);line-height:1.5;background:var(--bg-2);border:1px solid var(--line);border-radius:12px;padding:8px 10px;overflow-wrap:anywhere}',
      '.tk-ext-row{display:flex;flex-wrap:wrap;gap:6px}',
      '.tk-ext{display:inline-flex;align-items:center;gap:4px;max-width:100%;font-size:11.5px;font-weight:800;color:var(--sky-ink);background:var(--sky);border-radius:999px;padding:6px 10px;text-decoration:none;overflow-wrap:anywhere;word-break:break-all}',
      '.tk-lockbar,.tk-locked{display:flex;flex-direction:column;align-items:flex-start;gap:6px;background:linear-gradient(150deg,#FFF8E8 0%,#FFFFFF 76%);border:1px dashed var(--sand-line);border-radius:18px;padding:12px 13px}',
      '.tk-lockbar b,.tk-locked b{font-size:13.5px;font-weight:800;color:var(--ink);line-height:1.4}',
      '.tk-lockbar p,.tk-locked p{font-size:12px;color:var(--ink-2);line-height:1.5}',
      '.tk-lock-list{display:flex;flex-wrap:wrap;gap:5px;list-style:none;padding:0;margin:0}',
      '.tk-lock-list li{font-size:11.5px;font-weight:800;color:var(--sand-ink);background:var(--sand);border-radius:999px;padding:4px 9px}',
      '.tk-pro-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:40px;padding:8px 14px;border-radius:12px;background:var(--coral-cta);color:#fff;font-size:13px;font-weight:800;white-space:nowrap}',
      '.tk-pro-note{font-size:12px;font-weight:800;color:var(--mint-ink);background:var(--mint);border:1px solid #BFE3D2;border-radius:12px;padding:8px 10px}',
      '.tk-app-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap;row-gap:4px;margin-bottom:5px}',
      '.tk-app-emo{flex:none;width:32px;height:32px;border-radius:10px;background:var(--sky);display:grid;place-items:center;font-size:17px}',
      '.tk-app-name{font-size:15.5px;font-weight:800;letter-spacing:-.01em;line-height:1.25;overflow-wrap:anywhere}',
      '.tk-app-ko{font-size:12px;font-weight:700;color:var(--ink-3)}',
      '.tk-app-tag{font-size:12.5px;font-weight:800;color:var(--sky-ink);line-height:1.4;overflow-wrap:anywhere}',
      '.tk-app-why{margin-top:6px;font-size:12.5px;color:var(--ink-2);line-height:1.5;overflow-wrap:anywhere}',
      '.tk-app-why b{color:var(--ink)}',
      '.tk-tips{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:4px}',
      '.tk-tips li{font-size:12px;color:#6B4B14;line-height:1.45;background:#FFF7E3;border:1px solid var(--sand-line);border-radius:10px;padding:6px 9px;overflow-wrap:anywhere}',
      '.tk-app-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.tk-link{display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:800;color:var(--ink);background:var(--bg-2);border:1px solid var(--line);border-radius:999px;padding:6px 10px;text-decoration:none;white-space:nowrap}',
      '.tk-link.play{background:var(--mint);color:var(--mint-ink);border-color:#BFE3D2}',
      '.tk-rule-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap;row-gap:4px;margin-bottom:5px}',
      '.tk-rule-emo{font-size:17px;line-height:1}',
      '.tk-rule-title{font-size:14.5px;font-weight:800;line-height:1.4;letter-spacing:-.01em;overflow-wrap:anywhere}',
      '.tk-rule-body{margin-top:5px;font-size:12.5px;color:var(--ink-2);line-height:1.55;overflow-wrap:anywhere}',
      '.tk-rule-src{margin-top:6px;font-size:11px;font-weight:700;color:var(--ink-3);overflow-wrap:anywhere;word-break:break-all}',
      '.tk-rule-src a{color:var(--sky-ink)}',
      '.tk-ph-text{font-size:21px;font-weight:800;line-height:1.3;letter-spacing:-.01em;overflow-wrap:anywhere}',
      '.tk-ph-rom{font-size:13px;font-weight:800;color:var(--coral-d);margin-top:3px;overflow-wrap:anywhere}',
      '.tk-ph-ko{font-size:13px;font-weight:700;color:var(--ink-2);line-height:1.45;margin-top:5px;overflow-wrap:anywhere}',
      '.tk-ph-tip{margin-top:7px;font-size:12px;color:#6B4B14;line-height:1.45;padding:8px 10px;background:#FFF7E3;border:1px solid var(--sand-line);border-radius:12px;overflow-wrap:anywhere}',
      '.tk-ph-tip b{color:var(--sand-ink)}',
      '.tk-listen{flex:none;margin-left:auto;width:34px;height:34px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;font-size:16px;line-height:1}',
      '.tk-listen.playing{background:var(--coral-soft);border-color:var(--coral-line)}',
      '.tk-listen:focus-visible{outline:2px solid var(--coral);outline-offset:2px}',
      '.tk-foot{font-size:11px;color:var(--ink-3);line-height:1.5;overflow-wrap:anywhere}',
      '.tk-klook{margin-top:10px;padding:12px 13px;border-radius:18px;background:linear-gradient(150deg,#E8F7F0 0%,#FFFFFF 76%);border:1px solid #BFE3D2;display:flex;flex-direction:column;gap:8px;min-width:0}',
      '.tk-klook-head{display:flex;align-items:center;gap:9px;min-width:0}',
      '.tk-klook-ico{flex:none;width:36px;height:36px;border-radius:12px;background:var(--mint);display:grid;place-items:center;font-size:18px;line-height:1}',
      '.tk-klook-txt{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.tk-klook-txt b{font-size:13.5px;font-weight:800;color:var(--ink);line-height:1.35;overflow-wrap:anywhere}',
      '.tk-klook-txt small{font-size:11.5px;font-weight:600;color:var(--ink-2);line-height:1.4;overflow-wrap:anywhere}',
      '.tk-klook-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:42px;padding:9px 14px;border-radius:12px;background:var(--coral-cta);color:#fff;font-size:13px;font-weight:800;text-decoration:none;white-space:nowrap}',
      '.tk-klook-btn:active{transform:scale(.98)}',
      '.tk-klook-note{font-size:10.5px;font-weight:600;color:var(--ink-3);line-height:1.45;overflow-wrap:anywhere}',
      '.quiz-banner.tk-banner{background:linear-gradient(120deg,#E8F2FD 0%,#FFFFFF 62%);border-color:#BFD7F5;margin-top:8px}',
      '.quiz-banner.tk-banner .qb-ico{background:var(--sky);color:var(--sky-ink)}',
      '.quiz-banner.tk-banner .qb-badge{background:#1F5FA8}',
      '.quiz-banner.tk-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.tk-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  #tkTabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #tkTabs .ctab{justify-content:center;min-width:0;width:100%;overflow:hidden;font-size:12px;padding:8px 6px}',
      '  #tkScroll{align-items:start}',
      '  .tk-hero,.tk-sec-title,.tk-emg-tip,.tk-lockbar,.tk-locked,.tk-pro-note,.tk-ext-row,.tk-foot{grid-column:1 / -1}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #travelKitMount 안에 #viewTravelKit 을 그린다 ── */
  function mountView() {
    if ($('viewTravelKit')) { view = $('viewTravelKit'); return; }
    var host = $('travelKitMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'travelKitMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewTravelKit" class="pack culture-view tk-view" hidden aria-label="해외여행 생존 키트 10개국">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="tkBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>✈️ 해외여행 생존 키트</b><span id="tkSubtitle">10개국 · 긴급번호 기본 제공 · Pro 보너스</span></div>' +
          '<span class="free-chip" id="tkChip">긴급번호 기본 제공</span>' +
        '</header>' +
        '<div class="ctabs" id="tkTabs" role="tablist" aria-label="여행 국가(언어) 선택"></div>' +
        '<div class="pack-scroll" id="tkScroll"></div>' +
      '</section>';
    view = $('viewTravelKit');
  }

  /* ── 홈 배너: 직역 교정 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('travelKitBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner tk-banner';
    btn.id = 'travelKitBanner';
    btn.setAttribute('aria-label', '해외여행 생존 키트 10개국 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">✈️</span>' +
      '<span class="qb-txt">' +
        '<b>해외여행 생존 키트 <span class="qb-badge">Pro 보너스</span></b>' +
        '<small>10개국 필수 앱 · 긴급번호 0404 · 현지 꿀팁 4 · 생존 문장 3</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openTravelKit);
    var anchor = $('mistakesBanner') || $('humorBanner') || $('songsMount') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 국가(언어) 칩 ── */
  function renderTabs() {
    var tabs = $('tkTabs');
    if (!tabs) return;
    var html = '';
    for (var i = 0; i < ORDER.length; i++) {
      var c = countryById(ORDER[i]);
      var on = tkLang === c.id;
      html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(c.id) + '" title="' + esc(c.lang_ko || '') + '">' + esc(c.flag + ' ' + c.country_ko) + '</button>';
    }
    tabs.innerHTML = html;
  }

  /* ── 긴급번호 카드 (기본 제공 · tel: 링크) ── */
  function emgCard(o, kind) {
    var tel = safeUrl(o.tel);
    var el = document.createElement(tel ? 'a' : 'div');
    el.className = 'tk-emg' + (kind ? ' ' + kind : '');
    if (tel) { el.href = tel; el.setAttribute('aria-label', (o.label_ko || '') + ' ' + (o.number || '') + ' 전화 걸기'); }
    var reg = o.region_ko ? o.region_ko + ' · ' : '';
    el.innerHTML =
      '<span class="tk-emg-ico" aria-hidden="true">' + esc(o.emoji || (kind === 'consular' ? '🇰🇷' : kind === 'embassy' ? '🏛️' : '🚨')) + '</span>' +
      '<span class="tk-emg-body">' +
        '<span class="tk-emg-num">' + esc(o.number || '') + '</span>' +
        '<span class="tk-emg-lab">' + esc(reg + (o.label_ko || '')) + '</span>' +
        (o.note_ko ? '<span class="tk-emg-note">' + esc(o.note_ko) + '</span>' : '') +
      '</span>' +
      (tel ? '<span class="tk-emg-go" aria-hidden="true">📞</span>' : '');
    return el;
  }

  /* ── 앱 카드 1장 (Pro) ── */
  function appCard(app) {
    var art = document.createElement('article');
    art.className = 'line-card tk-app';
    var links = app.links || {};
    var linkHtml = [];
    var u1 = safeUrl(links.play); if (u1) linkHtml.push('<a class="tk-link play" href="' + esc(u1) + '" target="_blank" rel="noopener noreferrer">▶ ' + esc(UI.playLabel || 'Google Play') + '</a>');
    var u2 = safeUrl(links.ios); if (u2) linkHtml.push('<a class="tk-link" href="' + esc(u2) + '" target="_blank" rel="noopener noreferrer"> ' + esc(UI.appStoreLabel || 'App Store') + '</a>');
    var u3 = safeUrl(links.web); if (u3) linkHtml.push('<a class="tk-link" href="' + esc(u3) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(UI.webLabel || '공식 사이트') + '</a>');
    var tips = '';
    if (Array.isArray(app.tips_ko) && app.tips_ko.length) {
      tips = '<ul class="tk-tips">' + app.tips_ko.map(function (t) { return '<li>💡 ' + esc(t) + '</li>'; }).join('') + '</ul>';
    }
    art.innerHTML =
      '<div class="tk-app-head">' +
        '<span class="tk-app-emo" aria-hidden="true">' + esc(app.emoji || '📱') + '</span>' +
        '<b class="tk-app-name" translate="no">' + esc(app.name || '') + '</b>' +
        (app.name_ko ? '<span class="tk-app-ko">' + esc(app.name_ko) + '</span>' : '') +
        '<span class="lc-tag">' + esc(catLabel(app.category)) + '</span>' +
        (app.region_ko ? '<span class="lc-tag">' + esc(app.region_ko) + '</span>' : '') +
      '</div>' +
      (app.tagline_ko ? '<p class="tk-app-tag">' + esc(app.tagline_ko) + '</p>' : '') +
      (app.why_ko ? '<p class="tk-app-why"><b>' + esc(UI.whyLabel || '왜 필수?') + '</b> ' + esc(app.why_ko) + '</p>' : '') +
      tips +
      (linkHtml.length ? '<div class="tk-app-links">' + linkHtml.join('') + '</div>' : '');
    return art;
  }

  /* ── 현지 꿀팁 카드 1장 (Pro) ── */
  function ruleCard(r) {
    var art = document.createElement('article');
    art.className = 'line-card tk-rule';
    var src = safeUrl(r.source_url);
    art.innerHTML =
      '<div class="tk-rule-top">' +
        '<span class="tk-rule-emo" aria-hidden="true">' + esc(r.emoji || '🧭') + '</span>' +
        (r.region_ko ? '<span class="lc-tag">' + esc(r.region_ko) + '</span>' : '') +
        (r.category ? '<span class="lc-mood">' + esc(r.category) + '</span>' : '') +
      '</div>' +
      '<p class="tk-rule-title">' + esc(r.title_ko || '') + '</p>' +
      '<p class="tk-rule-body">' + esc(r.body_ko || '') + '</p>' +
      (src ? '<p class="tk-rule-src">' + esc(UI.sourceLabel || '출처') + ': <a href="' + esc(src) + '" target="_blank" rel="noopener noreferrer">' + esc(r.source_label_ko || src) + '</a></p>' : '');
    return art;
  }

  /* ── 도착 1초 생존 문장 카드 1장 (Pro · 🔊 TTS) ── */
  function phraseCard(ph, idx, c) {
    var art = document.createElement('article');
    art.className = 'line-card tk-phrase';
    art.innerHTML =
      '<div class="lc-top">' +
        '<span class="lc-num">' + String(idx + 1).padStart(2, '0') + '</span>' +
        '<span class="lc-tag">' + esc(c.flag + ' ' + c.country_ko) + '</span>' +
        '<span class="lc-mood">💬 ' + esc(UI.sectionPhrases ? UI.sectionPhrases.replace(/^💬\s*/, '') : '생존 문장') + '</span>' +
        '<button type="button" class="tk-listen" aria-label="' + esc(ph.text) + ' 듣기" title="원어 듣기">🔊</button>' +
      '</div>' +
      '<p class="tk-ph-text" lang="' + esc(c.tts || 'en-US') + '" translate="no">' + esc(ph.text) + '</p>' +
      (ph.pron_ko ? '<p class="tk-ph-rom" translate="no">🔊 ' + esc(ph.pron_ko) + '</p>' : '') +
      '<p class="tk-ph-ko" translate="no">“' + esc(ph.ko) + '”</p>' +
      (ph.tip_ko ? '<p class="tk-ph-tip"><b>💡 꿀팁</b> ' + esc(ph.tip_ko) + '</p>' : '');
    var lb = art.querySelector('.tk-listen');
    if (lb) lb.addEventListener('click', function () { speakText(ph.text, c.tts || 'en-US', lb); });
    return art;
  }

  /* ── 🔊 생존 문장 듣기 (MalPopTTS) ── */
  function resetListenBtn() {
    if (tkPlayingBtn) {
      tkPlayingBtn.classList.remove('playing');
      tkPlayingBtn.textContent = '🔊';
      tkPlayingBtn = null;
    }
  }
  function speakText(text, tts, btn) {
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (typeof toast === 'function') toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetListenBtn();
    tkPlayingBtn = btn;
    var seq = ++tkSpeakSeq;
    btn.classList.add('playing');
    btn.textContent = '🔊…';
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: text, lang: tts, rate: 1.0, pitch: 1.03 })).then(function (res) {
        if (seq !== tkSpeakSeq) return;
        resetListenBtn();
        if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
          window.MalPopTTS.notifyFailure(res);
        }
      }).catch(function () {
        if (seq !== tkSpeakSeq) return;
        resetListenBtn();
      });
    } catch (e) {
      resetListenBtn();
      if (typeof toast === 'function') toast('소리를 재생하지 못했어요');
    }
  }

  function openTkPaywall() {
    if (typeof openPaywall === 'function') openPaywall('travelkit');
    else if (typeof toast === 'function') toast('이 키트는 Pro 보너스에서 열려요');
  }

  function addOfficialRow(sc, c) {
    var e = c.emergency || {};
    var links = [];
    var u1 = safeUrl(e.official_url);
    if (u1) links.push('<a class="tk-ext" href="' + esc(u1) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(e.official_label_ko || UI.officialLabel || '외교부 해외안전여행') + '</a>');
    var u2 = safeUrl(e.official_url_alt);
    if (u2) links.push('<a class="tk-ext" href="' + esc(u2) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(e.official_label_alt_ko || (UI.officialLabel || '외교부 해외안전여행')) + '</a>');
    var cons = e.consular || {};
    var u3 = safeUrl(cons.official_url);
    if (u3) links.push('<a class="tk-ext" href="' + esc(u3) + '" target="_blank" rel="noopener noreferrer">↗ ' + esc(cons.official_label_ko || '0404.go.kr') + '</a>');
    if (!links.length) return;
    var row = document.createElement('div');
    row.className = 'tk-ext-row';
    row.innerHTML = links.join('');
    sc.appendChild(row);
  }

  /* ── 🎟️ 클룩(Klook) 제휴 예약 카드 — 맛보기 미리보기·Pro 양쪽 모두 표시 (공식 앱 6개에는 포함하지 않음) ── */
  function klookCard() {
    var el = document.createElement('aside');
    el.className = 'tk-klook';
    el.id = 'tkKlookCard';
    el.setAttribute('aria-label', UI.klookTitle || '클룩(Klook) 예약');
    el.innerHTML =
      '<div class="tk-klook-head">' +
        '<span class="tk-klook-ico" aria-hidden="true">🎟️</span>' +
        '<div class="tk-klook-txt">' +
          '<b>' + esc(UI.klookTitle || '🎟️ 클룩(Klook)으로 투어·입장권·교통패스 예약') + '</b>' +
          (UI.klookSub ? '<small>' + esc(UI.klookSub) + '</small>' : '') +
        '</div>' +
      '</div>' +
      '<a class="tk-klook-btn" id="tkKlookLink" href="' + esc(KLOOK_AFFILIATE_URL) + '" target="_blank" rel="noopener noreferrer sponsored" data-affiliate="klook">' + esc(UI.klookBtn || '클룩에서 예약하기') + ' <span aria-hidden="true">↗</span></a>' +
      '<p class="tk-klook-note" id="tkKlookNote">' + esc(UI.klookNote || '일부 여행 링크(클룩 등)는 제휴 링크로, 예약 시 추가 비용 없이 소정의 수수료를 제공받을 수 있습니다.') + '</p>';
    return el;
  }

  /* ── 목록 렌더 ── */
  function renderTravelKit() {
    if (!view) return;
    renderTabs();
    var sc = $('tkScroll');
    if (!sc) return;
    var c = countryById(tkLang);
    var e = c.emergency || {};
    var pro = isPro();
    var frag = document.createDocumentFragment();

    /* 1) 히어로 — 기본 제공 (훅 · 요약 · 규모) */
    var hero = document.createElement('div');
    hero.className = 'pack-intro tk-hero';
    hero.innerHTML =
      '<div class="pack-intro-top">' +
        '<span class="pack-intro-ico pat-intro-ico tk-intro-ico">✈️</span>' +
        '<div class="pack-intro-txt">' +
          '<b>' + esc(c.flag + ' ' + c.country_ko) + ' <span style="font-weight:700;color:var(--ink-3);font-size:12px">' + esc(c.lang_ko || '') + '</span></b>' +
          '<span class="tutor-tag">' + esc(UI.kicker || '👑 PRO 보너스 · 떠나기 전 5분 준비') + '</span>' +
        '</div>' +
        '<span class="pack-intro-cnt">긴급번호 ' + emgTotal(c) + '개</span>' +
      '</div>' +
      '<p class="tk-hook">💡 ' + esc(c.hook_ko || '') + '</p>' +
      '<p class="pack-intro-desc">' + esc(c.summary_ko || '') + '</p>' +
      '<p class="tk-stats">' + esc(statsLine(c)) + '</p>';
    frag.appendChild(hero);

    /* 2) 🚨 긴급번호 · 영사콜센터 — 기본 제공 · tel: 링크 */
    var emgHead = document.createElement('h3');
    emgHead.className = 'tk-sec-title';
    emgHead.innerHTML = esc(UI.sectionEmergency || '🚨 긴급번호 · 영사콜센터') + ' <small>기본 제공 · 탭하면 바로 전화</small>';
    frag.appendChild(emgHead);

    var lines = e.lines || [];
    for (var i = 0; i < lines.length; i++) frag.appendChild(emgCard(lines[i], ''));
    if (e.consular) frag.appendChild(emgCard(e.consular, 'consular'));
    if (e.embassy) frag.appendChild(emgCard(e.embassy, 'embassy'));
    if (e.embassy_alt) frag.appendChild(emgCard(e.embassy_alt, 'embassy'));

    if (e.tip_ko) {
      var tip = document.createElement('p');
      tip.className = 'tk-emg-tip';
      tip.innerHTML = '<b>💡</b> ' + esc(e.tip_ko);
      frag.appendChild(tip);
    }
    addOfficialRow(frag, c);

    /* 2-b) 🎟️ 클룩(Klook) 제휴 예약 — 기본·Pro 모두 표시 + 제휴 고지 */
    frag.appendChild(klookCard());

    /* 3) Pro 보너스 — 기본: 잠금 안내 / Pro: 앱·꿀팁·문장 */
    if (!pro) {
      var lock = document.createElement('div');
      lock.className = 'tk-locked';
      lock.id = 'tkLocked';
      lock.innerHTML =
        '<b>🔒 ' + esc(UI.badge || 'Pro 보너스') + ' — 이 나라의 나머지 3가지</b>' +
        '<ul class="tk-lock-list">' +
          '<li>' + esc(UI.sectionApps || '📱 필수 앱') + ' ' + c.apps.length + '개</li>' +
          '<li>' + esc(UI.sectionCulture || '🧭 현지 꿀팁') + ' ' + c.culture_rules.length + '가지</li>' +
          '<li>' + esc(UI.sectionPhrases || '💬 도착 1초 생존 문장') + ' ' + c.one_line_phrases.length + '개</li>' +
        '</ul>' +
        '<p>공식 앱 다운로드 링크 · 현지 매너·결제·교통 꿀팁 · 도착 직후 바로 쓰는 생존 문장(🔊 듣기)은 Pro 보너스에서 전부 열려요. 긴급번호와 국가 요약은 계속 볼 수 있어요.</p>' +
        '<button type="button" class="tk-pro-btn" id="tkProBtn">👑 Pro 보너스 보기 · 월 ₩9,900</button>';
      frag.appendChild(lock);
      var pb = lock.querySelector('#tkProBtn');
      if (pb) pb.addEventListener('click', openTkPaywall);
    } else {
      var proNote = document.createElement('p');
      proNote.className = 'tk-pro-note';
      proNote.textContent = '✓ Pro 열림 — 필수 앱 · 현지 꿀팁 · 도착 1초 생존 문장이 모두 열려 있어요';
      frag.appendChild(proNote);

      var appsHead = document.createElement('h3');
      appsHead.className = 'tk-sec-title';
      appsHead.innerHTML = esc(UI.sectionApps || '📱 필수 앱') + ' <small>' + c.apps.length + '개 · 공식 링크</small>';
      frag.appendChild(appsHead);
      for (var a = 0; a < c.apps.length; a++) frag.appendChild(appCard(c.apps[a]));

      var cultureHead = document.createElement('h3');
      cultureHead.className = 'tk-sec-title';
      cultureHead.innerHTML = esc(UI.sectionCulture || '🧭 현지 꿀팁') + ' <small>' + c.culture_rules.length + '가지</small>';
      frag.appendChild(cultureHead);
      for (var r = 0; r < c.culture_rules.length; r++) frag.appendChild(ruleCard(c.culture_rules[r]));

      var phHead = document.createElement('h3');
      phHead.className = 'tk-sec-title';
      phHead.innerHTML = esc(UI.sectionPhrases || '💬 도착 1초 생존 3문장') + ' <small>' + c.one_line_phrases.length + '개 · 🔊 원어 듣기</small>';
      frag.appendChild(phHead);
      for (var p = 0; p < c.one_line_phrases.length; p++) frag.appendChild(phraseCard(c.one_line_phrases[p], p, c));
    }

    var foot = document.createElement('p');
    foot.className = 'tk-foot';
    foot.textContent = UI.foot || '';
    frag.appendChild(foot);

    sc.innerHTML = '';
    sc.appendChild(frag);
    try { sc.scrollTop = 0; } catch (err) {}

    var sub = $('tkSubtitle');
    if (sub) sub.textContent = c.flag + ' ' + c.country_ko + ' · 앱 ' + c.apps.length + ' · 꿀팁 ' + c.culture_rules.length + ' · 긴급번호 ' + emgTotal(c) + (pro ? ' · Pro 열림' : ' · Pro 보너스');
    var chip = $('tkChip');
    if (chip) chip.textContent = pro ? 'Pro 열림' : '긴급번호 기본 제공';
  }

  /* ── 화면 열기/닫기 ── */
  function openTravelKit() {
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
    renderTravelKit();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideTravelKit() {
    if (!view) return;
    view.hidden = true;
    resetListenBtn();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('tkBackBtn');
    if (back) back.addEventListener('click', function () {
      hideTravelKit();
      if (typeof showHome === 'function') showHome();
    });

    var tabs = $('tkTabs');
    if (tabs) tabs.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.dataset.lang || ORDER[0];
      if (v === tkLang) return;
      tkLang = v;
      renderTravelKit();
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideTravelKit();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면(홈·단어장·패턴·저장·퀴즈·유머·직역 등)이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideTravelKit(); return; }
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

  window.__malpopTravelKit = {
    DATA: DATA,
    COUNTRIES: COUNTRIES,
    ORDER: ORDER,
    openTravelKit: openTravelKit,
    hideTravelKit: hideTravelKit,
    render: renderTravelKit,
    isPro: isPro,
    getState: function () { return { lang: tkLang, isPro: isPro(), country: countryById(tkLang).country_ko }; },
    setCountry: function (id) {
      if (id && countryById(id)) { tkLang = id; renderTravelKit(); }
    }
  };
})();
