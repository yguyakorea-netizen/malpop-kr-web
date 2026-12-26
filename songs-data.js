/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🎵 리듬 학습곡 10곡 데이터 (v2.0 · 2026-12-27)
   · 영어 4곡 · 일본어 3곡 · 중국어 3곡 — 25~30초 MP3 (assets/songs/)
   · 가사는 data-en.js / data-ja.js / data-zh.js 의 실제 문장만 사용
   · 파일명: kr-song-01-en-cafe.mp3 … kr-song-10-zh-taxi.mp3
   ═════════════════════════════════════════════════════════════ */
window.MALPOP_SONGS = (function () {
  'use strict';
  var tracks = [
    {
      no: 1, id: 'kr-song-01', lang: 'en', flag: '🇺🇸', langKo: '영어', tts: 'en-US',
      emoji: '☕', theme: '카페 주문', themeEn: 'Cafe Ordering', title: 'Two, Please!',
      desc: '자리 잡기 → 주문 → 포장 → 계산',
      file: 'assets/songs/kr-song-01-en-cafe.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: 'Hi, table for two, please.', ko: '안녕하세요, 두 명 자리 부탁해요.' },
        { s: 'verse', t: 'Could I get an iced americano, please?', ko: '아이스 아메리카노 한 잔 주세요.' },
        { s: 'verse', t: 'Could I get this to go?', ko: '이거 포장해 주시겠어요?' },
        { s: 'chorus', t: 'For here or to go?', ko: '여기서 드세요, 포장이세요?' },
        { s: 'chorus', t: 'Could we get the check, please?', ko: '계산서 주시겠어요?' }
      ]
    },
    {
      no: 2, id: 'kr-song-02', lang: 'en', flag: '🇺🇸', langKo: '영어', tts: 'en-US',
      emoji: '✈️', theme: '공항 체크인', themeEn: 'Airport Check-in', title: 'Aisle Seat, Please',
      desc: '여권·탑승권 → 좌석 → 게이트 → 수하물',
      file: 'assets/songs/kr-song-02-en-airport.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: "Here's my passport and boarding pass.", ko: '여권과 탑승권 여기 있어요.' },
        { s: 'verse', t: 'Could I get an aisle seat, please?', ko: '통로 좌석으로 주시겠어요?' },
        { s: 'verse', t: 'Which gate does it leave from?', ko: '몇 번 게이트에서 출발해요?' },
        { s: 'chorus', t: 'Is this flight on time?', ko: '이 항공편 제시간에 출발해요?' },
        { s: 'chorus', t: 'Where do I pick up my luggage?', ko: '짐은 어디서 찾아요?' }
      ]
    },
    {
      no: 3, id: 'kr-song-03', lang: 'en', flag: '🇺🇸', langKo: '영어', tts: 'en-US',
      emoji: '🏨', theme: '호텔 & 길 찾기', themeEn: 'Hotel & Directions', title: 'Under the Name Park',
      desc: '예약 확인 → 조식 → 체크아웃 → 시내 가는 길',
      file: 'assets/songs/kr-song-03-en-hotel.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: 'I have a reservation under the name Park.', ko: '박이라는 이름으로 예약했어요.' },
        { s: 'verse', t: 'Is breakfast included?', ko: '조식이 포함돼 있나요?' },
        { s: 'verse', t: 'Could I get a late check-out?', ko: '늦게 체크아웃할 수 있을까요?' },
        { s: 'chorus', t: 'How do I get to the city center?', ko: '시내까지 어떻게 가요?' },
        { s: 'chorus', t: 'Could you call a taxi for me?', ko: '택시 좀 불러 주시겠어요?' }
      ]
    },
    {
      no: 4, id: 'kr-song-04', lang: 'en', flag: '🇺🇸', langKo: '영어', tts: 'en-US',
      emoji: '💼', theme: '스몰톡 & 업무', themeEn: 'Small Talk & Work', title: "Can't Complain",
      desc: '주말 인사 → 프로젝트 공유 → 다음 주 통화 → 이메일',
      file: 'assets/songs/kr-song-04-en-smalltalk.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: "How's it going? — Can't complain.", ko: '어떻게 지내요? — 뭐 나쁠 거 없죠.' },
        { s: 'verse', t: 'What do you usually do on weekends?', ko: '주말엔 보통 뭐 하세요?' },
        { s: 'verse', t: 'Just a quick update on the project.', ko: '프로젝트 간단히 공유드릴게요.' },
        { s: 'chorus', t: "Let's set up a call for next week.", ko: '다음 주에 통화 한 번 잡아요.' },
        { s: 'chorus', t: "I'll follow up by email.", ko: '이메일로 다시 연락드릴게요.' }
      ]
    },
    {
      no: 5, id: 'kr-song-05', lang: 'ja', flag: '🇯🇵', langKo: '일본어', tts: 'ja-JP',
      emoji: '🏪', theme: '편의점', themeEn: 'Convenience Store', title: 'コンビニ・ソング',
      desc: '편의점 들르기 → 가격 → 봉투 → 카드 → 영수증',
      file: 'assets/songs/kr-song-05-ja-convenience.mp3', seconds: 27,
      lyrics: [
        { s: 'verse', t: '下のコンビニ行くけど、何かいる？', ko: '아래 편의점 다녀올 건데, 뭐 필요해?' },
        { s: 'verse', t: 'これいくらですか？', ko: '이거 얼마예요?' },
        { s: 'chorus', t: '袋をください。', ko: '봉투 주세요.' },
        { s: 'chorus', t: 'カードで払えますか？', ko: '카드로 낼 수 있어요?' },
        { s: 'chorus', t: 'レシートをください。', ko: '영수증 주세요.' }
      ]
    },
    {
      no: 6, id: 'kr-song-06', lang: 'ja', flag: '🇯🇵', langKo: '일본어', tts: 'ja-JP',
      emoji: '🍜', theme: '라멘·이자카야', themeEn: 'Ramen & Izakaya', title: '乾杯！ラーメン',
      desc: '두 명 입장 → 주문 → 추천 → 맵기 조절 → 건배 → 계산',
      file: 'assets/songs/kr-song-06-ja-ramen.mp3', seconds: 31,
      lyrics: [
        { s: 'verse', t: 'すみません、二人です。', ko: '저기요, 두 명이요.' },
        { s: 'verse', t: '注文お願いします。', ko: '주문할게요.' },
        { s: 'verse', t: 'おすすめは何ですか？', ko: '추천 메뉴가 뭐예요?' },
        { s: 'verse', t: '辛さは控えめでお願いします。', ko: '맵기를 조금 약하게 부탁해요.' },
        { s: 'chorus', t: '乾杯！', ko: '건배!' },
        { s: 'chorus', t: '会計をお願いします。', ko: '계산해 주세요.' },
        { s: 'chorus', t: 'おいしかったです、ごちそうさまでした！', ko: '맛있었어요, 잘 먹었습니다!' }
      ]
    },
    {
      no: 7, id: 'kr-song-07', lang: 'ja', flag: '🇯🇵', langKo: '일본어', tts: 'ja-JP',
      emoji: '🚉', theme: '여행 & 역', themeEn: 'Travel & Station', title: '中央駅へ',
      desc: '전철 방향 → 가까운 역 → 표값 → 개찰 → 막차',
      file: 'assets/songs/kr-song-07-ja-station.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: 'この電車は中央駅に行きますか？', ko: '이 전철 중앙역 가요?' },
        { s: 'verse', t: '一番近い駅はどこですか？', ko: '가장 가까운 역이 어디예요?' },
        { s: 'verse', t: 'この切符はいくらですか？', ko: '이 표 얼마예요?' },
        { s: 'chorus', t: '切符はどこで改札しますか？', ko: '표는 어디서 개찰해요?' },
        { s: 'chorus', t: '終電は何時ですか？', ko: '막차가 몇 시예요?' }
      ]
    },
    {
      no: 8, id: 'kr-song-08', lang: 'zh', flag: '🇨🇳', langKo: '중국어', tts: 'zh-CN',
      emoji: '👋', theme: '인사 & 가격', themeEn: 'Greeting & Price', title: '多少钱？',
      desc: '첫인사 → 가격 → 흥정 → 카드 결제',
      file: 'assets/songs/kr-song-08-zh-greeting.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: '你好，很高兴认识你！', ko: '안녕하세요, 만나서 정말 반가워요!' },
        { s: 'verse', t: '这个多少钱？', ko: '이거 얼마예요?' },
        { s: 'verse', t: '可以便宜一点吗？', ko: '조금 깎아 주실 수 있어요?' },
        { s: 'chorus', t: '太贵了，便宜点吧。', ko: '너무 비싸요, 깎아 주세요.' },
        { s: 'chorus', t: '可以刷卡吗？', ko: '카드로 낼 수 있어요?' }
      ]
    },
    {
      no: 9, id: 'kr-song-09', lang: 'zh', flag: '🇨🇳', langKo: '중국어', tts: 'zh-CN',
      emoji: '🍽️', theme: '식당 주문', themeEn: 'Restaurant Ordering', title: '少辣一点',
      desc: '입장 → 주문 → 추천 → 매운맛 조절 → 맥주 → 계산',
      file: 'assets/songs/kr-song-09-zh-restaurant.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: '你好，两位。', ko: '안녕하세요, 두 명이요.' },
        { s: 'verse', t: '我们要点菜了。', ko: '주문할게요.' },
        { s: 'verse', t: '你们有什么推荐吗？', ko: '추천 메뉴 있어요?' },
        { s: 'verse', t: '这个辣吗？', ko: '이거 매워요?' },
        { s: 'chorus', t: '请少辣一点。', ko: '덜 맵게 해 주세요.' },
        { s: 'chorus', t: '来两瓶啤酒。', ko: '맥주 두 병 주세요.' },
        { s: 'chorus', t: '买单，谢谢！', ko: '계산서 주세요!' }
      ]
    },
    {
      no: 10, id: 'kr-song-10', lang: 'zh', flag: '🇨🇳', langKo: '중국어', tts: 'zh-CN',
      emoji: '🚕', theme: '택시 & 쇼핑', themeEn: 'Taxi & Shopping', title: '出租车与购物',
      desc: '택시 부르기 → 공항까지 시간 → 지하철역 → 세일 → 택스 리펀드',
      file: 'assets/songs/kr-song-10-zh-taxi.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: '可以帮我叫辆出租车吗？', ko: '택시 좀 불러 주시겠어요?' },
        { s: 'verse', t: '到机场要多长时间？', ko: '공항까지 얼마나 걸려요?' },
        { s: 'verse', t: '最近的地铁站怎么走？', ko: '가장 가까운 지하철역은 어떻게 가요?' },
        { s: 'chorus', t: '这个打折吗？', ko: '이거 세일해요?' },
        { s: 'chorus', t: '可以退税吗？', ko: '택스 리펀드 돼요?' },
        { s: 'chorus', t: '我要这个。', ko: '이걸로 할게요.' }
      ]
    }
  ];
  var langs = [
    { id: 'all', flag: '🎵', name: '전체' },
    { id: 'en', flag: '🇺🇸', name: '영어' },
    { id: 'ja', flag: '🇯🇵', name: '일본어' },
    { id: 'zh', flag: '🇨🇳', name: '중국어' }
  ];
  return { updated: '2026-12-27', tracks: tracks, langs: langs };
})();
