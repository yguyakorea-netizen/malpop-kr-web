/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 📱 9:16 여행 비상 배경화면 · emergency-wallpaper-ui.js (v1.0 · 2026-12-30)
   · 한국인 해외여행 맞춤 — 10개국(영어·일본어·중국어·스페인어·프랑스어·독일어·이탈리아어·타갈로그어·베트남어·포르투갈어)
   · 그 나라 실제 긴급전화(경찰 · 구급 · 소방) + 한국 영사콜센터(+82-2-3210-0404)
     + 도와주세요 / 병원 / 대사관 / 길 잃었어요 4문장 (현지어 + 한글 발음) + 3D 말팝이(assets/malpop-3d-handglobe-kr-256.webp)
   · 클라이언트 HTML5 <canvas> 1080×1920 PNG 즉시 미리보기 · 다운로드 · 공유 (서버 0원 · 업로드 없음)
   · 상단 28%는 잠금화면 시계 자리로 비워 둔다
   · 홈 배너 #wall916Banner → 드로어 #viewEmergencyWall (index.html 의 #wall916Mount)
   · 누구나 바로 사용 (Pro 잠금 없음) · 다른 화면이 열리면 MutationObserver로 자동으로 닫힌다
   · 공개 API: window.__malpopWall916 { open, hide, setLang, render, draw, getState, COUNTRIES }
   ═════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  var LS_LANG = 'malpop_kr_wall916_lang';
  var MASCOT_SRC = 'assets/malpop-3d-handglobe-kr-256.webp';
  var OTHER_VIEWS = ['viewHome', 'viewChat', 'viewPack', 'viewPatterns', 'viewVocab', 'viewSaved', 'viewQuiz', 'viewHumor', 'viewMistakes', 'viewTravelKit', 'viewBusinessPack', 'viewTone', 'viewSrs', 'viewToneQuiz', 'viewConnectors', 'viewDrama'];

  /* ── 10개국 데이터 (긴급번호는 각국 공식 번호 · 2026-12 확인) ── */
  var COUNTRIES = [
    {
      id: 'en', flag: '🇺🇸', langKo: '영어', nativeName: 'English', countryKo: '미국',
      kicker: 'USA · TRAVEL EMERGENCY', title: '미국 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '911' },
        { ko: '구급', en: 'Ambulance', num: '911' },
        { ko: '소방', en: 'Fire', num: '911' }
      ],
      phrases: [
        { ko: '도와주세요', native: 'Help me!', pron: '헬프 미!' },
        { ko: '병원', native: 'Where is the hospital?', pron: '웨어 이즈 더 하스피탈?' },
        { ko: '대사관', native: 'Could you call my embassy?', pron: '쿠쥬 콜 마이 엠버시?' },
        { ko: '길 잃었어요', native: "I'm lost.", pron: '아임 로스트.' }
      ]
    },
    {
      id: 'ja', flag: '🇯🇵', langKo: '일본어', nativeName: '日本語', countryKo: '일본',
      kicker: 'JAPAN · TRAVEL EMERGENCY', title: '일본 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '110' },
        { ko: '구급', en: 'Ambulance', num: '119' },
        { ko: '소방', en: 'Fire', num: '119' }
      ],
      phrases: [
        { ko: '도와주세요', native: '助けてください', pron: '다스케테 쿠다사이' },
        { ko: '병원', native: '一番近い病院はどこですか？', pron: '이치반 치카이 뵤오인 와 도코 데스카?' },
        { ko: '대사관', native: '大使館に連絡してもらえますか？', pron: '다이시칸 니 렌라쿠 시테 모라에마스카?' },
        { ko: '길 잃었어요', native: '道に迷いました', pron: '미치 니 마요이마시타' }
      ]
    },
    {
      id: 'zh', flag: '🇨🇳', langKo: '중국어', nativeName: '中文', countryKo: '중국',
      kicker: 'CHINA · TRAVEL EMERGENCY', title: '중국 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '110' },
        { ko: '구급', en: 'Ambulance', num: '120' },
        { ko: '소방', en: 'Fire', num: '119' }
      ],
      phrases: [
        { ko: '도와주세요', native: '请帮帮我！', pron: '칭 방방 워!' },
        { ko: '병원', native: '最近的医院在哪里？', pron: '쭈이찐 더 이위안 짜이 나리?' },
        { ko: '대사관', native: '能帮我联系大使馆吗？', pron: '넝 방 워 롄시 따스관 마?' },
        { ko: '길 잃었어요', native: '我迷路了', pron: '워 미루 러' }
      ]
    },
    {
      id: 'es', flag: '🇪🇸', langKo: '스페인어', nativeName: 'Español', countryKo: '스페인',
      kicker: 'ESPAÑA · TRAVEL EMERGENCY', title: '스페인 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '091' },
        { ko: '구급', en: 'Ambulance', num: '112' },
        { ko: '소방', en: 'Fire', num: '112' }
      ],
      phrases: [
        { ko: '도와주세요', native: '¡Socorro!', pron: '쏘꼬로!' },
        { ko: '병원', native: '¿Dónde está el hospital?', pron: '돈데 에스따 엘 오스삐딸?' },
        { ko: '대사관', native: '¿Dónde está la embajada?', pron: '돈데 에스따 라 엠바하따?' },
        { ko: '길 잃었어요', native: 'Me he perdido.', pron: '메 에 뻬르디도' }
      ]
    },
    {
      id: 'fr', flag: '🇫🇷', langKo: '프랑스어', nativeName: 'Français', countryKo: '프랑스',
      kicker: 'FRANCE · TRAVEL EMERGENCY', title: '프랑스 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '17' },
        { ko: '구급', en: 'Ambulance', num: '15' },
        { ko: '소방', en: 'Fire', num: '18' }
      ],
      phrases: [
        { ko: '도와주세요', native: 'Au secours !', pron: '오 쓰꾸르!' },
        { ko: '병원', native: "Où est l'hôpital ?", pron: '우 에 로삐딸?' },
        { ko: '대사관', native: "Où est l'ambassade ?", pron: '우 에 랑바사드?' },
        { ko: '길 잃었어요', native: 'Je suis perdu(e).', pron: '쥬 쒸 뻐르뒤' }
      ]
    },
    {
      id: 'de', flag: '🇩🇪', langKo: '독일어', nativeName: 'Deutsch', countryKo: '독일',
      kicker: 'GERMANY · TRAVEL EMERGENCY', title: '독일 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '110' },
        { ko: '구급', en: 'Ambulance', num: '112' },
        { ko: '소방', en: 'Fire', num: '112' }
      ],
      phrases: [
        { ko: '도와주세요', native: 'Hilfe!', pron: '힐페!' },
        { ko: '병원', native: 'Wo ist das Krankenhaus?', pron: '보 이스트 다스 크랑켄하우스?' },
        { ko: '대사관', native: 'Wo ist die Botschaft?', pron: '보 이스트 디 보트샤프트?' },
        { ko: '길 잃었어요', native: 'Ich habe mich verlaufen.', pron: '이히 하베 미히 페어라우펜' }
      ]
    },
    {
      id: 'it', flag: '🇮🇹', langKo: '이탈리아어', nativeName: 'Italiano', countryKo: '이탈리아',
      kicker: 'ITALIA · TRAVEL EMERGENCY', title: '이탈리아 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '113' },
        { ko: '구급', en: 'Ambulance', num: '118' },
        { ko: '소방', en: 'Fire', num: '115' }
      ],
      phrases: [
        { ko: '도와주세요', native: 'Aiuto!', pron: '아유토!' },
        { ko: '병원', native: "Dov'è l'ospedale?", pron: '도베 로스페달레?' },
        { ko: '대사관', native: "Dov'è l'ambasciata?", pron: '도베 람바샤타?' },
        { ko: '길 잃었어요', native: 'Mi sono perso/a.', pron: '미 소노 페르소/페르사' }
      ]
    },
    {
      id: 'tl', flag: '🇵🇭', langKo: '타갈로그어', nativeName: 'Filipino', countryKo: '필리핀',
      kicker: 'PHILIPPINES · TRAVEL EMERGENCY', title: '필리핀 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '911' },
        { ko: '구급', en: 'Ambulance', num: '911' },
        { ko: '소방', en: 'Fire', num: '911' }
      ],
      phrases: [
        { ko: '도와주세요', native: 'Tulong po!', pron: '뚤롱 포!' },
        { ko: '병원', native: 'Nasaan po ang ospital?', pron: '나사안 포 앙 오스피탈?' },
        { ko: '대사관', native: 'Nasaan po ang embahada?', pron: '나사안 포 앙 엠바하다?' },
        { ko: '길 잃었어요', native: 'Naligaw po ako.', pron: '날리가우 포 아코.' }
      ]
    },
    {
      id: 'vi', flag: '🇻🇳', langKo: '베트남어', nativeName: 'Tiếng Việt', countryKo: '베트남',
      kicker: 'VIETNAM · TRAVEL EMERGENCY', title: '베트남 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '113' },
        { ko: '구급', en: 'Ambulance', num: '115' },
        { ko: '소방', en: 'Fire', num: '114' }
      ],
      phrases: [
        { ko: '도와주세요', native: 'Giúp tôi với!', pron: '줍 또이 버이!' },
        { ko: '병원', native: 'Bệnh viện ở đâu?', pron: '벤 비엔 어 더우?' },
        { ko: '대사관', native: 'Đại sứ quán ở đâu?', pron: '다이 쓰 꽌 어 더우?' },
        { ko: '길 잃었어요', native: 'Tôi bị lạc đường.', pron: '또이 비 락 드엉' }
      ]
    },
    {
      id: 'pt', flag: '🇧🇷', langKo: '포르투갈어', nativeName: 'Português', countryKo: '브라질',
      kicker: 'BRASIL · TRAVEL EMERGENCY', title: '브라질 비상 연락처',
      emg: [
        { ko: '경찰', en: 'Police', num: '190' },
        { ko: '구급', en: 'Ambulance', num: '192' },
        { ko: '소방', en: 'Fire', num: '193' }
      ],
      phrases: [
        { ko: '도와주세요', native: 'Socorro!', pron: '쏘꼬후!' },
        { ko: '병원', native: 'Onde fica o hospital?', pron: '온지 삐까 우 오스삐타우?' },
        { ko: '대사관', native: 'Onde fica a embaixada?', pron: '온지 삐까 아 엠바이샤다?' },
        { ko: '길 잃었어요', native: 'Estou perdido/a.', pron: '에스또우 뻬르지두/뻬르지다' }
      ]
    }
  ];

  var CONSULAR = {
    label: '영사콜센터 · 24시간',
    sub: '한국어 영사 도움 · 통역 연결 (해외 어디서나)',
    num: '+82-2-3210-0404'
  };

  var WL_FONT = '"Pretendard","Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
  var ewLang = 'en';
  var ewImg = null, ewImgTried = false, ewLastUrl = null;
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
  function toast(msg) {
    try {
      if (window.__malpop && typeof window.__malpop.toast === 'function') { window.__malpop.toast(msg); return; }
    } catch (e) {}
    var st = $('ewStatus');
    if (st) st.textContent = msg;
  }

  /* ── CSS (index.html 은 건드리지 않고 한 번만 주입) ── */
  function injectCss() {
    if ($('ewStyle')) return;
    var st = document.createElement('style');
    st.id = 'ewStyle';
    st.textContent = [
      '#wall916Mount{display:block}',
      '.ew-view .pack-top{padding-bottom:6px}',
      '#ewLangTabs{flex-wrap:wrap;overflow-x:visible;row-gap:6px}',
      '#ewLangTabs .ctab{padding:7px 10px;font-size:12px}',
      '.ew-intro{display:flex;flex-direction:column;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:11px 13px;box-shadow:var(--shadow)}',
      '.ew-intro b{font-size:13.5px;font-weight:800;color:var(--ink);letter-spacing:-.01em}',
      '.ew-intro p{font-size:12px;color:var(--ink-2);line-height:1.5}',
      '.ew-intro p b{font-size:12px;color:var(--ink)}',
      '.ew-preview-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:12px;box-shadow:var(--shadow)}',
      '.ew-preview{width:100%;max-width:292px;height:auto;aspect-ratio:9/16;border-radius:16px;display:block;border:1px solid var(--line);background:#FBF5EA}',
      '.ew-preview-cap{font-size:11.5px;font-weight:700;color:var(--ink-3);text-align:center;line-height:1.4}',
      '.ew-actions{display:flex;flex-direction:column;gap:8px}',
      '.ew-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:11px 14px;border-radius:14px;font-size:14px;font-weight:800;text-align:center;line-height:1.3}',
      '.ew-btn:active{transform:scale(.985)}',
      '.ew-save{background:var(--coral-cta);color:#fff;box-shadow:0 8px 18px -12px rgba(201,62,41,.8)}',
      '.ew-share{background:var(--card);border:1px solid var(--line);color:var(--ink)}',
      '.ew-hint{font-size:11.5px;font-weight:600;color:var(--ink-3);line-height:1.5;padding:0 4px}',
      '.ew-status{font-size:12px;font-weight:800;color:var(--mint-ink);min-height:0}',
      '.ew-status:empty{display:none}',
      '.ew-facts{display:grid;gap:6px}',
      '.ew-fact{display:flex;gap:8px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:9px 11px}',
      '.ew-fact-ico{flex:none;font-size:16px;line-height:1.3}',
      '.ew-fact-txt{min-width:0;font-size:12px;color:var(--ink-2);line-height:1.45;overflow-wrap:anywhere}',
      '.ew-fact-txt b{color:var(--ink);font-weight:800}',
      '.ew-summary{font-size:12.5px;font-weight:800;color:var(--ink);line-height:1.45;background:var(--coral-soft);border:1px solid var(--coral-line);border-radius:14px;padding:9px 11px;overflow-wrap:anywhere}',
      '.quiz-banner.ew-banner{background:linear-gradient(120deg,#E6F6F8 0%,#FFFFFF 62%);border-color:#BDE0E6;margin-top:8px}',
      '.quiz-banner.ew-banner .qb-ico{background:#D8F0F4;color:#0E6473}',
      '.quiz-banner.ew-banner .qb-badge{background:#0E6473}',
      '.quiz-banner.ew-banner .qb-txt b{flex-wrap:wrap;white-space:normal;row-gap:2px}',
      '.quiz-banner.ew-banner .qb-txt small{white-space:normal;line-height:1.35}',
      '@media (min-width:900px){',
      '  .ew-intro p{font-size:12.5px}',
      '  #ewLangTabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px 8px;overflow-x:visible}',
      '  #ewLangTabs .ctab{justify-content:center;min-width:0;width:100%;overflow:hidden;font-size:12px;padding:8px 6px}',
      '  #ewScroll{grid-template-columns:minmax(0,360px) minmax(0,1fr);align-items:start;gap:12px 16px}',
      '  .ew-preview-wrap{grid-column:1;grid-row:1 / span 6}',
      '  .ew-preview{max-width:100%}',
      '  .ew-intro,.ew-summary,.ew-actions,.ew-status,.ew-hint,.ew-facts{grid-column:2}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 드로어 마운트: index.html 의 #wall916Mount 안에 #viewEmergencyWall ── */
  function mountView() {
    if ($('viewEmergencyWall')) { view = $('viewEmergencyWall'); return; }
    var host = $('wall916Mount');
    if (!host) {
      host = document.createElement('div');
      host.id = 'wall916Mount';
      var app = document.querySelector('.app') || document.body;
      app.appendChild(host);
    }
    host.innerHTML =
      '<section id="viewEmergencyWall" class="pack ew-view" hidden aria-label="9:16 여행 비상 배경화면">' +
        '<header class="pack-top">' +
          '<button type="button" class="icon-btn" id="ewBackBtn" aria-label="뒤로">←</button>' +
          '<div class="chat-title"><b>📱 9:16 여행 비상 배경화면</b><span id="ewSubtitle">10개국 · 1080×1920 PNG</span></div>' +
          '<span class="free-chip" id="ewChip">누구나 사용</span>' +
        '</header>' +
        '<div class="ctabs" id="ewLangTabs" role="tablist" aria-label="여행 국가·언어 선택"></div>' +
        '<div class="pack-scroll" id="ewScroll">' +
          '<div class="ew-intro">' +
            '<b>잠금화면에 띄워 두는 여행 비상 카드</b>' +
            '<p>그 나라 <b>경찰·구급·소방</b> 번호와 <b>영사콜센터 +82-2-3210-0404</b>, 현지어 4문장(한글 발음)을 넣어 <b>1080×1920 PNG</b>로 바로 저장해요. 위 28%는 잠금화면 시계 자리로 비었어요.</p>' +
          '</div>' +
          '<div class="ew-summary" id="ewSummary"></div>' +
          '<div class="ew-preview-wrap">' +
            '<img id="ewPreview" class="ew-preview" alt="9:16 여행 비상 배경화면 미리보기" width="540" height="960" decoding="async">' +
            '<span class="ew-preview-cap" id="ewPreviewCap">1080 × 1920 PNG 미리보기</span>' +
          '</div>' +
          '<div class="ew-actions">' +
            '<button type="button" class="ew-btn ew-save" id="ewDownload"><span aria-hidden="true">⬇️</span> <span id="ewDownloadTxt">9:16 배경화면 PNG 저장 · 1080×1920</span></button>' +
            '<button type="button" class="ew-btn ew-share" id="ewShare"><span aria-hidden="true">📤</span> 여행 친구에게 공유</button>' +
          '</div>' +
          '<p class="ew-status" id="ewStatus" role="status" aria-live="polite"></p>' +
          '<p class="ew-hint">1080 × 1920 PNG · 이 기기에서 바로 만들어요. 아무것도 업로드하지 않아요.</p>' +
          '<div class="ew-facts">' +
            '<div class="ew-fact"><span class="ew-fact-ico" aria-hidden="true">🚨</span><span class="ew-fact-txt"><b>그 나라 실제 긴급전화</b> — 경찰 · 구급 · 소방 번호를 크게</span></div>' +
            '<div class="ew-fact"><span class="ew-fact-ico" aria-hidden="true">🇰🇷</span><span class="ew-fact-txt"><b>영사콜센터 +82-2-3210-0404</b> — 24시간 한국어 영사 도움 · 통역</span></div>' +
            '<div class="ew-fact"><span class="ew-fact-ico" aria-hidden="true">💬</span><span class="ew-fact-txt"><b>도와주세요 · 병원 · 대사관 · 길 잃었어요</b> — 현지어 + 한글 발음</span></div>' +
            '<div class="ew-fact"><span class="ew-fact-ico" aria-hidden="true">🧊</span><span class="ew-fact-txt"><b>3D 말팝이</b> — 미니 지구본을 든 말팝이 워터마크 · kr.malpop.com</span></div>' +
          '</div>' +
          '<canvas id="ewCanvas" width="1080" height="1920" hidden></canvas>' +
        '</div>' +
      '</section>';
    view = $('viewEmergencyWall');
  }

  /* ── 홈 배너: 미드 배너 아래에 끼운다 ── */
  function mountBanner() {
    if ($('wall916Banner')) return;
    var home = $('viewHome');
    if (!home) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-banner ew-banner';
    btn.id = 'wall916Banner';
    btn.setAttribute('aria-label', '9:16 여행 비상 배경화면 열기');
    btn.innerHTML =
      '<span class="qb-ico" aria-hidden="true">📱</span>' +
      '<span class="qb-txt">' +
        '<b>9:16 여행 비상 배경화면 <span class="qb-badge">10개국</span></b>' +
        '<small>긴급전화 · 영사콜센터 0404 · 4문장 · 1080×1920 PNG</small>' +
      '</span>' +
      '<span class="qb-go" aria-hidden="true">›</span>';
    btn.addEventListener('click', openWall);
    var anchor = $('dramaBanner') || $('connectorsBanner') || $('businessPackBanner') || $('toneBanner') || $('travelKitBanner') || $('mistakesBanner') || $('humorBanner') || $('vocabBanner');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else home.insertBefore(btn, home.firstChild);
  }

  /* ── 국가·언어 칩 ── */
  function renderTabs() {
    var box = $('ewLangTabs');
    if (!box) return;
    var html = '';
    for (var i = 0; i < COUNTRIES.length; i++) {
      var c = COUNTRIES[i];
      var on = c.id === ewLang;
      html += '<button type="button" class="ctab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-ewlang="' + esc(c.id) + '" title="' + esc(c.langKo + ' · ' + c.countryKo) + '">' + esc(c.flag + ' ' + c.langKo) + '</button>';
    }
    box.innerHTML = html;
  }

  /* ── 캔버스 ── */
  function ewRR(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function loadMascot(cb) {
    if (ewImg || ewImgTried) { cb(); return; }
    ewImgTried = true;
    var img = new Image();
    img.onload = function () { ewImg = img; cb(); };
    img.onerror = function () { cb(); };
    img.src = MASCOT_SRC;
  }
  function draw() {
    var cv = $('ewCanvas');
    if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d');
    var W = 1080, H = 1920;
    var C = { bg: '#FBF5EA', ink: '#15243F', ink2: '#4A5870', ink3: '#5C6577', or: '#FF5E1A', orD: '#CE440B', card: '#FFFFFF', line: '#EFE5D3', oline: '#FFCBB4', sky: '#1F5FA8', skyBg: '#EAF2FD', skyLine: '#BFD7F5' };
    var D = countryById(ewLang);
    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    /* soft decorative glows (well below the top 28% clock zone) */
    ctx.fillStyle = 'rgba(255,94,26,.07)';
    ctx.beginPath(); ctx.arc(1010, 1500, 330, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(40, 1900, 220, 0, Math.PI * 2); ctx.fill();

    /* ── header (top 28% = 538px stays clear for the lock-screen clock) ── */
    try { ctx.letterSpacing = '4px'; } catch (e) {}
    ctx.fillStyle = C.or; ctx.font = '800 26px ' + WL_FONT; ctx.fillText(D.kicker, 84, 606);
    try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.fillStyle = C.ink; ctx.font = '800 74px ' + WL_FONT; ctx.fillText(D.title, 84, 692);
    ctx.fillStyle = C.or; ewRR(ctx, 84, 714, 128, 9, 5); ctx.fill();
    ctx.textAlign = 'right';
    ctx.fillStyle = C.ink3; ctx.font = '700 22px ' + WL_FONT; ctx.fillText(D.langKo + ' · ' + D.nativeName, 996, 606);
    ctx.textAlign = 'left';

    /* ── 3 emergency cards: police · ambulance · fire ── */
    var gap = 18, cw = (912 - gap * 2) / 3, cardY = 744, cardH = 176;
    D.emg.forEach(function (e, i) {
      var x = 84 + i * (cw + gap);
      ctx.fillStyle = C.card; ewRR(ctx, x, cardY, cw, cardH, 28); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.oline; ewRR(ctx, x, cardY, cw, cardH, 28); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.ink; ctx.font = '800 36px ' + WL_FONT; ctx.fillText(e.ko, x + 26, cardY + 58);
      ctx.fillStyle = C.ink2; ctx.font = '700 22px ' + WL_FONT; ctx.fillText(e.en, x + 26, cardY + 90);
      ctx.fillStyle = C.orD; ctx.font = '800 84px ' + WL_FONT; ctx.fillText(e.num, x + 24, cardY + 160);
    });

    /* ── Korean consular call center (24h) ── */
    var cy = 940, ch = 158;
    ctx.fillStyle = C.skyBg; ewRR(ctx, 84, cy, 912, ch, 28); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = C.skyLine; ewRR(ctx, 84, cy, 912, ch, 28); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = C.sky; ctx.font = '800 30px ' + WL_FONT; ctx.fillText(CONSULAR.label, 114, cy + 44);
    ctx.fillStyle = C.ink2; ctx.font = '700 22px ' + WL_FONT; ctx.fillText(CONSULAR.sub, 114, cy + 76);
    var cnumSize = 56;
    ctx.font = '800 ' + cnumSize + 'px ' + WL_FONT;
    var cw0 = ctx.measureText(CONSULAR.num).width;
    if (cw0 > 912 - 60) { cnumSize = Math.max(36, Math.floor(cnumSize * (912 - 60) / cw0)); ctx.font = '800 ' + cnumSize + 'px ' + WL_FONT; }
    ctx.fillStyle = C.sky; ctx.fillText(CONSULAR.num, 114, cy + 140);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.sky; ctx.font = '800 24px ' + WL_FONT; ctx.fillText('KOREA', 966, cy + 44);
    ctx.textAlign = 'left';

    /* ── phrases: please show this ── */
    ctx.fillStyle = C.ink; ctx.font = '800 32px ' + WL_FONT; ctx.fillText('이 화면을 보여 주세요', 84, 1148);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.or; ctx.font = '800 18px ' + WL_FONT; ctx.fillText('PLEASE SHOW THIS', 996, 1148);
    ctx.textAlign = 'left';

    var ptop = 1166, ph = 128, pgap = 10;
    D.phrases.forEach(function (p, i) {
      var y = ptop + i * (ph + pgap);
      ctx.fillStyle = C.card; ewRR(ctx, 84, y, 912, ph, 24); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.line; ewRR(ctx, 84, y, 912, ph, 24); ctx.stroke();
      ctx.fillStyle = C.orD; ewRR(ctx, 102, y + 20, 10, ph - 40, 5); ctx.fill();
      ctx.fillStyle = C.orD; ctx.font = '800 24px ' + WL_FONT; ctx.fillText(p.ko, 126, y + 32);
      var size = 48, maxW = 912 - 100;
      ctx.font = '800 ' + size + 'px ' + WL_FONT;
      var w0 = ctx.measureText(p.native).width;
      if (w0 > maxW) { size = Math.max(26, Math.floor(size * maxW / w0)); ctx.font = '800 ' + size + 'px ' + WL_FONT; }
      ctx.fillStyle = C.ink; ctx.fillText(p.native, 126, y + 82);
      var psize = 24;
      ctx.font = '600 ' + psize + 'px ' + WL_FONT;
      var w1 = ctx.measureText(p.pron).width;
      if (w1 > maxW) { psize = Math.max(18, Math.floor(psize * maxW / w1)); ctx.font = '600 ' + psize + 'px ' + WL_FONT; }
      ctx.fillStyle = C.ink2; ctx.fillText(p.pron, 126, y + 114);
    });

    /* ── bottom watermark: 3D Malpopi (mini globe) + kr.malpop.com ── */
    ctx.fillStyle = C.line; ctx.fillRect(84, 1718, 912, 3);
    if (ewImg) {
      ctx.save();
      ewRR(ctx, 84, 1736, 92, 92, 26); ctx.clip();
      ctx.drawImage(ewImg, 84, 1736, 92, 92);
      ctx.restore();
      ctx.lineWidth = 3; ctx.strokeStyle = C.oline; ewRR(ctx, 84, 1736, 92, 92, 26); ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = C.ink; ctx.font = '800 36px ' + WL_FONT; ctx.fillText('MalPop 말팝', 194, 1782);
    ctx.fillStyle = C.orD; ctx.font = '800 28px ' + WL_FONT; ctx.fillText('kr.malpop.com', 194, 1822);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ink3; ctx.font = '700 22px ' + WL_FONT; ctx.fillText('Share with your travel buddy · kr.malpop.com', 540, 1882);
    ctx.restore();
    return cv.toDataURL('image/png');
  }

  function renderPreview() {
    var cv = $('ewCanvas');
    if (!cv) return null;
    ewLastUrl = null;
    try { ewLastUrl = draw(); } catch (e) { ewLastUrl = null; }
    var img = $('ewPreview');
    if (img && ewLastUrl) img.src = ewLastUrl;
    return ewLastUrl;
  }

  function renderWall() {
    var D = countryById(ewLang);
    renderTabs();
    var sum = $('ewSummary');
    if (sum) {
      var em = D.emg.map(function (e) { return e.ko + ' ' + e.num; }).join(' · ');
      sum.textContent = D.flag + ' ' + D.countryKo + ' (' + D.langKo + ') — ' + em + ' · 영사콜센터 ' + CONSULAR.num;
    }
    var sub = $('ewSubtitle');
    if (sub) sub.textContent = D.flag + ' ' + D.langKo + ' · 1080×1920 PNG';
    var cap = $('ewPreviewCap');
    if (cap) cap.textContent = D.countryKo + ' ' + D.langKo + ' · 1080 × 1920 PNG 미리보기';
    var dtxt = $('ewDownloadTxt');
    if (dtxt) dtxt.textContent = D.countryKo + ' 9:16 배경화면 PNG 저장 · 1080×1920';
    renderPreview();
    try { localStorage.setItem(LS_LANG, ewLang); } catch (e) {}
  }

  function fileName() {
    var D = countryById(ewLang);
    var nm = { en: 'usa', ja: 'japan', zh: 'china', es: 'spain', fr: 'france', de: 'germany', it: 'italy', tl: 'philippines', vi: 'vietnam', pt: 'brazil' }[D.id] || D.id;
    return 'malpop-kr-' + nm + '-emergency-wallpaper.png';
  }

  function download() {
    var url = renderPreview();
    if (!url) { toast('배경화면 이미지를 만들지 못했어요. 다른 브라우저로 시도해 주세요.'); return false; }
    var a = document.createElement('a');
    a.href = url; a.download = fileName();
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    var st = $('ewStatus');
    if (st) st.textContent = '저장했어요 — ' + fileName();
    toast('배경화면 PNG를 저장했어요');
    return true;
  }

  function share() {
    var url = renderPreview();
    if (!url) { download(); return; }
    var D = countryById(ewLang);
    var fname = fileName();
    try {
      var bin = atob(url.split(',')[1]), len = bin.length, arr = new Uint8Array(len);
      for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
      var file = new File([arr], fname, { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'MalPop 말팝 — ' + D.countryKo + ' 여행 비상 배경화면', text: 'Share with your travel buddy · kr.malpop.com' })
          .then(function () { var st = $('ewStatus'); if (st) st.textContent = '공유창을 열었어요.'; })
          .catch(function (err) { if (!err || err.name !== 'AbortError') download(); });
        return;
      }
      if (navigator.share) {
        navigator.share({ title: 'MalPop 말팝 — ' + D.countryKo + ' 여행 비상 배경화면', text: 'Share with your travel buddy · kr.malpop.com', url: 'https://kr.malpop.com/' })
          .catch(function (err) { if (!err || err.name !== 'AbortError') download(); });
        return;
      }
    } catch (e) {}
    download();
  }

  /* ── 화면 열기/닫기 ── */
  function openWall() {
    if (typeof stopTimer === 'function') stopTimer();
    if (typeof stopSpeech === 'function') stopSpeech();
    if (typeof stopListening === 'function') stopListening();
    if (typeof stopPackRec === 'function') { try { stopPackRec(); } catch (e) {} }
    if (window.MalPopTTS) { try { window.MalPopTTS.stop(); } catch (e) {} }
    for (var i = 0; i < OTHER_VIEWS.length; i++) {
      var n = $(OTHER_VIEWS[i]); if (n) n.hidden = true;
    }
    view.hidden = false;
    renderWall();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function hideWall() {
    if (!view) return;
    view.hidden = true;
  }

  function wire() {
    var back = $('ewBackBtn');
    if (back) back.addEventListener('click', function () {
      hideWall();
      if (typeof showHome === 'function') showHome();
    });
    var tabs = $('ewLangTabs');
    if (tabs) tabs.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('.ctab') : null;
      if (!b) return;
      var v = b.getAttribute('data-ewlang');
      if (!v || v === ewLang) return;
      ewLang = v;
      var st = $('ewStatus'); if (st) st.textContent = '';
      renderWall();
    });
    var dl = $('ewDownload');
    if (dl) dl.addEventListener('click', function () { download(); });
    var sh = $('ewShare');
    if (sh) sh.addEventListener('click', function () { share(); });

    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (view && !view.hidden) {
        var pw = $('paywall');
        if (pw && !pw.hidden) return;
        hideWall();
        if (typeof showHome === 'function') showHome();
      }
    });

    /* 다른 화면이 열리면 드로어를 자동으로 닫는다 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (!view || view.hidden) return;
        for (var i = 0; i < OTHER_VIEWS.length; i++) {
          var n = $(OTHER_VIEWS[i]);
          if (n && !n.hidden) { hideWall(); return; }
        }
      });
      for (var i = 0; i < OTHER_VIEWS.length; i++) {
        var n = $(OTHER_VIEWS[i]);
        if (n) mo.observe(n, { attributes: true, attributeFilter: ['hidden'] });
      }
    }
  }

  /* ── 초기화 ── */
  try {
    var saved = localStorage.getItem(LS_LANG);
    if (saved && countryById(saved).id === saved) ewLang = saved;
  } catch (e) {}

  injectCss();
  mountView();
  mountBanner();
  wire();
  loadMascot(function () { if (view && !view.hidden) renderPreview(); });

  window.__malpopWall916 = {
    COUNTRIES: COUNTRIES,
    CONSULAR: CONSULAR,
    open: openWall,
    hide: hideWall,
    setLang: function (id) {
      if (id && countryById(id).id === id) { ewLang = id; renderWall(); }
    },
    render: renderWall,
    draw: draw,
    download: download,
    share: share,
    getState: function () { return { lang: ewLang, country: countryById(ewLang).countryKo, lastUrlLen: (ewLastUrl || '').length, mascotLoaded: !!ewImg }; }
  };
})();
