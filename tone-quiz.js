/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🌡️ 눈치·온도 퀴즈 v1.0 · 2026-12-28
   · 데이터: tone-slider-data.js (window.MALPOP_KR_TONE · 100세트) + tone-quiz-data.js (window.MALPOP_KR_TONE_QUIZ)
   · 10개 언어 선택 → 그 언어의 맛보기 샘플 2세트로 3지선다 퀴즈 4문제
       · 장면 → 온도 고르기 ('이 장면, 몇 도로 말할까요?' · 🔥 친근한 말 / 🙂 정중한 말 / 🎩 격식 있는 말)
       · 문장 → 온도 고르기 ('이 말은 몇 도일까요?')
       · 온도 → 문장 고르기 ('🙂 정중한 말로 고르세요' · 문장 3개 중 고르기)
   · 정답 후: 3단 나란히 비교 + 🔊 1.0x / 🐢 0.8x 듣기 + 👃 눈치 포인트
   · 오답 시: 짧은 이유(왜?) + 틀린 문장을 🔁 다시 만날 날(SRS)에 자동 등록
   · '🔁 복습 담기' 버튼으로 맞힌 문장도 직접 담기 가능
   · 맛보기 = 언어별 첫 2세트(총 20세트) 퀴즈 / 나머지 80세트는 🔒 Pro → openPaywall('tone')
   · 저장: localStorage.malpop_kr_tonequiz_v1 { v, lang, daily:{date,answered,correct}, last:{date,lang,score,total} }
   · 공개 API: window.__malpopToneQuiz { open, close, setLang, restart, getState }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var DATA = window.MALPOP_KR_TONE;
  var Q = window.MALPOP_KR_TONE_QUIZ;
  if (!DATA || !Array.isArray(DATA.items) || !DATA.items.length || !Q) {
    try { console.warn('[tone-quiz] data missing — tone-slider-data.js · tone-quiz-data.js 를 먼저 불러 주세요'); } catch (e) {}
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
  var STAGE_IDS = STAGES.map(function (s) { return s.id; });
  var LABELS = Q.stageLabels || {
    casual: { label: '친근한 말', desc: '친구·또래', emoji: '🔥' },
    polite: { label: '정중한 말', desc: '가게·동료·모르는 사람', emoji: '🙂' },
    formal: { label: '격식 있는 말', desc: '윗사람·격식 자리', emoji: '🎩' }
  };
  var STORE_KEY = 'malpop_kr_tonequiz_v1';
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewSrs'];

  var view = null;
  var attempt = 0;
  var speakSeq = 0;
  var state = { lang: 'en', round: [], idx: 0, answered: false, chosen: null, results: [], manualAdded: false };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function T(msg) {
    if (typeof toast === 'function') { try { toast(msg); return; } catch (e) {} }
    if (window.__malpop && typeof window.__malpop.toast === 'function') window.__malpop.toast(msg);
  }
  function dispatch(name, detail) {
    try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) {}
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  function langById(id) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === id) return LANGS[i];
    return { id: id, flag: '🌍', name: id, region: '', tts: 'en-US' };
  }
  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return { id: id, emoji: '🎭', name: id };
  }
  function stageById(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
    return STAGES[0];
  }
  function labelOf(id) { return LABELS[id] || { label: stageById(id).name, desc: stageById(id).desc, emoji: stageById(id).emoji }; }

  /* 날짜 시드 셔플 (quiz-engine 과 같은 fnv1a + mulberry32) */
  function fnv1a(str) {
    var h = 0x811C9DC5 >>> 0; str = String(str);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seedStr) {
    var rnd = mulberry32(fnv1a(seedStr));
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ── 저장 (선택 언어 · 오늘 기록 · 마지막 결과) ── */
  function loadSaved() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') raw = {};
    return {
      v: 1,
      lang: (typeof raw.lang === 'string' && LANGS.some(function (l) { return l.id === raw.lang; })) ? raw.lang : 'en',
      daily: (raw.daily && typeof raw.daily === 'object') ? raw.daily : { date: todayStr(), answered: 0, correct: 0 },
      last: (raw.last && typeof raw.last === 'object') ? raw.last : null
    };
  }
  function saveSaved(st) { try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {} }
  function ensureDaily(st) {
    var t = todayStr();
    if (!st.daily || typeof st.daily !== 'object' || st.daily.date !== t) st.daily = { date: t, answered: 0, correct: 0 };
    return st.daily;
  }

  /* ── 문제 생성 ── */
  function targetOf(item) {
    return (Q.targets && Q.targets[item.id]) || (Q.categoryDefaults && Q.categoryDefaults[item.category]) || 'polite';
  }
  function whyOf(item, stage) {
    if (Q.whyOverrides && Q.whyOverrides[item.id]) return Q.whyOverrides[item.id];
    var k = item.category + '|' + stage;
    if (Q.whyTemplates && Q.whyTemplates[k]) return Q.whyTemplates[k];
    return labelOf(stage).emoji + ' ' + labelOf(stage).label + '이 어울리는 장면이에요.';
  }
  function dateSeed() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  function makeScene(item) {
    var target = targetOf(item);
    return { id: 'tq:' + item.id + ':scene', qtype: 'scene', item: item, correct: target, shownStage: null, seed: 'scene|' + item.id + '|' + dateSeed() + '|' + attempt };
  }
  function makeWhich(item) {
    var target = targetOf(item);
    var others = STAGE_IDS.filter(function (s) { return s !== target; });
    var pick = others[fnv1a('which|' + item.id + '|' + dateSeed() + '|' + attempt) % others.length] || others[0];
    return { id: 'tq:' + item.id + ':which:' + pick, qtype: 'which', item: item, correct: pick, shownStage: pick, seed: 'which|' + item.id + '|' + dateSeed() + '|' + attempt };
  }
  function makePick(item) {
    var target = targetOf(item);
    return { id: 'tq:' + item.id + ':pick', qtype: 'pick', item: item, correct: target, shownStage: null, seed: 'pick|' + item.id + '|' + dateSeed() + '|' + attempt };
  }
  function buildRound(lang) {
    var free = ITEMS.filter(function (it) { return it.lang === lang && (it.free_sample || window.APP_IS_PRO === true); });
    var qs = [];
    for (var i = 0; i < free.length; i++) {
      var it = free[i];
      qs.push(makeScene(it));
      var isPick = (fnv1a('type|' + it.id + '|' + dateSeed() + '|' + attempt) % 2) === 0;
      qs.push(isPick ? makePick(it) : makeWhich(it));
    }
    return seededShuffle(qs, 'round|' + lang + '|' + dateSeed() + '|' + attempt);
  }

  /* ── SRS 카드 만들기 (정답 온도의 문장) ── */
  function srsCardFor(q, stage) {
    var item = q.item;
    var L = langById(item.lang);
    var say = item[stage] || {};
    if (!say.text) return null;
    var st = stageById(stage);
    var lb = labelOf(stage);
    return {
      id: 'tq:' + item.id + ':' + stage,
      kind: 'tone',
      front: say.text,
      meaning: say.ko || '',
      phon: say.rom || '',
      tts: L.tts || 'en-US',
      flag: L.flag || '',
      langName: L.name || item.lang,
      context: item.situation_ko + ' · ' + (lb.emoji || st.emoji) + ' ' + lb.label,
      note: item.vibe_note_ko || '',
      stage: stage,
      srcId: item.id
    };
  }

  /* ── CSS ── */
  function injectCss() {
    if ($('tqStyle')) return;
    var st = document.createElement('style');
    st.id = 'tqStyle';
    st.textContent = [
      '#toneQuizMount{display:block}',
      '.tq-view .pack-top{padding-bottom:6px}',
      '.tq-scroll>*{grid-column:1 / -1}',
      '.tq-topline{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:800;color:var(--ink-3);margin:2px 2px 0}',
      '.tq-bar{height:6px;border-radius:99px;background:#EFE7D8;overflow:hidden;margin-top:6px}',
      '.tq-bar i{display:block;height:100%;background:linear-gradient(90deg,#A9B8E8,#6A3FA0);border-radius:99px;transition:width .2s ease}',
      '.tq-card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:13px 14px 13px;box-shadow:var(--shadow)}',
      '.tq-chip-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
      '.tq-chip{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:#EFE3FA;color:#6A3FA0;white-space:nowrap}',
      '.tq-chip.lang{background:var(--bg-2);color:var(--ink-2)}',
      '.tq-sit{margin-top:9px;font-size:14px;font-weight:800;color:var(--ink);line-height:1.45;overflow-wrap:anywhere}',
      '.tq-sit .ts-lab{display:inline-block;font-size:10.5px;font-weight:800;color:var(--ink-3);background:var(--bg-2);padding:1px 7px;border-radius:999px;margin-right:5px;vertical-align:1px}',
      '.tq-prompt{margin-top:10px;font-size:13px;font-weight:800;color:var(--coral-d);line-height:1.4}',
      '.tq-prompt-sub{display:block;font-size:11px;font-weight:600;color:var(--ink-3);margin-top:2px}',
      '.tq-sentence-box{margin-top:8px;background:var(--bg-2);border:1px solid var(--line);border-radius:16px;padding:11px 12px}',
      '.tq-sentence{font-size:18px;font-weight:800;color:var(--ink);line-height:1.38;letter-spacing:-.01em;overflow-wrap:anywhere}',
      '.tq-options{display:flex;flex-direction:column;gap:7px;margin-top:11px}',
      '.tq-opt{display:flex;align-items:center;gap:9px;width:100%;min-height:52px;padding:8px 11px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);text-align:left;transition:transform .1s ease}',
      '.tq-opt:active{transform:scale(.99)}',
      '.tq-opt .tq-opt-em{font-size:20px;flex:none;line-height:1}',
      '.tq-opt .tq-opt-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}',
      '.tq-opt .tq-opt-tx b{font-size:13.5px;font-weight:800;color:var(--ink);line-height:1.3}',
      '.tq-opt .tq-opt-tx small{font-size:10.5px;font-weight:600;color:var(--ink-3);line-height:1.3}',
      '.tq-opt .tq-opt-mark{flex:none;font-size:16px;font-weight:800;width:18px;text-align:center}',
      '.tq-opt.is-sentence .tq-opt-tx b{font-size:15px;line-height:1.35;overflow-wrap:anywhere}',
      '.tq-opt.is-correct{border-color:var(--green);background:var(--mint)}',
      '.tq-opt.is-correct .tq-opt-tx b{color:var(--mint-ink)}',
      '.tq-opt.is-wrong{border-color:var(--coral);background:var(--coral-soft)}',
      '.tq-opt.is-wrong .tq-opt-tx b{color:var(--coral-d)}',
      '.tq-opt.is-dim{opacity:.55}',
      '.tq-result{margin-top:11px;border-radius:18px;padding:11px 12px 12px;border:1px solid var(--coral-line);background:var(--coral-soft)}',
      '.tq-result.is-ok{border-color:#BFE3D2;background:var(--mint)}',
      '.tq-res-head{display:flex;align-items:center;gap:5px;font-size:13.5px;font-weight:800;line-height:1.3}',
      '.tq-result.is-ok .tq-res-head{color:var(--mint-ink)}',
      '.tq-result.is-no .tq-res-head{color:var(--coral-d)}',
      '.tq-why{font-size:12px;font-weight:700;color:var(--ink);margin-top:5px;line-height:1.5}',
      '.tq-why b{color:var(--coral-d)}',
      '.tq-result.is-ok .tq-why b{color:var(--mint-ink)}',
      '.tq-compare{display:flex;flex-direction:column;gap:6px;margin-top:10px}',
      '.tq-comp{border-radius:14px;border:1px solid var(--line);background:var(--card);padding:8px 10px}',
      '.tq-comp.is-correct{border-color:var(--green);background:#F3FBF7}',
      '.tq-comp.is-picked-wrong{border-color:var(--coral);background:#FFF6F3}',
      '.tq-comp.is-dim{opacity:.62}',
      '.tq-comp-head{display:flex;align-items:center;gap:5px}',
      '.tq-comp-tag{font-size:11px;font-weight:800;color:var(--ink);white-space:nowrap}',
      '.tq-comp-desc{flex:1;min-width:0;font-size:10px;font-weight:600;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.tq-say{flex:none;width:30px;height:30px;border-radius:50%;border:1px solid var(--line);background:var(--bg-2);font-size:13px;display:grid;place-items:center}',
      '.tq-say.playing{background:var(--ink);color:#FFF4E8}',
      '.tq-comp-text{font-size:14px;font-weight:800;color:var(--ink);line-height:1.38;margin-top:5px;overflow-wrap:anywhere}',
      '.tq-comp-rom{font-size:11.5px;font-weight:700;color:var(--coral-d);line-height:1.4;margin-top:2px;overflow-wrap:anywhere}',
      '.tq-comp-ko{font-size:12px;font-weight:600;color:var(--ink-2);line-height:1.4;margin-top:2px;overflow-wrap:anywhere}',
      '.tq-note{margin-top:9px;font-size:12px;font-weight:600;color:var(--ink-2);line-height:1.55;background:rgba(255,255,255,.7);border:1px dashed var(--sand-line);border-radius:14px;padding:8px 10px}',
      '.tq-note b{color:var(--sand-ink)}',
      '.tq-srs-note{margin-top:8px;font-size:11.5px;font-weight:800;color:var(--coral-d);line-height:1.45}',
      '.tq-actions{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:6px;margin-top:10px}',
      '.tq-actions button{min-height:44px;border-radius:14px;font-weight:800;font-size:12.5px;padding:6px 8px}',
      '.tq-srs-add{background:#FFF1D4;border:1px solid #F2D79E;color:#94570B}',
      '.tq-next{background:var(--ink);color:#FFF4E8}',
      '.tq-srs-add[disabled]{opacity:.7}',
      '.tq-sum{background:var(--card);border:1.5px dashed var(--coral-line);border-radius:24px;padding:18px 14px 15px;text-align:center;box-shadow:var(--shadow)}',
      '.tq-sum .tq-mascot{width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:center 42%;background:#FDF2EC;border:2px solid #fff;box-shadow:0 8px 18px -12px rgba(21,36,63,.5)}',
      '.tq-sum h3{font-size:17px;font-weight:800;margin-top:8px;letter-spacing:-.02em}',
      '.tq-sum .tq-score{font-size:30px;font-weight:800;color:var(--coral-d);line-height:1.15;margin-top:4px}',
      '.tq-sum .tq-score small{font-size:14px;color:var(--ink-3);font-weight:800}',
      '.tq-sum p{font-size:12.5px;color:var(--ink-2);font-weight:600;margin-top:5px;line-height:1.5}',
      '.tq-sum-actions{display:flex;flex-direction:column;gap:7px;margin-top:12px}',
      '.tq-sum-actions button{min-height:44px;border-radius:14px;font-weight:800;font-size:13px}',
      '.tq-btn-ink{background:var(--ink);color:#FFF4E8}',
      '.tq-btn-ghost{background:var(--card);border:1px solid var(--line);color:var(--ink-2)}',
      '.tq-btn-sand{background:#FFF1D4;border:1px solid #F2D79E;color:#94570B}',
      '.tq-locked{background:var(--card);border:1px dashed var(--line);border-radius:18px;padding:10px 12px}',
      '.tq-locked h4{font-size:12px;font-weight:800;color:var(--ink-2);margin:0 0 6px}',
      '.tq-locked-row{display:flex;align-items:center;gap:6px;width:100%;min-height:38px;padding:5px 4px;border-top:1px dashed var(--line);text-align:left;font-size:11.5px;font-weight:700;color:var(--ink-2)}',
      '.tq-locked-row:first-of-type{border-top:0}',
      '.tq-locked-sit{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.tq-locked-pro{flex:none;font-size:10px;font-weight:800;color:#6A3FA0;background:#EFE3FA;padding:2px 6px;border-radius:999px}',
      '.tq-pro-btn{margin-top:8px;width:100%;min-height:42px;border-radius:13px;background:var(--ink);color:#FFF4E8;font-weight:800;font-size:12.5px}',
      '.quiz-banner.tq-banner{background:linear-gradient(120deg,#F3ECFF 0%,#FFFFFF 62%);border-color:#DDD0F5}',
      '.quiz-banner.tq-banner .qb-ico{background:#EFE3FA;color:#6A3FA0}',
      '.quiz-banner.tq-banner .qb-badge{background:#6A3FA0}',
      '@media (min-width:900px){',
      '  .tq-topline,.tq-bar,.tq-card,.tq-sum,.tq-locked{max-width:720px;margin-left:auto;margin-right:auto;width:100%}',
      '  .tq-bar{margin-top:6px}',
      '  .tq-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
      '  .tq-opt.is-sentence{min-height:84px;align-items:flex-start}',
      '  .tq-opt.is-sentence .tq-opt-tx b{font-size:14px}',
      '  .tq-compare{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── 드로어 마운트 ── */
  function mountView() {
    if ($('viewToneQuiz')) { view = $('viewToneQuiz'); return; }
    var host = $('toneQuizMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toneQuizMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewToneQuiz" class="pack culture-view tq-view" hidden aria-label="눈치·온도 퀴즈">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="tqBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🌡️ 눈치·온도 퀴즈</b><span id="tqSubtitle">이 장면, 몇 도로 말할까요? · 3지선다</span></div>' +
          '<span class="free-chip" id="tqChip">맛보기 2세트</span>' +
        '</header>' +
        '<div class="ctabs" id="tqLangTabs" role="tablist" aria-label="언어 선택"></div>' +
        '<div class="pack-scroll tq-scroll" id="tqScroll"></div>' +
      '</section>';
    view = $('viewToneQuiz');
  }

  /* ── 홈 배너: 🎭 눈치·온도 슬라이더 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('toneQuizBanner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner tq-banner';
    btn.id = 'toneQuizBanner';
    btn.setAttribute('aria-label', '눈치·온도 퀴즈 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">🌡️</span>' +
      '<span class="qb-txt">' +
        '<b>👃 눈치·온도 퀴즈 <span class="qb-badge">3지선다</span></b>' +
        '<small>이 장면, 몇 도로 말할까요? · 10개 언어 · 틀린 문장은 다시 만날 날에 자동 등록</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openQuiz);
    var anchor = $('toneBanner') || $('businessPackBanner') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 칩 ── */
  function renderChips() {
    var host = $('tqLangTabs');
    if (!host) return;
    var html = '';
    for (var i = 0; i < LANGS.length; i++) {
      var L = LANGS[i];
      var on = L.id === state.lang;
      html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-lang="' + esc(L.id) + '">' + esc(L.flag + ' ' + L.name) + '</button>';
    }
    host.innerHTML = html;
  }

  function currentQ() { return (state.round && state.idx < state.round.length) ? state.round[state.idx] : null; }

  /* ── 문제 HTML ── */
  function renderQuestion() {
    var q = currentQ();
    if (!q) return '';
    var it = q.item;
    var L = langById(it.lang);
    var c = catById(it.category);
    var stage = q.correct;
    var lb = labelOf(stage);
    var answered = state.answered;
    var chosen = state.chosen;
    var total = state.round.length;
    var okN = 0, noN = 0;
    for (var i = 0; i < state.results.length; i++) { if (state.results[i] === true) okN++; else if (state.results[i] === false) noN++; }

    var html = '';
    html += '<div class="tq-topline"><span class="tq-qnum">문제 ' + (state.idx + 1) + ' / ' + total + '</span><span class="tq-sc">✅ ' + okN + ' · ❌ ' + noN + '</span></div>';
    html += '<div class="tq-bar" aria-hidden="true"><i style="width:' + Math.round((state.idx / Math.max(1, total)) * 100) + '%"></i></div>';
    html += '<article class="tq-card" id="tqCard" aria-live="polite">';
    html +=   '<div class="tq-chip-row"><span class="tq-chip lang">' + esc(L.flag + ' ' + L.name) + '</span><span class="tq-chip">' + (c.emoji || '🎭') + ' ' + esc(c.name) + '</span><span class="tq-chip">🌡️ 온도 퀴즈</span></div>';
    html +=   '<p class="tq-sit"><span class="ts-lab">이럴 때</span>' + esc(it.situation_ko) + '</p>';

    var prompt = '', sub = '';
    if (q.qtype === 'scene') { prompt = '이 장면, 몇 도로 말할까요?'; sub = '상황에 맞는 온도를 고르세요'; }
    else if (q.qtype === 'which') { prompt = '이 말은 몇 도일까요?'; sub = '아래 문장의 온도를 고르세요'; }
    else { prompt = lb.emoji + ' ' + lb.label + '로 고르세요'; sub = '이 장면에서 ' + lb.label + '(' + lb.desc + ')에 맞는 문장은?'; }
    html += '<p class="tq-prompt">' + esc(prompt) + '<span class="tq-prompt-sub">' + esc(sub) + '</span></p>';

    if (q.qtype === 'which') {
      var shown = it[q.shownStage] || {};
      html += '<div class="tq-sentence-box"><p class="tq-sentence notranslate" translate="no" lang="' + esc(String(L.tts || '').split('-')[0] || it.lang) + '">' + esc(shown.text || '') + '</p></div>';
    }

    html += '<div class="tq-options" role="group" aria-label="보기">';
    var order = seededShuffle(STAGE_IDS, q.seed + '|opt');
    for (var o = 0; o < order.length; o++) {
      var sid = order[o];
      var slb = labelOf(sid);
      var cls = 'tq-opt';
      var mark = '';
      if (q.qtype === 'pick') cls += ' is-sentence';
      if (answered) {
        if (sid === stage) { cls += ' is-correct'; mark = '✓'; }
        else if (sid === chosen) { cls += ' is-wrong'; mark = '✕'; }
        else cls += ' is-dim';
      }
      html += '<button type="button" class="' + cls + '" data-stage="' + esc(sid) + '"' + (answered ? ' disabled' : '') + ' aria-label="' + esc(q.qtype === 'pick' ? (it[sid] || {}).text : slb.label + ' ' + slb.desc) + '">';
      if (q.qtype === 'pick') {
        var s = it[sid] || {};
        html += '<span class="tq-opt-tx"><b class="notranslate" translate="no" lang="' + esc(String(L.tts || '').split('-')[0] || it.lang) + '">' + esc(s.text || '') + '</b></span>';
      } else {
        html += '<span class="tq-opt-em" aria-hidden="true">' + esc(slb.emoji) + '</span>' +
                '<span class="tq-opt-tx"><b>' + esc(slb.label) + '</b><small>' + esc(slb.desc) + '</small></span>';
      }
      html += '<span class="tq-opt-mark" aria-hidden="true">' + mark + '</span></button>';
    }
    html += '</div>';

    if (answered) html += renderResult(q, chosen === stage, chosen);
    html += '</article>';
    return html;
  }

  function renderResult(q, isOk, chosen) {
    var it = q.item;
    var L = langById(it.lang);
    var stage = q.correct;
    var lb = labelOf(stage);
    var langCode = String(L.tts || '').split('-')[0] || it.lang;
    var html = '';
    html += '<div class="tq-result ' + (isOk ? 'is-ok' : 'is-no') + '" id="tqResult">';
    html +=   '<div class="tq-res-head">' + (isOk ? '✅ 정답! ' + esc(lb.emoji + ' ' + lb.label) + '이에요' : '💡 아쉬워요 — 정답은 ' + esc(lb.emoji + ' ' + lb.label)) + '</div>';
    if (!isOk && chosen) {
      var clb = labelOf(chosen);
      html += '<p class="tq-why" style="font-weight:700">고른 답은 ' + esc(clb.emoji + ' ' + clb.label) + '(' + esc(clb.desc) + ')이었어요.</p>';
    }
    html +=   '<p class="tq-why"><b>왜?</b> ' + esc(whyOf(it, stage)) + '</p>';

    html += '<div class="tq-compare" aria-label="온도 3단 비교">';
    for (var i = 0; i < STAGE_IDS.length; i++) {
      var sid = STAGE_IDS[i];
      var slb = labelOf(sid);
      var say = it[sid] || {};
      var ccls = 'tq-comp';
      var tag = '';
      if (sid === stage) { ccls += ' is-correct'; tag = ' · 정답'; }
      else if (sid === chosen) { ccls += ' is-picked-wrong'; tag = ' · 고른 답'; }
      else ccls += ' is-dim';
      html += '<div class="' + ccls + '">';
      html +=   '<div class="tq-comp-head"><span class="tq-comp-tag">' + esc(slb.emoji + ' ' + slb.label + tag) + '</span><span class="tq-comp-desc">' + esc(slb.desc) + '</span>' +
                  '<button type="button" class="tq-say" data-say-stage="' + esc(sid) + '" data-rate="1" aria-label="' + esc(slb.label + ' 보통 속도로 듣기') + '">🔊</button>' +
                  '<button type="button" class="tq-say" data-say-stage="' + esc(sid) + '" data-rate="0.8" aria-label="' + esc(slb.label + ' 천천히 듣기') + '">🐢</button>' +
                '</div>';
      html +=   '<p class="tq-comp-text notranslate" translate="no" lang="' + esc(langCode) + '">' + esc(say.text || '') + '</p>';
      if (say.rom) html += '<p class="tq-comp-rom notranslate" translate="no">🔊 ' + esc(say.rom) + '</p>';
      html +=   '<p class="tq-comp-ko" translate="no">' + esc(say.ko || '') + '</p>';
      html += '</div>';
    }
    html += '</div>';
    html += '<p class="tq-note"><b>👃 눈치 포인트</b> ' + esc(it.vibe_note_ko || '') + '</p>';
    if (!isOk) html += '<p class="tq-srs-note" id="tqSrsNote">🔁 틀린 문장을 ‘다시 만날 날’에 자동 등록했어요 — 1일 뒤 다시 만나요</p>';
    var last = state.idx >= state.round.length - 1;
    html += '<div class="tq-actions">' +
              '<button type="button" class="tq-srs-add" id="tqSrsAddBtn"' + (state.manualAdded ? ' disabled' : '') + '>' + (state.manualAdded ? '✓ 다시 만날 날에 담김' : '🔁 복습 담기') + '</button>' +
              '<button type="button" class="tq-next" id="tqNextBtn">' + (last ? '결과 보기 →' : '다음 문제 →') + '</button>' +
            '</div>';
    html += '</div>';
    return html;
  }

  function renderSummary() {
    var score = 0;
    for (var i = 0; i < state.results.length; i++) if (state.results[i]) score++;
    var total = state.round.length;
    var wrong = total - score;
    var L = langById(state.lang);
    var html = '';
    html += '<div class="tq-sum" id="tqSummary">' +
      '<img class="tq-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="64" height="64">' +
      '<h3>🎉 오늘의 온도 퀴즈 완료!</h3>' +
      '<div class="tq-score">' + score + '<small> / ' + total + '</small></div>' +
      '<p>' + (wrong > 0 ? '틀린 문장 ' + wrong + '개는 🔁 다시 만날 날에 담아 뒀어요 · 1 → 3 → 7 → 14일 뒤 복습' : '전부 맞혔어요! 👏 다른 언어에도 도전해 보세요') + '</p>' +
      '<div class="tq-sum-actions">' +
        '<button type="button" class="tq-btn-ink" id="tqRestartBtn">🔄 한 번 더 풀기</button>' +
        '<button type="button" class="tq-btn-sand" id="tqOpenSrsBtn">🔁 다시 만날 날 열기' + (wrong > 0 ? ' (오늘 복습 0개 · 1일 뒤)' : '') + '</button>' +
        '<button type="button" class="tq-btn-ghost" id="tqOpenToneBtn">🎭 눈치·온도 슬라이더 100세트</button>' +
      '</div>' +
    '</div>';
    return html;
  }

  function renderLocked() {
    if (window.APP_IS_PRO === true) return '';
    var items = ITEMS.filter(function (it) { return it.lang === state.lang && !it.free_sample; });
    if (!items.length) return '';
    var L = langById(state.lang);
    var rows = '';
    for (var i = 0; i < items.length; i++) {
      rows += '<button type="button" class="tq-locked-row" data-locked="1"><span aria-hidden="true">🔒</span><span class="tq-locked-sit">' + esc(items[i].situation_ko) + '</span><span class="tq-locked-pro">Pro</span></button>';
    }
    return '<div class="tq-locked" id="tqLocked">' +
      '<h4>🔒 Pro 전용 — ' + esc(L.flag + ' ' + L.name) + ' ' + items.length + '세트 (10개 언어 총 80세트)</h4>' +
      rows +
      '<button type="button" class="tq-pro-btn" id="tqProBtn">👑 Pro 월 ₩9,900으로 80세트 전체 열기</button>' +
    '</div>';
  }

  function render() {
    if (!view) return;
    renderChips();
    var sc = $('tqScroll');
    if (!sc) return;
    var L = langById(state.lang);
    var freeN = ITEMS.filter(function (it) { return it.lang === state.lang && it.free_sample; }).length;
    var lockedN = ITEMS.filter(function (it) { return it.lang === state.lang && !it.free_sample; }).length;
    var sub = $('tqSubtitle');
    if (sub) sub.textContent = L.flag + ' ' + L.name + ' · 맛보기 ' + freeN + '세트 + Pro ' + lockedN + '세트 · 3지선다';
    var chip = $('tqChip');
    if (chip) chip.textContent = '맛보기 ' + freeN + '세트';

    var html = '';
    if (state.idx < state.round.length) html += renderQuestion();
    else html += renderSummary();
    html += renderLocked();
    sc.innerHTML = html;

    /* 이벤트 연결 */
    var card = $('tqCard');
    if (card) {
      var opts = card.querySelectorAll('.tq-opt');
      for (var i = 0; i < opts.length; i++) {
        opts[i].addEventListener('click', function (e) {
          var b = e.currentTarget;
          choose(b.getAttribute('data-stage'));
        });
      }
      var says = card.querySelectorAll('.tq-say');
      for (var j = 0; j < says.length; j++) {
        says[j].addEventListener('click', function (e) {
          var b = e.currentTarget;
          speakStage(b.getAttribute('data-say-stage'), Number(b.getAttribute('data-rate') || 1), b);
        });
      }
      var addBtn = $('tqSrsAddBtn');
      if (addBtn) addBtn.addEventListener('click', onManualAdd);
      var nextBtn = $('tqNextBtn');
      if (nextBtn) nextBtn.addEventListener('click', onNext);
    }
    var locked = $('tqLocked');
    if (locked) {
      locked.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('.tq-locked-row, #tqProBtn') : null;
        if (!t) return;
        openTonePaywall();
      });
    }
    var rb = $('tqRestartBtn'); if (rb) rb.addEventListener('click', restart);
    var os = $('tqOpenSrsBtn'); if (os) os.addEventListener('click', function () { if (window.__malpopSrs) window.__malpopSrs.open(); });
    var ot = $('tqOpenToneBtn'); if (ot) ot.addEventListener('click', function () { if (window.__malpopTone) window.__malpopTone.openTone(); });
  }

  function openTonePaywall() {
    if (typeof openPaywall === 'function') openPaywall('tone');
    else T('이 온도 세트는 Pro에서 열려요');
  }

  /* ── 🔊 듣기 ── */
  function resetSayBtns() {
    if (!view) return;
    var bs = view.querySelectorAll('.tq-say.playing');
    for (var i = 0; i < bs.length; i++) bs[i].classList.remove('playing');
  }
  function speakStage(stage, rate, btn) {
    var q = currentQ();
    if (!q) return;
    var it = q.item;
    var L = langById(it.lang);
    var say = it[stage] || {};
    if (!say.text) return;
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      T('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    resetSayBtns();
    var seq = ++speakSeq;
    if (btn) btn.classList.add('playing');
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: say.text, lang: L.tts || 'en-US', rate: rate || 1.0, pitch: 1.03 }))
        .then(function (res) {
          if (seq !== speakSeq) return;
          resetSayBtns();
          if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') window.MalPopTTS.notifyFailure(res);
        }).catch(function () { if (seq === speakSeq) resetSayBtns(); });
    } catch (e) { resetSayBtns(); T('소리를 재생하지 못했어요'); }
  }

  /* ── 답 고르기 ── */
  function choose(stageId) {
    if (state.answered) return;
    var q = currentQ();
    if (!q) return;
    state.answered = true;
    state.chosen = stageId;
    state.manualAdded = false;
    var ok = stageId === q.correct;
    state.results[state.idx] = ok;

    var st = loadSaved();
    ensureDaily(st);
    st.lang = state.lang;
    st.daily.answered = (st.daily.answered || 0) + 1;
    if (ok) st.daily.correct = (st.daily.correct || 0) + 1;
    saveSaved(st);

    dispatch('malpop:tonequiz-answer', { lang: state.lang, itemId: q.item.id, qtype: q.qtype, correct: ok, stage: q.correct, chosen: stageId });

    if (!ok) {
      var card = srsCardFor(q, q.correct);
      if (card && window.__malpopSrs && typeof window.__malpopSrs.add === 'function') {
        window.__malpopSrs.add(card, { wrong: true, from: 'tone' });
      }
    }
    render();
  }

  function onManualAdd() {
    var q = currentQ();
    if (!q) return;
    var card = srsCardFor(q, q.correct);
    if (card && window.__malpopSrs && typeof window.__malpopSrs.add === 'function') {
      window.__malpopSrs.add(card, { wrong: false, from: 'tone' });
      state.manualAdded = true;
      T('🔁 다시 만날 날에 담았어요 · 내일부터 1·3·7·14일 간격');
      render();
    }
  }

  function onNext() {
    if (!state.answered) return;
    if (state.idx >= state.round.length - 1) {
      state.idx = state.round.length;
      state.answered = false;
      state.chosen = null;
      state.manualAdded = false;
      var score = 0;
      for (var i = 0; i < state.results.length; i++) if (state.results[i]) score++;
      var st = loadSaved();
      st.lang = state.lang;
      st.last = { date: todayStr(), lang: state.lang, score: score, total: state.round.length };
      saveSaved(st);
      render();
      return;
    }
    state.idx += 1;
    state.answered = false;
    state.chosen = null;
    state.manualAdded = false;
    render();
    var sc = $('tqScroll'); if (sc) { try { sc.scrollTop = 0; } catch (e) {} }
  }

  function restart() {
    attempt += 1;
    state.round = buildRound(state.lang);
    state.idx = 0; state.answered = false; state.chosen = null; state.results = []; state.manualAdded = false;
    render();
    var sc = $('tqScroll'); if (sc) { try { sc.scrollTop = 0; } catch (e) {} }
  }

  function setLang(lang) {
    if (!LANGS.some(function (l) { return l.id === lang; })) return;
    if (lang === state.lang && state.round.length) return;
    state.lang = lang;
    state.round = buildRound(lang);
    state.idx = 0; state.answered = false; state.chosen = null; state.results = []; state.manualAdded = false;
    var st = loadSaved(); st.lang = lang; saveSaved(st);
    render();
    var sc = $('tqScroll'); if (sc) { try { sc.scrollTop = 0; } catch (e) {} }
  }

  /* ── 열기/닫기 ── */
  function openQuiz() {
    if (typeof stopTimer === 'function') stopTimer();
    if (typeof stopSpeech === 'function') stopSpeech();
    if (typeof stopListening === 'function') stopListening();
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    resetSayBtns();
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    if (!state.round.length) {
      state.lang = loadSaved().lang || 'en';
      state.round = buildRound(state.lang);
      state.idx = 0; state.answered = false; state.chosen = null; state.results = []; state.manualAdded = false;
    }
    render();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideQuiz() {
    if (!view) return;
    view.hidden = true;
    resetSayBtns();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('tqBackBtn');
    if (back) back.addEventListener('click', function () {
      hideQuiz();
      if (typeof showHome === 'function') showHome();
    });
    var tabs = $('tqLangTabs');
    if (tabs) tabs.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ctab') : null;
      if (!b) return;
      setLang(b.getAttribute('data-lang'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideQuiz();
        if (typeof showHome === 'function') showHome();
      }
    });
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideQuiz(); return; }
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
  state.lang = loadSaved().lang || 'en';

  window.__malpopToneQuiz = {
    ITEMS: ITEMS,
    LANGS: LANGS,
    STORE_KEY: STORE_KEY,
    open: openQuiz,
    close: hideQuiz,
    setLang: setLang,
    restart: restart,
    getState: function () {
      var q = currentQ();
      return {
        lang: state.lang, idx: state.idx, total: state.round.length,
        answered: state.answered, chosen: state.chosen,
        correct: q ? q.correct : null, qtype: q ? q.qtype : null, qid: q ? q.id : null,
        results: state.results.slice(),
        done: state.idx >= state.round.length,
        last: loadSaved().last,
        duePrompt: state.round.length ? '맛보기 2세트 = 4문제' : ''
      };
    }
  };
})();
