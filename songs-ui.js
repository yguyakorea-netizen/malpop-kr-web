/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🎵 리듬 학습곡 30곡 플레이어 드로어 (v3.0 · 2026-12-27)
   · songs-data.js (window.MALPOP_SONGS) → 홈 #songsMount 자리에 접이식 드로어로 렌더
   · 접기/펼치기 · 언어 필터 · 재생/일시정지 · 진행바 탐색 · 가사(원문+해석) · 문장별 TTS · 자동 다음 곡
   · 홈 화면을 벗어나면 자동 일시정지 (vocab-ui.js · assets/vocab-illus/ 는 건드리지 않음)
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var D = window.MALPOP_SONGS;
  var mount = document.getElementById('songsMount');
  if (!D || !D.tracks || !D.tracks.length || !mount) return;

  var LS_OPEN = 'malpop_songs_open_v1';
  var tracks = D.tracks;
  var filter = 'all';
  var cur = -1;
  var expanded = -1;
  var isOpen = false;
  var ttsBtnActive = null;

  /* ── 스타일 주입 ── */
  (function injectCss() {
    if (document.getElementById('songsCss')) return;
    var css = ''
      + '.songs-drawer{margin-top:8px}'
      + '.songs-banner.quiz-banner{background:linear-gradient(120deg,#EEF1FF 0%,#FFFFFF 62%);border-color:#CBD6F7}'
      + '.songs-banner .qb-ico{background:#E5EAFF;color:#3F51B5}'
      + '.songs-banner .qb-badge.songs-badge{background:#3F51B5}'
      + '.songs-banner .songs-chev{transition:transform .18s ease;display:inline-block}'
      + '.songs-banner[aria-expanded="true"] .songs-chev{transform:rotate(90deg)}'
      + '.songs-panel{margin-top:8px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:10px;box-shadow:var(--shadow)}'
      + '.songs-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:0 0 8px}'
      + '.songs-tabs::-webkit-scrollbar{display:none}'
      + '.songs-tab{flex:none;display:inline-flex;align-items:center;gap:4px;padding:6px 10px;border-radius:999px;border:1px solid var(--line);background:#fff;font-size:12px;font-weight:700;color:var(--ink-2);white-space:nowrap}'
      + '.songs-tab b{font-weight:800;font-size:10.5px;opacity:.6}'
      + '.songs-tab.on{background:var(--ink);color:#FFF4E8;border-color:var(--ink)}'
      + '.songs-tab.on b{opacity:.8}'
      + '.songs-list{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}'
      + '.song-card{min-width:0;border:1px solid var(--line);border-radius:16px;background:#FFFDF8;padding:8px 10px;transition:border-color .15s ease,background .15s ease}'
      + '.song-card.playing{border-color:var(--coral-line);background:linear-gradient(120deg,#FFF3EC 0%,#FFFFFF 70%)}'
      + '.song-row{display:flex;align-items:center;gap:9px}'
      + '.song-play{flex:none;width:40px;height:40px;border-radius:50%;background:var(--coral-cta);color:#fff;font-size:15px;display:grid;place-items:center;line-height:1;box-shadow:0 6px 14px -8px rgba(201,62,41,.85)}'
      + '.song-play:active{transform:scale(.94)}'
      + '.song-card.playing .song-play{background:var(--ink)}'
      + '.song-meta{flex:1;min-width:0}'
      + '.song-kicker{display:flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.song-kicker .song-no{font-weight:800;color:var(--coral-d)}'
      + '.song-title{font-size:14px;font-weight:800;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}'
      + '.song-title small{font-size:11px;font-weight:700;color:var(--ink-3);margin-left:5px}'
      + '.song-desc{font-size:11px;color:var(--ink-2);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.song-lyric-btn{flex:none;font-size:11.5px;font-weight:800;color:var(--ink-2);background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 9px;line-height:1}'
      + '.song-lyric-btn[aria-expanded="true"]{background:var(--ink);color:#FFF4E8;border-color:var(--ink)}'
      + '.song-progress{display:flex;align-items:center;gap:8px;margin-top:7px;padding:0 2px}'
      + '.song-range{flex:1;min-width:0;height:20px;margin:0;accent-color:var(--coral);cursor:pointer}'
      + '.song-time{flex:none;font-size:10.5px;font-weight:700;color:var(--ink-3);font-variant-numeric:tabular-nums}'
      + '.song-lyrics{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);display:grid;gap:6px}'
      + '.song-sec{font-size:10px;font-weight:800;letter-spacing:.05em;color:var(--ink-3)}'
      + '.song-line{display:flex;align-items:flex-start;gap:6px}'
      + '.song-line-body{flex:1;min-width:0}'
      + '.song-line-t{display:block;font-size:13.5px;font-weight:700;color:var(--ink);line-height:1.35}'
      + '.song-line-ko{display:block;font-size:11.5px;color:var(--ink-2);font-weight:600;line-height:1.35}'
      + '.song-tts{flex:none;width:27px;height:27px;border-radius:50%;border:1px solid var(--line);background:#fff;font-size:12px;display:grid;place-items:center;line-height:1}'
      + '.song-tts:active{transform:scale(.94)}'
      + '.songs-foot{margin-top:8px;font-size:10.5px;color:var(--ink-3);text-align:center;font-weight:600}'
      + '@media (min-width:900px){.songs-list{grid-template-columns:repeat(2,minmax(0,1fr))}.songs-panel{padding:12px}}'
      + '@media (prefers-reduced-motion:reduce){.songs-banner .songs-chev,.song-card{transition:none}}';
    var st = document.createElement('style');
    st.id = 'songsCss';
    st.textContent = css;
    document.head.appendChild(st);
  })();

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
  }
  function langAttr(t) { return t.lang === 'zh' ? 'zh-CN' : t.lang; }
  function toastMsg(msg) {
    if (typeof window.toast === 'function') { try { window.toast(msg); return; } catch (e) {} }
    if (typeof toast === 'function') { try { toast(msg); return; } catch (e) {} }
  }
  function filtered() {
    var out = [];
    tracks.forEach(function (t, i) { if (filter === 'all' || t.lang === filter) out.push(i); });
    return out;
  }
  function totalCount(langId) {
    if (langId === 'all') return tracks.length;
    return tracks.filter(function (t) { return t.lang === langId; }).length;
  }

  /* ── DOM 구성 ── */
  mount.innerHTML = ''
    + '<div class="songs-drawer" id="songsDrawer">'
    + '  <button class="quiz-banner songs-banner" id="songsToggle" type="button" aria-expanded="false" aria-controls="songsPanel" aria-label="리듬 학습곡 30곡 플레이어 열기">'
    + '    <span class="qb-ico" aria-hidden="true">🎵</span>'
    + '    <span class="qb-txt">'
    + '      <b>리듬 학습곡 30곡 <span class="qb-badge songs-badge">10개국</span></b>'
    + '      <small id="songsToggleSub">25~30초 노래로 귀에 붙이는 회화 30곡 · 10개국</small>'
    + '    </span>'
    + '    <span class="qb-go songs-chev" aria-hidden="true">›</span>'
    + '  </button>'
    + '  <div class="songs-panel" id="songsPanel" hidden>'
    + '    <div class="songs-tabs" id="songsLangTabs" role="tablist" aria-label="리듬 학습곡 언어 선택"></div>'
    + '    <div class="songs-list" id="songsList"></div>'
    + '    <p class="songs-foot">25~30초 학습곡 30곡 · 10개국 (영어 4 · 일본어 3 · 중국어 3 · 스페인어 3 · 프랑스어 3 · 독일어 3 · 베트남어 3 · 태국어 3 · 인도네시아어 3 · 포르투갈어 2) · MP3 128kbps</p>'
    + '  </div>'
    + '</div>';

  var drawer = document.getElementById('songsDrawer');
  var banner = document.getElementById('songsToggle');
  var subEl = document.getElementById('songsToggleSub');
  var panel = document.getElementById('songsPanel');
  var tabsEl = document.getElementById('songsLangTabs');
  var listEl = document.getElementById('songsList');
  var SUB_DEFAULT = '25~30초 노래로 귀에 붙이는 회화 30곡 · 10개국';

  var audio = new Audio();
  audio.preload = 'none';

  /* ── 탭 ── */
  function renderTabs() {
    tabsEl.innerHTML = (D.langs || []).map(function (l) {
      return '<button class="songs-tab' + (l.id === filter ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (l.id === filter) + '" data-lang="' + esc(l.id) + '">'
        + '<span aria-hidden="true">' + l.flag + '</span>' + esc(l.name) + ' <b>' + totalCount(l.id) + '</b></button>';
    }).join('');
  }
  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.songs-tab');
    if (!b) return;
    filter = b.dataset.lang;
    renderTabs();
    renderList();
    syncUI();
  });

  /* ── 곡 카드 ── */
  function lyricsHTML(t) {
    var la = langAttr(t);
    var html = '';
    var prevSec = '';
    t.lyrics.forEach(function (ln, k) {
      if (ln.s !== prevSec) {
        prevSec = ln.s;
        html += '<div class="song-sec">' + (ln.s === 'chorus' ? '🔥 후렴 · Chorus' : '🎤 절 · Verse') + '</div>';
      }
      html += '<div class="song-line">'
        + '<div class="song-line-body">'
        + '<span class="song-line-t" lang="' + la + '" translate="no">' + esc(ln.t) + '</span>'
        + '<span class="song-line-ko" translate="no">' + esc(ln.ko) + '</span>'
        + '</div>'
        + '<button class="song-tts" type="button" data-act="tts" data-line="' + k + '" aria-label="' + esc(ln.t) + ' 듣기">🔊</button>'
        + '</div>';
    });
    return html;
  }

  function cardHTML(t, i) {
    return '<article class="song-card" data-i="' + i + '" data-lang="' + t.lang + '">'
      + '<div class="song-row">'
      + '<button class="song-play" type="button" data-act="play" aria-label="' + esc(t.title) + ' 재생">▶</button>'
      + '<div class="song-meta">'
      + '<div class="song-kicker"><span class="song-no">' + (t.no < 10 ? '0' + t.no : t.no) + '</span><span>' + t.flag + ' ' + esc(t.langKo) + '</span><span aria-hidden="true">·</span><span>' + esc(t.theme) + '</span></div>'
      + '<h3 class="song-title">' + esc(t.title) + '<small>' + fmt(t.seconds) + '</small></h3>'
      + '<p class="song-desc">' + esc(t.desc) + '</p>'
      + '</div>'
      + '<button class="song-lyric-btn" type="button" data-act="lyrics" aria-expanded="false" aria-label="' + esc(t.theme) + ' 가사 보기">가사</button>'
      + '</div>'
      + '<div class="song-progress" hidden>'
      + '<input class="song-range" type="range" min="0" max="1000" step="1" value="0" aria-label="' + esc(t.title) + ' 재생 위치">'
      + '<span class="song-time">0:00 / ' + fmt(t.seconds) + '</span>'
      + '</div>'
      + '<div class="song-lyrics" hidden>' + lyricsHTML(t) + '</div>'
      + '</article>';
  }

  function renderList() {
    ttsBtnActive = null;
    listEl.innerHTML = filtered().map(function (i) { return cardHTML(tracks[i], i); }).join('');
  }

  /* ── UI 동기화 ── */
  function curDur() {
    if (isFinite(audio.duration) && audio.duration > 0) return audio.duration;
    return cur >= 0 ? tracks[cur].seconds : 0;
  }

  function updateProgress() {
    if (cur < 0) return;
    var card = listEl.querySelector('.song-card[data-i="' + cur + '"]');
    if (!card) return;
    var r = card.querySelector('.song-range');
    var tm = card.querySelector('.song-time');
    var dur = curDur();
    var pos = audio.currentTime || 0;
    if (r && document.activeElement !== r) r.value = String(Math.max(0, Math.min(1000, Math.round(pos / (dur || 1) * 1000))));
    if (tm) tm.textContent = fmt(pos) + ' / ' + fmt(Math.round(dur));
  }

  function updateBannerSub() {
    if (!subEl) return;
    if (cur >= 0 && (!audio.paused || audio.currentTime > 0)) {
      var t = tracks[cur];
      subEl.textContent = (audio.paused ? '⏸ ' : '♪ ') + t.title + ' · ' + t.theme + ' — ' + fmt(audio.currentTime) + ' / ' + fmt(Math.round(curDur()));
      banner.classList.add('playing');
    } else {
      subEl.textContent = SUB_DEFAULT;
      banner.classList.remove('playing');
    }
  }

  function syncUI() {
    var cards = listEl.querySelectorAll('.song-card');
    for (var c = 0; c < cards.length; c++) {
      var card = cards[c];
      var i = Number(card.dataset.i);
      var isCur = i === cur;
      var playing = isCur && !audio.paused;
      card.classList.toggle('playing', isCur);
      var pb = card.querySelector('.song-play');
      if (pb) {
        pb.textContent = playing ? '⏸' : '▶';
        pb.setAttribute('aria-label', (playing ? '일시정지: ' : '재생: ') + tracks[i].title);
      }
      var prog = card.querySelector('.song-progress');
      if (prog) prog.hidden = !isCur;
      var ly = card.querySelector('.song-lyrics');
      var isExp = expanded === i;
      if (ly) ly.hidden = !isExp;
      var lb = card.querySelector('.song-lyric-btn');
      if (lb) {
        lb.setAttribute('aria-expanded', String(isExp));
        lb.textContent = isExp ? '닫기' : '가사';
        lb.setAttribute('aria-label', tracks[i].theme + (isExp ? ' 가사 닫기' : ' 가사 보기'));
      }
    }
    updateProgress();
    updateBannerSub();
  }

  /* ── 재생 제어 ── */
  function pauseTts() {
    if (window.MalPopTTS && typeof window.MalPopTTS.stop === 'function') { try { window.MalPopTTS.stop(); } catch (e) {} }
    if (ttsBtnActive) { ttsBtnActive.textContent = '🔊'; ttsBtnActive = null; }
  }

  function handlePlayErr(err) {
    if (err && err.name === 'AbortError') return;
    toastMsg('🎵 노래를 재생할 수 없어요. 잠시 후 다시 시도해 주세요');
    syncUI();
  }

  function playIndex(i) {
    if (i < 0 || i >= tracks.length) return;
    if (i === cur) { togglePlay(); return; }
    pauseTts();
    cur = i;
    expanded = i;
    audio.src = tracks[i].file;
    syncUI();
    try {
      var p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(handlePlayErr);
    } catch (e) { handlePlayErr(e); }
  }

  function togglePlay() {
    if (cur < 0) { var f = filtered(); playIndex(f.length ? f[0] : 0); return; }
    if (audio.paused) {
      pauseTts();
      if (audio.ended) { try { audio.currentTime = 0; } catch (e) {} }
      try {
        var p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(handlePlayErr);
      } catch (e) { handlePlayErr(e); }
    } else {
      audio.pause();
    }
  }

  function pausePlayback() {
    try { if (!audio.paused) audio.pause(); } catch (e) {}
    pauseTts();
  }

  function onEnded() {
    var list = filtered();
    var pos = list.indexOf(cur);
    if (pos >= 0 && pos < list.length - 1) {
      playIndex(list[pos + 1]);
    } else {
      try { audio.currentTime = 0; } catch (e) {}
      syncUI();
    }
  }

  audio.addEventListener('play', syncUI);
  audio.addEventListener('pause', syncUI);
  audio.addEventListener('timeupdate', function () { updateProgress(); updateBannerSub(); });
  audio.addEventListener('loadedmetadata', updateProgress);
  audio.addEventListener('ended', onEnded);
  audio.addEventListener('error', function () {
    if (cur < 0) return;
    toastMsg('🎵 노래를 불러오지 못했어요. 잠시 후 다시 시도해 주세요');
    syncUI();
  });

  /* ── 리스트 이벤트 (위임) ── */
  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var card = btn.closest('.song-card');
    if (!card) return;
    var i = Number(card.dataset.i);
    var act = btn.dataset.act;
    if (act === 'play') { playIndex(i); return; }
    if (act === 'lyrics') { expanded = expanded === i ? -1 : i; syncUI(); return; }
    if (act === 'tts') {
      var k = Number(btn.dataset.line);
      var ln = tracks[i].lyrics[k];
      if (!ln) return;
      if (!audio.paused) audio.pause();
      pauseTts();
      ttsBtnActive = btn;
      btn.textContent = '…';
      var done = function () { if (ttsBtnActive === btn) { btn.textContent = '🔊'; ttsBtnActive = null; } };
      if (window.MalPopTTS && typeof window.MalPopTTS.speak === 'function') {
        try {
          Promise.resolve(window.MalPopTTS.speak({ text: ln.t, lang: tracks[i].tts, rate: 0.95, pitch: 1.03 })).then(done).catch(done);
        } catch (err) { done(); }
      } else { done(); toastMsg('이 기기에서는 소리를 재생할 수 없어요'); }
    }
  });

  listEl.addEventListener('input', function (e) {
    var r = e.target.closest ? e.target.closest('.song-range') : null;
    if (!r) return;
    var card = r.closest('.song-card');
    if (!card) return;
    var i = Number(card.dataset.i);
    if (i !== cur) return;
    audio.currentTime = (Number(r.value) / 1000) * curDur();
    updateProgress();
  });
  listEl.addEventListener('change', function (e) {
    var r = e.target.closest ? e.target.closest('.song-range') : null;
    if (!r) return;
    updateProgress();
  });

  /* ── 접기/펼치기 ── */
  function setOpen(open) {
    isOpen = !!open;
    panel.hidden = !isOpen;
    banner.setAttribute('aria-expanded', String(isOpen));
    banner.setAttribute('aria-label', isOpen ? '리듬 학습곡 30곡 플레이어 접기' : '리듬 학습곡 30곡 플레이어 열기');
    try { localStorage.setItem(LS_OPEN, isOpen ? '1' : '0'); } catch (e) {}
    if (isOpen) syncUI();
  }
  banner.addEventListener('click', function () { setOpen(!isOpen); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !isOpen) return;
    var home = document.getElementById('viewHome');
    var pw = document.getElementById('paywall');
    if (home && home.hidden) return;
    if (pw && !pw.hidden) return;
    setOpen(false);
  });

  /* ── 홈 화면을 벗어나면 일시정지 ── */
  var homeEl = document.getElementById('viewHome');
  if (homeEl && typeof MutationObserver === 'function') {
    new MutationObserver(function () {
      if (homeEl.hidden) pausePlayback();
    }).observe(homeEl, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* ── 초기화 ── */
  try { isOpen = localStorage.getItem(LS_OPEN) === '1'; } catch (e) {}
  renderTabs();
  renderList();
  setOpen(isOpen);

  window.__malpopSongs = {
    tracks: tracks,
    open: function () { setOpen(true); },
    close: function () { setOpen(false); },
    toggle: function () { setOpen(!isOpen); },
    playIndex: playIndex,
    pause: pausePlayback,
    isOpen: function () { return isOpen; },
    getState: function () {
      return { cur: cur, filter: filter, expanded: expanded, open: isOpen, paused: audio.paused, currentTime: audio.currentTime, duration: curDur() };
    }
  };
})();
