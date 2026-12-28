/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🔖 저장한 표현 (찜) · v1.1
   · 스몰톡·패턴 카드의 ☆ 버튼으로 저장 → 홈 하단 '저장' 탭에서 모아 보기
   · localStorage.malpop_saved_v1 — [{ key, type:'line'|'pattern', lang, flag, langName, i, text, sub, ko, tag, tts }]
   · 로드 순서: index.html(인라인) → tts.js → data-*.js → patterns-*.js → saved.js → smalltalk.js → patterns-ui.js
   ═════════════════════════════════════════════════════════════ */
'use strict';

const SAVED_KEY = 'malpop_saved_v1';
const savedView = document.getElementById('viewSaved');
let savedItems = loadSaved();

function escSaved(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function loadSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter(x => x && x.key && x.text) : [];
  } catch (e) { return []; }
}
function persistSaved() {
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedItems)); } catch (e) {}
}
function isSaved(key) { return savedItems.some(x => x.key === key); }

function toggleSaved(item) {
  const idx = savedItems.findIndex(x => x.key === item.key);
  if (idx >= 0) {
    savedItems.splice(idx, 1);
    persistSaved();
    toast('저장을 뺐어요');
    renderSaved();
    return false;
  }
  savedItems.unshift(item);
  persistSaved();
  toast('저장했어요 · 저장 탭에서 모아봐요');
  renderSaved();
  /* 🔥 오늘의 3분 코스 — '복습/북마크 1회' 미션에 반영 (super-quest.js가 구독) */
  try { document.dispatchEvent(new CustomEvent('malpop:saved-added', { detail: { key: item.key, type: item.type, lang: item.lang, text: item.text } })); } catch (e) {}
  return true;
}
function removeSaved(key) {
  savedItems = savedItems.filter(x => x.key !== key);
  persistSaved();
}
function syncSaveButton(btn, key) {
  const on = isSaved(key);
  btn.classList.toggle('on', on);
  btn.textContent = on ? '★' : '☆';
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.setAttribute('aria-label', on ? '저장 해제' : '저장하기');
  btn.title = on ? '저장 해제' : '저장하기';
}
/* 카드(스몰톡·패턴)에 붙이는 ☆ 저장 버튼 */
function makeSaveButton(item) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'save-btn';
  syncSaveButton(b, item.key);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSaved(item);
    syncSaveButton(b, item.key);
  });
  return b;
}

function renderSaved() {
  const list = document.getElementById('savedList');
  if (!list) return;
  const sub = document.getElementById('savedSub');
  const navCnt = document.getElementById('navSavedCount');
  if (sub) sub.textContent = savedItems.length
    ? savedItems.length + '개 · 카드의 ☆로 더 모아보세요'
    : '카드의 ☆를 누르면 여기에 모여요';
  if (navCnt) {
    navCnt.textContent = savedItems.length ? String(savedItems.length) : '';
    navCnt.hidden = !savedItems.length;
  }
  list.innerHTML = '';
  if (!savedItems.length) {
    const empty = document.createElement('div');
    empty.className = 'saved-empty';
    empty.innerHTML = '<b>아직 저장한 표현이 없어요</b>스몰톡·패턴·단어 카드의 ☆를 누르면<br>여기에 차곡차곡 모여요.';
    list.appendChild(empty);
    return;
  }
  savedItems.forEach((it) => {
    const card = document.createElement('article');
    card.className = 'line-card saved-card';
    const top = document.createElement('div');
    top.className = 'lc-top';
    top.innerHTML = '<span class="lc-tag">' + escSaved((it.flag || '') + ' ' + (it.langName || '')) + '</span>' +
      '<span class="lc-mood m1">' + escSaved(it.type === 'pattern' ? '🎯 패턴' : (it.type === 'vocab' ? '📚 단어' : '🔥 ' + (it.tag || '스몰톡'))) + '</span>';
    card.appendChild(top);
    const main = document.createElement('p');
    main.className = 'saved-main';
    if (it.tts) main.setAttribute('lang', it.tts);
    main.textContent = it.text;
    card.appendChild(main);
    if (it.sub) {
      const s = document.createElement('p');
      s.className = 'saved-sub';
      s.textContent = it.sub;
      card.appendChild(s);
    }
    const ko = document.createElement('p');
    ko.className = 'lc-ko';
    ko.textContent = '“' + it.ko + '”';
    card.appendChild(ko);
    const acts = document.createElement('div');
    acts.className = 'lc-actions';
    const listen = document.createElement('button');
    listen.type = 'button';
    listen.className = 'act listen';
    listen.textContent = '🔊 듣기';
    listen.addEventListener('click', () => {
      listen.classList.add('playing');
      listen.textContent = '🔊 재생 중…';
      const done = (res) => {
        listen.classList.remove('playing');
        listen.textContent = '🔊 듣기';
        if (res && !res.ok && !res.interrupted && window.MalPopTTS) window.MalPopTTS.notifyFailure(res);
      };
      if (!window.MalPopTTS) { done({ ok: false, reason: 'no-engine' }); return; }
      window.MalPopTTS.speak({ text: it.text, lang: it.tts || 'en-US', rate: 1.0, pitch: 1.03 }).then(done);
    });
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'act remove';
    del.textContent = '빼기';
    del.addEventListener('click', () => {
      removeSaved(it.key);
      renderSaved();
      toast('저장을 뺐어요');
    });
    acts.appendChild(listen);
    acts.appendChild(del);
    card.appendChild(acts);
    list.appendChild(card);
  });
}

function openSaved() {
  if (typeof stopTimer === 'function') stopTimer();
  if (typeof stopSpeech === 'function') stopSpeech();
  if (typeof stopListening === 'function') stopListening();
  if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
  ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewQuiz'].forEach((id) => {
    const n = document.getElementById(id); if (n) n.hidden = true;
  });
  savedView.hidden = false;
  renderSaved();
  try { window.scrollTo(0, 0); } catch (e) {}
}

document.getElementById('savedBackBtn').addEventListener('click', () => {
  if (typeof showHome === 'function') showHome();
});

renderSaved();

window.__malpopSaved = {
  list: () => savedItems,
  isSaved: isSaved,
  toggleSaved: toggleSaved,
  removeSaved: removeSaved,
  openSaved: openSaved,
  renderSaved: renderSaved
};
