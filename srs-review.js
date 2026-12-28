/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🔁 다시 만날 날 (SRS 오답노트) v1.0 · 2026-12-28
   · 1일 → 3일 → 7일 → 14일 간격 반복(SRS). 맞히면 다음 단계 / 헷갈리면 1일 리셋.
   · 큐 소스: ① 기존 🎮 1분 퀴즈 오답(malpop:quiz-answer) ② 🌡️ 눈치·온도 퀴즈 오답
              ③ '🔁 복습 담기' 버튼(malpop:quiz-review-add · 온도 퀴즈의 복습 담기)
   · 저장: localStorage.malpop_kr_srs_v1 { v, items:{ id:{ box, due, wrong, seen, ...card } }, daily:{date,count} }
     · box 0=오늘·내일 첫 복습(+1일) → 1(+3일) → 2(+7일) → 3(+14일) → 4(🌟 마스터)
   · 무료 하루 10장 / Pro 무제한 (window.APP_IS_PRO === true)
   · 화면: index.html #srsMount 안에 #viewSrs(드로어)를 그리고, 다른 화면이 열리면 자동으로 닫힌다
   · 공개 API: window.__malpopSrs { add, grade, has, dueCount, upcomingCount, masteredCount, open, close, getState }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var STORE_KEY = 'malpop_kr_srs_v1';
  var INTERVALS = [1, 3, 7, 14];   // box 0 → 1일, 1 → 3일, 2 → 7일, 3 → 14일
  var MASTER_BOX = 4;               // box 4 = 졸업(🌟)
  var FREE_DAILY = 10;              // 무료 하루 복습 10장
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewToneQuiz'];
  var WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'];

  var view = null;
  var session = null;   // { ids:[], idx, flipped, finished, limitHit, doneOk, doneNo, dueAtStart }

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function T(msg) {
    if (typeof toast === 'function') { try { toast(msg); return; } catch (e) {} }
    if (window.__malpop && typeof window.__malpop.toast === 'function') window.__malpop.toast(msg);
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr() { return ymd(new Date()); }
  function addDays(dateStr, n) {
    var p = String(dateStr).split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return ymd(d);
  }
  function fmtDateWd(s) {
    var p = String(s).split('-');
    if (p.length < 3) return s;
    var wd = WEEKDAY_KO[new Date(+p[0], +p[1] - 1, +p[2]).getDay()];
    return (+p[1]) + '월 ' + (+p[2]) + '일 (' + wd + ')';
  }
  function isPro() { return window.APP_IS_PRO === true; }
  function dispatch(name, detail) {
    try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) {}
  }

  /* ── 저장소 ── */
  function emptyStore() { return { v: 1, items: {}, daily: { date: todayStr(), count: 0 } }; }
  function loadStore() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object' || !raw.items || typeof raw.items !== 'object') return emptyStore();
    if (!raw.daily || typeof raw.daily !== 'object') raw.daily = { date: todayStr(), count: 0 };
    if (raw.daily.date !== todayStr()) raw.daily = { date: todayStr(), count: 0 };
    return raw;
  }
  function saveStore(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function ensureDaily(st) {
    var t = todayStr();
    if (!st.daily || typeof st.daily !== 'object') st.daily = { date: t, count: 0 };
    if (st.daily.date !== t) st.daily = { date: t, count: 0 };
    return st.daily;
  }

  /* ── 큐 계산 ── */
  function allItems(st) {
    var out = [];
    for (var k in st.items) { if (Object.prototype.hasOwnProperty.call(st.items, k)) out.push(st.items[k]); }
    return out;
  }
  function dueList() {
    var st = loadStore(), t = todayStr();
    return allItems(st).filter(function (it) { return it.box < MASTER_BOX && it.due && it.due <= t; })
      .sort(function (a, b) { return (a.due < b.due ? -1 : a.due > b.due ? 1 : (a.added < b.added ? -1 : 1)); });
  }
  function upcomingList() {
    var st = loadStore(), t = todayStr();
    return allItems(st).filter(function (it) { return it.box < MASTER_BOX && it.due && it.due > t; })
      .sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
  }
  function masteredList() {
    var st = loadStore();
    return allItems(st).filter(function (it) { return it.box >= MASTER_BOX; });
  }
  function dueCount() { return dueList().length; }
  function upcomingCount() { return upcomingList().length; }
  function masteredCount() { return masteredList().length; }

  /* ── 카드 추가 ──
     card: { id, kind:'quiz'|'tone'|'manual', front, meaning, phon, tts, flag, langName, context, note, stage, srcId }
     opts: { wrong: true } → 틀려서 담김(1일 뒤 첫 복습) */
  function add(card, opts) {
    if (!card || !card.id || !card.front) return null;
    opts = opts || {};
    var st = loadStore();
    ensureDaily(st);
    var t = todayStr();
    var prev = st.items[card.id] || null;
    var wrongInc = opts.wrong ? 1 : 0;
    var fresh = {
      id: String(card.id),
      kind: card.kind || 'manual',
      front: String(card.front || ''),
      meaning: String(card.meaning || ''),
      phon: String(card.phon || ''),
      tts: String(card.tts || 'en-US'),
      flag: String(card.flag || ''),
      langName: String(card.langName || ''),
      context: String(card.context || ''),
      note: String(card.note || ''),
      stage: String(card.stage || ''),
      srcId: String(card.srcId || ''),
      box: 0,
      due: addDays(t, INTERVALS[0]),   // 1일 뒤 첫 복습
      wrong: (prev && typeof prev.wrong === 'number' ? prev.wrong : 0) + wrongInc,
      seen: 0,
      added: prev && prev.added ? prev.added : t,
      lastReview: prev && prev.lastReview ? prev.lastReview : null
    };
    /* 이미 활성 큐에 있고 이번에 '틀림'이 아니면 내용만 최신화하고 그대로 둔다 */
    if (prev && prev.box < MASTER_BOX && !opts.wrong) {
      prev.front = fresh.front; prev.meaning = fresh.meaning; prev.phon = fresh.phon; prev.note = fresh.note; prev.context = fresh.context;
      st.items[card.id] = prev;
      saveStore(st);
      return prev;
    }
    /* 틀리면 1일 리셋, 마스터였거나 새 카드면 box 0부터 */
    st.items[card.id] = fresh;
    saveStore(st);
    dispatch('malpop:srs-add', { id: fresh.id, kind: fresh.kind, wrong: !!opts.wrong, from: opts.from || '' });
    dispatch('malpop:srs-change', { type: 'add', id: fresh.id });
    return fresh;
  }

  /* ── 복습 채점 ── correct=true → 다음 단계(+3·+7·+14일 → 🌟졸업) / false → 1일 리셋 */
  function grade(id, correct) {
    var st = loadStore();
    ensureDaily(st);
    var it = st.items[id];
    if (!it || it.box >= MASTER_BOX) return null;
    var t = todayStr();
    it.seen = (it.seen || 0) + 1;
    it.lastReview = t;
    if (correct) {
      if (it.box < INTERVALS.length - 1) {
        it.box += 1;
        it.due = addDays(t, INTERVALS[it.box]);
      } else {
        it.box = MASTER_BOX;
        it.due = '';
      }
    } else {
      it.box = 0;
      it.due = addDays(t, INTERVALS[0]);
      it.wrong = (it.wrong || 0) + 1;
    }
    st.daily.count = (st.daily.count || 0) + 1;
    saveStore(st);
    dispatch('malpop:srs-review', { id: id, correct: !!correct, box: it.box, due: it.due });
    dispatch('malpop:srs-change', { type: 'review', id: id });
    return it;
  }

  /* ── CSS ── */
  function injectCss() {
    if ($('srsStyle')) return;
    var st = document.createElement('style');
    st.id = 'srsStyle';
    st.textContent = [
      '#srsMount{display:block}',
      '.srs-view .pack-top{padding-bottom:6px}',
      '.srs-scroll>*{grid-column:1 / -1}',
      '.srs-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:2px 14px 10px;flex:none}',
      '.srs-stat{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:7px 8px;text-align:center;box-shadow:var(--shadow)}',
      '.srs-stat b{display:block;font-size:17px;font-weight:800;color:var(--ink);line-height:1.2}',
      '.srs-stat span{display:block;font-size:10.5px;font-weight:700;color:var(--ink-3);margin-top:1px}',
      '.srs-stat.due b{color:var(--coral-d)}',
      '.srs-stat.master b{color:var(--green)}',
      '.srs-card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:14px 14px 13px;box-shadow:var(--shadow)}',
      '.srs-card-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
      '.srs-kind{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--coral-soft);color:var(--coral-d);white-space:nowrap}',
      '.srs-kind.tone{background:#EFE3FA;color:#6A3FA0}',
      '.srs-kind.manual{background:var(--sky);color:var(--sky-ink)}',
      '.srs-kind.vocab{background:var(--mint);color:var(--mint-ink)}',
      '.srs-lang{font-size:11px;font-weight:800;color:var(--ink-2)}',
      '.srs-step{margin-left:auto;font-size:11px;font-weight:800;color:var(--ink-3);white-space:nowrap}',
      '.srs-bar{height:6px;border-radius:99px;background:#EFE7D8;margin-top:8px;overflow:hidden}',
      '.srs-bar i{display:block;height:100%;background:var(--coral);border-radius:99px;transition:width .2s ease}',
      '.srs-ctx{font-size:11.5px;font-weight:700;color:var(--ink-3);margin-top:9px;line-height:1.4}',
      '.srs-front{font-size:21px;font-weight:800;letter-spacing:-.02em;color:var(--ink);line-height:1.35;margin-top:6px;overflow-wrap:anywhere}',
      '.srs-front.cjk{font-size:20px}',
      '.srs-flip{margin-top:12px;width:100%;min-height:42px;border-radius:14px;background:var(--ink);color:#FFF4E8;font-weight:800;font-size:13px}',
      '.srs-back{margin-top:12px;background:var(--bg-2);border:1px solid var(--line);border-radius:16px;padding:11px 12px}',
      '.srs-mean{font-size:14.5px;font-weight:800;color:var(--ink);line-height:1.45;overflow-wrap:anywhere}',
      '.srs-phon{margin-top:5px;font-size:12.5px;font-weight:700;color:var(--coral-d);line-height:1.4}',
      '.srs-note{margin-top:8px;font-size:12px;font-weight:600;color:var(--ink-2);line-height:1.5}',
      '.srs-listen-row{display:flex;gap:6px;margin-top:9px}',
      '.srs-listen{flex:1;min-height:36px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-size:12px;font-weight:800;color:var(--ink-2)}',
      '.srs-grades{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:11px}',
      '.srs-grades button{min-height:50px;border-radius:16px;padding:6px 8px;font-size:13px;font-weight:800;line-height:1.25}',
      '.srs-grades button small{display:block;font-size:10.5px;font-weight:700;opacity:.8}',
      '.srs-ok{background:var(--green);color:#fff}',
      '.srs-no{background:var(--coral-soft);color:var(--coral-d);border:1px solid var(--coral-line)}',
      '.srs-panel{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px 14px 15px;text-align:center;box-shadow:var(--shadow)}',
      '.srs-panel .srs-mascot{width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:center 42%;background:#FDF2EC;border:2px solid #fff;box-shadow:0 8px 18px -12px rgba(21,36,63,.5)}',
      '.srs-panel h3{font-size:17px;font-weight:800;margin-top:8px;letter-spacing:-.02em}',
      '.srs-panel p{font-size:12.5px;color:var(--ink-2);font-weight:600;margin-top:5px;line-height:1.5}',
      '.srs-panel-actions{display:flex;flex-direction:column;gap:7px;margin-top:12px}',
      '.srs-panel-actions button{min-height:44px;border-radius:14px;font-weight:800;font-size:13px}',
      '.srs-p-link{background:var(--ink);color:#FFF4E8}',
      '.srs-p-ghost{background:var(--card);border:1px solid var(--line);color:var(--ink-2)}',
      '.srs-pro{background:linear-gradient(160deg,var(--ink) 0%,#24385E 100%);border-radius:22px;padding:14px;color:#FFF7EC;text-align:center}',
      '.srs-pro h3{font-size:14.5px;font-weight:800}',
      '.srs-pro p{font-size:11.5px;color:#C9D2E4;margin-top:3px;line-height:1.45}',
      '.srs-pro button{margin-top:9px;width:100%;height:42px;border-radius:13px;background:var(--coral-cta);color:#fff;font-weight:800;font-size:13px}',
      '.srs-up{background:var(--card);border:1px dashed var(--line);border-radius:18px;padding:10px 12px}',
      '.srs-up h4{font-size:12px;font-weight:800;color:var(--ink-2);margin:0 0 6px}',
      '.srs-up-row{display:flex;align-items:center;gap:7px;padding:5px 0;border-top:1px dashed var(--line);font-size:11.5px}',
      '.srs-up-row:first-of-type{border-top:0}',
      '.srs-up-date{flex:none;font-weight:800;color:var(--coral-d);white-space:nowrap}',
      '.srs-up-txt{flex:1;min-width:0;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.srs-hint{font-size:10.5px;color:var(--ink-3);font-weight:600;text-align:center;line-height:1.5}',
      '.mpq-srs-btn{display:block;width:100%;margin-top:8px;min-height:40px;border-radius:14px;border:1px solid #F2D79E;background:#FFF1D4;color:#94570B;font-size:12.5px;font-weight:800}',
      '.mpq-srs-btn[disabled]{opacity:.75;cursor:default}',
      '@media (min-width:900px){',
      '  .srs-stats{padding:4px 36px 12px;gap:10px;max-width:640px;margin:0 auto;width:100%}',
      '  .srs-card,.srs-panel,.srs-pro,.srs-up{max-width:640px;margin-left:auto;margin-right:auto;width:100%}',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── 드로어 마운트 ── */
  function mountView() {
    if ($('viewSrs')) { view = $('viewSrs'); return; }
    var host = $('srsMount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'srsMount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewSrs" class="pack culture-view srs-view" hidden aria-label="다시 만날 날 — SRS 오답노트">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="srsBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>🔁 다시 만날 날</b><span id="srsSubtitle">틀린 것만 1·3·7·14일 간격으로 다시 만나요</span></div>' +
          '<span class="free-chip" id="srsChip">오늘 0개</span>' +
        '</header>' +
        '<div class="srs-stats" id="srsStats"></div>' +
        '<div class="pack-scroll srs-scroll" id="srsScroll"></div>' +
      '</section>';
    view = $('viewSrs');
  }

  /* ── 세션 시작 ── */
  function startSession() {
    var due = dueList();
    var st = loadStore();
    ensureDaily(st);
    var remain = isPro() ? 9999 : Math.max(0, FREE_DAILY - (st.daily.count || 0));
    var ids = due.slice(0, remain).map(function (x) { return x.id; });
    session = {
      ids: ids, idx: 0, flipped: false,
      finished: ids.length === 0,
      limitHit: due.length > remain,
      doneOk: 0, doneNo: 0, dueAtStart: due.length
    };
  }

  function kindLabel(kind) {
    if (kind === 'quiz') return { cls: 'quiz', txt: '🎮 1분 퀴즈' };
    if (kind === 'tone') return { cls: 'tone', txt: '🌡️ 온도 퀴즈' };
    if (kind === 'vocab') return { cls: 'vocab', txt: '📚 필수 단어장' };
    return { cls: 'manual', txt: '📌 복습 담기' };
  }
  function nextIntervalText(item) {
    if (item.box < INTERVALS.length - 1) return '다음 +' + INTERVALS[item.box + 1] + '일';
    return '🌟 졸업';
  }

  function renderStats() {
    var box = $('srsStats');
    if (!box) return;
    var st = loadStore();
    ensureDaily(st);
    var due = dueCount(), up = upcomingCount(), master = masteredCount();
    box.innerHTML =
      '<div class="srs-stat due"><b>' + due + '</b><span>오늘 다시 만날 카드</span></div>' +
      '<div class="srs-stat"><b>' + up + '</b><span>대기 중</span></div>' +
      '<div class="srs-stat master"><b>' + master + '</b><span>🌟 마스터</span></div>';
    var chip = $('srsChip');
    if (chip) chip.textContent = '오늘 ' + due + '개';
    var sub = $('srsSubtitle');
    if (sub) sub.textContent = '틀린 것만 1 · 3 · 7 · 14일 간격 · 무료 하루 ' + FREE_DAILY + '장';
  }

  function speakCard(item, rate) {
    var txt = item && item.front;
    if (!txt) return;
    if (!window.MalPopTTS || typeof window.MalPopTTS.speak !== 'function') {
      T('이 기기에서는 소리를 재생할 수 없어요. 직접 소리 내어 읽어 보세요');
      return;
    }
    try {
      Promise.resolve(window.MalPopTTS.speak({ text: txt, lang: item.tts || 'en-US', rate: rate || 1.0, pitch: 1.03 }))
        .then(function (res) {
          if (res && !res.ok && !res.interrupted && typeof window.MalPopTTS.notifyFailure === 'function') window.MalPopTTS.notifyFailure(res);
        }).catch(function () {});
    } catch (e) { T('소리를 재생하지 못했어요'); }
  }

  function renderCard() {
    var sc = $('srsScroll');
    if (!sc) return;
    var st = loadStore();
    var item = st.items[session.ids[session.idx]];
    if (!item) { session.idx = session.ids.length; session.finished = true; return renderBody(); }
    var k = kindLabel(item.kind);
    var total = session.ids.length;
    var pct = Math.round((session.idx / Math.max(1, total)) * 100);
    var isCjk = /zh|ja/.test(String(item.tts || ''));
    var frontLang = String(item.tts || '').split('-')[0] || 'en';

    var html = '';
    html += '<article class="srs-card" id="srsCard">';
    html +=   '<div class="srs-card-top">';
    html +=     '<span class="srs-kind ' + k.cls + '">' + esc(k.txt) + '</span>';
    if (item.flag || item.langName) html += '<span class="srs-lang">' + esc((item.flag || '') + ' ' + (item.langName || '')) + '</span>';
    html +=     '<span class="srs-step">' + (session.idx + 1) + ' / ' + total + '</span>';
    html +=   '</div>';
    html +=   '<div class="srs-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>';
    if (item.context) html += '<p class="srs-ctx">' + esc(item.context) + '</p>';
    html +=   '<p class="srs-front' + (isCjk ? ' cjk' : '') + ' notranslate" translate="no" lang="' + esc(frontLang) + '">' + esc(item.front) + '</p>';
    if (!session.flipped) {
      html += '<button type="button" class="srs-flip" id="srsFlipBtn">👆 눌러서 뜻 보기</button>';
    } else {
      html += '<div class="srs-back" id="srsBack">';
      html +=   '<p class="srs-mean">' + esc(item.meaning || '—') + '</p>';
      if (item.phon) html += '<p class="srs-phon notranslate" translate="no">🔊 ' + esc(item.phon) + '</p>';
      html +=   '<div class="srs-listen-row">' +
                  '<button type="button" class="srs-listen" id="srsListen1" aria-label="보통 속도로 듣기">🔊 1.0x 듣기</button>' +
                  '<button type="button" class="srs-listen" id="srsListen08" aria-label="천천히 듣기">🐢 0.8x</button>' +
                '</div>';
      if (item.note) html += '<p class="srs-note">' + (item.kind === 'tone' ? '👃 ' : '💡 ') + esc(item.note) + '</p>';
      html += '</div>';
      html += '<div class="srs-grades" id="srsGrades">' +
                '<button type="button" class="srs-ok" id="srsOkBtn">😊 기억남<small>' + esc(nextIntervalText(item)) + '</small></button>' +
                '<button type="button" class="srs-no" id="srsNoBtn">😵 헷갈림<small>내일 다시</small></button>' +
              '</div>';
    }
    html += '</article>';
    sc.innerHTML = html;

    var flip = $('srsFlipBtn');
    if (flip) flip.addEventListener('click', function () { session.flipped = true; renderBody(); });
    var l1 = $('srsListen1'); if (l1) l1.addEventListener('click', function () { speakCard(item, 1.0); });
    var l8 = $('srsListen08'); if (l8) l8.addEventListener('click', function () { speakCard(item, 0.8); });
    var ok = $('srsOkBtn'); if (ok) ok.addEventListener('click', function () { onGrade(true); });
    var no = $('srsNoBtn'); if (no) no.addEventListener('click', function () { onGrade(false); });
  }

  function onGrade(correct) {
    var id = session.ids[session.idx];
    var before = loadStore().items[id];
    var after = grade(id, correct);
    if (!after) return;
    if (correct) session.doneOk++; else session.doneNo++;
    if (correct) {
      if (after.box >= MASTER_BOX) T('🌟 마스터! 이 카드는 14일 복습까지 통과했어요');
      else T('😊 기억남! 다음은 ' + fmtDateWd(after.due) + '에 다시 만나요');
    } else {
      T('😵 헷갈림 — 1일 리셋, 내일 다시 만나요');
    }
    session.idx++;
    session.flipped = false;
    if (session.idx >= session.ids.length) session.finished = true;
    renderBody();
  }

  function renderBody() {
    renderStats();
    var sc = $('srsScroll');
    if (!sc) return;

    var main = '';
    if (session && !session.finished && session.ids.length) {
      sc.innerHTML = '';
      renderCard();
      appendUpcoming(sc);
      appendHint(sc);
      return;
    }

    /* 완료 / 빈 큐 / 무료 한도 */
    var due = dueCount(), up = upcomingList();
    if (session && session.dueAtStart > 0 && (session.doneOk + session.doneNo) > 0) {
      main += '<div class="srs-panel">' +
        '<img class="srs-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="64" height="64">' +
        '<h3>🎉 오늘 다시 만난 카드 ' + (session.doneOk + session.doneNo) + '장 완료!</h3>' +
        '<p>😊 기억남 ' + session.doneOk + ' · 😵 헷갈림 ' + session.doneNo + '<br>' +
        (due > 0 ? '프로는 남은 ' + due + '장도 바로 복습할 수 있어요.' : (up.length ? '다음 복습은 ' + fmtDateWd(up[0].due) + '부터예요.' : '큐가 비었어요 — 오늘 틀린 문장을 담아 보세요!')) + '</p>' +
        '<div class="srs-panel-actions">' +
          '<button type="button" class="srs-p-link" id="srsGoTone">🌡️ 온도 퀴즈 풀기</button>' +
          '<button type="button" class="srs-p-ghost" id="srsGoQuiz">🎮 오늘의 1분 퀴즈</button>' +
        '</div>' +
      '</div>';
    } else if (due > 0 && session && session.limitHit && session.ids.length === 0) {
      main += '<div class="srs-panel">' +
        '<img class="srs-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="64" height="64">' +
        '<h3>오늘 무료 복습 ' + FREE_DAILY + '장을 다 했어요</h3>' +
        '<p>오늘 다시 만날 카드가 ' + due + '장 더 있어요.<br>내일 다시 만나거나, Pro로 무제한 복습해요.</p>' +
        '<div class="srs-panel-actions"><button type="button" class="srs-p-link" id="srsGoPro">👑 Pro로 무제한 복습하기</button></div>' +
      '</div>';
    } else {
      main += '<div class="srs-panel">' +
        '<img class="srs-mascot" src="assets/malpop-mascot.webp" alt="말팝 마스코트" width="64" height="64">' +
        '<h3>오늘 다시 만날 카드가 없어요</h3>' +
        '<p>' + (up.length
          ? '다음 복습은 <b>' + fmtDateWd(up[0].due) + '</b>부터 · 대기 중 ' + up.length + '장'
          : '퀴즈에서 틀리거나 <b>🔁 복습 담기</b>를 누르면<br>여기에 1·3·7·14일 간격으로 자동으로 모여요.') + '</p>' +
        '<div class="srs-panel-actions">' +
          '<button type="button" class="srs-p-link" id="srsGoTone">🌡️ 온도 퀴즈 풀기 — 틀리면 자동 등록</button>' +
          '<button type="button" class="srs-p-ghost" id="srsGoQuiz">🎮 오늘의 1분 퀴즈</button>' +
        '</div>' +
      '</div>';
    }

    if (session && session.limitHit && (session.doneOk + session.doneNo) > 0) {
      main += '<div class="srs-pro" id="srsProCard">' +
        '<h3>👑 Pro는 복습 무제한</h3>' +
        '<p>오늘 무료 복습 ' + FREE_DAILY + '장을 다 썼어요 · 남은 ' + due + '장 + 주간 복습 리포트</p>' +
        '<button type="button" id="srsProBtn">Pro 월 ₩9,900으로 무제한 열기</button>' +
      '</div>';
    }

    sc.innerHTML = main;
    var gt = $('srsGoTone'); if (gt) gt.addEventListener('click', function () { if (window.__malpopToneQuiz) window.__malpopToneQuiz.open(); });
    var gq = $('srsGoQuiz'); if (gq) gq.addEventListener('click', function () { if (typeof showQuiz === 'function') showQuiz(); });
    var gp = $('srsGoPro'); if (gp) gp.addEventListener('click', function () { openSrsPaywall(); });
    var pb = $('srsProBtn'); if (pb) pb.addEventListener('click', function () { openSrsPaywall(); });
    appendUpcoming(sc);
    appendHint(sc);
  }

  function appendUpcoming(sc) {
    var up = upcomingList();
    if (!up.length) return;
    var box = document.createElement('div');
    box.className = 'srs-up';
    var rows = '';
    for (var i = 0; i < Math.min(up.length, 5); i++) {
      var it = up[i];
      rows += '<div class="srs-up-row">' +
        '<span class="srs-up-date">' + esc(fmtDateWd(it.due).replace(/ \(.\)$/, '')) + '</span>' +
        '<span class="srs-up-txt notranslate" translate="no">' + esc(it.front) + '</span>' +
      '</div>';
    }
    if (up.length > 5) rows += '<p class="srs-hint" style="margin-top:5px">외 ' + (up.length - 5) + '장 더 있어요</p>';
    box.innerHTML = '<h4>📅 곧 다시 만날 카드 ' + up.length + '장</h4>' + rows;
    sc.appendChild(box);
  }

  function appendHint(sc) {
    var p = document.createElement('p');
    p.className = 'srs-hint';
    p.innerHTML = '간격: 1일 → 3일 → 7일 → 14일 → 🌟 · 맞히면 다음 단계, 헷갈리면 1일 리셋 · 무료 하루 ' + FREE_DAILY + '장 / Pro 무제한';
    sc.appendChild(p);
  }

  function openSrsPaywall() {
    if (typeof openPaywall === 'function') openPaywall('srs');
    else T('Pro에서 무제한으로 복습할 수 있어요');
  }

  /* ── 화면 열기/닫기 ── */
  function openSrs() {
    if (typeof stopTimer === 'function') stopTimer();
    if (typeof stopSpeech === 'function') stopSpeech();
    if (typeof stopListening === 'function') stopListening();
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    startSession();
    renderBody();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideSrs() {
    if (!view) return;
    view.hidden = true;
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
  }

  function wire() {
    var back = $('srsBackBtn');
    if (back) back.addEventListener('click', function () {
      hideSrs();
      if (typeof showHome === 'function') showHome();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideSrs();
        if (typeof showHome === 'function') showHome();
      }
    });
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideSrs(); return; }
        }
      });
      for (var i = 0; i < OTHER_VIEWS.length; i++) {
        var n = $(OTHER_VIEWS[i]);
        if (n) mo.observe(n, { attributes: true, attributeFilter: ['hidden'] });
      }
    }
  }

  /* ── 다른 모듈의 오답·복습 담기 이벤트 구독 ── */
  function hookEvents() {
    /* 🎮 1분 퀴즈: 틀린 문제 자동 등록 */
    document.addEventListener('malpop:quiz-answer', function (e) {
      var d = e && e.detail ? e.detail : null;
      if (!d || d.correct !== false || !d.card) return;
      var added = add(d.card, { wrong: true, from: 'quiz' });
      if (added) T('🔁 틀린 문장을 다시 만날 날에 담았어요 · 내일 다시 만나요');
    });
    /* 🎮 1분 퀴즈의 '🔁 복습 담기' 버튼 */
    document.addEventListener('malpop:quiz-review-add', function (e) {
      var d = e && e.detail ? e.detail : null;
      if (!d || !d.card) return;
      add(d.card, { wrong: false, from: 'manual' });
      T('🔁 다시 만날 날에 담았어요 · 내일부터 1·3·7·14일 간격');
    });
  }

  /* ── 초기화 ── */
  injectCss();
  mountView();
  wire();
  hookEvents();

  window.__malpopSrs = {
    STORE_KEY: STORE_KEY,
    INTERVALS: INTERVALS,
    FREE_DAILY: FREE_DAILY,
    add: add,
    grade: grade,
    has: function (id) { var st = loadStore(); return !!st.items[id] && st.items[id].box < MASTER_BOX; },
    dueCount: dueCount,
    upcomingCount: upcomingCount,
    masteredCount: masteredCount,
    dueList: dueList,
    upcomingList: upcomingList,
    open: openSrs,
    close: hideSrs,
    getState: function () {
      var st = loadStore();
      ensureDaily(st);
      return {
        due: dueCount(), upcoming: upcomingCount(), mastered: masteredCount(),
        dailyCount: st.daily.count || 0, dailyDate: st.daily.date,
        total: allItems(st).length,
        session: session ? {
          ids: session.ids.slice(), idx: session.idx, flipped: session.flipped,
          finished: session.finished, limitHit: session.limitHit,
          doneOk: session.doneOk, doneNo: session.doneNo, dueAtStart: session.dueAtStart
        } : null,
        isPro: isPro()
      };
    }
  };
})();
