/* ═════════════════════════════════════════════════════════════
   말팝 MalPop (kr.malpop.com) — 🌡️ 말투 슬라이더(Vibe) 10개 언어 300문장 (data-vibe-10lang.js · v1.0 · 2027-01-02)
   · 10개 언어(en·zh·ja·es·vi·th·fr·de·id·pt) × 10세트 × 3단계(1 친구/캐주얼 · 2 공손/일상 · 3 격식/비즈니스) = 100세트 · 300문장
   · 각 문장: target(원문) · pron(한글 발음 — zh 4성조 →↗∨↘ · vi 6성조 ↘↗∨∿↓ v1.3 화살표) · ko(한국어 뜻) · note(1줄 뉘앙스 팁)
   · 맛보기 = 언어별 첫 3세트(30세트 · 90문장) / 나머지 7세트(70세트 · 210문장) = PRO
   · 원어민 AI MP3: Backblaze B2 kr/audio/b2/vb-<lang>-<NN>-<cas|pol|for>.mp3 (300/300 · 저장소 MP3 0)
   · window.MALPOP_KR_VIBE — vibe-slider-ui.js 가 읽어서 각 언어 탭 상단의 🌡️ 말투 온도계 카드를 그린다
   ═════════════════════════════════════════════════════════════ */
window.MALPOP_KR_VIBE = {
 "id": "kr-vibe-10lang",
 "version": "1.0",
 "built": "2027-01-02",
 "site": "https://kr.malpop.com",
 "title": "🌡️ 말투 슬라이더(Vibe) — 10개 언어 300문장",
 "count": 100,
 "sentences": 300,
 "perLang": 10,
 "perStage": 300,
 "samplePerLang": 3,
 "counts": {
  "sets": 100,
  "sample": 30,
  "pro": 70,
  "sentences": 300
 },
 "sampleRule": "first 3 sets of every language are SAMPLE (30 sets · 90 sentences)",
 "license": "100% original — written for kr.malpop.com",
 "audioBase": "https://f004.backblazeb2.com/file/malpop-audio/kr/audio/b2/",
 "audioDir": "audio/b2/",
 "engine": "edge-tts",
 "clipFormat": "MP3 24 kHz mono 48 kbps · loudnorm −16 LUFS · 20/60 ms trim",
 "stages": [
  {
   "id": "casual",
   "no": "1단계",
   "name": "친구/캐주얼",
   "sub": "편하게 · 반말"
  },
  {
   "id": "polite",
   "no": "2단계",
   "name": "공손/일상",
   "sub": "예의 바르게"
  },
  {
   "id": "formal",
   "no": "3단계",
   "name": "격식/비즈니스",
   "sub": "공식 자리 · 직장"
  }
 ],
 "langs": [
  {
   "id": "en",
   "flag": "🇺🇸",
   "name": "영어",
   "tts": "en-US"
  },
  {
   "id": "zh",
   "flag": "🇨🇳",
   "name": "중국어",
   "tts": "zh-CN"
  },
  {
   "id": "ja",
   "flag": "🇯🇵",
   "name": "일본어",
   "tts": "ja-JP"
  },
  {
   "id": "es",
   "flag": "🇪🇸",
   "name": "스페인어",
   "tts": "es-ES"
  },
  {
   "id": "vi",
   "flag": "🇻🇳",
   "name": "베트남어",
   "tts": "vi-VN"
  },
  {
   "id": "th",
   "flag": "🇹🇭",
   "name": "태국어",
   "tts": "th-TH"
  },
  {
   "id": "fr",
   "flag": "🇫🇷",
   "name": "프랑스어",
   "tts": "fr-FR"
  },
  {
   "id": "de",
   "flag": "🇩🇪",
   "name": "독일어",
   "tts": "de-DE"
  },
  {
   "id": "id",
   "flag": "🇮🇩",
   "name": "인도네시아어",
   "tts": "id-ID"
  },
  {
   "id": "pt",
   "flag": "🇵🇹",
   "name": "포르투갈어",
   "tts": "pt-BR"
  }
 ],
 "categories": [
  {
   "id": "greeting",
   "icon": "👋",
   "name": "인사",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때"
  },
  {
   "id": "cafe",
   "icon": "☕",
   "name": "카페",
   "scene": "카페에서 음료를 주문할 때"
  },
  {
   "id": "request",
   "icon": "🙏",
   "name": "부탁",
   "scene": "친구나 동료에게 부탁할 일이 있을 때"
  },
  {
   "id": "apology",
   "icon": "💦",
   "name": "사과",
   "scene": "약속에 늦어서 미안하다고 말할 때"
  },
  {
   "id": "thanks",
   "icon": "💝",
   "name": "감사",
   "scene": "도와준 사람에게 고마움을 표현할 때"
  },
  {
   "id": "smalltalk",
   "icon": "💬",
   "name": "스몰토크",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때"
  },
  {
   "id": "work",
   "icon": "💼",
   "name": "직장",
   "scene": "회의 자료를 동료에게 부탁할 때"
  },
  {
   "id": "phone",
   "icon": "📱",
   "name": "전화",
   "scene": "전화로 식당을 예약할 때"
  },
  {
   "id": "dating",
   "icon": "💕",
   "name": "연애",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때"
  },
  {
   "id": "conflict",
   "icon": "⚡",
   "name": "갈등",
   "scene": "불편한 일을 정중하게 따질 때"
  }
 ],
 "items": [
  {
   "id": "vb-en-01",
   "lang": "en",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey! Long time no see! How've you been?",
     "pron": "헤이! 롱 타임 노 씨! 하우브 유 빈?",
     "ko": "헤이! 오랜만이야! 그동안 어떻게 지냈어?",
     "note": "친구끼리 반가울 때 던지는 가장 가벼운 인사 — 'How've you been?'은 '어떻게 지냈어?'.",
     "f": "vb-en-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "It's so good to see you again! How have you been?",
     "pron": "잇츠 소 굿 투 씨 유 어게인! 하우 해브 유 빈?",
     "ko": "다시 만나서 정말 반가워요! 그동안 어떻게 지내셨어요?",
     "note": "누구에게나 쓸 수 있는 따뜻한 공손 인사.",
     "f": "vb-en-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Good afternoon. It's a pleasure to see you again.",
     "pron": "굿 애프터눈. 잇츠 어 플레저 투 씨 유 어게인.",
     "ko": "안녕하십니까. 다시 뵙게 되어 영광입니다.",
     "note": "비즈니스 자리·윗사람에게 쓰는 격식 인사.",
     "f": "vb-en-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-02",
   "lang": "en",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Can I get a large iced latte?",
     "pron": "캔 아이 겟 어 라지 아이스드 라테?",
     "ko": "큰 사이즈 아이스 라테 하나 줄래요?",
     "note": "카운터에서 친근하게 쓰는 가장 흔한 주문.",
     "f": "vb-en-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Could I get a large iced latte, please?",
     "pron": "쿠드 아이 겟 어 라지 아이스드 라테, 플리즈?",
     "ko": "큰 사이즈 아이스 라테 한 잔 부탁드려요.",
     "note": "'Could I get ~, please?'가 어디서나 통하는 공손한 주문.",
     "f": "vb-en-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "I'd like to order a large iced latte, please.",
     "pron": "아이드 라이크 투 오더 어 라지 아이스드 라테, 플리즈.",
     "ko": "큰 사이즈 아이스 라테 한 잔 주문하고 싶습니다.",
     "note": "'I'd like to order ~'는 격식 있는 주문 표현.",
     "f": "vb-en-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-03",
   "lang": "en",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey, can you do me a favor?",
     "pron": "헤이, 캔 유 두 미 어 페이버?",
     "ko": "야, 나 좀 도와줄래?",
     "note": "친한 친구에게 가볍게 부탁할 때.",
     "f": "vb-en-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Could you do me a favor, please?",
     "pron": "쿠드 유 두 미 어 페이버, 플리즈?",
     "ko": "혹시 부탁 하나 들어줄 수 있어요?",
     "note": "'Could you ~?'로 부드럽게 부탁해요.",
     "f": "vb-en-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "I was wondering if you could help me with a small favor.",
     "pron": "아이 워즈 원더링 이프 유 쿠드 헬프 미 위드 어 스몰 페이버.",
     "ko": "작은 부탁 하나 도와주실 수 있을까 해서요.",
     "note": "'I was wondering if ~'는 상대를 부담 없게 하는 격식 부탁.",
     "f": "vb-en-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-04",
   "lang": "en",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Sorry I'm late! Traffic was a mess.",
     "pron": "쏘리 아임 레이트! 트래픽 워즈 어 메스.",
     "ko": "늦어서 미안! 길이 완전 막혔어.",
     "note": "친구·동료에게 짧게 사과할 때.",
     "f": "vb-en-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "I'm really sorry I'm late. The traffic was terrible.",
     "pron": "아임 리얼리 쏘리 아임 레이트. 더 트래픽 워즈 테러블.",
     "ko": "늦어서 정말 죄송해요. 길이 너무 막혔어요.",
     "note": "'I'm really sorry ~'로 진심을 담아 공손하게.",
     "f": "vb-en-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Please accept my sincere apologies for being late. I'm afraid I was caught in heavy traffic.",
     "pron": "플리즈 억셉트 마이 신시어 어팔로지스 포 비잉 레이트. 아임 어프레이드 아이 워즈 코트 인 헤비 트래픽.",
     "ko": "늦어서 진심으로 사과드립니다. 교통이 많이 막혀 있었습니다.",
     "note": "이메일·공식 자리에서 쓰는 격식 사과.",
     "f": "vb-en-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-05",
   "lang": "en",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Thanks a ton! You're the best.",
     "pron": "땡스 어 톤! 유어 더 베스트.",
     "ko": "정말 고마워! 네가 최고야.",
     "note": "친구끼리 크게 고마울 때.",
     "f": "vb-en-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Thank you so much for your help. I really appreciate it.",
     "pron": "땡크 유 소 머치 포 유어 헬프. 아이 리얼리 어프리시에이트 잇.",
     "ko": "도와주셔서 정말 감사해요. 정말 큰 힘이 됐어요.",
     "note": "'I really appreciate it'을 붙이면 고마움이 두 배.",
     "f": "vb-en-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "I would like to express my sincere gratitude for your assistance.",
     "pron": "아이 우드 라이크 투 익스프레스 마이 신시어 그래티튜드 포 유어 어시스턴스.",
     "ko": "도와주신 데 대해 진심으로 감사드립니다.",
     "note": "공식 서신·비즈니스 자리의 격식 감사.",
     "f": "vb-en-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-06",
   "lang": "en",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "So, what do you do for fun?",
     "pron": "쏘, 왓 두 유 두 포 펀?",
     "ko": "그래서, 평소에 뭐 하면서 놀아?",
     "note": "처음 만난 또래에게 가볍게 관심을 보일 때.",
     "f": "vb-en-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "So, what do you like to do in your free time?",
     "pron": "쏘, 왓 두 유 라이크 투 두 인 유어 프리 타임?",
     "ko": "평소에 여가 시간에 뭐 하는 걸 좋아하세요?",
     "note": "누구에게나 통하는 자연스러운 스몰토크 질문.",
     "f": "vb-en-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "May I ask what you enjoy doing in your spare time?",
     "pron": "메이 아이 애스크 왓 유 인조이 두잉 인 유어 스페어 타임?",
     "ko": "여가 시간에는 주로 무엇을 즐기시는지 여쭤봐도 될까요?",
     "note": "'May I ask ~?'는 격식 있는 질문 도입부.",
     "f": "vb-en-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-07",
   "lang": "en",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey, can you send me the slides before the meeting?",
     "pron": "헤이, 캔 유 센드 미 더 슬라이드 비포어 더 미팅?",
     "ko": "회의 전에 슬라이드 좀 보내 줄래?",
     "note": "가까운 동료에게 편하게 부탁할 때.",
     "f": "vb-en-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Could you send me the slides before the meeting?",
     "pron": "쿠드 유 센드 미 더 슬라이드 비포어 더 미팅?",
     "ko": "회의 전에 슬라이드 보내 주실 수 있을까요?",
     "note": "일상적인 업무 부탁에 딱 좋은 표현.",
     "f": "vb-en-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Would you be able to send me the presentation slides prior to the meeting?",
     "pron": "우드 유 비 에이블 투 센드 미 더 프레젠테이션 슬라이드 프라이어 투 더 미팅?",
     "ko": "회의 전에 발표 자료를 보내 주실 수 있으실까요?",
     "note": "'Would you be able to ~'와 'prior to'로 격식을 갖춰요.",
     "f": "vb-en-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-08",
   "lang": "en",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hi, can I book a table for two at seven?",
     "pron": "하이, 캔 아이 북 어 테이블 포 투 앳 세븐?",
     "ko": "안녕하세요, 7시에 두 명 자리 예약할 수 있어요?",
     "note": "전화로 가볍게 예약할 때.",
     "f": "vb-en-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Hello, I'd like to make a reservation for two at seven o'clock.",
     "pron": "헬로, 아이드 라이크 투 메이크 어 레저베이션 포 투 앳 세븐 어클락.",
     "ko": "안녕하세요, 7시에 두 명 예약하고 싶어요.",
     "note": "'I'd like to make a reservation'이 가장 안전한 예약 표현.",
     "f": "vb-en-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Good evening. I would like to reserve a table for two at seven o'clock, please.",
     "pron": "굿 이브닝. 아이 우드 라이크 투 리저브 어 테이블 포 투 앳 세븐 어클락, 플리즈.",
     "ko": "안녕하십니까. 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "고급 레스토랑·공식 예약에 어울리는 격식 표현.",
     "f": "vb-en-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-09",
   "lang": "en",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey, wanna grab dinner sometime?",
     "pron": "헤이, 워너 그랩 디너 썸타임?",
     "ko": "야, 언제 밥 한번 먹을래?",
     "note": "'wanna'는 'want to'의 구어체 — 친구·가벼운 사이에.",
     "f": "vb-en-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Would you like to grab dinner with me sometime?",
     "pron": "우드 유 라이크 투 그랩 디너 위드 미 썸타임?",
     "ko": "언제 저녁 같이 먹을래요?",
     "note": "호감을 담아 공손하게 데이트를 제안할 때.",
     "f": "vb-en-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "I would be delighted if you could join me for dinner sometime this week.",
     "pron": "아이 우드 비 딜라이트드 이프 유 쿠드 조인 미 포 디너 썸타임 디스 위크.",
     "ko": "이번 주에 함께 저녁 식사하실 수 있다면 정말 영광이겠습니다.",
     "note": "'I would be delighted if ~'는 격식 있고 우아한 청유.",
     "f": "vb-en-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-en-10",
   "lang": "en",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey, that wasn't cool. What happened?",
     "pron": "헤이, 댓 워즌트 쿨. 왓 해프닝드?",
     "ko": "야, 그건 좀 아니었어. 무슨 일이야?",
     "note": "친구 사이에 서운함을 솔직하게 표현.",
     "f": "vb-en-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "I felt a bit hurt by what happened. Can we talk about it?",
     "pron": "아이 펠트 어 빗 허트 바이 왓 해프닝드. 캔 위 토크 어바웃 잇?",
     "ko": "아까 일로 좀 상처받았어요. 얘기 좀 할 수 있을까요?",
     "note": "'I felt ~'로 감정을 전하면 싸움 없이 문제를 꺼내요.",
     "f": "vb-en-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "I would like to address an issue that came up earlier. Could we discuss it?",
     "pron": "아이 우드 라이크 투 어드레스 언 이슈 댓 케임 업 얼리어. 쿠드 위 디스커스 잇?",
     "ko": "아까 제기된 문제에 대해 말씀드리고 싶습니다. 논의할 수 있을까요?",
     "note": "'address an issue'는 비즈니스 자리에서 문제를 꺼내는 격식 표현.",
     "f": "vb-en-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-01",
   "lang": "zh",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "嘿，好久不见！最近怎么样？",
     "pron": "헤이→, 하오∨지우∨ 부↗ 지엔↘! 주이↘진↘ 전∨머양↘?",
     "ko": "야, 오랜만이야! 요즘 어때?",
     "note": "친구끼리 가볍게 던지는 인사.",
     "f": "vb-zh-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "真高兴又见到你！你最近好吗？",
     "pron": "전→ 가오→싱↘ 유↘ 지엔↘다오↘ 니∨! 니∨ 주이↘진↘ 하오∨ 마?",
     "ko": "또 만나서 정말 반가워요! 요즘 잘 지내세요?",
     "note": "'又见到你'로 다시 만남의 반가움을 표현.",
     "f": "vb-zh-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "您好，很高兴再次见到您。您一向可好？",
     "pron": "닌↗ 하오∨, 헌∨ 가오→싱↘ 자이↘츠↘ 지엔↘다오↘ 닌↗. 닌↗ 이↗시앙↘ 커∨ 하오∨?",
     "ko": "안녕하세요, 다시 뵙게 되어 반갑습니다. 그동안 별일 없으셨습니까?",
     "note": "'您'와 '一向可好'로 격식을 갖춘 인사.",
     "f": "vb-zh-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-02",
   "lang": "zh",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "给我来一杯大杯冰拿铁。",
     "pron": "게이∨ 워∨ 라이↗ 이↘ 베이→ 다↘베이→ 빙→ 나↗티에∨.",
     "ko": "큰 사이즈 아이스 라테 한 잔 줘.",
     "note": "'给我来~'는 카운터에서 편하게 쓰는 주문.",
     "f": "vb-zh-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "请给我一杯大杯冰拿铁，好吗？",
     "pron": "칭∨ 게이∨ 워∨ 이↘ 베이→ 다↘베이→ 빙→ 나↗티에∨, 하오∨ 마?",
     "ko": "큰 사이즈 아이스 라테 한 잔 주세요, 괜찮죠?",
     "note": "'请~，好吗?'로 공손하게 주문.",
     "f": "vb-zh-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "您好，我想点一杯大杯冰拿铁，谢谢。",
     "pron": "닌↗ 하오∨, 워∨ 시앙∨ 디엔∨ 이↘ 베이→ 다↘베이→ 빙→ 나↗티에∨, 시에↘시에.",
     "ko": "안녕하세요, 큰 사이즈 아이스 라테 한 잔 주문하고 싶습니다.",
     "note": "'我想点~'는 격식 있고 단정한 주문.",
     "f": "vb-zh-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-03",
   "lang": "zh",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "喂，帮个忙呗。",
     "pron": "웨이↘, 방→ 거 망↗ 베이.",
     "ko": "야, 나 좀 도와줘.",
     "note": "'呗'를 붙이면 친근한 부탁투가 돼요.",
     "f": "vb-zh-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "能不能帮我一个忙？",
     "pron": "넝↗ 부 넝↗ 방→ 워∨ 이↗ 거 망↗?",
     "ko": "혹시 나 좀 도와줄 수 있어요?",
     "note": "'能不能~'은 구어체로 공손하게 부탁하는 표현.",
     "f": "vb-zh-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "不好意思，可以麻烦您帮我一个小忙吗？",
     "pron": "부↘ 하오∨이↘스, 커∨이∨ 마↗판 닌↗ 방→ 워∨ 이↗ 거 시아오∨ 망↗ 마?",
     "ko": "실례지만, 작은 부탁 하나 도와주실 수 있을까요?",
     "note": "'麻烦您'로 부담을 낮추는 격식 부탁.",
     "f": "vb-zh-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-04",
   "lang": "zh",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "不好意思，我迟到了！路上太堵了。",
     "pron": "부↘ 하오∨이↘스, 워∨ 츠↗다오↘ 러! 루↘상 타이↘ 두∨ 러.",
     "ko": "미안, 나 늦었어! 길이 너무 막혔어.",
     "note": "가볍게 '不好意思'로 사과하는 캐주얼 표현.",
     "f": "vb-zh-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "真抱歉，我迟到了。路上有点堵车。",
     "pron": "전→ 바오↘치엔↘, 워∨ 츠↗다오↘ 러. 루↘상 유∨디엔∨ 두∨처→.",
     "ko": "정말 죄송해요, 늦었어요. 길이 좀 막혔어요.",
     "note": "'真抱歉'로 진심을 담은 공손 사과.",
     "f": "vb-zh-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "非常抱歉我迟到了，路上遇到了严重的堵车。",
     "pron": "페이→창↗ 바오↘치엔↘ 워∨ 츠↗다오↘ 러, 루↘상 위↘다오↘ 러 연↗종↘ 더 두∨처→.",
     "ko": "늦어서 대단히 죄송합니다. 길에서 심한 정체를 겪었습니다.",
     "note": "'非常抱歉'는 공식 자리의 격식 사과.",
     "f": "vb-zh-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-05",
   "lang": "zh",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "太谢谢你了！你真好。",
     "pron": "타이↘ 시에↘시에 니∨ 러! 니∨ 전→ 하오∨.",
     "ko": "정말 고마워! 너 진짜 좋다.",
     "note": "친구에게 크게 고마울 때 쓰는 말.",
     "f": "vb-zh-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "非常感谢你的帮忙。",
     "pron": "페이→창↗ 간∨시에↘ 니∨ 더 방→망↗.",
     "ko": "도와줘서 정말 감사해요.",
     "note": "'非常感谢'가 어디서나 통하는 감사 표현.",
     "f": "vb-zh-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "衷心感谢您的帮助，我非常感激。",
     "pron": "종→신→ 간∨시에↘ 닌↗ 더 방→주↘, 워∨ 페이→창↗ 간∨지→.",
     "ko": "도와주신 데 대해 충심으로 감사드리며, 정말 감사하게 생각합니다.",
     "note": "'衷心感谢'·'感激'로 격식을 갖춰요.",
     "f": "vb-zh-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-06",
   "lang": "zh",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "你平时喜欢干嘛？",
     "pron": "니∨ 핑↗스↗ 시∨화안 간↘마↗?",
     "ko": "평소에 뭐 하는 거 좋아해?",
     "note": "'干嘛'는 친구끼리 쓰는 가벼운 '뭐 해?'.",
     "f": "vb-zh-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "你平时有空都喜欢做什么？",
     "pron": "니∨ 핑↗스↗ 유∨콩↘ 더우→ 시∨화안 줘↘ 선↗머?",
     "ko": "평소에 시간 날 때 뭐 하는 걸 좋아하세요?",
     "note": "'有空'을 넣으면 자연스럽게 여가를 묻는 질문.",
     "f": "vb-zh-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "请问您业余时间一般喜欢做什么？",
     "pron": "칭∨웬↘ 닌↗ 예↘위↗ 스↗지엔→ 이↘반→ 시∨화안 줘↘ 선↗머?",
     "ko": "실례지만 여가 시간에는 보통 무엇을 즐기시나요?",
     "note": "'请问您'·'业余时间'은 격식 있는 스몰토크.",
     "f": "vb-zh-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-07",
   "lang": "zh",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "开会前把PPT发我一下呗。",
     "pron": "카이→후이↘ 치엔↗ 바∨ 파→ 워∨ 이↗시아↘ 베이.",
     "ko": "회의 전에 PPT 좀 보내 줘.",
     "note": "가까운 동료에게 편하게 부탁할 때.",
     "f": "vb-zh-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "开会前能麻烦你把资料发给我吗？",
     "pron": "카이→후이↘ 치엔↗ 넝↗ 마↗판 니∨ 바∨ 즈→리아오↘ 파→ 게이∨ 워∨ 마?",
     "ko": "회의 전에 자료를 좀 보내 주실 수 있을까요?",
     "note": "'能麻烦你~吗?'는 직장에서 무난한 공손 부탁.",
     "f": "vb-zh-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "麻烦您在会议前把演示文件发给我，谢谢。",
     "pron": "마↗판 닌↗ 자이↘ 후이↘이↘ 치엔↗ 바∨ 연∨스↘ 웬↗지엔↘ 파→ 게이∨ 워∨, 시에↘시에.",
     "ko": "회의 전에 발표 파일을 보내 주시면 감사하겠습니다.",
     "note": "'麻烦您'와 '演示文件'으로 격식 있게.",
     "f": "vb-zh-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-08",
   "lang": "zh",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "喂，今晚七点订个两人位。",
     "pron": "웨이↘, 진→완∨ 치→ 디엔∨ 딩↘ 거 리앙∨ 런↗ 웨이↘.",
     "ko": "여보세요, 오늘 밤 7시에 두 명 자리 예약해 줘.",
     "note": "친한 가게에 전화해 가볍게 예약할 때.",
     "f": "vb-zh-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "你好，我想订今晚七点两个人的位子。",
     "pron": "니∨ 하오∨, 워∨ 시앙∨ 딩↘ 진→완∨ 치→ 디엔∨ 리앙∨ 거 런↗ 더 웨이↘즈.",
     "ko": "안녕하세요, 오늘 밤 7시에 두 명 자리 예약하고 싶어요.",
     "note": "'我想订~'은 자연스러운 공손 예약.",
     "f": "vb-zh-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "您好，我想预订今天晚上七点的两人桌，谢谢。",
     "pron": "닌↗ 하오∨, 워∨ 시앙∨ 위↘딩↘ 진→티엔→ 완∨상 치→ 디엔∨ 더 리앙∨ 런↗ 줘→, 시에↘시에.",
     "ko": "안녕하세요, 오늘 저녁 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'预订'·'两人桌'은 격식 있는 예약 표현.",
     "f": "vb-zh-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-09",
   "lang": "zh",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "嘿，改天一起吃个饭呗？",
     "pron": "헤이→, 가이∨티엔→ 이↘치∨ 츠→ 거 판↘ 베이?",
     "ko": "야, 다음에 같이 밥 한번 먹자?",
     "note": "'改天'·'呗'로 가볍게 데이트를 제안.",
     "f": "vb-zh-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "这个周末有空吗？想请你吃个饭。",
     "pron": "저↘거 저우→모↘ 유∨콩↘ 마? 시앙∨ 칭∨ 니∨ 츠→ 거 판↘.",
     "ko": "이번 주말에 시간 있어요? 밥 한 번 사고 싶어요.",
     "note": "'想请你~'로 호감을 담아 공손하게 제안.",
     "f": "vb-zh-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "不知您这个周末是否方便，想请您共进晚餐。",
     "pron": "부↘즈→ 닌↗ 저↘거 저우→모↘ 스↘퍼우∨ 팡→비엔↘, 시앙∨ 칭∨ 닌↗ 공↘ 진↘ 완∨찬→.",
     "ko": "이번 주말에 괜찮으신지요, 저녁 식사를 함께 모시고 싶습니다.",
     "note": "'是否方便'·'共进晚餐'은 격식 청유.",
     "f": "vb-zh-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-zh-10",
   "lang": "zh",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "刚才那事你做得有点过了吧？",
     "pron": "강→차이↗ 나↘ 스↘ 니∨ 줘↘ 더 유∨디엔∨ 궈↘ 러 바?",
     "ko": "아까 그 일 좀 심하게 한 거 아니야?",
     "note": "'有点过了'로 서운함을 가볍게 짚어요.",
     "f": "vb-zh-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "刚才那样让我有点不舒服。我们能谈谈吗？",
     "pron": "강→차이↗ 나↘양↘ 랑↘ 워∨ 유∨디엔∨ 부↘수→푸. 워∨먼 넝↗ 탄↗탄 마?",
     "ko": "아까 그런 태도에 좀 불편했어요. 얘기 좀 할 수 있을까요?",
     "note": "'不舒服'로 감정을 부드럽게 전달.",
     "f": "vb-zh-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "关于刚才发生的事，我想和您沟通一下，可以吗？",
     "pron": "과안→위↗ 강→차이↗ 파→성→ 더 스↘, 워∨ 시앙∨ 허↗ 닌↗ 거우→통→ 이↗시아↘, 커∨이∨ 마?",
     "ko": "방금 일어난 일에 대해 말씀드리고 싶은데, 괜찮으실까요?",
     "note": "'沟通一下'로 격식 있게 문제를 꺼내요.",
     "f": "vb-zh-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-01",
   "lang": "ja",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "久しぶり！元気だった？",
     "pron": "히사시부리! 겐키닷타?",
     "ko": "오랜만이야! 잘 지냈어?",
     "note": "친구끼리 반가울 때 쓰는 가벼운 첫마디.",
     "f": "vb-ja-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "お久しぶりです！お元気でしたか？また会えて嬉しいです。",
     "pron": "오히사시부리데스! 오겐키데시타카? 마타 아에테 우레시이데스.",
     "ko": "오랜만이에요! 잘 지내셨어요? 다시 만나서 기뻐요.",
     "note": "'お久しぶりです'와 'また会えて嬉しいです'를 붙인 공손 인사.",
     "f": "vb-ja-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "ご無沙汰しております。お変わりありませんか？",
     "pron": "고부사타시테오리마스. 오카와리 아리마센카?",
     "ko": "오랜만에 인사드립니다. 별일 없으셨습니까?",
     "note": "'ご無沙汰しております'는 격식 있는 오랜만 인사.",
     "f": "vb-ja-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-02",
   "lang": "ja",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "アイスラテのラージで。",
     "pron": "아이스라테 노 라지 데.",
     "ko": "아이스 라테 큰 걸로.",
     "note": "'〜で'로 끝내면 카운터에서 가볍게 주문하는 말투.",
     "f": "vb-ja-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "アイスラテのラージを一つお願いします。",
     "pron": "아이스라테 노 라지 오 히토츠 오네가이시마스.",
     "ko": "아이스 라테 큰 걸로 하나 부탁드려요.",
     "note": "'〜をお願いします'가 어디서나 통하는 공손 주문.",
     "f": "vb-ja-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "恐れ入りますが、アイスラテのラージを一杯お願いできますでしょうか。",
     "pron": "오소레이리마스가, 아이스라테 노 라지 오 잇파이 오네가이데키마스데쇼카.",
     "ko": "송구하지만, 아이스 라테 큰 것 한 잔 부탁드릴 수 있을까요?",
     "note": "'恐れ入りますが〜できますでしょうか'는 최고급 격식 주문.",
     "f": "vb-ja-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-03",
   "lang": "ja",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "ちょっとお願いがあるんだけど。",
     "pron": "촛토 오네가이 가 아룬다케도.",
     "ko": "잠깐 부탁할 게 있는데.",
     "note": "친구·가까운 사이에 말을 꺼내는 캐주얼한 도입.",
     "f": "vb-ja-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "ちょっとお願いしたいことがあるのですが。",
     "pron": "촛토 오네가이시타이 고토가 아루 노데스가.",
     "ko": "잠깐 부탁드리고 싶은 게 있는데요.",
     "note": "'〜のですが'로 부드럽게 운을 떼는 일본식 공손.",
     "f": "vb-ja-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "大変恐縮ですが、少しお願いしたいことがございます。",
     "pron": "타이헨 쿄슈쿠데스가, 스코시 오네가이시타이 고토가 고자이마스.",
     "ko": "대단히 송구하지만, 잠시 부탁드리고 싶은 일이 있습니다.",
     "note": "'大変恐縮ですが'는 비즈니스 자리의 격식 부탁.",
     "f": "vb-ja-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-04",
   "lang": "ja",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "遅れてごめん！道が混んでたんだ。",
     "pron": "오쿠레테 고멘! 미치가 콘데탄다.",
     "ko": "늦어서 미안! 길이 막혔었어.",
     "note": "친구에게 짧게 사과할 때 쓰는 'ごめん'.",
     "f": "vb-ja-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "遅れてしまってすみません。道が混んでいまして。",
     "pron": "오쿠레테 시맛테 스미마센. 미치가 콘데이마시테.",
     "ko": "늦어 버려서 죄송합니다. 길이 좀 막혀서요.",
     "note": "'すみません' + '〜ていまして'로 부드럽게 사과.",
     "f": "vb-ja-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "遅刻してしまい、大変申し訳ございません。道路が大変混み合っておりました。",
     "pron": "치코쿠 시테 시마이, 타이헨 모오시와케 고자이마센. 도오로가 타이헨 코미앗테 오리마시타.",
     "ko": "지각해 버려 대단히 죄송합니다. 도로가 몹시 막혀 있었습니다.",
     "note": "'大変申し訳ございません'은 비즈니스 최고 격식 사과.",
     "f": "vb-ja-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-05",
   "lang": "ja",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "手伝ってくれてありがとう！助かったよ。",
     "pron": "테츠닷테 쿠레테 아리가토! 다스캇타요.",
     "ko": "도와줘서 고마워! 큰일 날 뻔했는데.",
     "note": "'ありがとう'와 '助かった'로 친근하게 감사.",
     "f": "vb-ja-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "手伝っていただき、ありがとうございます。とても助かりました。",
     "pron": "테츠닷테 이타다키, 아리가토우고자이마스. 토테모 다스카리마시타.",
     "ko": "도와주셔서 감사합니다. 정말 큰 도움이 됐어요.",
     "note": "'〜ていただき'가 공손함을 더해요.",
     "f": "vb-ja-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "ご協力いただき、誠にありがとうございます。心より感謝申し上げます。",
     "pron": "고쿄오료쿠 이타다키, 마코토니 아리가토우고자이마스. 코코로요리 칸샤 모오시아게마스.",
     "ko": "협력해 주셔서 진심으로 감사드립니다. 마음 깊이 감사드립니다.",
     "note": "'誠に'·'感謝申し上げます'는 공식 자리의 격식 감사.",
     "f": "vb-ja-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-06",
   "lang": "ja",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "普段、空いた時間になにやってる？",
     "pron": "후단, 아이다 지칸니 나니 얏테루?",
     "ko": "평소에 시간 날 때 뭐 해?",
     "note": "또래에게 가볍게 던지는 질문.",
     "f": "vb-ja-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "普段、お休みの日は何をされているんですか？",
     "pron": "후단, 오야스미 노 히와 나니 오 사레테이룬데스카?",
     "ko": "평소에 쉬는 날엔 뭐 하세요?",
     "note": "'〜されているんですか'로 공손하게 묻는 스몰토크.",
     "f": "vb-ja-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "差し支えなければ、普段のお休みの過ごし方を教えていただけますか？",
     "pron": "사시츠카에 나케레바, 후단 노 오야스미 노 스고시카타 오 오시에테 이타다케마스카?",
     "ko": "괜찮으시다면, 평소 휴일을 어떻게 보내시는지 여쭤봐도 될까요?",
     "note": "'差し支えなければ〜いただけますか'는 격식 질문.",
     "f": "vb-ja-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-07",
   "lang": "ja",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "会議の前にスライド送っといて。",
     "pron": "카이기 노 마에니 스라이도 옷토이테.",
     "ko": "회의 전에 슬라이드 좀 보내 둬.",
     "note": "'〜といて'는 가까운 동료에게 쓰는 캐주얼한 부탁.",
     "f": "vb-ja-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "会議の前に資料を送っていただけますか？",
     "pron": "카이기 노 마에니 시료오 오 오쿠테 이타다케마스카?",
     "ko": "회의 전에 자료를 보내 주실 수 있을까요?",
     "note": "'〜ていただけますか'가 직장에서 가장 무난한 부탁.",
     "f": "vb-ja-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "会議の前に資料をお送りいただけますでしょうか。",
     "pron": "카이기 노 마에니 시료오 오 오쿠리 이타다케마스데쇼카.",
     "ko": "회의 전에 자료를 보내 주실 수 있으실까요?",
     "note": "'お〜いただけますでしょうか'는 격식 있는 업무 부탁.",
     "f": "vb-ja-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-08",
   "lang": "ja",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "もしもし、今夜7時に2人で予約したいんだけど。",
     "pron": "모시모시, 콘야 시치지니 후타리데 요야쿠시타인다케도.",
     "ko": "여보세요, 오늘 밤 7시에 두 명 예약하고 싶은데.",
     "note": "친한 식당·친구에게 쓰는 가벼운 예약 전화.",
     "f": "vb-ja-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "もしもし、今夜7時に2人で予約したいのですが。",
     "pron": "모시모시, 콘야 시치지니 후타리데 요야쿠시타이 노데스가.",
     "ko": "여보세요, 오늘 밤 7시에 두 명 예약하고 싶은데요.",
     "note": "'〜のですが'로 부드럽게 말하는 공손 예약.",
     "f": "vb-ja-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "お忙しいところ恐れ入ります。今夜7時に2名で予約をお願いできますでしょうか。",
     "pron": "오이소가시이 토코로 오소레이리마스. 콘야 시치지니 니메이데 요야쿠 오 오네가이데키마스데쇼카.",
     "ko": "바쁘신 중에 송구합니다. 오늘 밤 7시에 두 명 예약을 부탁드릴 수 있을까요?",
     "note": "레스토랑 예약 전화의 최고 격식 표현.",
     "f": "vb-ja-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-09",
   "lang": "ja",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "ねえ、今度一緒にご飯でもどう？",
     "pron": "네에, 콘도 잇쇼니 고한데모 도오?",
     "ko": "있잖아, 다음에 같이 밥 먹을래?",
     "note": "'〜でもどう?'는 부담 없이 데이트를 제안하는 말.",
     "f": "vb-ja-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "よかったら、今度一緒にご飯に行きませんか？",
     "pron": "요캇타라, 콘도 잇쇼니 고한니 이키마센카?",
     "ko": "괜찮으시면 다음에 같이 밥 먹으러 가실래요?",
     "note": "'よかったら'를 붙이면 훨씬 부드러운 청유.",
     "f": "vb-ja-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "もしよろしければ、今週末に食事をご一緒できませんでしょうか。",
     "pron": "모시 요로시케레바, 콘슈우마츠니 쇼쿠지 오 고잇쇼 데키마센데쇼카.",
     "ko": "괜찮으시다면 이번 주말에 식사를 함께할 수 있을까요?",
     "note": "'もしよろしければ〜できませんでしょうか'는 격식 청유.",
     "f": "vb-ja-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-ja-10",
   "lang": "ja",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "さっきの言い方、ちょっとひどくない？",
     "pron": "삿키 노 이이카타, 촛토 히도쿠나이?",
     "ko": "아까 그 말투, 좀 심하지 않아?",
     "note": "친한 사이에 서운함을 가볍게 짚을 때.",
     "f": "vb-ja-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "さっきの言い方は少し傷つきました。話せますか？",
     "pron": "삿키 노 이이카타와 스코시 키즈츠키마시타. 하나세마스카?",
     "ko": "아까 그 말투에 좀 상처받았어요. 얘기할 수 있을까요?",
     "note": "'傷つきました'로 솔직하게 감정을 전하는 공손 표현.",
     "f": "vb-ja-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "先ほどの件について、少しお話し合いをさせていただけないでしょうか。",
     "pron": "사키호도 노 켄니 츠이테, 스코시 오하나시아이 오 사세테 이타다케나이데쇼카.",
     "ko": "아까 그 건에 대해 잠시 이야기를 나눌 수 있을까요?",
     "note": "'〜させていただけないでしょうか'는 비즈니스 격식 요청.",
     "f": "vb-ja-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-01",
   "lang": "es",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "¡Hola! ¡Cuánto tiempo! ¿Cómo estás?",
     "pron": "올라! 꽌토 티엠포! 꼬모 에스타스?",
     "ko": "안녕! 정말 오랜만이야! 어떻게 지내?",
     "note": "'Cuánto tiempo'는 '오랜만'이라는 뜻의 친근한 인사.",
     "f": "vb-es-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "¡Qué alegría verte de nuevo! ¿Cómo has estado?",
     "pron": "께 알레그리아 베르테 데 누에보! 꼬모 아스 에스타도?",
     "ko": "다시 만나서 정말 반가워요! 그동안 어떻게 지내셨어요?",
     "note": "'Qué alegría verte'로 반가움을 표현하는 공손 인사.",
     "f": "vb-es-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Buenas tardes. Es un placer volver a verle. ¿Cómo se encuentra?",
     "pron": "부에나스 따르데스. 에스 운 플라세르 볼베르 아 베를레. 꼬모 세 엔꿘뜨라?",
     "ko": "안녕하십니까. 다시 뵙게 되어 영광입니다. 어떻게 지내십니까?",
     "note": "'usted(le/se)'를 써서 격식을 갖춘 인사.",
     "f": "vb-es-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-02",
   "lang": "es",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "¿Me pones un latte grande?",
     "pron": "메 뽀네스 운 라떼 그란데?",
     "ko": "라떼 큰 거 하나 줘?",
     "note": "스페인 카페에서 친근하게 쓰는 주문.",
     "f": "vb-es-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "¿Me podría poner un latte grande, por favor?",
     "pron": "메 뽀드리아 뽀네르 운 라떼 그란데, 뽀르 파보르?",
     "ko": "라떼 큰 거 하나 주실 수 있을까요?",
     "note": "'¿Me podría ~?'가 공손한 주문.",
     "f": "vb-es-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Quisiera pedir un latte grande, por favor.",
     "pron": "끼시에라 뻬디르 운 라떼 그란데, 뽀르 파보르.",
     "ko": "라떼 큰 것 하나 주문하고 싶습니다.",
     "note": "'Quisiera pedir'는 격식 있는 주문 표현.",
     "f": "vb-es-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-03",
   "lang": "es",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Oye, ¿me haces un favor?",
     "pron": "오예, 메 아세스 운 파보르?",
     "ko": "야, 나 좀 도와줄래?",
     "note": "친구에게 가볍게 부탁할 때.",
     "f": "vb-es-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "¿Podrías hacerme un favor, por favor?",
     "pron": "뽀드리아스 아세르메 운 파보르, 뽀르 파보르?",
     "ko": "혹시 부탁 하나 들어줄 수 있어요?",
     "note": "'¿Podrías ~?'로 공손하게 부탁.",
     "f": "vb-es-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "¿Sería posible pedirle un pequeño favor?",
     "pron": "세리아 뽀시블레 뻬디를레 운 뻬께뇨 파보르?",
     "ko": "작은 부탁 하나 드릴 수 있을까요?",
     "note": "'¿Sería posible ~?'는 격식 있는 부탁.",
     "f": "vb-es-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-04",
   "lang": "es",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "¡Perdón por llegar tarde! El tráfico estaba fatal.",
     "pron": "뻬르돈 뽀르 예가르 따르데! 엘 트라피코 에스타바 파탈.",
     "ko": "늦어서 미안! 길이 완전 막혔어.",
     "note": "짧게 '¡Perdón!'으로 사과.",
     "f": "vb-es-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Siento mucho llegar tarde. El tráfico estaba terrible.",
     "pron": "시엔토 무초 예가르 따르데. 엘 트라피코 에스타바 테리블레.",
     "ko": "늦어서 정말 죄송해요. 길이 너무 막혔어요.",
     "note": "'Siento mucho ~'로 진심을 담은 공손 사과.",
     "f": "vb-es-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Le pido disculpas por el retraso. Hubo un tráfico intenso.",
     "pron": "레 뻬도 디스꿀파스 뽀르 엘 레뜨라소. 우보 운 트라피코 인텐소.",
     "ko": "늦은 점 사과드립니다. 교통이 매우 혼잡했습니다.",
     "note": "'Le pido disculpas'는 격식 있는 사과.",
     "f": "vb-es-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-05",
   "lang": "es",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "¡Mil gracias! Me salvaste.",
     "pron": "밀 그라시아스! 메 살바스테.",
     "ko": "정말 고마워! 네가 날 살렸어.",
     "note": "'Mil gracias'는 '천 번 감사'라는 친근한 표현.",
     "f": "vb-es-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Muchas gracias por tu ayuda. Te lo agradezco mucho.",
     "pron": "무차스 그라시아스 뽀르 뚜 아유다. 뗴 로 아그라데스꼬 무초.",
     "ko": "도와줘서 정말 감사해요. 정말 고마워요.",
     "note": "'Te lo agradezco'로 고마움을 한 번 더 강조.",
     "f": "vb-es-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Le agradezco sinceramente su ayuda.",
     "pron": "레 아그라데스꼬 신세라멘테 수 아유다.",
     "ko": "도와주신 데 대해 진심으로 감사드립니다.",
     "note": "'Le agradezco sinceramente'는 격식 감사.",
     "f": "vb-es-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-06",
   "lang": "es",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "¿Y qué haces en tu tiempo libre?",
     "pron": "이 께 아세스 엔 뚜 티엠포 리브레?",
     "ko": "그래서 시간 날 때 뭐 해?",
     "note": "또래에게 가볍게 던지는 질문.",
     "f": "vb-es-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "¿Qué te gusta hacer en tu tiempo libre?",
     "pron": "께 떼 구스타 아세르 엔 뚜 티엠포 리브레?",
     "ko": "여가 시간에 뭐 하는 걸 좋아하세요?",
     "note": "'¿Qué te gusta hacer?'는 어디서나 통하는 질문.",
     "f": "vb-es-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "¿Me permite preguntarle qué disfruta hacer en su tiempo libre?",
     "pron": "메 뻬르미떼 쁘레군따를레 께 디스프루따 아세르 엔 수 티엠포 리브레?",
     "ko": "여가 시간에 무엇을 즐기시는지 여쭤봐도 될까요?",
     "note": "'¿Me permite preguntarle ~?'는 격식 질문.",
     "f": "vb-es-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-07",
   "lang": "es",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "¿Me pasas las diapositivas antes de la reunión?",
     "pron": "메 빠사스 라스 디아뽀시띠바스 안떼스 데 라 레우니온?",
     "ko": "회의 전에 슬라이드 좀 넘겨줄래?",
     "note": "가까운 동료에게 편하게 부탁.",
     "f": "vb-es-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "¿Podrías enviarme las diapositivas antes de la reunión?",
     "pron": "뽀드리아스 엔비아르메 라스 디아뽀시띠바스 안떼스 데 라 레우니온?",
     "ko": "회의 전에 슬라이드를 보내 주실 수 있을까요?",
     "note": "'¿Podrías enviarme ~?'가 무난한 공손 부탁.",
     "f": "vb-es-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "¿Sería posible que me enviara las diapositivas antes de la reunión?",
     "pron": "세리아 뽀시블레 께 메 엔비아라 라스 디아뽀시띠바스 안떼스 데 라 레우니온?",
     "ko": "회의 전에 슬라이드를 보내 주실 수 있으실까요?",
     "note": "'¿Sería posible que ~?'는 격식 업무 부탁.",
     "f": "vb-es-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-08",
   "lang": "es",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hola, ¿me reservas una mesa para dos a las siete?",
     "pron": "올라, 메 레세르바스 우나 메사 빠라 도스 아 라스 시에떼?",
     "ko": "안녕하세요, 7시에 두 명 자리 예약해 줄래요?",
     "note": "가까운 식당에 가볍게 거는 예약 전화.",
     "f": "vb-es-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Hola, quería reservar una mesa para dos a las siete.",
     "pron": "올라, 께리아 레세르바르 우나 메사 빠라 도스 아 라스 시에떼.",
     "ko": "안녕하세요, 7시에 두 명 자리 예약하고 싶어요.",
     "note": "전화 예약에서 가장 흔한 공손 표현.",
     "f": "vb-es-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Buenas noches. Desearía reservar una mesa para dos a las siete.",
     "pron": "부에나스 노체스. 데세아리아 레세르바르 우나 메사 빠라 도스 아 라스 시에떼.",
     "ko": "안녕하십니까. 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'Desearía reservar'는 격식 있는 예약.",
     "f": "vb-es-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-09",
   "lang": "es",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "¿Te apetece cenar conmigo algún día?",
     "pron": "떼 아뻬떼세 세나르 꼰미고 알군 디아?",
     "ko": "언제 나랑 저녁 먹을래?",
     "note": "'¿Te apetece ~?'는 스페인에서 흔한 가벼운 제안.",
     "f": "vb-es-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "¿Te gustaría cenar conmigo algún día?",
     "pron": "떼 구스따리아 세나르 꼰미고 알군 디아?",
     "ko": "언제 저랑 저녁 같이 하실래요?",
     "note": "'¿Te gustaría ~?'가 부드러운 데이트 제안.",
     "f": "vb-es-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Sería un placer invitarle a cenar alguna vez.",
     "pron": "세리아 운 플라세르 인비따를레 아 세나르 알구나 베스.",
     "ko": "언젠가 저녁 식사에 초대드릴 수 있다면 영광이겠습니다.",
     "note": "'Sería un placer ~'는 격식 있고 우아한 청유.",
     "f": "vb-es-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-es-10",
   "lang": "es",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Oye, lo de antes no estuvo bien. ¿Qué pasó?",
     "pron": "오예, 로 데 안떼스 노 에스투보 비엔. 께 빠소?",
     "ko": "야, 아까 그건 좀 아니었어. 무슨 일이야?",
     "note": "친구에게 서운함을 솔직하게 말할 때.",
     "f": "vb-es-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Lo que pasó antes me molestó un poco. ¿Podemos hablar?",
     "pron": "로 께 빠소 안떼스 메 몰레스또 운 뽀꼬. 뽀데모스 아블라르?",
     "ko": "아까 일로 좀 기분이 상했어요. 얘기할 수 있을까요?",
     "note": "'me molestó'로 감정을 전하면 싸움 없이 문제를 꺼내요.",
     "f": "vb-es-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Me gustaría hablar con usted sobre lo ocurrido. ¿Sería posible?",
     "pron": "메 구스따리아 아블라르 꼰 우스떼드 소브레 로 오꾸리도. 세리아 뽀시블레?",
     "ko": "방금 일어난 일에 대해 말씀드리고 싶습니다. 가능할까요?",
     "note": "'Me gustaría hablar con usted'는 격식 문제 제기.",
     "f": "vb-es-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-01",
   "lang": "vi",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Ơ, lâu lắm không gặp! Dạo này thế nào?",
     "pron": "어, 라우 람↗ 콩 갑↓! 저우↓ 나이↘ 테↗ 나오↘?",
     "ko": "어, 진짜 오랜만이야! 요즘 어때?",
     "note": "'lâu lắm không gặp'은 '오랜만'이라는 뜻의 친근한 인사.",
     "f": "vb-vi-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Rất vui được gặp lại bạn! Dạo này bạn có khỏe không?",
     "pron": "럿↗ 부이 드억↓ 갑↓ 라이↓ 반↓! 저우↓ 나이↘ 반↓ 꼬↗ 쾌∨ 콩?",
     "ko": "다시 만나서 정말 반가워요! 요즘 건강은 괜찮으세요?",
     "note": "'rất vui được gặp lại'는 공손하게 반가움을 표현.",
     "f": "vb-vi-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Xin chào, rất hân hạnh được gặp lại anh. Dạo này anh có khỏe không ạ?",
     "pron": "씬 짜오↘, 럿↗ 헌 핸↓ 드억↓ 갑↓ 라이↓ 안. 저우↓ 나이↘ 안 꼬↗ 쾌∨ 콩 아↓?",
     "ko": "안녕하세요, 다시 뵙게 되어 영광입니다. 요즘 잘 지내고 계십니까?",
     "note": "'hân hạnh'·'ạ'로 격식을 갖춘 인사.",
     "f": "vb-vi-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-02",
   "lang": "vi",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Cho tôi một ly latte đá cỡ lớn.",
     "pron": "쪼 또이 못↓ 리 라떼 다↗ 꺼∿ 런↗.",
     "ko": "아이스 라떼 큰 걸로 하나 줘.",
     "note": "카운터에서 가볍게 던지는 캐주얼 주문.",
     "f": "vb-vi-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Cho tôi xin một ly latte đá cỡ lớn nhé.",
     "pron": "쪼 또이 씬 못↓ 리 라떼 다↗ 꺼∿ 런↗ 녜↗.",
     "ko": "아이스 라떼 큰 것 한 잔 부탁드려요.",
     "note": "'xin'·'nhé'를 붙이면 공손하고 부드러운 주문.",
     "f": "vb-vi-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Xin vui lòng cho tôi một ly latte đá cỡ lớn ạ.",
     "pron": "씬 부이 롱↘ 쪼 또이 못↓ 리 라떼 다↗ 꺼∿ 런↗ 아↓.",
     "ko": "죄송하지만 아이스 라떼 큰 것 한 잔 부탁드립니다.",
     "note": "'Xin vui lòng'은 격식 있는 정중한 요청.",
     "f": "vb-vi-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-03",
   "lang": "vi",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Này, giúp mình một tay nhé.",
     "pron": "나이↘, 줍↗ 민↘ 못↓ 따이 녜↗.",
     "ko": "야, 나 좀 도와줘.",
     "note": "'giúp mình một tay'는 '손 하나 빌려줘'라는 친근한 부탁.",
     "f": "vb-vi-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Bạn có thể giúp mình một việc được không?",
     "pron": "반↓ 꼬↗ 테∨ 줍↗ 민↘ 못↓ 비엑↓ 드억↓ 콩?",
     "ko": "혹시 나 하나만 도와줄 수 있어요?",
     "note": "'có thể ~ được không?'은 공손한 부탁 공식.",
     "f": "vb-vi-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Xin lỗi, anh có thể giúp tôi một việc nhỏ được không ạ?",
     "pron": "씬 로이∿, 안 꼬↗ 테∨ 줍↗ 또이 못↓ 비엑↓ 뇨∨ 드억↓ 콩 아↓?",
     "ko": "실례지만, 작은 일 하나만 도와주실 수 있을까요?",
     "note": "'việc nhỏ'·'ạ'로 격식을 갖춘 부탁.",
     "f": "vb-vi-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-04",
   "lang": "vi",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Xin lỗi nhé, mình đến muộn! Kẹt xe quá.",
     "pron": "씬 로이∿ 녜↗, 민↘ 덴↗ 무온↓! 껫↓ 세 꽈↗.",
     "ko": "미안, 나 늦었어! 차가 너무 막혔어.",
     "note": "'Xin lỗi nhé'로 가볍게 사과.",
     "f": "vb-vi-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Mình xin lỗi vì đến muộn. Đường bị kẹt xe nhiều quá.",
     "pron": "민↘ 씬 로이∿ 비↘ 덴↗ 무온↓. 드엉↘ 비↓ 껫↓ 세 니에우↘ 꽈↗.",
     "ko": "늦어서 죄송해요. 길이 너무 막혔어요.",
     "note": "'vì đến muộn'으로 이유를 밝히는 공손 사과.",
     "f": "vb-vi-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Tôi thành thật xin lỗi vì đã đến muộn. Trên đường có rất nhiều xe.",
     "pron": "또이 탄↘ 탓↓ 씬 로이∿ 비↘ 다∿ 덴↗ 무온↓. 쩐 드엉↘ 꼬↗ 럿↗ 니에우↘ 세.",
     "ko": "늦어서 진심으로 사과드립니다. 길에 차가 매우 많았습니다.",
     "note": "'thành thật xin lỗi'는 격식 있는 진심 사과.",
     "f": "vb-vi-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-05",
   "lang": "vi",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Cảm ơn nhiều nhé! May quá.",
     "pron": "깜∨ 언 니에우↘ 녜↗! 매 꽈↗.",
     "ko": "정말 고마워! 다행이다.",
     "note": "'May quá'는 '다행이다'라는 안도 표현.",
     "f": "vb-vi-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Cảm ơn bạn đã giúp đỡ. Mình thực sự rất biết ơn.",
     "pron": "깜∨ 언 반↓ 다∿ 줍↗ 더∿. 민↘ 툭↓ 스↓ 럿↗ 비엣↗ 언.",
     "ko": "도와줘서 감사해요. 정말 진심으로 고마워요.",
     "note": "'thực sự rất biết ơn'으로 고마움을 강조.",
     "f": "vb-vi-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Xin chân thành cảm ơn sự giúp đỡ của anh.",
     "pron": "씬 쩐 탄↘ 깜∨ 언 스↓ 줍↗ 더∿ 꾸어∨ 안.",
     "ko": "도와주신 데 대해 진심으로 감사드립니다.",
     "note": "'chân thành cảm ơn'은 공식 자리의 격식 감사.",
     "f": "vb-vi-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-06",
   "lang": "vi",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Lúc rảnh bạn hay làm gì?",
     "pron": "룩↗ 렌∨ 반↓ 하이 람↘ 지↘?",
     "ko": "시간 날 때 뭐 해?",
     "note": "'lúc rảnh'은 '시간 날 때'라는 뜻.",
     "f": "vb-vi-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Bạn thường thích làm gì vào thời gian rảnh?",
     "pron": "반↓ 트엉↘ 틱↗ 람↘ 지↘ 바오↘ 터↘ 잔 렌∨?",
     "ko": "평소에 여가 시간에 뭐 하는 걸 좋아하세요?",
     "note": "'thường thích'로 취향을 묻는 공손 질문.",
     "f": "vb-vi-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Xin cho hỏi anh thường thích làm gì vào thời gian rảnh ạ?",
     "pron": "씬 쪼 호이∨ 안 트엉↘ 틱↗ 람↘ 지↘ 바오↘ 터↘ 잔 렌∨ 아↓?",
     "ko": "여쭤봅니다만, 여가 시간에 보통 무엇을 즐기시나요?",
     "note": "'Xin cho hỏi'는 격식 있는 질문 도입.",
     "f": "vb-vi-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-07",
   "lang": "vi",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Gửi mình cái slide trước cuộc họp nhé.",
     "pron": "귀∨ 민↘ 까이↗ 슬라이드 쯔억↗ 꾸옥↓ 헙↓ 녜↗.",
     "ko": "회의 전에 슬라이드 좀 보내 줘.",
     "note": "가까운 동료에게 편하게 부탁.",
     "f": "vb-vi-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Bạn gửi giúp mình slide trước cuộc họp được không?",
     "pron": "반↓ 귀∨ 줍↗ 민↘ 슬라이드 쯔억↗ 꾸옥↓ 헙↓ 드억↓ 콩?",
     "ko": "회의 전에 슬라이드 좀 보내 주실 수 있을까요?",
     "note": "'giúp mình'을 넣은 공손한 업무 부탁.",
     "f": "vb-vi-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Xin vui lòng gửi tài liệu thuyết trình cho tôi trước cuộc họp.",
     "pron": "씬 부이 롱↘ 귀∨ 따이↘ 리에우↓ 뚜옛↗ 찐↘ 쪼 또이 쯔억↗ 꾸옥↓ 헙↓.",
     "ko": "회의 전에 발표 자료를 보내 주시기 바랍니다.",
     "note": "'Xin vui lòng'은 격식 있는 요청 표현.",
     "f": "vb-vi-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-08",
   "lang": "vi",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Alo, đặt cho mình một bàn hai người lúc bảy giờ nhé.",
     "pron": "알로, 닷↓ 쪼 민↘ 못↓ 반↘ 하이 응어이↘ 럭↗ 바이∨ 저↘ 녜↗.",
     "ko": "여보세요, 7시에 두 명 자리 하나 잡아 줘.",
     "note": "가까운 가게에 전화해 가볍게 예약.",
     "f": "vb-vi-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Xin chào, tôi muốn đặt một bàn cho hai người lúc bảy giờ tối nay.",
     "pron": "씬 짜오↘, 또이 무온↗ 닷↓ 못↓ 반↘ 쪼 하이 응어이↘ 럭↗ 바이∨ 저↘ 또이↗ 나이.",
     "ko": "안녕하세요, 오늘 밤 7시에 두 명 자리 예약하고 싶어요.",
     "note": "'tôi muốn đặt'은 자연스러운 공손 예약.",
     "f": "vb-vi-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Xin chào, tôi muốn đặt bàn cho hai người vào lúc bảy giờ tối nay ạ.",
     "pron": "씬 짜오↘, 또이 무온↗ 닷↓ 반↘ 쪼 하이 응어이↘ 바오↘ 럭↗ 바이∨ 저↘ 또이↗ 나이 아↓.",
     "ko": "안녕하세요, 오늘 저녁 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'vào lúc'·'ạ'로 격식을 갖춘 예약.",
     "f": "vb-vi-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-09",
   "lang": "vi",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Này, hôm nào đi ăn tối với mình nhé?",
     "pron": "나이↘, 홈 나오↘ 디 안 또이↗ 버이↗ 민↘ 녜↗?",
     "ko": "야, 언제 나랑 저녁 먹으러 갈래?",
     "note": "'hôm nào'는 '언젠가'라는 뜻의 가벼운 제안.",
     "f": "vb-vi-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Bạn có muốn đi ăn tối với mình hôm nào không?",
     "pron": "반↓ 꼬↗ 무온↗ 디 안 또이↗ 버이↗ 민↘ 홈 나오↘ 콩?",
     "ko": "언제 저랑 저녁 같이 하실래요?",
     "note": "'bạn có muốn ~ không?'은 공손한 제안.",
     "f": "vb-vi-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Mình rất mong được mời bạn đi ăn tối vào một ngày gần đây.",
     "pron": "민↘ 럿↗ 몽 드억↓ 머이↘ 반↓ 디 안 또이↗ 바오↘ 못↓ 응아이↘ 건↘ 더이.",
     "ko": "가까운 날에 저녁 식사에 모시고 싶습니다.",
     "note": "'rất mong được mời'는 격식 있는 청유.",
     "f": "vb-vi-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-vi-10",
   "lang": "vi",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Này, chuyện lúc nãy hơi quá đáng đấy. Sao thế?",
     "pron": "나이↘, 쭈엔↓ 룩↗ 내∿ 허이 꽈↗ 당↗ 더이↗. 사오 테↗?",
     "ko": "야, 아까 일 좀 심했어. 왜 그래?",
     "note": "'quá đáng'은 '심하다·도를 넘다'라는 뜻.",
     "f": "vb-vi-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Chuyện lúc nãy làm mình hơi khó chịu. Mình nói chuyện một chút được không?",
     "pron": "쭈엔↓ 룩↗ 내∿ 람↘ 민↘ 허이 코↗ 찌우↓. 민↘ 노이↗ 쭈엔↓ 못↓ 쭛↗ 드억↓ 콩?",
     "ko": "아까 일로 좀 불편했어요. 잠깐 얘기 좀 할 수 있을까요?",
     "note": "'khó chịu'로 감정을 부드럽게 전달.",
     "f": "vb-vi-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Tôi muốn trao đổi về sự việc vừa rồi. Chúng ta có thể nói chuyện một chút được không?",
     "pron": "또이 무온↗ 짜오 도이∨ 베↘ 스↓ 비엑↓ 버↘ 러이↘. 쭝↗ 따 꼬↗ 테∨ 노이↗ 쭈엔↓ 못↓ 쭛↗ 드억↓ 콩?",
     "ko": "방금 일어난 일에 대해 말씀드리고 싶습니다. 잠깐 이야기 나눌 수 있을까요?",
     "note": "'trao đổi'는 격식 있는 논의 표현.",
     "f": "vb-vi-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-01",
   "lang": "th",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "ไม่ได้เจอกันนานเลย! สบายดีไหม",
     "pron": "마이 다이 쩌-깐 나인 러이! 싸바이 디 마이",
     "ko": "진짜 오랜만이야! 잘 지냈어?",
     "note": "친구끼리 반가울 때 쓰는 가벼운 인사.",
     "f": "vb-th-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "ดีใจที่ได้เจอกันอีกนะครับ/ค่ะ สบายดีไหมครับ/ค่ะ",
     "pron": "디 짜이 티 다이 쩌-깐 익 나 캅/카. 싸바이 디 마이 캅/카",
     "ko": "다시 만나서 반가워요. 잘 지내셨어요?",
     "note": "여성은 'ค่ะ', 남성은 'ครับ'로 문장을 끝내요.",
     "f": "vb-th-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "สวัสดีครับ/ค่ะ ยินดีที่ได้พบกันอีกครั้ง ไม่ทราบว่าสบายดีไหมครับ/ค่ะ",
     "pron": "싸왓디 캅/카. 인디 티 다이 폽 깐 익 크랑. 마이 쌉 와 싸바이 디 마이 캅/카",
     "ko": "안녕하십니까. 다시 뵙게 되어 반갑습니다. 잘 지내고 계십니까?",
     "note": "'ยินดีที่ได้พบ'·'ไม่ทราบว่า'로 격식을 갖춰요.",
     "f": "vb-th-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-02",
   "lang": "th",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "ขอลาเต้เย็นแก้วใหญ่แก้วนึง",
     "pron": "커 라떼 옌 깨우 야이 깨우 능",
     "ko": "아이스 라떼 큰 거 한 잔 줘.",
     "note": "친근하게 'ขอ...แก้วนึง'로 주문.",
     "f": "vb-th-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "ขอสั่งลาเต้เย็นแก้วใหญ่หนึ่งแก้วครับ/ค่ะ",
     "pron": "커 상 라떼 옌 깨우 야이 능 깨우 캅/카",
     "ko": "아이스 라떼 큰 것 한 잔 주문할게요.",
     "note": "'ขอสั่ง'·'หนึ่งแก้ว'로 공손하게 주문.",
     "f": "vb-th-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "สวัสดีครับ/ค่ะ ขอสั่งลาเต้เย็นแก้วใหญ่หนึ่งแก้วครับ/ค่ะ",
     "pron": "싸왓디 캅/카. 커 상 라떼 옌 깨우 야이 능 깨우 캅/카",
     "ko": "안녕하세요, 아이스 라떼 큰 것 한 잔 부탁드립니다.",
     "note": "'สวัสดี'로 시작하면 격식 있는 주문이 돼요.",
     "f": "vb-th-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-03",
   "lang": "th",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "ช่วยหน่อยได้ไหม",
     "pron": "츄어이 너이 다이 마이",
     "ko": "좀 도와줄래?",
     "note": "짧고 가벼운 부탁.",
     "f": "vb-th-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "ช่วยฉันหน่อยได้ไหมครับ/ค่ะ",
     "pron": "츄어이 찬 너이 다이 마이 캅/카",
     "ko": "저 좀 도와주실 수 있나요?",
     "note": "'ฉัน'을 넣어 공손하게 부탁.",
     "f": "vb-th-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "ขอโทษนะครับ/ค่ะ รบกวนช่วยฉันเรื่องเล็กน้อยหน่อยได้ไหมครับ/ค่ะ",
     "pron": "커톳 나 캅/카. 롭꽌 츄어이 찬 르엉 렉 너이 너이 다이 마이 캅/카",
     "ko": "실례지만 작은 일 하나만 도와주실 수 있을까요?",
     "note": "'รบกวน'은 정중하게 부탁할 때 쓰는 표현.",
     "f": "vb-th-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-04",
   "lang": "th",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "ขอโทษที่มาสาย! รถติดมาก",
     "pron": "커톳 티 마 싸이! 롯 띳 막",
     "ko": "늦어서 미안! 차가 엄청 막혔어.",
     "note": "친구에게 짧게 사과할 때.",
     "f": "vb-th-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "ขอโทษนะครับ/ค่ะที่มาสาย รถติดมากเลยครับ/ค่ะ",
     "pron": "커톳 나 캅/카 티 마 싸이. 롯 띳 막 러이 캅/카",
     "ko": "늦어서 죄송해요. 차가 너무 막혔어요.",
     "note": "'นะ'를 붙이면 부드러운 공손 사과.",
     "f": "vb-th-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "ขออภัยเป็นอย่างสูงที่มาสาย เนื่องจากรถติดมากครับ/ค่ะ",
     "pron": "커어파이 뺀 양 쑹 티 마 싸이. 능 짜악 롯 띳 막 캅/카",
     "ko": "늦어서 대단히 죄송합니다. 차가 몹시 막혔습니다.",
     "note": "'ขออภัยเป็นอย่างสูง'은 격식 있는 사과.",
     "f": "vb-th-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-05",
   "lang": "th",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "ขอบคุณมาก! ช่วยได้เยอะเลย",
     "pron": "컵쿤 막! 츄어이 다이 여 러이",
     "ko": "정말 고마워! 큰 도움이 됐어.",
     "note": "친구끼리 가볍게 감사.",
     "f": "vb-th-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "ขอบคุณมากนะครับ/ค่ะที่ช่วยเหลือ",
     "pron": "컵쿤 막 나 캅/카 티 츄어이 르아",
     "ko": "도와주셔서 정말 감사해요.",
     "note": "'นะ'·'ที่ช่วยเหลือ'로 공손하게.",
     "f": "vb-th-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "ขอขอบพระคุณอย่างสูงสำหรับความช่วยเหลือครับ/ค่ะ",
     "pron": "커 컵 프라쿤 양 쑹 쌈랍 크왐 츄어이 르아 캅/카",
     "ko": "도와주신 데 대해 깊이 감사드립니다.",
     "note": "'ขอขอบพระคุณอย่างสูง'은 공식 자리의 격식 감사.",
     "f": "vb-th-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-06",
   "lang": "th",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "เวลาว่างชอบทำอะไร",
     "pron": "웨라 왕 촙 탐 아라이",
     "ko": "시간 날 때 뭐 하는 거 좋아해?",
     "note": "또래에게 가볍게 던지는 질문.",
     "f": "vb-th-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "เวลาว่างคุณชอบทำอะไรครับ/ค่ะ",
     "pron": "웨라 왕 쿤 촙 탐 아라이 캅/카",
     "ko": "여가 시간에 뭐 하는 걸 좋아하세요?",
     "note": "'คุณ'을 넣으면 공손한 질문이 돼요.",
     "f": "vb-th-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "ไม่ทราบว่าเวลาว่างท่านชอบทำกิจกรรมอะไรมากที่สุดครับ/ค่ะ",
     "pron": "마이 쌉 와 웨라 왕 탄 촙 탐 깟짜깜 아라이 막 티 쑤드 캅/카",
     "ko": "여가 시간에 어떤 활동을 가장 즐기시는지 여쭤봐도 될까요?",
     "note": "'ไม่ทราบว่า'·'ท่าน'은 격식 질문.",
     "f": "vb-th-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-07",
   "lang": "th",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "ส่งสไลด์ให้ก่อนประชุมหน่อย",
     "pron": "송 사라이 하이 꼰 쁘라춤 너이",
     "ko": "회의 전에 슬라이드 좀 보내 줘.",
     "note": "가까운 동료에게 편하게 부탁.",
     "f": "vb-th-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "ช่วยส่งสไลด์ให้ก่อนประชุมได้ไหมครับ/ค่ะ",
     "pron": "츄어이 송 사라이 하이 꼰 쁘라춤 다이 마이 캅/카",
     "ko": "회의 전에 슬라이드 보내 주실 수 있을까요?",
     "note": "'ช่วย...ได้ไหม'는 무난한 공손 부탁.",
     "f": "vb-th-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "รบกวนช่วยส่งไฟล์นำเสนอให้ก่อนการประชุมด้วยครับ/ค่ะ",
     "pron": "롭꽌 츄어이 송 파일 남서 하이 꼰 깐 쁘라춤 두어이 캅/카",
     "ko": "회의 전에 발표 파일을 보내 주시면 감사하겠습니다.",
     "note": "'รบกวน'·'ด้วย'로 격식을 갖춘 업무 부탁.",
     "f": "vb-th-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-08",
   "lang": "th",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "โทรจองโต๊ะสองคนตอนเจ็ดโมงให้หน่อย",
     "pron": "토 쩡 또 싸엉 콘 떠언 찟 몽 하이 너이",
     "ko": "7시에 두 명 자리 좀 예약해 줘.",
     "note": "가까운 가게에 가볍게 거는 예약 전화.",
     "f": "vb-th-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "สวัสดีครับ/ค่ะ อยากจองโต๊ะสำหรับสองคนตอนหนึ่งทุ่มครับ/ค่ะ",
     "pron": "싸왓디 캅/카. 야ก 쩡 또 쌈랍 싸엉 콘 떠언 능 툼 캅/카",
     "ko": "안녕하세요, 7시에 두 명 자리 예약하고 싶어요.",
     "note": "'หนึ่งทุ่ม'은 '저녁 7시'라는 뜻.",
     "f": "vb-th-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "สวัสดีครับ/ค่ะ ต้องการจองโต๊ะสำหรับสองคนในเวลาเจ็ดโมงเย็นครับ/ค่ะ",
     "pron": "싸왓디 캅/카. 똥깐 쩡 또 쌈랍 싸엉 콘 나이 웨라 찟 몽 옌 캅/카",
     "ko": "안녕하세요, 저녁 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'ต้องการ'·'ในเวลา'로 격식 있게 예약.",
     "f": "vb-th-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-09",
   "lang": "th",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "วันหลังไปกินข้าวด้วยกันไหม",
     "pron": "완랑 빠이 낀 카오 두어이 깐 마이",
     "ko": "담에 밥 같이 먹으러 갈래?",
     "note": "'วันหลัง'은 '다음에'라는 뜻의 가벼운 제안.",
     "f": "vb-th-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "อยากชวนไปกินข้าวด้วยกันสักวันได้ไหมครับ/ค่ะ",
     "pron": "야ก 츄언 빠이 낀 카오 두어이 깐 싹 완 다이 마이 캅/카",
     "ko": "언제 같이 밥 먹으러 가자고 해도 될까요?",
     "note": "'อยากชวน'으로 부드럽게 데이트를 제안.",
     "f": "vb-th-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "ไม่ทราบว่าจะมีโอกาสได้เชิญไปรับประทานอาหารเย็นด้วยกันไหมครับ/ค่ะ",
     "pron": "마이 쌉 와 짜 미 오깐 다이 츠언 빠이 랍 쁘라탄 아한 옌 두어이 깐 마이 캅/카",
     "ko": "저녁 식사에 함께 초대할 수 있을지 여쭤봐도 될까요?",
     "note": "'มีโอกาสได้เชิญ'은 격식 있는 청유.",
     "f": "vb-th-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-th-10",
   "lang": "th",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "เรื่องเมื่อกี้ไม่ค่อยโอเคนะ เกิดอะไรขึ้น",
     "pron": "르엉 므어끼 마이 코이 오케 나. 끄드 아라이 큰",
     "ko": "아까 일 좀 별로였어. 무슨 일이야?",
     "note": "'ไม่ค่อยโอเค'로 서운함을 가볍게 표현.",
     "f": "vb-th-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "เรื่องเมื่อกี้ทำให้รู้สึกไม่ค่อยสบายใจเลย เราคุยกันหน่อยได้ไหม",
     "pron": "르엉 므어끼 탐하이 루쓱 마이 코이 싸바이 짜이 러이. 라오 쿠이 깐 너이 다이 마이",
     "ko": "아까 일로 좀 불편했어요. 얘기 좀 나눌 수 있을까요?",
     "note": "'ไม่สบายใจ'로 감정을 부드럽게 전달.",
     "f": "vb-th-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "อยากหารือเกี่ยวกับเหตุการณ์เมื่อสักครู่ ไม่ทราบว่าเราจะพูดคุยกันได้ไหมครับ/ค่ะ",
     "pron": "야크 하르 끼얍 깝 헷깐 므어 싹 크루. 마이 쌉 와 라오 짜 풋쿠이 깐 다이 마이 캅/카",
     "ko": "방금 일어난 일에 대해 논의하고 싶습니다. 잠깐 이야기 나눌 수 있을까요?",
     "note": "'หารือ'는 격식 있는 논의 표현.",
     "f": "vb-th-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-01",
   "lang": "fr",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Salut ! Ça fait un bail ! Ça va ?",
     "pron": "살뤼! 싸 페 탱 바이! 싸 바?",
     "ko": "안녕! 진짜 오랜만이야! 잘 지내?",
     "note": "'Ça fait un bail'은 '오랜만'이라는 뜻의 친구끼리 인사.",
     "f": "vb-fr-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Quel plaisir de te revoir ! Comment tu vas ?",
     "pron": "껠 플레지르 드 떼 르부아르! 꼬망 뛰 바?",
     "ko": "다시 만나서 정말 반가워요! 어떻게 지내세요?",
     "note": "'Quel plaisir de te revoir'로 반가움을 표현.",
     "f": "vb-fr-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Bonjour. C'est un plaisir de vous revoir. Comment allez-vous ?",
     "pron": "봉주르. 쎄 탱 플레지르 드 부 르부아르. 꼬망 알레 부?",
     "ko": "안녕하십니까. 다시 뵙게 되어 영광입니다. 어떻게 지내십니까?",
     "note": "'vous'와 'Comment allez-vous'로 격식을 갖춰요.",
     "f": "vb-fr-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-02",
   "lang": "fr",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Je vais prendre un grand latte glacé.",
     "pron": "쥬 베 프랑드르 앵 그랑 라떼 글라세.",
     "ko": "아이스 라떼 큰 걸로 할게.",
     "note": "카페에서 가볍게 주문할 때.",
     "f": "vb-fr-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Pourrais-je avoir un grand latte glacé, s'il vous plaît ?",
     "pron": "뿌레쥬 아부아르 앵 그랑 라떼 글라세, 실 부 플레?",
     "ko": "아이스 라떼 큰 것 한 잔 주실 수 있을까요?",
     "note": "'Pourrais-je avoir ~'가 공손한 주문.",
     "f": "vb-fr-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Je souhaiterais commander un grand latte glacé, s'il vous plaît.",
     "pron": "쥬 수에트레 꼬망데 앵 그랑 라떼 글라세, 실 부 플레.",
     "ko": "아이스 라떼 큰 것 한 잔 주문하고 싶습니다.",
     "note": "'Je souhaiterais commander'는 격식 있는 주문.",
     "f": "vb-fr-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-03",
   "lang": "fr",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Hé, tu peux me rendre un service ?",
     "pron": "에, 뛰 뻬 므 랑드르 앵 세르비스?",
     "ko": "야, 나 좀 도와줄래?",
     "note": "친구에게 가볍게 부탁할 때.",
     "f": "vb-fr-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Est-ce que tu pourrais me rendre un service, s'il te plaît ?",
     "pron": "에스크 뛰 뿌레 므 랑드르 앵 세르비스, 실 뜨 플레?",
     "ko": "혹시 부탁 하나 들어줄 수 있어요?",
     "note": "'Est-ce que tu pourrais ~'로 부드럽게 부탁.",
     "f": "vb-fr-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Pourriez-vous me rendre un petit service, s'il vous plaît ?",
     "pron": "뿌리에 부 므 랑드르 앵 쁘띠 세르비스, 실 부 플레?",
     "ko": "작은 부탁 하나 도와주실 수 있을까요?",
     "note": "'Pourriez-vous ~'는 격식 있는 부탁.",
     "f": "vb-fr-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-04",
   "lang": "fr",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Désolé pour le retard ! Il y avait un bouchon monstre.",
     "pron": "데졸레 뿌르 르 르따르! 일 야베 앵 부숑 몽스트르.",
     "ko": "늦어서 미안! 길이 엄청 막혔어.",
     "note": "'Désolé pour le retard'로 짧게 사과.",
     "f": "vb-fr-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Je suis vraiment désolé d'être en retard. Il y avait beaucoup de circulation.",
     "pron": "쥬 쉬 브레망 데졸레 데트르 앙 르따르. 일 야베 보쿠 드 시르퀼라시옹.",
     "ko": "늦어서 정말 죄송해요. 차가 많이 막혔어요.",
     "note": "'Je suis vraiment désolé'로 진심을 담아요.",
     "f": "vb-fr-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Veuillez m'excuser pour mon retard. J'ai été retenu dans les embouteillages.",
     "pron": "뵈예 믁시퀴제 뿌르 몽 르따르. 제 에테 르트뉴 당 레 장부테야쥬.",
     "ko": "늦은 점 용서해 주시기 바랍니다. 교통 체증에 발이 묶였습니다.",
     "note": "'Veuillez m'excuser'는 공식 자리의 격식 사과.",
     "f": "vb-fr-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-05",
   "lang": "fr",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Merci mille fois ! Tu m'as sauvé la vie.",
     "pron": "메르시 밀 푸아! 뛰 마 소베 라 비.",
     "ko": "정말 고마워! 네가 날 살렸어.",
     "note": "'Merci mille fois'는 '천 번 감사'라는 친근한 표현.",
     "f": "vb-fr-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Merci beaucoup pour ton aide. Je t'en suis très reconnaissant.",
     "pron": "메르시 보쿠 뿌르 통 네드. 쥬 탕 쉬이 트레 르꼬네쌍.",
     "ko": "도와줘서 정말 감사해요. 정말 고마워요.",
     "note": "'Je t'en suis très reconnaissant'로 감사를 강조.",
     "f": "vb-fr-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Je vous remercie sincèrement pour votre aide.",
     "pron": "쥬 부 르메르시 쌩세르망 뿌르 보트르 네드.",
     "ko": "도와주신 데 대해 진심으로 감사드립니다.",
     "note": "'Je vous remercie sincèrement'는 격식 감사.",
     "f": "vb-fr-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-06",
   "lang": "fr",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Et sinon, tu fais quoi de ton temps libre ?",
     "pron": "에 시농, 뛰 페 쿠아 드 통 탕 리브르?",
     "ko": "그나저나 시간 날 때 뭐 해?",
     "note": "'Et sinon'은 화제를 자연스럽게 돌리는 말.",
     "f": "vb-fr-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Qu'est-ce que tu aimes faire pendant ton temps libre ?",
     "pron": "께스크 뛰 엠 페르 펑당 통 탕 리브르?",
     "ko": "여가 시간에 뭐 하는 걸 좋아하세요?",
     "note": "'Qu'est-ce que tu aimes faire'는 자연스러운 질문.",
     "f": "vb-fr-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Puis-je vous demander ce que vous aimez faire pendant votre temps libre ?",
     "pron": "쒸쥬 부 드망데 스크 부 제메 페르 펑당 보트르 탕 리브르?",
     "ko": "여가 시간에 무엇을 즐기시는지 여쭤봐도 될까요?",
     "note": "'Puis-je vous demander'는 격식 질문.",
     "f": "vb-fr-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-07",
   "lang": "fr",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Tu peux m'envoyer les slides avant la réunion ?",
     "pron": "뛰 뻬 망부아예 레 슬라이드 아방 라 레위니옹?",
     "ko": "회의 전에 슬라이드 좀 보내 줄래?",
     "note": "가까운 동료에게 편하게 부탁.",
     "f": "vb-fr-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Est-ce que tu pourrais m'envoyer les diapositives avant la réunion ?",
     "pron": "에스크 뛰 뿌레 망부아예 레 디아포지티브 아방 라 레위니옹?",
     "ko": "회의 전에 슬라이드 보내 주실 수 있을까요?",
     "note": "'Est-ce que tu pourrais ~'가 무난한 공손 부탁.",
     "f": "vb-fr-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Auriez-vous la possibilité de m'envoyer la présentation avant la réunion ?",
     "pron": "오리에 부 라 포시빌리테 드 망부아예 라 프레장따시옹 아방 라 레위니옹?",
     "ko": "회의 전에 발표 자료를 보내 주실 수 있으실까요?",
     "note": "'Auriez-vous la possibilité de ~'는 격식 업무 부탁.",
     "f": "vb-fr-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-08",
   "lang": "fr",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Bonjour, je peux réserver une table pour deux à sept heures ?",
     "pron": "봉주르, 쥬 뻬 레제르베 윈 타블 뿌르 되즈 아 세트 외르?",
     "ko": "안녕하세요, 7시에 두 명 자리 예약할 수 있어요?",
     "note": "가까운 식당에 전화해 가볍게 예약.",
     "f": "vb-fr-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Bonjour, je voudrais réserver une table pour deux à dix-neuf heures.",
     "pron": "봉주르, 쥬 부드레 레제르베 윈 타블 뿌르 되즈 아 디즈뇌프 외르.",
     "ko": "안녕하세요, 저녁 7시에 두 명 자리 예약하고 싶어요.",
     "note": "'Je voudrais réserver'가 가장 안전한 예약 표현.",
     "f": "vb-fr-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Bonjour, je souhaiterais réserver une table pour deux à dix-neuf heures, s'il vous plaît.",
     "pron": "봉주르, 쥬 수에트레 레제르베 윈 타블 뿌르 되즈 아 디즈뇌프 외르, 실 부 플레.",
     "ko": "안녕하세요, 저녁 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'Je souhaiterais réserver'는 격식 있는 예약.",
     "f": "vb-fr-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-09",
   "lang": "fr",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Ça te dit, on va dîner ensemble un de ces jours ?",
     "pron": "싸 뜨 디, 옹 바 디네 앙상블 앵 드 세 주르?",
     "ko": "있잖아, 우리 담에 같이 저녁 먹을래?",
     "note": "'Ça te dit ?'는 '어때?'라는 가벼운 제안.",
     "f": "vb-fr-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Est-ce que ça te dirait de dîner avec moi un soir ?",
     "pron": "에스크 싸 뜨 디레 드 디네 아벡 무아 앵 수아르?",
     "ko": "언제 저랑 저녁 식사하실래요?",
     "note": "'Est-ce que ça te dirait ~'는 부드러운 데이트 제안.",
     "f": "vb-fr-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Je serais ravi de vous inviter à dîner, si vous le souhaitez.",
     "pron": "쥬 스레 라비 드 부 잉비테 아 디네, 시 부 르 수에테.",
     "ko": "원하신다면 저녁 식사에 초대해 드리고 싶습니다.",
     "note": "'Je serais ravi de ~'는 격식 있고 우아한 청유.",
     "f": "vb-fr-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-fr-10",
   "lang": "fr",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hé, c'était pas cool ce que tu as fait. Qu'est-ce qui s'est passé ?",
     "pron": "에, 세테 파 쿨 스크 뛰 아 페. 께스키 세 파세?",
     "ko": "야, 네가 한 게 좀 아니었어. 무슨 일이야?",
     "note": "'C'était pas cool'은 친구끼리 서운함을 표현하는 말.",
     "f": "vb-fr-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Ce qui s'est passé tout à l'heure m'a un peu blessé. On peut en parler ?",
     "pron": "스키 세 파세 투 타 뢰르 마 앵 쁘 블레세. 옹 뻬 탕 팔레?",
     "ko": "아까 일로 좀 상처받았어요. 얘기 좀 할 수 있을까요?",
     "note": "'m'a un peu blessé'로 감정을 전하는 공손 표현.",
     "f": "vb-fr-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "J'aimerais revenir sur ce qui est arrivé tout à l'heure. Pourrions-nous en parler ?",
     "pron": "제므레 르브니르 쉬르 스키 에 타리베 투 타 뢰르. 뿌리옹 누 탕 팔레?",
     "ko": "방금 일어난 일에 대해 말씀드리고 싶습니다. 이야기 나눌 수 있을까요?",
     "note": "'J'aimerais revenir sur ~'는 격식 있는 문제 제기.",
     "f": "vb-fr-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-01",
   "lang": "de",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey! Lange nicht gesehen! Wie geht's dir?",
     "pron": "헤이! 랑에 니히트 게제엔! 비 게츠 디어?",
     "ko": "안녕! 정말 오랜만이야! 어떻게 지내?",
     "note": "친구끼리 반가울 때 쓰는 가벼운 인사.",
     "f": "vb-de-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Schön, dich wiederzusehen! Wie geht es dir?",
     "pron": "쉔, 디히 비더추제엔! 비 게트 에스 디어?",
     "ko": "다시 만나서 반가워요! 어떻게 지내세요?",
     "note": "'Schön, dich wiederzusehen'으로 반가움을 표현.",
     "f": "vb-de-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Guten Tag. Es freut mich sehr, Sie wiederzusehen. Wie geht es Ihnen?",
     "pron": "구텐 타크. 에스 프로이트 미히 제어, 지 비더추제엔. 비 게트 에스 이넨?",
     "ko": "안녕하십니까. 다시 뵙게 되어 매우 기쁩니다. 어떻게 지내십니까?",
     "note": "'Sie'·'Ihnen'으로 격식을 갖춘 인사.",
     "f": "vb-de-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-02",
   "lang": "de",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Ich nehme einen großen Eiskaffee Latte.",
     "pron": "이히 네메 아이넨 그로센 아이스카페 라테.",
     "ko": "아이스 라테 큰 걸로 할게.",
     "note": "카운터에서 가볍게 주문할 때.",
     "f": "vb-de-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Ich hätte gern einen großen Eiskaffee Latte, bitte.",
     "pron": "이히 헤테 게른 아이넨 그로센 아이스카페 라테, 비테.",
     "ko": "아이스 라테 큰 것 한 잔 부탁드려요.",
     "note": "'Ich hätte gern ~, bitte'가 공손한 주문.",
     "f": "vb-de-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Ich möchte bitte einen großen Eiskaffee Latte bestellen.",
     "pron": "이히 뫵테 비테 아이넨 그로센 아이스카페 라테 베슈텔렌.",
     "ko": "아이스 라테 큰 것 한 잔 주문하고 싶습니다.",
     "note": "'Ich möchte ~ bestellen'은 격식 있는 주문.",
     "f": "vb-de-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-03",
   "lang": "de",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Kannst du mir mal einen Gefallen tun?",
     "pron": "칸스트 두 미어 말 아이넨 게팔렌 툰?",
     "ko": "야, 나 좀 도와줄래?",
     "note": "친구에게 가볍게 부탁할 때.",
     "f": "vb-de-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Könntest du mir bitte einen Gefallen tun?",
     "pron": "쾬테스트 두 미어 비테 아이넨 게팔렌 툰?",
     "ko": "혹시 부탁 하나 들어줄 수 있어요?",
     "note": "'Könntest du ~?'로 공손하게 부탁.",
     "f": "vb-de-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Wäre es möglich, Sie um einen kleinen Gefallen zu bitten?",
     "pron": "베레 에스 뫼글리히, 지 움 아이넨 클라이넨 게팔렌 추 비텐?",
     "ko": "작은 부탁 하나 드릴 수 있을까요?",
     "note": "'Wäre es möglich, Sie um ~ zu bitten?'은 격식 부탁.",
     "f": "vb-de-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-04",
   "lang": "de",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Sorry, ich bin zu spät! Der Verkehr war der Wahnsinn.",
     "pron": "쏘리, 이히 빈 추 슈페트! 데어 페어케어 바 데어 반진.",
     "ko": "미안, 나 늦었어! 길이 완전 막혔어.",
     "note": "친구에게 짧게 사과할 때.",
     "f": "vb-de-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Entschuldigung, dass ich zu spät komme. Der Verkehr war schlimm.",
     "pron": "엔츌디궁, 다스 이히 추 슈페트 코메. 데어 페어케어 바 슐림.",
     "ko": "늦어서 죄송해요. 길이 너무 막혔어요.",
     "note": "'Entschuldigung, dass ~'로 공손하게 사과.",
     "f": "vb-de-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Ich bitte vielmals um Verzeihung für die Verspätung. Der Verkehr war leider sehr stark.",
     "pron": "이히 비테 필말스 움 페어차이웅 퓌어 디 페어슈페텅. 데어 페어케어 바 라이더 제어 슈타르크.",
     "ko": "늦어서 대단히 죄송합니다. 교통이 매우 혼잡했습니다.",
     "note": "'Ich bitte vielmals um Verzeihung'은 격식 사과.",
     "f": "vb-de-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-05",
   "lang": "de",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Danke dir! Du hast mir echt geholfen.",
     "pron": "당케 디어! 두 하스트 미어 에히트 게홀펜.",
     "ko": "고마워! 네가 정말 도와줬어.",
     "note": "친구에게 가볍게 감사.",
     "f": "vb-de-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Vielen Dank für deine Hilfe. Ich weiß das wirklich zu schätzen.",
     "pron": "필렌 당크 퓌어 다이네 힐페. 이히 바이스 다스 비르클리히 추 셰첸.",
     "ko": "도와줘서 정말 감사해요. 정말 큰 도움이 됐어요.",
     "note": "'Ich weiß das zu schätzen'으로 고마움을 강조.",
     "f": "vb-de-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Hiermit möchte ich Ihnen herzlich für Ihre Unterstützung danken.",
     "pron": "히어미트 뫵테 이히 이넨 헤르츨리히 퓌어 이레 운터슈튀충 당켄.",
     "ko": "도와주신 데 대해 진심으로 감사드립니다.",
     "note": "'Hiermit möchte ich Ihnen danken'은 공식 서신의 격식 감사.",
     "f": "vb-de-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-06",
   "lang": "de",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Was machst du eigentlich in deiner Freizeit?",
     "pron": "바스 마흐스트 두 이겐틀리히 인 다이너 프라이차이트?",
     "ko": "평소에 시간 날 때 뭐 해?",
     "note": "'eigentlich'는 '평소에·사실'이라는 뜻의 구어체.",
     "f": "vb-de-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Was machst du gern in deiner Freizeit?",
     "pron": "바스 마흐스트 두 게른 인 다이너 프라이차이트?",
     "ko": "여가 시간에 뭐 하는 걸 좋아하세요?",
     "note": "'gern'을 넣으면 취향을 묻는 자연스러운 질문.",
     "f": "vb-de-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Darf ich fragen, was Sie in Ihrer Freizeit gern machen?",
     "pron": "다르프 이히 프라겐, 바스 지 인 이레 프라이차이트 게른 마헨?",
     "ko": "여가 시간에 무엇을 즐기시는지 여쭤봐도 될까요?",
     "note": "'Darf ich fragen'은 격식 질문 도입부.",
     "f": "vb-de-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-07",
   "lang": "de",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Schickst du mir die Folien vor dem Meeting?",
     "pron": "쉭스트 두 미어 디 폴리엔 포어 뎀 미팅?",
     "ko": "회의 전에 슬라이드 좀 보내 줄래?",
     "note": "가까운 동료에게 편하게 부탁.",
     "f": "vb-de-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Könntest du mir die Folien vor dem Meeting schicken?",
     "pron": "쾬테스트 두 미어 디 폴리엔 포어 뎀 미팅 쉬켄?",
     "ko": "회의 전에 슬라이드 보내 주실 수 있을까요?",
     "note": "'Könntest du ~?'가 무난한 공손 부탁.",
     "f": "vb-de-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Wären Sie so freundlich, mir die Präsentationsfolien vor dem Meeting zu senden?",
     "pron": "베렌 지 조 프로인틀리히, 미어 디 프레젠타치온스폴리엔 포어 뎀 미팅 추 젠덴?",
     "ko": "회의 전에 발표 자료를 보내 주시겠습니까?",
     "note": "'Wären Sie so freundlich ~'는 격식 업무 부탁.",
     "f": "vb-de-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-08",
   "lang": "de",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hi, ich will einen Tisch für zwei um sieben reservieren.",
     "pron": "하이, 이히 빌 아이넨 티쉬 퓌어 츠바이 움 지벤 레제르비렌.",
     "ko": "안녕하세요, 7시에 두 명 자리 예약하고 싶어요.",
     "note": "가까운 식당에 가볍게 거는 예약 전화.",
     "f": "vb-de-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Guten Tag, ich möchte einen Tisch für zwei um sieben Uhr reservieren.",
     "pron": "구텐 타크, 이히 뫵테 아이넨 티쉬 퓌어 츠바이 움 지벤 우어 레제르비렌.",
     "ko": "안녕하세요, 7시에 두 명 자리 예약하고 싶습니다.",
     "note": "'Ich möchte ~ reservieren'이 안전한 공손 예약.",
     "f": "vb-de-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Guten Abend, ich möchte gern einen Tisch für zwei Personen um sieben Uhr reservieren.",
     "pron": "구텐 아벤트, 이히 뫵테 게른 아이넨 티쉬 퓌어 츠바이 페어조넨 움 지벤 우어 레제르비렌.",
     "ko": "안녕하십니까, 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'für zwei Personen'·'ich möchte gern'으로 격식을 갖춰요.",
     "f": "vb-de-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-09",
   "lang": "de",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey, Lust, mal zusammen essen zu gehen?",
     "pron": "헤이, 루스트, 말 추잠멘 에센 추 게엔?",
     "ko": "야, 우리 한번 같이 밥 먹을래?",
     "note": "'Lust?'로 가볍게 제안하는 구어체.",
     "f": "vb-de-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Hättest du Lust, mal mit mir essen zu gehen?",
     "pron": "헤테스트 두 루스트, 말 미트 미어 에센 추 게엔?",
     "ko": "혹시 저랑 한번 저녁 먹으실래요?",
     "note": "'Hättest du Lust ~?'가 부드러운 데이트 제안.",
     "f": "vb-de-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Ich würde mich freuen, Sie einmal zum Abendessen einzuladen.",
     "pron": "이히 뷔르데 미히 프로이엔, 지 일말 춤 아벤트에센 아인추라덴.",
     "ko": "한번 저녁 식사에 초대드릴 수 있다면 기쁘겠습니다.",
     "note": "'Ich würde mich freuen, Sie ~ einzuladen'는 격식 청유.",
     "f": "vb-de-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-de-10",
   "lang": "de",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Hey, das war nicht okay. Was war da los?",
     "pron": "헤이, 다스 바 니히트 오케이. 바스 바 다 로스?",
     "ko": "야, 그건 좀 아니었어. 무슨 일이야?",
     "note": "친구에게 서운함을 솔직하게 표현.",
     "f": "vb-de-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Das eben hat mich etwas verletzt. Können wir darüber reden?",
     "pron": "다스 에벤 핫 미히 에트바스 페를레츠트. 쾨넨 비어 다뤼버 레덴?",
     "ko": "아까 일로 좀 상처받았어요. 얘기할 수 있을까요?",
     "note": "'Das hat mich verletzt'로 감정을 전하는 공손 표현.",
     "f": "vb-de-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Ich würde gern über die Sache von vorhin sprechen. Hätten Sie kurz Zeit?",
     "pron": "이히 뷔르데 게른 위버 디 자헤 폰 포어힌 슈프레헨. 헤텐 지 쿠르츠 차이트?",
     "ko": "아까 그 일에 대해 말씀드리고 싶습니다. 잠깐 시간 괜찮으신가요?",
     "note": "'Ich würde gern über ~ sprechen'은 격식 문제 제기.",
     "f": "vb-de-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-01",
   "lang": "id",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Hai! Lama gak ketemu! Gimana kabarnya?",
     "pron": "하이! 라마 갓 꺼떼무! 기마나 까바르냐?",
     "ko": "안녕! 진짜 오랜만이야! 어떻게 지내?",
     "note": "'gak'·'gimana'는 친구끼리 쓰는 구어체.",
     "f": "vb-id-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Senang sekali bisa bertemu lagi! Apa kabar?",
     "pron": "스낭 스깔리 비사 버르떼무 라기! 아빠 까바르?",
     "ko": "다시 만나서 정말 반가워요! 어떻게 지내세요?",
     "note": "'Senang sekali'로 반가움을 표현하는 공손 인사.",
     "f": "vb-id-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Selamat siang. Senang sekali dapat bertemu Anda lagi. Bagaimana kabar Anda?",
     "pron": "슬라맛 시앙. 스낭 스깔리 다빳 버르떼무 안다 라기. 바가이마나 까바르 안다?",
     "ko": "안녕하십니까. 다시 뵙게 되어 반갑습니다. 어떻게 지내십니까?",
     "note": "'Anda'를 쓰면 격식을 갖춘 인사가 돼요.",
     "f": "vb-id-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-02",
   "lang": "id",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Mau satu latte es ukuran besar.",
     "pron": "마우 사뚜 라떼 에스 우꾸란 브사르.",
     "ko": "아이스 라떼 큰 걸로 하나.",
     "note": "카운터에서 가볍게 주문할 때.",
     "f": "vb-id-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Saya mau pesan satu latte es ukuran besar, ya.",
     "pron": "사야 마우 페산 사뚜 라떼 에스 우꾸란 브사르, 야.",
     "ko": "아이스 라떼 큰 것 한 잔 주문할게요.",
     "note": "'Saya mau pesan ~'이 공손한 주문.",
     "f": "vb-id-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Saya ingin memesan satu latte es ukuran besar, terima kasih.",
     "pron": "사야 잉인 므메산 사뚜 라떼 에스 우꾸란 브사르, 트리마 까시.",
     "ko": "아이스 라떼 큰 것 한 잔 주문하고 싶습니다.",
     "note": "'Saya ingin memesan'은 격식 있는 주문.",
     "f": "vb-id-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-03",
   "lang": "id",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Eh, bantuin aku dong.",
     "pron": "에, 반투인 아꾸 동.",
     "ko": "야, 나 좀 도와줘.",
     "note": "'dong'을 붙이면 친근한 부탁투가 돼요.",
     "f": "vb-id-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Boleh minta tolong bantuanmu?",
     "pron": "볼레 민따 똘롱 반투안무?",
     "ko": "혹시 도움 좀 받을 수 있을까요?",
     "note": "'Boleh minta tolong ~?'은 공손한 부탁.",
     "f": "vb-id-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Maaf, apakah saya boleh meminta bantuan kecil dari Anda?",
     "pron": "마아프, 아빠까 사야 볼레 므민따 반투안 끄칠 다리 안다?",
     "ko": "실례지만, 작은 부탁 하나 도와주실 수 있을까요?",
     "note": "'Apakah saya boleh ~'는 격식 있는 부탁.",
     "f": "vb-id-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-04",
   "lang": "id",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Maaf telat! Macet banget.",
     "pron": "마아프 뜰랏! 마쳇 방엣.",
     "ko": "늦어서 미안! 길이 완전 막혔어.",
     "note": "친구에게 짧게 사과할 때.",
     "f": "vb-id-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Maaf saya terlambat. Jalannya macet sekali.",
     "pron": "마아프 사야 뜨르람바트. 잘란냐 마쳇 스깔리.",
     "ko": "늦어서 죄송해요. 길이 너무 막혔어요.",
     "note": "'Maaf saya terlambat'으로 공손하게 사과.",
     "f": "vb-id-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Mohon maaf yang sebesar-besarnya atas keterlambatan saya. Jalannya sangat macet.",
     "pron": "모혼 마아프 양 스브사르브사르냐 아탓 끄뜨를람바딴 사야. 잘란냐 상앗 마쳇.",
     "ko": "늦은 점 깊이 사과드립니다. 길이 매우 막혔습니다.",
     "note": "'Mohon maaf yang sebesar-besarnya'는 격식 사과.",
     "f": "vb-id-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-05",
   "lang": "id",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Makasih banyak! Kamu penyelamatku.",
     "pron": "마까시 반약! 까무 프냘라맛꾸.",
     "ko": "정말 고마워! 넌 내 구세주야.",
     "note": "'Makasih'는 'Terima kasih'의 친근한 줄임말.",
     "f": "vb-id-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Terima kasih banyak atas bantuannya, ya.",
     "pron": "트리마 까시 반약 아탓 반투안냐, 야.",
     "ko": "도와주셔서 정말 감사해요.",
     "note": "'atas bantuannya'와 'ya'로 부드럽게 공손하게 감사.",
     "f": "vb-id-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Saya mengucapkan terima kasih yang sebesar-besarnya atas bantuan Anda.",
     "pron": "사야 므응우챕깐 트리마 까시 양 스브사르브사르냐 아탓 반투안 안다.",
     "ko": "도와주신 데 대해 깊이 감사드립니다.",
     "note": "'Saya mengucapkan terima kasih'는 공식 자리의 격식 감사.",
     "f": "vb-id-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-06",
   "lang": "id",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Waktu luang kamu biasanya ngapain?",
     "pron": "왁투 루앙 까무 비아사냐 응아파인?",
     "ko": "시간 날 때 보통 뭐 해?",
     "note": "'ngapain'은 '뭐 해?'라는 구어체.",
     "f": "vb-id-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Apa yang biasanya kamu suka lakukan di waktu luang?",
     "pron": "아빠 양 비아사냐 까무 수까 라꾸깐 디 왁투 루앙?",
     "ko": "여가 시간에 보통 뭐 하는 걸 좋아하세요?",
     "note": "'Apa yang biasanya ~'는 자연스러운 질문.",
     "f": "vb-id-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Boleh saya tahu kegiatan apa yang Anda sukai di waktu luang?",
     "pron": "볼레 사야 따우 끄기아딴 아빠 양 안다 수까이 디 왁투 루앙?",
     "ko": "여가 시간에 어떤 활동을 즐기시는지 여쭤봐도 될까요?",
     "note": "'Boleh saya tahu'는 격식 질문 도입부.",
     "f": "vb-id-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-07",
   "lang": "id",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Kirim presentasinya sebelum rapat, ya.",
     "pron": "끼림 프레센따시냐 스블룸 라팟, 야.",
     "ko": "회의 전에 발표 자료 좀 보내 줘.",
     "note": "가까운 동료에게 편하게 부탁.",
     "f": "vb-id-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Bisa tolong kirim slide-nya sebelum rapat?",
     "pron": "비사 똘롱 끼림 슬라이드냐 스블룸 라팟?",
     "ko": "회의 전에 슬라이드 보내 주실 수 있을까요?",
     "note": "'Bisa tolong ~?'은 무난한 공손 부탁.",
     "f": "vb-id-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Apakah Anda bersedia mengirimkan file presentasi sebelum rapat?",
     "pron": "아빠까 안다 브르스디아 므응기림깐 파일 프레센따시 스블룸 라팟?",
     "ko": "회의 전에 발표 파일을 보내 주실 수 있으실까요?",
     "note": "'Apakah Anda bersedia ~'는 격식 업무 부탁.",
     "f": "vb-id-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-08",
   "lang": "id",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Halo, pesan meja untuk dua orang jam tujuh, ya.",
     "pron": "할로, 페산 메자 운뚝 두아 오랑 잠 뚜주, 야.",
     "ko": "여보세요, 7시에 두 명 자리 예약해 줘.",
     "note": "가까운 가게에 가볍게 거는 예약 전화.",
     "f": "vb-id-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Halo, saya mau pesan meja untuk dua orang jam tujuh malam.",
     "pron": "할로, 사야 마우 페산 메자 운뚝 두아 오랑 잠 뚜주 말람.",
     "ko": "안녕하세요, 저녁 7시에 두 명 자리 예약하고 싶어요.",
     "note": "'Saya mau pesan'이 자연스러운 공손 예약.",
     "f": "vb-id-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Selamat malam, saya ingin memesan meja untuk dua orang pada pukul tujuh malam.",
     "pron": "슬라맛 말람, 사야 잉인 므메산 메자 운뚝 두아 오랑 뻐다 뿌꿀 뚜주 말람.",
     "ko": "안녕하십니까, 저녁 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'pada pukul'·'ingin memesan'으로 격식을 갖춰요.",
     "f": "vb-id-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-09",
   "lang": "id",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Eh, kapan-kapan kita makan malam bareng, yuk.",
     "pron": "에, 까판 까판 끼따 마깐 말람 바렝, 육.",
     "ko": "야, 언제 우리 같이 저녁 먹자.",
     "note": "'yuk'은 친근하게 같이 하자고 권하는 말.",
     "f": "vb-id-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Maukah kamu makan malam bersamaku kapan-kapan?",
     "pron": "마우깔 까무 마깐 말람 브르사마꾸 까판 까판?",
     "ko": "언제 저와 저녁 식사 함께 하실래요?",
     "note": "'Maukah kamu ~'는 부드러운 데이트 제안.",
     "f": "vb-id-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Saya ingin mengajak Anda makan malam bersama. Apakah Anda berkenan?",
     "pron": "사야 잉인 므응아작 안다 마깐 말람 브르사마. 아빠까 안다 브르끄난?",
     "ko": "저녁 식사에 함께 모시고 싶습니다. 괜찮으실까요?",
     "note": "'mengajak'·'berkenan'으로 격식을 갖춘 청유.",
     "f": "vb-id-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-id-10",
   "lang": "id",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Eh, tadi itu agak keterlaluan, lho. Ada apa?",
     "pron": "에, 따디 이뚜 아갓 끄뜨를라루안, 로. 아다 아빠?",
     "ko": "야, 아까 그건 좀 심했어. 무슨 일이야?",
     "note": "'keterlaluan'은 '도가 지나치다'라는 뜻.",
     "f": "vb-id-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Kejadian tadi agak membuat saya tidak nyaman. Bisa kita bicarakan?",
     "pron": "끄자디안 따디 아갓 므부앗 사야 띠닥 냐만. 비사 끼따 비짜라깐?",
     "ko": "아까 일이 좀 불편했어요. 얘기 좀 나눌 수 있을까요?",
     "note": "'tidak nyaman'으로 감정을 부드럽게 전달.",
     "f": "vb-id-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Saya ingin membicarakan kejadian tadi. Apakah kita bisa berbicara sebentar?",
     "pron": "사야 잉인 므민짜라깐 끄자디안 따디. 아빠까 끼따 비사 브르비짜라 스븐따르?",
     "ko": "아까 일어난 일에 대해 말씀드리고 싶습니다. 잠깐 이야기 나눌 수 있을까요?",
     "note": "'membicarakan'·'berbicara'는 격식 있는 논의 표현.",
     "f": "vb-id-10-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-01",
   "lang": "pt",
   "rank": 1,
   "cat": "greeting",
   "icon": "👋",
   "scene": "오랜만에 만난 친구에게 반갑게 인사할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Oi! Quanto tempo! Como você tá?",
     "pron": "오이! 꽌뚜 뗑푸! 꼬무 보세 따?",
     "ko": "안녕! 진짜 오랜만이야! 어떻게 지내?",
     "note": "'tá'는 'está'의 브라질 구어체 — 친구끼리.",
     "f": "vb-pt-01-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Que bom te ver de novo! Como você tem passado?",
     "pron": "끼 봉 띠 베르 지 노부! 꼬무 보세 뗑 빠사두?",
     "ko": "다시 만나서 정말 반가워요! 그동안 어떻게 지내셨어요?",
     "note": "'Que bom te ver'로 반가움을 표현.",
     "f": "vb-pt-01-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Boa tarde. É um prazer vê-lo novamente. Como vai?",
     "pron": "보아 따르지. 에 웅 쁘라제르 베루 노바멘치. 꼬무 바이?",
     "ko": "안녕하십니까. 다시 뵙게 되어 영광입니다. 어떻게 지내십니까?",
     "note": "'vê-lo'·'Como vai'로 격식을 갖춘 인사.",
     "f": "vb-pt-01-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-02",
   "lang": "pt",
   "rank": 2,
   "cat": "cafe",
   "icon": "☕",
   "scene": "카페에서 음료를 주문할 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Me vê um latte grande gelado.",
     "pron": "미 베 웅 라떼 그란지 젤라두.",
     "ko": "아이스 라떼 큰 걸로 하나 줘.",
     "note": "브라질 카페에서 친근하게 쓰는 주문.",
     "f": "vb-pt-02-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Poderia me trazer um latte grande gelado, por favor?",
     "pron": "뽀데리아 미 뜨라제르 웅 라떼 그란지 젤라두, 뽀르 파보르?",
     "ko": "아이스 라떼 큰 것 한 잔 주실 수 있을까요?",
     "note": "'Poderia me trazer ~'가 공손한 주문.",
     "f": "vb-pt-02-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Eu gostaria de pedir um latte grande gelado, por favor.",
     "pron": "에우 고스따리아 지 뻬지르 웅 라떼 그란지 젤라두, 뽀르 파보르.",
     "ko": "아이스 라떼 큰 것 한 잔 주문하고 싶습니다.",
     "note": "'Eu gostaria de pedir'는 격식 있는 주문.",
     "f": "vb-pt-02-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-03",
   "lang": "pt",
   "rank": 3,
   "cat": "request",
   "icon": "🙏",
   "scene": "친구나 동료에게 부탁할 일이 있을 때",
   "tier": "sample",
   "levels": [
    {
     "lv": "casual",
     "target": "Ei, você me faz um favor?",
     "pron": "에이, 보세 미 파스 웅 파보르?",
     "ko": "야, 나 좀 도와줄래?",
     "note": "친구에게 가볍게 부탁할 때.",
     "f": "vb-pt-03-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Você poderia me fazer um favor, por favor?",
     "pron": "보세 뽀데리아 미 파제르 웅 파보르, 뽀르 파보르?",
     "ko": "혹시 부탁 하나 들어줄 수 있어요?",
     "note": "'Você poderia ~'로 공손하게 부탁.",
     "f": "vb-pt-03-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Eu poderia lhe pedir um pequeno favor?",
     "pron": "에우 뽀데리아 례 뻬지르 웅 뻬께누 파보르?",
     "ko": "작은 부탁 하나 드릴 수 있을까요?",
     "note": "'Eu poderia lhe pedir ~'는 격식 부탁.",
     "f": "vb-pt-03-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-04",
   "lang": "pt",
   "rank": 4,
   "cat": "apology",
   "icon": "💦",
   "scene": "약속에 늦어서 미안하다고 말할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Foi mal pelo atraso! O trânsito tava péssimo.",
     "pron": "포이 마우 뻴루 아뜨라주! 우 뜨란지투 따바 뻬시무.",
     "ko": "늦어서 미안! 길이 완전 막혔어.",
     "note": "'Foi mal'은 브라질 구어체로 '미안'.",
     "f": "vb-pt-04-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Desculpe pelo atraso. O trânsito estava terrível.",
     "pron": "지스꿀삐 뻴루 아뜨라주. 우 뜨란지투 이스따바 테히베우.",
     "ko": "늦어서 죄송해요. 교통이 너무 막혔어요.",
     "note": "'Desculpe pelo atraso'로 공손하게 사과.",
     "f": "vb-pt-04-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Peço sinceras desculpas pelo atraso. Houve um trânsito intenso.",
     "pron": "뻬수 싱세라스 지스꿀파스 뻴루 아뜨라주. 오우비 웅 뜨란지투 인텐수.",
     "ko": "늦은 점 진심으로 사과드립니다. 교통이 매우 혼잡했습니다.",
     "note": "'Peço sinceras desculpas'는 격식 사과.",
     "f": "vb-pt-04-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-05",
   "lang": "pt",
   "rank": 5,
   "cat": "thanks",
   "icon": "💝",
   "scene": "도와준 사람에게 고마움을 표현할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Valeu demais! Você é demais.",
     "pron": "발레우 지마이스! 보세 에 지마이스.",
     "ko": "정말 고마워! 넌 최고야.",
     "note": "'Valeu'는 브라질 구어체로 '고마워'.",
     "f": "vb-pt-05-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Muito obrigado pela ajuda. Agradeço muito.",
     "pron": "무이투 오브리가두 뻴라 아주다. 아그라데수 무이투.",
     "ko": "도와줘서 정말 감사해요. 정말 고마워요.",
     "note": "'Muito obrigado pela ajuda'가 공손한 감사.",
     "f": "vb-pt-05-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Agradeço sinceramente pela sua ajuda.",
     "pron": "아그라데수 싱세라멘치 뻴라 수아 아주다.",
     "ko": "도와주신 데 대해 진심으로 감사드립니다.",
     "note": "'Agradeço sinceramente'는 격식 감사.",
     "f": "vb-pt-05-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-06",
   "lang": "pt",
   "rank": 6,
   "cat": "smalltalk",
   "icon": "💬",
   "scene": "처음 만난 사람과 가볍게 안부를 나눌 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "E aí, o que você curte fazer nas horas vagas?",
     "pron": "에 아이, 우 끼 보세 꾸르치 파제르 나스 오라스 바가스?",
     "ko": "그래서, 시간 날 때 뭐 하는 거 좋아해?",
     "note": "'curte'는 브라질 구어체로 '좋아하다'.",
     "f": "vb-pt-06-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "O que você gosta de fazer no seu tempo livre?",
     "pron": "우 끼 보세 고스따 지 파제르 누 세우 뗑푸 리브리?",
     "ko": "여가 시간에 뭐 하는 걸 좋아하세요?",
     "note": "'O que você gosta de fazer'는 자연스러운 질문.",
     "f": "vb-pt-06-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Posso perguntar o que você gosta de fazer nas horas vagas?",
     "pron": "뽀수 뻐르군따르 우 끼 보세 고스따 지 파제르 나스 오라스 바가스?",
     "ko": "여가 시간에 무엇을 즐기시는지 여쭤봐도 될까요?",
     "note": "'Posso perguntar'는 격식 질문 도입부.",
     "f": "vb-pt-06-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-07",
   "lang": "pt",
   "rank": 7,
   "cat": "work",
   "icon": "💼",
   "scene": "회의 자료를 동료에게 부탁할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Me manda os slides antes da reunião, beleza?",
     "pron": "미 만다 우스 슬라이지스 안치스 다 헤우니앙, 벨레자?",
     "ko": "회의 전에 슬라이드 좀 보내 줘, 알았지?",
     "note": "'beleza?'는 브라질에서 '알았지?'라는 확인 표현.",
     "f": "vb-pt-07-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Você poderia me enviar os slides antes da reunião?",
     "pron": "보세 뽀데리아 미 엔비아르 우스 슬라이지스 안치스 다 헤우니앙?",
     "ko": "회의 전에 슬라이드 보내 주실 수 있을까요?",
     "note": "'Você poderia me enviar ~'가 무난한 공손 부탁.",
     "f": "vb-pt-07-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Eu poderia lhe pedir para enviar a apresentação antes da reunião?",
     "pron": "에우 뽀데리아 례 뻬지르 빠라 엔비아르 아 아프레젠따상 안치스 다 헤우니앙?",
     "ko": "회의 전에 발표 자료를 보내 주실 수 있으실까요?",
     "note": "'Eu poderia lhe pedir para ~'는 격식 업무 부탁.",
     "f": "vb-pt-07-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-08",
   "lang": "pt",
   "rank": 8,
   "cat": "phone",
   "icon": "📱",
   "scene": "전화로 식당을 예약할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Oi, quero reservar uma mesa pra dois às sete.",
     "pron": "오이, 께루 레제르바르 우마 메자 쁘라 도이스 아스 세치.",
     "ko": "안녕하세요, 7시에 두 명 자리 예약하고 싶어요.",
     "note": "가까운 식당에 가볍게 거는 예약 전화.",
     "f": "vb-pt-08-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Olá, gostaria de reservar uma mesa para dois às sete horas.",
     "pron": "올라, 고스따리아 지 레제르바르 우마 메자 빠라 도이스 아스 세치 오라스.",
     "ko": "안녕하세요, 7시에 두 명 자리 예약하고 싶어요.",
     "note": "'Gostaria de reservar'가 안전한 공손 예약.",
     "f": "vb-pt-08-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Boa noite. Eu gostaria de reservar uma mesa para dois às sete horas.",
     "pron": "보아 노이치. 에우 고스따리아 지 레제르바르 우마 메자 빠라 도이스 아스 세치 오라스.",
     "ko": "안녕하십니까. 7시에 두 명 자리를 예약하고 싶습니다.",
     "note": "'Boa noite'로 시작하는 격식 예약.",
     "f": "vb-pt-08-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-09",
   "lang": "pt",
   "rank": 9,
   "cat": "dating",
   "icon": "💕",
   "scene": "마음에 드는 사람에게 다음 만남을 제안할 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Ei, vamos jantar juntos qualquer dia desses?",
     "pron": "에이, 바무스 잔따르 중투스 꽐케르 지아 데시스?",
     "ko": "야, 담에 우리 같이 저녁 먹을래?",
     "note": "'qualquer dia desses'는 '언젠가'라는 뜻의 가벼운 제안.",
     "f": "vb-pt-09-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "Você gostaria de jantar comigo qualquer dia?",
     "pron": "보세 고스따리아 지 잔따르 꼬미구 꽐케르 지아?",
     "ko": "언제 저랑 저녁 같이 하실래요?",
     "note": "'Você gostaria de ~'가 부드러운 데이트 제안.",
     "f": "vb-pt-09-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Seria um prazer convidá-lo para jantar em breve.",
     "pron": "세리아 웅 쁘라제르 꼰비다루 빠라 잔따르 엥 브레비.",
     "ko": "조만간 저녁 식사에 초대할 수 있다면 영광이겠습니다.",
     "note": "'Seria um prazer convidá-lo'는 격식 청유.",
     "f": "vb-pt-09-for.mp3"
    }
   ]
  },
  {
   "id": "vb-pt-10",
   "lang": "pt",
   "rank": 10,
   "cat": "conflict",
   "icon": "⚡",
   "scene": "불편한 일을 정중하게 따질 때",
   "tier": "pro",
   "levels": [
    {
     "lv": "casual",
     "target": "Ei, aquilo não foi legal, não. O que houve?",
     "pron": "에이, 아퀼루 낭 포이 레가우, 낭. 우 끼 오우비?",
     "ko": "야, 아까 그건 좀 아니었어. 무슨 일이야?",
     "note": "'não foi legal'은 '좋지 않았다'라는 뜻의 구어체.",
     "f": "vb-pt-10-cas.mp3"
    },
    {
     "lv": "polite",
     "target": "O que aconteceu me deixou um pouco chateado. Podemos conversar?",
     "pron": "우 끼 아꼰떼세우 미 데이쇼우 웅 뽀쿠 샤띠아두. 뽀데무스 꼰베르사르?",
     "ko": "아까 일로 좀 기분이 상했어요. 얘기 좀 할 수 있을까요?",
     "note": "'me deixou chateado'로 감정을 부드럽게 전달.",
     "f": "vb-pt-10-pol.mp3"
    },
    {
     "lv": "formal",
     "target": "Gostaria de conversar sobre o que aconteceu há pouco. Seria possível?",
     "pron": "고스따리아 지 꼰베르사르 소브리 우 끼 아꼰떼세우 아 뽀쿠. 세리아 뽀시베우?",
     "ko": "방금 일어난 일에 대해 말씀드리고 싶어요. 가능할까요?",
     "note": "'Gostaria de conversar sobre ~'는 격식 문제 제기.",
     "f": "vb-pt-10-for.mp3"
    }
   ]
  }
 ]
};
