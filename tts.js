/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🔊 음성 재생 브리지 (v1.7 web — v1.3 MP3-first + v1.4 10개 언어 + v1.5 32 MP3 + v1.6 맛보기 샘플 150 MP3 + v1.7 Backblaze B2 PRO 500 MP3)
   재생 우선순위
     1) 내장 MP3 (assets/audio/free/*.mp3, 32개 + audio/sample/*.mp3, 150개) — 10개 언어(EN·中文·日本語·ES·VI·TH·FR·DE·ID·PT)
        맛보기 체험 스몰톡 30개 + 💘 플러팅 2개 + v1.6 맛보기 샘플 150개(패턴·미드·단어장·연결어·콩글리시·비즈니스·유머·눈치·온도·1분 대화 첫 노출).
        · HTMLAudioElement + playbackRate 로 1.0x / 0.75x (음높이는 그대로)
     1b) v1.7(2026-12-30): ☁️ Backblaze B2 스트림 500개 — 상황멘트 각 언어 앞부분 PRO 50문장(로컬 MP3 없는 카드).
        성공하면 그대로 재생, B2가 403/네트워크 오류면 아래 2)로 넘어간다.
     2) Capacitor 네이티브 TTS (Android WebView) — @capacitor-community/text-to-speech
     3) Web Speech API speechSynthesis — 데스크톱/브라우저 미리보기
        · Chrome 은 첫 클릭 때 getVoices() 가 [] 일 수 있어 voiceschanged/폴링으로
          잠깐 기다린 뒤 재생한다(곧바로 no-engine 으로 단정하지 않음).
     4) 엔진이 없거나 실패하면 가짜 대기 없이 즉시 결과를 돌려주고 호출부가 toast 로 안내.
   · 지원 언어 코드: en-US · zh-CN · ja-JP · es-ES · vi-VN · th-TH · fr-FR · de-DE · id-ID · pt-BR · ko-KR
   · MalPopTTS.speak(opts) → Promise<{ ok, engine:'audio'|'native'|'web'|'none', reason?, interrupted? }>
   · MalPopTTS.stop() / notifyFailure(res) / messageFor(res) / hasAudio(lang, text) / audioUrl(lang, text)
   · window.MALPOP_AUDIO_MAP["<tts lang>|<정리된 문장>"] = "assets/audio/free/....mp3" (또는 B2 절대 URL)
   · MalPopTTS.source(lang, text) → 'local' | 'b2' | '' (QA용)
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
  /* ── v1.7(2026-12-30): ☁️ Backblaze B2 PRO MP3 500개 — 상황멘트(data-*.js) 각 언어 앞부분 PRO 50문장 × 10개 언어 ──
     en 50 · zh 50 · ja 50 · es 50 · vi 50 · th 50 · fr 50 · de 50 · id 50 · pt 50
     로컬 audio/sample·assets/audio/free(182개)에 없는 PRO 카드만 스트림:
     https://f004.backblazeb2.com/file/malpop-audio/kr/ + audio/b2/<id>.mp3 (버킷 malpop-audio · public · CORS·Range · audio/mpeg).
     재생 순서: 로컬 MP3 → B2 스트림 → 스마트 보이스(speechSynthesis / Capacitor TTS). 미러: audio/b2_map.json (500키). ── */
  window.MALPOP_AUDIO_B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/kr/';
  window.MALPOP_AUDIO_B2_DIR = 'audio/b2/';
  window.MALPOP_AUDIO_B2_MAP = {
    "en-US|Morning! Did you sleep okay?": "sit-en-0003",
    "en-US|Hey, long time no see! How've you been?": "sit-en-0004",
    "en-US|How's it going? — Can't complain.": "sit-en-0005",
    "en-US|Nice to finally meet you in person!": "sit-en-0006",
    "en-US|Thanks for holding the door!": "sit-en-0007",
    "en-US|After you.": "sit-en-0008",
    "en-US|Excuse me, could I squeeze past?": "sit-en-0009",
    "en-US|Sorry I'm late — the traffic was a nightmare.": "sit-en-0010",
    "en-US|No harm done — we only just started.": "sit-en-0011",
    "en-US|You're welcome — anytime!": "sit-en-0012",
    "en-US|Cheers to that!": "sit-en-0013",
    "en-US|Bless you!": "sit-en-0014",
    "en-US|Congratulations! You totally earned it.": "sit-en-0015",
    "en-US|Happy birthday! Hope it's a great one.": "sit-en-0016",
    "en-US|Get well soon — take it easy, okay?": "sit-en-0017",
    "en-US|Welcome back! How was your trip?": "sit-en-0018",
    "en-US|Make yourself at home.": "sit-en-0019",
    "en-US|Help yourself to anything in the fridge.": "sit-en-0020",
    "en-US|Say hi to your mom for me!": "sit-en-0021",
    "en-US|Take care — see you tomorrow!": "sit-en-0022",
    "en-US|Have a good one!": "sit-en-0023",
    "en-US|Enjoy your meal!": "sit-en-0024",
    "en-US|Mind if I join you?": "sit-en-0025",
    "en-US|Sorry, I didn't catch that.": "sit-en-0026",
    "en-US|Could you say that again, a bit slower?": "sit-en-0027",
    "en-US|What's new with you?": "sit-en-0028",
    "en-US|Same as always — can't complain.": "sit-en-0029",
    "en-US|I owe you one.": "sit-en-0030",
    "en-US|Don't mention it.": "sit-en-0031",
    "en-US|Good to see you again!": "sit-en-0032",
    "en-US|How was your weekend?": "sit-en-0033",
    "en-US|It was nice chatting with you.": "sit-en-0034",
    "en-US|Let's grab coffee sometime.": "sit-en-0035",
    "en-US|Have a safe trip home!": "sit-en-0036",
    "en-US|Hey, you're up early! What's got you out of bed?": "sit-en-0037",
    "en-US|I'm heading out — see you tonight!": "sit-en-0038",
    "en-US|I'm home! Anyone here?": "sit-en-0039",
    "en-US|Did you eat yet?": "sit-en-0040",
    "en-US|Sleep tight — don't let the bedbugs bite.": "sit-en-0041",
    "en-US|Good night — sweet dreams.": "sit-en-0042",
    "en-US|I'll get the door for you.": "sit-en-0043",
    "en-US|Sorry, I didn't see you there!": "sit-en-0044",
    "en-US|No worries at all.": "sit-en-0045",
    "en-US|I'll be right back.": "sit-en-0047",
    "en-US|Wait up for me!": "sit-en-0048",
    "en-US|Call me when you get home, okay?": "sit-en-0049",
    "en-US|Don't forget your umbrella — it's supposed to rain.": "sit-en-0050",
    "en-US|It's freezing today — bundle up!": "sit-en-0051",
    "en-US|Drive safe — text me when you're home.": "sit-en-0052",
    "en-US|Take an umbrella just in case.": "sit-en-0053",
    "zh-CN|早上好！昨晚睡得好吗？": "sit-zh-0003",
    "zh-CN|好久不见！最近怎么样？": "sit-zh-0004",
    "zh-CN|最近还好吗？": "sit-zh-0005",
    "zh-CN|真高兴见到你！": "sit-zh-0006",
    "zh-CN|请进，别客气！": "sit-zh-0007",
    "zh-CN|打扰一下，我能问个路吗？": "sit-zh-0008",
    "zh-CN|不好意思，我迟到了。": "sit-zh-0009",
    "zh-CN|没关系，慢慢来。": "sit-zh-0010",
    "zh-CN|不客气，随时找我！": "sit-zh-0011",
    "zh-CN|谢谢你帮忙！": "sit-zh-0012",
    "zh-CN|太感谢你了！": "sit-zh-0013",
    "zh-CN|慢走！": "sit-zh-0014",
    "zh-CN|路上小心！": "sit-zh-0015",
    "zh-CN|明天见！": "sit-zh-0016",
    "zh-CN|周末过得怎么样？": "sit-zh-0017",
    "zh-CN|恭喜恭喜！": "sit-zh-0018",
    "zh-CN|生日快乐！": "sit-zh-0019",
    "zh-CN|祝你早日康复！": "sit-zh-0020",
    "zh-CN|欢迎回来！": "sit-zh-0021",
    "zh-CN|别拘束，就当自己家一样。": "sit-zh-0022",
    "zh-CN|随便吃，别客气。": "sit-zh-0023",
    "zh-CN|替我向你妈妈问好！": "sit-zh-0024",
    "zh-CN|好久没聊了，最近忙什么？": "sit-zh-0025",
    "zh-CN|不好意思，没听清。": "sit-zh-0026",
    "zh-CN|可以再说一遍吗？": "sit-zh-0027",
    "zh-CN|请说慢一点，好吗？": "sit-zh-0028",
    "zh-CN|你先请。": "sit-zh-0029",
    "zh-CN|借过一下，谢谢！": "sit-zh-0030",
    "zh-CN|真不好意思，让你久等了。": "sit-zh-0031",
    "zh-CN|没事没事。": "sit-zh-0032",
    "zh-CN|咱们保持联系！": "sit-zh-0033",
    "zh-CN|有空一起喝咖啡。": "sit-zh-0034",
    "zh-CN|认识你真好。": "sit-zh-0035",
    "zh-CN|早啊！今天怎么起这么早？": "sit-zh-0036",
    "zh-CN|我出门了，晚上见！": "sit-zh-0037",
    "zh-CN|我回来了！家里有人吗？": "sit-zh-0038",
    "zh-CN|你吃饭了吗？": "sit-zh-0039",
    "zh-CN|晚安，做个好梦。": "sit-zh-0040",
    "zh-CN|我先睡了，明天见。": "sit-zh-0041",
    "zh-CN|我帮你开门。": "sit-zh-0042",
    "zh-CN|不好意思，撞到你了。": "sit-zh-0043",
    "zh-CN|没事儿，别放在心上。": "sit-zh-0044",
    "zh-CN|这个能帮我拿一下吗？": "sit-zh-0045",
    "zh-CN|我马上回来。": "sit-zh-0046",
    "zh-CN|等等我！": "sit-zh-0047",
    "zh-CN|到家给我发个消息，好吗？": "sit-zh-0048",
    "zh-CN|别忘了带伞，好像要下雨。": "sit-zh-0049",
    "zh-CN|今天好冷，多穿点！": "sit-zh-0050",
    "zh-CN|路上小心，到了跟我说一声。": "sit-zh-0051",
    "zh-CN|以防万一，带上伞吧。": "sit-zh-0052",
    "ja-JP|おはようございます！よく眠れましたか？": "sit-ja-0003",
    "ja-JP|お久しぶりです！お元気でしたか？": "sit-ja-0004",
    "ja-JP|最近どうですか？": "sit-ja-0005",
    "ja-JP|お会いできてうれしいです！": "sit-ja-0006",
    "ja-JP|どうぞ、お入りください。": "sit-ja-0007",
    "ja-JP|すみません、通してください。": "sit-ja-0008",
    "ja-JP|遅れてすみません、道が込んでいました。": "sit-ja-0009",
    "ja-JP|大丈夫ですよ、気にしないで。": "sit-ja-0010",
    "ja-JP|こちらこそ、ありがとうございます！": "sit-ja-0011",
    "ja-JP|ありがとうございます、とてもうれしいです！": "sit-ja-0012",
    "ja-JP|いってらっしゃい！": "sit-ja-0013",
    "ja-JP|いってきます！": "sit-ja-0014",
    "ja-JP|おかえりなさい！": "sit-ja-0015",
    "ja-JP|おやすみなさい。": "sit-ja-0016",
    "ja-JP|お疲れさまです！": "sit-ja-0017",
    "ja-JP|通りすがりにすみません、少しお聞きしてもいいですか？": "sit-ja-0018",
    "ja-JP|お先に失礼します。": "sit-ja-0019",
    "ja-JP|お先にどうぞ。": "sit-ja-0020",
    "ja-JP|週末はどうでしたか？": "sit-ja-0021",
    "ja-JP|お誕生日おめでとうございます！": "sit-ja-0022",
    "ja-JP|合格おめでとうございます！": "sit-ja-0023",
    "ja-JP|お大事にしてください。": "sit-ja-0024",
    "ja-JP|お元気で！また会いましょう。": "sit-ja-0025",
    "ja-JP|また明日！": "sit-ja-0026",
    "ja-JP|気をつけてね。": "sit-ja-0027",
    "ja-JP|お邪魔します。": "sit-ja-0028",
    "ja-JP|お邪魔しました。": "sit-ja-0029",
    "ja-JP|ごちそうさまでした！": "sit-ja-0030",
    "ja-JP|いただきます！": "sit-ja-0031",
    "ja-JP|乾杯！": "sit-ja-0032",
    "ja-JP|よろしくお願いします！": "sit-ja-0033",
    "ja-JP|こちらこそ、よろしくお願いします。": "sit-ja-0034",
    "ja-JP|お世話になっております。": "sit-ja-0035",
    "ja-JP|おはよう！今日は早いですね。": "sit-ja-0036",
    "ja-JP|そろそろ出かけます。夜にまた！": "sit-ja-0037",
    "ja-JP|ただいま！誰かいる？": "sit-ja-0038",
    "ja-JP|ご飯食べた？": "sit-ja-0039",
    "ja-JP|おやすみ、いい夢見てね。": "sit-ja-0040",
    "ja-JP|先に寝るね、また明日。": "sit-ja-0041",
    "ja-JP|ドアを押さえておきますね。": "sit-ja-0042",
    "ja-JP|すみません、ぶつかってしまって。": "sit-ja-0043",
    "ja-JP|気にしないで、全然平気です。": "sit-ja-0044",
    "ja-JP|ちょっとこれ持ってもらえますか？": "sit-ja-0045",
    "ja-JP|すぐ戻ります。": "sit-ja-0046",
    "ja-JP|ちょっと待ってて！": "sit-ja-0047",
    "ja-JP|家に着いたら連絡してね。": "sit-ja-0048",
    "ja-JP|傘忘れないで、雨が降るって。": "sit-ja-0049",
    "ja-JP|今日すごく寒いね、厚着してね。": "sit-ja-0050",
    "ja-JP|気をつけて、着いたらメッセージしてね。": "sit-ja-0051",
    "ja-JP|念のため、傘を持っていってね。": "sit-ja-0052",
    "es-ES|Buenas noches.": "sit-es-0003",
    "es-ES|Mucho gusto.": "sit-es-0004",
    "es-ES|¿Cómo estás?": "sit-es-0005",
    "es-ES|¿Cómo te llamas?": "sit-es-0006",
    "es-ES|Me llamo Min.": "sit-es-0007",
    "es-ES|Soy de Corea.": "sit-es-0008",
    "es-ES|Hasta luego.": "sit-es-0009",
    "es-ES|¡Muy buenas!": "sit-es-0010",
    "es-ES|¡Buenas!": "sit-es-0011",
    "es-ES|¿Qué hay?": "sit-es-0012",
    "es-ES|¿Qué pasa?": "sit-es-0013",
    "es-ES|¿Qué onda?": "sit-es-0014",
    "es-ES|¿Cómo va todo?": "sit-es-0015",
    "es-ES|¿Cómo te va?": "sit-es-0016",
    "es-ES|¿Qué tal todo?": "sit-es-0017",
    "es-ES|¿Cómo te encuentras?": "sit-es-0018",
    "es-ES|¿Todo bien?": "sit-es-0019",
    "es-ES|¡Cuánto tiempo!": "sit-es-0020",
    "es-ES|¡Tanto tiempo sin verte!": "sit-es-0021",
    "es-ES|¿Dónde te habías metido?": "sit-es-0022",
    "es-ES|¡Qué alegría verte!": "sit-es-0023",
    "es-ES|¿En qué has andado?": "sit-es-0024",
    "es-ES|¿Qué tal has dormido?": "sit-es-0025",
    "es-ES|¿Has descansado bien?": "sit-es-0026",
    "es-ES|¿Cómo amaneciste?": "sit-es-0027",
    "es-ES|¿Listo para el día?": "sit-es-0028",
    "es-ES|¿Ya estás despierto/a?": "sit-es-0029",
    "es-ES|Encantado/a de conocerte.": "sit-es-0030",
    "es-ES|Es un placer conocerte.": "sit-es-0031",
    "es-ES|¿Cómo se llama?": "sit-es-0032",
    "es-ES|¿De dónde eres?": "sit-es-0033",
    "es-ES|¿De dónde vienes?": "sit-es-0034",
    "es-ES|Soy de Corea del Sur.": "sit-es-0035",
    "es-ES|Soy coreano/a.": "sit-es-0036",
    "es-ES|¿A qué te dedicas?": "sit-es-0037",
    "es-ES|¿Cuántos años tienes?": "sit-es-0038",
    "es-ES|¿Hablas inglés?": "sit-es-0039",
    "es-ES|Estoy aprendiendo español.": "sit-es-0040",
    "es-ES|Hablo un poco de español.": "sit-es-0041",
    "es-ES|¿Cómo se escribe tu nombre?": "sit-es-0042",
    "es-ES|¿Dónde vives?": "sit-es-0043",
    "es-ES|¿Es tu primera vez aquí?": "sit-es-0044",
    "es-ES|Soy estudiante.": "sit-es-0045",
    "es-ES|Soy profesor/a.": "sit-es-0046",
    "es-ES|Soy médico/a.": "sit-es-0047",
    "es-ES|Soy ingeniero/a.": "sit-es-0048",
    "es-ES|Soy diseñador/a.": "sit-es-0049",
    "es-ES|Muy bien, gracias.": "sit-es-0050",
    "es-ES|Bien, ¿y tú?": "sit-es-0051",
    "es-ES|Más o menos.": "sit-es-0052",
    "vi-VN|Mình khỏe, cảm ơn.": "sit-vi-0003",
    "vi-VN|Cảm ơn nhiều nhé!": "sit-vi-0004",
    "vi-VN|Xin lỗi.": "sit-vi-0005",
    "vi-VN|Tạm biệt!": "sit-vi-0006",
    "vi-VN|Rất vui được gặp bạn.": "sit-vi-0007",
    "vi-VN|Bạn tên là gì?": "sit-vi-0008",
    "vi-VN|Hẹn gặp lại!": "sit-vi-0009",
    "vi-VN|Chào bạn!": "sit-vi-0010",
    "vi-VN|Chào anh/chị!": "sit-vi-0011",
    "vi-VN|Lâu rồi không gặp!": "sit-vi-0012",
    "vi-VN|Lâu quá không gặp!": "sit-vi-0013",
    "vi-VN|Dạo này thế nào?": "sit-vi-0014",
    "vi-VN|Dạo này ổn không?": "sit-vi-0015",
    "vi-VN|Mọi thứ vẫn ổn chứ?": "sit-vi-0016",
    "vi-VN|Có gì mới không?": "sit-vi-0017",
    "vi-VN|Anh/chị có khỏe không?": "sit-vi-0018",
    "vi-VN|Chào buổi tối!": "sit-vi-0019",
    "vi-VN|Chào buổi chiều!": "sit-vi-0020",
    "vi-VN|Chúc buổi tối vui vẻ!": "sit-vi-0021",
    "vi-VN|Mình khỏe, cảm ơn bạn.": "sit-vi-0022",
    "vi-VN|Cũng bình thường.": "sit-vi-0023",
    "vi-VN|Bình thường thôi.": "sit-vi-0024",
    "vi-VN|Không tệ.": "sit-vi-0025",
    "vi-VN|Tốt lắm, cảm ơn.": "sit-vi-0026",
    "vi-VN|Cũng được.": "sit-vi-0027",
    "vi-VN|Mình ổn, cảm ơn nhé.": "sit-vi-0028",
    "vi-VN|Cảm ơn, còn bạn?": "sit-vi-0029",
    "vi-VN|Ngủ ngon không?": "sit-vi-0030",
    "vi-VN|Dậy sớm thế?": "sit-vi-0031",
    "vi-VN|Chúc ngày mới tốt lành.": "sit-vi-0032",
    "vi-VN|Hôm nay trông bạn vui quá.": "sit-vi-0033",
    "vi-VN|Rất hân hạnh được gặp bạn.": "sit-vi-0034",
    "vi-VN|Mình tên là Min.": "sit-vi-0035",
    "vi-VN|Bạn là người nước nào?": "sit-vi-0036",
    "vi-VN|Mình là người Hàn Quốc.": "sit-vi-0037",
    "vi-VN|Mình đến từ Hàn Quốc.": "sit-vi-0038",
    "vi-VN|Bạn làm nghề gì?": "sit-vi-0039",
    "vi-VN|Bạn sống ở đâu?": "sit-vi-0040",
    "vi-VN|Bạn bao nhiêu tuổi?": "sit-vi-0041",
    "vi-VN|Bạn biết nói tiếng Anh không?": "sit-vi-0042",
    "vi-VN|Mình đang học tiếng Việt.": "sit-vi-0043",
    "vi-VN|Mình nói được một chút tiếng Việt.": "sit-vi-0044",
    "vi-VN|Tên bạn viết thế nào?": "sit-vi-0045",
    "vi-VN|Đây là lần đầu bạn đến đây à?": "sit-vi-0046",
    "vi-VN|Bạn thích Hàn Quốc không?": "sit-vi-0047",
    "vi-VN|Mình là sinh viên.": "sit-vi-0048",
    "vi-VN|Mình là giáo viên.": "sit-vi-0049",
    "vi-VN|Mình là bác sĩ.": "sit-vi-0050",
    "vi-VN|Mình là kỹ sư.": "sit-vi-0051",
    "vi-VN|Mình là nhân viên thiết kế.": "sit-vi-0052",
    "th-TH|ขอบคุณครับ/ค่ะ": "sit-th-0003",
    "th-TH|ขอโทษครับ/ค่ะ": "sit-th-0004",
    "th-TH|ยินดีที่ได้รู้จัก": "sit-th-0005",
    "th-TH|คุณชื่ออะไร": "sit-th-0006",
    "th-TH|ผมชื่อ 민 ครับ": "sit-th-0007",
    "th-TH|แล้วพบกันใหม่": "sit-th-0008",
    "th-TH|ลาก่อน": "sit-th-0009",
    "th-TH|สวัสดีตอนเช้า": "sit-th-0010",
    "th-TH|สวัสดีตอนเย็น": "sit-th-0011",
    "th-TH|สวัสดีตอนบ่าย": "sit-th-0012",
    "th-TH|เป็นยังไงบ้าง": "sit-th-0013",
    "th-TH|สบายดีไหมครับ/ค่ะ": "sit-th-0014",
    "th-TH|ไม่เจอกันนานเลย": "sit-th-0015",
    "th-TH|คิดถึงมากเลย": "sit-th-0016",
    "th-TH|เจอกันอีกแล้วนะ": "sit-th-0017",
    "th-TH|วันนี้เป็นไงบ้าง": "sit-th-0018",
    "th-TH|ทุกอย่างโอเคไหม": "sit-th-0019",
    "th-TH|มีอะไรใหม่ไหม": "sit-th-0020",
    "th-TH|สบายดี ขอบคุณนะ": "sit-th-0021",
    "th-TH|ก็เรื่อย ๆ": "sit-th-0022",
    "th-TH|พอใช้ได้": "sit-th-0023",
    "th-TH|ไม่แย่": "sit-th-0024",
    "th-TH|ดีมาก ขอบคุณ": "sit-th-0025",
    "th-TH|ก็โอเค": "sit-th-0026",
    "th-TH|สบายดี แล้วคุณล่ะ": "sit-th-0027",
    "th-TH|ขอบคุณ แล้วคุณล่ะ": "sit-th-0028",
    "th-TH|นอนหลับสบายไหม": "sit-th-0029",
    "th-TH|ตื่นเช้าเลยนะ": "sit-th-0030",
    "th-TH|ขอให้เป็นวันที่ดีนะ": "sit-th-0031",
    "th-TH|วันนี้ดูสดใสจัง": "sit-th-0032",
    "th-TH|ยินดีที่ได้รู้จักมาก": "sit-th-0033",
    "th-TH|เรียกผมว่ามินก็ได้": "sit-th-0034",
    "th-TH|คุณเป็นคนประเทศไหน": "sit-th-0035",
    "th-TH|ผมเป็นคนเกาหลี": "sit-th-0036",
    "th-TH|ผมมาจากเกาหลี": "sit-th-0037",
    "th-TH|คุณทำอาชีพอะไร": "sit-th-0038",
    "th-TH|คุณอยู่ที่ไหน": "sit-th-0039",
    "th-TH|คุณอายุเท่าไหร่": "sit-th-0040",
    "th-TH|คุณพูดภาษาอังกฤษได้ไหม": "sit-th-0041",
    "th-TH|ผมกำลังเรียนภาษาไทย": "sit-th-0042",
    "th-TH|ผมพูดภาษาไทยได้นิดหน่อย": "sit-th-0043",
    "th-TH|ชื่อคุณเขียนยังไง": "sit-th-0044",
    "th-TH|คุณมาที่นี่ครั้งแรกหรือเปล่า": "sit-th-0045",
    "th-TH|คุณชอบเกาหลีไหม": "sit-th-0046",
    "th-TH|ผมเป็นนักเรียน": "sit-th-0047",
    "th-TH|ผมเป็นครู": "sit-th-0048",
    "th-TH|ผมเป็นหมอ": "sit-th-0049",
    "th-TH|ผมเป็นวิศวกร": "sit-th-0050",
    "th-TH|ผมเป็นดีไซเนอร์": "sit-th-0051",
    "th-TH|อาชีพของคุณคืออะไร": "sit-th-0052",
    "fr-FR|Comment ça va ?": "sit-fr-0003",
    "fr-FR|Ça va bien, merci.": "sit-fr-0004",
    "fr-FR|Enchanté(e).": "sit-fr-0005",
    "fr-FR|Comment tu t'appelles ?": "sit-fr-0006",
    "fr-FR|Je m'appelle Min.": "sit-fr-0007",
    "fr-FR|Au revoir !": "sit-fr-0008",
    "fr-FR|À bientôt !": "sit-fr-0009",
    "fr-FR|Coucou !": "sit-fr-0010",
    "fr-FR|Salut toi !": "sit-fr-0011",
    "fr-FR|Ça va ?": "sit-fr-0012",
    "fr-FR|Ça va bien ?": "sit-fr-0013",
    "fr-FR|Quoi de neuf ?": "sit-fr-0014",
    "fr-FR|Alors, quoi de neuf ?": "sit-fr-0015",
    "fr-FR|Ça fait longtemps !": "sit-fr-0016",
    "fr-FR|Ça fait un bail !": "sit-fr-0017",
    "fr-FR|Comment tu vas ?": "sit-fr-0018",
    "fr-FR|Tu vas bien ?": "sit-fr-0019",
    "fr-FR|Ça va, merci.": "sit-fr-0020",
    "fr-FR|Ça va très bien, merci.": "sit-fr-0021",
    "fr-FR|Bof…": "sit-fr-0022",
    "fr-FR|Comme ci comme ça.": "sit-fr-0023",
    "fr-FR|Ça peut aller.": "sit-fr-0024",
    "fr-FR|Pas mal.": "sit-fr-0025",
    "fr-FR|Très bien, merci.": "sit-fr-0026",
    "fr-FR|Ça va, et toi ?": "sit-fr-0027",
    "fr-FR|Tu as bien dormi ?": "sit-fr-0028",
    "fr-FR|Bien réveillé(e) ?": "sit-fr-0029",
    "fr-FR|Tu es déjà levé(e) ?": "sit-fr-0030",
    "fr-FR|Bonne journée !": "sit-fr-0031",
    "fr-FR|Enchanté(e) de vous rencontrer.": "sit-fr-0032",
    "fr-FR|Ravi(e) de faire votre connaissance.": "sit-fr-0033",
    "fr-FR|Comment vous appelez-vous ?": "sit-fr-0034",
    "fr-FR|Vous venez d'où ?": "sit-fr-0035",
    "fr-FR|Je viens de Corée.": "sit-fr-0036",
    "fr-FR|Je suis coréen(ne).": "sit-fr-0037",
    "fr-FR|Qu'est-ce que vous faites dans la vie ?": "sit-fr-0038",
    "fr-FR|Vous habitez où ?": "sit-fr-0039",
    "fr-FR|Vous avez quel âge ?": "sit-fr-0040",
    "fr-FR|Vous parlez anglais ?": "sit-fr-0041",
    "fr-FR|J'apprends le français.": "sit-fr-0042",
    "fr-FR|Je parle un peu français.": "sit-fr-0043",
    "fr-FR|Comment ça s'écrit ?": "sit-fr-0044",
    "fr-FR|C'est votre première fois ici ?": "sit-fr-0045",
    "fr-FR|Vous aimez la Corée ?": "sit-fr-0046",
    "fr-FR|Je suis étudiant(e).": "sit-fr-0047",
    "fr-FR|Je suis professeur.": "sit-fr-0048",
    "fr-FR|Je suis médecin.": "sit-fr-0049",
    "fr-FR|Je suis ingénieur(e).": "sit-fr-0050",
    "fr-FR|Quel est votre métier ?": "sit-fr-0051",
    "fr-FR|À plus !": "sit-fr-0052",
    "de-DE|Guten Abend.": "sit-de-0003",
    "de-DE|Freut mich.": "sit-de-0004",
    "de-DE|Wie geht es Ihnen?": "sit-de-0005",
    "de-DE|Wie heißt du?": "sit-de-0006",
    "de-DE|Ich heiße Min.": "sit-de-0007",
    "de-DE|Ich komme aus Korea.": "sit-de-0008",
    "de-DE|Tschüss!": "sit-de-0009",
    "de-DE|Na, alles klar?": "sit-de-0010",
    "de-DE|Wie geht's dir?": "sit-de-0011",
    "de-DE|Wie läuft's?": "sit-de-0012",
    "de-DE|Alles gut?": "sit-de-0013",
    "de-DE|Was geht ab?": "sit-de-0014",
    "de-DE|Na du!": "sit-de-0015",
    "de-DE|Moin!": "sit-de-0016",
    "de-DE|Servus!": "sit-de-0017",
    "de-DE|Grüß dich!": "sit-de-0018",
    "de-DE|Hallo zusammen!": "sit-de-0019",
    "de-DE|Danke, gut.": "sit-de-0020",
    "de-DE|Nicht so gut.": "sit-de-0021",
    "de-DE|Es geht.": "sit-de-0022",
    "de-DE|So lala.": "sit-de-0023",
    "de-DE|Ganz gut, danke.": "sit-de-0024",
    "de-DE|Bestens, danke.": "sit-de-0025",
    "de-DE|Mir geht's gut, und dir?": "sit-de-0026",
    "de-DE|Alles bestens.": "sit-de-0027",
    "de-DE|Hast du gut geschlafen?": "sit-de-0028",
    "de-DE|Gut ausgeschlafen?": "sit-de-0029",
    "de-DE|Schon wach?": "sit-de-0030",
    "de-DE|Einen schönen Tag noch!": "sit-de-0031",
    "de-DE|Freut mich, Sie kennenzulernen.": "sit-de-0032",
    "de-DE|Sehr angenehm.": "sit-de-0033",
    "de-DE|Wie heißen Sie?": "sit-de-0034",
    "de-DE|Woher kommen Sie?": "sit-de-0035",
    "de-DE|Ich komme aus Südkorea.": "sit-de-0036",
    "de-DE|Ich bin Koreaner/Koreanerin.": "sit-de-0037",
    "de-DE|Was machen Sie beruflich?": "sit-de-0038",
    "de-DE|Wo wohnen Sie?": "sit-de-0039",
    "de-DE|Wie alt sind Sie?": "sit-de-0040",
    "de-DE|Sprechen Sie Englisch?": "sit-de-0041",
    "de-DE|Ich lerne Deutsch.": "sit-de-0042",
    "de-DE|Ich spreche ein bisschen Deutsch.": "sit-de-0043",
    "de-DE|Wie schreibt man das?": "sit-de-0044",
    "de-DE|Sind Sie zum ersten Mal hier?": "sit-de-0045",
    "de-DE|Mögen Sie Korea?": "sit-de-0046",
    "de-DE|Ich bin Student(in).": "sit-de-0047",
    "de-DE|Ich bin Lehrer(in).": "sit-de-0048",
    "de-DE|Ich bin Arzt/Ärztin.": "sit-de-0049",
    "de-DE|Ich bin Ingenieur(in).": "sit-de-0050",
    "de-DE|Was ist Ihr Beruf?": "sit-de-0051",
    "de-DE|Bis bald!": "sit-de-0052",
    "id-ID|Selamat sore.": "sit-id-0003",
    "id-ID|Selamat malam.": "sit-id-0004",
    "id-ID|Senang bertemu dengan Anda.": "sit-id-0005",
    "id-ID|Siapa nama Anda?": "sit-id-0006",
    "id-ID|Nama saya Min.": "sit-id-0007",
    "id-ID|Saya dari Korea.": "sit-id-0008",
    "id-ID|Sampai jumpa!": "sit-id-0009",
    "id-ID|Hai!": "sit-id-0010",
    "id-ID|Halo semuanya!": "sit-id-0011",
    "id-ID|Apa kabar?": "sit-id-0012",
    "id-ID|Gimana kabarnya?": "sit-id-0013",
    "id-ID|Apa kabar hari ini?": "sit-id-0014",
    "id-ID|Lama nggak ketemu!": "sit-id-0015",
    "id-ID|Lama banget nggak ketemu!": "sit-id-0016",
    "id-ID|Ketemu lagi!": "sit-id-0017",
    "id-ID|Apa yang baru?": "sit-id-0018",
    "id-ID|Semua baik?": "sit-id-0019",
    "id-ID|Baik, terima kasih.": "sit-id-0020",
    "id-ID|Biasanya saja.": "sit-id-0021",
    "id-ID|Lumayan.": "sit-id-0022",
    "id-ID|Nggak buruk.": "sit-id-0023",
    "id-ID|Sangat baik, terima kasih.": "sit-id-0024",
    "id-ID|Baik-baik saja.": "sit-id-0025",
    "id-ID|Kabar baik, kamu?": "sit-id-0026",
    "id-ID|Semuanya lancar.": "sit-id-0027",
    "id-ID|Tidur nyenyak?": "sit-id-0028",
    "id-ID|Sudah bangun?": "sit-id-0029",
    "id-ID|Selamat pagi semua!": "sit-id-0030",
    "id-ID|Semoga harimu menyenangkan!": "sit-id-0031",
    "id-ID|Senang sekali bisa kenalan.": "sit-id-0032",
    "id-ID|Nama lengkap Anda siapa?": "sit-id-0033",
    "id-ID|Anda dari mana?": "sit-id-0034",
    "id-ID|Saya dari Korea Selatan.": "sit-id-0035",
    "id-ID|Saya orang Korea.": "sit-id-0036",
    "id-ID|Anda kerja di mana?": "sit-id-0037",
    "id-ID|Anda tinggal di mana?": "sit-id-0038",
    "id-ID|Umur Anda berapa?": "sit-id-0039",
    "id-ID|Anda bisa bahasa Inggris?": "sit-id-0040",
    "id-ID|Saya sedang belajar bahasa Indonesia.": "sit-id-0041",
    "id-ID|Saya bisa sedikit bahasa Indonesia.": "sit-id-0042",
    "id-ID|Nama Anda ditulis bagaimana?": "sit-id-0043",
    "id-ID|Ini pertama kali Anda ke sini?": "sit-id-0044",
    "id-ID|Anda suka Korea?": "sit-id-0045",
    "id-ID|Saya mahasiswa.": "sit-id-0046",
    "id-ID|Saya guru.": "sit-id-0047",
    "id-ID|Saya dokter.": "sit-id-0048",
    "id-ID|Saya insinyur.": "sit-id-0049",
    "id-ID|Saya desainer.": "sit-id-0050",
    "id-ID|Pekerjaan Anda apa?": "sit-id-0051",
    "id-ID|Sampai nanti!": "sit-id-0052",
    "pt-BR|Boa noite.": "sit-pt-0003",
    "pt-BR|Prazer em conhecer você.": "sit-pt-0004",
    "pt-BR|Como você está?": "sit-pt-0005",
    "pt-BR|Qual é o seu nome?": "sit-pt-0006",
    "pt-BR|Meu nome é Min.": "sit-pt-0007",
    "pt-BR|Sou da Coreia.": "sit-pt-0008",
    "pt-BR|Tchau!": "sit-pt-0009",
    "pt-BR|E aí, tudo bem?": "sit-pt-0010",
    "pt-BR|E aí?": "sit-pt-0011",
    "pt-BR|Tudo certo?": "sit-pt-0012",
    "pt-BR|Tudo tranquilo?": "sit-pt-0013",
    "pt-BR|Como vai?": "sit-pt-0014",
    "pt-BR|Como você vai?": "sit-pt-0015",
    "pt-BR|Quanto tempo!": "sit-pt-0016",
    "pt-BR|Há quanto tempo!": "sit-pt-0017",
    "pt-BR|Faz tempo que não te vejo!": "sit-pt-0018",
    "pt-BR|Que bom te ver!": "sit-pt-0019",
    "pt-BR|Tudo bem, obrigado.": "sit-pt-0020",
    "pt-BR|Mais ou menos.": "sit-pt-0021",
    "pt-BR|Vou levando.": "sit-pt-0022",
    "pt-BR|Não está ruim.": "sit-pt-0023",
    "pt-BR|Tudo ótimo, obrigado.": "sit-pt-0024",
    "pt-BR|Tudo tranquilo.": "sit-pt-0025",
    "pt-BR|Tudo bem, e você?": "sit-pt-0026",
    "pt-BR|Tudo andando bem.": "sit-pt-0027",
    "pt-BR|Dormiu bem?": "sit-pt-0028",
    "pt-BR|Já acordou?": "sit-pt-0029",
    "pt-BR|Bom dia, gente!": "sit-pt-0030",
    "pt-BR|Tenha um ótimo dia!": "sit-pt-0031",
    "pt-BR|Muito prazer em conhecer você.": "sit-pt-0032",
    "pt-BR|Qual é o seu nome completo?": "sit-pt-0033",
    "pt-BR|De onde você é?": "sit-pt-0034",
    "pt-BR|Sou da Coreia do Sul.": "sit-pt-0035",
    "pt-BR|Sou coreano/coreana.": "sit-pt-0036",
    "pt-BR|O que você faz?": "sit-pt-0037",
    "pt-BR|Onde você mora?": "sit-pt-0038",
    "pt-BR|Quantos anos você tem?": "sit-pt-0039",
    "pt-BR|Você fala inglês?": "sit-pt-0040",
    "pt-BR|Estou aprendendo português.": "sit-pt-0041",
    "pt-BR|Falo um pouco de português.": "sit-pt-0042",
    "pt-BR|Como se escreve seu nome?": "sit-pt-0043",
    "pt-BR|É sua primeira vez aqui?": "sit-pt-0044",
    "pt-BR|Você gosta do Brasil?": "sit-pt-0045",
    "pt-BR|Sou estudante.": "sit-pt-0046",
    "pt-BR|Sou professor/professora.": "sit-pt-0047",
    "pt-BR|Sou médico/médica.": "sit-pt-0048",
    "pt-BR|Sou engenheiro/engenheira.": "sit-pt-0049",
    "pt-BR|Sou designer.": "sit-pt-0050",
    "pt-BR|Qual é a sua profissão?": "sit-pt-0051",
    "pt-BR|Até logo!": "sit-pt-0052"
  };
  Object.keys(window.MALPOP_AUDIO_B2_MAP).forEach(function (k) {
    if (!window.MALPOP_AUDIO_MAP[k]) {
      window.MALPOP_AUDIO_MAP[k] = window.MALPOP_AUDIO_B2_BASE + window.MALPOP_AUDIO_B2_DIR + window.MALPOP_AUDIO_B2_MAP[k] + '.mp3';
    }
  });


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
    b2Map: window.MALPOP_AUDIO_B2_MAP || {},
    b2Base: window.MALPOP_AUDIO_B2_BASE || '',
    b2Dir: window.MALPOP_AUDIO_B2_DIR || '',
    /* 'local'(repo MP3) | 'b2'(Backblaze stream) | ''(no MP3 → 스마트 보이스) */
    source: function (lang, text) {
      var u = audioFor(lang, text);
      if (!u) return '';
      return u.indexOf(window.MALPOP_AUDIO_B2_BASE) === 0 ? 'b2' : 'local';
    },
    audioMap: window.MALPOP_AUDIO_MAP,
    sampleMap: window.MALPOP_AUDIO_SAMPLE_MAP || {},
    sampleMap: window.MALPOP_AUDIO_SAMPLE_MAP || {},
    engine: function () { return nativeTTS() ? 'native' : (webSynth() ? 'web' : 'none'); },
    isNative: function () { return !!nativeTTS(); },
    hasWeb: function () { return !!webSynth(); }
  };
})();
