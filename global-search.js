/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🔍 통합 단어 찾기 (Global Instant Search) v1.5 · 2027-01-02
   · 홈 헤더 `🔍 단어 찾기` 버튼 + 모든 내부 화면 헤더의 🔍 아이콘 버튼으로 열림
   · 검색 대상(한 번에): 상황 14,000(기존 13,000 + 실전 끝판왕 추가팩 1,000) · 패턴 3,000 · 단어장 5,000(2,000 + 확장 3,000) ·
     미드 실전 표현 600 · 여행 실전 한 줄 400 · 유머·속뜻 500 · 직역 교정 200 · 비즈니스 200 · 눈치·온도 100 · 연결어 100 · 여행 키트 140 · 리듬 학습곡 30
     = 총 24,270개 (2027-01-02: 비즈니스 +60 · 상황 +210 · 퀴즈는 검색 색인 미포함)
   · 첫 열기 때 지연 청크를 먼저 불러온 뒤 색인: data-situations-ext790.js · data-connectors-100.js · data-us-drama-600.js · data-travel-lines-400.js · vocab-data.js + data-vocab-ext3k.js
   · 한국어 뜻 · 외국어 원문 · 발음(한글 발음·병음·로마지)으로 검색
   · 첫 열기 때만 색인 생성(지연) · 입력 150ms 디바운스 · 상위 40개만 DOM 렌더
   · 결과별 🔊 1.0x / 🐢 0.8x 듣기(TTS) + `…에서 보기 ›` (해당 탭 · 언어/분류 필터로 이동)
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var MAX_TOTAL = 40;
  var MAX_PER_GROUP = 8;
  var SUGS = ['얼마', '사과', 'Break a leg', '고마워', '화장실'];

  var GROUPS = [
    { key: 'voc',  badge: '📚 단어장',      run: '단어장에서 보기' },
    { key: 'sit',  badge: '🔥 상황',        run: '상황에서 보기' },
    { key: 'pat',  badge: '🎯 핵심 패턴',   run: '패턴에서 보기' },
    { key: 'hum',  badge: '😂 유머·속뜻',   run: '유머에서 보기' },
    { key: 'mis',  badge: '❌ 직역 교정',   run: '교정에서 보기' },
    { key: 'biz',  badge: '💼 비즈니스',    run: '비즈니스 보기' },
    { key: 'conn', badge: '🔗 연결어',      run: '연결어에서 보기' },
    { key: 'drm',  badge: '🎬 미드',        run: '미드에서 보기' },
    { key: 'trl',  badge: '🧳 여행 한 줄',  run: '여행 한 줄에서 보기' },
    { key: 'tone', badge: '🎭 눈치·온도',   run: '온도에서 보기' },
    { key: 'trv',  badge: '✈️ 여행 키트',   run: '여행 키트 보기' },
    { key: 'song', badge: '🎵 리듬 학습곡', run: '학습곡 보기' }
  ];

  var gsIndex = null;
  var gsVocabAdded = false;
  var gsVocabLoading = false;
  var gsShown = [];
  var gsTimer = null;
  var gsOrder = 0;
  var gsMetaCache = {};

  function byId(id) { return document.getElementById(id); }

  function gsEsc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* 검색용 정규화 — 소문자 · 곱은따옴표 통일 · 라틴 악센트 제거 · 공백 정리 (한글은 그대로) */
  function gsNorm(s) {
    s = String(s == null ? '' : s).toLowerCase()
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
    if (/[\u00c0-\u024f\u1e00-\u1eff]/.test(s)) {
      /* NFD 분해 뒤 악센트를 떼고 NFC로 되돌린다 — NFD가 함께 풀어 놓은 한글(가 → 가)을 다시 합쳐야 한국어 검색이 걸린다 */
      try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC'); } catch (e) {}
    }
    return s.replace(/\s+/g, ' ').trim();
  }

  function gsFmt(n) {
    try { return Number(n).toLocaleString('ko-KR'); } catch (e) { return String(n); }
  }

  function gsLangMeta(lang) {
    if (gsMetaCache[lang]) return gsMetaCache[lang];
    var D = window.MALPOP_DATA || {};
    var L = D[lang] || {};
    var flag = L.flag || '', name = L.name || lang, tts = L.tts || 'en-US';
    if (!flag) {
      var H = window.MALPOP_CULTURE_HUMOR;
      var hl = H && H.langs ? H.langs.filter(function (x) { return x.id === lang; })[0] : null;
      if (hl) { flag = hl.flag || ''; name = hl.name || name; tts = hl.tts || tts; }
    }
    var m = { flag: flag, name: name, tts: tts };
    gsMetaCache[lang] = m;
    return m;
  }

  function gsPush(key, lang, f) {
    var meta = gsLangMeta(lang || '');
    gsIndex.push({
      key: key,
      lang: lang || '',
      flag: f.flag || meta.flag,
      lname: f.lname || meta.name,
      tts: f.tts || meta.tts,
      main: f.main || '',
      sub: f.sub || '',
      mean: f.mean || '',
      note: f.note || '',
      speak: (f.speak != null ? f.speak : (f.main || '')),
      label: f.label || '',
      jv: f.jv || '',
      hay: gsNorm([f.main, f.sub, f.mean, f.extra, f.note, f.label].join(' ')),
      _m: gsNorm(f.main || ''),
      _s: gsNorm(f.sub || ''),
      _k: gsNorm(f.mean || ''),
      _l: gsNorm(f.label || ''),
      _c: (gsNorm((f.main || '') + ' ' + (f.sub || ''))).replace(/ /g, ''),
      _o: gsOrder++
    });
  }

  /* ── 색인 1) 첫 열기 때 지연 생성 (단어장 5,000은 vocab-data.js + data-vocab-ext3k.js 지연 로드·병합 후 합류) ── */
  function gsBuildBase() {
    if (gsIndex) return;
    gsIndex = [];
    var D = window.MALPOP_DATA || {};
    var order = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'].filter(function (id) { return !!D[id]; });
    Object.keys(D).forEach(function (id) { if (order.indexOf(id) === -1) order.push(id); });

    /* 🔥 상황 13,000 — MALPOP_DATA[lang].lines (10개 언어 × 1,300) */
    order.forEach(function (lang) {
      var lines = D[lang].lines || [];
      for (var i = 0; i < lines.length; i++) {
        var ln = lines[i];
        var sub = ln.pinyin || ln.romaji || (lang === 'vi' ? window.malpopViTone(ln.text, ln.phonetic_ko) : ln.phonetic_ko) || '';
        var extra = [ln.tag, ln.tip, ln.reading, ln.phonetic_ko, ln.pinyin].join(' ');
        gsPush('sit', lang, { main: ln.text, sub: sub, mean: ln.ko, extra: extra, label: ln.tag, jv: ln.tag, speak: ln.text });
      }
    });

    /* 🎯 핵심 패턴 3,000 — MALPOP_PATTERNS[lang] */
    var P = window.MALPOP_PATTERNS || {};
    order.forEach(function (lang) {
      var arr = P[lang] || [];
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        var exs = it.examples || [];
        var ex0 = exs[0] ? exs[0].text : it.pattern;
        var exText = exs.map(function (x) { return [x.text, x.ko, x.phonetic_ko, x.pinyin, x.reading].join(' '); }).join(' ');
        gsPush('pat', lang, {
          main: it.pattern, sub: (lang === 'vi' && it.phonetic_ko) ? window.malpopViTone(it.pattern, it.phonetic_ko) : it.phonetic_ko, mean: it.meaning,
          extra: [it.category, exText].join(' '), label: it.category, jv: it.category, speak: ex0
        });
      }
    });

    /* 😂 나라별 유머·속뜻 500 */
    var H = window.MALPOP_CULTURE_HUMOR;
    if (H && H.items) {
      for (var h = 0; h < H.items.length; h++) {
        var hi = H.items[h];
        gsPush('hum', hi.lang, {
          main: hi.phrase, sub: hi.pron, mean: hi.real,
          note: '겉뜻 · ' + hi.literal,
          extra: [hi.type, hi.literal, hi.tip, hi.example].join(' '),
          label: hi.type, jv: hi.type, speak: hi.phrase
        });
      }
    }

    /* ❌ 콩글리시·직역 교정 200쌍 */
    var M = window.MALPOP_MISTAKES;
    if (M && M.items) {
      var mkCat = {};
      (M.categories || []).forEach(function (c) { mkCat[c.id] = c.name || c.id; });
      for (var m = 0; m < M.items.length; m++) {
        var mi = M.items[m];
        gsPush('mis', mi.lang, {
          main: mi.right, sub: mi.right_rom, mean: mi.ko_intent,
          note: '❌ ' + mi.wrong + (mi.wrong_rom ? ' (' + mi.wrong_rom + ')' : ''),
          extra: [mi.wrong, mi.wrong_rom, mi.why_ko, mi.tip_ko, mkCat[mi.category]].join(' '),
          label: mkCat[mi.category] || mi.category, jv: mi.category, speak: mi.right
        });
      }
    }

    /* 💼 직장·비즈니스 팩 200 */
    var B = window.MALPOP_BUSINESS_PACK;
    if (B && B.items) {
      var bpCat = {}, bpTone = {};
      (B.categories || []).forEach(function (c) { bpCat[c.id] = c.name || c.id; });
      (B.tones || []).forEach(function (c) { bpTone[c.id] = c.name || c.id; });
      for (var b = 0; b < B.items.length; b++) {
        var bi = B.items[b];
        gsPush('biz', bi.lang, {
          main: bi.text, sub: bi.rom, mean: bi.ko,
          extra: [bi.situation_ko, bi.alt_casual, bi.tip_ko, bpCat[bi.category], bpTone[bi.tone]].join(' '),
          label: bpCat[bi.category] || bi.category, jv: bi.category, speak: bi.text
        });
      }
    }

    /* 🎬 미드 실전 표현 600 — MALPOP_KR_DRAMA (첫 검색 때 지연 로드 · data-us-drama-600.js) */
    var DR = window.MALPOP_KR_DRAMA;
    if (DR && DR.items) {
      var drCat = {};
      (DR.categories || []).forEach(function (c) { drCat[c.id] = (c.icon ? c.icon + ' ' : '') + (c.name || c.id); });
      for (var dN = 0; dN < DR.items.length; dN++) {
        var di = DR.items[dN];
        var drLabel = drCat[di.cat] || di.cat;
        gsPush('drm', 'en', {
          main: di.en, sub: di.pron, mean: di.ko, note: di.tip,
          extra: [di.tip, drLabel].join(' '),
          label: drLabel, jv: di.cat, speak: di.en
        });
      }
    }

    /* 🧳 여행 실전 한 줄 400 — MALPOP_KR_TRAVEL_LINES (첫 검색 때 지연 로드 · data-travel-lines-400.js) */
    var TL = window.MALPOP_KR_TRAVEL_LINES;
    if (TL && TL.items) {
      var tlCat = {};
      (TL.categories || []).forEach(function (c) { tlCat[c.id] = (c.icon ? c.icon + ' ' : '') + (c.name || c.id); });
      for (var tN = 0; tN < TL.items.length; tN++) {
        var tli = TL.items[tN];
        var tlLabel = tlCat[tli.cat] || tli.cat;
        gsPush('trl', tli.lang, {
          main: tli.text, sub: tli.pron, mean: tli.ko, note: tli.tip,
          extra: [tli.tip, tlLabel].join(' '),
          label: tlLabel, jv: tli.cat, speak: tli.text
        });
      }
    }

    /* 🎭 눈치·온도 3단계 슬라이더 100세트 */
    var T = window.MALPOP_KR_TONE;
    if (T && T.items) {
      var tsCat = {};
      (T.categories || []).forEach(function (c) { tsCat[c.id] = c.name || c.id; });
      for (var t = 0; t < T.items.length; t++) {
        var ti = T.items[t];
        var po = ti.polite || ti.casual || ti.formal || { text: '', rom: '', ko: '' };
        var allTones = [ti.casual, ti.polite, ti.formal].filter(Boolean)
          .map(function (x) { return [x.text, x.rom, x.ko].join(' '); }).join(' ');
        var note = [];
        if (ti.casual && ti.casual.text) note.push('🔥 ' + ti.casual.text);
        if (ti.formal && ti.formal.text) note.push('🎩 ' + ti.formal.text);
        gsPush('tone', ti.lang, {
          main: po.text, sub: po.rom,
          mean: (po.ko ? '“' + po.ko + '” · ' : '') + ti.situation_ko,
          note: note.join('  '),
          extra: [allTones, ti.vibe_note_ko, tsCat[ti.category]].join(' '),
          label: tsCat[ti.category] || ti.category, jv: ti.category, speak: po.text
        });
      }
    }

    /* ✈️ 해외여행 생존 키트 10개국 — 나라 소개 · 생존 문장 · 현지 꿀팁 · 필수 앱 */
    var K = window.MALPOP_TRAVEL_KIT;
    if (K && K.countries) {
      for (var k = 0; k < K.countries.length; k++) {
        var co = K.countries[k];
        var cid = co.id || co.lang;
        gsPush('trv', cid, {
          main: co.country_ko, sub: co.region_ko, mean: co.hook_ko,
          extra: [co.summary_ko, co.lang_ko].join(' '), label: '여행 키트', jv: cid, speak: ''
        });
        (co.one_line_phrases || []).forEach(function (p) {
          gsPush('trv', cid, {
            main: p.text, sub: p.pron_ko, mean: p.ko,
            extra: [p.tip_ko, co.country_ko].join(' '), label: co.country_ko + ' 생존 문장', jv: cid, speak: p.text
          });
        });
        (co.culture_rules || []).forEach(function (cr) {
          gsPush('trv', cid, {
            main: cr.title_ko, sub: '', mean: cr.body_ko,
            extra: [cr.category, cr.region_ko, co.country_ko].join(' '),
            label: co.country_ko + ' 현지 꿀팁', jv: cid, speak: ''
          });
        });
        (co.apps || []).forEach(function (ap) {
          gsPush('trv', cid, {
            main: ap.name + (ap.name_ko ? ' · ' + ap.name_ko : ''), sub: '', mean: ap.tagline_ko,
            extra: [ap.why_ko, (ap.tips_ko || []).join(' '), ap.region_ko, co.country_ko].join(' '),
            label: co.country_ko + ' 필수 앱', jv: cid, speak: ''
          });
        });
      }
    }

    /* 🎵 리듬 학습곡 30곡 */
    var S = window.MALPOP_SONGS;
    if (S && S.tracks) {
      for (var s = 0; s < S.tracks.length; s++) {
        var tr = S.tracks[s];
        var ly = (tr.lyrics || []).map(function (l) { return l.t + ' ' + l.ko; }).join(' ');
        gsPush('song', tr.lang, {
          main: tr.title, sub: tr.theme, mean: tr.desc,
          extra: [tr.themeEn, ly].join(' '),
          label: tr.emoji + ' ' + tr.theme, jv: '',
          speak: (tr.lyrics && tr.lyrics[0] ? tr.lyrics[0].t : ''),
          flag: tr.flag, lname: tr.langKo, tts: tr.tts
        });
      }
    }

    /* 🔗 연결어·접속사·부사 100팩 — MALPOP_KR_CONNECTORS (첫 검색 때 지연 로드 · data-connectors-100.js) */
    var CN = window.MALPOP_KR_CONNECTORS;
    if (CN && CN.items) {
      var cnCat = {};
      (CN.categories || []).forEach(function (c) { cnCat[c.id] = c.name || c.id; });
      for (var cN = 0; cN < CN.items.length; cN++) {
        var ci = CN.items[cN];
        var cnLabel = cnCat[ci.cat] || ci.cat;
        if (ci.cat === 'pair' && ci.casual && ci.polite) {
          gsPush('conn', ci.lang, {
            main: ci.polite.text, sub: ci.polite.pron, mean: ci.ko,
            note: '😎 ' + ci.casual.text + '  ↔  🙇 ' + ci.polite.text + ' · ' + ci.easy,
            extra: [ci.casual.text, ci.casual.pron, ci.casual.ko, ci.polite.text, ci.polite.pron, ci.polite.ko, ci.easy, ci.ex.text, ci.ex.ko, cnLabel].join(' '),
            label: cnLabel, jv: ci.cat, speak: ci.polite.text
          });
        } else {
          gsPush('conn', ci.lang, {
            main: ci.text, sub: ci.pron, mean: ci.ko, note: ci.easy,
            extra: [ci.ex.text, ci.ex.ko, ci.easy, cnLabel].join(' '),
            label: cnLabel, jv: ci.cat, speak: ci.text
          });
        }
      }
    }
  }

  /* ── 색인 2) 📚 단어장 5,000(2,000 + data-vocab-ext3k.js +3,000) — 단어장 첫 로드(병합 완료) 때 합류 ── */
  function gsAddVocab(allowPartial) {
    if (gsVocabAdded || !gsIndex) return;
    var V = window.MALPOP_VOCAB;
    if (!V) return;
    if (!window.__MALPOP_VOCAB_EXT_MERGED && !allowPartial) return;
    gsVocabAdded = true;
    var ord = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'];
    var langs = Object.keys(V).sort(function (a, b) { return ord.indexOf(a) - ord.indexOf(b); });
    langs.forEach(function (lang) {
      var arr = V[lang] || [];
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        var sp = [];
        if (it.pinyin) sp.push(it.pinyin);
        if (it.reading && it.reading !== it.text) sp.push(it.reading);
        if (it.phonetic_ko) sp.push(lang === 'vi' ? window.malpopViTone(it.text, it.phonetic_ko) : it.phonetic_ko);
        gsPush('voc', lang, {
          main: it.text, sub: sp.join(' · '), mean: it.ko,
          note: it.ex ? ('예문 · ' + it.ex + (it.ex_ko ? ' — ' + it.ex_ko : '')) : '',
          extra: [it.cat, it.ex, it.ex_ko].join(' '),
          label: it.cat, jv: it.cat, speak: it.text
        });
      }
    });
    gsUpdateTotal();
  }

  /* ── 검색 모달 총량 배지 (#gSearchTotal) — 색인에 실제로 들어간 개수 = 24,270 ── */
  function gsUpdateTotal() {
    var el = byId('gSearchTotal');
    if (!el || !gsIndex) return;
    el.textContent = '총 ' + gsFmt(gsIndex.length) + '개 검색';
  }

  /* ── 색인 3) 📚 단어장 5,000 — 첫 열기 때 vocab-data.js(2,000) + data-vocab-ext3k.js(+3,000) 지연 로드·병합 후 합류 ── */
  function gsStartVocab() {
    if (window.MALPOP_VOCAB && window.__MALPOP_VOCAB_EXT_MERGED) { gsAddVocab(); return; }
    if (gsVocabLoading) return;
    if (window.__malpopVocab && typeof window.__malpopVocab.loadVocabData === 'function') {
      gsVocabLoading = true;
      window.__malpopVocab.loadVocabData().then(function () {
        gsVocabLoading = false;
        gsAddVocab();
        if (gsIsOpen()) gsRender();
      }).catch(function () {
        gsVocabLoading = false;
        /* 확장 청크 로드 실패 시에도 기존 2,000개는 검색되도록 폴백 */
        gsAddVocab(true);
        if (gsIsOpen()) gsRender();
      });
    }
  }

  /* ── 첫 열기: 지연 청크(상황 +790 · 연결어 100 · 미드 600 · 여행 한 줄 400)를 먼저 불러온 뒤 기본 색인 생성 ── */
  var gsPrepping = false;
  function gsEnsureIndex() {
    if (gsIndex) { gsStartVocab(); return; }
    if (gsPrepping) return;
    gsPrepping = true;
    var jobs = [];
    if (!window.MALPOP_SIT_EXT790 && window.__malpop && typeof window.__malpop.ensureSitExt790 === 'function') {
      jobs.push(function (cb) { window.__malpop.ensureSitExt790(function () { cb(); }); });
    }
    if (!window.MALPOP_KR_CONNECTORS && window.__malpopConnectors && typeof window.__malpopConnectors.ensureData === 'function') {
      jobs.push(function (cb) { window.__malpopConnectors.ensureData(function () { cb(); }); });
    }
    if (!window.MALPOP_KR_DRAMA && window.__malpopDrama && typeof window.__malpopDrama.ensureData === 'function') {
      jobs.push(function (cb) { window.__malpopDrama.ensureData(function () { cb(); }); });
    }
    if (!window.MALPOP_KR_TRAVEL_LINES && window.__malpopTravelLines && typeof window.__malpopTravelLines.ensureData === 'function') {
      jobs.push(function (cb) { window.__malpopTravelLines.ensureData(function () { cb(); }); });
    }
    function finish() {
      gsPrepping = false;
      gsBuildBase();
      gsUpdateTotal();
      if (gsIsOpen()) gsRender();
      gsStartVocab();
    }
    if (!jobs.length) { finish(); return; }
    var left = jobs.length, fired = false;
    function tick() { left--; if (left <= 0 && !fired) { fired = true; finish(); } }
    jobs.forEach(function (j) { try { j(tick); } catch (e) { tick(); } });
  }

  /* ── 검색 ── */
  function gsScore(e, q, tokens) {
    var m = e._m, k = e._k, s = 12;
    if (m === q) s = 100;
    else if (m.indexOf(q) === 0) s = 86;
    else if (m.indexOf(q) > 0) s = 70;
    else if (k === q) s = 82;
    else if (k.indexOf(q) === 0) s = 62;
    else if (k.indexOf(q) > 0) s = 52;
    else if (e._s && e._s.indexOf(q) !== -1) s = 42;
    else if (e._c && e._c.indexOf(q.replace(/ /g, '')) !== -1) s = 40;
    else if (e._l && e._l.indexOf(q) !== -1) s = 34;
    if (tokens.length > 1) {
      var allMain = true;
      for (var i = 0; i < tokens.length; i++) { if (m.indexOf(tokens[i]) === -1) { allMain = false; break; } }
      if (allMain) s += 10;
    }
    return s;
  }

  function gsSearch(raw) {
    var tokens = gsNorm(raw).split(' ').filter(Boolean);
    if (!tokens.length || !gsIndex) return { total: 0, shown: 0, groups: [] };
    var q = tokens.join(' ');
    var byKey = {};
    var total = 0;
    var compact = tokens.length === 1 ? tokens[0].replace(/ /g, '') : '';
    var useCompact = compact.length >= 3;
    for (var i = 0; i < gsIndex.length; i++) {
      var e = gsIndex[i], hay = e.hay, ok = true;
      for (var t = 0; t < tokens.length; t++) {
        if (hay.indexOf(tokens[t]) === -1) {
          /* 붙여 쓴 병음·로마지·표현 보조 매치 (예: nihao → nǐ hǎo) */
          if (!(tokens.length === 1 && useCompact && e._c && e._c.indexOf(compact) !== -1)) { ok = false; break; }
        }
      }
      if (!ok) continue;
      total++;
      (byKey[e.key] || (byKey[e.key] = [])).push(e);
    }
    var groups = [], shown = 0;
    for (var g = 0; g < GROUPS.length; g++) {
      var G = GROUPS[g], list = byKey[G.key];
      if (!list || !list.length) continue;
      for (var j = 0; j < list.length; j++) list[j]._sc = gsScore(list[j], q, tokens);
      list.sort(function (a, b) { return (b._sc - a._sc) || (a._o - b._o); });
      var take = Math.min(list.length, MAX_PER_GROUP, MAX_TOTAL - shown);
      if (take <= 0) continue;
      groups.push({ G: G, list: list, total: list.length, take: take });
      shown += take;
    }
    return { total: total, shown: shown, groups: groups };
  }

  /* ── 렌더 ── */
  function gsItemHtml(e, idx, G) {
    var flag = e.flag ? '<span class="gs-lang">' + gsEsc(e.flag + ' ' + e.lname) + '</span>' : '';
    var lab = e.label ? '<span class="gs-tagchip">' + gsEsc(e.label) + '</span>' : '';
    var acts = '';
    if (e.speak) {
      acts += '<button class="gs-act" type="button" data-gs-say="' + idx + '" data-rate="1" aria-label="보통 속도로 듣기 1.0x">🔊</button>' +
              '<button class="gs-act gs-slow" type="button" data-gs-say="' + idx + '" data-rate="0.8" aria-label="천천히 듣기 0.8x">🐢</button>';
    }
    acts += '<button class="gs-go" type="button" data-gs-go="' + idx + '">' + gsEsc(G.run) + ' ›</button>';
    return '<div class="gs-item" data-gs-key="' + e.key + '">' +
      '<div class="gs-main">' +
        '<div class="gs-idrow">' + flag + lab + '</div>' +
        '<div class="gs-ftext" lang="' + gsEsc(e.tts) + '">' + gsEsc(e.main) + '</div>' +
        (e.sub ? '<div class="gs-pron" translate="no">🔊 ' + gsEsc(e.sub) + '</div>' : '') +
        (e.mean ? '<div class="gs-mean" translate="no">' + gsEsc(e.mean) + '</div>' : '') +
        (e.note ? '<div class="gs-note" translate="no">' + gsEsc(e.note) + '</div>' : '') +
      '</div>' +
      '<div class="gs-acts">' + acts + '</div>' +
    '</div>';
  }

  function gsStartHtml() {
    var h = '<p class="gs-empty gs-start">한국어 뜻 · 외국어 원문 · 발음(한글 발음·병음·로마지)으로 검색하면<br>상황 · 패턴 · 단어장 · 미드 · 여행 한 줄 · 유머 · 교정 · 비즈니스 · 연결어 · 온도 · 여행 키트 · 학습곡을 한 번에 찾아요.</p>';
    h += '<div class="gs-sugwrap"><span class="gs-suglab">이런 검색어</span>';
    for (var i = 0; i < SUGS.length; i++) {
      h += '<button type="button" class="gs-sug" data-gs-sug="' + gsEsc(SUGS[i]) + '">' + gsEsc(SUGS[i]) + '</button>';
    }
    h += '</div><p class="gs-privacy">검색어는 기기 안에서만 쓰여요 — 서버로 보내지 않아요.</p>';
    return h;
  }

  function gsRender() {
    var box = byId('gSearchResults'), meta = byId('gSearchMeta'), inp = byId('gSearchInput'), clear = byId('gSearchClear');
    if (!box || !inp) return;
    var raw = inp.value || '';
    if (clear) clear.hidden = !raw;
    var qn = gsNorm(raw);
    gsShown = [];
    if (!gsIndex) {
      if (meta) meta.textContent = '';
      box.innerHTML = '<p class="gs-empty">검색 색인을 준비하고 있어요…<br>잠시만 기다려 주세요.</p>';
      return;
    }
    if (!qn) {
      if (meta) meta.textContent = '';
      box.innerHTML = gsStartHtml();
      return;
    }
    var res = gsSearch(raw);
    if (!res.total) {
      if (meta) meta.textContent = '';
      box.innerHTML = '<p class="gs-empty">‘' + gsEsc(raw.trim()) + '’ 검색 결과가 없어요.<br>다른 단어 · 뜻 · 발음으로 다시 찾아보세요.</p>';
      return;
    }
    if (meta) meta.textContent = '전체 ' + gsFmt(res.total) + '개 일치 · 상위 ' + gsFmt(res.shown) + '개 표시';
    var html = '';
    for (var g = 0; g < res.groups.length; g++) {
      var grp = res.groups[g];
      html += '<section class="gs-group" data-gs-group="' + grp.G.key + '">' +
        '<div class="gs-ghead"><span class="gs-badge gs-b-' + grp.G.key + '">' + gsEsc(grp.G.badge) + '</span>' +
        '<span class="gs-gcount">' + gsFmt(grp.total) + '개</span></div>';
      for (var i = 0; i < grp.take; i++) {
        var e = grp.list[i];
        var idx = gsShown.push(e) - 1;
        html += gsItemHtml(e, idx, grp.G);
      }
      var rest = grp.total - grp.take;
      if (rest > 0) html += '<p class="gs-more">+' + gsFmt(rest) + '개 더 있어요 — 검색어를 좁혀 보세요</p>';
      html += '</section>';
    }
    box.innerHTML = html;
    box.scrollTop = 0;
  }

  /* ── 열기 / 닫기 ── */
  function gsIsOpen() {
    var m = byId('gSearchModal');
    return !!(m && !m.hidden);
  }
  function gsOpen() {
    var m = byId('gSearchModal');
    if (!m) return;
    m.hidden = false;
    gsEnsureIndex();
    gsRender();
    var inp = byId('gSearchInput');
    if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
  }
  function gsClose() {
    var m = byId('gSearchModal');
    if (!m || m.hidden) return;
    m.hidden = true;
  }

  /* ── 🔊 듣기 (MalPopTTS 브리지 · 1.0x / 0.8x) ── */
  function gsSpeak(h, rate) {
    if (!h || !h.speak) return;
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      if (window.__malpop && typeof window.__malpop.toast === 'function') window.__malpop.toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    var r = (typeof rate === 'number' && rate > 0) ? rate : 1.0;
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: h.speak, lang: h.tts, rate: r, pitch: 1.03 })).then(function (res) {
        var out = res || { ok: false };
        if (!out.ok && !out.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') window.MalPopTTS.notifyFailure(out);
      }).catch(function () {});
    } catch (e) {}
  }

  /* ── 탭 열기 — 해당 화면을 열고 언어 · 분류 필터까지 맞춘다 ── */
  function gsClickIn(boxSel, dataKey, val) {
    var box = document.querySelector(boxSel);
    if (!box || val == null) return false;
    var btns = box.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].dataset && btns[i].dataset[dataKey] === val) {
        try { btns[i].click(); } catch (e) {}
        return true;
      }
    }
    return false;
  }

  function gsJump(h) {
    if (!h) return;
    gsClose();
    try {
      if (h.key === 'sit') {
        if (window.__malpop && typeof window.__malpop.openPack === 'function') window.__malpop.openPack({});
        if (h.lang) gsClickIn('#ctabs', 'lang', h.lang);
        if (h.jv) gsClickIn('#moodTabs', 'mood', h.jv);
      } else if (h.key === 'pat') {
        if (window.__malpopPatterns && window.__malpopPatterns.openPatterns) window.__malpopPatterns.openPatterns();
        if (h.lang) gsClickIn('#patLangTabs', 'lang', h.lang);
        if (h.jv) gsClickIn('#patCatTabs', 'cat', h.jv);
      } else if (h.key === 'voc') {
        if (window.__malpopVocab && window.__malpopVocab.openVocab) window.__malpopVocab.openVocab();
        if (h.lang) gsClickIn('#vocabLangTabs', 'lang', h.lang);
        if (h.jv) gsClickIn('#vocabCatTabs', 'cat', h.jv);
      } else if (h.key === 'hum') {
        if (window.__malpopHumor) {
          try { window.__malpopHumor.setFilter(h.lang || 'all', h.jv || 'all'); } catch (e) {}
          if (window.__malpopHumor.openHumor) window.__malpopHumor.openHumor();
        }
      } else if (h.key === 'mis') {
        if (window.__malpopMistakes) {
          try { window.__malpopMistakes.setFilter(h.lang || 'all', h.jv || 'all'); } catch (e) {}
          if (window.__malpopMistakes.openMistakes) window.__malpopMistakes.openMistakes();
        }
      } else if (h.key === 'biz') {
        if (window.__malpopBusiness) {
          try { window.__malpopBusiness.setFilter(h.lang || 'all', h.jv || 'all'); } catch (e) {}
          if (window.__malpopBusiness.openBusinessPack) window.__malpopBusiness.openBusinessPack();
        }
      } else if (h.key === 'conn') {
        if (window.__malpopConnectors) {
          try { window.__malpopConnectors.setFilter(h.lang || 'all', h.jv || 'all'); } catch (e) {}
          if (window.__malpopConnectors.openConnectors) window.__malpopConnectors.openConnectors();
        }
      } else if (h.key === 'drm') {
        if (window.__malpopDrama) {
          try { window.__malpopDrama.setFilter(h.jv || 'all', ''); } catch (e) {}
          if (window.__malpopDrama.openDrama) window.__malpopDrama.openDrama();
        }
      } else if (h.key === 'trl') {
        if (window.__malpopTravelLines) {
          try { window.__malpopTravelLines.setFilter(h.lang || 'all', h.jv || 'all'); } catch (e) {}
          if (window.__malpopTravelLines.openTravelLines) window.__malpopTravelLines.openTravelLines();
        }
      } else if (h.key === 'tone') {
        if (window.__malpopTone) {
          try { window.__malpopTone.setFilter(h.lang || 'all', h.jv || 'all'); } catch (e) {}
          if (window.__malpopTone.openTone) window.__malpopTone.openTone();
        }
      } else if (h.key === 'trv') {
        if (window.__malpopTravelKit) {
          try { window.__malpopTravelKit.setCountry(h.jv || h.lang); } catch (e) {}
          if (window.__malpopTravelKit.openTravelKit) window.__malpopTravelKit.openTravelKit();
        }
      } else if (h.key === 'song') {
        if (window.__malpop && typeof window.__malpop.showHome === 'function') window.__malpop.showHome();
        if (window.__malpopSongs && window.__malpopSongs.open) window.__malpopSongs.open();
      }
      try { window.scrollTo(0, 0); } catch (e) {}
    } catch (e) {}
  }

  /* ── 내부 화면 헤더에 🔍 아이콘 버튼 주입 (홈은 정적 #gSearchBtn) ── */
  function gsInjectButtons() {
    var hdrs = document.querySelectorAll('.pack-top, .chat-top, .mpq-top');
    for (var i = 0; i < hdrs.length; i++) {
      var hdr = hdrs[i];
      if (hdr.querySelector('.gsearch-icon-btn') || hdr.querySelector('#gSearchBtn')) continue;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gsearch-icon-btn';
      b.setAttribute('data-gsearch-open', '1');
      b.setAttribute('aria-label', '단어 찾기 열기');
      b.innerHTML = '<span aria-hidden="true">🔍</span>';
      hdr.appendChild(b);
    }
  }

  /* ── 이벤트 ── */
  function gsWire() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#gSearchBtn') || t.closest('[data-gsearch-open]')) { e.preventDefault(); gsOpen(); return; }
      if (t.closest('#gSearchClose')) { gsClose(); return; }
      var modal = byId('gSearchModal');
      if (modal && t === modal) { gsClose(); return; }
      if (t.closest('#gSearchClear')) {
        var inp = byId('gSearchInput');
        if (inp) { inp.value = ''; inp.focus(); }
        gsRender();
        return;
      }
      var sug = t.closest('[data-gs-sug]');
      if (sug) {
        var inp2 = byId('gSearchInput');
        if (inp2) { inp2.value = sug.getAttribute('data-gs-sug') || ''; inp2.focus(); }
        gsRender();
        return;
      }
      var say = t.closest('[data-gs-say]');
      if (say) {
        var h1 = gsShown[Number(say.getAttribute('data-gs-say'))];
        if (h1) gsSpeak(h1, parseFloat(say.getAttribute('data-rate')) || 1);
        return;
      }
      var go = t.closest('[data-gs-go]');
      if (go) {
        var h2 = gsShown[Number(go.getAttribute('data-gs-go'))];
        if (h2) gsJump(h2);
        return;
      }
    });

    var inp = byId('gSearchInput');
    if (inp) {
      inp.addEventListener('input', function () {
        clearTimeout(gsTimer);
        gsTimer = setTimeout(gsRender, 150);
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); clearTimeout(gsTimer); gsRender(); }
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && gsIsOpen()) gsClose();
    });
  }

  gsInjectButtons();
  gsWire();

  window.__malpopSearch = {
    open: gsOpen,
    close: gsClose,
    isOpen: gsIsOpen,
    render: gsRender,
    indexSize: function () { return gsIndex ? gsIndex.length : 0; },
    total: function () { return gsIndex ? gsIndex.length : 0; },
    groupCount: function (key) { return (gsIndex || []).filter(function (e) { return e.key === key; }).length; }
  };
})();
