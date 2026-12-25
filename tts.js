/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🔊 음성 재생 브리지 (v1.5 web — v1.3 MP3-first + v1.4 10개 언어 + v1.5 32 MP3)
   재생 우선순위
     1) 내장 MP3 (assets/audio/free/*.mp3, 32개) — 10개 언어(EN·中文·日本語·ES·VI·TH·FR·DE·ID·PT)
        무료 체험 스몰톡 30개 + 💘 플러팅 2개. 모든 언어가 첫 3개 무료 카드를 MP3로 재생.
        · HTMLAudioElement + playbackRate 로 1.0x / 0.75x (음높이는 그대로)
     2) Capacitor 네이티브 TTS (Android WebView) — @capacitor-community/text-to-speech
     3) Web Speech API speechSynthesis — 데스크톱/브라우저 미리보기
        · Chrome 은 첫 클릭 때 getVoices() 가 [] 일 수 있어 voiceschanged/폴링으로
          잠깐 기다린 뒤 재생한다(곧바로 no-engine 으로 단정하지 않음).
     4) 엔진이 없거나 실패하면 가짜 대기 없이 즉시 결과를 돌려주고 호출부가 toast 로 안내.
   · 지원 언어 코드: en-US · zh-CN · ja-JP · es-ES · vi-VN · th-TH · fr-FR · de-DE · id-ID · pt-BR · ko-KR
   · MalPopTTS.speak(opts) → Promise<{ ok, engine:'audio'|'native'|'web'|'none', reason?, interrupted? }>
   · MalPopTTS.stop() / notifyFailure(res) / messageFor(res) / hasAudio(lang, text) / audioUrl(lang, text)
   · window.MALPOP_AUDIO_MAP["<tts lang>|<정리된 문장>"] = "assets/audio/free/....mp3"
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  let seq = 0;
  let active = null; // 현재 재생 중인 요청 { seq, engine, settled, guard, resolve, waitCleanup }
  let audioEl = null; // 현재 재생 중인 내장 MP3 엘리먼트
  let lastFail = { at: 0, msg: '' };
  const LANG_KO = { en: '영어', zh: '중국어', ja: '일본어', ko: '한국어', es: '스페인어', vi: '베트남어', th: '태국어', fr: '프랑스어', de: '독일어', id: '인도네시아어', pt: '포르투갈어' };

  /* ── 1) 내장 MP3 매핑 ── 키 = "<tts lang>|<정리된 문장 텍스트>" */
  window.MALPOP_AUDIO_MAP = {
    "en-US|Love your energy — where are you visiting from?": "assets/audio/free/en-01.mp3",
    "en-US|I'm stealing that idea for my next trip!": "assets/audio/free/en-02.mp3",
    "en-US|I'm terrible at dating apps, so I'm trying old-fashioned eye contact — hi.": "assets/audio/free/en-03.mp3",
    "zh-CN|你好，很高兴认识你！": "assets/audio/free/zh-01.mp3",
    "zh-CN|我一天吃了三碗面，我已经是半个中国人了！": "assets/audio/free/zh-02.mp3",
    "zh-CN|你的笑容比风景还好看。": "assets/audio/free/zh-03.mp3",
    "ja-JP|はじめまして！韓国から来ました。": "assets/audio/free/ja-01.mp3",
    "ja-JP|日本語はまだ赤ちゃんレベルです。でも「おいしい」だけは達人です！": "assets/audio/free/ja-02.mp3",
    "ja-JP|日本の景色もきれいですが、あなたの笑顔が一番ですね。": "assets/audio/free/ja-03.mp3",
    "es-ES|¡Hola! ¿Qué tal?": "assets/audio/free/es-01.mp3",
    "es-ES|Buenos días.": "assets/audio/free/es-02.mp3",
    "es-ES|Buenas tardes.": "assets/audio/free/es-03.mp3",
    "vi-VN|Xin chào!": "assets/audio/free/vi-01.mp3",
    "vi-VN|Chào buổi sáng.": "assets/audio/free/vi-02.mp3",
    "vi-VN|Bạn có khỏe không?": "assets/audio/free/vi-03.mp3",
    "th-TH|สวัสดีครับ/ค่ะ": "assets/audio/free/th-01.mp3",
    "th-TH|สบายดีไหม": "assets/audio/free/th-02.mp3",
    "th-TH|สบายดี ขอบคุณ": "assets/audio/free/th-03.mp3",
    "fr-FR|Bonjour !": "assets/audio/free/fr-01.mp3",
    "fr-FR|Bonsoir !": "assets/audio/free/fr-02.mp3",
    "fr-FR|Salut !": "assets/audio/free/fr-03.mp3",
    "de-DE|Hallo! Wie geht's?": "assets/audio/free/de-01.mp3",
    "de-DE|Guten Morgen.": "assets/audio/free/de-02.mp3",
    "de-DE|Guten Tag.": "assets/audio/free/de-03.mp3",
    "id-ID|Halo! Apa kabar?": "assets/audio/free/id-01.mp3",
    "id-ID|Selamat pagi.": "assets/audio/free/id-02.mp3",
    "id-ID|Selamat siang.": "assets/audio/free/id-03.mp3",
    "pt-BR|Oi! Tudo bem?": "assets/audio/free/pt-01.mp3",
    "pt-BR|Bom dia.": "assets/audio/free/pt-02.mp3",
    "pt-BR|Boa tarde.": "assets/audio/free/pt-03.mp3",
    "en-US|You've got a great smile — is the weather always this warm here?": "assets/audio/free/en-flirt-02.mp3",
    "en-US|No pressure, but if you're free this weekend, I'd love a local's tour.": "assets/audio/free/en-flirt-03.mp3"
  };

  /* 언어 기본 코드(en·zh·ja…) → { 정리된 문장: 경로 } 인덱스 */
  const AUDIO_INDEX = {};
  Object.keys(window.MALPOP_AUDIO_MAP).forEach(function (k) {
    const i = k.indexOf('|');
    if (i < 0) return;
    const base = k.slice(0, i).toLowerCase().split(/[-_]/)[0];
    const text = k.slice(i + 1);
    if (!AUDIO_INDEX[base]) AUDIO_INDEX[base] = Object.create(null);
    AUDIO_INDEX[base][text] = window.MALPOP_AUDIO_MAP[k];
  });

  function cleanText(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{27BF}\u{FE0F}]/gu, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function audioFor(lang, text) {
    const base = String(lang || 'en').split(/[-_]/)[0].toLowerCase();
    const bucket = AUDIO_INDEX[base];
    if (!bucket) return '';
    const t1 = String(text == null ? '' : text);
    if (bucket[t1]) return bucket[t1];
    const t2 = cleanText(t1);
    if (bucket[t2]) return bucket[t2];
    const t3 = t2.replace(/\s+/g, ' ').trim();
    return bucket[t3] || '';
  }
  function resolveAudioUrl(path) {
    if (!path) return '';
    try { return new URL(path, document.baseURI).href; } catch (e) { return path; }
  }

  function nativeTTS() {
    const C = window.Capacitor;
    if (!C) return null;
    if (typeof C.isNativePlatform === 'function' && !C.isNativePlatform()) return null;
    if (C.Plugins && C.Plugins.TextToSpeech && typeof C.Plugins.TextToSpeech.speak === 'function') return C.Plugins.TextToSpeech;
    return null;
  }
  function webSynth() {
    return (typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined')
      ? window.speechSynthesis : null;
  }
  function safeVoices(synth) {
    try { return (synth && synth.getVoices && synth.getVoices()) || []; } catch (e) { return []; }
  }
  function pickVoice(synth, voices, lang) {
    if (!voices || !voices.length) return null;
    const tag = String(lang || 'en-US').replace('_', '-');
    const base = tag.split('-')[0].toLowerCase();
    if (base === 'zh') return voices.find(v => /zh[-_]CN/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang)) || null;
    if (base === 'ja') return voices.find(v => /ja[-_]JP/i.test(v.lang)) || voices.find(v => /^ja/i.test(v.lang)) || null;
    if (base === 'ko') return voices.find(v => /ko[-_]KR/i.test(v.lang)) || voices.find(v => /^ko/i.test(v.lang)) || null;
    if (base === 'es') return voices.find(v => /es[-_]ES/i.test(v.lang)) || voices.find(v => /es[-_]MX/i.test(v.lang)) || voices.find(v => /^es/i.test(v.lang)) || null;
    if (base === 'vi') return voices.find(v => /vi[-_]VN/i.test(v.lang)) || voices.find(v => /^vi/i.test(v.lang)) || null;
    if (base === 'th') return voices.find(v => /th[-_]TH/i.test(v.lang)) || voices.find(v => /^th/i.test(v.lang)) || null;
    if (base === 'fr') return voices.find(v => /fr[-_]FR/i.test(v.lang)) || voices.find(v => /^fr/i.test(v.lang)) || null;
    if (base === 'de') return voices.find(v => /de[-_]DE/i.test(v.lang)) || voices.find(v => /^de/i.test(v.lang)) || null;
    if (base === 'id') return voices.find(v => /id[-_]ID/i.test(v.lang)) || voices.find(v => /^id/i.test(v.lang)) || null;
    if (base === 'pt') return voices.find(v => /pt[-_]BR/i.test(v.lang)) || voices.find(v => /pt[-_]PT/i.test(v.lang)) || voices.find(v => /^pt/i.test(v.lang)) || null;
    if (base === 'en' && /GB/i.test(tag)) return voices.find(v => /en[-_]GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)) || null;
    if (base === 'en') {
      const us = voices.filter(v => /en[-_]US/i.test(v.lang));
      return us.find(v => /female|Samantha|Jenny|Google US English|Zira|Aria/i.test(v.name)) || us[0] || voices.find(v => /^en/i.test(v.lang)) || null;
    }
    return voices.find(v => v.lang && v.lang.toLowerCase().indexOf(base) === 0) || null;
  }

  function settle(entry, res) {
    if (entry.settled) return;
    entry.settled = true;
    clearTimeout(entry.guard);
    if (entry.waitCleanup) { try { entry.waitCleanup(); } catch (e) {} entry.waitCleanup = null; }
    if (active === entry) active = null;
    entry.resolve(res);
  }

  function stopAudio() {
    const el = audioEl;
    audioEl = null;
    if (!el) return;
    try {
      el.onended = null; el.onerror = null; el.onplaying = null; el.onloadedmetadata = null;
      el.pause();
      el.currentTime = 0;
    } catch (e) {}
  }

  /* 지금 재생 중인 소리를 즉시 멈춘다. 재생 중이던 요청의 Promise는 interrupted로 정리된다. */
  function stop() {
    if (active) {
      const a = active;
      settle(a, { ok: false, interrupted: true, reason: 'stop', engine: a.engine });
    }
    stopAudio();
    const tts = nativeTTS();
    if (tts && typeof tts.stop === 'function') { try { Promise.resolve(tts.stop()).catch(function () {}); } catch (e) {} }
    const s = webSynth();
    if (s) { try { s.cancel(); } catch (e) {} }
  }

  /* ── 1) 내장 MP3 재생. 실패하면 onFail() 로 다음 엔진(native/web)에 넘긴다. ── */
  function playAudio(entry, url, lang, rate, onFail) {
    entry.engine = 'audio';
    let el;
    try { el = new Audio(); } catch (e) { onFail(); return; }
    let done = false;
    const cleanup = function () {
      el.onended = null; el.onerror = null; el.onloadedmetadata = null;
      if (audioEl === el) audioEl = null;
      clearTimeout(entry.guard);
    };
    const fail = function () {
      if (done) return;
      done = true;
      cleanup();
      try { el.pause(); } catch (e) {}
      if (entry.settled) return;
      onFail();
    };
    el.preload = 'auto';
    el.src = url;
    try { el.playbackRate = rate; } catch (e) {}
    audioEl = el;
    el.onloadedmetadata = function () {
      /* 길이를 알게 되면 안전 가드를 실제 길이에 맞춘다(0.75x면 그만큼 길어짐) */
      const dur = (isFinite(el.duration) && el.duration > 0) ? el.duration : 0;
      if (!dur) return;
      clearTimeout(entry.guard);
      entry.guard = setTimeout(function () {
        if (entry.settled || done) return;
        done = true; cleanup();
        settle(entry, { ok: true, engine: 'audio', lang: lang, timedOut: true });
      }, Math.round(dur * 1000 / rate) + 4000);
    };
    el.onended = function () {
      if (done) return;
      done = true;
      cleanup();
      settle(entry, { ok: true, engine: 'audio', lang: lang });
    };
    el.onerror = function () { fail(); };
    entry.guard = setTimeout(function () { fail(); }, 12000); /* 로딩 자체가 안 되면 다음 엔진으로 */
    let p;
    try { p = el.play(); } catch (e) { fail(); return; }
    if (p && typeof p.then === 'function') {
      p.then(function () {}).catch(function (err) {
        const name = err && err.name;
        if (name === 'AbortError') return; /* stop()으로 취소됨 — stop()이 이미 정리 */
        fail();
      });
    }
  }

  function speak(opts) {
    opts = opts || {};
    const text = cleanText(opts.text);
    const lang = opts.lang || 'en-US';
    const rate = (typeof opts.rate === 'number' && opts.rate > 0.1) ? opts.rate : 1.0;
    const pitch = (typeof opts.pitch === 'number' && opts.pitch > 0) ? opts.pitch : 1.0;

    stop(); // 이전 재생 취소(이전 요청은 interrupted로 정리)

    return new Promise(function (resolve) {
      const entry = { seq: ++seq, engine: 'none', settled: false, guard: null, waitCleanup: null, resolve: resolve };
      if (!text) { entry.settled = true; resolve({ ok: false, reason: 'empty', engine: 'none' }); return; }
      active = entry;

      const fallback = function () { startEngines(entry, text, lang, rate, pitch); };

      /* 1) 내장 MP3 (무료 체험 카드) */
      const url = audioFor(lang, text);
      if (url) {
        playAudio(entry, resolveAudioUrl(url), lang, rate, fallback);
        return;
      }
      fallback();
    });
  }

  /* 2) 네이티브 TTS → 3) 웹 speechSynthesis → 4) 정직한 실패 */
  function startEngines(entry, text, lang, rate, pitch) {
    if (entry.settled) return;
    const tts = nativeTTS();
    if (tts) { startNative(entry, text, lang, rate, pitch); return; }
    startWeb(entry, text, lang, rate, pitch);
  }

  function startNative(entry, text, lang, rate, pitch) {
    const tts = nativeTTS();
    entry.engine = 'native';
    let tries = 0;
    const fallbackToWeb = function (res) {
      if (entry.settled) return;
      if (webSynth()) { startWeb(entry, text, lang, rate, pitch); return; }
      settle(entry, res);
    };
    const tryNative = function () {
      if (entry.settled) return;
      let p;
      try {
        p = Promise.resolve(tts.speak({ text: text, lang: lang, rate: rate, pitch: pitch, volume: 1.0, queueStrategy: 0 }));
      } catch (e) { p = Promise.reject(e); }
      p.then(function () {
        settle(entry, { ok: true, engine: 'native' });
      }).catch(function (err) {
        if (entry.settled) return;
        const msg = String((err && (err.message || err.errorMessage || err.error)) || err || '');
        // Android TTS 엔진은 앱 시작 직후 비동기 초기화 → "not yet initialized"면 잠시 뒤 재시도
        if (/not yet initialized|not available/i.test(msg) && tries < 5) {
          tries++;
          setTimeout(tryNative, 350);
          return;
        }
        let reason = 'error';
        if (/not supported/i.test(msg)) reason = 'lang-unsupported';
        else if (/not yet initialized|not available/i.test(msg)) reason = 'no-engine';
        fallbackToWeb({ ok: false, engine: 'native', reason: reason, lang: lang, error: msg });
      });
    };
    // Android TTS가 onDone을 끝내 보내지 못하는 경우를 위한 안전 가드(정상 재생은 더 일찍 끝남)
    entry.guard = setTimeout(function () {
      settle(entry, { ok: true, engine: 'native', timedOut: true });
    }, Math.max(8000, Math.round(text.length * 250 / rate) + 5000));
    tryNative();
  }

  /* Chrome 데스크톱: 첫 클릭 때 음성 목록이 비어 있다 → voiceschanged/100ms 폴링으로 잠깐 기다림 */
  function waitVoices(synth, entry, onReady) {
    let finished = false;
    const cleanup = function () {
      clearTimeout(timer);
      clearInterval(poll);
      try { if (synth.removeEventListener) synth.removeEventListener('voiceschanged', onV); } catch (e) {}
      if (entry.waitCleanup === cleanup) entry.waitCleanup = null;
    };
    const done = function () {
      if (finished) return;
      finished = true;
      cleanup();
      if (!entry.settled) onReady();
    };
    const onV = function () { done(); };
    const timer = setTimeout(done, 900);
    const poll = setInterval(function () {
      if (entry.settled) { finished = true; cleanup(); return; }
      if (safeVoices(synth).length) done();
    }, 100);
    entry.waitCleanup = cleanup;
    try { if (synth.addEventListener) synth.addEventListener('voiceschanged', onV); } catch (e) {}
  }

  function startWeb(entry, text, lang, rate, pitch) {
    if (entry.settled) return;
    const synth = webSynth();
    if (!synth) { settle(entry, { ok: false, engine: 'none', reason: 'no-engine', lang: lang }); return; }
    entry.engine = 'web';

    let voices = safeVoices(synth);
    if (!voices.length) {
      waitVoices(synth, entry, function () {
        if (entry.settled) return;
        voices = safeVoices(synth);
        if (!voices.length) {
          /* 음성 엔진 자체가 없는 환경(headless·무음성 Linux 등) → speak 해도 무음 대기만 생김 */
          settle(entry, { ok: false, engine: 'none', reason: 'no-engine', lang: lang });
          return;
        }
        speakWeb(entry, synth, voices, text, lang, rate, pitch);
      });
      return;
    }
    speakWeb(entry, synth, voices, text, lang, rate, pitch);
  }

  function speakWeb(entry, synth, voices, text, lang, rate, pitch) {
    if (entry.settled) return;
    try {
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = Math.max(0.1, Math.min(10, rate));
      u.pitch = Math.max(0, Math.min(2, pitch));
      const v = pickVoice(synth, voices, lang);
      if (v) u.voice = v;
      u.onend = function () { settle(entry, { ok: true, engine: 'web' }); };
      u.onerror = function (ev) {
        if (entry.settled) return;
        const err = String((ev && ev.error) || 'speech-error');
        if (err === 'interrupted' || err === 'canceled') return; /* stop()이 정리 */
        let reason = 'error';
        if (/language-unavailable|voice-unavailable/i.test(err)) reason = 'lang-unsupported';
        else if (/synthesis-unavailable|not-allowed|audio-busy/i.test(err)) reason = 'no-engine';
        settle(entry, { ok: false, engine: 'web', reason: reason, lang: lang, error: err });
      };
      entry.guard = setTimeout(function () {
        if (entry.settled) return;
        settle(entry, { ok: false, engine: 'web', reason: 'timeout', lang: lang });
      }, Math.max(3000, Math.round(text.length * 120 / rate) + 2500));
      try { if (synth.paused) synth.resume(); } catch (e) {}
      synth.speak(u);
    } catch (e) {
      settle(entry, { ok: false, engine: 'web', reason: 'error', lang: lang, error: String(e) });
    }
  }

  function langKo(lang) {
    const base = String(lang || 'en').split(/[-_]/)[0].toLowerCase();
    return LANG_KO[base] || lang || '이 언어';
  }
  function messageFor(res) {
    if (!res) return '';
    if (res.reason === 'lang-unsupported') return '이 기기의 음성 합성(TTS)에 ' + langKo(res.lang) + ' 음성이 없어요. 설정 → 텍스트 읽어주기에서 음성 데이터를 설치해 주세요';
    if (res.reason === 'no-engine') return '이 기기에서는 소리를 재생할 수 없어요. 문장을 직접 소리 내어 읽어보세요';
    if (res.reason === 'timeout') return '소리를 끝까지 재생하지 못했어요. 다시 눌러보거나 직접 읽어보세요';
    return '소리를 재생하지 못했어요. 다시 눌러보거나 직접 읽어보세요';
  }
  /* 실패 안내 토스트 — 같은 문구는 4초에 한 번만 */
  function notifyFailure(res, toastFn) {
    if (!res || res.ok || res.interrupted) return;
    if (res.reason === 'empty' || res.reason === 'stop') return;
    const msg = messageFor(res);
    const now = Date.now();
    if (lastFail.msg === msg && now - lastFail.at < 4000) return;
    lastFail = { at: now, msg: msg };
    const fn = (typeof toastFn === 'function') ? toastFn : (typeof window.toast === 'function' ? window.toast : null);
    if (fn) fn(msg);
  }

  window.MalPopTTS = {
    speak: speak,
    stop: stop,
    notifyFailure: notifyFailure,
    messageFor: messageFor,
    audioFor: audioFor,
    audioUrl: function (lang, text) { return resolveAudioUrl(audioFor(lang, text)); },
    hasAudio: function (lang, text) { return !!audioFor(lang, text); },
    audioMap: window.MALPOP_AUDIO_MAP,
    engine: function () { return nativeTTS() ? 'native' : (webSynth() ? 'web' : 'none'); },
    isNative: function () { return !!nativeTTS(); },
    hasWeb: function () { return !!webSynth(); }
  };
})();
