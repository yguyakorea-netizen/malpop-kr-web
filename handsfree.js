/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🎧 핸즈프리 연속 듣기 (Hands-Free Audio Loop) v1.0 · 2026-12-28
   · 진입: 홈 '오늘의 3분 코스' 바의 `🎧 핸즈프리 연속 듣기` 버튼(#sqHfBtn, super-quest.js)
   · 재생 흐름(문장마다 자동):
       한국어 1.0x → 0.8s 쉼 → 선택 외국어 1.0x → 0.8s 쉼 → 선택 외국어 느리게 0.8x → 0.8s 쉼 → 다음 문장
   · 비Pro: 3문장 맛보기 재생 후 openPaywall('handsfree') 유도 / Pro: 무제한 연속 반복
   · 하단 미니 플로팅 플레이어 바(#hfBar, 오버플로 0):
       ◀ 이전 · ▶/⏸ 재생·일시정지 · 다음 ▶ · 속도(1.0x/0.8x) · 현재 문장 · ✕ 닫기 · ⚙ 목록(언어·탭 선택)
   · 듣기 목록: 🔥 상황 14,000(10개 언어 × 1,400 + 💘 플러팅 1,000) · 🎯 핵심 패턴 3,000(예문 6,000) · 📚 단어장 5,000(10개 언어 × 500 · 25주제, v1.1)
   · 유지비 0원 — Web Speech API / Capacitor 네이티브 TTS(MalPopTTS 브리지) 그대로 사용
   · 저장: localStorage.malpop_kr_handsfree_v1 {lang, mode, sit, cat, rate}
   · 공개 API: window.__malpopHandsfree {open, openVocab, close, toggle, pause, resume, next, prev, setRate, openSheet, closeSheet, refresh, getState}
   ═════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  var STORE_KEY = 'malpop_kr_handsfree_v1';
  var FREE_LIMIT = 3;
  var PAUSE_MS = 800;
  var ORDER = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'];
  var META = {
    en: { flag: '🇺🇸', name: '영어', tts: 'en-US' },
    zh: { flag: '🇨🇳', name: '중국어', tts: 'zh-CN' },
    ja: { flag: '🇯🇵', name: '일본어', tts: 'ja-JP' },
    es: { flag: '🇪🇸', name: '스페인어', tts: 'es-ES' },
    vi: { flag: '🇻🇳', name: '베트남어', tts: 'vi-VN' },
    th: { flag: '🇹🇭', name: '태국어', tts: 'th-TH' },
    fr: { flag: '🇫🇷', name: '프랑스어', tts: 'fr-FR' },
    de: { flag: '🇩🇪', name: '독일어', tts: 'de-DE' },
    id: { flag: '🇮🇩', name: '인도네시아어', tts: 'id-ID' },
    pt: { flag: '🇵🇹', name: '포르투갈어', tts: 'pt-BR' },
    flirt: { flag: '💘', name: '플러팅', tts: 'en-US' }
  };
  var SIT_EMOJI = {
    '일상·인사': '👋', '인사': '👋', '카페·식당': '☕', '카페': '☕', '음식': '🍜', '쇼핑': '🛍️',
    '길 찾기': '🧭', '여행·공항': '✈️', '여행': '✈️', '숙박': '🏨', '전화': '📱', '관광·촬영': '📸',
    '감정 표현': '💬', '병원·긴급': '🏥', '비즈니스': '💼', '스몰톡': '💬', '웃긴 드립': '😆',
    '설렘 멘트': '💗', '고백·사과': '🤗', '긴급 상황': '🚨', '다정·화해': '🤗'
  };
  var CAT_EMOJI = {
    '일상·부탁': '👋', '카페·식당': '☕', '쇼핑': '🛍️', '여행': '✈️', '질문': '❓',
    '의견·감정': '💬', '비즈니스': '💼', '스몰톡': '😄', '설렘': '💗', '사과·화해': '🤗'
  };
  var FLIRT_TAG = '설렘 멘트';
  var VOC_EMOJI = {
    '인사·기본': '👋', '숫자·시간': '🔢', '카페·음식': '☕', '쇼핑·돈': '🛍️', '여행·교통': '✈️', '일상 동사': '🏃',
    '형용사': '✨', '감정·성격': '💛', '몸·날씨': '☀️', '직장·생활': '💼', '일상·회화': '💬', '비즈니스': '💼',
    '여행·공항': '✈️', '호텔·숙박': '🏨', '맛집·요리': '🍳', '쇼핑·직구': '🛒', 'AI·IT': '🤖', 'SNS·트렌드': '📱',
    '감정·심리': '💭', '병원·건강': '🏥', '법률·금융': '⚖️', '문화·엔터': '🎬', '학교·시험': '🎓', '연애·관계': '💕', '속담·관용': '📜'
  };

  var pref = { lang: 'en', mode: 'situation', sit: '전체', cat: '전체', rate: 1.0 };
  var list = [];
  var idx = 0;
  var step = 0;
  var running = false;
  var paused = false;
  var visible = false;
  var token = 0;
  var timer = null;
  var sleepRes = null;
  var sessionDone = 0;
  var failToastShown = false;
  var built = false;
  var els = {};

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(n) {
    try { return Number(n).toLocaleString('ko-KR'); } catch (e) { return String(n); }
  }
  function toast(msg) {
    if (window.__malpop && typeof window.__malpop.toast === 'function') { try { window.__malpop.toast(msg); return; } catch (e) {} }
    if (typeof window.toast === 'function') { try { window.toast(msg); } catch (e) {} }
  }
  function isPro() { return window.APP_IS_PRO === true; }

  function langMeta(id) {
    var m = META[id] || META.en;
    var D = (window.MALPOP_DATA || {})[id];
    if (D && D.tts) m = { flag: D.flag || m.flag, name: D.name || m.name, tts: D.tts };
    return { id: id, flag: m.flag, name: m.name, tts: m.tts };
  }
  function fmtRate(r) {
    var v = Math.round(r * 100) / 100;
    if (v === 1) return '1.0x';
    if (v === 0.8) return '0.8x';
    if (v === 0.64) return '0.64x';
    return String(v) + 'x';
  }

  /* ── 저장 ── */
  function loadPref() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        if (typeof raw.lang === 'string' && (raw.lang === 'flirt' || META[raw.lang])) pref.lang = raw.lang;
        if (raw.mode === 'pattern' || raw.mode === 'situation' || raw.mode === 'vocab') pref.mode = raw.mode;
        if (typeof raw.sit === 'string' && raw.sit) pref.sit = raw.sit;
        if (typeof raw.cat === 'string' && raw.cat) pref.cat = raw.cat;
        if (raw.rate === 0.8 || raw.rate === 1 || raw.rate === 1.0) pref.rate = raw.rate === 0.8 ? 0.8 : 1.0;
      }
    } catch (e) {}
    if ((pref.mode === 'pattern' || pref.mode === 'vocab') && pref.lang === 'flirt') pref.lang = 'en';
  }
  function savePref() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: pref.lang, mode: pref.mode, sit: pref.sit, cat: pref.cat, rate: pref.rate
      }));
    } catch (e) {}
  }

  /* ── 지금 보고 있는 화면(상황/패턴 탭)의 선택을 따라간다 ── */
  function syncFromView() {
    var pv = $('viewPack'), ptv = $('viewPatterns'), vv = $('viewVocab');
    var changed = false;
    if (vv && !vv.hidden) {
      var lgv = document.querySelector('#vocabLangTabs .ctab.on');
      var cgv = document.querySelector('#vocabCatTabs .mtab.on');
      if (lgv && lgv.dataset.lang && META[lgv.dataset.lang]) {
        var nLangV = lgv.dataset.lang, nCatV = (cgv && cgv.dataset.cat) ? cgv.dataset.cat : '전체';
        if (pref.mode !== 'vocab' || pref.lang !== nLangV || pref.cat !== nCatV) changed = true;
        pref.mode = 'vocab';
        pref.lang = nLangV;
        pref.cat = nCatV;
        pref.sit = '전체';
        savePref();
      }
      return changed;
    }
    if (ptv && !ptv.hidden) {
      var lg = document.querySelector('#patLangTabs .ctab.on');
      var cg = document.querySelector('#patCatTabs .mtab.on');
      if (lg && lg.dataset.lang && META[lg.dataset.lang]) {
        var nLang = lg.dataset.lang, nCat = (cg && cg.dataset.cat) ? cg.dataset.cat : '전체';
        if (pref.mode !== 'pattern' || pref.lang !== nLang || pref.cat !== nCat) changed = true;
        pref.mode = 'pattern';
        pref.lang = nLang;
        pref.cat = nCat;
        savePref();
      }
    } else if (pv && !pv.hidden) {
      var lg2 = document.querySelector('#ctabs .ctab.on');
      var mg = document.querySelector('#moodTabs .mtab.on');
      if (lg2 && lg2.dataset.lang && (lg2.dataset.lang === 'flirt' || META[lg2.dataset.lang])) {
        var nLang2 = lg2.dataset.lang;
        var nSit = (mg && mg.dataset.mood) ? mg.dataset.mood : (nLang2 === 'flirt' ? FLIRT_TAG : '전체');
        if (pref.mode !== 'situation' || pref.lang !== nLang2 || pref.sit !== nSit) changed = true;
        pref.mode = 'situation';
        pref.lang = nLang2;
        pref.sit = nSit;
        savePref();
      }
    }
    return changed;
  }

  /* ── 듣기 목록 만들기 ── */
  function buildList() {
    var out = [];
    if (pref.mode === 'vocab') {
      var V = ((window.MALPOP_VOCAB || {})[pref.lang]) || [];
      var vm = langMeta(pref.lang);
      for (var vi = 0; vi < V.length; vi++) {
        var v = V[vi];
        if (!v || !v.text) continue;
        if (pref.cat !== '전체' && v.cat !== pref.cat) continue;
        out.push({ text: v.text, ko: v.ko || '', tts: vm.tts, tag: v.cat || '', sub: v.phonetic_ko || '', lang: pref.lang, kind: 'vocab' });
      }
      return out;
    }
    if (pref.mode === 'pattern') {
      var arr = ((window.MALPOP_PATTERNS || {})[pref.lang]) || [];
      var meta = langMeta(pref.lang);
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        if (pref.cat !== '전체' && it.category !== pref.cat) continue;
        var exs = (it.examples && it.examples.length) ? it.examples : [{ text: it.pattern, ko: it.meaning }];
        for (var k = 0; k < exs.length; k++) {
          var ex = exs[k];
          if (!ex || !ex.text) continue;
          out.push({
            text: ex.text, ko: ex.ko || it.meaning || '', tts: meta.tts,
            tag: it.category || '', sub: it.pattern || '', lang: pref.lang, kind: 'pattern'
          });
        }
      }
      return out;
    }
    if (pref.lang === 'flirt') {
      var fp = (window.__malpop && window.__malpop.FLIRT_PACK) || null;
      var flines = (fp && fp.lines) || [];
      for (var f = 0; f < flines.length; f++) {
        var ln = flines[f];
        if (!ln || !ln.text) continue;
        if (pref.sit !== '전체' && pref.sit !== FLIRT_TAG && ln.tag !== pref.sit) continue;
        var lm = langMeta(ln.srcId || 'en');
        out.push({ text: ln.text, ko: ln.ko || '', tts: lm.tts, tag: ln.tag || '', lang: ln.srcId || 'en', kind: 'flirt' });
      }
      return out;
    }
    var D = (window.MALPOP_DATA || {})[pref.lang] || {};
    var lines = D.lines || [];
    var lm2 = langMeta(pref.lang);
    for (var j = 0; j < lines.length; j++) {
      var l = lines[j];
      if (!l || !l.text) continue;
      if (pref.sit !== '전체' && l.tag !== pref.sit) continue;
      out.push({ text: l.text, ko: l.ko || '', tts: lm2.tts, tag: l.tag || '', lang: pref.lang, kind: 'line' });
    }
    return out;
  }
  function rebuild() {
    if ((pref.mode === 'pattern' || pref.mode === 'vocab') && pref.lang === 'flirt') pref.lang = 'en';
    list = buildList();
    if (!list.length) {
      if ((pref.mode === 'pattern' || pref.mode === 'vocab') && pref.cat !== '전체') pref.cat = '전체';
      if (pref.mode === 'situation' && pref.sit !== '전체') pref.sit = pref.lang === 'flirt' ? FLIRT_TAG : '전체';
      list = buildList();
      savePref();
    }
    if (idx >= list.length) idx = 0;
    if (step > 2) step = 0;
  }

  /* ── 단계(0: 한국어 1.0x · 1: 외국어 1.0x · 2: 외국어 느리게 0.8x) ── */
  function stepInfo(item, s, L) {
    var base = pref.rate === 0.8 ? 0.8 : 1.0;
    if (s === 0) {
      return { phase: 'ko', text: item.ko || '', lang: 'ko-KR', rate: base, label: '🇰🇷 한국어 ' + fmtRate(base) };
    }
    if (s === 1) {
      return { phase: 'foreign', text: item.text || '', lang: item.tts || L.tts, rate: base, label: L.flag + ' ' + L.name + ' ' + fmtRate(base) };
    }
    var slow = Math.round(base * 0.8 * 100) / 100;
    return { phase: 'slow', text: item.text || '', lang: item.tts || L.tts, rate: slow, label: '🐢 ' + L.name + ' ' + fmtRate(slow) };
  }

  /* ── 재생 엔진 ── */
  function sleep(ms, runId) {
    return new Promise(function (resolve) {
      sleepRes = resolve;
      clearTimeout(timer);
      timer = setTimeout(function () {
        sleepRes = null; timer = null;
        resolve(runId === token && running && !paused);
      }, ms);
    });
  }
  function cancelWait() {
    clearTimeout(timer); timer = null;
    if (sleepRes) { var r = sleepRes; sleepRes = null; r(false); }
  }
  function speakOne(text, lang, rate) {
    return new Promise(function (resolve) {
      if (!text) { resolve({ ok: false, reason: 'empty' }); return; }
      if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') { resolve({ ok: false, reason: 'no-engine' }); return; }
      var p;
      try { p = window.MalPopTTS.speak({ text: text, lang: lang, rate: rate, pitch: 1.02 }); }
      catch (e) { resolve({ ok: false, reason: 'error' }); return; }
      Promise.resolve(p).then(function (res) { resolve(res || { ok: false }); })
        .catch(function () { resolve({ ok: false, reason: 'error' }); });
    });
  }

  async function loop(runId) {
    while (runId === token && running && !paused) {
      var item = list[idx];
      if (!item) { stopAll(); return; }
      var L = langMeta(item.lang || 'en');
      while (step < 3) {
        if (runId !== token || !running || paused) return;
        var info = stepInfo(item, step, L);
        renderStep(info);
        var res = await speakOne(info.text, info.lang, info.rate);
        if (runId !== token) return;
        if (res && res.interrupted) {
          /* 다른 🔊 버튼·화면 전환 등 외부에서 끊김 → 일시정지 상태로 남긴다 */
          running = false; paused = true; renderBar(); return;
        }
        if (res && !res.ok && !res.interrupted && !failToastShown) {
          failToastShown = true;
          if (window.MalPopTTS && typeof window.MalPopTTS.notifyFailure === 'function') window.MalPopTTS.notifyFailure(res);
        }
        step += 1;
        if (step >= 3) break;
        var go = await sleep(PAUSE_MS, runId);
        if (!go) return;
      }
      step = 0;
      sessionDone += 1;
      idx = (idx + 1) % list.length;
      renderNow();
      if (!isPro() && sessionDone >= FREE_LIMIT) {
        running = false; paused = true;
        renderStep(null);
        renderBar();
        toast('🎧 3문장 맛보기 완료! Pro로 무제한 연속 듣기');
        if (window.__malpop && typeof window.__malpop.openPaywall === 'function') window.__malpop.openPaywall('handsfree');
        return;
      }
      var go2 = await sleep(PAUSE_MS, runId);
      if (!go2) return;
    }
  }

  function start() {
    if (!list.length) rebuild();
    if (!list.length) { toast('듣기 목록이 비어 있어요'); return; }
    if (!isPro() && sessionDone >= FREE_LIMIT) { openLimit(); return; }
    token++;
    cancelWait();
    running = true; paused = false;
    renderBar();
    loop(token);
  }
  function pause() {
    if (!running) return;
    token++;
    cancelWait();
    running = false; paused = true;
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    renderBar();
    renderStep(null);
  }
  function withVocabReady(fn) {
    if (pref.mode !== 'vocab') { fn(); return; }
    if (window.MALPOP_VOCAB && window.__MALPOP_VOCAB_EXT_MERGED) { fn(); return; }
    if (window.__malpopVocab && typeof window.__malpopVocab.loadVocabData === 'function') {
      window.__malpopVocab.loadVocabData().then(fn).catch(function () { fn(); });
    } else { fn(); }
  }
  function togglePlay() {
    if (running) { pause(); return; }
    withVocabReady(function () {
      if (!list.length) rebuild();
      if (!isPro() && sessionDone >= FREE_LIMIT) { openLimit(); return; }
      start();
    });
  }
  function openLimit() {
    running = false; paused = true;
    renderBar(); renderStep(null);
    if (window.__malpop && typeof window.__malpop.openPaywall === 'function') window.__malpop.openPaywall('handsfree');
  }
  function jump(delta) {
    var wasRunning = running;
    token++;
    cancelWait();
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    step = 0;
    idx = list.length ? ((idx + delta) % list.length + list.length) % list.length : 0;
    if (wasRunning) {
      running = false; paused = false;
      renderNow(); renderStep(null);
      start();
    } else {
      renderNow(); renderStep(null); renderBar();
    }
  }
  function stopAll() {
    token++;
    cancelWait();
    running = false; paused = true;
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    renderBar(); renderStep(null);
  }
  function stopForSourceChange() {
    token++;
    cancelWait();
    running = false; paused = true;
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    idx = 0; step = 0; sessionDone = 0;
  }

  function close() {
    token++;
    cancelWait();
    running = false; paused = false;
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    if (els.bar) els.bar.hidden = true;
    if (els.sheet) els.sheet.hidden = true;
    document.body.classList.remove('hf-on');
    visible = false;
    sessionDone = 0;
  }

  function open() {
    syncFromView();
    withVocabReady(function () {
      if (visible) stopForSourceChange();
      rebuild();
      if (!list.length) { toast('듣기 목록이 비어 있어요'); return; }
      sessionDone = 0; idx = 0; step = 0;
      failToastShown = false;
      visible = true;
      els.bar.hidden = false;
      document.body.classList.add('hf-on');
      refreshBadge();
      renderBar(); renderNow(); renderStep(null);
      start();
    });
  }

  /* ── 렌더 ── */
  function sourceLabel() {
    var L = langMeta(pref.lang);
    var modeTxt = pref.mode === 'pattern' ? '🎯 핵심 패턴' : (pref.mode === 'vocab' ? '📚 단어장' : '🔥 상황');
    var filter = pref.mode === 'pattern' ? pref.cat : (pref.mode === 'vocab' ? pref.cat : (pref.lang === 'flirt' ? FLIRT_TAG : pref.sit));
    if (filter && filter !== '전체') {
      var em = pref.mode === 'pattern' ? (CAT_EMOJI[filter] || '') : (pref.mode === 'vocab' ? (VOC_EMOJI[filter] || '') : (SIT_EMOJI[filter] || ''));
      modeTxt += ' · ' + (em ? em + ' ' : '') + filter;
    }
    return L.flag + ' ' + L.name + ' · ' + modeTxt;
  }
  function renderNow() {
    if (!els.now) return;
    var item = list[idx];
    if (!item) { els.now.textContent = ''; els.ko.textContent = ''; return; }
    els.now.textContent = item.text || '';
    var pos = fmt(idx + 1) + ' / ' + fmt(list.length);
    els.ko.textContent = (item.ko ? '“' + item.ko + '” · ' : '') + pos;
  }
  function renderStep(info) {
    if (!els.step) return;
    if (info) { els.step.textContent = info.label; els.step.classList.add('live'); return; }
    els.step.classList.remove('live');
    els.step.textContent = running ? '🎧 듣는 중…' : '⏸ 일시정지';
  }
  function renderBar() {
    if (!els.bar) return;
    if (els.src) els.src.textContent = sourceLabel();
    if (els.play) {
      els.play.textContent = running ? '⏸ 일시정지' : '▶ 재생';
      els.play.setAttribute('aria-label', running ? '핸즈프리 일시정지' : '핸즈프리 재생');
      els.play.classList.toggle('on', running);
    }
    if (els.rate) {
      els.rate.textContent = pref.rate === 0.8 ? '0.8x' : '1.0x';
      els.rate.setAttribute('aria-label', pref.rate === 0.8 ? '재생 속도 0.8배 (누르면 1.0배)' : '재생 속도 1.0배 (누르면 0.8배)');
      els.rate.classList.toggle('hf-on', pref.rate === 0.8);
    }
    refreshBadge();
  }
  function refreshBadge() {
    var b = $('sqHfBadge');
    if (b) b.textContent = isPro() ? 'Pro 무제한' : '3문장 맛보기';
  }

  /* ── 목록 선택 시트 ── */
  function countLinesFor(lang) {
    if (lang === 'flirt') {
      var fp = (window.__malpop && window.__malpop.FLIRT_PACK) || null;
      return (fp && fp.lines) ? fp.lines.length : 0;
    }
    var D = (window.MALPOP_DATA || {})[lang];
    return (D && D.lines) ? D.lines.length : 0;
  }
  function countVocabFor(lang) {
    return (((window.MALPOP_VOCAB || {})[lang]) || []).length;
  }
  function renderSheet() {
    if (!els.langChips) return;
    var html = '';
    for (var i = 0; i < ORDER.length; i++) {
      var id = ORDER[i], m = langMeta(id);
      var cnt = pref.mode === 'vocab' ? countVocabFor(id) : countLinesFor(id);
      html += '<button type="button" class="hf-chip' + (pref.lang === id ? ' on' : '') + '" data-hf-lang="' + id + '" aria-pressed="' + (pref.lang === id ? 'true' : 'false') + '">' +
        m.flag + ' ' + esc(m.name) + ' <small>' + fmt(cnt) + '</small></button>';
    }
    html += '<button type="button" class="hf-chip' + (pref.lang === 'flirt' ? ' on' : '') + '" data-hf-lang="flirt" aria-pressed="' + (pref.lang === 'flirt' ? 'true' : 'false') + '">💘 플러팅 <small>' + fmt(countLinesFor('flirt')) + '</small></button>';
    els.langChips.innerHTML = html;

    var totalLines = 0;
    for (var t = 0; t < ORDER.length; t++) totalLines += countLinesFor(ORDER[t]);
    var P = window.MALPOP_PATTERNS || {};
    var totalPat = 0, totalEx = 0;
    for (var p = 0; p < ORDER.length; p++) {
      var parr = P[ORDER[p]] || [];
      totalPat += parr.length;
      for (var pi = 0; pi < parr.length; pi++) totalEx += (parr[pi].examples ? parr[pi].examples.length : 1);
    }
    var totalVoc = 0;
    for (var vt = 0; vt < ORDER.length; vt++) totalVoc += countVocabFor(ORDER[vt]);
    els.modeChips.innerHTML =
      '<button type="button" class="hf-chip' + (pref.mode === 'situation' ? ' on' : '') + '" data-hf-mode="situation" aria-pressed="' + (pref.mode === 'situation' ? 'true' : 'false') + '">🔥 상황 <small>' + fmt(totalLines) + '</small></button>' +
      '<button type="button" class="hf-chip' + (pref.mode === 'pattern' ? ' on' : '') + '" data-hf-mode="pattern" aria-pressed="' + (pref.mode === 'pattern' ? 'true' : 'false') + '">🎯 핵심 패턴 <small>' + fmt(totalPat) + ' · 예문 ' + fmt(totalEx) + '</small></button>' +
      '<button type="button" class="hf-chip' + (pref.mode === 'vocab' ? ' on' : '') + '" data-hf-mode="vocab" aria-pressed="' + (pref.mode === 'vocab' ? 'true' : 'false') + '">📚 단어장 <small>' + fmt(totalVoc) + '</small></button>';

    var fhtml = '';
    if (pref.mode === 'vocab') {
      var varr = ((window.MALPOP_VOCAB || {})[pref.lang]) || [];
      var vcounts = {}, vorder = [];
      for (var va = 0; va < varr.length; va++) {
        var vc = varr[va].cat || '';
        if (!vcounts[vc]) { vcounts[vc] = 0; vorder.push(vc); }
        vcounts[vc]++;
      }
      fhtml += '<button type="button" class="hf-chip' + (pref.cat === '전체' ? ' on' : '') + '" data-hf-cat="전체" aria-pressed="' + (pref.cat === '전체' ? 'true' : 'false') + '">전체 <small>' + fmt(varr.length) + '</small></button>';
      for (var vci = 0; vci < vorder.length; vci++) {
        var vcn = vorder[vci];
        fhtml += '<button type="button" class="hf-chip' + (pref.cat === vcn ? ' on' : '') + '" data-hf-cat="' + esc(vcn) + '" aria-pressed="' + (pref.cat === vcn ? 'true' : 'false') + '">' + (VOC_EMOJI[vcn] || '') + ' ' + esc(vcn) + ' <small>' + fmt(vcounts[vcn]) + '</small></button>';
      }
      els.filterLabel.textContent = '단어장 주제';
    } else if (pref.mode === 'pattern') {
      var arr = P[pref.lang] || [];
      var counts = {};
      for (var a = 0; a < arr.length; a++) {
        var c = arr[a].category || '';
        counts[c] = (counts[c] || 0) + (arr[a].examples ? arr[a].examples.length : 1);
      }
      var cats = (typeof PATTERN_CATS !== 'undefined' && PATTERN_CATS) ? PATTERN_CATS.map(function (x) { return x.name; }) : Object.keys(counts);
      var allN = 0; for (var kk in counts) allN += counts[kk];
      fhtml += '<button type="button" class="hf-chip' + (pref.cat === '전체' ? ' on' : '') + '" data-hf-cat="전체" aria-pressed="' + (pref.cat === '전체' ? 'true' : 'false') + '">전체 <small>' + fmt(allN) + '</small></button>';
      for (var ci = 0; ci < cats.length; ci++) {
        var cn = cats[ci];
        if (!counts[cn]) continue;
        fhtml += '<button type="button" class="hf-chip' + (pref.cat === cn ? ' on' : '') + '" data-hf-cat="' + esc(cn) + '" aria-pressed="' + (pref.cat === cn ? 'true' : 'false') + '">' + (CAT_EMOJI[cn] || '') + ' ' + esc(cn) + ' <small>' + fmt(counts[cn]) + '</small></button>';
      }
      els.filterLabel.textContent = '패턴 주제';
    } else if (pref.lang === 'flirt') {
      fhtml += '<button type="button" class="hf-chip' + (pref.sit === '전체' || pref.sit === FLIRT_TAG ? ' on' : '') + '" data-hf-sit="' + FLIRT_TAG + '" aria-pressed="true">💗 설렘 멘트 <small>' + fmt(countLinesFor('flirt')) + '</small></button>';
      els.filterLabel.textContent = '상황';
    } else {
      var D = (window.MALPOP_DATA || {})[pref.lang] || {};
      var lines = D.lines || [];
      var sc = {};
      for (var li = 0; li < lines.length; li++) { var tg = lines[li].tag || ''; sc[tg] = (sc[tg] || 0) + 1; }
      var order = (typeof PACK_SITUATIONS !== 'undefined' && PACK_SITUATIONS) ? PACK_SITUATIONS.map(function (x) { return x.name; }) : Object.keys(sc);
      var seen = {};
      fhtml += '<button type="button" class="hf-chip' + (pref.sit === '전체' ? ' on' : '') + '" data-hf-sit="전체" aria-pressed="' + (pref.sit === '전체' ? 'true' : 'false') + '">전체 <small>' + fmt(lines.length) + '</small></button>';
      for (var si = 0; si < order.length; si++) {
        var sn = order[si];
        if (!sc[sn] || seen[sn]) continue;
        seen[sn] = 1;
        fhtml += '<button type="button" class="hf-chip' + (pref.sit === sn ? ' on' : '') + '" data-hf-sit="' + esc(sn) + '" aria-pressed="' + (pref.sit === sn ? 'true' : 'false') + '">' + (SIT_EMOJI[sn] || '') + ' ' + esc(sn) + ' <small>' + fmt(sc[sn]) + '</small></button>';
      }
      els.filterLabel.textContent = '상황';
    }
    els.filterChips.innerHTML = fhtml;

    var L = langMeta(pref.lang);
    var what = pref.mode === 'pattern'
      ? (L.flag + ' ' + L.name + ' · 🎯 핵심 패턴 ' + fmt(list.length) + '문장')
      : (pref.mode === 'vocab'
        ? (L.flag + ' ' + L.name + ' · 📚 ' + (pref.cat === '전체' ? '단어장 전체' : '단어장 ' + pref.cat) + ' ' + fmt(list.length) + '단어')
        : (L.flag + ' ' + L.name + ' · 🔥 ' + (pref.lang === 'flirt' ? '플러팅' : (pref.sit === '전체' ? '상황 전체' : '상황 ' + pref.sit)) + ' ' + fmt(list.length) + '문장'));
    els.info.textContent = what + ' · ' + (isPro() ? 'Pro 무제한 연속 듣기' : '3문장 맛보기 후 Pro 안내') + ' · 재생 순서: 한국어 → 외국어 → 느리게 0.8x (0.8초 쉼)';
  }
  function openSheet() {
    if (syncFromView()) stopForSourceChange();
    withVocabReady(function () {
      rebuild();
      renderBar(); renderNow(); renderStep(null);
      renderSheet();
      els.sheet.hidden = false;
    });
  }
  function closeSheet() { if (els.sheet) els.sheet.hidden = true; }

  function afterPick() {
    stopForSourceChange();
    rebuild();
    renderNow(); renderStep(null); renderBar(); renderSheet();
  }
  function pickLang(id) {
    if (id !== 'flirt' && !META[id]) return;
    pref.lang = id;
    pref.sit = '전체';
    pref.cat = '전체';
    if (id === 'flirt') { pref.mode = 'situation'; pref.sit = FLIRT_TAG; }
    if (pref.mode === 'pattern' && id === 'flirt') pref.lang = 'en';
    savePref();
    afterPick();
  }
  function pickMode(mode) {
    pref.mode = (mode === 'pattern' || mode === 'vocab') ? mode : 'situation';
    pref.sit = '전체'; pref.cat = '전체';
    if ((pref.mode === 'pattern' || pref.mode === 'vocab') && pref.lang === 'flirt') pref.lang = 'en';
    savePref();
    afterPick();
  }
  function pickSit(s) { pref.sit = s || '전체'; savePref(); afterPick(); }
  function pickCat(c) { pref.cat = c || '전체'; savePref(); afterPick(); }

  function startFromSheet() {
    closeSheet();
    withVocabReady(function () {
      stopForSourceChange();
      rebuild();
      sessionDone = 0; idx = 0; step = 0;
      renderNow(); renderBar();
      start();
    });
  }

  /* ── CSS ── */
  function injectCss() {
    if ($('hfStyle')) return;
    var st = document.createElement('style');
    st.id = 'hfStyle';
    st.textContent = [
      '.hf-bar{position:fixed;left:50%;bottom:calc(var(--nav-h) + env(safe-area-inset-bottom) + 8px);transform:translateX(-50%);width:min(460px,calc(100vw - 16px));z-index:40;background:linear-gradient(160deg,#FFF7EC 0%,#FFFFFF 70%);border:1px solid var(--coral-line);border-radius:20px;box-shadow:0 14px 34px -12px rgba(21,36,63,.45);padding:8px 11px 10px}',
      '@keyframes hfup{from{transform:translate(-50%,14px);opacity:.4}to{transform:translate(-50%,0);opacity:1}}',
      '.hf-bar{animation:hfup .24s ease both}',
      'body.admob-on .hf-bar{bottom:calc(var(--nav-h) + 52px + env(safe-area-inset-bottom) + 8px)}',
      'body.hf-on .home{padding-bottom:calc(var(--nav-h) + 26px + 150px + env(safe-area-inset-bottom))}',
      'body.hf-on .pack-scroll{padding-bottom:180px}',
      '.hf-row1{display:flex;align-items:center;gap:5px;min-width:0}',
      '.hf-src{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:800;color:var(--ink-2)}',
      '.hf-step{flex:0 1 auto;max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;font-weight:800;color:var(--ink-3);background:var(--bg-2);border-radius:999px;padding:3px 8px}',
      '.hf-step.live{color:var(--coral-d);background:var(--coral-soft)}',
      '.hf-ico{flex:none;width:28px;height:28px;min-width:28px;padding:0;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;font-size:12.5px;font-weight:800;color:var(--ink-2);line-height:1}',
      '.hf-now{margin-top:5px;font-size:13.5px;font-weight:800;line-height:1.3;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:normal;overflow-wrap:anywhere}',
      '.hf-ko{margin-top:1px;font-size:11.5px;font-weight:600;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.hf-ctrl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) minmax(0,1fr) minmax(0,.8fr);gap:5px;margin-top:7px}',
      '.hf-ctrl button{min-width:0;height:36px;padding:0 3px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-size:11.5px;font-weight:800;color:var(--ink-2);white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:3px;overflow:hidden}',
      '.hf-ctrl button.hf-play{background:var(--coral-cta);border-color:var(--coral-cta);color:#fff}',
      '.hf-ctrl button.hf-play.on{background:var(--ink);border-color:var(--ink)}',
      '.hf-ctrl button.hf-on{background:var(--sand);border-color:var(--sand-line);color:var(--sand-ink)}',
      '@media (max-width:380px){.hf-ctrl{gap:4px}.hf-ctrl button{font-size:10.5px;height:34px}.hf-now{font-size:12.5px}}',
      '@media (min-width:900px){.hf-bar{width:min(560px,calc(100vw - 40px));bottom:calc(var(--nav-h) + 12px)}}',
      '.hf-sheet .hf-sec{margin-top:12px}',
      '.hf-sheet .hf-sec>b{display:block;font-size:12px;font-weight:800;color:var(--ink-2);margin-bottom:6px}',
      '.hf-chips{display:flex;flex-wrap:wrap;gap:6px}',
      '.hf-chip{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-size:12px;font-weight:800;color:var(--ink-2);white-space:nowrap;line-height:1.1}',
      '.hf-chip.on{background:var(--ink);border-color:var(--ink);color:#FFF4E8}',
      '.hf-chip small{font-size:10px;font-weight:700;opacity:.72}',
      '.hf-info{margin-top:12px;font-size:11.5px;font-weight:700;color:var(--ink-2);background:var(--bg-2);border-radius:12px;padding:8px 10px;line-height:1.45}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── UI 조립 ── */
  function buildUI() {
    if (built) return;
    var bar = document.createElement('div');
    bar.id = 'hfBar'; bar.className = 'hf-bar'; bar.hidden = true;
    bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '핸즈프리 연속 듣기 플레이어');
    bar.innerHTML =
      '<div class="hf-row1">' +
        '<span class="hf-src" id="hfSrc"></span>' +
        '<span class="hf-step" id="hfStep">⏸ 일시정지</span>' +
        '<button class="hf-ico" id="hfSourceBtn" type="button" aria-label="언어와 듣기 목록 선택" title="언어·목록 선택">⚙</button>' +
        '<button class="hf-ico" id="hfClose" type="button" aria-label="핸즈프리 닫기" title="닫기">✕</button>' +
      '</div>' +
      '<p class="hf-now notranslate" id="hfNow" translate="no" dir="auto"></p>' +
      '<p class="hf-ko notranslate" id="hfKo" translate="no"></p>' +
      '<div class="hf-ctrl">' +
        '<button id="hfPrev" type="button" aria-label="이전 문장">◀ 이전</button>' +
        '<button id="hfPlay" type="button" class="hf-play" aria-label="핸즈프리 일시정지">⏸ 일시정지</button>' +
        '<button id="hfNext" type="button" aria-label="다음 문장">다음 ▶</button>' +
        '<button id="hfRate" type="button" aria-label="재생 속도 1.0배 (누르면 0.8배)">1.0x</button>' +
      '</div>';
    document.body.appendChild(bar);

    var sheet = document.createElement('div');
    sheet.className = 'backdrop'; sheet.id = 'hfSheet'; sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'hfSheetTitle');
    sheet.innerHTML =
      '<div class="sheet hf-sheet">' +
        '<div class="grab"></div>' +
        '<div class="sheet-wrap">' +
          '<button class="close" id="hfSheetClose" type="button" aria-label="닫기">✕</button>' +
          '<span class="pro-tag">🎧 연속 듣기 라디오</span>' +
          '<h2 id="hfSheetTitle">🎧 핸즈프리 연속 듣기</h2>' +
          '<p class="sub">한국어 1.0x → 0.8초 쉼 → 외국어 1.0x → 0.8초 쉼 → 외국어 느리게 0.8x — 눈 감고 귀로만 따라해요.</p>' +
          '<div class="hf-sec"><b>언어</b><div class="hf-chips" id="hfLangChips"></div></div>' +
          '<div class="hf-sec"><b>듣기 목록</b><div class="hf-chips" id="hfModeChips"></div></div>' +
          '<div class="hf-sec"><b id="hfFilterLabel">상황</b><div class="hf-chips" id="hfFilterChips"></div></div>' +
          '<p class="hf-info" id="hfInfo"></p>' +
          '<button class="cta" id="hfStartBtn" type="button">▶ 이 목록 듣기</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(sheet);

    els = {
      bar: bar, sheet: sheet,
      src: $('hfSrc'), step: $('hfStep'), now: $('hfNow'), ko: $('hfKo'),
      play: $('hfPlay'), rate: $('hfRate'), prev: $('hfPrev'), next: $('hfNext'),
      close: $('hfClose'), sourceBtn: $('hfSourceBtn'),
      langChips: $('hfLangChips'), modeChips: $('hfModeChips'), filterChips: $('hfFilterChips'),
      filterLabel: $('hfFilterLabel'), info: $('hfInfo'), startBtn: $('hfStartBtn'), sheetClose: $('hfSheetClose')
    };

    els.play.addEventListener('click', togglePlay);
    els.prev.addEventListener('click', function () { jump(-1); });
    els.next.addEventListener('click', function () { jump(1); });
    els.rate.addEventListener('click', function () {
      pref.rate = pref.rate === 0.8 ? 1.0 : 0.8;
      savePref(); renderBar();
    });
    els.close.addEventListener('click', close);
    els.sourceBtn.addEventListener('click', openSheet);
    /* 시작·닫기는 시트 위임 클릭 핸들러 하나로만 처리한다(중복 실행 방지) */
    sheet.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t === sheet) { closeSheet(); return; }
      if (t.closest('#hfSheetClose')) { closeSheet(); return; }
      if (t.closest('#hfStartBtn')) { startFromSheet(); return; }
      var lb = t.closest('[data-hf-lang]'); if (lb) { pickLang(lb.getAttribute('data-hf-lang')); return; }
      var mb = t.closest('[data-hf-mode]'); if (mb) { pickMode(mb.getAttribute('data-hf-mode')); return; }
      var sb = t.closest('[data-hf-sit]'); if (sb) { pickSit(sb.getAttribute('data-hf-sit')); return; }
      var cb = t.closest('[data-hf-cat]'); if (cb) { pickCat(cb.getAttribute('data-hf-cat')); return; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && els.sheet && !els.sheet.hidden) closeSheet();
    });

    /* 지금 보고 있는 상황/패턴 화면의 탭 선택을 기억해 둔다
       (탭 클릭 시 renderPack/renderPatterns 가 innerHTML 을 갈아끼우므로 캡처 단계에서 먼저 잡는다) */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (!t.closest('#ctabs, #moodTabs, #patLangTabs, #patCatTabs')) return;
      setTimeout(function () {
        var changed = syncFromView();
        if (changed && visible) {
          stopForSourceChange();
          rebuild();
          renderNow(); renderStep(null); renderBar();
        }
        if (els.sheet && !els.sheet.hidden) renderSheet();
      }, 60);
    }, true);

    built = true;
  }

  injectCss();
  loadPref();
  rebuild();
  buildUI();
  refreshBadge();

  window.__malpopHandsfree = {
    STORE_KEY: STORE_KEY,
    FREE_LIMIT: FREE_LIMIT,
    PAUSE_MS: PAUSE_MS,
    open: open,
    openVocab: function (langId, cat) {
      pref.mode = 'vocab';
      if (langId && META[langId]) pref.lang = langId;
      pref.cat = cat || '전체';
      pref.sit = '전체';
      savePref();
      open();
    },
    close: close,
    toggle: togglePlay,
    pause: pause,
    resume: start,
    next: function () { jump(1); },
    prev: function () { jump(-1); },
    setRate: function (r) { pref.rate = (r === 0.8 ? 0.8 : 1.0); savePref(); renderBar(); },
    openSheet: openSheet,
    closeSheet: closeSheet,
    refresh: function () { rebuild(); renderBar(); renderNow(); refreshBadge(); if (els.sheet && !els.sheet.hidden) renderSheet(); },
    getState: function () {
      var item = list[idx];
      return {
        visible: visible, running: running, paused: paused, idx: idx, step: step,
        total: list.length, sessionDone: sessionDone, isPro: isPro(),
        pref: { lang: pref.lang, mode: pref.mode, sit: pref.sit, cat: pref.cat, rate: pref.rate },
        current: item ? { text: item.text, ko: item.ko, tts: item.tts, tag: item.tag } : null
      };
    },
    _list: function () { return list.slice(); }
  };
})();
