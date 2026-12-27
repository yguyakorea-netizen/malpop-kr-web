/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — ✈️ 해외여행 생존 키트 10개국 데이터 (v1.0 · 2026-12-27)
   · 10개 언어권(미국·영국 / 일본 / 중국·대만 / 스페인·멕시코 / 프랑스 / 독일 / 베트남 / 태국 / 인도네시아·발리 / 브라질·포르투갈)
   · 국가마다: hook_ko · summary_ko · 긴급번호(tel:) · 공식 앱 6개 · 현지 꿀팁 4가지 · 도착 1초 생존 문장 3개
   · 무료 = hook_ko · summary_ko · 긴급번호(영사콜센터 0404 포함) / Pro 보너스 = 앱 · 현지 꿀팁 · 생존 문장
   · window.MALPOP_TRAVEL_KIT — travel-kit-ui.js 가 읽어서 ✈️ 해외여행 생존 키트 화면을 그린다
   · 원본: tmp/kr_powerup/travel_kit_10countries.json → tmp/build_kr_4pack_js.py 로 생성
   ═════════════════════════════════════════════════════════════ */
window.MALPOP_TRAVEL_KIT = {
 "schema": "kr-malpop-travel-kit-10countries/v1",
 "version": "1.0.0",
 "updated": "2026-12-27",
 "target": {
  "site": "https://kr.malpop.com/",
  "repo": "repos/malpop-kr-web",
  "placement": "pro_bonus_tab"
 },
 "title_ko": "✈️ 해외여행 생존 키트",
 "subtitle_ko": "10개 언어권 대표 여행지 — 공식 앱 6개 · 긴급번호 · 현지 꿀팁 4 · 도착 1초 생존 3문장",
 "access": {
  "pro_bonus": true,
  "teaser_visible": true,
  "note_ko": "Pro 보너스 탭용 — 무료 사용자에게는 제목·훅·국가 요약을 보여주고, 앱 링크·꿀팁·문장은 Pro에서 열람(추후 통합 시)."
 },
 "ui_ko": {
  "tabId": "travelkit",
  "tabTitle": "✈️ 해외여행 생존 키트",
  "badge": "Pro 보너스",
  "bannerTitle": "✈️ 해외여행 생존 키트",
  "bannerSub": "10개국 필수 앱 · 긴급번호 · 현지 꿀팁 4 · 도착 1초 생존 문장 3",
  "kicker": "👑 PRO 보너스 · 떠나기 전 5분 준비",
  "title": "✈️ 해외여행 생존 키트",
  "sub": "나라를 고르면 그 나라에서 꼭 깔아야 할 공식 앱 6개, 진짜 통하는 긴급번호(영사콜센터 포함), 현지 매너·결제·교통 꿀팁 4가지, 도착 직후 바로 쓰는 생존 문장 3개를 한 화면에 보여줍니다.",
  "hook": "해외 가서 ‘이거 안 깔았으면 큰일 날 뻔’ — 나라별 필수 앱·긴급번호·꿀팁을 출국 전에 5분 만에 끝내세요.",
  "statsTemplate": "앱 {apps}개 · 꿀팁 {rules}가지 · 생존 문장 {phrases}개 · 긴급번호 {lines}개",
  "sectionEmergency": "🚨 긴급번호 · 영사콜센터",
  "sectionApps": "📱 필수 앱",
  "sectionCulture": "🧭 현지 꿀팁 4가지",
  "sectionPhrases": "💬 도착 1초 생존 3문장",
  "consularLabel": "한국 영사콜센터 (24시간)",
  "embassyLabel": "대한민국 대사관 긴급연락처",
  "officialLabel": "외교부 해외안전여행 국가별 정보",
  "tipsLabel": "꿀팁",
  "whyLabel": "왜 필수?",
  "playLabel": "Google Play",
  "appStoreLabel": "App Store",
  "webLabel": "공식 사이트",
  "pronLabel": "발음",
  "sourceLabel": "출처",
  "foot": "앱 링크는 각 앱의 공식 Google Play·App Store·공식 사이트로 연결됩니다. 앱·요금·번호·운영시간은 바뀔 수 있으니 출국 전 공식 페이지에서 확인하세요.",
  "klookTitle": "🎟️ 클룩(Klook)으로 투어·입장권·교통패스 예약",
  "klookSub": "공항철도·SIM/eSIM·테마파크 입장권·현지 투어를 한 번에 — 해외 카드 결제 OK",
  "klookBtn": "클룩에서 예약하기",
  "klookNote": "일부 여행 링크(클룩 등)는 제휴 링크로, 예약 시 추가 비용 없이 소정의 수수료를 제공받을 수 있습니다.",
  "proNote": "✈️ 해외여행 생존 키트(Pro 보너스): 10개국 필수 앱 6개·현지 꿀팁 4가지·긴급번호·생존 문장 3개가 Pro에 포함됩니다.",
  "proNoteShort": "10개국 필수 앱·긴급번호·꿀팁·생존 문장"
 },
 "categories": [
  {
   "id": "map",
   "emoji": "🗺️",
   "name_ko": "지도"
  },
  {
   "id": "transit",
   "emoji": "🚇",
   "name_ko": "대중교통"
  },
  {
   "id": "ride",
   "emoji": "🚕",
   "name_ko": "택시·호출"
  },
  {
   "id": "translate",
   "emoji": "🔤",
   "name_ko": "번역"
  },
  {
   "id": "food",
   "emoji": "🍽️",
   "name_ko": "맛집·예약"
  },
  {
   "id": "delivery",
   "emoji": "🛵",
   "name_ko": "배달"
  },
  {
   "id": "chat",
   "emoji": "💬",
   "name_ko": "메신저"
  },
  {
   "id": "payment",
   "emoji": "💳",
   "name_ko": "결제"
  },
  {
   "id": "trip",
   "emoji": "🎟️",
   "name_ko": "여행·숙소"
  }
 ],
 "common": {
  "consular": {
   "id": "consular",
   "emoji": "🇰🇷",
   "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
   "number": "+82-2-3210-0404",
   "number_digits": "82232100404",
   "tel": "tel:+82232100404",
   "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
   "official_url": "https://www.0404.go.kr/main/mainPage",
   "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
  }
 },
 "country_order": [
  "en",
  "ja",
  "zh",
  "es",
  "fr",
  "de",
  "vi",
  "th",
  "id",
  "pt"
 ],
 "countries": [
  {
   "id": "en",
   "lang": "en",
   "lang_ko": "영어",
   "flag": "🇺🇸",
   "flag_alt": "🇬🇧",
   "country_ko": "미국 · 영국",
   "region_ko": "미국 · 영국 (영어권)",
   "tts": "en-US",
   "hook_ko": "미국 계산서엔 팁 20%도 부족할 수 있어요 — ‘sales tax 별도’까지 한 번에 정리!",
   "summary_ko": "미국·영국 필수 앱 6개 · 911/999 · 팁·세금·런던 컨택리스·음주 연령",
   "emergency": {
    "lines": [
     {
      "label_ko": "긴급 통합 (경찰·소방·구급)",
      "number": "911",
      "number_digits": "911",
      "tel": "tel:911",
      "region_ko": "미국",
      "note_ko": "911 신고 시 한국어 통역 요청 가능",
      "emoji": "🚨"
     },
     {
      "label_ko": "긴급 통합 (경찰·소방·구급)",
      "number": "999",
      "number_digits": "999",
      "tel": "tel:999",
      "region_ko": "영국",
      "note_ko": "112도 같은 곳으로 연결 · 비긴급 신고는 101",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "미국",
     "label_ko": "주미국 대한민국 대사관 (워싱턴 D.C.)",
     "number": "+1-202-641-8761",
     "number_digits": "12026418761",
     "tel": "tel:+12026418761",
     "note_ko": "사건사고 등 긴급상황 시 24시간. 뉴욕·LA·샌프란시스코 등 총영사관 번호는 아래 외교부 페이지에서 확인."
    },
    "embassy_alt": {
     "emoji": "🏛️",
     "region_ko": "영국",
     "label_ko": "주영국 대한민국 대사관 (런던)",
     "number": "+44-78-7650-6895",
     "number_digits": "447876506895",
     "tel": "tel:+447876506895",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "tip_ko": "미국은 911 하나로 경찰·소방·구급이 다 연결되고, 영어가 어려우면 한국어 통역을 요청할 수 있어요. 영국은 999·112 모두 무료이며 비긴급 사안은 101로 신고합니다.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/69/detail",
    "official_label_ko": "외교부 해외안전여행 — 미국",
    "official_url_alt": "https://www.0404.go.kr/ntnSafetyInfo/159/detail",
    "official_label_alt_ko": "외교부 해외안전여행 — 영국"
   },
   "apps": [
    {
     "id": "en-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "미국·영국",
     "tagline_ko": "걷기·대중교통·운전 길찾기 기본 지도",
     "why_ko": "미국·영국 모두 Google Maps 길찾기가 정확해요. 버스·지하철 실시간 도착과 도보 경로까지 한 번에.",
     "tips_ko": [
      "길찾기에서 자동차 대신 대중교통·도보 탭을 꼭 켜세요. 미국 도시는 블록 단위 도보가 빠릅니다.",
      "음식점·영업시간은 지도 앱 정보가 바뀔 수 있으니 전화 확인이 안전합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "en-uber",
     "name": "Uber",
     "name_ko": "우버",
     "category": "ride",
     "emoji": "🚗",
     "region_ko": "미국·영국",
     "tagline_ko": "공항·시내 이동 필수 호출 앱",
     "why_ko": "미국에선 Lyft와 함께 양대 호출 앱, 영국에선 런던 밖까지 커버. 카드 등록만 해두면 현금·영어 걱정이 줄어요.",
     "tips_ko": [
      "공항 도착 전 터미널별 지정 승차 구역(Pickup Zone)을 앱에서 확인하세요.",
      "요금 급등(서지) 때는 잠깐 기다리거나 다른 차종을 비교하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.ubercab",
      "ios": "https://apps.apple.com/app/id368677368",
      "web": "https://www.uber.com/"
     }
    },
    {
     "id": "en-citymapper",
     "name": "Citymapper",
     "name_ko": "시티매퍼",
     "category": "transit",
     "emoji": "🚌",
     "region_ko": "영국(런던)·미국 주요 도시",
     "tagline_ko": "런던 지하철·버스 최적 경로 + 실시간",
     "why_ko": "런던에서는 튜브·버스·도보·자전거를 섞은 최적 경로를 알려줘요. 뉴욕·보스턴 등 미국 대도시도 지원.",
     "tips_ko": [
      "요금 비교가 나오니 ‘컨택리스 카드/Oyster’로 탈지 ‘1일권’을 살지 앱에서 판단하세요.",
      "런던 버스는 1시간 내 환승(Hopper) 무료라 같은 방향이면 버스 2대를 연달아 타도 됩니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.citymapper.app.release",
      "ios": "https://apps.apple.com/app/id469463298",
      "web": "https://citymapper.com/"
     }
    },
    {
     "id": "en-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "미국·영국",
     "tagline_ko": "메뉴·표지판 카메라 번역",
     "why_ko": "영어가 편해도 영국·미국 억양과 현지 메뉴·표지판은 번역 앱이 확실해요. 카메라 모드로 메뉴를 바로 읽으세요.",
     "tips_ko": [
      "‘오프라인 영어’를 미리 받아두면 지하철·비행기에서도 번역됩니다.",
      "대화 모드를 켜면 점원과 짧은 주고받기 통역이 됩니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    },
    {
     "id": "en-doordash",
     "name": "DoorDash",
     "name_ko": "도어대시",
     "category": "delivery",
     "emoji": "🛵",
     "region_ko": "미국",
     "tagline_ko": "미국 1위 음식·장보기 배달 (영국은 Deliveroo/Uber Eats)",
     "why_ko": "호텔·숙소에서 밤에 배달받을 때 필수. 영국에서는 Deliveroo·Uber Eats를 쓰세요.",
     "tips_ko": [
      "배달원은 지도 핀·건물 출입문 설명을 꼭 적어주세요(미국 아파트는 호수·벨 필요).",
      "결제 단계에서 배달 팁 기본값을 확인하고, 앱에 저장된 카드로 결제하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.dd.doordash",
      "ios": "https://apps.apple.com/app/id719972451",
      "web": "https://www.doordash.com/"
     }
    },
    {
     "id": "en-opentable",
     "name": "OpenTable",
     "name_ko": "오픈테이블",
     "category": "food",
     "emoji": "🍽️",
     "region_ko": "미국",
     "tagline_ko": "미국 인기 레스토랑 예약 필수 앱",
     "why_ko": "뉴욕·LA의 인기 맛집은 워크인 줄이 길어요. OpenTable로 시간대를 미리 잡으면 안 기다리고 들어갑니다.",
     "tips_ko": [
      "2인 이상은 예약 인원·좌석(바/테라스)을 정확히 지정하세요.",
      "당일 취소 수수료 정책을 예약 전에 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.opentable",
      "ios": "https://apps.apple.com/app/id296581815",
      "web": "https://www.opentable.com/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "en-1",
     "region_ko": "미국",
     "category": "팁",
     "emoji": "💵",
     "title_ko": "미국 식당 팁은 15~20% — 표시가와 세금·팁이 따로",
     "body_ko": "미국 식당 계산서에 팁은 포함되지 않아요. 테이블 서비스는 15~20%(보통 20%), 뷔페 10%가 기준입니다. 6인 이상 단체는 봉사료(gratuity)가 자동으로 붙을 수 있으니 영수증을 먼저 확인하세요. 바텐더는 잔당 $1 또는 15~20%입니다.",
     "source_url": "https://www.visittheusa.com/travel-trade/faq/",
     "source_label_ko": "Visit The USA — Dining and Tipping in the USA"
    },
    {
     "id": "en-2",
     "region_ko": "미국·영국",
     "category": "결제",
     "emoji": "🧾",
     "title_ko": "표시 가격에 세금이 빠져 있어요 — 미국 판매세·영국 서비스 요금",
     "body_ko": "미국은 주·시마다 판매세(sales tax)가 표시가에 별도로 붙어(주별 약 0~10%) 카드 승인 금액이 더 큽니다. 영국 식당은 계산서에 12.5% 안팎의 서비스 요금이 이미 붙는 경우가 많아 추가 팁이 필요 없고, 없으면 10~15%가 기준이에요. 펍에서 바에 서서 주문하면 팁은 기대하지 않습니다.",
     "source_url": "https://www.visitlondon.com/traveller-information/essential-information/money/tipping",
     "source_label_ko": "Visit London — Tipping guide 2026"
    },
    {
     "id": "en-3",
     "region_ko": "영국",
     "category": "교통",
     "emoji": "🚇",
     "title_ko": "런던은 컨택리스 카드로 탭 — 하루 상한(Daily Cap) 자동 적용",
     "body_ko": "런던 대중교통(Tube·버스·DLR·Elizabeth line 등)은 해외 컨택리스 카드나 Oyster 카드로 pay-as-you-go 이용이 됩니다. 하루 이용액이 상한(Zone 1~2 기준 £8.90, 2026년)에 닿으면 그 뒤론 공짜로 탈 수 있어요. 버스·트램은 £1.75, 1시간 내 환승(Hopper) 무료. 공항·역에서 Oyster 카드를 구매할 수 있지만 카드 하나면 보통 충분합니다.",
     "source_url": "https://tfl.gov.uk/how-to-pay/pay-as-you-go/fare-capping",
     "source_label_ko": "Transport for London — Fare capping"
    },
    {
     "id": "en-4",
     "region_ko": "미국·영국",
     "category": "매너",
     "emoji": "🍺",
     "title_ko": "술은 미국 21세·영국 18세 — 여권(신분증) 검사",
     "body_ko": "미국은 만 21세 미만 음주·구매가 법으로 금지돼 식당·마트에서 여권(사진 있는 신분증)을 확인합니다. 영국은 만 18세 이상이지만 ‘Challenge 25’ 정책으로 25세 미만처럼 보이면 신분증을 요구하는 가게가 많아요. 여권은 항상 휴대하고, 분실에 대비해 여권 사진을 따로 저장해 두세요.",
     "source_url": "https://www.gov.uk/alcohol-young-people-law",
     "source_label_ko": "GOV.UK — Alcohol and young people"
    }
   ],
   "one_line_phrases": [
    {
     "text": "Excuse me.",
     "pron_ko": "익스큐즈 미",
     "ko": "실례합니다 / 말 좀 걸겠습니다",
     "tip_ko": "점원을 부를 때, 길을 물을 때 이 말로 시작하면 인상이 달라져요."
    },
    {
     "text": "How much is it?",
     "pron_ko": "하우 머치 이즈 잇",
     "ko": "얼마예요?",
     "tip_ko": "세금 별도인지(tax included?)도 이어서 물어보세요."
    },
    {
     "text": "I need help.",
     "pron_ko": "아이 니드 헬프",
     "ko": "도와주세요",
     "tip_ko": "긴급하면 911(미국)·999(영국) — ‘Korean interpreter, please’라고 말해보세요."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 2
   }
  },
  {
   "id": "ja",
   "lang": "ja",
   "lang_ko": "일본어",
   "flag": "🇯🇵",
   "country_ko": "일본",
   "region_ko": "일본",
   "tts": "ja-JP",
   "hook_ko": "일본 택시 문은 손대지 마세요 — 자동으로 열립니다! 팁·IC카드·면세 환급까지 한 번에",
   "summary_ko": "일본 필수 앱 6개 · 110/119 · 택시 자동문 · IC카드 · 2026년 11월부터 공항 면세 환급",
   "emergency": {
    "lines": [
     {
      "label_ko": "경찰",
      "number": "110",
      "number_digits": "110",
      "tel": "tel:110",
      "region_ko": "일본",
      "note_ko": "사건·사고 신고",
      "emoji": "🚨"
     },
     {
      "label_ko": "화재·구급 (소방·구급차)",
      "number": "119",
      "number_digits": "119",
      "tel": "tel:119",
      "region_ko": "일본",
      "note_ko": "화재·구급차·구조",
      "emoji": "🚨"
     },
     {
      "label_ko": "해상 사건사고",
      "number": "118",
      "number_digits": "118",
      "tel": "tel:118",
      "region_ko": "일본",
      "note_ko": "해상보안청",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "일본",
     "label_ko": "주일본 대한민국 대사관 (도쿄)",
     "number": "+81-70-2153-5454",
     "number_digits": "817021535454",
     "tel": "tel:+817021535454",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "tip_ko": "경찰은 110, 화재·구급차는 119입니다. 일본어가 어려우면 영사콜센터(+82-2-3210-0404)에서 통역을 연결받거나, 대사관 긴급번호로 연락하세요.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/183/detail",
    "official_label_ko": "외교부 해외안전여행 — 일본"
   },
   "apps": [
    {
     "id": "ja-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "일본",
     "tagline_ko": "일본 전철·도보 길찾기 기본",
     "why_ko": "일본에서도 Google Maps의 대중교통 경로와 도보 안내가 정확해요. 출구 번호·도보 시간까지 확인.",
     "tips_ko": [
      "전철 시간표가 계획보다 늦을 수 있으니 출발 직전 도착 시간을 다시 확인하세요.",
      "가게 영업시간·휴무는 지도 정보가 옛날 것일 수 있어 공식 페이지를 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "ja-navitime-japan",
     "name": "Japan Travel by NAVITIME",
     "name_ko": "재팬 트래블 (NAVITIME)",
     "category": "transit",
     "emoji": "🚄",
     "region_ko": "일본",
     "tagline_ko": "외국인 여행자용 영어 지도·전철·신칸센 경로",
     "why_ko": "일본 전철·신칸센·버스 경로를 영어로 안내하는 외국인용 앱. JR 패스·교통권 정보도 있어요.",
     "tips_ko": [
      "목적지를 영어로 입력해도 현지 지명으로 찾아줍니다.",
      "신칸센 좌석·환승 정보를 출발 전에 미리 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.navitime.inbound.walk",
      "ios": "https://apps.apple.com/app/id686373726",
      "web": "https://japantravel.navitime.com/en/"
     }
    },
    {
     "id": "ja-go-taxi",
     "name": "GO (タクシーアプリGO)",
     "name_ko": "GO 택시",
     "category": "ride",
     "emoji": "🚕",
     "region_ko": "일본",
     "tagline_ko": "전국 47개 도도부현을 커버하는 일본 1위 택시 앱",
     "why_ko": "일본어를 몰라도 목적지를 입력해 택시를 부르고 앱으로 결제할 수 있어요. 해외 카드 등록 가능.",
     "tips_ko": [
      "차량 도착 시 문은 기사가 열어줍니다. 손으로 문을 잡지 마세요.",
      "택시 요금은 앱에 미리 표시되며, 요금은 기본적으로 현금·카드·IC 모두 가능합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.dena.automotive.taxibell",
      "ios": "https://apps.apple.com/jp/app/id1254341709",
      "web": "https://go.goinc.jp/"
     }
    },
    {
     "id": "ja-tabelog",
     "name": "食べログ (Tabelog)",
     "name_ko": "타베로그",
     "category": "food",
     "emoji": "🍜",
     "region_ko": "일본",
     "tagline_ko": "일본 최대 맛집 검색·온라인 예약 앱",
     "why_ko": "일본인들이 실제로 쓰는 맛집 리뷰·예약 앱. 인기점은 예약 필수라 예약 가능한 매장을 먼저 찾으세요.",
     "tips_ko": [
      "예약은 일본어 휴대폰 번호가 필요할 수 있어, 호텔 프런트에 도와달라고 요청하는 것이 안전합니다.",
      "‘영업시간·정기휴일’은 가게 정보와 전화 확인을 함께 하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.kakaku.tabelog",
      "ios": "https://apps.apple.com/jp/app/id763377066",
      "web": "https://tabelog.com/"
     }
    },
    {
     "id": "ja-uber-eats",
     "name": "Uber Eats",
     "name_ko": "우버 이츠",
     "category": "delivery",
     "emoji": "🛵",
     "region_ko": "일본",
     "tagline_ko": "영어 UI로 일본 전국 배달 주문",
     "why_ko": "일본 47개 도도부현에서 주문 가능한 배달 앱. 영어 인터페이스와 해외 카드 결제가 편해요.",
     "tips_ko": [
      "건물 이름·호수까지 주소를 정확히 입력하세요. 일본 주소는 번지 순서가 달라 지도 핀만 믿으면 안 됩니다.",
      "배달 요원은 앱 내 팁을 기대하지 않습니다(일본은 팁 문화 없음)."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.ubercab.eats",
      "ios": "https://apps.apple.com/app/id1058959277",
      "web": "https://www.ubereats.com/jp"
     }
    },
    {
     "id": "ja-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "일본",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "라멘집 자동발권기·사원 안내판·드러그스토어 제품까지 카메라로 바로 번역해요.",
     "tips_ko": [
      "일본어 오프라인 번역을 미리 받아두면 지하철에서도 됩니다.",
      "음성 대화 모드로 점원과 주문할 때 유용합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "ja-1",
     "region_ko": "일본",
     "category": "팁",
     "emoji": "💴",
     "title_ko": "팁은 없습니다 — 오히려 실례, 가격이 곧 지불액",
     "body_ko": "일본에는 팁 문화가 없고, 값을 더 얹어 주면 오히려 당황시키거나 실례가 될 수 있어요. 고급 레스토랑·호텔은 봉사료(service charge)가 계산서에 붙을 수 있으니 영수증을 확인하세요. 작은 식당·시장·사원은 현금만 받는 곳도 있어 엔화 현금도 조금 준비하세요.",
     "source_url": "https://www.japan.travel/en/plan/getting-around/taxis/",
     "source_label_ko": "JNTO — Taxis in Japan"
    },
    {
     "id": "ja-2",
     "region_ko": "일본",
     "category": "교통",
     "emoji": "🚕",
     "title_ko": "택시 뒷문은 자동 — 손대지 말고 타세요",
     "body_ko": "일본 택시는 기사가 뒷좌석 왼쪽 문을 리모컨으로 열고 닫아요. 문을 직접 잡으면 위험할 수 있으니 그대로 타고 내리면 됩니다. 목적지는 일본어 주소나 지도 화면을 보여주는 것이 가장 확실해요.",
     "source_url": "https://www.japan-guide.com/e/e2021.html",
     "source_label_ko": "Japan-Guide — Japanese taxis"
    },
    {
     "id": "ja-3",
     "region_ko": "일본",
     "category": "결제",
     "emoji": "🚉",
     "title_ko": "IC 카드 하나로 전철·버스·편의점 — Welcome Suica는 보증금 0원",
     "body_ko": "Suica·PASMO·ICOCA 같은 IC 카드는 전국 전철·버스는 물론 편의점·자판기·일부 택시에서도 통합니다. 일반 카드는 보증금 500엔이 있고, 외국인용 Welcome Suica·TOURIST PASMO는 보증금 없이 구매할 수 있어요(Welcome Suica 유효기간 28일). 아이폰은 Apple Wallet Suica도 가능하지만 일부 해외 카드는 충전이 거절될 수 있습니다.",
     "source_url": "https://www.japan.travel/en/plan/ic-card/",
     "source_label_ko": "JNTO — IC Travel Cards"
    },
    {
     "id": "ja-4",
     "region_ko": "일본",
     "category": "면세",
     "emoji": "🛍️",
     "title_ko": "면세는 2026년 11월부터 ‘공항 환급’ — 영수증·여권 챙기기",
     "body_ko": "2026년 11월 1일부터 일본 면세 제도가 ‘환급 방식’으로 바뀌었어요. 매장에서 세금 포함 가격으로 결제하고, 출국 시 공항 세관 확인(키오스크 또는 Visit Japan Web) 후 세금 상당액을 돌려받습니다. 하루 한 매장 5,000엔(세전) 이상, 구매일로부터 90일 내 출국, 물건은 직접 소지해야 하고, 면세 물건을 일본에서 소비하면 환급받을 수 없어요.",
     "source_url": "https://www.customs.go.jp/kaigairyoko/taxrefund.htm",
     "source_label_ko": "Japan Customs — Tax Exemption (Refund) Program"
    }
   ],
   "one_line_phrases": [
    {
     "text": "すみません",
     "pron_ko": "스미마셍",
     "ko": "실례합니다 / 죄송합니다",
     "tip_ko": "점원·행인을 부를 때도 쓰는 만능 말."
    },
    {
     "text": "いくらですか？",
     "pron_ko": "이쿠라 데스카",
     "ko": "얼마예요?",
     "tip_ko": "가격표가 없으면 이 한마디."
    },
    {
     "text": "助けてください",
     "pron_ko": "타스케테 쿠다사이",
     "ko": "도와주세요",
     "tip_ko": "급하면 110(경찰)·119(구급)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 3
   }
  },
  {
   "id": "zh",
   "lang": "zh",
   "lang_ko": "중국어",
   "flag": "🇨🇳",
   "flag_alt": "🇹🇼",
   "country_ko": "중국 · 대만",
   "region_ko": "중국 · 대만 (중화권)",
   "tts": "zh-CN",
   "hook_ko": "중국에선 현금이 아니라 알리페이·위챗페이가 왕입니다 — 해외 카드 연결 1분 정리",
   "summary_ko": "중국·대만 필수 앱 6개 · 110/119/120 · 알리페이·위챗페이 · 대만 悠遊卡",
   "emergency": {
    "lines": [
     {
      "label_ko": "범죄 신고 (경찰)",
      "number": "110",
      "number_digits": "110",
      "tel": "tel:110",
      "region_ko": "중국",
      "note_ko": "중국",
      "emoji": "🚨"
     },
     {
      "label_ko": "화재 신고",
      "number": "119",
      "number_digits": "119",
      "tel": "tel:119",
      "region_ko": "중국",
      "note_ko": "중국",
      "emoji": "🚨"
     },
     {
      "label_ko": "긴급 구조 (구급차)",
      "number": "120",
      "number_digits": "120",
      "tel": "tel:120",
      "region_ko": "중국",
      "note_ko": "중국",
      "emoji": "🚨"
     },
     {
      "label_ko": "교통사고 신고",
      "number": "122",
      "number_digits": "122",
      "tel": "tel:122",
      "region_ko": "중국",
      "note_ko": "중국",
      "emoji": "🚨"
     },
     {
      "label_ko": "범죄 신고 (경찰)",
      "number": "110",
      "number_digits": "110",
      "tel": "tel:110",
      "region_ko": "대만",
      "note_ko": "대만",
      "emoji": "🚨"
     },
     {
      "label_ko": "화재·응급환자 (소방·구급)",
      "number": "119",
      "number_digits": "119",
      "tel": "tel:119",
      "region_ko": "대만",
      "note_ko": "대만",
      "emoji": "🚨"
     },
     {
      "label_ko": "관광 통역 핫라인 (24시간 무료)",
      "number": "0800-011-765",
      "number_digits": "0800011765",
      "tel": "tel:0800011765",
      "region_ko": "대만",
      "note_ko": "한국어 통역 지원 · +886-2-2717-3737(08:00~19:00, 유료)",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "중국",
     "label_ko": "주중국 대한민국 대사관 (베이징)",
     "number": "+86-186-1173-0089",
     "number_digits": "8618611730089",
     "tel": "tel:+8618611730089",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "embassy_alt": {
     "emoji": "🏛️",
     "region_ko": "대만",
     "label_ko": "주타이베이 대한민국 대표부",
     "number": "+886-912-069-230",
     "number_digits": "886912069230",
     "tel": "tel:+886912069230",
     "note_ko": "업무시간 외 긴급연락처"
    },
    "tip_ko": "중국은 110(경찰)·119(화재)·120(구급)·122(교통사고)로 나뉘고, 대만은 110(경찰)·119(화재·구급)입니다. 대만 관광 핫라인 0800-011-765는 24시간 무료이며 한국어 통역을 받을 수 있어요.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/189/detail",
    "official_label_ko": "외교부 해외안전여행 — 중국",
    "official_url_alt": "https://www.0404.go.kr/ntnSafetyInfo/372/detail",
    "official_label_alt_ko": "외교부 해외안전여행 — 대만"
   },
   "apps": [
    {
     "id": "zh-amap",
     "name": "高德地图 (AMap)",
     "name_ko": "가오더 지도 (AMap)",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "중국",
     "tagline_ko": "중국에서 길찾기·택시·대중교통을 한 번에",
     "why_ko": "중국에선 Google Maps가 제대로 동작하지 않아요. AMap(高德地图)이 중국 내 지도·버스·지하철·택시 호출을 가장 정확하게 안내합니다.",
     "tips_ko": [
      "영문 UI는 ‘AMap Global’ 버전에서 지원됩니다(일부 기능 제한).",
      "목적지 중국어 이름을 복사해 붙여넣으면 정확합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.autonavi.minimap",
      "ios": "https://apps.apple.com/app/id461703208",
      "web": "https://www.amap.com/"
     }
    },
    {
     "id": "zh-didi",
     "name": "滴滴出行 (DiDi China)",
     "name_ko": "디디 추싱 (DiDi)",
     "category": "ride",
     "emoji": "🚕",
     "region_ko": "중국",
     "tagline_ko": "중국 전역 택시·호출 서비스 (요금 미리 확인)",
     "why_ko": "길거리 택시 잡기는 어렵고 바가지도 있어요. DiDi는 앱에 요금이 먼저 표시되고 해외 카드 연결도 가능해요.",
     "tips_ko": [
      "공항 도착홀에서 ‘고정 요금’을 권하는 사람은 무시하고 공식 택시 승차장이나 DiDi를 이용하세요.",
      "운전기사에게 보여줄 목적지 중국어 주소를 미리 저장하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.sdu.didi.psnger",
      "ios": "https://apps.apple.com/app/id554499054",
      "web": "https://www.didiglobal.com/"
     }
    },
    {
     "id": "zh-alipay",
     "name": "支付宝 (Alipay)",
     "name_ko": "알리페이",
     "category": "payment",
     "emoji": "💳",
     "region_ko": "중국",
     "tagline_ko": "중국 결제의 핵심 — 해외 카드 연결 가능",
     "why_ko": "중국은 거의 모든 가게가 QR 결제예요. Alipay에 Visa·Mastercard·JCB 등을 연결하면 지갑 없이 다 됩니다.",
     "tips_ko": [
      "출국 전에 앱에서 카드를 미리 연결하고 여권 인증을 끝내 두세요.",
      "1건 200위안 이하 결제는 수수료 없음, 200위안 초과 시 3% 수수료가 붙어요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.eg.android.AlipayGphone",
      "ios": "https://apps.apple.com/app/id333206289",
      "web": "https://global.alipay.com/"
     }
    },
    {
     "id": "zh-wechat",
     "name": "微信 (WeChat)",
     "name_ko": "위챗",
     "category": "payment",
     "emoji": "💬",
     "region_ko": "중국",
     "tagline_ko": "위챗페이 + 중국 현지 연락·예약 필수",
     "why_ko": "알리페이가 안 되는 소규모 상점이 위챗페이만 받는 경우가 있어요. 가이드·숙소와 연락도 위챗으로 합니다.",
     "tips_ko": [
      "Me → Services → Wallet에서 같은 해외 카드를 연결해 두세요.",
      "WeChat Pay도 200위안 이하 수수료 없음(초과 시 3%)."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.tencent.mm",
      "ios": "https://apps.apple.com/app/id414478124",
      "web": "https://www.wechat.com/"
     }
    },
    {
     "id": "zh-taiwan-taxi",
     "name": "55688 台灣大車隊",
     "name_ko": "55688 타이완 택시",
     "category": "ride",
     "emoji": "🚖",
     "region_ko": "대만",
     "tagline_ko": "대만 최대 택시 호출 앱 (55688)",
     "why_ko": "대만에서 가장 많이 쓰는 택시 호출 앱. 앱으로 호출하면 요금이 투명하고 바가지를 피할 수 있어요.",
     "tips_ko": [
      "대만은 우버(Uber)도 운영되니 두 앱을 비교해 보세요.",
      "택시 기사님께는 호텔 이름을 중국어(번체)로 보여주면 확실합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=dbx.taiwantaxi",
      "ios": "https://apps.apple.com/tw/app/id579255069",
      "web": "https://www.55688.com.tw/"
     }
    },
    {
     "id": "zh-easy-wallet",
     "name": "Easy Wallet 悠遊付",
     "name_ko": "이지월렛 (悠遊付)",
     "category": "transit",
     "emoji": "🎫",
     "region_ko": "대만",
     "tagline_ko": "대만 悠遊卡(이지카드) 충전·잔액 확인 앱",
     "why_ko": "대만 지하철·버스·편의점·자전거(YouBike)에서 쓰는 悠遊卡(EasyCard)을 앱으로 관리해요. 대만 지하철·버스·공항철도에서 사용.",
     "tips_ko": [
      "悠遊卡는 MRT역·편의점에서 구매·현금 충전이 기본(성인 카드 보증금 NT$100).",
      "대만 MRT 안에서는 음식·음료·껌 씹기 금지(과태료 부과 대상)예요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.easycard.wallet",
      "ios": "https://apps.apple.com/tw/app/id786065396",
      "web": "https://easywallet.easycard.com.tw/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "zh-1",
     "region_ko": "중국",
     "category": "결제",
     "emoji": "💳",
     "title_ko": "알리페이·위챗페이에 해외 카드 연결 — 200위안까지 수수료 0",
     "body_ko": "중국은 현금·카드보다 QR 결제가 기본이에요. Alipay·WeChat Pay에 해외 Visa·Mastercard·JCB 등을 연결할 수 있고, 1건 200위안 이하 결제는 수수료가 없어요(초과 시 3%). 1건 $5,000·연 $50,000 한도가 있으니 출국 전에 여권 인증까지 끝내 두세요.",
     "source_url": "https://english.beijing.gov.cn/latest/specials/essentialtipsfornewarrivals/paymentservices/202408/t20240830_3785647.html",
     "source_label_ko": "베이징시 정부 — Payment Services"
    },
    {
     "id": "zh-2",
     "region_ko": "중국",
     "category": "무비자",
     "emoji": "🛂",
     "title_ko": "한국 여권은 30일 무비자 — 2028년 12월 31일까지",
     "body_ko": "중국은 한국을 포함한 49개국에 대해 최대 30일 무비자 입국(관광·비즈니스·친지 방문·환승)을 허용했고, 이 정책을 2028년 12월 31일까지 연장했습니다. 30일이 넘으면 사전에 비자를 받아야 하고, 여권 유효기간 6개월 이상·빈 사증면이 필요합니다.",
     "source_url": "https://en.nia.gov.cn/n147418/n147463/c243290/content.html",
     "source_label_ko": "중국 국가이민관리국 — Visa-Free Policy"
    },
    {
     "id": "zh-3",
     "region_ko": "중국",
     "category": "교통",
     "emoji": "🚇",
     "title_ko": "지하철은 알리페이 교통 QR 하나로 — 여권은 항상 휴대",
     "body_ko": "알리페이의 ‘교통(Transport)’ 탭 QR로 베이징·상하이 등 대도시 지하철 게이트를 통과할 수 있고, Beijing Pass 같은 실물 교통카드도 공항에서 살 수 있어요. 중국에서는 외국인도 여권을 상시 휴대해야 하고 지하철 보안검색·관광지 입장·호텔 체크인에서 확인합니다. 외국인 투숙 가능 호텔인지 예약 전에 확인하세요.",
     "source_url": "https://www.thechinamap.com/en/guide",
     "source_label_ko": "China Map — Digital Guide"
    },
    {
     "id": "zh-4",
     "region_ko": "대만",
     "category": "교통·매너",
     "emoji": "🎫",
     "title_ko": "대만은 悠遊卡(EasyCard) + MRT 안 음식·껌 금지, 팁 없음",
     "body_ko": "대만 MRT역·편의점에서 悠遊卡(EasyCard)를 사면 지하철·버스·공항철도·YouBike·일부 편의점 결제가 됩니다(충전은 현금 위주). 대만 MRT 안에서는 음식·음료·껌·빈랑을 먹을 수 없어요(위반 시 과태료). 대만은 팁 문화가 없고 계산서에 세금·봉사료가 포함돼 있어요. 작은 노점·야시장은 현금이 필요합니다.",
     "source_url": "https://english.metro.taipei/",
     "source_label_ko": "Taipei Metro — Official (English)"
    }
   ],
   "one_line_phrases": [
    {
     "text": "你好",
     "pron_ko": "니하오",
     "ko": "안녕하세요",
     "tip_ko": "중국·대만 공통. 대만은 您好(nín hǎo, 닌하오)가 더 공손해요."
    },
    {
     "text": "这个多少钱？",
     "pron_ko": "쪄거 뚜오샤오 치엔",
     "ko": "이거 얼마예요?",
     "tip_ko": "대만에서는 這個多少錢？(번체)로 씁니다."
    },
    {
     "text": "请帮帮我",
     "pron_ko": "칭 빵빵워",
     "ko": "도와주세요",
     "tip_ko": "급하면 110(경찰)·120(중국 구급)·119(대만 구급)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 7
   }
  },
  {
   "id": "es",
   "lang": "es",
   "lang_ko": "스페인어",
   "flag": "🇪🇸",
   "flag_alt": "🇲🇽",
   "country_ko": "스페인 · 멕시코",
   "region_ko": "스페인 · 멕시코 (스페인어권)",
   "tts": "es-ES",
   "hook_ko": "저녁 9시에 밥 먹는 나라 — 스페인 식당이 문 닫아도 당황하지 않는 법",
   "summary_ko": "스페인·멕시코 필수 앱 6개 · 112/911 · 타르헤타 물티 · 미 카드 · 팁 5~15%",
   "emergency": {
    "lines": [
     {
      "label_ko": "통합 긴급전화 (경찰·소방·구급)",
      "number": "112",
      "number_digits": "112",
      "tel": "tel:112",
      "region_ko": "스페인",
      "note_ko": "상황에 따라 해당 기관으로 연결",
      "emoji": "🚨"
     },
     {
      "label_ko": "국가경찰 (Policía Nacional)",
      "number": "091",
      "number_digits": "091",
      "tel": "tel:091",
      "region_ko": "스페인",
      "note_ko": "스페인",
      "emoji": "🚨"
     },
     {
      "label_ko": "자치경찰 (Policía Local)",
      "number": "092",
      "number_digits": "092",
      "tel": "tel:092",
      "region_ko": "스페인",
      "note_ko": "스페인",
      "emoji": "🚨"
     },
     {
      "label_ko": "민경대 (Guardia Civil)",
      "number": "062",
      "number_digits": "062",
      "tel": "tel:062",
      "region_ko": "스페인",
      "note_ko": "스페인",
      "emoji": "🚨"
     },
     {
      "label_ko": "응급 의료",
      "number": "061",
      "number_digits": "061",
      "tel": "tel:061",
      "region_ko": "스페인",
      "note_ko": "스페인 응급의료",
      "emoji": "🚨"
     },
     {
      "label_ko": "긴급 통합 (경찰·소방·구급)",
      "number": "911",
      "number_digits": "911",
      "tel": "tel:911",
      "region_ko": "멕시코",
      "note_ko": "범죄·화재·구급차 통합",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "스페인",
     "label_ko": "주스페인 대한민국 대사관 (마드리드)",
     "number": "+34-648-924-695",
     "number_digits": "34648924695",
     "tel": "tel:+34648924695",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "embassy_alt": {
     "emoji": "🏛️",
     "region_ko": "멕시코",
     "label_ko": "주멕시코 대한민국 대사관 (멕시코시티)",
     "number": "+52-55-8581-2808",
     "number_digits": "525585812808",
     "tel": "tel:+525585812808",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "tip_ko": "스페인은 112 하나로 경찰·소방·구급이 연결되고(의료 061, 국가경찰 091), 멕시코는 911로 통합됩니다. 관광지 소매치기·가방 절도는 두 나라 모두 주의하세요.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/128/detail",
    "official_label_ko": "외교부 해외안전여행 — 스페인",
    "official_url_alt": "https://www.0404.go.kr/ntnSafetyInfo/58/detail",
    "official_label_alt_ko": "외교부 해외안전여행 — 멕시코"
   },
   "apps": [
    {
     "id": "es-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "스페인·멕시코",
     "tagline_ko": "도보·지하철·버스 길찾기 기본",
     "why_ko": "스페인·멕시코 모두 Google Maps 대중교통 안내가 잘 작동해요. 마드리드·멕시코시티 지하철 환승도 확인 가능.",
     "tips_ko": [
      "스페인어 지명 발음이 달라도 지도에 검색하면 됩니다.",
      "멕시코시티 야간에는 큰길 중심으로 경로를 잡으세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "es-uber",
     "name": "Uber",
     "name_ko": "우버",
     "category": "ride",
     "emoji": "🚗",
     "region_ko": "스페인·멕시코",
     "tagline_ko": "공항·시내 이동 기본 호출 앱",
     "why_ko": "두 나라 모두 우버가 널리 쓰이고 카드 결제가 됩니다. 멕시코시티 공항은 지정 승차 구역 밖에서 타세요.",
     "tips_ko": [
      "멕시코 공항 도착홀에서 ‘고정 요금’ 택시 권유는 공식 부스인지 확인하세요.",
      "스페인은 Cabify·Bolt와 요금을 비교해 보세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.ubercab",
      "ios": "https://apps.apple.com/app/id368677368",
      "web": "https://www.uber.com/"
     }
    },
    {
     "id": "es-cabify",
     "name": "Cabify",
     "name_ko": "카비파이",
     "category": "ride",
     "emoji": "🚕",
     "region_ko": "스페인",
     "tagline_ko": "스페인·중남미 대표 호출 앱 (요금 미리 확인)",
     "why_ko": "스페인에서 우버와 함께 많이 쓰는 호출 앱. 공항·역 승차장에서 만나기 편하고 카드 결제가 됩니다.",
     "tips_ko": [
      "앱에 등록한 카드는 결제 전에 본인 확인이 필요할 수 있어요.",
      "마드리드 공항은 공식 택시·호출 승차 구역 표시를 따라가세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.cabify.rider",
      "ios": "https://apps.apple.com/app/id476087442",
      "web": "https://cabify.com/"
     }
    },
    {
     "id": "es-thefork",
     "name": "TheFork",
     "name_ko": "더포크",
     "category": "food",
     "emoji": "🍽️",
     "region_ko": "스페인",
     "tagline_ko": "스페인 맛집 예약 (할인 프로모션 다수)",
     "why_ko": "스페인의 대표 레스토랑 예약 앱. 인기 레스토랑을 시간 지정해 예약하고, 할인 프로모션도 받을 수 있어요.",
     "tips_ko": [
      "예약 시간·인원을 정확히 입력하고, 취소 정책을 확인하세요.",
      "현지어 예약이라도 앱 알림으로 확인이 가능합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.lafourchette.lafourchette",
      "ios": "https://apps.apple.com/es/app/id424850908",
      "web": "https://www.thefork.es/"
     }
    },
    {
     "id": "es-rappi",
     "name": "Rappi",
     "name_ko": "라피",
     "category": "delivery",
     "emoji": "🛵",
     "region_ko": "멕시코",
     "tagline_ko": "멕시코 배달·장보기 1위 앱",
     "why_ko": "멕시코에서 음식·장보기·약국 배달까지 되는 슈퍼앱. 스페인은 Glovo·Uber Eats를 쓰세요.",
     "tips_ko": [
      "배달 주소에 건물·호수·문 앞 지시를 적으면 정확합니다.",
      "카드 등록이 안 되면 현금 결제 옵션을 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.grability.rappi",
      "ios": "https://apps.apple.com/app/id984044296",
      "web": "https://www.rappi.com/"
     }
    },
    {
     "id": "es-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "스페인·멕시코",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "스페인(까스띠야어)과 멕시코 억양 모두 번역 커버. 메뉴판 카메라 번역이 특히 유용해요.",
     "tips_ko": [
      "스페인어 오프라인 번역을 미리 받아두세요.",
      "멕시코에서는 ‘스페인어’로 설정하면 그대로 통합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "es-1",
     "region_ko": "스페인",
     "category": "식사",
     "emoji": "🍽️",
     "title_ko": "점심 14시·저녁 21시 — 식당 영업시간을 맞춰서",
     "body_ko": "스페인 식당은 보통 점심 13~16시, 저녁 20~23시에 엽니다(마드리드는 보통 점심 14시·저녁 21시 전후). 관광지 밖에서는 오후에 문을 닫는 가게도 있고, 월요일 휴무인 곳도 많아요. 배가 고프면 타파스로 버티거나, 메뉴 델 디아(점심 정식)를 이용하세요.",
     "source_url": "https://www.madridcitytourism.com/en/editorial/15-things-know-before-visiting-madrid",
     "source_label_ko": "Madrid City Tourism — 15 things to know"
    },
    {
     "id": "es-2",
     "region_ko": "스페인·멕시코",
     "category": "팁",
     "emoji": "💶",
     "title_ko": "팁은 스페인 5~10%·멕시코 10~15% — 의무 아님",
     "body_ko": "스페인은 팁이 의무가 아니고, 잘 서비스받았으면 5~10%나 잔돈 올림 정도면 충분해요. 멕시코는 테이블 서비스에서 10~15%를 기대하는 편입니다. 둘 다 계산서에 세금이 포함돼 있는지, 봉사료가 이미 붙었는지 확인하세요.",
     "source_url": "https://www.0404.go.kr/ntnSafetyInfo/58/detail",
     "source_label_ko": "외교부 해외안전여행 — 멕시코 (팁 문화)"
    },
    {
     "id": "es-3",
     "region_ko": "스페인",
     "category": "교통",
     "emoji": "🚇",
     "title_ko": "마드리드 지하철은 ‘타르헤타 물티’(€2.50) — 공항역은 €3 보충",
     "body_ko": "마드리드 대중교통은 ‘Tarjeta Transporte Público Multi’(€2.50, 자동판매기)에 1회권·10회권·관광권을 충전해 씁니다. 공항 T1·T2·T3·T4역은 공항 보충권 €3가 따로 필요해요. 관광권(Billete Turístico)은 1~7일 무제한(1일 Zone A €10.30부터)이고 공항 추가 요금이 없어요.",
     "source_url": "https://www.crtm.es/tarjeta-transporte-publico-multi/",
     "source_label_ko": "CRTM — Tarjeta Transporte Público Multi"
    },
    {
     "id": "es-4",
     "region_ko": "멕시코",
     "category": "교통",
     "emoji": "🚇",
     "title_ko": "멕시코시티는 ‘MI 카드’(15페소) — 종이 지하철표는 2024년부터 판매 중단",
     "body_ko": "멕시코시티 지하철·메트로버스·케이블버스 등은 ‘MI 카드(Tarjeta de Movilidad Integrada)’ 하나로 이용합니다. 플라스틱 카드 값 15페소에 첫 충전액을 더해 구매하고, 최대 500페소까지 충전할 수 있어요. 2024년 3월 1일부터 지하철 종이 승차권 판매가 중단됐으니, 역 매표소·자동판매기에서 MI 카드부터 사세요. 수돗물은 마시지 말고 생수를 드세요.",
     "source_url": "https://mexicocity.cdmx.gob.mx/e/getting-around/mexico-city-metro-card/",
     "source_label_ko": "Mexico City (공식 관광) — Tarjeta de movilidad integrada (MI)"
    }
   ],
   "one_line_phrases": [
    {
     "text": "Perdón",
     "pron_ko": "뻬르돈",
     "ko": "실례합니다 / 죄송합니다",
     "tip_ko": "점원·행인을 부를 때 쓰는 만능 말."
    },
    {
     "text": "¿Cuánto cuesta?",
     "pron_ko": "꽌또 꾸에스따",
     "ko": "얼마예요?",
     "tip_ko": "가격표가 없으면 이 한마디."
    },
    {
     "text": "Ayúdeme, por favor",
     "pron_ko": "아유데메 뽀르 파보르",
     "ko": "도와주세요",
     "tip_ko": "급하면 112(스페인)·911(멕시코)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 6
   }
  },
  {
   "id": "fr",
   "lang": "fr",
   "lang_ko": "프랑스어",
   "flag": "🇫🇷",
   "country_ko": "프랑스",
   "region_ko": "프랑스",
   "tts": "fr-FR",
   "hook_ko": "파리 종이 지하철표는 끝났어요 — 폰에 티켓 넣는 법 1분 정리",
   "summary_ko": "프랑스 필수 앱 6개 · 112/17/18/15 · ‘서비스 꽁프리’ · Navigo Easy",
   "emergency": {
    "lines": [
     {
      "label_ko": "유럽 통합 긴급전화 (경찰·소방·구급)",
      "number": "112",
      "number_digits": "112",
      "tel": "tel:112",
      "region_ko": "프랑스",
      "note_ko": "경찰·소방·구급을 상황에 맞게 연결",
      "emoji": "🚨"
     },
     {
      "label_ko": "경찰 (Police secours)",
      "number": "17",
      "number_digits": "17",
      "tel": "tel:17",
      "region_ko": "프랑스",
      "note_ko": "범죄·사건 신고",
      "emoji": "🚨"
     },
     {
      "label_ko": "소방 (Pompiers)",
      "number": "18",
      "number_digits": "18",
      "tel": "tel:18",
      "region_ko": "프랑스",
      "note_ko": "화재·구조·사고",
      "emoji": "🚨"
     },
     {
      "label_ko": "응급의료 (SAMU)",
      "number": "15",
      "number_digits": "15",
      "tel": "tel:15",
      "region_ko": "프랑스",
      "note_ko": "의료 응급",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "프랑스",
     "label_ko": "주프랑스 대한민국 대사관 (파리)",
     "number": "+33-6-8028-5396",
     "number_digits": "33680285396",
     "tel": "tel:+33680285396",
     "note_ko": "근무시간 외 비상연락처"
    },
    "tip_ko": "112(통합)·17(경찰)·18(소방)·15(응급의료) 모두 무료이고 24시간 연결됩니다. 프랑스어가 어려우면 영사콜센터(+82-2-3210-0404)에서 통역을 연결받으세요.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/248/detail",
    "official_label_ko": "외교부 해외안전여행 — 프랑스"
   },
   "apps": [
    {
     "id": "fr-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "프랑스",
     "tagline_ko": "파리·지방 도보·지하철 길찾기",
     "why_ko": "파리 메트로·RER·버스 길찾기와 도보 경로가 정확해요. 여행지에서 길 잃지 않게 해주는 기본 앱.",
     "tips_ko": [
      "메트로 출입구 번호(Rue·Bd)까지 확인하면 헤매지 않아요.",
      "야간에는 Safest 경로 옵션을 켜세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "fr-bonjour-ratp",
     "name": "Bonjour RATP",
     "name_ko": "봉주르 RATP",
     "category": "transit",
     "emoji": "🚇",
     "region_ko": "프랑스(파리·일드프랑스)",
     "tagline_ko": "파리 대중교통 공식 앱 — 티켓 구매·충전·실시간 운행",
     "why_ko": "파리 메트로·RER·버스·트램 티켓을 폰에 담거나 Navigo 카드에 충전하는 공식 앱. 실시간 운행 상황도 알려줘요.",
     "tips_ko": [
      "‘Tickets’ 탭에서 Navigo Easy 카드 또는 휴대폰에 바로 충전하세요.",
      "2025년 11월 5일부터 종이 t+ 승차권 판매가 끝났어요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.fabernovel.ratp",
      "ios": "https://apps.apple.com/fr/app/id507107090",
      "web": "https://www.bonjour-ratp.fr/"
     }
    },
    {
     "id": "fr-sncf-connect",
     "name": "SNCF Connect",
     "name_ko": "SNCF 커넥트",
     "category": "transit",
     "emoji": "🚄",
     "region_ko": "프랑스",
     "tagline_ko": "프랑스 전국 기차(TGV·TER) 예약·승차권",
     "why_ko": "파리에서 리옹·마르세유·니스 등 지방으로 갈 때 TGV 승차권을 사는 공식 앱. 전자 승차권이 폰에 저장됩니다.",
     "tips_ko": [
      "TGV는 출발 1~2개월 전에 예약할수록 저렴해요.",
      "출발 전 승차권에 표시된 탑승 번호(voie)와 호차를 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.vsct.vsc.mobile.horaireetresa.android",
      "ios": "https://apps.apple.com/app/id343889987",
      "web": "https://www.sncf-connect.com/"
     }
    },
    {
     "id": "fr-uber",
     "name": "Uber",
     "name_ko": "우버",
     "category": "ride",
     "emoji": "🚗",
     "region_ko": "프랑스",
     "tagline_ko": "공항·시내 이동 호출 앱 (택시·우버 비교)",
     "why_ko": "파리 공항(CDG·ORY)에서 시내로 갈 때 우버·Bolt·택시 요금을 비교해 보세요. 후불 카드 결제로 현금 걱정이 없어요.",
     "tips_ko": [
      "공항 공식 택시 승차장과 우버 승차 위치가 다르니 앱 안내를 따라가세요.",
      "출근 시간 피크에는 요금이 올라가니 메트로·RER와 비교하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.ubercab",
      "ios": "https://apps.apple.com/app/id368677368",
      "web": "https://www.uber.com/"
     }
    },
    {
     "id": "fr-thefork",
     "name": "TheFork",
     "name_ko": "더포크",
     "category": "food",
     "emoji": "🍽️",
     "region_ko": "프랑스",
     "tagline_ko": "프랑스 레스토랑 예약·할인 앱",
     "why_ko": "파리 비스트로·미슐랭 레스토랑을 시간 지정으로 예약할 수 있어요. 할인 프로모션도 자주 있어요.",
     "tips_ko": [
      "예약 후에 취소 정책을 꼭 확인하세요.",
      "프랑스 식당은 들어갈 때 ‘Bonjour’가 기본 매너예요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.lafourchette.lafourchette",
      "ios": "https://apps.apple.com/app/id424850908",
      "web": "https://www.thefork.com/"
     }
    },
    {
     "id": "fr-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "프랑스",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "프랑스어 메뉴판·표지판을 카메라로 번역하고, 음성 대화 모드로 주문할 수 있어요.",
     "tips_ko": [
      "프랑스어 오프라인 번역을 미리 받아두세요.",
      "‘Parlez-vous anglais?’(빠를레 부 앙글레?) 문장을 저장해 두세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "fr-1",
     "region_ko": "프랑스",
     "category": "팁·매너",
     "emoji": "🍽️",
     "title_ko": "계산서에 ‘service compris’ — 팁은 선택, ‘Bonjour’는 필수",
     "body_ko": "프랑스 식당 계산서에는 봉사료(service compris)가 의무적으로 포함돼 있어 추가 팁은 선택이에요. 좋았다면 잔돈을 남기거나 2~3% 정도를 더하면 됩니다. 식당에서 수돗물 카라프(une carafe d’eau)와 빵은 무료예요. 가게에 들어갈 때·점원을 부를 때는 반드시 ‘Bonjour’(봉쥬르)로 시작하세요.",
     "source_url": "https://www.europe-consommateurs.eu/en/topics/travel/paris-france/restaurant/",
     "source_label_ko": "Europe Consommateurs — Restaurant in France (2026)"
    },
    {
     "id": "fr-2",
     "region_ko": "프랑스",
     "category": "교통",
     "emoji": "🚇",
     "title_ko": "종이 지하철표는 끝 — Navigo Easy(€2) 또는 휴대폰 티켓",
     "body_ko": "2025년 11월 5일부터 파리 메트로·RER·버스의 종이 t+ 승차권 판매가 중단됐어요. Navigo Easy 카드(€2)를 사서 충전하거나 Bonjour RATP 앱으로 휴대폰에 티켓을 저장하세요. 2026년 기준 메트로-트레인-RER 1회 €2.55, 버스-트램 €2.05이며, 승차할 때와 하차·환승할 때 모두 검표해야 합니다.",
     "source_url": "https://www.bonjour-ratp.fr/en/titres-tarifs/ticket-t/",
     "source_label_ko": "Bonjour RATP — Ticket t+ (End of sales)"
    },
    {
     "id": "fr-3",
     "region_ko": "프랑스",
     "category": "급할 때",
     "emoji": "🚨",
     "title_ko": "112·17·18·15 — 무료 24시간, 프랑스어가 어려우면 영사콜센터",
     "body_ko": "프랑스의 긴급번호는 112(유럽 통합), 17(경찰), 18(소방), 15(응급의료 SAMU)이고 모두 무료·24시간입니다. 프랑스어가 어려우면 영사콜센터(+82-2-3210-0404)에서 한국어로 도움을 받을 수 있어요.",
     "source_url": "https://www.service-public.gouv.fr/particuliers/vosdroits/F33954",
     "source_label_ko": "Service Public — Numéros d’urgence"
    },
    {
     "id": "fr-4",
     "region_ko": "프랑스",
     "category": "여행",
     "emoji": "🚄",
     "title_ko": "공항·지방 이동은 RER·TGV — 출발 전 앱에서 노선과 운행 상태 확인",
     "body_ko": "파리 샤를 드골(CDG)에서 시내로는 RER B, 오를리(ORY)에서는 Orlyval·RER B 등 공항 연결 노선을 Bonjour RATP 앱에서 확인하세요. 큰 짐이 있으면 공식 택시·우버와 시간·요금을 비교해 보세요. 리옹·마르세유 등 지방 도시로 갈 때는 SNCF Connect에서 TGV를 미리 예약할수록 저렴합니다.",
     "source_url": "https://www.bonjour-ratp.fr/en/titres-tarifs/",
     "source_label_ko": "Bonjour RATP — Tickets and Fares"
    }
   ],
   "one_line_phrases": [
    {
     "text": "Bonjour",
     "pron_ko": "봉쥬르",
     "ko": "안녕하세요",
     "tip_ko": "가게에 들어갈 때 반드시 이 말로 시작하세요."
    },
    {
     "text": "C’est combien ?",
     "pron_ko": "세 꽁비엥",
     "ko": "얼마예요?",
     "tip_ko": "가격표가 없으면 이 한마디."
    },
    {
     "text": "Aidez-moi, s’il vous plaît",
     "pron_ko": "에도아 무아, 실 부 플레",
     "ko": "도와주세요",
     "tip_ko": "급하면 112·17·18·15."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 4
   }
  },
  {
   "id": "de",
   "lang": "de",
   "lang_ko": "독일어",
   "flag": "🇩🇪",
   "country_ko": "독일",
   "region_ko": "독일",
   "tts": "de-DE",
   "hook_ko": "독일은 아직 현금 왕국 — 빵집에서 카드 안 되는 이유와 일요일 장 보기",
   "summary_ko": "독일 필수 앱 6개 · 110/112 · 현금·Pfand · 일요일 휴무 · DB/BVG",
   "emergency": {
    "lines": [
     {
      "label_ko": "경찰 (Polizei)",
      "number": "110",
      "number_digits": "110",
      "tel": "tel:110",
      "region_ko": "독일",
      "note_ko": "경찰서·비상전화",
      "emoji": "🚨"
     },
     {
      "label_ko": "구급차·소방서 (Feuerwehr / Rettungsdienst)",
      "number": "112",
      "number_digits": "112",
      "tel": "tel:112",
      "region_ko": "독일",
      "note_ko": "구급차·소방",
      "emoji": "🚨"
     },
     {
      "label_ko": "긴급 의료 상담 (근무 외 의사)",
      "number": "116 117",
      "number_digits": "116117",
      "tel": "tel:116117",
      "region_ko": "독일",
      "note_ko": "야간·주말 의사 연결",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "독일",
     "label_ko": "주독일 대한민국 대사관 (베를린)",
     "number": "+49-173-407-6943",
     "number_digits": "491734076943",
     "tel": "tel:+491734076943",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "tip_ko": "독일은 경찰 110, 구급차·소방 112로 나뉩니다. 야간·주말에 의사가 필요하면 116 117(비수사 응급의료)로 연락하세요.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/34/detail",
    "official_label_ko": "외교부 해외안전여행 — 독일"
   },
   "apps": [
    {
     "id": "de-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "독일",
     "tagline_ko": "도보·대중교통·운전 길찾기",
     "why_ko": "독일 도시 길찾기는 물론 DB·BVG 환승 정보까지 확인할 수 있어요. 대중교통 경로 비교에 유용합니다.",
     "tips_ko": [
      "도보·대중교통 탭을 기본으로 켜세요. 도심은 도보가 더 빠를 때가 많아요.",
      "가게 영업시간은 일요일엔 문 닫는 경우가 많으니 지도 정보를 의심해보세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "de-db-navigator",
     "name": "DB Navigator",
     "name_ko": "DB 내비게이터",
     "category": "transit",
     "emoji": "🚆",
     "region_ko": "독일",
     "tagline_ko": "독일 철도(DB) 공식 — ICE·IC·지역기차·S·U반 시간표와 승차권",
     "why_ko": "독일 전국 기차·지하철·버스 시간표와 승차권 발권을 한 번에. ICE·IC는 좌석 예약도 이 앱에서 합니다.",
     "tips_ko": [
      "지역기차(RE·RB·S·U반)는 대부분 승차권을 사기 전에 시간표를 확인하고, 장거리 ICE·IC는 미리 예약하세요.",
      "플랫폼( Gleis )·호차 변경이 잦으니 승차 직전 앱에서 최신 정보를 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=de.hafas.android.db",
      "ios": "https://apps.apple.com/app/id343555245",
      "web": "https://www.bahn.de/"
     }
    },
    {
     "id": "de-bvg-fahrinfo",
     "name": "BVG Fahrinfo",
     "name_ko": "BVG 파어인포 (베를린)",
     "category": "transit",
     "emoji": "🚇",
     "region_ko": "독일(베를린)",
     "tagline_ko": "베를린 대중교통 공식 지도·승차권 앱",
     "why_ko": "베를린 버스·트램·S반·지하철 노선과 승차권을 앱에서 살 수 있어요. 뮌헨은 MVV-App·MVGO를 쓰세요.",
     "tips_ko": [
      "승차권은 탑승 전에 앱에서 구매하고, 검표 시 화면을 보여주세요.",
      "일일권·환승 규칙을 앱에서 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=de.eos.uptrade.android.fahrinfo.berlin",
      "ios": "https://apps.apple.com/app/id284971745",
      "web": "https://www.bvg.de/"
     }
    },
    {
     "id": "de-freenow",
     "name": "Freenow by Lyft",
     "name_ko": "프리나우 (Freenow)",
     "category": "ride",
     "emoji": "🚕",
     "region_ko": "독일",
     "tagline_ko": "독일 택시 호출 앱 (공식 택시와 연결)",
     "why_ko": "베를린·뮌헨·프랑크푸르트 등 독일 주요 도시에서 공식 택시를 앱으로 부르고 카드 결제까지. 우버·Bolt와 비교해 보세요.",
     "tips_ko": [
      "택시는 대부분 카드가 되지만 소액은 현금이 확실해요.",
      "공항·역 승차장 표시를 따라가세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=taxi.android.client",
      "ios": "https://apps.apple.com/app/id357852748",
      "web": "https://www.free-now.com/"
     }
    },
    {
     "id": "de-lieferando",
     "name": "Lieferando",
     "name_ko": "리퍼란도",
     "category": "delivery",
     "emoji": "🛵",
     "region_ko": "독일",
     "tagline_ko": "독일 1위 음식 배달 앱",
     "why_ko": "독일 전역에서 음식·장보기 배달을 주문해요. 현금 결제 옵션도 있어 카드가 안 되는 곳에 유용합니다.",
     "tips_ko": [
      "배달 주소와 층·호수를 정확히 적어주세요.",
      "배달 팁은 ‘Trinkgeld’ 항목에서 설정할 수 있어요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.yopeso.lieferando",
      "ios": "https://apps.apple.com/app/id419724490",
      "web": "https://www.lieferando.de/"
     }
    },
    {
     "id": "de-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "독일",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "독일어 메뉴·표지판을 카메라로 번역하고 간단한 회화는 음성 모드로 해결하세요.",
     "tips_ko": [
      "독일어 오프라인 번역을 미리 받아두세요.",
      "‘Sprechen Sie Englisch?’(슈프레헨 지 엥글리시?)를 저장해 두세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "de-1",
     "region_ko": "독일",
     "category": "결제",
     "emoji": "💶",
     "title_ko": "독일은 현금 왕국 — 빵집·작은 식당은 카드가 안 되는 곳이 많아요",
     "body_ko": "호텔·대형 마트·체인점은 카드가 되지만 빵집·작은 식당·시장 노점·일부 택시는 현금만 받아요. €50~100권 현금과 동전을 준비하세요. 공중화장실은 €0.50~1, 마트 카트는 €1~2 동전 보증금이 필요합니다.",
     "source_url": "https://www.roughguides.com/germany/travel-tips/",
     "source_label_ko": "Rough Guides — Germany travel tips"
    },
    {
     "id": "de-2",
     "region_ko": "독일",
     "category": "팁",
     "emoji": "🍽️",
     "title_ko": "팁은 5~10% — ‘총액’을 말로 말하며 계산",
     "body_ko": "독일 식당은 봉사료가 포함되지 않아요. 5~10% 또는 올림이 기준이고, 계산할 때 서버에게 총액을 말로 알려주세요(예: 3.50€ → ‘4’라고 말하면 잔돈 없이 계산). 돈은 테이블에 두지 말고 직접 건네주는 게 보통입니다.",
     "source_url": "https://www.roughguides.com/germany/travel-tips/",
     "source_label_ko": "Rough Guides — Germany travel tips"
    },
    {
     "id": "de-3",
     "region_ko": "독일",
     "category": "쇼핑",
     "emoji": "🛍️",
     "title_ko": "일요일·공휴일은 상점이 거의 다 닫힘 — 토요일까지 장 보기",
     "body_ko": "독일은 일요일·공휴일에 대부분의 상점·마트가 문을 닫아요(Ladenschluss). 역 안 슈퍼·약국(Notdienst)·일부 빵집만 열어요. 토요일 저녁 전에 음식·생수를 사 두세요.",
     "source_url": "https://www.roughguides.com/germany/travel-tips/",
     "source_label_ko": "Rough Guides — Germany travel tips"
    },
    {
     "id": "de-4",
     "region_ko": "독일",
     "category": "결제·환경",
     "emoji": "♻️",
     "title_ko": "페트병·캔은 Pfand €0.25 — 슈퍼 반납기에서 현금 환급",
     "body_ko": "대부분의 페트병·캔에는 약 €0.25의 보증금(Pfand)이 붙어 있어요. 마신 뒤 쓰레기통에 버리지 말고 슈퍼의 반납기(reverse vending machine)에 넣으면 영수증으로 돌려받습니다. 수돗물은 마셔도 되지만 식당에서는 물을 따로 주문해야 합니다.",
     "source_url": "https://news.travel.orange.com/en/germany-travel-tips",
     "source_label_ko": "Orange Travel — Germany travel tips"
    }
   ],
   "one_line_phrases": [
    {
     "text": "Entschuldigung",
     "pron_ko": "엔트슐디궁",
     "ko": "실례합니다",
     "tip_ko": "점원·행인을 부를 때 쓰는 만능 말."
    },
    {
     "text": "Wie viel kostet das?",
     "pron_ko": "비 필 코스텟 다스",
     "ko": "얼마예요?",
     "tip_ko": "가격표가 없으면 이 한마디."
    },
    {
     "text": "Helfen Sie mir, bitte",
     "pron_ko": "헬펜 지 미어, 비테",
     "ko": "도와주세요",
     "tip_ko": "급하면 110(경찰)·112(구급·소방)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 3
   }
  },
  {
   "id": "vi",
   "lang": "vi",
   "lang_ko": "베트남어",
   "flag": "🇻🇳",
   "country_ko": "베트남",
   "region_ko": "베트남",
   "tts": "vi-VN",
   "hook_ko": "호치민 길 건너기, 멈추면 안 되는 이유 — 3초면 배웁니다",
   "summary_ko": "베트남 필수 앱 6개 · 113/114/115 · Grab · 45일 무비자 · 길 건너기",
   "emergency": {
    "lines": [
     {
      "label_ko": "경찰 (범죄 신고)",
      "number": "113",
      "number_digits": "113",
      "tel": "tel:113",
      "region_ko": "베트남",
      "note_ko": "대부분 베트남어 응대",
      "emoji": "🚨"
     },
     {
      "label_ko": "화재 신고",
      "number": "114",
      "number_digits": "114",
      "tel": "tel:114",
      "region_ko": "베트남",
      "note_ko": "베트남",
      "emoji": "🚨"
     },
     {
      "label_ko": "응급환자 (앰뷸런스)",
      "number": "115",
      "number_digits": "115",
      "tel": "tel:115",
      "region_ko": "베트남",
      "note_ko": "구급차 이용료가 발생할 수 있음",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "베트남",
     "label_ko": "주베트남 대한민국 대사관 (하노이)",
     "number": "+84-90-402-6126",
     "number_digits": "84904026126",
     "tel": "tel:+84904026126",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "tip_ko": "긴급번호는 대부분 베트남어로만 응대해요. 영어·한국어가 필요하면 영사콜센터(+82-2-3210-0404)나 대사관 긴급번호로 연락하세요.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/86/detail",
    "official_label_ko": "외교부 해외안전여행 — 베트남"
   },
   "apps": [
    {
     "id": "vi-grab",
     "name": "Grab",
     "name_ko": "그랩",
     "category": "ride",
     "emoji": "🟢",
     "region_ko": "베트남",
     "tagline_ko": "베트남 이동·배달 1순위 슈퍼앱",
     "why_ko": "차량·오토바이 호출, 음식 배달, 결제까지 한 앱에서. 요금이 미리 표시돼 택시 바가지를 피할 수 있어요.",
     "tips_ko": [
      "공항·호텔 주소를 정확히 입력하고, 기사 번호판을 확인한 뒤 탑승하세요.",
      "오토바이(GrabBike)는 헬멧이 필수예요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.grabtaxi.passenger",
      "ios": "https://apps.apple.com/app/id647268330",
      "web": "https://www.grab.com/vn/"
     }
    },
    {
     "id": "vi-green-sm",
     "name": "Green SM (Xanh SM)",
     "name_ko": "그린 SM (전기택시)",
     "category": "ride",
     "emoji": "🚕",
     "region_ko": "베트남",
     "tagline_ko": "베트남 전기택시 대표 앱 (구 Xanh SM)",
     "why_ko": "하노이·호치민·다낭 등에서 전기차 택시를 앱으로 호출. 요금 미리 확인·카드 결제가 돼요.",
     "tips_ko": [
      "택시 요금·거리·기사 이름을 앱에서 확인하세요.",
      "공항 도착 시 공식 승차장에서 호출하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.gsm.customer",
      "ios": "https://apps.apple.com/app/id6446425595",
      "web": "https://www.greensm.com/"
     }
    },
    {
     "id": "vi-be",
     "name": "be",
     "name_ko": "베 (be)",
     "category": "ride",
     "emoji": "🛵",
     "region_ko": "베트남",
     "tagline_ko": "베트남 토종 호출 앱 (오토바이·택시·배달)",
     "why_ko": "Grab과 함께 많이 쓰는 베트남 앱. 오토바이·차량·배달을 한 번에 부를 수 있어요.",
     "tips_ko": [
      "가입 시 베트남 번호가 필요할 수 있어 Grab을 함께 준비하세요.",
      "요금은 탑승 전에 앱에서 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=xyz.be.customer",
      "ios": "https://apps.apple.com/app/id1440565902",
      "web": "https://be.com.vn/"
     }
    },
    {
     "id": "vi-zalo",
     "name": "Zalo",
     "name_ko": "잘로",
     "category": "chat",
     "emoji": "💬",
     "region_ko": "베트남",
     "tagline_ko": "베트남 국민 메신저 — 숙소·가이드 연락 필수",
     "why_ko": "숙소·투어·기사와 연락할 때 WhatsApp보다 Zalo를 쓰는 경우가 많아요.",
     "tips_ko": [
      "호텔·가이드에게 Zalo 번호를 받아 두면 연락이 빨라요.",
      "QR 코드로 바로 친구 추가가 됩니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.zing.zalo",
      "ios": "https://apps.apple.com/app/id579523206",
      "web": "https://zalo.me/"
     }
    },
    {
     "id": "vi-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "베트남",
     "tagline_ko": "길찾기·맛집·Grab 주소 확인",
     "why_ko": "호치민·하노이 골목길·카페 위치를 찾을 때 필수. Grab 호출 전에 지도로 위치를 확인하세요.",
     "tips_ko": [
      "도로 사정이 자주 바뀌니 실시간 교통 정보를 확인하세요.",
      "호치민·하노이 공항 터미널(국내선/국제선)을 정확히 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "vi-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "베트남",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "베트남어 메뉴·표지판을 카메라로 번역하고, 음성 대화 모드로 시장에서 흥정할 때 써요.",
     "tips_ko": [
      "베트남어 오프라인 번역을 받아두세요.",
      "시장에서는 계산기로 숫자를 보여주며 흥정하면 편해요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "vi-1",
     "region_ko": "베트남",
     "category": "안전",
     "emoji": "🛵",
     "title_ko": "길 건너기: 멈추거나 뛰지 말고 일정한 속도로",
     "body_ko": "베트남 도시는 오토바이 물결이에요. 큰 차 사이로 일정한 속도로 천천히 걸어 건너면 오토바이가 피해 갑니다. 뛰거나 갑자기 멈추지 말고, 눈을 마주치며 상대 진행 방향을 예측하세요. 인도를 걷다가도 오토바이가 다니니 주의하세요.",
     "source_url": "https://vietnam.travel/",
     "source_label_ko": "Vietnam.travel — Official tourism"
    },
    {
     "id": "vi-2",
     "region_ko": "베트남",
     "category": "결제",
     "emoji": "💵",
     "title_ko": "현금이 기본 — 카드 결제엔 3~4% 수수료, Grab으로 바가지 예방",
     "body_ko": "시장·길거리 음식·소도시는 현금만 받아요. 중급 이상 식당·호텔은 카드가 되지만 결제 시 3~4% 수수료를 붙이는 곳도 있습니다. 베트남 동(VND)은 0이 많으니 지폐를 꼭 확인하고, 택시·오토바이는 Grab·Green SM으로 호출해 바가지를 피하세요.",
     "source_url": "https://vietnam.travel/",
     "source_label_ko": "Vietnam.travel — Official tourism"
    },
    {
     "id": "vi-3",
     "region_ko": "베트남",
     "category": "팁",
     "emoji": "💸",
     "title_ko": "팁은 원래 없음 — 관광지 10%·Grab은 올림·호텔은 5만~10만동",
     "body_ko": "베트남은 원래 팁 문화가 없지만 관광지에서는 관행이 생겼어요. 관광객용 식당은 10% 정도, Grab 요금은 올림, 호텔 하우스키핑은 하루 5만~10만 동이면 충분합니다. 가이드·기사에게는 하루 일정 끝에 조금 더 챙겨주세요.",
     "source_url": "https://heritagewanderlust.com/vietnam-travel-tips/",
     "source_label_ko": "Vietnam Travel Tips — 15 things to know"
    },
    {
     "id": "vi-4",
     "region_ko": "베트남",
     "category": "입국",
     "emoji": "🛂",
     "title_ko": "한국 여권은 45일 무비자 — 넘으면 e-비자(최대 90일)",
     "body_ko": "한국 여권 소지자는 최대 45일 무비자로 베트남에 체류할 수 있어요. 45일을 넘거나 여러 번 입국할 계획이면 e-비자를 받으세요. e-비자는 최대 90일, 단수 $25·복수 $50이며 온라인에서 신청합니다.",
     "source_url": "https://vietnamtourism.gov.vn/en/post/20844",
     "source_label_ko": "Vietnam Tourism — Understanding Viet Nam’s e-visa"
    }
   ],
   "one_line_phrases": [
    {
     "text": "Xin chào",
     "pron_ko": "신 짜오",
     "ko": "안녕하세요",
     "tip_ko": "누구에게나 통하는 기본 인사."
    },
    {
     "text": "Bao nhiêu tiền?",
     "pron_ko": "바오 니에우 띠엔",
     "ko": "얼마예요?",
     "tip_ko": "시장에서 흥정할 때 이 한마디."
    },
    {
     "text": "Giúp tôi với",
     "pron_ko": "줍 또이 버이",
     "ko": "도와주세요",
     "tip_ko": "급하면 113(경찰)·115(구급)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 3
   }
  },
  {
   "id": "th",
   "lang": "th",
   "lang_ko": "태국어",
   "flag": "🇹🇭",
   "country_ko": "태국",
   "region_ko": "태국",
   "tts": "th-TH",
   "hook_ko": "사원에 반바지·민소매는 퇴짜 — 태국에서 절대 하면 안 되는 것",
   "summary_ko": "태국 필수 앱 6개 · 191/1155/1669 · 왕실·사원 예절 · Rabbit 카드 · 팁 20~50밧",
   "emergency": {
    "lines": [
     {
      "label_ko": "경찰 (방콕 기동경찰·사건사고)",
      "number": "191",
      "number_digits": "191",
      "tel": "tel:191",
      "region_ko": "태국",
      "note_ko": "방콕 등 사건·사고",
      "emoji": "🚨"
     },
     {
      "label_ko": "관광경찰 (Tourist Police)",
      "number": "1155",
      "number_digits": "1155",
      "tel": "tel:1155",
      "region_ko": "태국",
      "note_ko": "영어·한국어 응대 · 24시간",
      "emoji": "🚨"
     },
     {
      "label_ko": "응급환자 (의료 응급)",
      "number": "1669",
      "number_digits": "1669",
      "tel": "tel:1669",
      "region_ko": "태국",
      "note_ko": "태국 응급의료",
      "emoji": "🚨"
     },
     {
      "label_ko": "소방·화재",
      "number": "199",
      "number_digits": "199",
      "tel": "tel:199",
      "region_ko": "태국",
      "note_ko": "화재·구조",
      "emoji": "🚨"
     },
     {
      "label_ko": "고속도로 경찰",
      "number": "1193",
      "number_digits": "1193",
      "tel": "tel:1193",
      "region_ko": "태국",
      "note_ko": "고속도로·국도 사건사고",
      "emoji": "🚨"
     },
     {
      "label_ko": "택시 등 대중교통 피해 신고",
      "number": "1197",
      "number_digits": "1197",
      "tel": "tel:1197",
      "region_ko": "태국",
      "note_ko": "택시·대중교통 불편 신고",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "태국",
     "label_ko": "주태국 대한민국 대사관 (방콕)",
     "number": "+66-81-914-5803",
     "number_digits": "66819145803",
     "tel": "tel:+66819145803",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "tip_ko": "사건·사고는 191, 관광 관련 도움은 관광경찰 1155(영어·한국어, 24시간)가 가장 편해요. 응급환자는 1669. ‘Thailand Tourist Police’ 앱도 한국어를 지원합니다.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/260/detail",
    "official_label_ko": "외교부 해외안전여행 — 태국"
   },
   "apps": [
    {
     "id": "th-grab",
     "name": "Grab",
     "name_ko": "그랩",
     "category": "ride",
     "emoji": "🟢",
     "region_ko": "태국",
     "tagline_ko": "방콕·푸껫·치앙마이 호출·배달 1순위",
     "why_ko": "택시·오토바이 호출과 음식 배달까지 한 앱에서. 요금이 미리 표시돼 바가지를 피할 수 있어요.",
     "tips_ko": [
      "택시 미터가 아니라 앱에 표시된 요금으로 결제됩니다.",
      "공항 승차 위치를 앱에서 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.grabtaxi.passenger",
      "ios": "https://apps.apple.com/app/id647268330",
      "web": "https://www.grab.com/th/"
     }
    },
    {
     "id": "th-bolt",
     "name": "Bolt",
     "name_ko": "볼트",
     "category": "ride",
     "emoji": "⚡",
     "region_ko": "태국",
     "tagline_ko": "태국에서도 쓰는 호출 앱 — Grab과 요금 비교",
     "why_ko": "방콕·푸껫·치앙마이 등에서 택시·오토바이 호출. Grab과 번갈아 비교하면 더 저렴할 때가 있어요.",
     "tips_ko": [
      "앱 요금을 미리 확인하고, 탑승 전 번호판을 확인하세요.",
      "현금 결제와 카드 결제 옵션을 모두 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=ee.mtakso.client",
      "ios": "https://apps.apple.com/app/id675033630",
      "web": "https://bolt.eu/"
     }
    },
    {
     "id": "th-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "태국",
     "tagline_ko": "도보·BTS·MRT·버스 길찾기",
     "why_ko": "방콕 BTS·MRT·버스 노선과 도보 경로를 확인해요. 더운 날 도보 시간을 미리 보세요.",
     "tips_ko": [
      "BTS·MRT 환승역(시암 등)을 미리 파악하세요.",
      "택시를 부를 때 지도 핀을 보여주면 확실합니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "th-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "태국",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "태국어 메뉴·표지판을 카메라로 번역하고 음성 모드로 주문할 때 써요.",
     "tips_ko": [
      "태국어 오프라인 번역을 미리 받아두세요.",
      "매운맛 조절은 ‘ไม่เผ็ด’(마이 펫, 안 맵게) 문장을 저장해 두세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    },
    {
     "id": "th-line",
     "name": "LINE",
     "name_ko": "라인",
     "category": "chat",
     "emoji": "💬",
     "region_ko": "태국",
     "tagline_ko": "태국 국민 메신저 — 숙소·가이드·배달 연락",
     "why_ko": "태국은 LINE 사용률이 높아요. 숙소·투어 가이드와 연락하거나 LINE MAN 주문에 LINE 계정이 쓰입니다.",
     "tips_ko": [
      "LINE 계정으로 LINE MAN에 바로 로그인할 수 있어요.",
      "호텔·가이드 LINE ID를 저장해 두세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=jp.naver.line.android",
      "ios": "https://apps.apple.com/app/id443904275",
      "web": "https://line.me/"
     }
    },
    {
     "id": "th-line-man",
     "name": "LINE MAN",
     "name_ko": "라인맨",
     "category": "delivery",
     "emoji": "🛵",
     "region_ko": "태국",
     "tagline_ko": "태국 음식 배달·장보기·택시 (LINE 연동)",
     "why_ko": "태국의 대표 배달 앱. 음식·장보기·택시·심부름까지 한 번에 주문할 수 있어요.",
     "tips_ko": [
      "LINE 계정으로 로그인해야 사용할 수 있어요.",
      "배달 주소에 콘도 이름·층·호수를 정확히 적어주세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.linecorp.linemanth",
      "ios": "https://apps.apple.com/app/id1076238296",
      "web": "https://lineman.line.me/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "th-1",
     "region_ko": "태국",
     "category": "매너",
     "emoji": "👑",
     "title_ko": "왕실·국가·종교는 최고 존엄 — 농담·비판은 법적 처벌 대상",
     "body_ko": "왕실을 비방하거나 모욕하는 것은 불경죄로 최대 15년의 징역형까지 가능해요. 온라인 게시글·댓글도 포함됩니다. 영화관에서 왕실 찬가가 나오면 기립하고, 공용 방송으로 국가 제창이 나오면 멈춰 서세요. 국왕 초상이 그려진 지폐·동전은 절대 밟지 마세요.",
     "source_url": "https://thailand.go.th/public/useful-information-detail/009_151",
     "source_label_ko": "Thailand.go.th — Do’s and Don’ts in Thailand"
    },
    {
     "id": "th-2",
     "region_ko": "태국",
     "category": "매너",
     "emoji": "🛕",
     "title_ko": "사원 복장: 어깨·무릎 가리기 + 신발 벗기 — 머리·발 예절",
     "body_ko": "사원·종교 유적에서는 어깨와 무릎을 덮는 옷을 입고 신발을 벗어야 해요(모자·선글라스도 벗기). 사람의 머리를 만지거나 발로 사람·불상을 가리키는 것은 큰 실례입니다. 여성은 승려의 몸이나 가사에 닿지 않도록 주의하세요.",
     "source_url": "https://thailand.go.th/public/useful-information-detail/009_151",
     "source_label_ko": "Thailand.go.th — Do’s and Don’ts in Thailand"
    },
    {
     "id": "th-3",
     "region_ko": "태국",
     "category": "팁",
     "emoji": "💸",
     "title_ko": "팁은 20~50밧 — 계산서에 10% 봉사료 있으면 추가 없음",
     "body_ko": "태국은 팁이 의무가 아니에요. 중급 이상 식당은 10% 봉사료(service charge)가 이미 붙는 경우가 많으니 계산서를 확인하세요. 없으면 20~50밧 또는 5~10%, 마사지는 50~100밧이 기준입니다. 택시는 미터 요금을 올림(예: 93밧 → 100밧).",
     "source_url": "https://www.thethailandguides.com/practical/tipping-in-thailand/",
     "source_label_ko": "The Thailand Guides — Tipping in Thailand"
    },
    {
     "id": "th-4",
     "region_ko": "태국",
     "category": "교통",
     "emoji": "🚇",
     "title_ko": "방콕 BTS는 Rabbit 카드(200밧), MRT는 별도 — 공항철도도 따로",
     "body_ko": "방콕 BTS 스카이트레인은 Rabbit 카드(발급 100밧 + 충전 100밧 = 200밧)를 BTS 매표소에서 사서 타면 줄을 안 서도 돼요. Rabbit 카드는 BRT·MRT 옐로/핑크 라인·짜오프라야 익스프레스 보트에서도 쓰이고, MRT 블루/퍼플 라인은 별도 카드나 컨택리스 Visa/Mastercard가 필요해요. 공항철도(ARL)는 별도 승차권입니다.",
     "source_url": "https://rabbit.co.th/customer-support/",
     "source_label_ko": "Rabbit Card — FAQ (공식)"
    }
   ],
   "one_line_phrases": [
    {
     "text": "สวัสดีครับ / ค่ะ",
     "pron_ko": "사왓디 캅 / 카",
     "ko": "안녕하세요",
     "tip_ko": "남성은 캅, 여성은 카를 붙여요."
    },
    {
     "text": "เท่าไหร่ครับ / คะ",
     "pron_ko": "타오라이 캅 / 카",
     "ko": "얼마예요?",
     "tip_ko": "시장·노점에서 가격을 물을 때."
    },
    {
     "text": "ช่วยด้วยครับ / ค่ะ",
     "pron_ko": "추아이 두아이 캅 / 카",
     "ko": "도와주세요",
     "tip_ko": "급하면 191(경찰)·1155(관광경찰)·1669(구급)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 6
   }
  },
  {
   "id": "id",
   "lang": "id",
   "lang_ko": "인도네시아어",
   "flag": "🇮🇩",
   "country_ko": "인도네시아(발리)",
   "region_ko": "인도네시아 · 발리",
   "tts": "id-ID",
   "hook_ko": "발리 입국 전 15만 루피아 관광세부터 — 모르면 입장 거부될 수 있어요",
   "summary_ko": "인도네시아·발리 필수 앱 6개 · 110/113/118 · 발리 관광세 · 사원 사롱",
   "emergency": {
    "lines": [
     {
      "label_ko": "경찰 (범죄 신고)",
      "number": "110",
      "number_digits": "110",
      "tel": "tel:110",
      "region_ko": "인도네시아",
      "note_ko": "긴급 시 112(휴대폰)도 가능",
      "emoji": "🚨"
     },
     {
      "label_ko": "화재 신고",
      "number": "113",
      "number_digits": "113",
      "tel": "tel:113",
      "region_ko": "인도네시아",
      "note_ko": "인도네시아",
      "emoji": "🚨"
     },
     {
      "label_ko": "구급차 호출",
      "number": "118",
      "number_digits": "118",
      "tel": "tel:118",
      "region_ko": "인도네시아",
      "note_ko": "구급차",
      "emoji": "🚨"
     },
     {
      "label_ko": "구급차 호출 (통합)",
      "number": "119",
      "number_digits": "119",
      "tel": "tel:119",
      "region_ko": "인도네시아",
      "note_ko": "구급차",
      "emoji": "🚨"
     },
     {
      "label_ko": "전화번호 안내",
      "number": "108",
      "number_digits": "108",
      "tel": "tel:108",
      "region_ko": "인도네시아",
      "note_ko": "인도네시아",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "인도네시아",
     "label_ko": "주인도네시아 대한민국 대사관 (자카르타)",
     "number": "+62-811-852-446",
     "number_digits": "62811852446",
     "tel": "tel:+62811852446",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "embassy_alt": {
     "emoji": "🏛️",
     "region_ko": "인도네시아(발리)",
     "label_ko": "주발리 대한민국 영사출장소 (발리)",
     "number": "+62-361-958-8040",
     "number_digits": "623619588040",
     "tel": "tel:+623619588040",
     "note_ko": "근무시간 중 대표번호 · 긴급 시 영사콜센터(+82-2-3210-0404)"
    },
    "tip_ko": "인도네시아는 경찰 110, 화재 113, 구급차 118·119입니다. 발리에서는 영사콜센터(+82-2-3210-0404) 또는 발리 영사출장소(+62-361-958-8040, 근무시간)로 연락하세요.",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/181/detail",
    "official_label_ko": "외교부 해외안전여행 — 인도네시아"
   },
   "apps": [
    {
     "id": "id-gojek",
     "name": "Gojek",
     "name_ko": "고젝",
     "category": "ride",
     "emoji": "🟢",
     "region_ko": "인도네시아",
     "tagline_ko": "오토바이·차량 호출·배달·결제 슈퍼앱",
     "why_ko": "인도네시아에서 Grab과 함께 양대 호출 앱. 오토바이(GoRide)·차량(GoCar)·음식(GoFood)까지 한 번에.",
     "tips_ko": [
      "오토바이 호출은 헬멧을 꼭 쓰세요.",
      "GoPay 결제는 현지 계좌가 필요할 수 있어 카드·현금 옵션을 함께 준비하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.gojek.app",
      "ios": "https://apps.apple.com/app/id944875099",
      "web": "https://www.gojek.com/"
     }
    },
    {
     "id": "id-grab",
     "name": "Grab",
     "name_ko": "그랩",
     "category": "ride",
     "emoji": "🚕",
     "region_ko": "인도네시아",
     "tagline_ko": "발리·자카르타 호출·배달 (카드 결제)",
     "why_ko": "발리에서도 Grab 차량·오토바이·배달이 널리 쓰여요. 해외 카드 결제가 돼요.",
     "tips_ko": [
      "발리 일부 지역은 Grab 승차가 제한될 수 있어 Gojek과 둘 다 깔아두세요.",
      "택시 기사가 ‘미터기 안 켜요’라고 하면 앱 호출을 이용하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.grabtaxi.passenger",
      "ios": "https://apps.apple.com/app/id647268330",
      "web": "https://www.grab.com/id/"
     }
    },
    {
     "id": "id-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "인도네시아",
     "tagline_ko": "발리·자카르타 길찾기·맛집",
     "why_ko": "발리 골목길·사원·식당 위치를 찾을 때 필수. 교통 체증이 심하니 이동 시간을 여유 있게 잡으세요.",
     "tips_ko": [
      "발리 남부(꾸따·스미냑·창구)는 저녁 시간대 교통이 막혀요.",
      "가게 영업시간은 지도 정보를 넘겨 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "id-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "인도네시아",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "인도네시아어(바하사 인도네시아) 메뉴·표지판을 카메라로 번역하고 음성 대화로 주문하세요.",
     "tips_ko": [
      "인도네시아어 오프라인 번역을 미리 받아두세요.",
      "발리 사원 안내판은 영어가 함께 적힌 경우도 많아요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    },
    {
     "id": "id-traveloka",
     "name": "Traveloka",
     "name_ko": "트래블로카",
     "category": "trip",
     "emoji": "🎟️",
     "region_ko": "인도네시아",
     "tagline_ko": "인도네시아 국민 여행 앱 — 항공·호텔·공항철도·액티비티",
     "why_ko": "인도네시아 국내선 항공권·호텔·공항철도 티켓·투어를 한 번에 예약하는 앱.",
     "tips_ko": [
      "국내선 항공권은 예약 후 여권 이름을 정확히 확인하세요.",
      "공항철도·기차 티켓도 앱에서 QR로 발권됩니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.traveloka.android",
      "ios": "https://apps.apple.com/app/id898244857",
      "web": "https://www.traveloka.com/"
     }
    },
    {
     "id": "id-love-bali",
     "name": "Love Bali",
     "name_ko": "러브 발리",
     "category": "trip",
     "emoji": "🎫",
     "region_ko": "인도네시아(발리)",
     "tagline_ko": "발리 관광세 150,000루피아 공식 결제 앱",
     "why_ko": "발리주 정부 공식 앱. 외국인 관광객 1인 15만 루피아 관광세를 앱·홈페이지에서 결제하고 QR 바우처를 이메일로 받아요.",
     "tips_ko": [
      "출발 전에 미리 결제해 QR 바우처를 휴대폰에 저장하세요.",
      "결제하지 않으면 관광지 입장을 거부당할 수 있어요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=baliprov.diskominfos.lovebali",
      "ios": "https://apps.apple.com/app/id1549605804",
      "web": "https://lovebali.baliprov.go.id/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "id-1",
     "region_ko": "인도네시아(발리)",
     "category": "관광세",
     "emoji": "🎫",
     "title_ko": "발리 관광세 150,000루피아 — 공식 ‘Love Bali’에서 미리 결제",
     "body_ko": "2024년 2월 14일부터 발리를 찾는 외국인 관광객은 1인 150,000루피아의 관광세를 냅니다. 2025년 7월 1일 개정으로 발리에 입국할 때마다 부과돼요. 공식 Love Bali 웹사이트(lovebali.baliprov.go.id)나 앱에서 카드·계좌이체·QRIS로 결제하고, 이메일로 받은 QR 바우처를 저장해 두세요. 미결제 시 관광지 입장이 거부될 수 있어요.",
     "source_url": "https://lovebali.baliprov.go.id/",
     "source_label_ko": "Love Bali — 발리주 정부 공식"
    },
    {
     "id": "id-2",
     "region_ko": "인도네시아(발리)",
     "category": "매너",
     "emoji": "🛕",
     "title_ko": "사원에서는 사롱+세시, 어깨·무릎 가리기 — 제물(깐앙 사리)은 밟지 않기",
     "body_ko": "발리 사원에서는 남녀노소 사롱(허리 감는 천)과 세시(허리띠)를 입고 어깨와 무릎을 가려야 해요. 대부분 사원 입구에서 빌려주지만 작은 마을 사원은 없을 수 있어요. 길거리의 제물(깐앙 사리)과 사원 제단은 밟거나 치우지 말고, 사람의 머리는 만지지 말고, 물건을 주고받을 때는 오른손을 쓰세요.",
     "source_url": "https://sita.badungkab.go.id/en/news/mandatory-guide-for-foreign-tourists-in-bali-dos-donts",
     "source_label_ko": "Badung Regency — Bali Do’s & Don’ts for Foreign Tourists"
    },
    {
     "id": "id-3",
     "region_ko": "인도네시아(발리)",
     "category": "결제",
     "emoji": "💸",
     "title_ko": "계산서 ‘++’는 세금 10%+서비스 5~11% — 팁은 선택",
     "body_ko": "발리 식당 계산서에는 지역세(보통 10%)와 서비스 요금(5~11%)이 ‘++’로 함께 붙는 경우가 많아요. 메뉴 가격보다 20% 정도 더 나올 수 있으니 미리 확인하세요. 팁은 의무가 아니고 서비스 요금이 없을 때 소액(10% 정도)을 남기면 됩니다.",
     "source_url": "https://balipajak.com/bali-restaurant-tax-service-charge/",
     "source_label_ko": "Bali Pajak — Restaurant tax and service charge"
    },
    {
     "id": "id-4",
     "region_ko": "인도네시아(발리)",
     "category": "안전",
     "emoji": "🚗",
     "title_ko": "발리는 좌측 통행 — Grab·Gojek 호출, 생수를 드세요",
     "body_ko": "인도네시아는 좌측 통행이고 발리 오토바이·차량이 많아요. 렌터카·오토바이는 국제운전면허와 헬멧이 필수이며, 교통사고·바가지 예방을 위해 Grab·Gojek 호출을 이용하세요. 수돗물은 마시지 말고 생수를 드세요.",
     "source_url": "https://www.indonesia.travel/gb/en/general-information/staying-safe-in-indonesia",
     "source_label_ko": "Indonesia Travel — Staying Safe in Indonesia"
    }
   ],
   "one_line_phrases": [
    {
     "text": "Permisi",
     "pron_ko": "퍼르미시",
     "ko": "실례합니다 / 죄송합니다",
     "tip_ko": "점원·행인을 지나갈 때 쓰는 예의 표현."
    },
    {
     "text": "Berapa harganya?",
     "pron_ko": "브라파 하르가냐",
     "ko": "얼마예요?",
     "tip_ko": "시장·가게에서 가격을 물을 때."
    },
    {
     "text": "Tolong saya",
     "pron_ko": "똘롱 사야",
     "ko": "도와주세요",
     "tip_ko": "급하면 110(경찰)·118/119(구급)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 5
   }
  },
  {
   "id": "pt",
   "lang": "pt",
   "lang_ko": "포르투갈어",
   "flag": "🇧🇷",
   "flag_alt": "🇵🇹",
   "country_ko": "브라질 · 포르투갈",
   "region_ko": "브라질 · 포르투갈 (포르투갈어권)",
   "tts": "pt-BR",
   "hook_ko": "브라질 계산서 10% 봉사료는 의무가 아니에요 — 빼달라고 말하는 법",
   "summary_ko": "브라질·포르투갈 필수 앱 6개 · 190/192/193·112 · 10% 봉사료 · 쿠베르트 · 나베간치",
   "emergency": {
    "lines": [
     {
      "label_ko": "경찰 (범죄 신고)",
      "number": "190",
      "number_digits": "190",
      "tel": "tel:190",
      "region_ko": "브라질",
      "note_ko": "브라질 군경찰",
      "emoji": "🚨"
     },
     {
      "label_ko": "응급의료 (SAMU)",
      "number": "192",
      "number_digits": "192",
      "tel": "tel:192",
      "region_ko": "브라질",
      "note_ko": "브라질 구급차",
      "emoji": "🚨"
     },
     {
      "label_ko": "소방 (Bombeiros)",
      "number": "193",
      "number_digits": "193",
      "tel": "tel:193",
      "region_ko": "브라질",
      "note_ko": "화재·구조",
      "emoji": "🚨"
     },
     {
      "label_ko": "대형사고",
      "number": "199",
      "number_digits": "199",
      "tel": "tel:199",
      "region_ko": "브라질",
      "note_ko": "브라질 대형사고",
      "emoji": "🚨"
     },
     {
      "label_ko": "통합 긴급전화 (경찰·소방·구급)",
      "number": "112",
      "number_digits": "112",
      "tel": "tel:112",
      "region_ko": "포르투갈",
      "note_ko": "포르투갈 통합 긴급",
      "emoji": "🚨"
     },
     {
      "label_ko": "의료 핫라인 (SNS 24)",
      "number": "808 24 24 24",
      "number_digits": "808242424",
      "tel": "tel:808242424",
      "region_ko": "포르투갈",
      "note_ko": "포르투갈 건강 상담",
      "emoji": "🚨"
     }
    ],
    "consular": {
     "id": "consular",
     "emoji": "🇰🇷",
     "label_ko": "한국 영사콜센터 (영사안전콜센터 · 24시간)",
     "number": "+82-2-3210-0404",
     "number_digits": "82232100404",
     "tel": "tel:+82232100404",
     "note_ko": "해외 어디서나 24시간 한국어로 영사 도움·통역 연결. 유료 통화(영사콜센터 앱 사용 시 무료).",
     "official_url": "https://www.0404.go.kr/main/mainPage",
     "official_label_ko": "외교부 해외안전여행(0404.go.kr)"
    },
    "embassy": {
     "emoji": "🏛️",
     "region_ko": "브라질",
     "label_ko": "주브라질 대한민국 대사관 (브라질리아)",
     "number": "+55-61-99658-2421",
     "number_digits": "5561996582421",
     "tel": "tel:+5561996582421",
     "note_ko": "사건사고 등 긴급상황 시 24시간"
    },
    "embassy_alt": {
     "emoji": "🏛️",
     "region_ko": "포르투갈",
     "label_ko": "주포르투갈 대한민국 대사관 (리스본)",
     "number": "+351-21-793-7200",
     "number_digits": "351217937200",
     "tel": "tel:+351217937200",
     "note_ko": "평일 09:00~12:30, 13:30~17:00 · 근무시간 외에는 영사콜센터(+82-2-3210-0404)"
    },
    "tip_ko": "브라질은 190(경찰)·192(구급)·193(소방), 포르투갈은 112 통합 긴급전화입니다. 포르투갈 의료 상담은 808 24 24 24(SNS 24).",
    "official_url": "https://www.0404.go.kr/ntnSafetyInfo/104/detail",
    "official_label_ko": "외교부 해외안전여행 — 브라질",
    "official_url_alt": "https://www.0404.go.kr/ntnSafetyInfo/244/detail",
    "official_label_alt_ko": "외교부 해외안전여행 — 포르투갈"
   },
   "apps": [
    {
     "id": "pt-google-maps",
     "name": "Google Maps",
     "name_ko": "구글 지도",
     "category": "map",
     "emoji": "🗺️",
     "region_ko": "브라질·포르투갈",
     "tagline_ko": "도보·대중교통·택시 길찾기",
     "why_ko": "상파울루·리우·리스본·포르투 모두 Google Maps 대중교통·도보 안내가 잘 맞아요.",
     "tips_ko": [
      "리우·상파울루는 야간에 큰길 중심 경로를 선택하세요.",
      "리스본은 언덕이 많아 도보 시간이 생각보다 오래 걸려요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.maps",
      "ios": "https://apps.apple.com/app/id585027354",
      "web": "https://www.google.com/maps"
     }
    },
    {
     "id": "pt-uber",
     "name": "Uber",
     "name_ko": "우버",
     "category": "ride",
     "emoji": "🚗",
     "region_ko": "브라질·포르투갈",
     "tagline_ko": "공항·시내 이동 기본 호출 앱",
     "why_ko": "브라질·포르투갈 모두 우버가 널리 쓰이고 카드 결제가 됩니다. 공항에서는 지정 승차 구역을 확인하세요.",
     "tips_ko": [
      "브라질 공항 출구에서 ‘택시’ 권유는 공식 부스인지 확인하세요.",
      "포르투갈은 Bolt와 요금을 비교해 보세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.ubercab",
      "ios": "https://apps.apple.com/app/id368677368",
      "web": "https://www.uber.com/"
     }
    },
    {
     "id": "pt-99",
     "name": "99",
     "name_ko": "나인티나인 (99)",
     "category": "ride",
     "emoji": "🚕",
     "region_ko": "브라질",
     "tagline_ko": "브라질 대표 호출 앱 (차량·오토바이·배달)",
     "why_ko": "브라질에서 우버와 함께 가장 많이 쓰는 호출 앱. 차량·오토바이·배달·결제까지 한 번에 됩니다.",
     "tips_ko": [
      "앱에 표시된 번호판·기사 이름을 확인하고 탑승하세요.",
      "요금은 탑승 전에 앱에서 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.taxis99",
      "ios": "https://apps.apple.com/app/id553663691",
      "web": "https://99app.com/"
     }
    },
    {
     "id": "pt-ifood",
     "name": "iFood",
     "name_ko": "아이푸드",
     "category": "delivery",
     "emoji": "🛵",
     "region_ko": "브라질",
     "tagline_ko": "브라질 1위 음식·장보기 배달 앱",
     "why_ko": "브라질에서 음식·마트·약국 배달을 한 번에. 포르투갈에서는 Glovo·Uber Eats를 쓰세요.",
     "tips_ko": [
      "배달 주소에 건물·호수·문 앞 지시를 적어주세요.",
      "결제 전 앱에 저장한 카드가 해외 결제 가능한지 확인하세요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=br.com.brainweb.ifood",
      "ios": "https://apps.apple.com/br/app/id483017239",
      "web": "https://www.ifood.com.br/"
     }
    },
    {
     "id": "pt-bolt",
     "name": "Bolt",
     "name_ko": "볼트",
     "category": "ride",
     "emoji": "⚡",
     "region_ko": "포르투갈",
     "tagline_ko": "포르투갈에서 우버와 함께 쓰는 호출 앱",
     "why_ko": "리스본·포르투에서 택시·오토바이 호출. 우버와 번갈아 요금을 비교하면 이득이에요.",
     "tips_ko": [
      "포르투 공항 승차 위치는 앱 안내를 따라가세요.",
      "요금은 앱에 표시된 금액으로 결제됩니다."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=ee.mtakso.client",
      "ios": "https://apps.apple.com/app/id675033630",
      "web": "https://bolt.eu/"
     }
    },
    {
     "id": "pt-google-translate",
     "name": "Google Translate",
     "name_ko": "구글 번역",
     "category": "translate",
     "emoji": "🔤",
     "region_ko": "브라질·포르투갈",
     "tagline_ko": "메뉴·표지판·회화 번역",
     "why_ko": "브라질 포르투갈어와 포르투갈 포르투갈어 억양 차이가 커서 번역 앱이 유용해요.",
     "tips_ko": [
      "‘포르투갈어’ 오프라인 번역을 미리 받아두세요.",
      "브라질에서는 숫자·가격을 화면으로 보여주며 확인하면 실수가 줄어요."
     ],
     "links": {
      "play": "https://play.google.com/store/apps/details?id=com.google.android.apps.translate",
      "ios": "https://apps.apple.com/app/id414706506",
      "web": "https://translate.google.com/"
     }
    }
   ],
   "culture_rules": [
    {
     "id": "pt-1",
     "region_ko": "브라질",
     "category": "팁",
     "emoji": "🍽️",
     "title_ko": "브라질 계산서 10% 봉사료는 선택 — 원하면 빼달라고 말해도 됩니다",
     "body_ko": "브라질 식당·바 계산서에는 보통 10%의 봉사료(service charge)가 붙지만, 법적으로 선택 사항이에요. 서비스가 불만족스러우면 직원에게 정중히 ‘빼달라’고 말하면 됩니다(일부 상파울루 식당은 12%를 받기도 해요). 포르투갈은 팁이 의무가 아니고, 잘한 경우 5~10% 또는 올림이면 충분합니다.",
     "source_url": "https://www.visitbrasil.com/en/info/taxes-and-tips/",
     "source_label_ko": "Visit Brasil — Taxes and Tips"
    },
    {
     "id": "pt-2",
     "region_ko": "포르투갈",
     "category": "결제",
     "emoji": "🍞",
     "title_ko": "포르투갈 ‘쿠베르트’ — 테이블의 빵·올리브는 유료!",
     "body_ko": "포르투갈 전통 식당에서 식탁에 먼저 놓아주는 빵·버터·올리브(쿠베르트, couvert)는 무료가 아니라 1인 €2~5 정도가 계산서에 붙어요. 먹지 않으려면 ‘Não, obrigado’(노 옹브리가두)라고 말하며 치워 달라고 하세요. 먹는 만큼만 지불하면 됩니다.",
     "source_url": "https://portugalpaths.com/common-mistakes-tourists-make-in-portugal-and-how-to-avoid-them/",
     "source_label_ko": "Portugal Paths — Common mistakes tourists make in Portugal"
    },
    {
     "id": "pt-3",
     "region_ko": "포르투갈",
     "category": "교통",
     "emoji": "🚇",
     "title_ko": "리스본은 ‘나베간치(navegante)’ 카드 €0.50 — 충전해 지하철·트램·버스",
     "body_ko": "리스본 지하철·트램·버스·페리는 ‘navegante occasional’ 카드(€0.50)를 사서 충전(zapping)하거나 24시간권(€7.00)을 올려 타면 편해요. 1회 €1.85(2025년 기준). 포르투는 Andante 카드를 씁니다. 카드는 한 사람만 사용할 수 있어요.",
     "source_url": "https://www.metrolisboa.pt/en/buy/viva-viagem-card/",
     "source_label_ko": "Metropolitano de Lisboa — navegante occasional card"
    },
    {
     "id": "pt-4",
     "region_ko": "브라질",
     "category": "안전",
     "emoji": "📱",
     "title_ko": "브라질에서는 휴대폰을 눈에 띄지 않게 — 190·192·193",
     "body_ko": "리우·상파울루 등 대도시에서는 거리에서 휴대폰을 꺼내는 순간 날치기·소매치기 표적이 되기 쉬워요. 가방은 앞쪽에, 귀금속·고가 시계는 두지 말고, 택시는 공식 택시나 99·우버 같은 호출 앱을 이용하세요. 강도를 만나면 저항하지 말고 물건을 넘기세요.",
     "source_url": "https://www.gov.uk/foreign-travel-advice/brazil/safety-and-security",
     "source_label_ko": "GOV.UK — Brazil safety and security"
    }
   ],
   "one_line_phrases": [
    {
     "text": "Com licença",
     "pron_ko": "콩 리센사",
     "ko": "실례합니다",
     "tip_ko": "점원·행인을 지나갈 때, 말을 걸 때 쓰는 예의 표현."
    },
    {
     "text": "Quanto custa?",
     "pron_ko": "꽌뚜 꾸스따",
     "ko": "얼마예요?",
     "tip_ko": "브라질·포르투갈 공통으로 통합니다."
    },
    {
     "text": "Por favor, me ajude",
     "pron_ko": "뽀르 파보르, 미 아주지",
     "ko": "도와주세요",
     "tip_ko": "급하면 190(브라질 경찰)·192(구급)·112(포르투갈)."
    }
   ],
   "counts": {
    "apps": 6,
    "culture_rules": 4,
    "one_line_phrases": 3,
    "emergency_lines": 6
   }
  }
 ],
 "counts": {
  "countries": 10,
  "apps_total": 60,
  "culture_rules_total": 40,
  "phrases_total": 30,
  "emergency_lines_total": 45
 },
 "verification": {
  "checked_on": "2026-12-27",
  "urls_checked": 165,
  "url_check_method_ko": "JSON 안의 모든 http(s) URL 165개를 2026-12-27에 HTTP 요청으로 확인 — 공식 스토어/사이트 전부 응답(일부 사이트는 봇 차단 403/429지만 브라우저 접속 정상).",
  "consular_source_ko": "외교부 해외안전여행(0404.go.kr) 국가·지역별 정보 — 영사안전콜센터 +82-2-3210-0404, 대사관 긴급연락처, 주재국 신고번호",
  "emergency_sources_ko": "0404.go.kr 국가별 페이지 + 각국 정부·공공 공식 페이지(GOV.UK, Service-Public.fr, Thailand.go.th, indonesia.travel, Vietnam Tourism, CRTM, Metropolitano de Lisboa, Love Bali 등)",
  "app_link_rule_ko": "Google Play / App Store / 공식 사이트만 — 제휴(어필리에이트) 파라미터 0건",
  "constraints_ko": "repos/malpop-kr-web 저장소는 수정·푸시하지 않음(통합 배포는 별도 작업)."
 }
};
