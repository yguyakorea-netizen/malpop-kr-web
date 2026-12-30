/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🔊 음성 재생 브리지 (v1.6 web — v1.3 MP3-first + v1.4 10개 언어 + v1.5 32 MP3 + v1.6 맛보기 샘플 150 MP3)
   재생 우선순위
     1) 내장 MP3 (assets/audio/free/*.mp3, 32개 + audio/sample/*.mp3, 150개) — 10개 언어(EN·中文·日本語·ES·VI·TH·FR·DE·ID·PT)
        맛보기 체험 스몰톡 30개 + 💘 플러팅 2개 + v1.6 맛보기 샘플 150개(패턴·미드·단어장·연결어·콩글리시·비즈니스·유머·눈치·온도·1분 대화 첫 노출).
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

  /* ── v1.6(2026-12-30): 맛보기 샘플 150개 원어민급 MP3 (audio/sample/) — 패턴·미드·단어장·연결어·콩글리시·비즈니스·유머·눈치·온도·1분 대화 첫 노출 ── */
  window.MALPOP_AUDIO_SAMPLE_MAP = {
    "en-US|Hi there! Welcome to Sunny Café What can I get for you today?": "audio/sample/chat-cafe-open.mp3",
    "en-US|Good morning. Welcome to the United States. May I see your passport, please?": "audio/sample/chat-airport-open.mp3",
    "en-US|Good evening! Welcome to Harbor Hotel. Do you have a reservation?": "audio/sample/chat-hotel-open.mp3",
    "en-US|Good morning, Alex. Did you have a good weekend?": "audio/sample/chat-office-open.mp3",
    "en-US|Hi! Are you looking for something in particular?": "audio/sample/chat-shopping-open.mp3",
    "en-US|Good evening! Welcome to Olive Bistro. How many people?": "audio/sample/chat-restaurant-open.mp3",
    "en-US|Hi there! Where to?": "audio/sample/chat-taxi-open.mp3",
    "en-US|Hello, how can I help you today?": "audio/sample/chat-hospital-open.mp3",
    "en-US|Hi! I’m Daniel. Nice to finally meet you — is this your first time at this café?": "audio/sample/chat-date-open.mp3",
    "en-US|Thank you for calling Maple Grill. How can I help you?": "audio/sample/chat-phone-open.mp3",
    "en-US|Could you hold this for a second?": "audio/sample/pat-en-01-ex1.mp3",
    "en-US|Could you speak a little slower?": "audio/sample/pat-en-01-ex2.mp3",
    "en-US|Can you help me carry these boxes?": "audio/sample/pat-en-02-ex1.mp3",
    "en-US|Can you help me set up the Wi-Fi?": "audio/sample/pat-en-02-ex2.mp3",
    "en-US|Would you mind closing the window?": "audio/sample/pat-en-03-ex1.mp3",
    "en-US|Would you mind waiting a minute?": "audio/sample/pat-en-03-ex2.mp3",
    "ja-JP|ちょっと見てもらえますか？": "audio/sample/pat-ja-01-ex1.mp3",
    "ja-JP|もう一度言ってもらえますか？": "audio/sample/pat-ja-01-ex2.mp3",
    "ja-JP|ここに書いてください。": "audio/sample/pat-ja-02-ex1.mp3",
    "ja-JP|少し待ってください。": "audio/sample/pat-ja-02-ex2.mp3",
    "ja-JP|窓を閉めていただけますか？": "audio/sample/pat-ja-03-ex1.mp3",
    "ja-JP|もう少しゆっくり話していただけますか？": "audio/sample/pat-ja-03-ex2.mp3",
    "zh-CN|你可以帮我一下吗？": "audio/sample/pat-zh-01-ex1.mp3",
    "zh-CN|你可以慢点说吗？": "audio/sample/pat-zh-01-ex2.mp3",
    "zh-CN|请帮我拿一下这个。": "audio/sample/pat-zh-02-ex1.mp3",
    "zh-CN|请帮我订一张票。": "audio/sample/pat-zh-02-ex2.mp3",
    "zh-CN|能不能便宜一点？": "audio/sample/pat-zh-03-ex1.mp3",
    "zh-CN|能不能换一个？": "audio/sample/pat-zh-03-ex2.mp3",
    "es-ES|¿Me puedes ayudar con esto?": "audio/sample/pat-es-01-ex1.mp3",
    "es-ES|¿Me puedes prestar tu bolígrafo?": "audio/sample/pat-es-01-ex2.mp3",
    "es-ES|¿Podría repetirlo, por favor?": "audio/sample/pat-es-02-ex1.mp3",
    "es-ES|¿Podría abrir la ventana?": "audio/sample/pat-es-02-ex2.mp3",
    "es-ES|¿Me ayudas a llevar esta maleta?": "audio/sample/pat-es-03-ex1.mp3",
    "es-ES|¿Me ayudas a preparar la cena?": "audio/sample/pat-es-03-ex2.mp3",
    "vi-VN|Làm ơn nói chậm giúp tôi.": "audio/sample/pat-vi-01-ex1.mp3",
    "vi-VN|Làm ơn đóng cửa giúp tôi.": "audio/sample/pat-vi-01-ex2.mp3",
    "th-TH|ขอความช่วยเหลือหน่อย": "audio/sample/pat-th-01-ex1.mp3",
    "th-TH|ขอบัตรประชาชนหน่อย": "audio/sample/pat-th-01-ex2.mp3",
    "fr-FR|Est-ce que vous pouvez parler plus lentement ?": "audio/sample/pat-fr-01-ex1.mp3",
    "fr-FR|Est-ce que vous pouvez m'aider ?": "audio/sample/pat-fr-01-ex2.mp3",
    "de-DE|Kannst du mir helfen?": "audio/sample/pat-de-01-ex1.mp3",
    "de-DE|Kannst du das bitte wiederholen?": "audio/sample/pat-de-01-ex2.mp3",
    "id-ID|Bisa bantu saya?": "audio/sample/pat-id-01-ex1.mp3",
    "id-ID|Bisa ulangi lagi?": "audio/sample/pat-id-01-ex2.mp3",
    "pt-BR|Você pode me ajudar?": "audio/sample/pat-pt-01-ex1.mp3",
    "pt-BR|Você pode repetir, por favor?": "audio/sample/pat-pt-01-ex2.mp3",
    "en-US|Okay, whose turn is it to take out the trash this week?": "audio/sample/drama-dr-001.mp3",
    "en-US|I did not eat your leftovers. ...Okay, I had one bite.": "audio/sample/drama-dr-002.mp3",
    "en-US|We are out of milk again. Who drank the whole carton?": "audio/sample/drama-dr-003.mp3",
    "en-US|The Wi-Fi is down, so we have to talk to each other now.": "audio/sample/drama-dr-004.mp3",
    "en-US|You can't bring the dog to the party. ...Fine, but he wears a hat.": "audio/sample/drama-dr-005.mp3",
    "en-US|Could we push the meeting to three o'clock? Something just came up.": "audio/sample/drama-dr-101.mp3",
    "en-US|Let's circle back on that after we hear from finance.": "audio/sample/drama-dr-102.mp3",
    "en-US|I'm going to need those numbers by end of day, not by end of week.": "audio/sample/drama-dr-103.mp3",
    "en-US|Just to clarify, are we talking about the same client?": "audio/sample/drama-dr-104.mp3",
    "en-US|That's a great idea, but let's check the budget first.": "audio/sample/drama-dr-105.mp3",
    "en-US|I've been thinking about asking you out for three weeks. So, coffee?": "audio/sample/drama-dr-201.mp3",
    "en-US|I typed a message, deleted it, typed it again. Here it goes: I like you.": "audio/sample/drama-dr-202.mp3",
    "en-US|You left me on \"read\" for two hours, so I assumed you were getting married.": "audio/sample/drama-dr-203.mp3",
    "en-US|Is this a date, or are we just two friends who happen to be eating pasta?": "audio/sample/drama-dr-204.mp3",
    "en-US|I'd love to see you again, but I'll pretend to play it cool until tomorrow.": "audio/sample/drama-dr-205.mp3",
    "en-US|Excuse me? Say that again, but slower, so everyone can hear exactly what you said.": "audio/sample/drama-dr-301.mp3",
    "en-US|I'm not the one who messed up, and I'm not apologizing for it.": "audio/sample/drama-dr-302.mp3",
    "en-US|You had one job. One. How did you manage to break it twice?": "audio/sample/drama-dr-303.mp3",
    "en-US|Let me be very clear: you don't get to talk to me like that.": "audio/sample/drama-dr-304.mp3",
    "en-US|That's your opinion, not a fact. Learn the difference.": "audio/sample/drama-dr-305.mp3",
    "en-US|Where were you between nine and midnight on Tuesday?": "audio/sample/drama-dr-401.mp3",
    "en-US|You don't have to answer that. But if you don't, it looks worse.": "audio/sample/drama-dr-402.mp3",
    "en-US|We found your fingerprints on the glass. Care to explain?": "audio/sample/drama-dr-403.mp3",
    "en-US|I was at home all night. Alone. Nobody can confirm it, but that's the truth.": "audio/sample/drama-dr-404.mp3",
    "en-US|Nobody can confirm it? That's convenient, isn't it?": "audio/sample/drama-dr-405.mp3",
    "en-US|No way. There is no way that just happened.": "audio/sample/drama-dr-501.mp3",
    "en-US|Wait, what? Say that again, slowly.": "audio/sample/drama-dr-502.mp3",
    "en-US|Oh, come on! That was so close!": "audio/sample/drama-dr-503.mp3",
    "en-US|Are you serious right now?": "audio/sample/drama-dr-504.mp3",
    "en-US|You've got to be kidding me.": "audio/sample/drama-dr-505.mp3",
    "en-US|hello": "audio/sample/vocab-en-01.mp3",
    "en-US|Hello, nice to meet you.": "audio/sample/vocab-en-01-ex.mp3",
    "en-US|thank you": "audio/sample/vocab-en-02.mp3",
    "en-US|Thank you for your help.": "audio/sample/vocab-en-02-ex.mp3",
    "ja-JP|こんにちは": "audio/sample/vocab-ja-01.mp3",
    "ja-JP|こんにちは、はじめまして。": "audio/sample/vocab-ja-01-ex.mp3",
    "ja-JP|ありがとう": "audio/sample/vocab-ja-02.mp3",
    "ja-JP|手伝ってくれてありがとう。": "audio/sample/vocab-ja-02-ex.mp3",
    "zh-CN|你好": "audio/sample/vocab-zh-01.mp3",
    "zh-CN|你好，很高兴认识你。": "audio/sample/vocab-zh-01-ex.mp3",
    "zh-CN|谢谢": "audio/sample/vocab-zh-02.mp3",
    "zh-CN|谢谢你的帮助。": "audio/sample/vocab-zh-02-ex.mp3",
    "es-ES|hola": "audio/sample/vocab-es-01.mp3",
    "es-ES|¡Hola! Mucho gusto.": "audio/sample/vocab-es-01-ex.mp3",
    "es-ES|gracias": "audio/sample/vocab-es-02.mp3",
    "es-ES|Gracias por tu ayuda.": "audio/sample/vocab-es-02-ex.mp3",
    "vi-VN|xin chào": "audio/sample/vocab-vi-01.mp3",
    "vi-VN|Xin chào, rất vui được gặp bạn.": "audio/sample/vocab-vi-01-ex.mp3",
    "th-TH|สวัสดี": "audio/sample/vocab-th-01.mp3",
    "th-TH|สวัสดี ยินดีที่ได้รู้จัก": "audio/sample/vocab-th-01-ex.mp3",
    "fr-FR|bonjour": "audio/sample/vocab-fr-01.mp3",
    "fr-FR|Bonjour, enchanté.": "audio/sample/vocab-fr-01-ex.mp3",
    "de-DE|Hallo": "audio/sample/vocab-de-01.mp3",
    "de-DE|Hallo, nett, dich kennenzulernen.": "audio/sample/vocab-de-01-ex.mp3",
    "id-ID|halo": "audio/sample/vocab-id-01.mp3",
    "id-ID|Halo, senang bertemu denganmu.": "audio/sample/vocab-id-01-ex.mp3",
    "pt-BR|olá": "audio/sample/vocab-pt-01.mp3",
    "pt-BR|Olá, prazer em conhecer você.": "audio/sample/vocab-pt-01-ex.mp3",
    "en-US|By the way,": "audio/sample/conn-cn-001.mp3",
    "ja-JP|ところで、": "audio/sample/conn-cn-005.mp3",
    "zh-CN|对了，": "audio/sample/conn-cn-003.mp3",
    "es-ES|Por cierto,": "audio/sample/conn-cn-007.mp3",
    "vi-VN|À nhân tiện,": "audio/sample/conn-cn-009.mp3",
    "th-TH|ว่าแต่": "audio/sample/conn-cn-011.mp3",
    "fr-FR|Au fait,": "audio/sample/conn-cn-013.mp3",
    "de-DE|Übrigens,": "audio/sample/conn-cn-015.mp3",
    "id-ID|Ngomong-ngomong,": "audio/sample/conn-cn-017.mp3",
    "pt-BR|Aliás,": "audio/sample/conn-cn-019.mp3",
    "en-US|Get some rest": "audio/sample/mistake-mk-en-01.mp3",
    "ja-JP|毎日勉強しています": "audio/sample/mistake-mk-ja-01.mp3",
    "zh-CN|一本书": "audio/sample/mistake-mk-zh-01.mp3",
    "es-ES|Tengo 20 años": "audio/sample/mistake-mk-es-01.mp3",
    "fr-FR|J'ai 20 ans": "audio/sample/mistake-mk-fr-01.mp3",
    "de-DE|Mir ist langweilig": "audio/sample/mistake-mk-de-01.mp3",
    "vi-VN|một quyển sách": "audio/sample/mistake-mk-vi-01.mp3",
    "th-TH|กาแฟสองแก้ว": "audio/sample/mistake-mk-th-01.mp3",
    "id-ID|Saya bosan": "audio/sample/mistake-mk-id-01.mp3",
    "pt-BR|Eu tenho 20 anos": "audio/sample/mistake-mk-pt-01.mp3",
    "en-US|Just a gentle reminder about the invoice I sent last week.": "audio/sample/biz-biz-en-001.mp3",
    "ja-JP|お世話になっております。先日お送りした請求書の件で、念のため再度ご連絡いたしました。": "audio/sample/biz-biz-ja-001.mp3",
    "zh-CN|您好，关于上周发给您的发票，想再跟您确认一下。": "audio/sample/biz-biz-zh-001.mp3",
    "es-ES|Le escribo para recordarle la factura que le envié la semana pasada.": "audio/sample/biz-biz-es-001.mp3",
    "fr-FR|Je me permets de vous relancer au sujet de la facture que je vous ai envoyée la semaine dernière.": "audio/sample/biz-biz-fr-001.mp3",
    "de-DE|Ich möchte Sie nur kurz an die Rechnung erinnern, die ich Ihnen letzte Woche geschickt habe.": "audio/sample/biz-biz-de-001.mp3",
    "vi-VN|Tôi gửi lại thư này để nhắc anh/chị về hóa đơn tôi đã gửi tuần trước.": "audio/sample/biz-biz-vi-001.mp3",
    "th-TH|ขออนุญาตติดตามเรื่องใบแจ้งหนี้ที่ส่งไปเมื่อสัปดาห์ที่แล้วครับ/ค่ะ": "audio/sample/biz-biz-th-001.mp3",
    "id-ID|Saya mau mengingatkan lagi soal invoice yang saya kirim minggu lalu.": "audio/sample/biz-biz-id-001.mp3",
    "pt-BR|Estou passando para relembrar a fatura que enviei na semana passada.": "audio/sample/biz-biz-pt-001.mp3",
    "en-US|Break a leg!": "audio/sample/humor-ch-en-01.mp3",
    "ja-JP|やばい": "audio/sample/humor-ch-ja-01.mp3",
    "zh-CN|加油！": "audio/sample/humor-ch-zh-01.mp3",
    "es-ES|¡Qué onda!": "audio/sample/humor-ch-es-01.mp3",
    "en-US|Hey! I'm Minsu. Nice to meet you!": "audio/sample/tone-kr-en-01-casual.mp3",
    "en-US|Hello! I'm Minsu. Nice to meet you.": "audio/sample/tone-kr-en-01-polite.mp3",
    "en-US|Good morning. My name is Minsu Park. It's a pleasure to meet you.": "audio/sample/tone-kr-en-01-formal.mp3",
    "ja-JP|やあ、ミンスだよ。よろしくね。": "audio/sample/tone-kr-ja-01-casual.mp3",
    "ja-JP|はじめまして。ミンスと申します。よろしくお願いします。": "audio/sample/tone-kr-ja-01-polite.mp3",
    "ja-JP|初めてお目にかかります。朴民秀と申します。どうぞよろしくお願いいたします。": "audio/sample/tone-kr-ja-01-formal.mp3",
    "zh-CN|嗨，我叫民秀，很高兴认识你！": "audio/sample/tone-kr-zh-01-casual.mp3",
    "zh-CN|你好，我叫民秀，很高兴认识您。": "audio/sample/tone-kr-zh-01-polite.mp3",
    "zh-CN|您好，初次见面，我叫朴民秀，请多关照。": "audio/sample/tone-kr-zh-01-formal.mp3",
    "es-ES|¡Hola! Soy Minsu, ¿qué tal?": "audio/sample/tone-kr-es-01-casual.mp3",
    "es-ES|Hola, soy Minsu. Mucho gusto.": "audio/sample/tone-kr-es-01-polite.mp3",
    "es-ES|Buenos días, mi nombre es Minsu Park. Es un placer conocerle.": "audio/sample/tone-kr-es-01-formal.mp3"
  };
  Object.keys(window.MALPOP_AUDIO_SAMPLE_MAP).forEach(function (k) {
    if (!window.MALPOP_AUDIO_MAP[k]) window.MALPOP_AUDIO_MAP[k] = window.MALPOP_AUDIO_SAMPLE_MAP[k];
  });
  /* ── /v1.6 맛보기 샘플 맵 ── */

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
  /* ── 🔊 Smart voice ranking (exact locale › quality · same language prefix fallback) ──
     점수 = 로케일 일치(요청 로케일 정확 100 > 같은 언어 우선 지역 70-… > 언어만 45 / 다른 지역 35) + 품질 가산점.
     고품질: Natural · Neural · Premium · Enhanced · Wavenet · Siri · Google · Online / 로봇 보이스(eSpeak·compact·novelty…)는 감점. */
  const VOICE_FALLBACK = {
    en: ['en-us', 'en-gb', 'en-au', 'en-ca'], ko: ['ko-kr'], ja: ['ja-jp'], zh: ['zh-cn', 'zh-tw', 'zh-hk'],
    es: ['es-es', 'es-mx', 'es-419', 'es-us'], fr: ['fr-fr', 'fr-ca', 'fr-be', 'fr-ch'], de: ['de-de', 'de-at', 'de-ch'],
    it: ['it-it', 'it-ch'], vi: ['vi-vn'], th: ['th-th'], id: ['id-id'], pt: ['pt-br', 'pt-pt']
  };
  const VOICE_BAD = /espeak|compact|novelty|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|jester|junior|organ|superstar|trinoids|whisper|zarvox/i;
  let noVoiceNoticed = false;
  function voiceQuality(v) {
    const n = String((v && v.name) || '');
    if (VOICE_BAD.test(n)) return -200;
    let q = 0;
    if (/natural/i.test(n)) q += 60;
    if (/neural/i.test(n)) q += 55;
    if (/premium/i.test(n)) q += 50;
    if (/enhanced/i.test(n)) q += 45;
    if (/wavenet/i.test(n)) q += 45;
    if (/siri/i.test(n)) q += 40;
    if (/google/i.test(n)) q += 35;
    if (/online/i.test(n)) q += 25;
    if (v && v.localService === false) q += 10;
    if (v && v.default) q += 5;
    return q;
  }
  function pickVoice(synth, voices, lang) {
    if (!voices || !voices.length) return null;
    const want = String(lang || 'en-US').toLowerCase().replace(/_/g, '-');
    const base = want.split('-')[0];
    const pref = VOICE_FALLBACK[base] || [want];
    let best = null, bestScore = -1e9;
    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      const vl = String((v && v.lang) || '').toLowerCase().replace(/_/g, '-');
      if (!vl || vl.split('-')[0] !== base) continue;
      let s = voiceQuality(v);
      if (vl === want) s += 100;
      else { const fi = pref.indexOf(vl); if (fi >= 0) s += 70 - fi * 3; else if (vl === base) s += 45; else s += 35; }
      if (s > bestScore) { bestScore = s; best = v; }
    }
    return best;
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

      /* 1) 내장 MP3 (맛보기 체험 카드) */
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
          /* 음성 목록 자체가 비어 있음(headless·무음성 Linux 등) → speak 해도 무음 대기만 생김 · 세션당 1회만 안내 */
          settle(entry, { ok: false, engine: 'none', reason: 'no-voice', lang: lang });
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
      if (v) u.voice = v; else notifyNoVoice(lang);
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
    if (res.reason === 'no-voice') return '이 기기의 음성 목록에 ' + langKo(res.lang) + ' 음성이 없어요 — 문장을 직접 소리 내어 읽어보세요. 설정 → 텍스트 읽어주기에서 음성을 추가할 수 있어요';
    if (res.reason === 'no-engine') return '이 기기에서는 소리를 재생할 수 없어요. 문장을 직접 소리 내어 읽어보세요';
    if (res.reason === 'timeout') return '소리를 끝까지 재생하지 못했어요. 다시 눌러보거나 직접 읽어보세요';
    return '소리를 재생하지 못했어요. 다시 눌러보거나 직접 읽어보세요';
  }
  /* 음성 없음 안내 — 세션당 1회만 가볍게 토스트 (alert 금지 · 기본 음성으로 조용히 폴백) */
  function notifyNoVoice(lang, toastFn) {
    if (noVoiceNoticed) return false;
    noVoiceNoticed = true;
    const msg = '이 기기의 음성 목록에 ' + langKo(lang) + ' 음성이 없어요 — 기본 음성으로 읽어 드릴게요. 설정 → 텍스트 읽어주기에서 음성을 추가할 수 있어요';
    const fn = (typeof toastFn === 'function') ? toastFn : (typeof window.toast === 'function' ? window.toast : null);
    if (fn) fn(msg);
    return true;
  }
  /* 실패 안내 토스트 — 같은 문구는 4초에 한 번만 · 'no-voice'는 세션당 1회만 */
  function notifyFailure(res, toastFn) {
    if (!res || res.ok || res.interrupted) return;
    if (res.reason === 'empty' || res.reason === 'stop') return;
    const msg = messageFor(res);
    if (res.reason === 'no-voice') {
      if (noVoiceNoticed) return;
      noVoiceNoticed = true;
    }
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
    pickVoiceFor: function (lang) { const sy = webSynth(); return sy ? pickVoice(sy, safeVoices(sy), lang) : null; },
    audioFor: audioFor,
    audioUrl: function (lang, text) { return resolveAudioUrl(audioFor(lang, text)); },
    hasAudio: function (lang, text) { return !!audioFor(lang, text); },
    audioMap: window.MALPOP_AUDIO_MAP,
    sampleMap: window.MALPOP_AUDIO_SAMPLE_MAP || {},
    sampleMap: window.MALPOP_AUDIO_SAMPLE_MAP || {},
    engine: function () { return nativeTTS() ? 'native' : (webSynth() ? 'web' : 'none'); },
    isNative: function () { return !!nativeTTS(); },
    hasWeb: function () { return !!webSynth(); }
  };
})();
