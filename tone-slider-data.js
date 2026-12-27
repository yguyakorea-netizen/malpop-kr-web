/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🎭 눈치·온도 3단계 슬라이더 100세트 데이터 (v1.0 · 2026-12-27)
   · 10개 언어(en·ja·zh·es·fr·de·vi·th·id·pt) × 10세트 = 100세트
   · 각 항목: id / lang / category / situation_ko / casual·polite·formal({text, rom, ko}) /
     vibe_note_ko(눈치 포인트) / free_sample(언어별 첫 2세트만 true = 20세트 무료 / 80세트 Pro)
   · rom: ja=로마지 · zh=병음 · 그 외 8개 언어=한글 발음 표기 · ko=같은 온도의 한국어 대응 표현
   · window.MALPOP_KR_TONE — tone-slider-ui.js 가 읽어서 🎭 눈치·온도 3단계 슬라이더 화면을 그린다
   · 원본: tmp/tone_slider/kr_tone_100.json → tmp/build_kr_4pack_js.py 로 생성
   ═════════════════════════════════════════════════════════════ */
window.MALPOP_KR_TONE = {
 "id": "kr-tone-100",
 "title": "🎭 눈치·온도 3단계 슬라이더 100세트",
 "version": "1.0",
 "updated": "2026-12-27",
 "target": "kr.malpop.com",
 "notes": "10개 언어 × 10세트 = 100세트. 한 세트를 casual(친구·또래) ↔ polite(가게·동료·모르는 사람) ↔ formal(윗사람·격식) 3단계 슬라이더로. 각 언어 첫 2세트(총 20세트) 무료 / 80세트 Pro.",
 "langs": [
  {
   "id": "en",
   "flag": "🇺🇸",
   "name": "영어",
   "region": "미국·영어",
   "tts": "en-US"
  },
  {
   "id": "ja",
   "flag": "🇯🇵",
   "name": "일본어",
   "region": "일본",
   "tts": "ja-JP"
  },
  {
   "id": "zh",
   "flag": "🇨🇳",
   "name": "중국어",
   "region": "중국",
   "tts": "zh-CN"
  },
  {
   "id": "es",
   "flag": "🇪🇸",
   "name": "스페인어",
   "region": "스페인어권",
   "tts": "es-ES"
  },
  {
   "id": "fr",
   "flag": "🇫🇷",
   "name": "프랑스어",
   "region": "프랑스",
   "tts": "fr-FR"
  },
  {
   "id": "de",
   "flag": "🇩🇪",
   "name": "독일어",
   "region": "독일",
   "tts": "de-DE"
  },
  {
   "id": "vi",
   "flag": "🇻🇳",
   "name": "베트남어",
   "region": "베트남",
   "tts": "vi-VN"
  },
  {
   "id": "th",
   "flag": "🇹🇭",
   "name": "태국어",
   "region": "태국",
   "tts": "th-TH"
  },
  {
   "id": "id",
   "flag": "🇮🇩",
   "name": "인도네시아어",
   "region": "인도네시아",
   "tts": "id-ID"
  },
  {
   "id": "pt",
   "flag": "🇵🇹",
   "name": "포르투갈어",
   "region": "브라질·포르투갈",
   "tts": "pt-BR"
  }
 ],
 "stages": [
  {
   "id": "casual",
   "emoji": "🔥",
   "name": "캐주얼",
   "desc": "친구·또래"
  },
  {
   "id": "polite",
   "emoji": "🙂",
   "name": "정중",
   "desc": "가게·동료·모르는 사람"
  },
  {
   "id": "formal",
   "emoji": "🎩",
   "name": "격식",
   "desc": "윗사람·호텔·이메일"
  }
 ],
 "categories": [
  {
   "id": "greeting",
   "emoji": "👋",
   "name": "인사"
  },
  {
   "id": "thanks",
   "emoji": "🙏",
   "name": "감사"
  },
  {
   "id": "apology",
   "emoji": "🙇",
   "name": "사과"
  },
  {
   "id": "request",
   "emoji": "🙋",
   "name": "부탁·요청"
  },
  {
   "id": "cafe",
   "emoji": "☕",
   "name": "카페"
  },
  {
   "id": "restaurant",
   "emoji": "🍽️",
   "name": "식당"
  },
  {
   "id": "directions",
   "emoji": "🧭",
   "name": "길 묻기"
  },
  {
   "id": "invitation",
   "emoji": "🎉",
   "name": "초대·약속"
  },
  {
   "id": "refusal",
   "emoji": "🙅",
   "name": "거절"
  },
  {
   "id": "work",
   "emoji": "💼",
   "name": "직장·업무"
  }
 ],
 "count": 100,
 "free_count": 20,
 "per_lang": {
  "en": 10,
  "ja": 10,
  "zh": 10,
  "es": 10,
  "fr": 10,
  "de": 10,
  "vi": 10,
  "th": 10,
  "id": 10,
  "pt": 10
 },
 "items": [
  {
   "id": "kr-en-01",
   "lang": "en",
   "category": "greeting",
   "situation_ko": "처음 만난 사람에게 첫인사할 때",
   "casual": {
    "text": "Hey! I'm Minsu. Nice to meet you!",
    "rom": "헤이! 아임 민수. 나이스 투 밋 유!",
    "ko": "안녕! 난 민수야. 만나서 반가워."
   },
   "polite": {
    "text": "Hello! I'm Minsu. Nice to meet you.",
    "rom": "헬로! 아임 민수. 나이스 투 밋 유.",
    "ko": "안녕하세요! 민수예요. 만나서 반가워요."
   },
   "formal": {
    "text": "Good morning. My name is Minsu Park. It's a pleasure to meet you.",
    "rom": "굿 모닝. 마이 네임 이즈 민수 파크. 잇츠 어 플레저 투 밋 유.",
    "ko": "안녕하십니까. 박민수라고 합니다. 만나 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "'Hey'는 친구·또래에게만. 면접·첫 비즈니스 메일·손님에게는 'Hello'나 'Good morning'으로 시작하고, 'It's a pleasure to meet you'가 가장 격식 있는 첫인사.",
   "free_sample": true
  },
  {
   "id": "kr-en-02",
   "lang": "en",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'thanks'라고 말할 때",
   "casual": {
    "text": "Thanks a lot! You're a lifesaver.",
    "rom": "땡스 어 랏! 유어 어 라이프세이버.",
    "ko": "정말 고마워! 네가 날 살렸어."
   },
   "polite": {
    "text": "Thank you so much for your help.",
    "rom": "땡큐 소 머치 포 유어 헬프.",
    "ko": "도와주셔서 정말 감사해요."
   },
   "formal": {
    "text": "I sincerely appreciate your assistance.",
    "rom": "아이 신시어리 어프리시에이트 유어 어시스턴스.",
    "ko": "도와주신 데 대해 진심으로 감사드립니다."
   },
   "vibe_note_ko": "'Thanks'는 캐주얼, 'Thank you'는 기본 예절, 'I appreciate…'는 이메일·격식용. 윗사람에게 'Thanks'만 쓰면 가볍게 들린다.",
   "free_sample": true
  },
  {
   "id": "kr-en-03",
   "lang": "en",
   "category": "apology",
   "situation_ko": "늦어서 'sorry'라고 사과할 때",
   "casual": {
    "text": "Sorry I'm late! Traffic was crazy.",
    "rom": "쏘리 아임 레잇! 트래픽 워즈 크레이지.",
    "ko": "늦어서 미안! 차가 완전 막혔어."
   },
   "polite": {
    "text": "I'm so sorry I'm late. The traffic was terrible.",
    "rom": "아임 소 쏘리 아임 레잇. 더 트래픽 워즈 테러블.",
    "ko": "늦어서 정말 죄송해요. 차가 엄청 막혔어요."
   },
   "formal": {
    "text": "I sincerely apologize for the delay. There was heavy traffic.",
    "rom": "아이 신시어리 어폴로자이즈 포 더 딜레이. 데어 워즈 헤비 트래픽.",
    "ko": "지연되어 대단히 죄송합니다. 교통이 몹시 혼잡했습니다."
   },
   "vibe_note_ko": "'Sorry'만 반복하면 가벼워 보인다. 비즈니스에서는 'I apologize'가 격식이고, 이메일에는 'My apologies for…'가 자연스럽다.",
   "free_sample": false
  },
  {
   "id": "kr-en-04",
   "lang": "en",
   "category": "request",
   "situation_ko": "못 들은 말을 'say that again'으로 되물을 때",
   "casual": {
    "text": "Say that again?",
    "rom": "세이 댓 어게인?",
    "ko": "뭐라고? 다시 말해."
   },
   "polite": {
    "text": "Sorry, could you say that again?",
    "rom": "쏘리, 쿠드 유 세이 댓 어게인?",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "I beg your pardon. Would you mind repeating that?",
    "rom": "아이 베그 유어 파든. 우드 유 마인드 리피팅 댓?",
    "ko": "다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "'What?'은 친구끼리만. 모르는 사람에게는 'Sorry?' 또는 'Pardon?'이 안전하고, 'I beg your pardon'은 다소 격식·영국식이다.",
   "free_sample": false
  },
  {
   "id": "kr-en-05",
   "lang": "en",
   "category": "cafe",
   "situation_ko": "카페에서 아이스 아메리카노를 주문할 때",
   "casual": {
    "text": "I'll get an iced Americano.",
    "rom": "아일 겟 언 아이스드 아메리카노.",
    "ko": "나 아이스 아메리카노 할게."
   },
   "polite": {
    "text": "Can I get an iced Americano, please?",
    "rom": "캔 아이 겟 언 아이스드 아메리카노, 플리즈?",
    "ko": "아이스 아메리카노 한 잔 주세요."
   },
   "formal": {
    "text": "I'd like an iced Americano, please.",
    "rom": "아이드 라이크 언 아이스드 아메리카노, 플리즈.",
    "ko": "아이스 아메리카노 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "미국 카페는 'Can I get…?'이 기본이지만 영국·호텔에서는 'I'd like…'가 더 공손하다. 'Give me'는 주문에서도 무례하게 들린다.",
   "free_sample": false
  },
  {
   "id": "kr-en-06",
   "lang": "en",
   "category": "restaurant",
   "situation_ko": "예약한 식당에서 이름을 밝힐 때",
   "casual": {
    "text": "I've got a reservation under Kim.",
    "rom": "아이브 갓 어 레저베이션 언더 킴.",
    "ko": "김 이름으로 예약했어."
   },
   "polite": {
    "text": "Hello, I have a reservation under the name Kim.",
    "rom": "헬로, 아이 해브 어 레저베이션 언더 더 네임 킴.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "Good evening. I have a reservation under the name Kim.",
    "rom": "굿 이브닝. 아이 해브 어 레저베이션 언더 더 네임 킴.",
    "ko": "안녕하십니까. 김 이름으로 예약해 두었습니다."
   },
   "vibe_note_ko": "예약은 'under the name Kim'이 정답. 'I booked Kim'이라고 하면 '김이라는 사람을 예약했다'로 들린다.",
   "free_sample": false
  },
  {
   "id": "kr-en-07",
   "lang": "en",
   "category": "directions",
   "situation_ko": "거리에서 지나가는 사람에게 역을 물을 때",
   "casual": {
    "text": "Hey, where's the station?",
    "rom": "헤이, 웨어즈 더 스테이션?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "Excuse me, where is the station?",
    "rom": "익스큐즈 미, 웨어 이즈 더 스테이션?",
    "ko": "실례지만, 역이 어디예요?"
   },
   "formal": {
    "text": "Excuse me, could you tell me how to get to the station?",
    "rom": "익스큐즈 미, 쿠드 유 텔 미 하우 투 겟 투 더 스테이션?",
    "ko": "실례합니다, 역까지 가는 길을 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람에게 'Hey'로 시작하면 무례하게 들린다. 'Excuse me'로 시작하는 것이 기본.",
   "free_sample": false
  },
  {
   "id": "kr-en-08",
   "lang": "en",
   "category": "invitation",
   "situation_ko": "주말 저녁에 친구를 초대할 때",
   "casual": {
    "text": "You free this Saturday? Let's grab dinner.",
    "rom": "유 프리 디스 새터데이? 렛츠 그랩 디너.",
    "ko": "토요일 시간 돼? 저녁 먹자."
   },
   "polite": {
    "text": "Are you free this Saturday? Would you like to have dinner?",
    "rom": "아 유 프리 디스 새터데이? 우드 유 라이크 투 해브 디너?",
    "ko": "토요일에 시간 있으세요? 저녁 같이 드실래요?"
   },
   "formal": {
    "text": "Would you be available for dinner this Saturday evening?",
    "rom": "우드 유 비 어베일러블 포 디너 디스 새터데이 이브닝?",
    "ko": "토요일 저녁에 식사 자리를 마련하고 싶습니다. 괜찮으시겠습니까?"
   },
   "vibe_note_ko": "'Let's grab dinner'는 가벼운 친구 초대, 'Would you be available…'는 비즈니스·첫 데이트 초대에 맞는 격식.",
   "free_sample": false
  },
  {
   "id": "kr-en-09",
   "lang": "en",
   "category": "refusal",
   "situation_ko": "주말 초대를 'I'm afraid…'로 사양할 때",
   "casual": {
    "text": "Nah, I'm good. Maybe next time.",
    "rom": "나, 아임 굿. 메이비 넥스트 타임.",
    "ko": "아, 난 괜찮아. 다음에 하자."
   },
   "polite": {
    "text": "I'm sorry, that's a bit difficult for me.",
    "rom": "아임 쏘리, 댓츠 어 빗 디피컬트 포 미.",
    "ko": "죄송한데, 그건 좀 어려울 것 같아요."
   },
   "formal": {
    "text": "I'm afraid I won't be able to make it.",
    "rom": "아임 어프레이드 아이 원트 비 에이블 투 메이크 잇.",
    "ko": "아쉽지만 참석이 어려울 것 같습니다."
   },
   "vibe_note_ko": "단호한 'No.'는 원어민도 무례하게 느낀다. 'I'm afraid…' 또는 'That's a bit difficult'로 완곡하게.",
   "free_sample": false
  },
  {
   "id": "kr-en-10",
   "lang": "en",
   "category": "work",
   "situation_ko": "업무 마감일이 언제인지 물어볼 때",
   "casual": {
    "text": "Hey, when do you need this by?",
    "rom": "헤이, 웬 두 유 니드 디스 바이?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "Could you let me know when you need this by?",
    "rom": "쿠드 유 렛 미 노우 웬 유 니드 디스 바이?",
    "ko": "이거 언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "Could you please confirm the deadline for this request?",
    "rom": "쿠드 유 플리즈 컨펌 더 데드라인 포 디스 리퀘스트?",
    "ko": "이 건의 마감 기한을 확인해 주시겠습니까?"
   },
   "vibe_note_ko": "이메일 첫 줄은 'I hope this email finds you well'처럼 격식으로 여는 것이 안전하다. 'Hey'는 가까운 동료에게만.",
   "free_sample": false
  },
  {
   "id": "kr-ja-01",
   "lang": "ja",
   "category": "greeting",
   "situation_ko": "첫 대면에서 명함을 주고받으며 인사할 때",
   "casual": {
    "text": "やあ、ミンスだよ。よろしくね。",
    "rom": "Yaa, Minsu da yo. Yoroshiku ne.",
    "ko": "안녕, 민수야. 잘 부탁해."
   },
   "polite": {
    "text": "はじめまして。ミンスと申します。よろしくお願いします。",
    "rom": "Hajimemashite. Minsu to moushimasu. Yoroshiku onegaishimasu.",
    "ko": "처음 뵙겠습니다. 민수라고 합니다. 잘 부탁드립니다."
   },
   "formal": {
    "text": "初めてお目にかかります。朴民秀と申します。どうぞよろしくお願いいたします。",
    "rom": "Hajimete ome ni kakarimasu. Park Minsu to moushimasu. Douzo yoroshiku onegai itashimasu.",
    "ko": "처음 뵙겠습니다. 박민수라고 합니다. 아무쪼록 잘 부탁드립니다."
   },
   "vibe_note_ko": "'よろしくお願いします'는 만능이지만 격식 자리에서는 'お願いいたします'가 한 단계 높다. 친구끼리 'よろしくね'의 'ね'는 부드러운 말투.",
   "free_sample": true
  },
  {
   "id": "kr-ja-02",
   "lang": "ja",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'ありがとう'라고 말할 때",
   "casual": {
    "text": "ありがとう！助かったよ。",
    "rom": "Arigatou! Tasukatta yo.",
    "ko": "고마워! 살았다."
   },
   "polite": {
    "text": "手伝ってくれて、ありがとうございます。",
    "rom": "Tetsudatte kurete, arigatou gozaimasu.",
    "ko": "도와주셔서 감사합니다."
   },
   "formal": {
    "text": "ご協力いただき、誠にありがとうございます。",
    "rom": "Gokyouryoku itadaki, makoto ni arigatou gozaimasu.",
    "ko": "협조해 주셔서 진심으로 감사드립니다."
   },
   "vibe_note_ko": "윗사람에게 'ありがとう'만으로는 부족하다. 'ありがとうございます'가 기본이고, 비즈니스 메일은 '誠にありがとうございます'.",
   "free_sample": true
  },
  {
   "id": "kr-ja-03",
   "lang": "ja",
   "category": "apology",
   "situation_ko": "회의에 지각해 'すみません'으로 사과할 때",
   "casual": {
    "text": "ごめん、遅れた！渋滞してたんだ。",
    "rom": "Gomen, okureta! Juutai shiteta n da.",
    "ko": "미안, 늦었어! 차가 막혔어."
   },
   "polite": {
    "text": "遅れてすみません。渋滞していました。",
    "rom": "Okurete sumimasen. Juutai shite imashita.",
    "ko": "늦어서 죄송합니다. 차가 막혔습니다."
   },
   "formal": {
    "text": "遅刻いたしまして、大変申し訳ございません。",
    "rom": "Chikoku itashimashite, taihen moushiwake gozaimasen.",
    "ko": "지각하여 대단히 죄송합니다."
   },
   "vibe_note_ko": "일본 비즈니스에서는 'すみません'보다 '申し訳ございません'이 진짜 사과의 온도. 가벼운 'ごめん'은 친구끼리만.",
   "free_sample": false
  },
  {
   "id": "kr-ja-04",
   "lang": "ja",
   "category": "request",
   "situation_ko": "윗사람의 말을 'すみません、もう一度'로 되물을 때",
   "casual": {
    "text": "もう一回言って？",
    "rom": "Mou ikkai itte?",
    "ko": "다시 한번 말해 줘?"
   },
   "polite": {
    "text": "すみません、もう一度言っていただけますか。",
    "rom": "Sumimasen, mou ichido itte itadakemasu ka.",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "恐れ入りますが、もう一度おっしゃっていただけますでしょうか。",
    "rom": "Osoreirimasu ga, mou ichido osshatte itadakemasu deshou ka.",
    "ko": "송구하지만 다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "윗사람의 말을 되물을 때는 '言う'가 아니라 'おっしゃる'(존경어). '恐れ入りますが'를 앞에 붙이면 한층 정중하다.",
   "free_sample": false
  },
  {
   "id": "kr-ja-05",
   "lang": "ja",
   "category": "cafe",
   "situation_ko": "카페 점원에게 아이스 아메리카노를 주문할 때",
   "casual": {
    "text": "アイスアメリカーノ、ひとつで。",
    "rom": "Aisu amerikaano, hitotsu de.",
    "ko": "아이스 아메리카노 하나요."
   },
   "polite": {
    "text": "アイスアメリカーノを一つお願いします。",
    "rom": "Aisu amerikaano o hitotsu onegaishimasu.",
    "ko": "아이스 아메리카노 한 잔 부탁합니다."
   },
   "formal": {
    "text": "アイスアメリカーノを一ついただけますでしょうか。",
    "rom": "Aisu amerikaano o hitotsu itadakemasu deshou ka.",
    "ko": "아이스 아메리카노 한 잔 받을 수 있을까요?"
   },
   "vibe_note_ko": "가게에서 'ください'는 자연스럽지만 더 공손하게는 'いただけますか'. '〜で。'만 붙이면 아주 캐주얼한 카페 말투.",
   "free_sample": false
  },
  {
   "id": "kr-ja-06",
   "lang": "ja",
   "category": "restaurant",
   "situation_ko": "식당에서 'キムの名前で予約'이라고 이름을 말할 때",
   "casual": {
    "text": "キムで予約してあるけど。",
    "rom": "Kimu de yoyaku shite aru kedo.",
    "ko": "김 이름으로 예약했는데."
   },
   "polite": {
    "text": "キムの名前で予約したのですが。",
    "rom": "Kimu no namae de yoyaku shita no desu ga.",
    "ko": "김 이름으로 예약했는데요."
   },
   "formal": {
    "text": "キムの名前で予約しております。確認をお願いできますでしょうか。",
    "rom": "Kimu no namae de yoyaku shite orimasu. Kakunin o onegai dekimasu deshou ka.",
    "ko": "김 이름으로 예약해 두었습니다. 확인 부탁드릴 수 있을까요?"
   },
   "vibe_note_ko": "'予約したのですが'처럼 '〜のですが'를 붙이면 말을 부드럽게 거는 일본식 표현이 된다.",
   "free_sample": false
  },
  {
   "id": "kr-ja-07",
   "lang": "ja",
   "category": "directions",
   "situation_ko": "역까지 가는 길을 'すみません'으로 물어볼 때",
   "casual": {
    "text": "ねえ、駅どこ？",
    "rom": "Nee, eki doko?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "すみません、駅はどこですか。",
    "rom": "Sumimasen, eki wa doko desu ka.",
    "ko": "실례지만, 역은 어디예요?"
   },
   "formal": {
    "text": "恐れ入りますが、駅までの道を教えていただけますでしょうか。",
    "rom": "Osoreirimasu ga, eki made no michi o oshiete itadakemasu deshou ka.",
    "ko": "송구하지만 역까지 가는 길을 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람을 부를 때 'ねえ'는 실례. 'すみません'으로 시작하는 것이 일본의 기본.",
   "free_sample": false
  },
  {
   "id": "kr-ja-08",
   "lang": "ja",
   "category": "invitation",
   "situation_ko": "주말 저녁 식사에 'ご都合はいかがですか'로 초대할 때",
   "casual": {
    "text": "土曜日ひま？ご飯食べに行こうよ。",
    "rom": "Doyoubi hima? Gohan tabe ni ikou yo.",
    "ko": "토요일 시간 돼? 밥 먹으러 가자."
   },
   "polite": {
    "text": "土曜日はお時間ありますか。一緒にご飯はいかがですか。",
    "rom": "Doyoubi wa ojikan arimasu ka. Issho ni gohan wa ikaga desu ka.",
    "ko": "토요일에 시간 있으세요? 같이 식사 어떠세요?"
   },
   "formal": {
    "text": "土曜日のご都合はいかがでしょうか。ぜひお食事に伺えればと存じます。",
    "rom": "Doyoubi no gotsugou wa ikaga deshou ka. Zehi oshokuji ni ukagaereba to zonjimasu.",
    "ko": "토요일 일정이 어떠신지요. 괜찮으시면 식사 자리에 찾아뵙고 싶습니다."
   },
   "vibe_note_ko": "'ひま？'는 가까운 사이에만. 윗사람에게는 'お時間ありますか'·'ご都合はいかがですか'.",
   "free_sample": false
  },
  {
   "id": "kr-ja-09",
   "lang": "ja",
   "category": "refusal",
   "situation_ko": "초대를 'ちょっと難しいです'로 완곡하게 거절할 때",
   "casual": {
    "text": "ごめん、その日は無理かも。",
    "rom": "Gomen, sono hi wa muri kamo.",
    "ko": "미안, 그날은 안 될 것 같아."
   },
   "polite": {
    "text": "すみません、その日はちょっと難しいです。",
    "rom": "Sumimasen, sono hi wa chotto muzukashii desu.",
    "ko": "죄송한데 그날은 좀 어려워요."
   },
   "formal": {
    "text": "申し訳ございませんが、その日は伺うことが難しそうです。",
    "rom": "Moushiwake gozaimasen ga, sono hi wa ukagau koto ga muzukashisou desu.",
    "ko": "죄송합니다만, 그날은 참석이 어려울 것 같습니다."
   },
   "vibe_note_ko": "일본어 'ちょっと…'는 거절의 신호. '難しいです'는 부드러운 'NO'이니 긍정으로 듣지 말 것.",
   "free_sample": false
  },
  {
   "id": "kr-ja-10",
   "lang": "ja",
   "category": "work",
   "situation_ko": "업무 마감일을 상사에게 확인할 때",
   "casual": {
    "text": "これ、いつまでにやればいい？",
    "rom": "Kore, itsu made ni yareba ii?",
    "ko": "이거 언제까지 하면 돼?"
   },
   "polite": {
    "text": "これ、いつまでに提出すればいいですか。",
    "rom": "Kore, itsu made ni teishutsu sureba ii desu ka.",
    "ko": "이거 언제까지 제출하면 될까요?"
   },
   "formal": {
    "text": "恐れ入りますが、この件の締め切りをご確認いただけますでしょうか。",
    "rom": "Osoreirimasu ga, kono ken no shimekiri o gokakunin itadakemasu deshou ka.",
    "ko": "송구하지만 이 건의 마감을 확인해 주시겠습니까?"
   },
   "vibe_note_ko": "일본 비즈니스 메일은 'お世話になっております'로 시작하는 것이 예절. '締め切り'는 윗사람에게도 쓰지만 'ご確認いただけますでしょうか'로 부드럽게.",
   "free_sample": false
  },
  {
   "id": "kr-zh-01",
   "lang": "zh",
   "category": "greeting",
   "situation_ko": "첫 만남에서 '你'와 '您' 사이에서 고민될 때",
   "casual": {
    "text": "嗨，我叫民秀，很高兴认识你！",
    "rom": "Hāi, wǒ jiào Mínxiù, hěn gāoxìng rènshi nǐ!",
    "ko": "안녕, 난 민수야. 만나서 반가워."
   },
   "polite": {
    "text": "你好，我叫民秀，很高兴认识您。",
    "rom": "Nǐ hǎo, wǒ jiào Mínxiù, hěn gāoxìng rènshi nín.",
    "ko": "안녕하세요, 민수라고 해요. 만나 뵙게 되어 반갑습니다."
   },
   "formal": {
    "text": "您好，初次见面，我叫朴民秀，请多关照。",
    "rom": "Nín hǎo, chūcì jiànmiàn, wǒ jiào Pǔ Mínxiù, qǐng duō guānzhào.",
    "ko": "안녕하십니까. 처음 뵙겠습니다. 박민수라고 합니다. 잘 부탁드립니다."
   },
   "vibe_note_ko": "'你'는 친구·또래, '您'은 윗사람·손님. 첫 만남에서 '您'를 쓰면 한 단계 공손해지고, '请多关照'는 비즈니스 첫인사 단골이다.",
   "free_sample": true
  },
  {
   "id": "kr-zh-02",
   "lang": "zh",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 '谢谢'라고 말할 때",
   "casual": {
    "text": "谢啦！帮大忙了。",
    "rom": "Xiè la! Bāng dà máng le.",
    "ko": "고마워! 큰 도움 됐어."
   },
   "polite": {
    "text": "谢谢你帮忙。",
    "rom": "Xièxie nǐ bāngmáng.",
    "ko": "도와주셔서 감사해요."
   },
   "formal": {
    "text": "非常感谢您的帮助。",
    "rom": "Fēicháng gǎnxiè nín de bāngzhù.",
    "ko": "도와주신 데 대해 대단히 감사드립니다."
   },
   "vibe_note_ko": "'谢谢'만으로도 충분하지만 격식 자리에는 '非常感谢您'처럼 '您'을 꼭 넣는다. '谢啦'는 친구끼리만.",
   "free_sample": true
  },
  {
   "id": "kr-zh-03",
   "lang": "zh",
   "category": "apology",
   "situation_ko": "약속에 늦어 '不好意思'로 사과할 때",
   "casual": {
    "text": "抱歉，我迟到了！路上堵车。",
    "rom": "Bàoqiàn, wǒ chídào le! Lùshang dǔchē.",
    "ko": "미안, 늦었어! 길이 막혔어."
   },
   "polite": {
    "text": "不好意思，我迟到了。路上有点堵车。",
    "rom": "Bù hǎoyìsi, wǒ chídào le. Lùshang yǒudiǎn dǔchē.",
    "ko": "죄송해요, 늦었어요. 차가 좀 막혔어요."
   },
   "formal": {
    "text": "非常抱歉，因为交通拥堵迟到了，请您谅解。",
    "rom": "Fēicháng bàoqiàn, yīnwèi jiāotōng yōngdǔ chídào le, qǐng nín liàngjiě.",
    "ko": "교통이 혼잡하여 늦었습니다. 양해해 주시기 바랍니다."
   },
   "vibe_note_ko": "중국어엔 '对不起'도 있지만 일상에선 '不好意思'가 더 흔하다. 정식 사과·이메일에는 '非常抱歉…请谅解'.",
   "free_sample": false
  },
  {
   "id": "kr-zh-04",
   "lang": "zh",
   "category": "request",
   "situation_ko": "다시 말해 달라고 '麻烦您'로 부탁할 때",
   "casual": {
    "text": "你再说一遍？",
    "rom": "Nǐ zài shuō yí biàn?",
    "ko": "다시 한번 말해 줄래?"
   },
   "polite": {
    "text": "不好意思，你能再说一遍吗？",
    "rom": "Bù hǎoyìsi, nǐ néng zài shuō yí biàn ma?",
    "ko": "죄송한데, 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "麻烦您再说一遍，可以吗？",
    "rom": "Máfan nín zài shuō yí biàn, kěyǐ ma?",
    "ko": "번거롭지만 다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "'你再说一遍'는 억양이 올라가면 시비처럼 들린다. '麻烦您…可以吗'로 부탁하면 훨씬 부드럽다.",
   "free_sample": false
  },
  {
   "id": "kr-zh-05",
   "lang": "zh",
   "category": "cafe",
   "situation_ko": "카페에서 '我要…'로 아이스 아메리카노를 주문할 때",
   "casual": {
    "text": "来一杯冰美式。",
    "rom": "Lái yì bēi bīng měishì.",
    "ko": "아이스 아메리카노 한 잔 줘."
   },
   "polite": {
    "text": "我要一杯冰美式，谢谢。",
    "rom": "Wǒ yào yì bēi bīng měishì, xièxie.",
    "ko": "아이스 아메리카노 한 잔 주세요."
   },
   "formal": {
    "text": "您好，麻烦给我一杯冰美式，谢谢。",
    "rom": "Nín hǎo, máfan gěi wǒ yì bēi bīng měishì, xièxie.",
    "ko": "안녕하세요, 아이스 아메리카노 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "중국 카페는 '我要…'가 기본 주문. 격식은 '麻烦给我…'로 시작하면 공손해진다.",
   "free_sample": false
  },
  {
   "id": "kr-zh-06",
   "lang": "zh",
   "category": "restaurant",
   "situation_ko": "식당에서 '姓金'이라고 예약 이름을 밝힐 때",
   "casual": {
    "text": "我订了位，姓金。",
    "rom": "Wǒ dìng le wèi, xìng Jīn.",
    "ko": "예약했는데, 김이라고 했어."
   },
   "polite": {
    "text": "你好，我订了位子，姓金。",
    "rom": "Nǐ hǎo, wǒ dìng le wèizǐ, xìng Jīn.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "您好，我预订了位子，姓氏是金。",
    "rom": "Nín hǎo, wǒ yùdìng le wèizǐ, xìngshì shì Jīn.",
    "ko": "안녕하십니까. 김 성으로 예약해 두었습니다."
   },
   "vibe_note_ko": "정식 예약은 '预订'를 쓴다. '姓金'은 '성이 김'이라는 뜻이고, 이름이 '김'인 것과 헷갈리지 말 것.",
   "free_sample": false
  },
  {
   "id": "kr-zh-07",
   "lang": "zh",
   "category": "directions",
   "situation_ko": "지하철역 가는 길을 '请问'로 물어볼 때",
   "casual": {
    "text": "哎，地铁站在哪儿？",
    "rom": "Āi, dìtiězhàn zài nǎr?",
    "ko": "저기, 지하철역 어디야?"
   },
   "polite": {
    "text": "不好意思，请问地铁站在哪儿？",
    "rom": "Bù hǎoyìsi, qǐngwèn dìtiězhàn zài nǎr?",
    "ko": "실례지만, 지하철역이 어디예요?"
   },
   "formal": {
    "text": "劳驾，请问地铁站怎么走？",
    "rom": "Láojià, qǐngwèn dìtiězhàn zěnme zǒu?",
    "ko": "실례합니다, 지하철역까지 어떻게 가는지 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람에게 말을 걸 때는 '请问'이 뼈. '哎'는 한국의 '야'처럼 가볍게 불러도 된다고 생각하면 무례하게 들린다.",
   "free_sample": false
  },
  {
   "id": "kr-zh-08",
   "lang": "zh",
   "category": "invitation",
   "situation_ko": "저녁 식사에 '赏光'까지 붙여 초대할 때",
   "casual": {
    "text": "周六有空吗？一起吃个饭吧。",
    "rom": "Zhōuliù yǒukòng ma? Yìqǐ chī ge fàn ba.",
    "ko": "토요일 시간 돼? 밥 먹자."
   },
   "polite": {
    "text": "周六您有空吗？想请您一起吃顿便饭。",
    "rom": "Zhōuliù nín yǒukòng ma? Xiǎng qǐng nín yìqǐ chī dùn biànfàn.",
    "ko": "토요일에 시간 있으세요? 식사 한번 대접하고 싶어요."
   },
   "formal": {
    "text": "不知您周六是否有空？想请您赏光共进晚餐。",
    "rom": "Bùzhī nín zhōuliù shìfǒu yǒukòng? Xiǎng qǐng nín shǎngguāng gòngjìn wǎncān.",
    "ko": "토요일 혹시 시간 괜찮으실지요? 저녁 자리에 모시고 싶습니다."
   },
   "vibe_note_ko": "'请吃饭' 초대에는 '赏光(얼굴을 빛내다)'까지 붙이면 격식. '有空吗'만 물으면 거절도 편하게 받아들인다.",
   "free_sample": false
  },
  {
   "id": "kr-zh-09",
   "lang": "zh",
   "category": "refusal",
   "situation_ko": "초대를 '不太方便'으로 완곡하게 거절할 때",
   "casual": {
    "text": "算了吧，我那天不行。",
    "rom": "Suàn le ba, wǒ nà tiān bùxíng.",
    "ko": "됐어, 난 그날 안 돼."
   },
   "polite": {
    "text": "不好意思，那天我可能不太方便。",
    "rom": "Bù hǎoyìsi, nà tiān wǒ kěnéng bútài fāngbiàn.",
    "ko": "죄송한데 그날은 좀 어려울 것 같아요."
   },
   "formal": {
    "text": "很抱歉，那天恐怕无法参加。",
    "rom": "Hěn bàoqiàn, nà tiān kǒngpà wúfǎ cānjiā.",
    "ko": "죄송합니다만 그날은 참석하기 어려울 것 같습니다."
   },
   "vibe_note_ko": "'不行'는 단호한 거절로 들린다. '不太方便'·'恐怕无法…'가 완곡한 중국식 거절.",
   "free_sample": false
  },
  {
   "id": "kr-zh-10",
   "lang": "zh",
   "category": "work",
   "situation_ko": "프로젝트 마감일을 '截止日期'로 물어볼 때",
   "casual": {
    "text": "这个什么时候要？",
    "rom": "Zhège shénme shíhou yào?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "请问这个截止日期是什么时候？",
    "rom": "Qǐngwèn zhège jiézhǐ rìqī shì shénme shíhou?",
    "ko": "이거 마감일이 언제인지 여쭤봐도 될까요?"
   },
   "formal": {
    "text": "冒昧请教一下，这个项目的截止日期是什么时候？",
    "rom": "Màomèi qǐngjiào yíxià, zhège xiàngmù de jiézhǐ rìqī shì shénme shíhou?",
    "ko": "실례를 무릅쓰고 여쭙니다만, 이 업무의 마감 기한이 언제입니까?"
   },
   "vibe_note_ko": "중국 비즈니스에선 용건부터 말하고 '您'을 붙이는 게 신뢰를 준다. '冒昧(실례를 무릅쓰고)'는 격식 표현.",
   "free_sample": false
  },
  {
   "id": "kr-es-01",
   "lang": "es",
   "category": "greeting",
   "situation_ko": "스페인어권 첫 만남에서 'tú/usted'를 고를 때",
   "casual": {
    "text": "¡Hola! Soy Minsu, ¿qué tal?",
    "rom": "올라! 소이 민수, 케 딸?",
    "ko": "안녕! 난 민수야, 잘 지내?"
   },
   "polite": {
    "text": "Hola, soy Minsu. Mucho gusto.",
    "rom": "올라, 소이 민수. 무초 구스토.",
    "ko": "안녕하세요, 민수예요. 만나서 반가워요."
   },
   "formal": {
    "text": "Buenos días, mi nombre es Minsu Park. Es un placer conocerle.",
    "rom": "부에노스 디아스, 미 놈브레 에스 민수 파르크. 에스 운 플라세르 꼬노세를레.",
    "ko": "안녕하십니까, 박민수라고 합니다. 만나 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "스페인어는 'tú'(반말)와 'usted'(존댓말)의 구분이 온도의 핵심. '¿qué tal?'은 친구끼리, 'Es un placer conocerle'는 격식.",
   "free_sample": true
  },
  {
   "id": "kr-es-02",
   "lang": "es",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'gracias'라고 말할 때",
   "casual": {
    "text": "¡Gracias, me salvaste!",
    "rom": "그라시아스, 메 살바스테!",
    "ko": "고마워, 살았다!"
   },
   "polite": {
    "text": "Muchas gracias por su ayuda.",
    "rom": "무차스 그라시아스 포르 수 아유다.",
    "ko": "도와주셔서 정말 감사해요."
   },
   "formal": {
    "text": "Le agradezco sinceramente su colaboración.",
    "rom": "레 아그라데스코 신세라멘테 수 꼴라보라시온.",
    "ko": "협조해 주신 데 대해 진심으로 감사드립니다."
   },
   "vibe_note_ko": "'Gracias'는 어디서나, 'Le agradezco…'는 격식 서한·비즈니스. 'su ayuda'처럼 'su'를 쓰면 자동으로 존댓말이 된다.",
   "free_sample": true
  },
  {
   "id": "kr-es-03",
   "lang": "es",
   "category": "apology",
   "situation_ko": "늦어서 'perdón'이라고 사과할 때",
   "casual": {
    "text": "¡Perdona, llego tarde! Había mucho tráfico.",
    "rom": "페르도나, 예고 타르데! 아비아 무초 트라피코.",
    "ko": "미안, 늦었어! 차가 막혔어."
   },
   "polite": {
    "text": "Perdón, llego tarde. Había mucho tráfico.",
    "rom": "페르돈, 예고 타르데. 아비아 무초 트라피코.",
    "ko": "죄송해요, 늦었어요. 차가 많이 막혔어요."
   },
   "formal": {
    "text": "Disculpe la demora. Lamentablemente había mucho tráfico.",
    "rom": "디스꿀페 라 데모라. 라멘타블레멘테 아비아 무초 트라피코.",
    "ko": "지연되어 죄송합니다. 유감스럽게도 교통이 몹시 막혔습니다."
   },
   "vibe_note_ko": "스페인은 'Perdona/Perdone'로 반말·존댓말이 갈린다. 라틴아메리카에선 'Disculpe'·'Lo siento'가 더 흔하다.",
   "free_sample": false
  },
  {
   "id": "kr-es-04",
   "lang": "es",
   "category": "request",
   "situation_ko": "다시 말해 달라고 '¿puede repetir?'로 부탁할 때",
   "casual": {
    "text": "¿Qué dijiste? Repite, porfa.",
    "rom": "케 디히스테? 레피테, 포르파.",
    "ko": "뭐라고? 다시 말해 줘."
   },
   "polite": {
    "text": "Perdón, ¿puede repetir, por favor?",
    "rom": "페르돈, 푸에데 레피티르, 포르 파보르?",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "¿Podría repetirlo, por favor?",
    "rom": "포드리아 레피티를로, 포르 파보르?",
    "ko": "다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "'¿Puede…?'가 정중, '¿Podría…?'는 한 단계 더 공손한 조건법. 'porfa'는 친구끼리만.",
   "free_sample": false
  },
  {
   "id": "kr-es-05",
   "lang": "es",
   "category": "cafe",
   "situation_ko": "바에서 'un americano con hielo'를 주문할 때",
   "casual": {
    "text": "Ponme un americano con hielo.",
    "rom": "폰메 운 아메리카노 콘 이엘로.",
    "ko": "아이스 아메리카노 한 잔 줘."
   },
   "polite": {
    "text": "Un americano con hielo, por favor.",
    "rom": "운 아메리카노 콘 이엘로, 포르 파보르.",
    "ko": "아이스 아메리카노 한 잔 주세요."
   },
   "formal": {
    "text": "Quisiera un americano con hielo, por favor.",
    "rom": "키시에라 운 아메리카노 콘 이엘로, 포르 파보르.",
    "ko": "아이스 아메리카노 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "스페인 바에서는 'Ponme…'가 자연스럽지만 라틴아메리카·격식에선 'Quisiera…(원합니다)'가 안전하다.",
   "free_sample": false
  },
  {
   "id": "kr-es-06",
   "lang": "es",
   "category": "restaurant",
   "situation_ko": "식당에서 'a nombre de Kim'으로 예약 이름을 밝힐 때",
   "casual": {
    "text": "Tengo reserva a nombre de Kim.",
    "rom": "텡고 레세르바 아 놈브레 데 킴.",
    "ko": "김 이름으로 예약했어."
   },
   "polite": {
    "text": "Hola, tengo una reserva a nombre de Kim.",
    "rom": "올라, 텡고 우나 레세르바 아 놈브레 데 킴.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "Buenas noches, tengo una reserva a nombre de Kim.",
    "rom": "부에나스 노체스, 텡고 우나 레세르바 아 놈브레 데 킴.",
    "ko": "안녕하십니까, 김 이름으로 예약해 두었습니다."
   },
   "vibe_note_ko": "'a nombre de + 이름'이 예약 이름 표현. 'Buenas noches'로 여는 것이 저녁 식당의 격식 인사.",
   "free_sample": false
  },
  {
   "id": "kr-es-07",
   "lang": "es",
   "category": "directions",
   "situation_ko": "역 가는 길을 'Disculpe'로 물어볼 때",
   "casual": {
    "text": "Oye, ¿dónde está la estación?",
    "rom": "오예, 돈데 에스타 라 에스타시온?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "Disculpe, ¿dónde está la estación?",
    "rom": "디스꿀페, 돈데 에스타 라 에스타시온?",
    "ko": "실례지만, 역이 어디예요?"
   },
   "formal": {
    "text": "Disculpe, ¿podría decirme cómo llegar a la estación?",
    "rom": "디스꿀페, 포드리아 데시르메 꼬모 예가르 아 라 에스타시온?",
    "ko": "실례합니다, 역까지 가는 길을 알려 주시겠습니까?"
   },
   "vibe_note_ko": "'Oye'는 친구에게만. 낯선 사람에게는 'Disculpe'로 시작해야 무례하지 않다.",
   "free_sample": false
  },
  {
   "id": "kr-es-08",
   "lang": "es",
   "category": "invitation",
   "situation_ko": "주말 저녁 약속을 '¿Le gustaría cenar?'로 잡을 때",
   "casual": {
    "text": "¿Tienes plan el sábado? ¿Vamos a cenar?",
    "rom": "티에네스 플란 엘 사바도? 바모스 아 세나르?",
    "ko": "토요일 시간 돼? 저녁 먹자."
   },
   "polite": {
    "text": "¿Tiene tiempo el sábado? ¿Le gustaría cenar juntos?",
    "rom": "티에네 티엠포 엘 사바도? 레 구스타리아 세나르 훈토스?",
    "ko": "토요일에 시간 있으세요? 저녁 같이 드실래요?"
   },
   "formal": {
    "text": "¿Tendría disponibilidad el sábado por la noche? Me encantaría invitarle a cenar.",
    "rom": "텐드리아 디스포니빌리다드 엘 사바도 포르 라 노체? 메 엔칸타리아 인비타를레 아 세나르.",
    "ko": "토요일 저녁 혹시 시간 괜찮으신지요? 저녁 식사에 모시고 싶습니다."
   },
   "vibe_note_ko": "일정을 물을 때 '¿Tiene tiempo…?'는 존댓말. 친구에게는 '¿Tienes plan…?' 반말로 묻는다.",
   "free_sample": false
  },
  {
   "id": "kr-es-09",
   "lang": "es",
   "category": "refusal",
   "situation_ko": "초대를 'me viene mal'로 거절할 때",
   "casual": {
    "text": "Va a ser que no. Lo siento.",
    "rom": "바 아 세르 케 노. 로 시엔토.",
    "ko": "아, 그날은 안 될 것 같아. 미안."
   },
   "polite": {
    "text": "Lo siento, ese día me viene mal.",
    "rom": "로 시엔토, 에세 디아 메 비에네 말.",
    "ko": "죄송한데 그날은 좀 어려워요."
   },
   "formal": {
    "text": "Lamentablemente, ese día no me será posible asistir.",
    "rom": "라멘타블레멘테, 에세 디아 노 메 세라 포시블레 아시스티르.",
    "ko": "유감이지만 그날은 참석이 어렵습니다."
   },
   "vibe_note_ko": "'No me viene bien'이 일상 거절, 'no me será posible'은 격식. 'Va a ser que no'는 다소 무뚝뚝하게 들릴 수 있다.",
   "free_sample": false
  },
  {
   "id": "kr-es-10",
   "lang": "es",
   "category": "work",
   "situation_ko": "업무 마감을 'fecha límite'로 확인할 때",
   "casual": {
    "text": "¿Para cuándo lo necesitas?",
    "rom": "파라 쿠안도 로 네세시타스?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "¿Podría decirme para cuándo lo necesita?",
    "rom": "포드리아 데시르메 파라 쿠안도 로 네세시타?",
    "ko": "언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "¿Podría confirmarme la fecha límite de este documento?",
    "rom": "포드리아 콘피르마르메 라 페차 리미테 데 에스테 도쿠멘토?",
    "ko": "이 문서의 마감 기한을 확인해 주시겠습니까?"
   },
   "vibe_note_ko": "스페인 비즈니스에선 동료에게도 'tú'를 쓰지만, 첫 이메일·거래처에는 'usted'로 시작하는 것이 안전하다.",
   "free_sample": false
  },
  {
   "id": "kr-fr-01",
   "lang": "fr",
   "category": "greeting",
   "situation_ko": "프랑스 첫 만남에서 'tu/vous'를 고를 때",
   "casual": {
    "text": "Salut ! Moi c'est Minsu, ça va ?",
    "rom": "살뤼! 무아 세 민수, 사 바?",
    "ko": "안녕! 난 민수야, 잘 지내?"
   },
   "polite": {
    "text": "Bonjour ! Je m'appelle Minsu, enchanté.",
    "rom": "봉주르! 주 마펠 민수, 앙상테.",
    "ko": "안녕하세요! 민수라고 해요. 만나서 반가워요."
   },
   "formal": {
    "text": "Bonjour, je me présente : Minsu Park. Je suis ravi de faire votre connaissance.",
    "rom": "봉주르, 주 므 프레장트: 민수 파르크. 주 쉬 라비 드 페르 보트르 꼬네상스.",
    "ko": "안녕하십니까, 박민수라고 합니다. 만나 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "'Salut'은 친구끼리만, 모르는 사람·윗사람에겐 'Bonjour'가 기본. 처음엔 'vous'를 쓰고 친해지면 'tu'로 넘어간다.",
   "free_sample": true
  },
  {
   "id": "kr-fr-02",
   "lang": "fr",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'merci'라고 말할 때",
   "casual": {
    "text": "Merci, tu me sauves !",
    "rom": "메르시, 튀 므 소브!",
    "ko": "고마워, 살았다!"
   },
   "polite": {
    "text": "Merci beaucoup pour votre aide.",
    "rom": "메르시 보쿠 포르 보트르 에드.",
    "ko": "도와주셔서 정말 감사해요."
   },
   "formal": {
    "text": "Je vous remercie sincèrement pour votre précieuse collaboration.",
    "rom": "주 부 르메르시 생세르망 포르 보트르 프레시외즈 꼴라보라시옹.",
    "ko": "소중한 도움에 진심으로 감사드립니다."
   },
   "vibe_note_ko": "프랑스어는 'Merci'보다 'Je vous remercie'가 격식. 'votre'를 쓰면 자동으로 존댓말이 된다.",
   "free_sample": true
  },
  {
   "id": "kr-fr-03",
   "lang": "fr",
   "category": "apology",
   "situation_ko": "늦어서 'désolé'라고 사과할 때",
   "casual": {
    "text": "Désolé, je suis en retard ! Il y avait plein de monde.",
    "rom": "데졸레, 주 쉬 앙 르타르! 일리 아베 플랑 드 몽드.",
    "ko": "미안, 늦었어! 사람이 엄청 많았어."
   },
   "polite": {
    "text": "Désolé de vous déranger, je suis en retard.",
    "rom": "데졸레 드 부 데랑제, 주 쉬 앙 르타르.",
    "ko": "죄송해요, 늦었어요."
   },
   "formal": {
    "text": "Je vous prie de m'excuser pour ce retard. Les embouteillages étaient très importants.",
    "rom": "주 부 프리 드 멕스퀴제 포르 스 르타르. 레 장부티아주 에트 트레 앵포르탕.",
    "ko": "지연되어 사과드립니다. 교통 정체가 심했습니다."
   },
   "vibe_note_ko": "'Je suis désolé'는 '미안해요', 'Je vous prie de m'excuser'는 격식. 회사에선 'Excusez-moi pour le retard'가 자연스럽다.",
   "free_sample": false
  },
  {
   "id": "kr-fr-04",
   "lang": "fr",
   "category": "request",
   "situation_ko": "다시 말해 달라고 'pourriez-vous répéter'로 부탁할 때",
   "casual": {
    "text": "Quoi ? Répète, s'il te plaît.",
    "rom": "쿠아? 레펫, 실 티 플레.",
    "ko": "뭐라고? 다시 말해 줘."
   },
   "polite": {
    "text": "Pardon, pourriez-vous répéter s'il vous plaît ?",
    "rom": "파르동, 푸리에 부 레페테 실 부 플레?",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "Je vous prie de bien vouloir me le répéter.",
    "rom": "주 부 프리 드 비앙 불루아르 므 르 레페테.",
    "ko": "번거로우시겠지만 다시 한번 말씀해 주시기를 청합니다."
   },
   "vibe_note_ko": "프랑스어 반말 's'il te plaît' ↔ 존댓말 's'il vous plaît'. 'Je vous prie de bien vouloir'는 격식 이메일·서한용.",
   "free_sample": false
  },
  {
   "id": "kr-fr-05",
   "lang": "fr",
   "category": "cafe",
   "situation_ko": "카페에서 'un café glacé'를 주문할 때",
   "casual": {
    "text": "Un café glacé, stp.",
    "rom": "앙 카페 글라세, 에스테페.",
    "ko": "아이스 커피 하나."
   },
   "polite": {
    "text": "Un café glacé, s'il vous plaît.",
    "rom": "앙 카페 글라세, 실 부 플레.",
    "ko": "아이스 커피 한 잔 주세요."
   },
   "formal": {
    "text": "Je voudrais un café glacé, s'il vous plaît.",
    "rom": "주 부드레 앙 카페 글라세, 실 부 플레.",
    "ko": "아이스 커피 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "프랑스 카페는 'Je voudrais…(원합니다)'가 기본 공손 주문. 'stp'는 문자·친구끼리 줄임말.",
   "free_sample": false
  },
  {
   "id": "kr-fr-06",
   "lang": "fr",
   "category": "restaurant",
   "situation_ko": "식당에서 'au nom de Kim'으로 예약 이름을 밝힐 때",
   "casual": {
    "text": "J'ai une réservation au nom de Kim.",
    "rom": "제 우느 레제르바시옹 오 농 드 킴.",
    "ko": "김 이름으로 예약했어."
   },
   "polite": {
    "text": "Bonjour, j'ai une réservation au nom de Kim.",
    "rom": "봉주르, 제 우느 레제르바시옹 오 농 드 킴.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "Bonjour, j'ai réservé une table au nom de Kim.",
    "rom": "봉주르, 제 레제르베 우느 타블 오 농 드 킴.",
    "ko": "안녕하십니까, 김 이름으로 자리를 예약해 두었습니다."
   },
   "vibe_note_ko": "'au nom de Kim'이 예약 이름 표현. 식당 입구에선 'Bonjour'를 먼저 말하는 것이 프랑스 예절.",
   "free_sample": false
  },
  {
   "id": "kr-fr-07",
   "lang": "fr",
   "category": "directions",
   "situation_ko": "역 가는 길을 'Excusez-moi'로 물어볼 때",
   "casual": {
    "text": "Hé, c'est où la station ?",
    "rom": "에, 세 우 라 스타시옹?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "Excusez-moi, où est la station, s'il vous plaît ?",
    "rom": "엑스퀴제 무아, 우 에 라 스타시옹, 실 부 플레?",
    "ko": "실례지만, 역이 어디예요?"
   },
   "formal": {
    "text": "Excusez-moi de vous déranger, pourriez-vous m'indiquer le chemin de la gare ?",
    "rom": "엑스퀴제 무아 드 부 데랑제, 푸리에 부 맹디케 르 슈맹 드 라 가르?",
    "ko": "실례를 무릅쓰고 여쭙니다, 역 가는 길을 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람에게 'Hé'는 무례. 'Excusez-moi' 또는 'Bonjour'로 시작하는 것이 프랑스의 기본.",
   "free_sample": false
  },
  {
   "id": "kr-fr-08",
   "lang": "fr",
   "category": "invitation",
   "situation_ko": "주말 저녁 약속을 'Ça vous dirait de dîner?'로 잡을 때",
   "casual": {
    "text": "Tu es libre samedi ? On va manger ?",
    "rom": "튀 에 리브르 사므디? 옹 바 망제?",
    "ko": "토요일 시간 돼? 밥 먹으러 갈래?"
   },
   "polite": {
    "text": "Vous êtes libre samedi ? Ça vous dirait de dîner ensemble ?",
    "rom": "부 제트 리브르 사므디? 사 부 디레 드 디네 앙상블?",
    "ko": "토요일에 시간 있으세요? 같이 저녁 드실래요?"
   },
   "formal": {
    "text": "Auriez-vous la disponibilité samedi soir ? J'aimerais beaucoup vous inviter à dîner.",
    "rom": "오리에 부 라 디스포니빌리테 사므디 수아르? 제므레 보쿠 부 앵비테 아 디네.",
    "ko": "토요일 저녁 혹시 시간 되실까요? 저녁에 모시고 싶습니다."
   },
   "vibe_note_ko": "'Ça vous dirait de…?'는 '…하시겠어요?'라는 부드러운 초대. 'tu es libre'는 반말, 'vous êtes libre'는 존댓말.",
   "free_sample": false
  },
  {
   "id": "kr-fr-09",
   "lang": "fr",
   "category": "refusal",
   "situation_ko": "초대를 'Je ne pourrai pas y assister'로 거절할 때",
   "casual": {
    "text": "Désolé, ce jour-là, ça ne va pas.",
    "rom": "데졸레, 스 주르라, 사 느 바 파.",
    "ko": "미안, 그날은 안 될 것 같아."
   },
   "polite": {
    "text": "Je suis désolé, ce jour-là ne m'arrange pas.",
    "rom": "주 쉬 데졸레, 스 주르라 느 마랑주 파.",
    "ko": "죄송한데 그날은 좀 어려워요."
   },
   "formal": {
    "text": "Je vous remercie, mais je ne pourrai malheureusement pas y assister.",
    "rom": "주 부 르메르시, 메 주 느 푸레 말뢰르즈망 파 지 아시스테.",
    "ko": "초대 감사드리지만, 유감스럽게도 참석이 어렵습니다."
   },
   "vibe_note_ko": "프랑스어 거절은 'Je suis désolé, mais…'로 시작하고 대안을 제시하면 부드럽다. 'Non'만 말하면 무뚝뚝하다.",
   "free_sample": false
  },
  {
   "id": "kr-fr-10",
   "lang": "fr",
   "category": "work",
   "situation_ko": "업무 마감을 'date limite'로 확인할 때",
   "casual": {
    "text": "T'as besoin de ça pour quand ?",
    "rom": "타 브주앵 드 사 푸르 캉?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "Pourriez-vous me dire pour quand vous en avez besoin ?",
    "rom": "푸리에 부 므 디르 푸르 캉 부 앙 나베 주앵?",
    "ko": "언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "Je vous prie de bien vouloir me confirmer la date limite.",
    "rom": "주 부 프리 드 비앙 불루아르 므 콘피르메 라 다트 리미트.",
    "ko": "마감 기한을 확인해 주시기 바랍니다."
   },
   "vibe_note_ko": "프랑스 비즈니스 이메일은 'Bonjour,'로 시작해 'Cordialement'로 끝내는 것이 표준. 첫 메일은 'vous'로.",
   "free_sample": false
  },
  {
   "id": "kr-de-01",
   "lang": "de",
   "category": "greeting",
   "situation_ko": "독일 첫 만남에서 'du/Sie'를 고를 때",
   "casual": {
    "text": "Hi! Ich bin Minsu, freut mich.",
    "rom": "하이! 이히 빈 민수, 프로이트 미히.",
    "ko": "안녕! 난 민수야, 반가워."
   },
   "polite": {
    "text": "Guten Tag! Ich heiße Minsu. Freut mich, Sie kennenzulernen.",
    "rom": "구텐 타크! 이히 하이스 민수. 프로이트 미히, 지 케넨추를레르넨.",
    "ko": "안녕하세요! 민수라고 해요. 만나서 반가워요."
   },
   "formal": {
    "text": "Guten Tag, mein Name ist Minsu Park. Es ist mir eine Freude, Sie kennenzulernen.",
    "rom": "구텐 타크, 마인 나메 이스트 민수 파르크. 에스 이스트 미어 아이네 프로이데, 지 케넨추를레르넨.",
    "ko": "안녕하십니까, 박민수라고 합니다. 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "독일어는 'du'(반말)와 'Sie'(존댓말)를 섞으면 실례. 모르는 사람·직장에서는 'Sie'로 시작한다.",
   "free_sample": true
  },
  {
   "id": "kr-de-02",
   "lang": "de",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'Danke'라고 말할 때",
   "casual": {
    "text": "Danke, du bist mein Retter!",
    "rom": "당커, 두 비스트 마인 레터!",
    "ko": "고마워, 넌 내 구세주야!"
   },
   "polite": {
    "text": "Vielen Dank für Ihre Hilfe.",
    "rom": "필렌 당크 퓌어 이레 힐페.",
    "ko": "도와주셔서 정말 감사해요."
   },
   "formal": {
    "text": "Ich möchte Ihnen herzlich für Ihre Unterstützung danken.",
    "rom": "이히 뫼히테 이넨 헤르츨리히 퓌어 이레 운터슈튀충 당켄.",
    "ko": "도와주신 데 대해 진심으로 감사드립니다."
   },
   "vibe_note_ko": "'Danke'는 반말, 'Vielen Dank'는 기본 예절, 'Ich möchte Ihnen danken'은 격식. 'Ihnen'은 존댓말 표시.",
   "free_sample": true
  },
  {
   "id": "kr-de-03",
   "lang": "de",
   "category": "apology",
   "situation_ko": "늦어서 'Entschuldigung'으로 사과할 때",
   "casual": {
    "text": "Sorry, ich bin spät dran! Es war voll auf der Straße.",
    "rom": "조리, 이히 빈 슈페트 드란! 에스 바르 폴 아우프 데어 슈트라세.",
    "ko": "미안, 늦었어! 길이 꽉 막혔어."
   },
   "polite": {
    "text": "Entschuldigen Sie bitte die Verspätung. Es war viel Verkehr.",
    "rom": "엔트슐디겐 지 비테 디 페어슈페퉁. 에스 바르 필 페어케어.",
    "ko": "늦어서 죄송합니다. 차가 많이 막혔어요."
   },
   "formal": {
    "text": "Ich bitte vielmals um Entschuldigung für die Verspätung. Der Verkehr war leider sehr stark.",
    "rom": "이히 비테 필말스 움 엔트슐디궁 퓌어 디 페어슈페퉁. 데어 페어케어 바르 라이더 제어 슈타르크.",
    "ko": "지연되어 거듭 사과드립니다. 교통이 매우 혼잡했습니다."
   },
   "vibe_note_ko": "'Entschuldigung'과 'Entschuldigen Sie'는 존댓말. 'Ich bitte um Entschuldigung'은 공식 서한·격식.",
   "free_sample": false
  },
  {
   "id": "kr-de-04",
   "lang": "de",
   "category": "request",
   "situation_ko": "다시 말해 달라고 'Könnten Sie… wiederholen?'으로 부탁할 때",
   "casual": {
    "text": "Wie bitte? Sag das noch mal.",
    "rom": "비 비테? 자크 다스 노흐 말.",
    "ko": "뭐라고? 다시 말해 줘."
   },
   "polite": {
    "text": "Entschuldigung, könnten Sie das bitte wiederholen?",
    "rom": "엔트슐디궁, 쾬텐 지 다스 비테 비더홀렌?",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "Würden Sie so freundlich sein und das bitte wiederholen?",
    "rom": "뷔르덴 지 조 프로인틀리히 자인 운트 다스 비테 비더홀렌?",
    "ko": "친절히 다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "'Wie bitte?'는 억양에 따라 무례하게 들릴 수 있다. 'Könnten Sie… wiederholen?'이 안전한 정중 요청.",
   "free_sample": false
  },
  {
   "id": "kr-de-05",
   "lang": "de",
   "category": "cafe",
   "situation_ko": "카페에서 'einen Eiskaffee'를 주문할 때",
   "casual": {
    "text": "Ich nehm' einen Eiskaffee.",
    "rom": "이히 네엠 아이넨 아이스카페.",
    "ko": "아이스커피 하나 줘."
   },
   "polite": {
    "text": "Ich hätte gern einen Eiskaffee, bitte.",
    "rom": "이히 헤테 게언 아이넨 아이스카페, 비테.",
    "ko": "아이스커피 한 잔 주세요."
   },
   "formal": {
    "text": "Ich würde gerne einen Eiskaffee bestellen, wenn Sie gestatten.",
    "rom": "이히 뷔르데 게르네 아이넨 아이스카페 베슈텔렌, 벤 지 게슈타텐.",
    "ko": "괜찮으시다면 아이스커피 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "독일 카페의 'Ich hätte gern…'은 '주세요'의 정석. 'Ich nehm'…'는 친구 같은 가게에서만.",
   "free_sample": false
  },
  {
   "id": "kr-de-06",
   "lang": "de",
   "category": "restaurant",
   "situation_ko": "식당에서 'auf den Namen Kim'으로 예약 이름을 밝힐 때",
   "casual": {
    "text": "Ich hab' reserviert, auf den Namen Kim.",
    "rom": "이히 합 레제르비어트, 아우프 덴 나멘 킴.",
    "ko": "예약했어, 김 이름으로."
   },
   "polite": {
    "text": "Guten Abend, ich habe einen Tisch auf den Namen Kim reserviert.",
    "rom": "구텐 아벤트, 이히 하베 아이넨 티슈 아우프 덴 나멘 킴 레제르비어트.",
    "ko": "안녕하세요, 김 이름으로 예약해 두었어요."
   },
   "formal": {
    "text": "Guten Abend, ich habe einen Tisch unter dem Namen Kim reservieren lassen.",
    "rom": "구텐 아벤트, 이히 하베 아이넨 티슈 운터 뎀 나멘 킴 레제르비어렌 라센.",
    "ko": "안녕하십니까, 김 이름으로 자리를 예약해 두었습니다."
   },
   "vibe_note_ko": "'auf den Namen Kim'이 독일식 예약 표현. 'Guten Abend'로 여는 것이 저녁 식당 기본.",
   "free_sample": false
  },
  {
   "id": "kr-de-07",
   "lang": "de",
   "category": "directions",
   "situation_ko": "역 가는 길을 'Entschuldigung'으로 물어볼 때",
   "casual": {
    "text": "Ey, wo ist der Bahnhof?",
    "rom": "아이, 보 이스트 데어 반호프?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "Entschuldigung, wo ist bitte der Bahnhof?",
    "rom": "엔트슐디궁, 보 이스트 비테 데어 반호프?",
    "ko": "실례지만, 역이 어디예요?"
   },
   "formal": {
    "text": "Entschuldigen Sie, könnten Sie mir den Weg zum Bahnhof erklären?",
    "rom": "엔트슐디겐 지, 쾬텐 지 미어 덴 베크 춤 반호프 에어클레렌?",
    "ko": "실례합니다, 역까지 가는 길을 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람에게 'Ey'나 'Hallo' 대신 'Entschuldigung'으로 시작하는 것이 독일의 기본 예절.",
   "free_sample": false
  },
  {
   "id": "kr-de-08",
   "lang": "de",
   "category": "invitation",
   "situation_ko": "주말 저녁 약속을 'Hätten Sie Zeit?'로 잡을 때",
   "casual": {
    "text": "Hast du Samstag Zeit? Lass uns essen gehen.",
    "rom": "하스트 두 잠스타크 차이트? 라스 운스 에센 게엔.",
    "ko": "토요일 시간 돼? 밥 먹으러 가자."
   },
   "polite": {
    "text": "Hätten Sie am Samstag Zeit? Würden Sie gern mit mir essen gehen?",
    "rom": "헤텐 지 암 잠스타크 차이트? 뷔르덴 지 게른 밋 미어 에센 게엔?",
    "ko": "토요일에 시간 있으세요? 저와 함께 식사하실래요?"
   },
   "formal": {
    "text": "Wären Sie am Samstagabend verfügbar? Ich würde mich freuen, Sie zum Abendessen einzuladen.",
    "rom": "베렌 지 암 잠스타크아벤트 페어퓌크바어? 이히 뷔르데 미히 프로이엔, 지 춤 아벤트에센 아인추라덴.",
    "ko": "토요일 저녁 혹시 시간 되실까요? 저녁 식사에 초대하고 싶습니다."
   },
   "vibe_note_ko": "'Hast du Zeit?'는 반말, 'Hätten Sie Zeit?'는 존댓말. 초대에는 'Ich würde mich freuen…'을 붙이면 격식.",
   "free_sample": false
  },
  {
   "id": "kr-de-09",
   "lang": "de",
   "category": "refusal",
   "situation_ko": "초대를 'Leider…'로 완곡하게 거절할 때",
   "casual": {
    "text": "Nee, passt mir nicht. Sorry.",
    "rom": "네, 파스트 미어 니히트. 조리.",
    "ko": "아니, 그날은 안 돼. 미안."
   },
   "polite": {
    "text": "Es tut mir leid, aber an dem Tag kann ich leider nicht.",
    "rom": "에스 투트 미어 라이트, 아버 안 뎀 타크 칸 이히 라이더 니히트.",
    "ko": "죄송한데 그날은 좀 어려워요."
   },
   "formal": {
    "text": "Leider muss ich Ihnen mitteilen, dass ich an diesem Tag nicht teilnehmen kann.",
    "rom": "라이더 무스 이히 이넨 밋타일렌, 다스 이히 안 디젬 타크 니히트 타일네멘 칸.",
    "ko": "유감스럽게도 그날은 참석이 어렵다는 말씀을 드립니다."
   },
   "vibe_note_ko": "'Nein'만 말하면 차갑게 들린다. 'Es tut mir leid, aber…' 또는 'Leider…'로 완곡하게.",
   "free_sample": false
  },
  {
   "id": "kr-de-10",
   "lang": "de",
   "category": "work",
   "situation_ko": "업무 마감을 'Frist'로 확인할 때",
   "casual": {
    "text": "Wann brauchst du das bis?",
    "rom": "반 브라우흐스트 두 다스 비스?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "Könnten Sie mir sagen, bis wann Sie das brauchen?",
    "rom": "쾬텐 지 미어 자겐, 비스 반 지 다스 브라우헨?",
    "ko": "언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "Dürfte ich Sie bitten, mir die Frist für diese Aufgabe zu bestätigen?",
    "rom": "뒤프테 이히 지 비텐, 미어 디 프리스트 퓌어 디제 아우프가베 추 베슈테티겐?",
    "ko": "이 업무의 마감 기한을 확인해 주시기 바랍니다."
   },
   "vibe_note_ko": "독일 비즈니스 메일은 'Sehr geehrte Damen und Herren'으로 시작해 'Mit freundlichen Grüßen'로 끝낸다.",
   "free_sample": false
  },
  {
   "id": "kr-vi-01",
   "lang": "vi",
   "category": "greeting",
   "situation_ko": "베트남에서 나이에 맞는 호칭으로 인사할 때",
   "casual": {
    "text": "Chào bạn! Mình là Minsu, làm quen nhé!",
    "rom": "짜오 반! 민 라 민수, 람 꿰안 녜!",
    "ko": "안녕! 나 민수야, 친해지자."
   },
   "polite": {
    "text": "Xin chào, tôi là Minsu. Rất vui được gặp bạn.",
    "rom": "씬 짜오, 또이 라 민수. 럿 브이 드억 겝 반.",
    "ko": "안녕하세요, 민수라고 해요. 만나서 반가워요."
   },
   "formal": {
    "text": "Xin chào quý vị, tôi tên là Minsu Park. Rất hân hạnh được gặp quý vị.",
    "rom": "씬 짜오 꿰이 비, 또이 뗀 라 민수 파크. 럿 헌 한으 드억 겝 꿰이 비.",
    "ko": "안녕하십니까. 박민수라고 합니다. 만나 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "'Chào bạn'는 또래에게. 베트남어는 나이·성별에 따라 'anh/chị/em' 호칭이 바뀌니 윗사람에게는 'Chào anh/chị'로 불러야 한다.",
   "free_sample": true
  },
  {
   "id": "kr-vi-02",
   "lang": "vi",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'cảm ơn'이라고 말할 때",
   "casual": {
    "text": "Cảm ơn nhé! Cậu cứu tớ rồi.",
    "rom": "깜 언 녜! 꺼우 꾸우 떠 러이.",
    "ko": "고마워! 네가 날 살렸어."
   },
   "polite": {
    "text": "Cảm ơn anh đã giúp đỡ.",
    "rom": "깜 언 안 다 줍 더.",
    "ko": "도와주셔서 감사해요."
   },
   "formal": {
    "text": "Tôi xin chân thành cảm ơn sự giúp đỡ của quý vị.",
    "rom": "또이 씬 쩐 타인 깜 언 스 줍 더 꾸어 꿰이 비.",
    "ko": "도와주신 데 대해 진심으로 감사드립니다."
   },
   "vibe_note_ko": "베트남어 감사에는 'anh/chị/quý vị' 호칭이 붙어야 공손. 'Cảm ơn'만 던지면 어린아이 말투처럼 들린다.",
   "free_sample": true
  },
  {
   "id": "kr-vi-03",
   "lang": "vi",
   "category": "apology",
   "situation_ko": "늦어서 'xin lỗi'라고 사과할 때",
   "casual": {
    "text": "Xin lỗi nhé, tớ đến muộn! Tắc đường quá.",
    "rom": "씬 러이 녜, 떠 덴 무온! 닥 드엉 꽈.",
    "ko": "미안, 늦었어! 차가 엄청 막혔어."
   },
   "polite": {
    "text": "Xin lỗi anh, tôi đến muộn. Đường hơi tắc.",
    "rom": "씬 러이 안, 또이 덴 무온. 드엉 헤이 닥.",
    "ko": "죄송해요, 늦었어요. 길이 좀 막혔어요."
   },
   "formal": {
    "text": "Thành thật xin lỗi quý vị vì đến muộn. Do đường tắc nên tôi đến trễ.",
    "rom": "타인 탓 씬 러이 꿰이 비 비 덴 무온. 조 드엉 닥 넨 또이 덴 째.",
    "ko": "늦어서 진심으로 사과드립니다. 길이 막혀 지각했습니다."
   },
   "vibe_note_ko": "'Xin lỗi'는 가볍게도, 진지하게도 쓰지만 격식에는 'Thành thật xin lỗi'처럼 '진심으로'를 붙인다.",
   "free_sample": false
  },
  {
   "id": "kr-vi-04",
   "lang": "vi",
   "category": "request",
   "situation_ko": "다시 말해 달라고 'nói lại'로 부탁할 때",
   "casual": {
    "text": "Nói lại đi?",
    "rom": "노이 라이 디?",
    "ko": "다시 말해 줘?"
   },
   "polite": {
    "text": "Xin lỗi, anh nói lại giúp tôi được không?",
    "rom": "씬 러이, 안 노이 라이 줍 또이 드억 꽁?",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "Xin quý vị nhắc lại giúp được không ạ?",
    "rom": "씬 꿰이 비 냑 라이 줍 드억 꽁 아?",
    "ko": "번거로우시겠지만 다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "베트남어는 문장 끝 'ạ'가 존댓말 표시. 'được không ạ?'로 끝내면 부드러운 부탁이 된다.",
   "free_sample": false
  },
  {
   "id": "kr-vi-05",
   "lang": "vi",
   "category": "cafe",
   "situation_ko": "카페에서 'cà phê sữa đá'를 주문할 때",
   "casual": {
    "text": "Cho mình một cà phê sữa đá nha.",
    "rom": "쪼 민 못 까 페 스어 다 냐.",
    "ko": "카페 수아 다 한 잔 줘."
   },
   "polite": {
    "text": "Cho tôi một cà phê sữa đá, cảm ơn anh.",
    "rom": "쪼 또이 못 까 페 스어 다, 깜 언 안.",
    "ko": "카페 수아 다 한 잔 주세요."
   },
   "formal": {
    "text": "Làm ơn cho tôi một ly cà phê sữa đá ạ.",
    "rom": "람 언 쪼 또이 못 리 까 페 스어 다 아.",
    "ko": "카페 수아 다 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "'Cho tôi…'가 기본 주문, 'Làm ơn cho…ạ'는 공손. 'nha'는 친근한 어미라 아랫사람·또래에게만.",
   "free_sample": false
  },
  {
   "id": "kr-vi-06",
   "lang": "vi",
   "category": "restaurant",
   "situation_ko": "식당에서 'đặt bàn tên Kim'으로 예약 이름을 밝힐 때",
   "casual": {
    "text": "Mình đặt bàn rồi, tên Kim.",
    "rom": "민 닷 반 러이, 뗀 낌.",
    "ko": "예약했어, 이름은 김."
   },
   "polite": {
    "text": "Chào anh, tôi đã đặt bàn tên Kim.",
    "rom": "짜오 안, 또이 다 닷 반 뗀 낌.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "Xin chào, tôi đã đặt bàn dưới tên Kim ạ.",
    "rom": "씬 짜오, 또이 다 닷 반 드어이 뗀 낌 아.",
    "ko": "안녕하십니까, 김 이름으로 예약해 두었습니다."
   },
   "vibe_note_ko": "'đặt bàn'이 예약, 'dưới tên Kim'은 '김 이름으로'. 문장 끝 'ạ'로 공손함이 완성된다.",
   "free_sample": false
  },
  {
   "id": "kr-vi-07",
   "lang": "vi",
   "category": "directions",
   "situation_ko": "역 가는 길을 'Xin lỗi'로 물어볼 때",
   "casual": {
    "text": "Ê, nhà ga ở đâu?",
    "rom": "에, 냐 가 어 더우?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "Xin lỗi, nhà ga ở đâu ạ?",
    "rom": "씬 러이, 냐 가 어 더우 아?",
    "ko": "실례지만, 역이 어디예요?"
   },
   "formal": {
    "text": "Xin hỏi, đi đến nhà ga bằng cách nào ạ?",
    "rom": "씬 허이, 디 덴 냐 가 방 깍 나오 아?",
    "ko": "실례합니다, 역까지 어떻게 가는지 알려 주시겠습니까?"
   },
   "vibe_note_ko": "'Ê'는 한국어 '야'와 비슷해 친구에게만. 낯선 사람에겐 'Xin lỗi' 또는 'Xin hỏi'로 시작.",
   "free_sample": false
  },
  {
   "id": "kr-vi-08",
   "lang": "vi",
   "category": "invitation",
   "situation_ko": "주말 저녁 약속을 'có rảnh không?'으로 잡을 때",
   "casual": {
    "text": "Thứ bảy rảnh không? Đi ăn nhé!",
    "rom": "트 바이 란 콩? 디 안 녜!",
    "ko": "토요일 시간 돼? 밥 먹으러 가자!"
   },
   "polite": {
    "text": "Thứ bảy anh có rảnh không? Mình đi ăn cơm nhé.",
    "rom": "트 바이 안 꼬 란 콩? 민 디 안 껌 녜.",
    "ko": "토요일에 시간 있으세요? 같이 저녁 드실래요?"
   },
   "formal": {
    "text": "Không biết thứ bảy tới quý vị có thu xếp được thời gian không ạ? Tôi rất mong được mời quý vị dùng bữa.",
    "rom": "콩 비엣 트 바이 떠이 꿰이 비 꼬 투 싹 드억 터이 전 콩 아? 또이 럿 몽 드억 머이 꿰이 비 중 브어.",
    "ko": "토요일 혹시 시간 되실까요? 저녁 식사에 모시고 싶습니다."
   },
   "vibe_note_ko": "'Có rảnh không?'는 시간을 묻는 기본, 'có thu xếp được thời gian không ạ'는 격식 초대.",
   "free_sample": false
  },
  {
   "id": "kr-vi-09",
   "lang": "vi",
   "category": "refusal",
   "situation_ko": "초대를 'Rất tiếc…'로 거절할 때",
   "casual": {
    "text": "Thôi, hôm đó tớ bận. Xin lỗi nhé.",
    "rom": "토이, 혼 도 떠 번. 씬 러이 녜.",
    "ko": "아, 그날 나 바빠. 미안."
   },
   "polite": {
    "text": "Xin lỗi, hôm đó tôi có việc bận rồi.",
    "rom": "씬 러이, 혼 도 또이 꼬 비엑 번 러이.",
    "ko": "죄송한데 그날은 일이 있어서 어려워요."
   },
   "formal": {
    "text": "Rất tiếc, hôm đó tôi không thể tham dự được ạ.",
    "rom": "럿 띠엑, 혼 도 또이 콩 텔 탐 즈 드억 아.",
    "ko": "유감이지만 그날은 참석이 어렵습니다."
   },
   "vibe_note_ko": "'Không'만 말하면 단호하니 'Xin lỗi'·'Rất tiếc'를 앞에 두고 이유를 붙이는 게 베트남식 거절.",
   "free_sample": false
  },
  {
   "id": "kr-vi-10",
   "lang": "vi",
   "category": "work",
   "situation_ko": "업무 마감을 'thời hạn'으로 확인할 때",
   "casual": {
    "text": "Cái này cần khi nào?",
    "rom": "까이 나이 껀 키 나오?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "Anh cần cái này trước ngày nào ạ?",
    "rom": "안 껀 까이 나이 쯔억 응아이 나오 아?",
    "ko": "이거 언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "Xin cho biết thời hạn hoàn thành của việc này ạ.",
    "rom": "씬 쪼 비엣 터이 한 와인 타인 꾸어 비엑 나이 아.",
    "ko": "이 업무의 마감 기한을 알려 주시기 바랍니다."
   },
   "vibe_note_ko": "베트남 비즈니스에선 'Xin cho biết…(알려 주십시오)'·'Kính gửi…(…께)'가 격식 메일 기본.",
   "free_sample": false
  },
  {
   "id": "kr-th-01",
   "lang": "th",
   "category": "greeting",
   "situation_ko": "태국에서 'ครับ/ค่ะ'를 붙여 첫인사할 때",
   "casual": {
    "text": "หวัดดี! เราชื่อมินซู ฝากเนื้อฝากตัวด้วยนะ",
    "rom": "왓디! 라오 츠어 민수. 팍 느어 팍 뚜어 두어이 나.",
    "ko": "안녕! 난 민수야, 잘 부탁해."
   },
   "polite": {
    "text": "สวัสดีครับ ผมชื่อมินซู ยินดีที่ได้รู้จักครับ",
    "rom": "싸왓디 캅. 폼 츠어 민수. 인디 티 다이 루짝 캅.",
    "ko": "안녕하세요, 민수라고 해요. 만나서 반가워요."
   },
   "formal": {
    "text": "สวัสดีครับ ผมชื่อมินซู ปาร์ก ยินดีเป็นอย่างยิ่งที่ได้รู้จักครับ",
    "rom": "싸왓디 캅. 폼 츠어 민수 빠크. 인디 뻰 야앙 잉 티 다이 루짝 캅.",
    "ko": "안녕하십니까. 박민수라고 합니다. 만나 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "태국어는 문장 끝 'ครับ'(남)·'ค่ะ'(여)가 예의. 친구끼리는 빼는데, 모르는 사람·윗사람에겐 반드시 붙인다.",
   "free_sample": true
  },
  {
   "id": "kr-th-02",
   "lang": "th",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'ขอบคุณ'이라고 말할 때",
   "casual": {
    "text": "ขอบใจนะ! ช่วยได้เยอะเลย",
    "rom": "컵 짜이 나! 츄어이 다이 여어 러이.",
    "ko": "고마워! 덕분에 많이 해결됐어."
   },
   "polite": {
    "text": "ขอบคุณครับที่ช่วยเหลือ",
    "rom": "컵 쿤 캅 티 츄어이 르어.",
    "ko": "도와주셔서 감사합니다."
   },
   "formal": {
    "text": "ขอขอบพระคุณเป็นอย่างสูงสำหรับความช่วยเหลือครับ",
    "rom": "컵 컵 프라 쿤 뻰 야앙 수엉 쌈랍 콰암 츄어이 르어 캅.",
    "ko": "도와주신 데 대해 대단히 감사드립니다."
   },
   "vibe_note_ko": "'ขอบใจ'는 윗사람에게 쓰면 실례. 윗사람·손님에게는 'ขอบคุณครับ/ค่ะ', 격식에는 'ขอขอบพระคุณ'.",
   "free_sample": true
  },
  {
   "id": "kr-th-03",
   "lang": "th",
   "category": "apology",
   "situation_ko": "늦어서 'ขอโทษ'라고 사과할 때",
   "casual": {
    "text": "โทษนะ มาสาย! รถติดมาก",
    "rom": "토 나, 마 사이! 롯 띳 막.",
    "ko": "미안, 늦었어! 차가 엄청 막혔어."
   },
   "polite": {
    "text": "ขอโทษครับ ผมมาสาย รถติดนิดหน่อยครับ",
    "rom": "컵 토 캅. 폼 마 사이. 롯 띳 닛 너이 캅.",
    "ko": "죄송해요, 늦었어요. 차가 좀 막혔어요."
   },
   "formal": {
    "text": "ขออภัยครับที่มาสาย เนื่องจากรถติดมากครับ",
    "rom": "컵 아파이 캅 티 마 사이. 느엉 짜 롯 띳 막 캅.",
    "ko": "지연되어 죄송합니다. 차가 많이 막혔습니다."
   },
   "vibe_note_ko": "'ขอโทษ'는 가벼운 사과, 격식에는 'ขออภัย'. 'โทษนะ'는 친구끼리만.",
   "free_sample": false
  },
  {
   "id": "kr-th-04",
   "lang": "th",
   "category": "request",
   "situation_ko": "다시 말해 달라고 'พูดอีกครั้ง'으로 부탁할 때",
   "casual": {
    "text": "พูดอีกทีได้ไหม",
    "rom": "푸드 익 티 다이 마이.",
    "ko": "다시 말해 줄래?"
   },
   "polite": {
    "text": "ขอโทษครับ พูดอีกครั้งได้ไหมครับ",
    "rom": "컵 토 캅. 푸드 익 크랑 다이 마이 캅.",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "ขอความกรุณาพูดซ้ำอีกครั้งได้ไหมครับ",
    "rom": "컵 콰암 까루나 푸드 삼 익 크랑 다이 마이 캅.",
    "ko": "번거로우시겠지만 다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "'พูดอีกที'는 친구에게. 윗사람에게는 'พูดอีกครั้ง'을 쓰고 'ครับ/ค่ะ'로 끝낸다.",
   "free_sample": false
  },
  {
   "id": "kr-th-05",
   "lang": "th",
   "category": "cafe",
   "situation_ko": "카페에서 'อเมริกาโน่เย็น'을 주문할 때",
   "casual": {
    "text": "เอาอเมริกาโน่เย็นแก้วนึง",
    "rom": "아오 아메리카노 옌 깨우 느엉.",
    "ko": "아이스 아메리카노 한 잔 줘."
   },
   "polite": {
    "text": "ขออเมริกาโน่เย็นหนึ่งแก้วครับ",
    "rom": "컵 아메리카노 옌 느엉 깨우 캅.",
    "ko": "아이스 아메리카노 한 잔 주세요."
   },
   "formal": {
    "text": "ขอบคุณครับ ขอสั่งอเมริกาโน่เย็นหนึ่งแก้วครับ",
    "rom": "컵 쿤 캅. 컵 상 아메리카노 옌 느엉 깨우 캅.",
    "ko": "감사합니다. 아이스 아메리카노 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "태국 카페 주문은 'ขอ…ครับ/ค่ะ'가 기본. 'เอา…'는 친근한 주문이고, 'ครับ/ค่ะ' 없이 말하면 쌀쌀맞게 들린다.",
   "free_sample": false
  },
  {
   "id": "kr-th-06",
   "lang": "th",
   "category": "restaurant",
   "situation_ko": "식당에서 'จองโต๊ะไว้'라고 예약 이름을 밝힐 때",
   "casual": {
    "text": "จองโต๊ะไว้แล้ว ชื่อคิม",
    "rom": "좡 또 워이 러우, 츠어 킴.",
    "ko": "예약했어, 이름은 김."
   },
   "polite": {
    "text": "สวัสดีครับ ผมจองโต๊ะไว้ ชื่อคิมครับ",
    "rom": "싸왓디 캅. 폼 좡 또 워이. 츠어 킴 캅.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "สวัสดีครับ ผมได้จองโต๊ะไว้ในชื่อคิมครับ",
    "rom": "싸왓디 캅. 폼 다이 좡 또 워이 나이 츠어 킴 캅.",
    "ko": "안녕하십니까, 김 이름으로 예약해 두었습니다."
   },
   "vibe_note_ko": "'จองโต๊ะ'가 예약, 'ในชื่อคิม'이 '김 이름으로'. 문장 끝 'ครับ/ค่ะ'가 공손함을 만든다.",
   "free_sample": false
  },
  {
   "id": "kr-th-07",
   "lang": "th",
   "category": "directions",
   "situation_ko": "역 가는 길을 'ขอโทษครับ'로 물어볼 때",
   "casual": {
    "text": "นี่ สถานีอยู่ไหน",
    "rom": "니, 싸타니 유 나이.",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "ขอโทษครับ สถานีรถไฟอยู่ไหนครับ",
    "rom": "컵 토 캅. 싸타니 롯파이 유 나이 캅.",
    "ko": "실례지만, 기차역이 어디예요?"
   },
   "formal": {
    "text": "ขอโทษครับ ไม่ทราบว่าสถานีไปทางไหนครับ",
    "rom": "컵 토 캅. 마이 싸압 와 싸타니 빠이 탕 나이 캅.",
    "ko": "실례합니다, 역까지 어떻게 가는지 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람을 부를 때 'นี่'는 무례. 'ขอโทษครับ/ค่ะ'로 말을 거는 것이 태국 예절.",
   "free_sample": false
  },
  {
   "id": "kr-th-08",
   "lang": "th",
   "category": "invitation",
   "situation_ko": "주말 저녁 약속을 'ว่างไหมครับ'로 잡을 때",
   "casual": {
    "text": "วันเสาร์ว่างไหม ไปกินข้าวกัน",
    "rom": "완 사오 왕 마이? 빠이 낀 카오 깐.",
    "ko": "토요일 시간 돼? 밥 먹으러 가자."
   },
   "polite": {
    "text": "วันเสาร์คุณว่างไหมครับ ไปทานข้าวด้วยกันไหมครับ",
    "rom": "완 사오 쿤 왕 마이 캅? 빠이 탄 카오 두어이 깐 마이 캅.",
    "ko": "토요일에 시간 있으세요? 같이 식사하실래요?"
   },
   "formal": {
    "text": "ไม่ทราบว่าวันเสาร์คุณสะดวกไหมครับ ผมอยากเรียนเชิญคุณไปทานอาหารเย็นครับ",
    "rom": "마이 싸압 와 완 사오 쿤 사두악 마이 캅. 폼 야악 리언 츠언 쿤 빠이 탄 아한 옌 캅.",
    "ko": "토요일 혹시 시간 괜찮으신지요? 저녁 식사에 모시고 싶습니다."
   },
   "vibe_note_ko": "'ไปกินข้าวกัน'은 친구 초대, 격식에는 'เรียนเชิญ(정중히 모시다)'를 붙인다.",
   "free_sample": false
  },
  {
   "id": "kr-th-09",
   "lang": "th",
   "category": "refusal",
   "situation_ko": "초대를 'ไม่สะดวก'으로 거절할 때",
   "casual": {
    "text": "ไม่ว่างอ่ะ ขอโทษนะ",
    "rom": "마이 왕 아. 컵 토 나.",
    "ko": "안 돼, 그날 바빠. 미안."
   },
   "polite": {
    "text": "ขอโทษครับ วันนั้นผมไม่สะดวกครับ",
    "rom": "컵 토 캅. 완 난 폼 마이 사두악 캅.",
    "ko": "죄송한데 그날은 좀 어려워요."
   },
   "formal": {
    "text": "ขออภัยครับ วันนั้นผมไม่สามารถเข้าร่วมได้ครับ",
    "rom": "컵 아파이 캅. 완 난 폼 마이 싸마앗 카오 루암 다이 캅.",
    "ko": "죄송합니다만 그날은 참석이 어렵습니다."
   },
   "vibe_note_ko": "'ไม่'만 말하면 단호하다. 'ขอโทษ/ขออภัย' + 'ไม่สะดวก'으로 완곡하게 거절한다.",
   "free_sample": false
  },
  {
   "id": "kr-th-10",
   "lang": "th",
   "category": "work",
   "situation_ko": "업무 마감을 'กำหนดส่ง'으로 확인할 때",
   "casual": {
    "text": "อันนี้ต้องใช้เมื่อไหร่",
    "rom": "안 니 똥 차이 므어 라이.",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "ขอทราบว่าอันนี้ต้องใช้ภายในเมื่อไหร่ครับ",
    "rom": "컵 싸압 와 안 니 똥 차이 파이 나이 므어 라이 캅.",
    "ko": "이거 언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "ขอความกรุณาแจ้งกำหนดส่งของงานนี้ด้วยครับ",
    "rom": "컵 콰암 까루나 캥 깜놋 송 컹 응안 니 두어이 캅.",
    "ko": "이 업무의 마감 기한을 알려 주시기 바랍니다."
   },
   "vibe_note_ko": "태국 비즈니스 메일은 'เรียน(…께)'으로 시작하고 'ขอความอนุเคราะห์(협조를 청합니다)'로 끝내면 격식.",
   "free_sample": false
  },
  {
   "id": "kr-id-01",
   "lang": "id",
   "category": "greeting",
   "situation_ko": "인도네시아에서 'Bapak/Ibu' 호칭으로 인사할 때",
   "casual": {
    "text": "Hai! Aku Minsu, senang kenalan ya.",
    "rom": "하이! 아쿠 민수, 서낭 끄날란 야.",
    "ko": "안녕! 나 민수야, 만나서 반가워."
   },
   "polite": {
    "text": "Halo, saya Minsu. Senang berkenalan dengan Anda.",
    "rom": "할로, 사야 민수. 서낭 브르끄날란 드엉안 안다.",
    "ko": "안녕하세요, 민수라고 해요. 만나서 반가워요."
   },
   "formal": {
    "text": "Selamat pagi, nama saya Minsu Park. Senang sekali dapat berkenalan dengan Bapak/Ibu.",
    "rom": "슬라맛 파기, 나마 사야 민수 파르크. 서낭 서칼리 다빳 브르끄날란 드엉안 바팍/이부.",
    "ko": "안녕하십니까, 박민수라고 합니다. 만나 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "'Aku/kamu'는 친구끼리, 'saya/Anda'는 정중. 윗사람·손님에게는 이름 대신 'Bapak(남성)/Ibu(여성)' 호칭을 쓴다.",
   "free_sample": true
  },
  {
   "id": "kr-id-02",
   "lang": "id",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'terima kasih'라고 말할 때",
   "casual": {
    "text": "Makasih ya, kamu penyelamat!",
    "rom": "마카시 야, 카무 프년야마트!",
    "ko": "고마워, 넌 내 구세주야!"
   },
   "polite": {
    "text": "Terima kasih banyak atas bantuannya.",
    "rom": "트리마 카시 방약 아탓 반투안냐.",
    "ko": "도와주셔서 정말 감사해요."
   },
   "formal": {
    "text": "Saya mengucapkan terima kasih yang sebesar-besarnya atas bantuan Bapak/Ibu.",
    "rom": "사야 믕우짜프칸 트리마 카시 양 서브살-브살냐 아탓 반투안 바팍/이부.",
    "ko": "도와주신 데 대해 진심으로 감사드립니다."
   },
   "vibe_note_ko": "'Makasih'는 구어체·친구끼리. 공손하게는 'Terima kasih banyak', 격식은 'Saya mengucapkan terima kasih…'.",
   "free_sample": true
  },
  {
   "id": "kr-id-03",
   "lang": "id",
   "category": "apology",
   "situation_ko": "늦어서 'maaf'라고 사과할 때",
   "casual": {
    "text": "Maaf ya, aku telat! Macet banget.",
    "rom": "마아프 야, 아쿠 틀랏! 마쳇 방엣.",
    "ko": "미안, 늦었어! 차가 엄청 막혔어."
   },
   "polite": {
    "text": "Maaf, saya datang terlambat. Jalannya macet.",
    "rom": "마아프, 사야 다탕 트를람밧. 잘란냐 마쳇.",
    "ko": "죄송해요, 늦었어요. 길이 막혔어요."
   },
   "formal": {
    "text": "Mohon maaf atas keterlambatan saya. Jalanan sangat macet.",
    "rom": "모혼 마아프 아탓 끄틀람바탄 사야. 잘라난 상앗 마쳇.",
    "ko": "지연되어 대단히 죄송합니다. 길이 몹시 막혔습니다."
   },
   "vibe_note_ko": "'Maaf'는 어디서나 통하지만 격식에는 'Mohon maaf atas…'로 시작한다. 'ya'를 붙이면 친근한 반말.",
   "free_sample": false
  },
  {
   "id": "kr-id-04",
   "lang": "id",
   "category": "request",
   "situation_ko": "다시 말해 달라고 'bisa diulang?'으로 부탁할 때",
   "casual": {
    "text": "Hah? Coba ulang dong.",
    "rom": "하? 초바 울랑 동.",
    "ko": "뭐? 다시 말해 봐."
   },
   "polite": {
    "text": "Maaf, bisa diulang?",
    "rom": "마아프, 비사 디울랑?",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "Mohon maaf, bisakah Anda mengulangi perkataan tadi?",
    "rom": "모혼 마아프, 비사칼 안다 믕울랑이 프르카탄 타디?",
    "ko": "죄송합니다만 다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "'Hah?'는 친구에게도 무례하게 들릴 수 있다. 'Maaf, bisa diulang?'이 안전한 정중 요청.",
   "free_sample": false
  },
  {
   "id": "kr-id-05",
   "lang": "id",
   "category": "cafe",
   "situation_ko": "카페에서 'es americano'를 주문할 때",
   "casual": {
    "text": "Aku pesan es americano satu, ya.",
    "rom": "아쿠 프산 에스 아메리카노 사투, 야.",
    "ko": "나 아이스 아메리카노 하나 할게."
   },
   "polite": {
    "text": "Saya pesan satu es americano, ya, Pak.",
    "rom": "사야 프산 사투 에스 아메리카노, 야, 팍.",
    "ko": "아이스 아메리카노 한 잔 주세요."
   },
   "formal": {
    "text": "Mohon pesanan satu es americano untuk saya, terima kasih.",
    "rom": "모혼 프사난 사투 에스 아메리카노 운툭 사야, 트리마 카시.",
    "ko": "아이스 아메리카노 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "인도네시아 카페 주문은 'Saya pesan…'이 자연스럽다. 점원에게는 'Mas(형)/Mbak(누나)' 호칭을 붙이면 친근.",
   "free_sample": false
  },
  {
   "id": "kr-id-06",
   "lang": "id",
   "category": "restaurant",
   "situation_ko": "식당에서 'atas nama Kim'으로 예약 이름을 밝힐 때",
   "casual": {
    "text": "Aku udah reservasi, atas nama Kim.",
    "rom": "아쿠 우다 레서르바시, 아탓 나마 킴.",
    "ko": "나 예약했어, 김 이름으로."
   },
   "polite": {
    "text": "Halo, saya sudah reservasi atas nama Kim.",
    "rom": "할로, 사야 수다 레서르바시 아탓 나마 킴.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "Selamat malam, saya telah melakukan reservasi atas nama Kim.",
    "rom": "슬라맛 말람, 사야 틀라 멜라쿠칸 레서르바시 아탓 나마 킴.",
    "ko": "안녕하십니까, 김 이름으로 예약해 두었습니다."
   },
   "vibe_note_ko": "'atas nama Kim'이 예약 이름 표현. 저녁엔 'Selamat malam'으로 연다.",
   "free_sample": false
  },
  {
   "id": "kr-id-07",
   "lang": "id",
   "category": "directions",
   "situation_ko": "역 가는 길을 'Permisi'로 물어볼 때",
   "casual": {
    "text": "Eh, stasiun di mana?",
    "rom": "에, 스타시운 디 마나?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "Permisi, stasiunnya di mana ya?",
    "rom": "프르미시, 스타시운냐 디 마나 야?",
    "ko": "실례지만, 역이 어디예요?"
   },
   "formal": {
    "text": "Permisi, bisakah Anda menunjukkan jalan ke stasiun?",
    "rom": "프르미시, 비사칼 안다 믄중주칸 잘란 끄 스타시운?",
    "ko": "실례합니다, 역까지 가는 길을 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람에게는 'Permisi'로 시작. 'Eh'는 친구끼리만 쓰는 감탄사.",
   "free_sample": false
  },
  {
   "id": "kr-id-08",
   "lang": "id",
   "category": "invitation",
   "situation_ko": "주말 저녁 약속을 'ada waktu?'로 잡을 때",
   "casual": {
    "text": "Sabtu nganggur? Ayo makan bareng.",
    "rom": "삽투 응앙구르? 아요 마칸 바레응.",
    "ko": "토요일 시간 돼? 같이 밥 먹자."
   },
   "polite": {
    "text": "Hari Sabtu Anda ada waktu? Mau makan malam bersama?",
    "rom": "하리 삽투 안다 아다 왁투? 마우 마칸 말람 브르사마?",
    "ko": "토요일에 시간 있으세요? 저녁 같이 드실래요?"
   },
   "formal": {
    "text": "Apakah Bapak/Ibu berkenan meluangkan waktu hari Sabtu malam? Saya ingin mengundang Anda untuk makan malam.",
    "rom": "아파칼 바팍/이부 브르크난 믈루앙칸 왁투 하리 삽투 말람? 사야 잉인 믕운당 안다 운툭 마칸 말람.",
    "ko": "토요일 저녁 혹시 시간 되실까요? 저녁 식사에 초대하고 싶습니다."
   },
   "vibe_note_ko": "'Ayo…'는 친구 초대, 격식에는 'berkenan(기꺼이 하시겠습니까)'·'mengundang(초대하다)'.",
   "free_sample": false
  },
  {
   "id": "kr-id-09",
   "lang": "id",
   "category": "refusal",
   "situation_ko": "초대를 'tidak dapat hadir'로 거절할 때",
   "casual": {
    "text": "Nggak bisa, deh. Maaf ya.",
    "rom": "응각 비사, 데. 마아프 야.",
    "ko": "아, 안 될 것 같아. 미안."
   },
   "polite": {
    "text": "Maaf, hari itu saya kurang bisa.",
    "rom": "마아프, 하리 이투 사야 쿠랑 비사.",
    "ko": "죄송한데 그날은 좀 어려워요."
   },
   "formal": {
    "text": "Mohon maaf, pada hari tersebut saya tidak dapat hadir.",
    "rom": "모혼 마아프, 파다 하리 트르서붓 사야 티닥 다팟 하디르.",
    "ko": "죄송합니다만 그날은 참석이 어렵습니다."
   },
   "vibe_note_ko": "'Nggak'은 구어체 거절. 공손하게는 'Maaf, saya tidak bisa'로 끝맺는다.",
   "free_sample": false
  },
  {
   "id": "kr-id-10",
   "lang": "id",
   "category": "work",
   "situation_ko": "업무 마감을 'batas waktu'로 확인할 때",
   "casual": {
    "text": "Ini dibutuhin kapan?",
    "rom": "이니 디부투힌 까판?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "Kira-kira ini dibutuhkan sampai kapan, ya?",
    "rom": "키라-키라 이니 디부투칸 삼빠이 까판, 야?",
    "ko": "이거 언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "Mohon informasi mengenai batas waktu penyelesaian pekerjaan ini.",
    "rom": "모혼 인포르마시 믄가나이 바탓 왁투 프년레사이안 프커잔안 이니.",
    "ko": "이 업무의 마감 기한을 알려 주시기 바랍니다."
   },
   "vibe_note_ko": "인도네시아 비즈니스 메일은 'Dengan hormat,'으로 시작해 'Hormat kami,'로 끝낸다. 부탁은 'Mohon…'으로.",
   "free_sample": false
  },
  {
   "id": "kr-pt-01",
   "lang": "pt",
   "category": "greeting",
   "situation_ko": "브라질에서 'você'와 'o senhor' 사이에서 고를 때",
   "casual": {
    "text": "Oi! Eu sou o Minsu, tudo bem?",
    "rom": "오이! 에우 소우 우 민수, 투두 벵?",
    "ko": "안녕! 난 민수야, 잘 지내?"
   },
   "polite": {
    "text": "Olá, eu sou o Minsu. Prazer em conhecê-lo.",
    "rom": "올라, 에우 소우 우 민수. 쁘라제르 엥 꼬녜세루.",
    "ko": "안녕하세요, 민수라고 해요. 만나서 반가워요."
   },
   "formal": {
    "text": "Bom dia. Meu nome é Minsu Park. É um prazer conhecer o senhor.",
    "rom": "봉 지아. 메우 노미 에 민수 파르크. 에 웅 쁘라제르 꼬녜세르 우 세뇨르.",
    "ko": "안녕하십니까. 박민수라고 합니다. 뵙게 되어 영광입니다."
   },
   "vibe_note_ko": "브라질 포르투갈어는 'você'가 이미 일상 존칭. 진짜 격식은 'o senhor/a senhora'를 쓰는 것.",
   "free_sample": true
  },
  {
   "id": "kr-pt-02",
   "lang": "pt",
   "category": "thanks",
   "situation_ko": "도와준 사람에게 'obrigado'라고 말할 때",
   "casual": {
    "text": "Valeu, você salvou!",
    "rom": "발레우, 보세 살보우!",
    "ko": "고마워, 살았다!"
   },
   "polite": {
    "text": "Muito obrigado pela ajuda.",
    "rom": "무이투 오브리가두 펠라 아주다.",
    "ko": "도와주셔서 정말 감사해요."
   },
   "formal": {
    "text": "Agradeço imensamente pela sua colaboração.",
    "rom": "아그라데수 이멘사멘치 펠라 수아 꼴라보라사웅.",
    "ko": "협조해 주신 데 대해 대단히 감사드립니다."
   },
   "vibe_note_ko": "'Valeu'는 친구끼리, 'Obrigado'는 남성·'Obrigada'는 여성 화자. 격식은 'Agradeço…'.",
   "free_sample": true
  },
  {
   "id": "kr-pt-03",
   "lang": "pt",
   "category": "apology",
   "situation_ko": "늦어서 'desculpa'라고 사과할 때",
   "casual": {
    "text": "Foi mal, tô atrasado! O trânsito tá pesado.",
    "rom": "포이 말, 토 아트라자두! 우 트란지투 타 페자두.",
    "ko": "미안, 늦었어! 차가 막혔어."
   },
   "polite": {
    "text": "Desculpe, estou atrasado. O trânsito estava ruim.",
    "rom": "지스쿠피, 이스토우 아트라자두. 우 트란지투 이스타바 후잉.",
    "ko": "죄송해요, 늦었어요. 차가 막혔어요."
   },
   "formal": {
    "text": "Peço desculpas pelo atraso. Infelizmente o trânsito estava muito congestionado.",
    "rom": "페수 지스쿠파스 펠루 아트라주. 잉펠리즈멘치 우 트란지투 이스타바 무이투 꼰제스치오나두.",
    "ko": "지연되어 사과드립니다. 유감스럽게도 교통이 몹시 막혔습니다."
   },
   "vibe_note_ko": "'Foi mal'은 친구끼리만. 격식에는 'Peço desculpas pelo atraso'가 정석.",
   "free_sample": false
  },
  {
   "id": "kr-pt-04",
   "lang": "pt",
   "category": "request",
   "situation_ko": "다시 말해 달라고 'pode repetir?'로 부탁할 때",
   "casual": {
    "text": "O quê? Repete aí.",
    "rom": "우 케? 헤페치 아이.",
    "ko": "뭐? 다시 말해 줘."
   },
   "polite": {
    "text": "Desculpa, você pode repetir?",
    "rom": "지스쿠파, 보세 뽀지 헤페치르?",
    "ko": "죄송한데 다시 한번 말씀해 주시겠어요?"
   },
   "formal": {
    "text": "Poderia repetir, por favor?",
    "rom": "뽀데리아 헤페치르, 포르 파보르?",
    "ko": "다시 한번 말씀해 주시겠습니까?"
   },
   "vibe_note_ko": "'Repete aí'는 친구 말투. 'Você pode repetir?'가 일상 공손, 'Poderia repetir?'가 격식.",
   "free_sample": false
  },
  {
   "id": "kr-pt-05",
   "lang": "pt",
   "category": "cafe",
   "situation_ko": "카페에서 'um café'를 주문할 때",
   "casual": {
    "text": "Me vê um cafezinho, por favor.",
    "rom": "미 베 웅 카페지뉴, 포르 파보르.",
    "ko": "커피 한 잔 줘."
   },
   "polite": {
    "text": "Eu gostaria de um café, por favor.",
    "rom": "에우 고스타리아 지 웅 카페, 포르 파보르.",
    "ko": "커피 한 잔 주세요."
   },
   "formal": {
    "text": "Eu gostaria de um café, por gentileza.",
    "rom": "에우 고스타리아 지 웅 카페, 포르 젠치레자.",
    "ko": "커피 한 잔 부탁드립니다."
   },
   "vibe_note_ko": "'Me vê…'는 브라질 바·카페에서 흔하지만 격식에는 'Eu gostaria de…'가 안전. 'por gentileza'는 더 공손.",
   "free_sample": false
  },
  {
   "id": "kr-pt-06",
   "lang": "pt",
   "category": "restaurant",
   "situation_ko": "식당에서 'em nome de Kim'으로 예약 이름을 밝힐 때",
   "casual": {
    "text": "Tô com reserva no nome de Kim.",
    "rom": "토 꽁 헤제르바 누 노미 지 킴.",
    "ko": "김 이름으로 예약했어."
   },
   "polite": {
    "text": "Boa noite, tenho uma reserva no nome de Kim.",
    "rom": "보아 노이치, 텐유 우마 헤제르바 누 노미 지 킴.",
    "ko": "안녕하세요, 김 이름으로 예약했어요."
   },
   "formal": {
    "text": "Boa noite, tenho uma reserva em nome de Kim.",
    "rom": "보아 노이치, 텐유 우마 헤제르바 엥 노미 지 킴.",
    "ko": "안녕하십니까, 김 이름으로 예약해 두었습니다."
   },
   "vibe_note_ko": "'em nome de Kim'이 예약 이름 표현. 저녁엔 'Boa noite'로 연다.",
   "free_sample": false
  },
  {
   "id": "kr-pt-07",
   "lang": "pt",
   "category": "directions",
   "situation_ko": "역 가는 길을 'Com licença'로 물어볼 때",
   "casual": {
    "text": "Ei, onde fica a estação?",
    "rom": "에이, 온지 피카 아 이스타사웅?",
    "ko": "저기, 역 어디야?"
   },
   "polite": {
    "text": "Com licença, onde fica a estação?",
    "rom": "꽁 리센사, 온지 피카 아 이스타사웅?",
    "ko": "실례지만, 역이 어디예요?"
   },
   "formal": {
    "text": "Com licença, o senhor poderia me indicar o caminho até a estação?",
    "rom": "꽁 리센사, 우 세뇨르 뽀데리아 미 인지카르 우 카미뉴 아테 아 이스타사웅?",
    "ko": "실례합니다, 역까지 가는 길을 알려 주시겠습니까?"
   },
   "vibe_note_ko": "낯선 사람에게는 'Com licença'로 시작. 'Ei'는 친구에게만.",
   "free_sample": false
  },
  {
   "id": "kr-pt-08",
   "lang": "pt",
   "category": "invitation",
   "situation_ko": "주말 저녁 약속을 'Você está livre?'로 잡을 때",
   "casual": {
    "text": "Tá livre sábado? Vamo jantar.",
    "rom": "타 리브리 사바두? 바무 잔타르.",
    "ko": "토요일 시간 돼? 저녁 먹자."
   },
   "polite": {
    "text": "Você está livre no sábado? Gostaria de jantar comigo?",
    "rom": "보세 이스타 리브리 누 사바두? 고스타리아 지 잔타르 꼬미구?",
    "ko": "토요일에 시간 있으세요? 같이 저녁 드실래요?"
   },
   "formal": {
    "text": "O senhor estaria disponível no sábado à noite? Gostaria muito de convidá-lo para jantar.",
    "rom": "우 세뇨르 이스타리아 지스포니베우 누 사바두 아 노이치? 고스타리아 무이투 지 꼰비다루 파라 잔타르.",
    "ko": "토요일 저녁 혹시 시간 되실까요? 저녁 식사에 초대하고 싶습니다."
   },
   "vibe_note_ko": "'Tá livre?'는 반말체, 'Você está livre?'는 공손. 격식에는 'O senhor estaria disponível…'.",
   "free_sample": false
  },
  {
   "id": "kr-pt-09",
   "lang": "pt",
   "category": "refusal",
   "situation_ko": "초대를 'Infelizmente não poderei'로 거절할 때",
   "casual": {
    "text": "Não vou conseguir, foi mal.",
    "rom": "나웅 보우 꼰셰기르, 포이 말.",
    "ko": "안 될 것 같아, 미안."
   },
   "polite": {
    "text": "Desculpa, mas acho que não vou conseguir.",
    "rom": "지스쿠파, 마스 아슈 끼 나웅 보우 꼰셰기르.",
    "ko": "죄송한데 그날은 좀 어려울 것 같아요."
   },
   "formal": {
    "text": "Infelizmente não poderei comparecer.",
    "rom": "잉펠리즈멘치 나웅 뽀데레이 꼼파레세르.",
    "ko": "유감이지만 참석이 어렵습니다."
   },
   "vibe_note_ko": "'Não'만 말하면 차갑다. 'Infelizmente…' 또는 'Desculpa, mas…'로 완곡하게.",
   "free_sample": false
  },
  {
   "id": "kr-pt-10",
   "lang": "pt",
   "category": "work",
   "situation_ko": "업무 마감을 'prazo'로 확인할 때",
   "casual": {
    "text": "Você precisa disso pra quando?",
    "rom": "보세 프레시자 지수 프라 꽝두?",
    "ko": "이거 언제까지 필요해?"
   },
   "polite": {
    "text": "Você poderia me dizer para quando precisa disso?",
    "rom": "보세 뽀데리아 미 지제르 파라 꽝두 프레시자 지수?",
    "ko": "언제까지 필요하신지 알려 주시겠어요?"
   },
   "formal": {
    "text": "Poderia confirmar o prazo deste documento, por favor?",
    "rom": "뽀데리아 꼰피르마르 우 프라주 데스치 도쿠멘투, 포르 파보르?",
    "ko": "이 문서의 마감 기한을 확인해 주시겠습니까?"
   },
   "vibe_note_ko": "브라질 비즈니스 이메일은 'Prezado(a)'로 시작해 'Atenciosamente'로 끝낸다.",
   "free_sample": false
  }
 ]
};
