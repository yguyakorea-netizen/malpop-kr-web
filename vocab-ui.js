/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 📚 10개 언어 필수 단어장 2,000개 · v2.0
   · 데이터: vocab-data.js (window.MALPOP_VOCAB) — 첫 단어장 열기 때 지연 로드
   · 10개 언어(en·zh·ja·es·vi·th·fr·de·id·pt) × 200개(10주제 × 20) = 2,000개 · 0 중복
   · 무료 규칙: 언어별 앞 5개(인사·기본) + 주제마다 첫 단어 1개 = 언어별 14개(총 140개) 무료
     / 나머지 1,860개 Pro 잠금 → 탭하면 기존 페이월(openPaywall('vocab'))
   · 🎨 대표 일러스트 50장: 주제별 상위 5단어 × 10주제 → assets/vocab-illus/voc-<주제>-0<1~5>.webp
     (모든 언어가 같은 주제·같은 순서라 10개 언어에 그대로 재사용 · 지연 로딩)
   · 두 가지 모드:
       ① 📇 단어 카드 — 20장씩 '더 보기' · 🔊 듣기(단어 → 예문) · ☆ 저장(찜)
       ② 🃏 플래시카드 — 1탭 뒤집기 (앞: 일러스트 + 원문 + 🔊 듣기 / 뒤: 한글 발음 · 뜻 · 예문)
   · TTS = window.MalPopTTS.speak({ text, lang, rate, pitch }) (Android 네이티브 / 웹 speechSynthesis)
   · 로드 순서: index.html(인라인) → tts.js → data-*.js → patterns-*.js → saved.js → smalltalk.js → patterns-ui.js → 이 파일
   ═════════════════════════════════════════════════════════════ */
'use strict';

const VOCAB_LANGS = [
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
const VOCAB_CATS = [
  { name: '인사·기본', emoji: '👋' },
  { name: '숫자·시간', emoji: '🔢' },
  { name: '카페·음식', emoji: '☕' },
  { name: '쇼핑·돈', emoji: '🛍️' },
  { name: '여행·교통', emoji: '✈️' },
  { name: '일상 동사', emoji: '🏃' },
  { name: '형용사', emoji: '✨' },
  { name: '감정·성격', emoji: '💛' },
  { name: '몸·날씨', emoji: '☀️' },
  { name: '직장·생활', emoji: '💼' }
];
const VOCAB_CAT_EMOJI = {};
VOCAB_CATS.forEach(c => { VOCAB_CAT_EMOJI[c.name] = c.emoji; });
const VOCAB_FREE_N = 5;          // 언어별 앞 5개(인사·기본)는 무료
const VOCAB_FREE_FIRST_OF_CAT = true; // + 주제(카테고리)마다 첫 단어 1개도 무료 맛보기
const VOCAB_ILLUS_N = 5;         // 주제별 상위 5단어에 대표 일러스트(10주제 × 5 = 50장)
const VOCAB_CAT_SLUG = {
  '인사·기본': 'greet', '숫자·시간': 'numbers', '카페·음식': 'food', '쇼핑·돈': 'shop',
  '여행·교통': 'travel', '일상 동사': 'verbs', '형용사': 'adjs', '감정·성격': 'feelings',
  '몸·날씨': 'body', '직장·생활': 'klife'
};
const VOCAB_PAGE = 20;
const VOCAB_DATA_URL = 'vocab-data.js';

let vocLangIdx = 0;
let vocCat = '전체';
let vocMode = 'card';            // 'card' | 'flash'
let vocFiltered = [];
let vocRendered = 0;
let vocCurLang = null;
let vocFlashPos = 0;
let vocFlashFlipped = false;
let vocDataPromise = null;
let vocCardSeq = 0;
let vocPlaying = null;           // { btn, seq, idle }

const vocView = document.getElementById('viewVocab');

/* ── 데이터 접근 ── */
function vocList(langId) {
  return ((window.MALPOP_VOCAB || {})[langId]) || [];
}
function vocLang() { return VOCAB_LANGS[vocLangIdx]; }
/* 주제 안에서 몇 번째 단어인지 (1부터) — 목록 순서만 본다 */
function vocCatPos(items, i) {
  const it = items[i];
  if (!it) return 0;
  let p = 1;
  for (let k = i - 1; k >= 0; k--) if (items[k].cat === it.cat) p++;
  return p;
}
/* 무료 규칙: 언어별 앞 5개(인사·기본) + 주제마다 첫 단어 1개 */
function vocIsFreeItem(items, i) {
  if (i < VOCAB_FREE_N) return true;
  return VOCAB_FREE_FIRST_OF_CAT && vocCatPos(items, i) === 1;
}
function vocIsFree(i, items) { return vocIsFreeItem(items || vocList(vocLang().id), i); }
/* 🎨 대표 일러스트: 주제별 1~5번째 단어 → assets/vocab-illus/voc-<slug>-0<pos>.webp (없으면 '') */
function vocIllusFor(items, i) {
  const it = items[i];
  if (!it) return '';
  const slug = VOCAB_CAT_SLUG[it.cat];
  const pos = vocCatPos(items, i);
  if (!slug || pos < 1 || pos > VOCAB_ILLUS_N) return '';
  return 'assets/vocab-illus/voc-' + slug + '-0' + pos + '.webp';
}
/* 목록에 보여 줄 순서: '전체'는 주제 순(인사·기본 20 → 숫자·시간 20 → …), 주제 필터는 원래 순서 그대로 */
function vocVisibleIndices(items) {
  const idx = [];
  items.forEach((it, i) => { if (vocCat === '전체' || it.cat === vocCat) idx.push(i); });
  if (vocCat === '전체') {
    const order = {};
    VOCAB_CATS.forEach((c, k) => { order[c.name] = k; });
    idx.sort((a, b) => ((order[items[a].cat] || 0) - (order[items[b].cat] || 0)) || (a - b));
  }
  return idx;
}
/* 🎨 카드·플래시카드 일러스트 CSS — 이 파일만으로 동작(다른 파일 수정 없이 주입) */
(function injectVocIllusCss() {
  if (typeof document === 'undefined' || document.getElementById('vocIllusCss')) return;
  const st = document.createElement('style');
  st.id = 'vocIllusCss';
  st.textContent = [
    '.voc-main.has-illus{display:flex;align-items:center;gap:12px}',
    '.voc-main-txt{flex:1;min-width:0}',
    '.voc-illus{flex:none;width:78px;height:78px;border-radius:18px;object-fit:cover;background:#FFF8EE;border:1.5px solid #F3E2CC;box-shadow:0 2px 6px rgba(150,110,70,.08)}',
    '.voc-main.has-illus .voc-word{font-size:22px}',
    '.voc-flash-illus{width:124px;height:124px;border-radius:24px;object-fit:cover;background:#FFF8EE;border:1.5px solid #F3E2CC;box-shadow:0 3px 10px rgba(150,110,70,.10);margin:2px 0 2px}',
    '.voc-flash-illus-locked{opacity:.9}',
    '@media (min-width:900px){.voc-illus{width:96px;height:96px;border-radius:20px}.voc-main.has-illus .voc-word{font-size:24px}.voc-flash-illus{width:148px;height:148px}}',
    '@media (max-width:359px){.voc-illus{width:64px;height:64px;border-radius:14px}.voc-main.has-illus .voc-word{font-size:19px}.voc-flash-illus{width:108px;height:108px;border-radius:20px}}'
  ].join('\n');
  document.head.appendChild(st);
})();
function vocEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function vocCount(n) {
  if (typeof fmtCount === 'function') return fmtCount(n);
  return Number(n || 0).toLocaleString('ko-KR');
}

function vocFreeCount(arr) {
  let n = 0;
  for (let i = 0; i < arr.length; i++) if (vocIsFreeItem(arr, i)) n++;
  return n;
}
function vocTotals() {
  let items = 0, free = 0;
  VOCAB_LANGS.forEach(L => {
    const arr = vocList(L.id);
    items += arr.length;
    free += vocFreeCount(arr);
  });
  return { langs: VOCAB_LANGS.length, items: items || 2000, free: free || 140 };
}

function refreshVocabLabels() {
  const t = vocTotals();
  const perLang = t.langs ? Math.round(t.items / t.langs) : 200;
  const set = (id, text) => { const n = document.getElementById(id); if (n) n.textContent = text; };
  set('vocabSubtitle', 'MalPop · ' + t.langs + '개 언어 × ' + perLang + '개 필수 단어 ' + vocCount(t.items) + '개');
  set('vocabFreeChip', '무료 ' + t.free + '개');
  set('vocabBannerSub', t.free + '개 무료 · ' + vocCount(t.items - t.free) + '개 Pro · 1탭 플래시카드');
  const h = document.querySelector('#viewVocab .chat-title b');
  if (h) h.textContent = '📚 필수 단어장 ' + vocCount(t.items) + '개';
  const bn = document.querySelector('#vocabBanner .qb-txt b');
  if (bn) bn.innerHTML = '필수 단어장 ' + vocCount(t.items) + '개 <span class="qb-badge">10개 언어</span>';
  if (document.getElementById('vocabBanner')) document.getElementById('vocabBanner').setAttribute('aria-label', '10개 언어 필수 단어장 ' + vocCount(t.items) + '개 열기');
  if (vocView) vocView.setAttribute('aria-label', '10개 언어 필수 단어장 ' + vocCount(t.items) + '개');
}

/* ── 지연 로드: 첫 단어장 열기 때 vocab-data.js 를 한 번만 불러온다 ── */
function loadVocabData() {
  if (window.MALPOP_VOCAB) return Promise.resolve(true);
  if (vocDataPromise) return vocDataPromise;
  vocDataPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = VOCAB_DATA_URL;
    s.async = true;
    s.id = 'vocabDataScript';
    s.onload = () => {
      if (window.MALPOP_VOCAB) resolve(true);
      else { vocDataPromise = null; reject(new Error('empty')); }
    };
    s.onerror = () => {
      vocDataPromise = null;
      try { s.remove(); } catch (e) {}
      reject(new Error('network'));
    };
    document.head.appendChild(s);
  });
  return vocDataPromise;
}

function showVocabLoading() {
  const sc = document.getElementById('vocabScroll');
  if (!sc) return;
  sc.innerHTML = '<div class="voc-state-card"><span class="voc-state-ico">📚</span>' +
    '<b>단어장 불러오는 중…</b><p>10개 언어 × 200개 = 2,000개 필수 단어를 준비하고 있어요</p></div>';
}
function showVocabError() {
  const sc = document.getElementById('vocabScroll');
  if (!sc) return;
  sc.innerHTML = '<div class="voc-state-card"><span class="voc-state-ico">😢</span>' +
    '<b>단어장을 불러오지 못했어요</b><p>인터넷 연결을 확인하고 다시 눌러 주세요</p>' +
    '<button type="button" class="more-btn" id="vocRetryBtn">다시 불러오기</button></div>';
  const retry = document.getElementById('vocRetryBtn');
  if (retry) retry.addEventListener('click', () => {
    showVocabLoading();
    loadVocabData().then(() => { refreshVocabLabels(); renderVocab(); })
      .catch(() => showVocabError());
  });
}

/* ── 🔊 TTS — MalPopTTS.speak({ text, lang }) 브리지 ── */
function vocSpeak(text, L, onDone, rate) {
  if (!text) { if (onDone) onDone({ ok: false, reason: 'empty' }); return; }
  if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
    toast('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
    if (onDone) onDone({ ok: false, interrupted: false, reason: 'no-engine', engine: 'none' });
    return;
  }
  const r = (typeof rate === 'number' && rate > 0) ? rate : 1.0;
  try {
    Promise.resolve(window.MalPopTTS.speak({ text: text, lang: L.tts, rate: r, pitch: 1.03 })).then((res) => {
      const out = res || { ok: false };
      if (!out.ok && !out.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') {
        window.MalPopTTS.notifyFailure(out);
      }
      if (onDone) onDone(out);
    }).catch(() => { if (onDone) onDone({ ok: false }); });
  } catch (e) {
    toast('소리를 재생하지 못했어요');
    if (onDone) onDone({ ok: false });
  }
}

function vocResetBtn(btn, idle) {
  if (!btn) return;
  btn.classList.remove('playing');
  btn.textContent = idle || '🔊 듣기';
}

/* 카드 듣기: 원문 단어 → 예문 순서로 읽어 준다 */
function vocSpeakItem(it, L, btn) {
  const seq = ++vocCardSeq;
  if (vocPlaying && vocPlaying.btn && vocPlaying.btn !== btn) vocResetBtn(vocPlaying.btn, vocPlaying.idle);
  vocPlaying = { btn: btn, seq: seq, idle: '🔊 듣기' };
  btn.classList.add('playing');
  btn.textContent = '🔊 재생 중…';
  const queue = [it.text, it.ex];
  let k = 0;
  const finish = () => { if (vocPlaying && vocPlaying.seq === seq) { vocPlaying = null; vocResetBtn(btn, '🔊 듣기'); } };
  const next = () => {
    if (seq !== vocCardSeq) return;
    if (k >= queue.length) { finish(); return; }
    const text = queue[k++];
    vocSpeak(text, L, (res) => {
      if (seq !== vocCardSeq) return;
      if (res && (!res.ok || res.interrupted)) { finish(); return; }
      next();
    }, 1.0);
  };
  next();
}

/* 플래시카드 듣기: 한 문장만 읽고 버튼 원래대로 */
function vocSpeakOne(text, L, btn, idle) {
  const seq = ++vocCardSeq;
  if (vocPlaying && vocPlaying.btn && vocPlaying.btn !== btn) vocResetBtn(vocPlaying.btn, vocPlaying.idle);
  vocPlaying = { btn: btn, seq: seq, idle: idle || '🔊 듣기' };
  btn.classList.add('playing');
  const orig = idle || '🔊 듣기';
  btn.textContent = '🔊 재생 중…';
  vocSpeak(text, L, (res) => {
    if (seq !== vocCardSeq) return;
    vocPlaying = null;
    vocResetBtn(btn, orig);
  }, 1.0);
}

/* ── 📇 단어 카드 1장 ── */
function buildVocabCard(L, it, i, num) {
  const items = vocList(L.id);
  const locked = !vocIsFree(i, items);
  const illus = vocIllusFor(items, i);
  const dispNo = num || vocCatPos(items, i) || (i + 1);
  const card = document.createElement('article');
  card.className = 'line-card voc-card' + (locked ? ' locked' : '') + (illus ? ' has-illus' : '');
  card.dataset.i = String(i);
  card.dataset.cat = it.cat;
  if (illus) card.dataset.illus = illus;

  const head = document.createElement('div');
  head.className = 'lc-top';
  head.innerHTML =
    '<span class="lc-num">' + String(dispNo).padStart(2, '0') + '</span>' +
    '<span class="lc-tag">' + L.flag + ' ' + vocEsc(L.name) + '</span>' +
    '<span class="lc-mood m1">' + (VOCAB_CAT_EMOJI[it.cat] || '📚') + ' ' + vocEsc(it.cat) + '</span>' +
    (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">무료 체험</span>');
  if (!locked && typeof makeSaveButton === 'function') {
    head.appendChild(makeSaveButton({
      key: 'voc:' + L.id + ':' + i,
      type: 'vocab', lang: L.id, flag: L.flag, langName: L.name, i: i, tag: '단어',
      text: it.text, sub: it.phonetic_ko ? '🔊 ' + it.phonetic_ko : '', ko: it.ko, tts: L.tts
    }));
  }
  card.appendChild(head);

  /* 🎨 대표 일러스트가 있는 단어(주제별 1~5번째)는 왼쪽 썸네일 + 오른쪽 글자 */
  const main = document.createElement('div');
  main.className = 'voc-main' + (illus ? ' has-illus' : '');
  if (illus) {
    const im = document.createElement('img');
    im.className = 'voc-illus';
    im.src = illus;
    im.alt = '';
    im.width = 320;
    im.height = 320;
    im.loading = 'lazy';
    im.decoding = 'async';
    main.appendChild(im);
  }
  const txt = document.createElement('div');
  txt.className = 'voc-main-txt';

  const word = document.createElement('p');
  word.className = 'voc-word';
  word.setAttribute('lang', L.tts);
  word.setAttribute('translate', 'no');
  word.textContent = it.text;
  txt.appendChild(word);

  if (it.pinyin) {
    const py = document.createElement('p');
    py.className = 'lc-pin voc-pinyin';
    py.setAttribute('translate', 'no');
    py.textContent = it.pinyin;
    txt.appendChild(py);
  }
  if (it.reading) {
    const rd = document.createElement('p');
    rd.className = 'lc-reading voc-reading';
    rd.setAttribute('translate', 'no');
    rd.textContent = it.reading;
    txt.appendChild(rd);
  }

  const phon = document.createElement('p');
  phon.className = 'voc-phon';
  phon.setAttribute('translate', 'no');
  phon.textContent = '🔊 ' + it.phonetic_ko;
  txt.appendChild(phon);

  const ko = document.createElement('p');
  ko.className = 'lc-ko voc-ko';
  ko.textContent = '“' + it.ko + '”';
  txt.appendChild(ko);

  main.appendChild(txt);
  card.appendChild(main);

  const ex = document.createElement('div');
  ex.className = 'voc-ex';
  ex.innerHTML =
    '<span class="pat-ex-n">예문</span>' +
    '<p class="voc-ex-text" lang="' + L.tts + '" translate="no">' + vocEsc(it.ex) + '</p>' +
    '<p class="voc-ex-ko">' + vocEsc(it.ex_ko) + '</p>';
  card.appendChild(ex);

  if (locked) {
    const veil = document.createElement('div');
    veil.className = 'lock-veil';
    veil.innerHTML = '<p>🔒 이 단어는 Pro에서 열려요</p><button type="button" class="unlock-btn">Pro 보기</button>';
    card.appendChild(veil);
    card.addEventListener('click', () => openPaywall('vocab'));
  } else {
    const acts = document.createElement('div');
    acts.className = 'lc-actions voc-actions';
    const bListen = document.createElement('button');
    bListen.type = 'button';
    bListen.className = 'act listen voc-listen';
    bListen.textContent = '🔊 듣기';
    bListen.setAttribute('aria-label', it.text + ' 듣기');
    bListen.addEventListener('click', (e) => {
      e.stopPropagation();
      vocSpeakItem(it, L, bListen);
    });
    acts.appendChild(bListen);
    card.appendChild(acts);
  }
  return card;
}

/* 다음 20장을 붙이고, 남았으면 '더 보기' 버튼을 CTA 앞에 유지 */
function appendVocabCards() {
  const sc = document.getElementById('vocabScroll');
  const L = vocCurLang;
  if (!sc || !L) return;
  const cta = sc.querySelector('.pack-cta');
  const oldMore = sc.querySelector('.more-btn');
  if (oldMore) oldMore.remove();
  const items = vocList(L.id);
  const end = Math.min(vocFiltered.length, vocRendered + VOCAB_PAGE);
  const frag = document.createDocumentFragment();
  for (let k = vocRendered; k < end; k++) {
    const i = vocFiltered[k];
    frag.appendChild(buildVocabCard(L, items[i], i, k + 1));
  }
  sc.insertBefore(frag, cta);
  vocRendered = end;
  if (vocRendered < vocFiltered.length) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'more-btn voc-more-btn';
    more.textContent = '더 보기 · ' + vocCount(vocFiltered.length - vocRendered) + '개 남음';
    more.addEventListener('click', appendVocabCards);
    sc.insertBefore(more, cta);
  }
}

/* ── 📇 단어 카드 모드 렌더 ── */
function renderVocabCards() {
  const L = vocLang();
  const items = vocList(L.id);
  const sc = document.getElementById('vocabScroll');
  sc.innerHTML = '';
  sc.scrollTop = 0;

  vocCurLang = L;
  vocFiltered = vocVisibleIndices(items);
  vocRendered = 0;

  const freeCount = vocFreeCount(items);
  const t = vocTotals();
  const intro = document.createElement('div');
  intro.className = 'pack-intro voc-intro';
  intro.innerHTML =
    '<div class="pack-intro-top">' +
      '<span class="pat-intro-ico voc-intro-ico">📚</span>' +
      '<div class="pack-intro-txt">' +
        '<b>필수 단어 ' + items.length + '개 · ' + L.flag + ' ' + vocEsc(L.name) + '</b>' +
        '<span class="tutor-tag">10개 주제 × ' + (items.length / 10) + '개 · 10개 언어 각 ' + items.length + '개 = 총 ' + vocCount(t.items) + '개</span>' +
      '</div>' +
      '<span class="pack-intro-cnt">' + (vocCat === '전체'
        ? items.length + '개 중 ' + freeCount + '개 무료'
        : (VOCAB_CAT_EMOJI[vocCat] || '') + ' ' + vocEsc(vocCat) + ' ' + vocFiltered.length + '개') + '</span>' +
    '</div>' +
    '<p class="pack-intro-desc">🔊 듣기(단어 → 예문) · 한글 발음 · 뜻 · 예문 · ☆ 저장. 언어별 앞 ' + VOCAB_FREE_N + '개 + 주제마다 첫 단어 1개는 무료로 열려요!</p>';
  sc.appendChild(intro);

  const cta = document.createElement('div');
  cta.className = 'pack-cta';
  cta.innerHTML =
    '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
    '<h3>필수 단어 ' + vocCount(t.items) + '개, 전부 열어볼까요?</h3>' +
    '<p>' + t.langs + '개 언어 × 10개 주제 · 언어별 14개(앞 ' + VOCAB_FREE_N + '개 + 주제별 첫 단어) 무료 체험 ' + t.free + '개<br>' +
    'Pro는 나머지 ' + vocCount(t.items - t.free) + '개 단어 전체 + 1탭 플래시카드</p>' +
    '<button type="button" id="vocCtaBtn">Pro 월 ₩9,900으로 열기</button>';
  sc.appendChild(cta);
  cta.querySelector('#vocCtaBtn').addEventListener('click', () => openPaywall('vocab'));

  appendVocabCards();
}

/* ── 🃏 플래시카드 모드 렌더 ── */
function flashWordSub(it) {
  if (it.pinyin) return '<p class="lc-pin voc-pinyin" translate="no">' + vocEsc(it.pinyin) + '</p>';
  if (it.reading) return '<p class="lc-reading voc-reading" translate="no">' + vocEsc(it.reading) + '</p>';
  return '';
}

function renderVocabFlash() {
  const L = vocLang();
  const items = vocList(L.id);
  const sc = document.getElementById('vocabScroll');
  sc.innerHTML = '';
  sc.scrollTop = 0;

  vocCurLang = L;
  vocFiltered = vocVisibleIndices(items);
  if (!vocFiltered.length) vocFiltered = items.map((_, i) => i);
  if (vocFlashPos >= vocFiltered.length) vocFlashPos = 0;
  if (vocFlashPos < 0) vocFlashPos = 0;
  vocFlashFlipped = false;

  const i = vocFiltered[vocFlashPos];
  const it = items[i];
  const locked = !vocIsFree(i, items);
  const illus = vocIllusFor(items, i);
  const freeN = vocFreeCount(items);

  const meta = document.createElement('div');
  meta.className = 'voc-flash-meta';
  meta.innerHTML =
    '<span class="pack-intro-cnt" id="vocFlashCount">' + (vocFlashPos + 1) + ' / ' + vocFiltered.length + '</span>' +
    '<span class="lc-tag">' + L.flag + ' ' + vocEsc(L.name) + '</span>' +
    '<span class="lc-mood m1">' + (VOCAB_CAT_EMOJI[it.cat] || '📚') + ' ' + vocEsc(it.cat) + '</span>' +
    (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">무료 체험</span>');
  sc.appendChild(meta);

  if (locked) {
    const lock = document.createElement('div');
    lock.className = 'voc-flash voc-flash-locked';
    lock.id = 'vocFlashCard';
    lock.dataset.i = String(i);
    if (illus) lock.dataset.illus = illus;
    lock.setAttribute('role', 'button');
    lock.tabIndex = 0;
    lock.innerHTML =
      (illus ? '<img class="voc-flash-illus voc-flash-illus-locked" src="' + vocEsc(illus) + '" alt="" width="320" height="320" loading="lazy" decoding="async">' : '') +
      '<span class="voc-state-ico">🔒</span>' +
      '<b>이 단어는 Pro에서 열려요</b>' +
      '<p>' + L.flag + ' ' + vocEsc(L.name) + ' 무료 ' + freeN + '개(앞 ' + VOCAB_FREE_N + '개 + 주제별 첫 단어)<br>나머지 ' + (items.length - freeN) + '개는 Pro에서 전부 열려요</p>' +
      '<span class="voc-flash-pro-btn">Pro 보기</span>';
    lock.addEventListener('click', () => openPaywall('vocab'));
    lock.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPaywall('vocab'); } });
    sc.appendChild(lock);
  } else {
    const card = document.createElement('div');
    card.className = 'voc-flash';
    card.id = 'vocFlashCard';
    card.dataset.i = String(i);
    if (illus) card.dataset.illus = illus;
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-pressed', 'false');
    card.setAttribute('aria-label', '카드를 눌러 앞면과 뒷면을 뒤집기');
    card.innerHTML =
      '<span class="voc-flash-hint" aria-hidden="true">👆 카드를 누르면 뒤집혀요</span>' +
      '<div class="voc-flash-face voc-flash-front">' +
        '<span class="voc-flash-side">앞면 · 원문</span>' +
        (illus ? '<img class="voc-flash-illus" src="' + vocEsc(illus) + '" alt="" width="320" height="320" loading="lazy" decoding="async">' : '') +
        '<p class="voc-word voc-flash-word" lang="' + L.tts + '" translate="no">' + vocEsc(it.text) + '</p>' +
        flashWordSub(it) +
        '<button type="button" class="voc-flash-listen" id="vocFlashListen" aria-label="' + vocEsc(it.text) + ' 듣기">🔊 듣기</button>' +
      '</div>' +
      '<div class="voc-flash-face voc-flash-back">' +
        '<span class="voc-flash-side">뒷면 · 발음 · 뜻 · 예문</span>' +
        '<p class="voc-phon voc-flash-phon" translate="no">🔊 ' + vocEsc(it.phonetic_ko) + '</p>' +
        '<p class="voc-flash-ko">“' + vocEsc(it.ko) + '”</p>' +
        '<div class="voc-ex voc-flash-ex">' +
          '<span class="pat-ex-n">예문</span>' +
          '<p class="voc-ex-text" lang="' + L.tts + '" translate="no">' + vocEsc(it.ex) + '</p>' +
          '<p class="voc-ex-ko">' + vocEsc(it.ex_ko) + '</p>' +
        '</div>' +
        '<button type="button" class="voc-flash-listen voc-flash-ex-listen" id="vocFlashExListen" aria-label="예문 듣기">🔊 예문 듣기</button>' +
      '</div>';

    const flip = () => {
      vocFlashFlipped = !vocFlashFlipped;
      card.classList.toggle('flipped', vocFlashFlipped);
      card.setAttribute('aria-pressed', vocFlashFlipped ? 'true' : 'false');
      const hint = card.querySelector('.voc-flash-hint');
      if (hint) hint.textContent = vocFlashFlipped ? '👆 카드를 누르면 앞면으로 돌아가요' : '👆 카드를 누르면 뒤집혀요';
    };
    card.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('.voc-flash-listen')) return;
      flip();
    });
    card.addEventListener('keydown', (e) => {
      if (e.target !== card) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
    sc.appendChild(card);

    const bWord = card.querySelector('#vocFlashListen');
    if (bWord) bWord.addEventListener('click', (e) => {
      e.stopPropagation();
      vocSpeakOne(it.text, L, bWord, '🔊 듣기');
    });
    const bEx = card.querySelector('#vocFlashExListen');
    if (bEx) bEx.addEventListener('click', (e) => {
      e.stopPropagation();
      vocSpeakOne(it.ex, L, bEx, '🔊 예문 듣기');
    });
  }

  const nav = document.createElement('div');
  nav.className = 'voc-flash-nav';
  nav.innerHTML =
    '<button type="button" class="voc-flip-nav" id="vocFlashPrev"' + (vocFlashPos <= 0 ? ' disabled' : '') + '>← 이전</button>' +
    (locked ? '' : '<button type="button" class="voc-flip-main" id="vocFlashFlip">🔄 뒤집기</button>') +
    '<button type="button" class="voc-flip-nav" id="vocFlashNext"' + (vocFlashPos >= vocFiltered.length - 1 ? ' disabled' : '') + '>다음 →</button>';
  sc.appendChild(nav);

  const tip = document.createElement('p');
  tip.className = 'voc-flash-tip';
  tip.textContent = '🃏 앞면: 원문 + 🔊 듣기 · 뒷면: 한글 발음 · 뜻 · 예문 — 카드를 한 번 누르면 바로 뒤집혀요';
  sc.appendChild(tip);

  const prev = nav.querySelector('#vocFlashPrev');
  if (prev) prev.addEventListener('click', () => { if (vocFlashPos > 0) { vocFlashPos--; renderVocabFlash(); } });
  const next = nav.querySelector('#vocFlashNext');
  if (next) next.addEventListener('click', () => { if (vocFlashPos < vocFiltered.length - 1) { vocFlashPos++; renderVocabFlash(); } });
  const bFlip = nav.querySelector('#vocFlashFlip');
  if (bFlip) bFlip.addEventListener('click', () => {
    const c = document.getElementById('vocFlashCard');
    if (c) c.click();
  });
}

/* ── 모드 토글 ── */
function setVocabMode(mode) {
  vocMode = (mode === 'flash') ? 'flash' : 'card';
  document.querySelectorAll('#vocabModeTabs .mode-tab').forEach((b) => {
    const on = b.dataset.vmode === vocMode;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  const sc = document.getElementById('vocabScroll');
  if (sc) sc.scrollTop = 0;
  renderVocabBody();
}

/* ── 뷰 전체 렌더(언어·주제 칩 + 본문) ── */
function renderVocabBody() {
  if (!window.MALPOP_VOCAB) return;
  if (vocMode === 'flash') renderVocabFlash();
  else renderVocabCards();
}

function renderVocab() {
  const L = vocLang();
  const items = vocList(L.id);

  /* 언어 칩 — 10개 전부, flex-wrap 으로 줄바꿈(PT 잘림 0) */
  const langTabs = document.getElementById('vocabLangTabs');
  if (langTabs) {
    langTabs.innerHTML = '';
    VOCAB_LANGS.forEach((lg, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ctab' + (i === vocLangIdx ? ' on' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === vocLangIdx ? 'true' : 'false');
      b.dataset.lang = lg.id;
      b.innerHTML = vocEsc(lg.flag + ' ' + lg.name) + ' <span class="ctab-n">' + (vocList(lg.id).length || 100) + '</span>';
      b.addEventListener('click', () => {
        if (vocLangIdx === i) return;
        vocLangIdx = i; vocCat = '전체'; vocFlashPos = 0;
        renderVocab();
      });
      langTabs.appendChild(b);
    });
  }

  /* 주제 칩: 전체 100 + 10개 주제(각 10) */
  const counts = {};
  items.forEach((it) => { counts[it.cat] = (counts[it.cat] || 0) + 1; });
  const catTabs = document.getElementById('vocabCatTabs');
  if (catTabs) {
    catTabs.innerHTML = '';
    const entries = [['전체', items.length]].concat(VOCAB_CATS.filter(c => counts[c.name]).map(c => [c.name, counts[c.name]]));
    entries.forEach(([name, n]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mtab' + (vocCat === name ? ' on' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', vocCat === name ? 'true' : 'false');
      b.dataset.cat = name;
      b.innerHTML = (name === '전체' ? '전체' : (VOCAB_CAT_EMOJI[name] || '') + ' ' + vocEsc(name)) + ' <span class="mt-n">' + vocCount(n) + '</span>';
      b.addEventListener('click', () => { vocCat = name; vocFlashPos = 0; renderVocab(); });
      catTabs.appendChild(b);
    });
  }

  renderVocabBody();
}

/* ── 화면 열기/닫기 ── */
function openVocab() {
  stopTimer(); stopSpeech(); stopListening();
  if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  vocCardSeq++;
  vocPlaying = null;
  ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewSaved', 'viewQuiz'].forEach((id) => {
    const n = document.getElementById(id); if (n) n.hidden = true;
  });
  vocView.hidden = false;
  try { window.scrollTo(0, 0); } catch (e) {}

  if (window.MALPOP_VOCAB) { refreshVocabLabels(); renderVocab(); return; }
  showVocabLoading();
  loadVocabData().then(() => {
    refreshVocabLabels();
    if (!vocView.hidden) renderVocab();
  }).catch(() => { if (!vocView.hidden) showVocabError(); });
}
function hideVocab() {
  if (!vocView) return;
  vocView.hidden = true;
  vocCardSeq++;
  vocPlaying = null;
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
}

/* ── 이벤트 ── */
const vocBackBtn = document.getElementById('vocabBackBtn');
if (vocBackBtn) vocBackBtn.addEventListener('click', () => { hideVocab(); showHome(); });

document.querySelectorAll('#vocabModeTabs .mode-tab').forEach((b) => {
  b.addEventListener('click', () => setVocabMode(b.dataset.vmode));
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (vocView && !vocView.hidden) {
    const pw = document.getElementById('paywall');
    if (pw && !pw.hidden) return;
    hideVocab(); showHome();
  }
});

/* 다른 화면이 열릴 때(저장·스몰톡·패턴) 단어장이 겹쳐 보이지 않도록 */
['packBackBtn', 'patBackBtn', 'savedBackBtn', 'quizBackBtn'].forEach((id) => {
  const b = document.getElementById(id);
  if (b) b.addEventListener('click', () => { if (vocView && !vocView.hidden) hideVocab(); });
});

/* ── 초기화 ── */
refreshVocabLabels();

window.__malpopVocab = {
  VOCAB_LANGS, VOCAB_CATS, VOCAB_FREE_N, VOCAB_FREE_FIRST_OF_CAT, VOCAB_ILLUS_N, VOCAB_PAGE, VOCAB_CAT_SLUG,
  vocList, vocTotals, refreshVocabLabels, loadVocabData,
  openVocab, hideVocab, renderVocab, renderVocabBody, setVocabMode,
  appendVocabCards, buildVocabCard,
  vocCatPos, vocIllusFor, vocVisibleIndices, vocFreeCount,
  isFree: (i, langId) => vocIsFree(i, langId ? vocList(langId) : null),
  illusFor: (i, langId) => vocIllusFor(vocList(langId || vocLang().id), i),
  catPos: (i, langId) => vocCatPos(vocList(langId || vocLang().id), i),
  getState: () => ({ vocLangIdx, vocCat, vocMode, vocFlashPos, vocFlashFlipped, filtered: vocFiltered.slice(), rendered: vocRendered })
};
