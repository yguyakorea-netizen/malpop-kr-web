/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🎯 핵심 패턴 3,000개 · 🔁 3회 반복 학습 · 🔤 쉬운 한글 발음 토글 · v1.8
   · 데이터: patterns-{en,zh,ja,es,vi,th,fr,de,id,pt}.js (window.MALPOP_PATTERNS)
   · 10개 언어 각 300개(10개 주제 × 30개) = 3,000개 · 예문 6,000개 · 0 중복
   · 언어별 앞 3개 맛보기 체험 / 나머지 Pro 잠금 → 탭하면 기존 페이월
   · 3회 반복: ① 1.0x 듣기 → ② 0.75x 느리게 → ③ 따라 말하기 (SpeechRecognition, 미지원·실패 시 “말했어요! 다음”)
   · 발음 표기 토글: phonetic_ko(쉬운 한글 발음)를 카드·모달에서 즉시 ON/OFF
   · 듣기 = MalPopTTS 브리지 (Android 네이티브 TTS 1.0x/0.75x · 웹 speechSynthesis 폴백)
   · v1.1: 카드 30장씩 '더 보기' 분할 렌더, ☆ 저장(찜) 버튼, 가짜 무음 대기 제거
   · v1.2: 신규 4개 언어(es·vi·th·fr) 패턴 30개씩 추가, 7개 언어 탭
   · v1.4: de(독일어)·id(인도네시아어)·pt(포르투갈어 PT-BR) 패턴 30개씩 추가 → 10개 언어 510개
   · v1.6: 확장 7개 언어(es·vi·th·fr·de·id·pt) 핵심 패턴 30 → 100개씩 확장 → 10개 언어 각 100개 = 1,000개 (예문 2,000개)
   · v1.8: 10개 언어 각 100 → 300개 확장 → 총 3,000개(예문 6,000개) · 카드 20장씩 더 보기 · PC(≥900px) 칩 5×2 / 6+5 그리드
   · 로드 순서: data-*.js → patterns-*.js → saved.js → smalltalk.js → 이 파일
   ═════════════════════════════════════════════════════════════ */
'use strict';

const PATTERN_LANGS = [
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
const PATTERN_CATS = [
  { name: '일상·부탁', emoji: '👋' },
  { name: '카페·식당', emoji: '☕' },
  { name: '쇼핑', emoji: '🛍️' },
  { name: '여행', emoji: '✈️' },
  { name: '질문', emoji: '❓' },
  { name: '의견·감정', emoji: '💬' },
  { name: '비즈니스', emoji: '💼' },
  { name: '스몰톡', emoji: '😄' },
  { name: '설렘', emoji: '💗' },
  { name: '사과·화해', emoji: '🤗' }
];
const PAT_CAT_EMOJI = {};
PATTERN_CATS.forEach(c => { PAT_CAT_EMOJI[c.name] = c.emoji; });
const PAT_FREE_N = 3;
const PAT_STEPS = ['1.0x 듣기', '0.75x 느리게', '따라 말하기!'];
const PAT_PHON_KEY = 'malpop_phon_v1';
const PAT_PAGE = 20;

let patLangIdx = 0;
let patCat = '전체';
let patPhonOn = true;
try { patPhonOn = localStorage.getItem(PAT_PHON_KEY) !== '0'; } catch (e) { patPhonOn = true; }

let patFiltered = [];
let patRendered = 0;
let patCurLang = null;

const patView = document.getElementById('viewPatterns');
const repModal = document.getElementById('repeatModal');

/* ── 데이터 접근 ── */
function patList(langId) {
  return ((window.MALPOP_PATTERNS || {})[langId]) || [];
}
function patLang() { return PATTERN_LANGS[patLangIdx]; }
function patItem(idx) { return patList(patLang().id)[idx]; }
function patIsFree(i) { return i < PAT_FREE_N; }

function patTotals() {
  let items = 0, free = 0;
  const per = [];
  PATTERN_LANGS.forEach(L => {
    const arr = patList(L.id);
    const f = Math.min(PAT_FREE_N, arr.length);
    items += arr.length; free += f;
    per.push({ id: L.id, n: arr.length, free: f });
  });
  return { langs: PATTERN_LANGS.length, items, free, per };
}

function refreshPatternLabels() {
  const t = patTotals();
  const set = (id, text) => { const n = document.getElementById(id); if (n) n.textContent = text; };
  set('patternCount', fmtCount(t.items) + '개 패턴');
  set('patSubtitle', 'MalPop · 핵심 패턴 ' + fmtCount(t.items) + '개, 3회 반복');
  set('patFreeChip', '맛보기 ' + t.free + '개');
}

/* ── 발음 표기(phonetic_ko) 토글 ── */
function applyPatPhon() {
  document.body.classList.toggle('phon-off', !patPhonOn);
  const b = document.getElementById('patPhonToggle');
  if (b) {
    b.classList.toggle('on', patPhonOn);
    b.setAttribute('aria-pressed', patPhonOn ? 'true' : 'false');
  }
  try { localStorage.setItem(PAT_PHON_KEY, patPhonOn ? '1' : '0'); } catch (e) {}
}

/* ── 패턴 카드 HTML 조각 ── */
function patExInner(ex, L, k, playable) {
  let h = '<span class="pat-ex-n">예문 ' + (k + 1) + '</span>';
  h += '<p class="pat-ex-text" lang="' + L.tts + '">' + escHtml(ex.text) + '</p>';
  if (L.id === 'zh' && ex.pinyin) h += '<p class="pat-ex-pin" translate="no">' + escHtml(ex.pinyin) + '</p>';
  if (L.id === 'ja' && ex.reading) h += '<p class="pat-ex-read" translate="no">' + escHtml(ex.reading) + '</p>';
  if (ex.phonetic_ko) {
    const say = playable
      ? '<button type="button" class="pat-ex-say" data-ex-idx="' + k + '" aria-label="예문 ' + (k + 1) + ' 듣기" aria-pressed="false" title="예문 ' + (k + 1) + ' 듣기">🔊</button> '
      : '🔊 ';
    h += '<p class="pat-ex-phon pat-phon" translate="no">' + say + escHtml(L.id === 'vi' ? window.malpopViTone(ex.text, ex.phonetic_ko) : ex.phonetic_ko) + '</p>';
  }
  if (ex.ko) h += '<p class="pat-ex-ko" translate="no">' + escHtml(ex.ko) + '</p>';
  return h;
}

/* ── 카드 1장 ── */
function buildPatternCard(L, it, i) {
  const locked = !patIsFree(i) && window.APP_IS_PRO !== true;
  const card = document.createElement('article');
  card.className = 'line-card pat-card' + (locked ? ' locked' : '');
  card.dataset.i = String(i);
  card.dataset.cat = it.category;

  const head = document.createElement('div');
  head.className = 'lc-top';
  head.innerHTML = '<span class="lc-num">' + String(i + 1).padStart(2, '0') + '</span>' +
    '<span class="lc-tag">' + L.flag + ' ' + escHtml(L.name) + '</span>' +
    '<span class="lc-mood m1">' + (PAT_CAT_EMOJI[it.category] || '') + ' ' + escHtml(it.category) + '</span>' +
    (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">맛보기 체험</span>');
  if (!locked && typeof makeSaveButton === 'function') {
    head.appendChild(makeSaveButton({
      key: 'pat:' + L.id + ':' + i,
      type: 'pattern', lang: L.id, flag: L.flag, langName: L.name, i: i,
      text: it.pattern, sub: it.phonetic_ko ? '🔊 ' + (L.id === 'vi' ? window.malpopViTone(it.pattern, it.phonetic_ko) : it.phonetic_ko) : '', ko: it.meaning, tts: L.tts
    }));
  }
  card.appendChild(head);

  const main = document.createElement('p');
  main.className = 'pat-main';
  main.setAttribute('lang', L.tts);
  main.textContent = it.pattern;
  card.appendChild(main);

  /* 🔊 패턴 제목 듣기 (v1.9): 빈칸(___)을 읽지 않고 첫 번째 원어민 예문(examples[0])을 바로 재생 */
  const sayRow = document.createElement('div');
  sayRow.className = 'pat-say-row';
  if (!locked) {
    const sayBtn = document.createElement('button');
    sayBtn.type = 'button';
    sayBtn.className = 'pat-say';
    sayBtn.setAttribute('aria-label', '패턴 첫 번째 예문으로 듣기');
    sayBtn.setAttribute('aria-pressed', 'false');
    sayBtn.title = '첫 번째 예문 듣기';
    sayBtn.textContent = '🔊';
    sayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      patSpeakFirst(it, L, sayBtn);
    });
    sayRow.appendChild(sayBtn);
  }
  if (it.phonetic_ko) {
    const ph = document.createElement('p');
    ph.className = 'pat-phon'; ph.setAttribute('translate', 'no');
    ph.textContent = (locked ? '🔊 ' : '') + (L.id === 'vi' ? window.malpopViTone(it.pattern, it.phonetic_ko) : it.phonetic_ko);
    sayRow.appendChild(ph);
  }
  if (sayRow.childNodes.length) card.appendChild(sayRow);
  const ko = document.createElement('p');
  ko.className = 'pat-ko'; ko.setAttribute('translate', 'no');
  ko.textContent = '“' + it.meaning + '”';
  card.appendChild(ko);

  const exs = document.createElement('div');
  exs.className = 'pat-exs';
  exs.innerHTML = (it.examples || []).map((ex, k) =>
    '<div class="pat-ex">' + patExInner(ex, L, k, !locked) + '</div>'
  ).join('');
  if (!locked) {
    exs.querySelectorAll('.pat-ex-say').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        patSpeakExample(it, L, parseInt(b.dataset.exIdx, 10) || 0, b);
      });
    });
  }
  card.appendChild(exs);

  if (locked) {
    const veil = document.createElement('div');
    veil.className = 'lock-veil';
    veil.innerHTML = '<p>🔒 이 패턴은 Pro에서 열려요</p><button type="button" class="unlock-btn">Pro 보기</button>';
    card.appendChild(veil);
    card.addEventListener('click', () => openPaywall('pattern'));
  } else {
    const acts = document.createElement('div');
    acts.className = 'lc-actions pat-actions';
    const bListen = document.createElement('button');
    bListen.type = 'button';
    bListen.className = 'act listen pat-listen';
    bListen.textContent = '🔊 듣기';
    bListen.addEventListener('click', (e) => {
      e.stopPropagation();
      patSpeakCard(it, L, bListen);
    });
    const bRep = document.createElement('button');
    bRep.type = 'button';
    bRep.className = 'act repeat pat-open';
    bRep.textContent = '🔁 3회 반복 학습';
    bRep.addEventListener('click', (e) => { e.stopPropagation(); openRepeat(patLangIdx, i); });
    acts.appendChild(bListen);
    acts.appendChild(bRep);
    card.appendChild(acts);
  }
  return card;
}

/* 다음 20장을 붙이고, 남았으면 '더 보기' 버튼을 유지한다 (CTA 앞에) */
function appendPatCards() {
  const sc = document.getElementById('patScroll');
  const L = patCurLang;
  if (!sc || !L) return;
  const cta = sc.querySelector('.pack-cta');
  const oldMore = sc.querySelector('.more-btn');
  if (oldMore) oldMore.remove();
  const items = patList(L.id);
  const end = Math.min(patFiltered.length, patRendered + PAT_PAGE);
  const frag = document.createDocumentFragment();
  for (let k = patRendered; k < end; k++) {
    const i = patFiltered[k];
    frag.appendChild(buildPatternCard(L, items[i], i));
  }
  sc.insertBefore(frag, cta);
  patRendered = end;
  if (patRendered < patFiltered.length) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'more-btn';
    more.textContent = '더 보기 · ' + fmtCount(patFiltered.length - patRendered) + '개 남음';
    more.addEventListener('click', appendPatCards);
    sc.insertBefore(more, cta);
  }
}

/* ── 패턴 3,000 뷰 렌더 ── */
function renderPatterns() {
  const L = patLang();
  const items = patList(L.id);

  /* 언어 탭: 🇺🇸 영어 300 / 🇨🇳 중국어 300 / 🇯🇵 일본어 300 … 10개 언어 */
  const langTabs = document.getElementById('patLangTabs');
  langTabs.innerHTML = '';
  PATTERN_LANGS.forEach((lg, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ctab' + (i === patLangIdx ? ' on' : '');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === patLangIdx ? 'true' : 'false');
    b.dataset.lang = lg.id;
    b.innerHTML = escHtml(lg.flag + ' ' + lg.name) + ' <span class="ctab-n">' + patList(lg.id).length + '</span>';
    b.addEventListener('click', () => {
      if (patLangIdx === i) return;
      patLangIdx = i; patCat = '전체';
      renderPatterns();
    });
    langTabs.appendChild(b);
  });
  const onLang = langTabs.querySelector('.on');
  if (onLang && onLang.scrollIntoView) { try { onLang.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }

  /* 카테고리 필터 칩: 전체 300 + 10개 카테고리 (각 30) */
  const counts = {};
  items.forEach(it => { counts[it.category] = (counts[it.category] || 0) + 1; });
  const catTabs = document.getElementById('patCatTabs');
  catTabs.innerHTML = '';
  const entries = [['전체', items.length]].concat(
    PATTERN_CATS.filter(c => counts[c.name]).map(c => [c.name, counts[c.name]])
  );
  entries.forEach(([name, n]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mtab' + (patCat === name ? ' on' : '');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', patCat === name ? 'true' : 'false');
    b.dataset.cat = name;
    b.innerHTML = (name === '전체' ? '전체' : (PAT_CAT_EMOJI[name] || '') + ' ' + escHtml(name)) + ' <span class="mt-n">' + fmtCount(n) + '</span>';
    b.addEventListener('click', () => { patCat = name; renderPatterns(); });
    catTabs.appendChild(b);
  });
  const onCat = catTabs.querySelector('.on');
  if (onCat && onCat.scrollIntoView) { try { onCat.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }

  /* 스크롤 영역 */
  const sc = document.getElementById('patScroll');
  sc.innerHTML = '';
  sc.scrollTop = 0;

  patCurLang = L;
  patFiltered = [];
  items.forEach((it, i) => { if (patCat === '전체' || it.category === patCat) patFiltered.push(i); });
  patRendered = 0;

  const freeCount = items.filter((_, i) => patIsFree(i)).length;

  const intro = document.createElement('div');
  intro.className = 'pack-intro pat-intro';
  intro.innerHTML =
    '<div class="pack-intro-top">' +
      '<span class="pat-intro-ico">🎯</span>' +
      '<div class="pack-intro-txt">' +
        '<b>핵심 말하기 패턴 ' + items.length + '개 · ' + L.flag + ' ' + escHtml(L.name) + '</b>' +
        '<span class="tutor-tag">하나만 외우면 열 문장이 술술 — 10개 언어 각 300개씩 · 총 3,000개</span>' +
      '</div>' +
      '<span class="pack-intro-cnt">' + (patCat === '전체'
        ? items.length + '개 중 ' + freeCount + '개 맛보기'
        : (PAT_CAT_EMOJI[patCat] || '') + ' ' + escHtml(patCat) + ' ' + patFiltered.length + '개') + '</span>' +
    '</div>' +
    '<p class="pack-intro-desc">🔊 1.0x 듣기 → 🐢 0.75x 느리게 → 🎤 따라 말하기. 3번 반복하면 입에 붙어요!</p>';
  sc.appendChild(intro);

  const t = patTotals();
  const stTotal = ((window.__malpop && window.__malpop.SMALLTALK) || []).reduce((n, c) => n + (c.lines ? c.lines.length : 0), 0);
  const cta = document.createElement('div');
  cta.className = 'pack-cta';
  cta.innerHTML =
    '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
    '<h3>핵심 패턴 ' + fmtCount(t.items) + '개, 전부 열어볼까요?</h3>' +
    '<p>' + t.langs + '개 언어 × 10개 주제 · 언어별 3개씩 맛보기 체험 ' + t.free + '개<br>Pro는 핵심 패턴 ' + fmtCount(t.items) + '개와 3회 반복 학습 무제한, 스몰톡 ' + (stTotal ? fmtCount(stTotal) + '문장' : '10,000문장') + '까지</p>' +
    '<button type="button" id="patCtaBtn">Pro 월 ₩9,900으로 열기</button>';
  sc.appendChild(cta);
  cta.querySelector('#patCtaBtn').addEventListener('click', () => openPaywall('pattern'));

  appendPatCards();
}

/* 카드의 🔊 듣기 — 예문 두 개를 1.0x로 읽어 준다 */
let patCardSeq = 0;
let patPlaying = null; // { btn, seq }
/* 🔉 제목·예문 단일 듣기 (v1.9): 클릭한 문장 하나만 즉시 재생 */
let patSaySeq = 0;
let patSayBtn = null;
function resetPatSayBtn(btn) {
  if (!btn) return;
  btn.classList.remove('playing');
  btn.setAttribute('aria-pressed', 'false');
  const host = btn.closest('.pat-card, .rep-card');
  if (host) host.querySelectorAll('.pat-ex.is-sounding').forEach((el) => el.classList.remove('is-sounding'));
}
function stopPatSay() {
  patSaySeq++;
  if (patSayBtn) { resetPatSayBtn(patSayBtn); patSayBtn = null; }
}
function patPlayOne(text, L, btn) {
  patCardSeq++;
  if (patPlaying) { resetPatListenBtn(patPlaying.btn); patPlaying = null; }
  stopPatSay();
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  const seq = ++patSaySeq;
  patSayBtn = btn;
  btn.classList.add('playing');
  btn.setAttribute('aria-pressed', 'true');
  if (btn.dataset.exIdx != null) {
    const exEl = btn.closest('.pat-ex');
    if (exEl) exEl.classList.add('is-sounding');
  } else {
    const card = btn.closest('.pat-card');
    const firstEx = card ? card.querySelector('.pat-ex') : null;
    if (firstEx) firstEx.classList.add('is-sounding');
  }
  speakPack(text, L.tts, (res) => {
    if (seq !== patSaySeq) return;
    stopPatSay();
  }, 1.0);
}
/* 패턴 제목의 🔊 — 빈칸(___) 대신 첫 번째 원어민 예문을 즉시 재생 */
function patSpeakFirst(it, L, btn) {
  const ex0 = (it.examples || [])[0];
  if (!ex0) return;
  patPlayOne(ex0.text, L, btn);
}
/* 예문의 🔊 — 그 예문 하나만 즉시 재생 */
function patSpeakExample(it, L, k, btn) {
  const ex = (it.examples || [])[k];
  if (!ex) return;
  patPlayOne(ex.text, L, btn);
}
function resetPatListenBtn(btn) {
  if (!btn) return;
  btn.classList.remove('playing');
  btn.textContent = '🔊 듣기';
}
function patSpeakCard(it, L, btn) {
  stopPatSay();
  const seq = ++patCardSeq;
  if (patPlaying && patPlaying.btn !== btn) resetPatListenBtn(patPlaying.btn);
  patPlaying = { btn: btn, seq: seq };
  btn.classList.add('playing'); btn.textContent = '🔊 재생 중…';
  const q = (it.examples || []).map(ex => ex.text);
  const finish = () => {
    if (patPlaying && patPlaying.seq === seq) { patPlaying = null; resetPatListenBtn(btn); }
  };
  const next = (k, res) => {
    if (seq !== patCardSeq) {
      if (!patPlaying || patPlaying.btn !== btn) resetPatListenBtn(btn);
      return;
    }
    if (res && (!res.ok || res.interrupted)) { finish(); return; }
    if (k >= q.length) { finish(); return; }
    speakPack(q[k], L.tts, (r) => next(k + 1, r), 1.0);
  };
  next(0);
}

/* ── 화면 열기/닫기 ── */
function openPatterns() {
  stopTimer(); stopSpeech(); stopListening(); stopPackRec();
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  patCardSeq++;
  stopPatSay();
  el.viewHome.hidden = true; el.viewChat.hidden = true;
  const vpk = document.getElementById('viewPack'); if (vpk) vpk.hidden = true;
  const vs = document.getElementById('viewSaved'); if (vs) vs.hidden = true;
  patView.hidden = false;
  patLangIdx = 0; patCat = '전체';
  renderPatterns();
  try { window.scrollTo(0, 0); } catch (e) {}
}
function hidePatterns() {
  patView.hidden = true;
  patCardSeq++;
  stopPatSay();
  patPlaying = null;
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
}

/* ═════════════════════════════════════════════════════════════
   🔁 3회 반복 학습 모달
   ═════════════════════════════════════════════════════════════ */
let repCtx = null;       // { langIdx, i, step(1..3), done }
let repPlaySeq = 0;
let repRec = null, repRecGuard = null;
let repConfettiTimer = null;

function repLang() { return PATTERN_LANGS[repCtx.langIdx]; }
function repItem() { return patList(repLang().id)[repCtx.i]; }

function repExHtml(ex, L, k) {
  return '<div class="rep-ex">' + patExInner(ex, L, k) + '</div>';
}

function openRepeat(langIdx, i) {
  stopPackRec();
  patCardSeq++;
  stopPatSay();
  patPlaying = null;
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  repCtx = { langIdx: langIdx, i: i, step: 1, done: false };
  const L = repLang();
  const it = repItem();
  if (!it) return;

  const meta = document.getElementById('repMeta');
  meta.innerHTML = '<span class="lc-num">' + String(i + 1).padStart(2, '0') + ' / ' + patList(L.id).length + '</span>' +
    '<span class="lc-tag">' + L.flag + ' ' + escHtml(L.name) + '</span>' +
    '<span class="lc-mood m1">' + (PAT_CAT_EMOJI[it.category] || '') + ' ' + escHtml(it.category) + '</span>' +
    '<span class="lc-free">맛보기 체험</span>';

  const patEl = document.getElementById('repPattern');
  patEl.textContent = it.pattern;
  patEl.setAttribute('lang', L.tts);
  const phonEl = document.getElementById('repPhon');
  phonEl.textContent = '🔊 ' + (it.phonetic_ko ? (L.id === 'vi' ? window.malpopViTone(it.pattern, it.phonetic_ko) : it.phonetic_ko) : '');
  phonEl.hidden = !it.phonetic_ko;
  document.getElementById('repKo').textContent = '“' + it.meaning + '”';

  document.getElementById('repExs').innerHTML = (it.examples || []).map((ex, k) => repExHtml(ex, L, k)).join('');

  document.getElementById('repDone').hidden = true;
  document.getElementById('repSay').hidden = true;
  clearRepConfetti();
  repModal.hidden = false;
  applyPatPhon();
  renderRepeatStep(true);
}

function clearRepConfetti() {
  clearTimeout(repConfettiTimer);
  const c = document.getElementById('repConfetti');
  if (c) c.innerHTML = '';
}

function stopRepeatRec() {
  clearTimeout(repRecGuard); repRecGuard = null;
  if (repRec) { try { repRec.abort(); } catch (e) {} repRec = null; }
  const btn = document.getElementById('repMainBtn');
  if (btn && repCtx && repCtx.step === 3 && !repCtx.done) {
    btn.classList.remove('on');
    btn.textContent = '🎤 따라 말하기';
  }
}

function renderRepeatStep(autoPlay) {
  if (!repCtx) return;
  const st = repCtx.step;
  const L = repLang();
  const it = repItem();

  document.querySelectorAll('#repSteps .rep-step').forEach((el, idx) => {
    el.classList.toggle('on', idx === st - 1 && !repCtx.done);
    el.classList.toggle('done', repCtx.done || idx < st - 1);
  });
  const stepLabel = document.getElementById('repStepLabel');
  const mainBtn = document.getElementById('repMainBtn');
  const nextBtn = document.getElementById('repNextBtn');
  const say = document.getElementById('repSay');

  mainBtn.classList.remove('playing', 'on');

  if (repCtx.done) {
    stepLabel.textContent = '3 / 3 (' + PAT_STEPS[2] + ' 완주!)';
    mainBtn.textContent = '🔁 다시 하기';
    nextBtn.textContent = '닫기';
    say.hidden = true;
    return;
  }

  stepLabel.textContent = st + ' / 3 (' + PAT_STEPS[st - 1] + ')';
  const ex1 = (it.examples && it.examples[0]) ? it.examples[0].text : it.pattern;

  if (st === 1) {
    mainBtn.textContent = '🔊 1.0x로 듣기';
    nextBtn.textContent = '다음 단계 → 0.75x 느리게';
    say.className = 'rep-say';
    say.hidden = false;
    say.textContent = '1회차 · 보통 속도(1.0x)로 예문 두 개를 들으며 리듬을 익혀요.';
  } else if (st === 2) {
    mainBtn.textContent = '🐢 0.75x로 듣기';
    nextBtn.textContent = '다음 단계 → 따라 말하기!';
    say.className = 'rep-say';
    say.hidden = false;
    say.textContent = '2회차 · 0.75x 느린 속도로 한 소리씩 따라가요.';
  } else {
    mainBtn.textContent = '🎤 따라 말하기';
    nextBtn.textContent = '말했어요! 다음';
    say.className = 'rep-say rec';
    say.hidden = false;
    say.innerHTML = '3회차 · <b>“' + escHtml(ex1) + '”</b> 라고 따라 말해보세요' +
      (SR ? '' : ' <br>이 기기에서는 음성 인식이 안 돼요 — 직접 말하고 <b>“말했어요! 다음”</b>을 눌러요.');
  }

  if (autoPlay && st < 3) playRepeatAudio(st === 2 ? 0.75 : 1.0);
}

/* 1회차 1.0x / 2회차 0.75x — 예문 두 개를 차례로 읽어 준다 */
function playRepeatAudio(rate) {
  if (!repCtx || repCtx.done) return;
  const L = repLang();
  const it = repItem();
  const btn = document.getElementById('repMainBtn');
  const seq = ++repPlaySeq;
  btn.classList.add('playing');
  btn.textContent = rate < 1 ? '🐢 0.75x로 듣는 중…' : '🔊 1.0x로 듣는 중…';
  const abort = () => {
    btn.classList.remove('playing');
    btn.textContent = rate < 1 ? '🐢 다시 듣기 (0.75x)' : '🔊 다시 듣기 (1.0x)';
  };
  const q = (it.examples || []).map(ex => ex.text);
  const next = (k) => {
    if (seq !== repPlaySeq || !repCtx || repCtx.done) return;
    if (k >= q.length) { abort(); return; }
    speakPack(q[k], L.tts, (res) => {
      if (seq !== repPlaySeq || !repCtx || repCtx.done) return;
      if (res && (!res.ok || res.interrupted)) { abort(); return; }
      next(k + 1);
    }, rate);
  };
  next(0);
}

/* 3회차 — SpeechRecognition으로 따라 말하기 채점 */
function startRepeatListen() {
  if (!repCtx || repCtx.step !== 3 || repCtx.done) return;
  const L = repLang();
  const it = repItem();
  const say = document.getElementById('repSay');
  const btn = document.getElementById('repMainBtn');
  repPlaySeq++;
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  if (repRec) { try { repRec.abort(); } catch (e) {} repRec = null; }

  if (!SR) {
    say.className = 'rep-say rec';
    say.innerHTML = '🎤 이 기기에서는 음성 인식이 안 돼요 — 직접 말하고 <b>“말했어요! 다음”</b>을 눌러요.';
    toast('음성 인식이 안 돼요 — “말했어요! 다음”을 누르면 돼요');
    return;
  }
  repRec = new SR();
  repRec.lang = L.tts;
  repRec.interimResults = false;
  repRec.maxAlternatives = 1;
  btn.classList.add('on');
  btn.textContent = '● 듣는 중…';
  say.className = 'rep-say rec';
  say.innerHTML = '● 듣고 있어요… <b>“' + escHtml(it.examples[0].text) + '”</b> 라고 말해보세요';
  clearTimeout(repRecGuard);
  repRecGuard = setTimeout(() => {
    if (repRec) { stopRepeatRec(); toast('잘 안 들렸어요. 다시 말하거나 “말했어요! 다음”을 눌러요.'); }
  }, 9000);
  repRec.onresult = (ev) => {
    const said = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
    const skipNext = repCtx && repCtx.done;
    stopRepeatRec();
    if (!said || skipNext) return;
    let score = 0;
    (it.examples || []).forEach(ex => { score = Math.max(score, similarity(said, ex.text)); });
    const q = ' · “' + escHtml(said) + '”';
    say.className = 'rep-say rec' + (score < 55 ? ' bad' : '');
    if (score >= 80) say.innerHTML = '🎉 <b>' + score + '% 일치!</b> 원어민처럼 자연스러워요' + q;
    else if (score >= 55) say.innerHTML = '👍 <b>' + score + '% 일치</b> — 거의 다 왔어요!' + q;
    else say.innerHTML = '🔁 <b>' + score + '% 일치</b> — 다시 듣고 천천히 따라 해봐요' + q;
    if (score >= 55) {
      setTimeout(() => { if (repCtx && repCtx.step === 3 && !repCtx.done) completeRepeat(); }, 650);
    }
  };
  repRec.onerror = (ev) => {
    stopRepeatRec();
    if (ev && ev.error === 'not-allowed') toast('마이크 권한이 필요해요. “말했어요! 다음”을 눌러도 돼요.');
    else if (ev && ev.error !== 'aborted') toast('잘 안 들렸어요. 다시 말하거나 “말했어요! 다음”을 눌러요.');
  };
  repRec.onend = () => { if (repRec) stopRepeatRec(); };
  try { repRec.start(); } catch (e) { stopRepeatRec(); }
}

function fireConfetti() {
  const box = document.getElementById('repConfetti');
  if (!box) return;
  box.innerHTML = '';
  const colors = ['#FF6B57', '#FFB199', '#19A974', '#1F5FA8', '#F2B33D', '#E8503C'];
  const n = 28;
  for (let k = 0; k < n; k++) {
    const i = document.createElement('i');
    i.style.left = (4 + Math.random() * 92).toFixed(1) + '%';
    i.style.background = colors[k % colors.length];
    i.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
    i.style.width = (6 + Math.round(Math.random() * 5)) + 'px';
    i.style.height = (9 + Math.round(Math.random() * 7)) + 'px';
    if (k % 3 === 0) i.style.borderRadius = '50%';
    box.appendChild(i);
  }
  clearTimeout(repConfettiTimer);
  repConfettiTimer = setTimeout(() => { box.innerHTML = ''; }, 2200);
}

function completeRepeat() {
  if (!repCtx || repCtx.done) return;
  repCtx.done = true;
  repPlaySeq++;
  stopRepeatRec();
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  document.querySelectorAll('#repSteps .rep-step').forEach((el) => {
    el.classList.remove('on');
    el.classList.add('done');
  });
  document.getElementById('repDone').hidden = false;
  renderRepeatStep(false);
  toast('🎉 패턴 3회 완주!');
  fireConfetti();
}

function closeRepeat() {
  repPlaySeq++;
  stopRepeatRec();
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  const btn = document.getElementById('repMainBtn');
  if (btn) { btn.classList.remove('playing', 'on'); }
  clearRepConfetti();
  repModal.hidden = true;
  repCtx = null;
}

/* ── 이벤트 ── */
document.getElementById('patBackBtn').addEventListener('click', () => { hidePatterns(); showHome(); });
document.getElementById('patPhonToggle').addEventListener('click', () => {
  patPhonOn = !patPhonOn;
  applyPatPhon();
  toast(patPhonOn ? '🔤 쉬운 발음 표기 ON' : '🔤 쉬운 발음 표기 OFF');
});

document.querySelectorAll('#packModeTabs .mode-tab, #patModeTabs .mode-tab').forEach((b) => {
  b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    if (mode === 'patterns') {
      if (patView.hidden) openPatterns();
    } else if (!patView.hidden) {
      hidePatterns();
      openPack();
    }
  });
});

document.getElementById('repClose').addEventListener('click', closeRepeat);
repModal.addEventListener('click', (e) => { if (e.target === repModal) closeRepeat(); });
document.getElementById('repMainBtn').addEventListener('click', () => {
  if (!repCtx) return;
  if (repCtx.done) { repCtx.done = false; repCtx.step = 1; document.getElementById('repDone').hidden = true; renderRepeatStep(true); return; }
  if (repCtx.step === 1) playRepeatAudio(1.0);
  else if (repCtx.step === 2) playRepeatAudio(0.75);
  else startRepeatListen();
});
document.getElementById('repNextBtn').addEventListener('click', () => {
  if (!repCtx) return;
  if (repCtx.done) { closeRepeat(); return; }
  if (repCtx.step < 3) { repCtx.step++; repPlaySeq++; renderRepeatStep(true); return; }
  completeRepeat();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && repModal && !repModal.hidden) closeRepeat();
});

/* ── 초기화 ── */
applyPatPhon();
refreshPatternLabels();

window.__malpopPatterns = {
  PATTERN_LANGS, PATTERN_CATS, PAT_FREE_N,
  patList, patTotals, refreshPatternLabels,
  openPatterns, hidePatterns, renderPatterns, appendPatCards,
  openRepeat, closeRepeat, completeRepeat,
  applyPatPhon,
  isPhonOn: () => patPhonOn,
  getState: () => ({ patLangIdx, patCat, patPhonOn, rep: repCtx })
};
