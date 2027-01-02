/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🔥 해외 스몰톡·상황멘트 팩 (14,000개) · v3.2
   10개 언어 × 13개 상황 = 13,000문장 (10개 언어 각 1,300 = 13상황 × 100 · 설렘 멘트 100 포함)
   · 데이터: data-{en,zh,ja,es,vi,th,fr,de,id,pt}.js (window.MALPOP_DATA) — 이 파일보다 먼저 로드
   · 확장 7개 언어(es·vi·th·fr·de·id·pt)는 상황: 인사 / 카페 / 음식 / 쇼핑 / 길 찾기 / 여행 / 감정 표현 / 설렘 멘트(100) / 고백·사과 / 긴급 상황
   · 기존 3개 언어(en·zh·ja)는 그대로: 일상·인사 / 카페·식당 / 쇼핑 / 여행·공항 / 병원·긴급 / 비즈니스 / 스몰톡 / 웃긴 드립 / 설렘 멘트 / 다정·화해
   · 언어별 튜터 전환 칩: 🇺🇸 에밀리·샘 / 🇨🇳 린·하오 / 🇯🇵 유키·렌 / 🇪🇸 루시아 / 🇻🇳 린 / 🇹🇭 나 / 🇫🇷 카미유 / 🇩🇪 막스 / 🇮🇩 디나 / 🇵🇹 소피아
   · 언어별 앞 3개 맛보기 체험, 나머지는 Pro
   · 듣기 = MalPopTTS 브리지 (Android: 네이티브 TTS · 웹: speechSynthesis) · 0.75x 느리게 듣기 토글
   · 따라 말하기 = SpeechRecognition(웹 미리보기) — 미지원 기기에서는 🔊 듣기로 안내
   · v1.1: 카드 30장씩 '더 보기' 분할 렌더, ☆ 저장(찜) 버튼, 가짜 무음 대기 제거
   · v1.2: 신규 4개 언어(es·vi·th·fr) 100문장씩 · phonetic_ko(쉬운 한글 발음) 카드 표시 · 7개 언어 가로 스크롤 탭
   · v1.2.1: es·vi·th·fr 설렘 멘트 10 → 100개(+90, 합계 3,760문장) · 💘 세계 작업·플러팅 멘트 합본 탭
     (EN 100 · ZH 100 · JA 100 · ES 100 · VI 100 · TH 100 · FR 100 = 700개) · 홈 💘 카드 → 설렘 멘트 필터로 바로 열기
   · v1.4: de·id·pt 추가 → 10개 언어 4,330문장 · 💘 플러팅 1,000개 (10개 언어 × 100)
   · v1.9: 확장 7개 언어(es·vi·th·fr·de·id·pt) 190 → 1,000문장 → 10개 언어 각 1,000 = 10,000문장 · 💘 플러팅 1,000개 그대로
   · v2.3(2026-12-27): 숙박 · 전화 · 관광·촬영 3개 단독 상황 추가 (+300/언어) → 10개 언어 각 1,300 = 13,000문장
   · v3.0(2026-12-28): 💬 실전 끝판왕 회화 추가팩 +790 (data-situations-ext790.js 지연 로드) → 10개 언어 각 1,379 = 13,790문장
   · v3.2(2027-01-02): 💬 실전 끝판왕 회화 추가팩 790 → 1,000 (+210 = 10개 언어 × 21 · v2.0 데이터) → 10개 언어 각 1,400 = 14,000문장
     · 신규 8상황: 🛒 직구·환불 · 🤖 AI·업무 · 📱 SNS·댓글 · 🚗 운전·렌트카 · 🐾 반려·육아 · 🏠 집·부동산 · 🎫 팝업·공연 · 🚨 응급·분실
     · 기존 13,000문장은 한 줄도 바꾸지 않고 뒤에 붙이기만 한다 (중복 0 · free 플래그 없음 = Pro 라인)
   ═════════════════════════════════════════════════════════════ */
'use strict';

/* 상황(필터 칩) 정의 — UI 칩 순서 = 데이터 그룹 순서 */
const PACK_SITUATIONS = [
  { name: '일상·인사', emoji: '👋', cls: 'm1' },
  { name: '인사', emoji: '👋', cls: 'm1' },
  { name: '카페·식당', emoji: '☕', cls: 'm2' },
  { name: '카페', emoji: '☕', cls: 'm2' },
  { name: '음식', emoji: '🍜', cls: 'm3' },
  { name: '쇼핑', emoji: '🛍️', cls: 'm3' },
  { name: '길 찾기', emoji: '🧭', cls: 'm1' },
  { name: '여행·공항', emoji: '✈️', cls: 'm4' },
  { name: '여행', emoji: '✈️', cls: 'm2' },
  { name: '숙박', emoji: '🏨', cls: 'm2' },
  { name: '전화', emoji: '📱', cls: 'm3' },
  { name: '관광·촬영', emoji: '📸', cls: 'm4' },
  { name: '감정 표현', emoji: '💬', cls: 'm3' },
  { name: '병원·긴급', emoji: '🏥', cls: 'm1' },
  { name: '비즈니스', emoji: '💼', cls: 'm2' },
  { name: '스몰톡', emoji: '💬', cls: 'm3' },
  { name: '웃긴 드립', emoji: '😆', cls: 'm4' },
  { name: '설렘 멘트', emoji: '💗', cls: 'm1' },
  { name: '고백·사과', emoji: '🤗', cls: 'm1' },
  { name: '긴급 상황', emoji: '🚨', cls: 'm2' },
  { name: '다정·화해', emoji: '🤗', cls: 'm2' },
  /* ── v3.0 신규 8상황 (data-situations-ext790.js · v3.0 +790 → v3.2 +1,000) ── */
  { name: '직구·환불', emoji: '🛒', cls: 'm3' },
  { name: 'AI·업무', emoji: '🤖', cls: 'm2' },
  { name: 'SNS·댓글', emoji: '📱', cls: 'm4' },
  { name: '운전·렌트카', emoji: '🚗', cls: 'm1' },
  { name: '반려·육아', emoji: '🐾', cls: 'm3' },
  { name: '집·부동산', emoji: '🏠', cls: 'm2' },
  { name: '팝업·공연', emoji: '🎫', cls: 'm4' },
  { name: '응급·분실', emoji: '🚨', cls: 'm1' }
];
const SITUATION_EMOJI = {};
const SITUATION_CLASS = {};
PACK_SITUATIONS.forEach(s => { SITUATION_EMOJI[s.name] = s.emoji; SITUATION_CLASS[s.name] = s.cls; });

/* data-{en,zh,ja,es,vi,th,fr,de,id,pt}.js 에서 조립 (영어 → 중국어 → 일본어 → 스페인어 → 베트남어 → 태국어 → 프랑스어 → 독일어 → 인도네시아어 → 포르투갈어) */
const SMALLTALK_IDS = ['en', 'zh', 'ja', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt'];
const SMALLTALK = SMALLTALK_IDS
  .map(k => (window.MALPOP_DATA || {})[k])
  .filter(Boolean);

/* 💘 세계 작업·플러팅 멘트 — 10개 언어의 '설렘 멘트'만 모은 합본 (10개 언어 × 100 = 1,000)
   각 줄은 원래 언어의 line 복사본 + srcId(언어 id) / srcIdx(원래 언어 안 인덱스)를 가진다. */
const FLIRT_TAG = '설렘 멘트';
const PACK_LANG_BY_ID = {};
SMALLTALK.forEach(c => { PACK_LANG_BY_ID[c.id] = c; });
const FLIRT_PACK = (function () {
  const lines = [];
  const per = {};
  SMALLTALK.forEach((c) => {
    let n = 0;
    c.lines.forEach((line, i) => {
      if (line.tag !== FLIRT_TAG) return;
      lines.push(Object.assign({}, line, { srcId: c.id, srcIdx: i }));
      n++;
    });
    per[c.id] = n;
  });
  const breakdown = SMALLTALK.map(c => c.id.toUpperCase() + ' ' + per[c.id]).join(' · ');
  return {
    id: 'flirt', flag: '💘', name: '세계 작업·플러팅 멘트', tts: 'en-US',
    intro: '10개 언어 설렘·칭찬·DM 한마디 ' + lines.length.toLocaleString('ko-KR') + '개 — ' + breakdown,
    tutors: [{ id: 'malpop', name: '말팝', img: 'assets/malpop-mascot.webp', tag: '10개 언어 설렘·플러팅', greet: '세계 어디서나 통하는 설렘 한마디 — 10개 언어 1,000개예요. 언어를 골라 들어보세요!' }],
    lines: lines,
    per: per
  };
})();
const FLIRT_TOTAL = FLIRT_PACK.lines.length;

const PACK_PAGE = 30;
let packIdx = 0;
let packSituation = '전체';
let packFlirt = false;
let packSlow = false;
let packRec = null, packBtn = null, packRecGuard = null;
let packListenSeq = 0, packActiveBtn = null;
let packFiltered = [];
let packRendered = 0;
let packCur = null;
const packTutorIdx = { en: 0, zh: 0, ja: 0, es: 0, vi: 0, th: 0, fr: 0, de: 0, id: 0, pt: 0 };
const packView = document.getElementById('viewPack');

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* 🔤 성조 화살표 윗첨자 엔진 v1.3 (malpop-phonetic.min.js) — 베트남어 6성조 · 중국어 4성조 */
function viHasToneMark(s) {
  try { return /[\u0300\u0301\u0309\u0303\u0323]/.test(String(s == null ? '' : s).toLowerCase().normalize('NFD')); }
  catch (e) { return /[\u00c0-\u00ff]/.test(String(s || '')); }
}
function viTone(text, phon) {
  var ph = (phon == null) ? '' : String(phon);
  if (!ph || !window.MalPopPhonetic) return ph;
  try {
    var t = window.MalPopPhonetic.toneify('vi', text, ph);
    if (t && t !== ph) return t;
    var tx = String(text == null ? '' : text);
    if (viHasToneMark(tx) && !/[0-9]/.test(tx) && !/[A-Z]{2,}/.test(tx)) {
      var e = window.MalPopPhonetic.toNative('vi', tx, 'ko', '');
      if (e) return e;
    }
  } catch (e) {}
  return ph;
}
window.malpopViTone = function (text, phon) { return viTone(text, phon); };
function zhHangTone(text, pinyin) {
  try {
    if (window.MalPopPhonetic && window.MalPopPhonetic.toNative) return window.MalPopPhonetic.toNative('zh', String(text == null ? '' : text), 'ko', String(pinyin == null ? '' : pinyin)) || '';
  } catch (e) {}
  return '';
}
function toneLegendFor(langId) {
  try {
    if (window.MalPopPhonetic && window.MalPopPhonetic.toneLegend) return window.MalPopPhonetic.toneLegend(langId, 'ko') || '';
  } catch (e) {}
  return langId === 'zh' ? '→높게 ↗올림 ∨내렸다올림 ↘내림' : (langId === 'vi' ? '↘내림 ↗올림 ∨꺾임 ∿끊어올림 ↓무겁게' : '');
}

/* 듣기 — MalPopTTS 브리지(tts.js). 엔진이 없으면 즉시 안내하고 onDone 호출(가짜 대기 없음) */
function speakPack(text, lang, onDone, rate) {
  const r = (typeof rate === 'number' && rate > 0) ? rate : 1.0;
  if (!window.MalPopTTS) {
    const res = { ok: false, interrupted: false, reason: 'no-engine', engine: 'none' };
    toast('이 기기에서는 소리를 재생할 수 없어요. 문장을 직접 소리 내어 읽어보세요');
    if (onDone) onDone(res);
    return;
  }
  window.MalPopTTS.speak({ text: text, lang: lang, rate: r, pitch: 1.03 }).then((res) => {
    const r2 = res || { ok: false };
    if (!r2.ok && !r2.interrupted) window.MalPopTTS.notifyFailure(r2);
    if (onDone) onDone(r2);
  });
}

function stopPackRec() {
  clearTimeout(packRecGuard); packRecGuard = null;
  if (packRec) { try { packRec.abort(); } catch (e) {} packRec = null; }
  if (packBtn) { packBtn.classList.remove('on'); packBtn.textContent = '🎤 따라 말하기'; packBtn = null; }
}

function similarity(a, b) {
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const A = norm(a), B = norm(b);
  if (!A || !B) return 0;
  if (/[\u4e00-\u9fff]/.test(B)) {
    const chars = [...B.replace(/\s/g, '')];
    const setA = new Set([...A.replace(/\s/g, '')]);
    return Math.round(100 * chars.filter(ch => setA.has(ch)).length / Math.max(1, chars.length));
  }
  const bw = B.split(' ').filter(Boolean), aw = new Set(A.split(' '));
  return Math.round(100 * bw.filter(w => aw.has(w)).length / Math.max(1, bw.length));
}

function scrollBottomPack() {
  requestAnimationFrame(() => {
    try { window.scrollTo(0, document.documentElement.scrollHeight); } catch (e) {}
  });
}

/* 필터·언어 칩 레일을 가로로만 부드럽게 가운데 정렬 (문서 세로 스크롤을 건드리지 않는다) */
function centerPackChip(rail, el) {
  if (!rail || !el) return;
  try {
    const left = el.offsetLeft - (rail.clientWidth - el.offsetWidth) / 2;
    rail.scrollLeft = Math.max(0, left);
  } catch (e) {}
}

function startPackRepeat(c, line, btn, card) {
  if (!SR) { toast('이 기기에서는 음성 인식을 쓸 수 없어요. 🔊 듣기로 따라 말해보세요!'); return; }
  stopPackRec();
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  packRec = new SR();
  packRec.lang = c.tts; packRec.interimResults = false; packRec.maxAlternatives = 1;
  packBtn = btn; btn.classList.add('on'); btn.textContent = '● 듣는 중…';
  toast('이제 따라 말해보세요!');
  clearTimeout(packRecGuard);
  packRecGuard = setTimeout(() => {
    if (packRec) { stopPackRec(); toast('잘 안 들렸어요. 다시 말하거나 🔊 듣기로 따라 해보세요.'); }
  }, 9000);
  packRec.onresult = (ev) => {
    const said = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
    stopPackRec();
    if (!said) return;
    const score = similarity(said, line.text);
    let res = card.querySelector('.lc-result');
    if (!res) { res = document.createElement('div'); res.className = 'lc-result'; card.appendChild(res); }
    res.classList.toggle('bad', score < 55);
    const q = ' · “' + escHtml(said) + '”';
    if (score >= 80) res.innerHTML = '🎉 <b>' + score + '% 일치!</b> 원어민처럼 자연스러워요' + q;
    else if (score >= 55) res.innerHTML = '👍 <b>' + score + '% 일치</b> — 거의 다 왔어요! 다시 듣고 한 번 더' + q;
    else res.innerHTML = '🔁 <b>' + score + '% 일치</b> — 🔊 듣기를 다시 듣고 천천히 따라 해봐요' + q;
    scrollBottomPack();
  };
  packRec.onerror = (ev) => {
    stopPackRec();
    if (ev && ev.error === 'not-allowed') toast('마이크 권한이 필요해요. 🔊 듣기로도 충분히 연습돼요.');
    else if (ev && ev.error !== 'aborted') toast('잘 안 들렸어요. 다시 한 번 말해봐요!');
  };
  packRec.onend = () => { if (packRec) stopPackRec(); };
  try { packRec.start(); } catch (e) { stopPackRec(); }
}

/* ───────── 💬 실전 끝판왕 회화 추가팩 +1,000 (data-situations-ext790.js · 지연 로드) ─────────
   기존 13,000 상황(10개 언어 × 1,300)은 그대로 두고, 최신 초실전 8카테고리 1,000문장을 lines 뒤에 붙인다.
   첫 상황 화면 열기(openPack) 또는 통합 검색 첫 열기(global-search.js) 때 한 번만 불러온다. */
const SIT_EXT_SRC = 'data-situations-ext790.js?v=2.0.0';
const SIT_EXT_COUNT = 1000;
const SIT_EXT_TAGS = ['직구·환불', 'AI·업무', 'SNS·댓글', '운전·렌트카', '반려·육아', '집·부동산', '팝업·공연', '응급·분실'];
let sitExtState = 'idle';   // idle | loading | ready | error
let sitExtApplied = false;
const sitExtQueue = [];

function applySitExt790() {
  const X = window.MALPOP_SIT_EXT790;
  if (!X || !X.lines) return false;
  if (sitExtApplied) return true;
  let added = 0;
  SMALLTALK_IDS.forEach((id) => {
    const c = (window.MALPOP_DATA || {})[id];
    if (!c) return;
    const extra = Array.isArray(X.lines[id]) ? X.lines[id] : [];
    if (!extra.length) return;
    c.lines = (c.lines || []).concat(extra);
    added += extra.length;
  });
  sitExtApplied = true;
  return added > 0;
}

function ensureSitExt790(cb) {
  if (sitExtState === 'ready') { if (typeof cb === 'function') { try { cb(true); } catch (e) {} } return; }
  if (typeof cb === 'function') sitExtQueue.push(cb);
  if (sitExtState === 'loading') return;
  sitExtState = 'loading';
  const sc = document.createElement('script');
  sc.src = SIT_EXT_SRC;
  sc.async = true;
  sc.onload = () => {
    const ok = applySitExt790();
    sitExtState = ok ? 'ready' : 'error';
    try { refreshPackLabels(); } catch (e) {}
    const pv = document.getElementById('viewPack');
    if (ok && pv && !pv.hidden) {
      const y0 = window.scrollY || window.pageYOffset || 0;
      try { renderPack({ keepScroll: true }); } catch (e) {}
      try { window.scrollTo(0, y0); } catch (e) {}
    }
    try { document.dispatchEvent(new CustomEvent('malpop:sit-ext-ready', { detail: { ok: ok } })); } catch (e) {}
    const q = sitExtQueue.splice(0);
    q.forEach((fn) => { try { fn(ok); } catch (e) {} });
  };
  sc.onerror = () => {
    sitExtState = 'error';
    try { console.warn('[sit-ext] data-situations-ext790.js load failed'); } catch (e) {}
    const q = sitExtQueue.splice(0);
    q.forEach((fn) => { try { fn(false); } catch (e) {} });
  };
  (document.head || document.documentElement).appendChild(sc);
}

function packTotals() {
  const situations = {};
  let lines = 0, free = 0;
  SMALLTALK.forEach(c => c.lines.forEach(l => {
    lines++;
    if (l.free) free++;
    situations[l.tag] = (situations[l.tag] || 0) + 1;
  }));
  return { langs: SMALLTALK.length, lines, free, situations };
}

function fmtCount(n) { return Number(n).toLocaleString('ko-KR'); }

function refreshPackLabels() {
  const t = packTotals();
  /* 아직 지연 로드 전이라도 홈·헤더 숫자는 최종 합계(14,000)로 일관되게 보여 준다 */
  const shown = t.lines + (sitExtState === 'ready' ? 0 : SIT_EXT_COUNT);
  const perLang = Math.round(shown / Math.max(1, t.langs));
  const tagCount = (function () {
    const seen = {};
    const c0 = SMALLTALK[0];
    if (!c0) return 13;
    c0.lines.forEach((l) => { seen[l.tag] = 1; });
    return Object.keys(seen).length + (sitExtState === 'ready' ? 0 : SIT_EXT_TAGS.length);
  })();
  const set = (id, text) => { const n = document.getElementById(id); if (n) n.textContent = text; };
  set('smalltalkCount', fmtCount(shown) + '개 멘트');
  set('flirtCount', fmtCount(FLIRT_TOTAL) + '개 멘트');
  set('packSubtitle', 'MalPop · ' + t.langs + '개 언어 센스 한마디 ' + fmtCount(shown) + '개');
  set('packFreeChip', '맛보기 ' + t.free + '개');
  set('packFeatTitle', t.langs + '개 언어 ' + fmtCount(shown) + '문장 전체');
  set('packFeatSub', t.langs + '개 언어 × ' + fmtCount(perLang) + '문장 = ' + fmtCount(shown) + '문장(' + tagCount + '가지 상황, 설렘·플러팅 100개씩 포함) 전부 + 쉬운 한글 발음·팁·따라 말하기');
  document.querySelectorAll('.mode-tab[data-mode="pack"]').forEach((b) => { b.textContent = '🔥 상황 ' + fmtCount(shown); });
}

/* opts: { flirt: true } → 💘 10개 언어 설렘 멘트 합본(1,000) · { situation: '설렘 멘트' } → 상황 필터 지정 */
function openPack(opts) {
  stopTimer(); stopSpeech(); stopListening(); stopPackRec();
  if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  el.viewHome.hidden = true; el.viewChat.hidden = true;
  if (typeof hidePatterns === 'function') hidePatterns();
  const vs = document.getElementById('viewSaved'); if (vs) vs.hidden = true;
  packView.hidden = false;
  try {
    const stk = document.getElementById('packSticky'); if (stk) stk.classList.remove('is-hidden', 'is-stuck');
    const tt = document.getElementById('packToTop'); if (tt) tt.classList.remove('show');
  } catch (e) {}
  packIdx = 0;
  packFlirt = !!(opts && opts.flirt);
  packSituation = (opts && opts.situation) || (packFlirt ? FLIRT_TAG : '전체');
  renderPack();
  ensureSitExt790();
  try { window.scrollTo(0, 0); } catch (e) {}
}

/* 홈 💘 세계 작업·플러팅 멘트 카드 → 설렘 멘트 필터 + 10개 언어 합본으로 바로 열기 */
function openFlirtPack() {
  openPack({ flirt: true, situation: FLIRT_TAG });
}

function currentTutor(c) {
  const list = (c.tutors && c.tutors.length) ? c.tutors : [{ id: 't', name: c.name, img: '', tag: '', greet: '' }];
  const i = Math.max(0, Math.min(list.length - 1, packTutorIdx[c.id] || 0));
  return list[i];
}

function resetListenBtn(btn) {
  if (!btn) return;
  btn.classList.remove('playing');
  btn.textContent = '🔊 듣기';
}

function buildPackCard(c, line, i, num) {
  /* 합본(FLIRT_PACK)이면 줄마다 원래 언어(srcId)를 써서 칩·국기·TTS 언어를 정한다 */
  const L = (line && line.srcId && PACK_LANG_BY_ID[line.srcId]) || c;
  const srcIdx = (line && typeof line.srcIdx === 'number') ? line.srcIdx : i;
  const showNum = (typeof num === 'number') ? num : i;
  const locked = !line.free && window.APP_IS_PRO !== true;
  const card = document.createElement('article');
  card.className = 'line-card' + (locked ? ' locked' : '');
  card.dataset.i = String(srcIdx);
  card.dataset.mood = line.tag;

  const head = document.createElement('div');
  head.className = 'lc-top';
  head.innerHTML = '<span class="lc-num">' + String(showNum + 1).padStart(2, '0') + '</span>' +
    '<span class="lc-tag">' + L.flag + ' ' + escHtml(L.name) + '</span>' +
    '<span class="lc-mood ' + (SITUATION_CLASS[line.tag] || 'm1') + '">' + (SITUATION_EMOJI[line.tag] || '') + ' ' + escHtml(line.tag) + '</span>' +
    (locked ? '<span class="lc-pro">🔒 Pro</span>' : '<span class="lc-free">맛보기 체험</span>');
  if (!locked && typeof makeSaveButton === 'function') {
    head.appendChild(makeSaveButton({
      key: 'line:' + L.id + ':' + srcIdx,
      type: 'line', lang: L.id, flag: L.flag, langName: L.name, i: srcIdx,
      text: line.text, sub: line.pinyin || line.reading || (line.phonetic_ko ? '🔊 ' + (L.id === 'vi' ? viTone(line.text, line.phonetic_ko) : line.phonetic_ko) : ''), ko: line.ko, tag: line.tag, tts: L.tts
    }));
  }
  card.appendChild(head);

  if (line.pinyin) {
    const zh = document.createElement('p'); zh.className = 'lc-zh'; zh.lang = 'zh-CN'; zh.textContent = line.text; card.appendChild(zh);
    const pin = document.createElement('p'); pin.className = 'lc-pin'; pin.textContent = line.pinyin; card.appendChild(pin);
    if (L.id === 'zh') {
      const hgTxt = zhHangTone(line.text, line.pinyin);
      if (hgTxt) { const hg = document.createElement('p'); hg.className = 'lc-hang'; hg.lang = 'ko'; hg.setAttribute('translate', 'no'); hg.textContent = hgTxt; card.appendChild(hg); }
    }
  } else if (line.reading) {
    const jp = document.createElement('p'); jp.className = 'lc-jp'; jp.lang = 'ja-JP'; jp.textContent = line.text; card.appendChild(jp);
    const rd = document.createElement('p'); rd.className = 'lc-reading'; rd.textContent = line.reading; card.appendChild(rd);
    const rm = document.createElement('p'); rm.className = 'lc-romaji'; rm.textContent = line.romaji || ''; card.appendChild(rm);
  } else if (line.phonetic_ko) {
    /* 확장 7개 언어(es·vi·th·fr·de·id·pt) — 원어 + 쉬운 한글 발음 */
    const tx = document.createElement('p'); tx.className = 'lc-en'; tx.lang = L.tts; tx.textContent = line.text; card.appendChild(tx);
    const ph = document.createElement('p'); ph.className = 'lc-pin lc-phon'; ph.textContent = '🔊 ' + (L.id === 'vi' ? viTone(line.text, line.phonetic_ko) : line.phonetic_ko); card.appendChild(ph);
  } else {
    const en = document.createElement('p'); en.className = 'lc-en'; en.lang = L.tts || 'en'; en.textContent = line.text; card.appendChild(en);
  }
  const ko = document.createElement('p'); ko.className = 'lc-ko'; ko.textContent = '“' + line.ko + '”'; card.appendChild(ko);
  const tip = document.createElement('p'); tip.className = 'lc-tip';
  tip.innerHTML = '<b>💡 센스 팁</b> · ' + escHtml(line.tip);
  card.appendChild(tip);

  if (locked) {
    const veil = document.createElement('div');
    veil.className = 'lock-veil';
    veil.innerHTML = '<p>🔒 이 멘트는 Pro에서 열려요</p><button type="button" class="unlock-btn">Pro 보기</button>';
    card.appendChild(veil);
    card.addEventListener('click', () => openPaywall('pack'));
  } else {
    const acts = document.createElement('div');
    acts.className = 'lc-actions';
    const bListen = document.createElement('button');
    bListen.type = 'button'; bListen.className = 'act listen'; bListen.textContent = '🔊 듣기';
    bListen.addEventListener('click', (e) => {
      e.stopPropagation();
      const my = ++packListenSeq;
      packActiveBtn = bListen;
      bListen.classList.add('playing'); bListen.textContent = '🔊 재생 중…';
      speakPack(line.text, L.tts, () => {
        if (my !== packListenSeq) {
          // 그사이 다른 재생이 시작됨 — 같은 버튼이면 새 재생 표시를 유지하고, 다른 버튼이면 정리
          if (packActiveBtn !== bListen) resetListenBtn(bListen);
          return;
        }
        resetListenBtn(bListen);
      }, packSlow ? 0.75 : 1.0);
    });
    const bSlow = document.createElement('button');
    bSlow.type = 'button'; bSlow.className = 'act slow' + (packSlow ? ' on' : '');
    bSlow.setAttribute('aria-pressed', packSlow ? 'true' : 'false');
    bSlow.setAttribute('aria-label', '0.75배속 느리게 듣기');
    bSlow.textContent = '🐢 0.75x';
    bSlow.addEventListener('click', (e) => {
      e.stopPropagation();
      packSlow = !packSlow;
      document.querySelectorAll('#packScroll .act.slow').forEach((btn) => {
        btn.classList.toggle('on', packSlow);
        btn.setAttribute('aria-pressed', packSlow ? 'true' : 'false');
      });
      toast(packSlow ? '🐢 느리게 듣기 0.75x 켜짐' : '🔊 보통 속도로 듣기');
    });
    const bRep = document.createElement('button');
    bRep.type = 'button'; bRep.className = 'act repeat'; bRep.textContent = '🎤 따라 말하기';
    bRep.addEventListener('click', (e) => { e.stopPropagation(); startPackRepeat(L, line, bRep, card); });
    acts.appendChild(bListen); acts.appendChild(bSlow); acts.appendChild(bRep);
    card.appendChild(acts);
  }
  return card;
}

/* 다음 30장을 붙이고, 남았으면 '더 보기' 버튼을 유지한다 (CTA 앞에) */
function appendPackCards() {
  const sc = document.getElementById('packScroll');
  const c = packCur;
  if (!sc || !c) return;
  const cta = sc.querySelector('.pack-cta');
  const oldMore = sc.querySelector('.more-btn');
  if (oldMore) oldMore.remove();
  const end = Math.min(packFiltered.length, packRendered + PACK_PAGE);
  const frag = document.createDocumentFragment();
  for (let k = packRendered; k < end; k++) {
    const idx = packFiltered[k];
    frag.appendChild(buildPackCard(c, c.lines[idx], idx, k));
  }
  sc.insertBefore(frag, cta);
  packRendered = end;
  if (packRendered < packFiltered.length) {
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'more-btn';
    more.textContent = '더 보기 · ' + fmtCount(packFiltered.length - packRendered) + '개 남음';
    more.addEventListener('click', appendPackCards);
    sc.insertBefore(more, cta);
  }
}

function renderPack(opts) {
  const tabs = document.getElementById('ctabs');
  tabs.innerHTML = '';
  const addLangTab = (key, flag, name, n, on, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ctab' + (on ? ' on' : '');
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.dataset.lang = key;
    b.innerHTML = escHtml(flag + ' ' + name) + '<span class="ctab-n">' + fmtCount(n) + '</span>';
    b.addEventListener('click', onClick);
    tabs.appendChild(b);
  };
  /* 💘 10개 언어 설렘 멘트 합본 탭 (v1.4) */
  addLangTab('flirt', '💘', '플러팅', FLIRT_TOTAL, packFlirt, () => {
    stopPackRec(); packFlirt = true; packSituation = FLIRT_TAG; renderPack();
  });
  SMALLTALK.forEach((lg, i) => {
    addLangTab(lg.id, lg.flag, lg.name, lg.lines.length, !packFlirt && i === packIdx, () => {
      stopPackRec();
      const wasFlirt = packFlirt;
      packFlirt = false; packIdx = i;
      packSituation = wasFlirt ? FLIRT_TAG : '전체';
      renderPack();
    });
  });
  const onTab = tabs.querySelector('.on');
  centerPackChip(tabs, onTab);

  const c = packFlirt ? FLIRT_PACK : SMALLTALK[packIdx];
  const tutor = currentTutor(c);

  /* ── 튜터 전환 칩 (언어별 2명: 🇺🇸 에밀리/샘 · 🇨🇳 린/하오 · 🇯🇵 유키/렌) ── */
  const tutorTabs = document.getElementById('tutorTabs');
  if (tutorTabs) {
    tutorTabs.innerHTML = '';
    (c.tutors || []).forEach((t, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ttab' + ((packTutorIdx[c.id] || 0) === i ? ' on' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', (packTutorIdx[c.id] || 0) === i ? 'true' : 'false');
      b.dataset.tutor = t.id;
      b.innerHTML = '<img class="ttab-img" src="' + escHtml(t.img) + '" alt="" width="28" height="28"><span class="ttab-txt"><b>' + escHtml(t.name) + '</b><small>' + escHtml(t.tag || '') + '</small></span>';
      b.addEventListener('click', () => {
        stopPackRec();
        packTutorIdx[c.id] = i;
        renderPack();
      });
      tutorTabs.appendChild(b);
    });
  }

  /* ── 상황 필터 칩 (전체 + 13개 상황) ── */
  const counts = {};
  c.lines.forEach(l => { counts[l.tag] = (counts[l.tag] || 0) + 1; });
  const moodTabs = document.getElementById('moodTabs');
  if (moodTabs) {
    moodTabs.innerHTML = '';
    const entries = [['전체', c.lines.length]].concat(PACK_SITUATIONS.filter(s => counts[s.name]).map(s => [s.name, counts[s.name]]));
    entries.forEach(([m, n]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mtab' + (packSituation === m ? ' on' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', packSituation === m ? 'true' : 'false');
      b.dataset.mood = m;
      b.innerHTML = (m === '전체' ? '전체' : SITUATION_EMOJI[m] + ' ' + escHtml(m)) + ' <span class="mt-n">' + fmtCount(n) + '</span>';
      b.addEventListener('click', () => { stopPackRec(); packSituation = m; renderPack(); });
      moodTabs.appendChild(b);
    });
    const onMood = moodTabs.querySelector('.on');
    centerPackChip(moodTabs, onMood);
  }

  const sc = document.getElementById('packScroll');
  sc.innerHTML = '';
  if (!(opts && opts.keepScroll)) { try { window.scrollTo(0, 0); } catch (e) {} }

  packCur = c;
  packFiltered = [];
  c.lines.forEach((line, i) => { if (packSituation === '전체' || line.tag === packSituation) packFiltered.push(i); });
  packRendered = 0;

  const freeCount = c.lines.filter(l => l.free).length;
  const intro = document.createElement('div');
  intro.className = 'pack-intro';
  intro.innerHTML =
    '<div class="pack-intro-top">' +
      '<img class="tutor-face" src="' + escHtml(tutor.img) + '" alt="' + escHtml(tutor.name) + ' 튜터" width="48" height="48">' +
      '<div class="pack-intro-txt">' +
        '<b>' + escHtml(tutor.name) + ' · ' + c.flag + ' ' + escHtml(c.name) + '</b>' +
        '<span class="tutor-tag">' + escHtml(tutor.tag || '') + '</span>' +
        '<p class="tutor-greet" lang="' + c.tts + '">' + escHtml(tutor.greet || '') + '</p>' +
      '</div>' +
      '<span class="pack-intro-cnt">' + (packSituation === '전체'
        ? fmtCount(c.lines.length) + '개 중 ' + freeCount + '개 맛보기'
        : SITUATION_EMOJI[packSituation] + ' ' + escHtml(packSituation) + ' ' + fmtCount(packFiltered.length) + '개') + '</span>' +
    '</div>' +
    '<p class="pack-intro-desc">' + c.flag + ' ' + escHtml(c.name) + ' · ' + escHtml(String(c.intro || '').replace('13가지 상황 × 100문장 = 1,300개', '21가지 상황 · 1,400개').replace('13가지 상황별', '21가지 상황별').replace('1,300개', '1,400개')) + '</p>' +
    ((c.id === 'zh' || c.id === 'vi') && toneLegendFor(c.id) ? '<p class="tone-legend" translate="no">' + (c.id === 'zh' ? '중국어 성조 ' : '베트남어 성조 ') + toneLegendFor(c.id) + '</p>' : '');
  sc.appendChild(intro);

  const t = packTotals();
  const cta = document.createElement('div');
  cta.className = 'pack-cta';
  cta.innerHTML =
    '<img class="cta-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="52" height="52">' +
    '<h3>' + t.langs + '개 언어 ' + fmtCount(t.lines) + '개 멘트, 전부 열어볼까요?</h3>' +
    '<p>' + Object.keys(counts).length + '가지 상황 × ' + t.langs + '개 언어 · 맛보기 체험은 언어별 3개씩 ' + t.free + '개<br>Pro는 스몰톡 ' + fmtCount(t.lines) + '문장과 핵심 패턴 ' + fmtCount(typeof patTotals === 'function' ? patTotals().items : 3000) + '개, 광고 제거까지</p>' +
    '<button type="button" id="packCtaBtn">Pro 월 ₩9,900으로 열기</button>';
  sc.appendChild(cta);
  cta.querySelector('#packCtaBtn').addEventListener('click', () => openPaywall('pack'));

  try { ['ctabs', 'moodTabs'].forEach((id) => { const r = document.getElementById(id); if (r) r.dispatchEvent(new Event('scroll')); }); } catch (e) {}
  try { if (window.__malpopVibe && typeof window.__malpopVibe.onPackRender === 'function') window.__malpopVibe.onPackRender(c, packFlirt, packSituation); } catch (e) {}
  appendPackCards();
}

document.getElementById('packBackBtn').addEventListener('click', () => {
  stopPackRec();
  showHome();
});

/* ── 🔥 상황 팩 스크롤 UX (2027-01-02): 단일 문서 스크롤 · 스크롤 내리면 상단 바 숨김 · ↑ 맨 위로 · 필터 레일 가로 스크롤 ── */
(function initPackScrollUX() {
  const view = document.getElementById('viewPack');
  const sticky = document.getElementById('packSticky');
  const toTop = document.getElementById('packToTop');
  if (!view || !sticky || !toTop) return;

  let lastY = 0, ticking = false;
  const reduceMotion = (() => { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();

  function applyScroll() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    if (view.hidden) return;
    sticky.classList.toggle('is-stuck', y > 4);
    if (y <= 4) sticky.classList.remove('is-hidden');
    else if (y > lastY + 4 && y > 120) sticky.classList.add('is-hidden');
    else if (y < lastY - 4) sticky.classList.remove('is-hidden');
    toTop.classList.toggle('show', y > 480);
    lastY = y;
  }
  window.addEventListener('scroll', () => {
    if (view.hidden) return;
    if (!ticking) { ticking = true; requestAnimationFrame(applyScroll); }
  }, { passive: true });

  toTop.addEventListener('click', () => {
    try { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  });

  /* 필터 칩 레일: 데스크톱에서도 한 줄 유지 — 휠=가로 스크롤 · 마우스 드래그로도 밀기 */
  ['ctabs', 'moodTabs'].forEach((id) => {
    const rail = document.getElementById(id);
    if (!rail) return;
    /* 오른쪽 끝 페이드 마스크: 더 스크롤할 칩이 있을 때만 */
    const updateRail = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      rail.classList.toggle('rail-end', max <= 1 || rail.scrollLeft >= max - 2);
    };
    rail.addEventListener('scroll', updateRail, { passive: true });
    window.addEventListener('resize', updateRail);
    requestAnimationFrame(updateRail);
    rail.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = rail.scrollWidth - rail.clientWidth;
      if (max <= 1) return;
      const next = Math.max(0, Math.min(max, rail.scrollLeft + e.deltaY));
      if (next !== rail.scrollLeft) { e.preventDefault(); rail.scrollLeft = next; }
    }, { passive: false });
    let down = false, sx = 0, sl = 0, dragged = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; dragged = 0; sx = e.clientX; sl = rail.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { dragged = 1; rail.classList.add('dragging'); rail.scrollLeft = sl - dx; }
    }, { passive: true });
    const up = () => { down = false; rail.classList.remove('dragging'); };
    window.addEventListener('pointerup', up, { passive: true });
    window.addEventListener('pointercancel', up, { passive: true });
    rail.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = 0; } }, true);
  });
})();

refreshPackLabels();
window.__malpop = Object.assign({}, window.__malpop || {}, {
  state, SMALLTALK, FLIRT_PACK, FLIRT_TOTAL, FLIRT_TAG, PACK_SITUATIONS, packTutorIdx, openPack, openFlirtPack, renderPack,
  openPaywall, closePaywall, showHome, speakPack, similarity, packTotals, refreshPackLabels, appendPackCards,
  ensureSitExt790, SIT_EXT_TAGS, getSitExtState: () => sitExtState
});
