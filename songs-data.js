/* ═════════════════════════════════════════════════════════════
   말팝 MalPop — 🎵 리듬 학습곡 30곡 데이터 (v3.0 · 2026-12-27)
   · 10개국 30곡 — 영어 4 · 일본어 3 · 중국어 3 · 스페인어 3 · 프랑스어 3 ·
     독일어 3 · 베트남어 3 · 태국어 3 · 인도네시아어 3 · 포르투갈어 2 — 25~31초 MP3 (assets/songs/)
   · 01~10: data-en.js / data-ja.js / data-zh.js 실제 문장 · 11~30: Batch 2·3 신규 제작
   · 파일명: kr-song-01-en-cafe.mp3 … kr-song-30-pt-travel.mp3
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
    },
    {
      no: 11, id: 'kr-song-11', lang: 'es', flag: '🇪🇸', langKo: '스페인어', tts: 'es-ES',
      emoji: '☕', theme: '인사·카페', themeEn: 'Greeting & Cafe', title: '¡Hola! ¿Qué tal?',
      desc: '인사 → 카페라떼 주문 → 포장 → 가격 → 카드 계산',
      file: 'assets/songs/kr-song-11-es-greeting.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: '¡Hola! ¿Qué tal?', ko: '안녕! 잘 지내?' },
        { s: 'verse', t: 'Mucho gusto.', ko: '만나서 반가워요.' },
        { s: 'verse', t: '¿Me pones un café con leche, por favor?', ko: '카페라떼 한 잔 주세요.' },
        { s: 'chorus', t: 'Para llevar, por favor.', ko: '포장해 주세요.' },
        { s: 'chorus', t: '¿Cuánto es?', ko: '얼마예요?' },
        { s: 'chorus', t: '¿Puedo pagar con tarjeta?', ko: '카드로 계산돼요?' }
      ]
    },
    {
      no: 12, id: 'kr-song-12', lang: 'es', flag: '🇪🇸', langKo: '스페인어', tts: 'es-ES',
      emoji: '🥘', theme: '식당 주문', themeEn: 'Restaurant Ordering', title: 'Una mesa para dos',
      desc: '두 명 자리 → 추천 메뉴 → 빠에야 → 감탄 → 계산',
      file: 'assets/songs/kr-song-12-es-restaurant.mp3', seconds: 27,
      lyrics: [
        { s: 'verse', t: 'Una mesa para dos, por favor.', ko: '두 명 자리 부탁해요.' },
        { s: 'verse', t: '¿Qué me recomiendas?', ko: '뭐가 맛있어요? (추천해 줄래요?)' },
        { s: 'verse', t: 'Para mí, la paella.', ko: '저는 빠에야로 할게요.' },
        { s: 'chorus', t: '¡Está delicioso!', ko: '정말 맛있어요!' },
        { s: 'chorus', t: 'La cuenta, por favor.', ko: '계산서 주세요.' }
      ]
    },
    {
      no: 13, id: 'kr-song-13', lang: 'es', flag: '🇪🇸', langKo: '스페인어', tts: 'es-ES',
      emoji: '🚕', theme: '길 찾기·택시', themeEn: 'Directions & Taxi', title: '¿Dónde está el metro?',
      desc: '지하철역 → 직진·우회전 → 도보 시간 → 택시 부르기 → 택시 소요 시간',
      file: 'assets/songs/kr-song-13-es-travel.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: '¿Dónde está la estación de metro?', ko: '지하철역 어디예요?' },
        { s: 'verse', t: 'Sigue todo recto.', ko: '쭉 직진하세요.' },
        { s: 'verse', t: 'Gira a la derecha.', ko: '오른쪽으로 도세요.' },
        { s: 'verse', t: '¿Cuánto tarda a pie?', ko: '걸어서 얼마나 걸려요?' },
        { s: 'chorus', t: '¿Me puede llamar un taxi?', ko: '택시 좀 불러 주시겠어요?' },
        { s: 'chorus', t: '¿Cuánto se tarda en taxi?', ko: '택시로 얼마나 걸려요?' }
      ]
    },
    {
      no: 14, id: 'kr-song-14', lang: 'fr', flag: '🇫🇷', langKo: '프랑스어', tts: 'fr-FR',
      emoji: '🥐', theme: '인사·카페', themeEn: 'Greeting & Cafe', title: 'Bonjour ! Café au lait',
      desc: '인사 → 안부 → 카페 오 레 → 크루아상 → 계산서',
      file: 'assets/songs/kr-song-14-fr-cafe.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: 'Bonjour !', ko: '안녕하세요!' },
        { s: 'verse', t: 'Comment ça va ?', ko: '잘 지내요?' },
        { s: 'verse', t: 'Ça va bien, merci.', ko: '잘 지내요, 고마워요.' },
        { s: 'chorus', t: 'Je voudrais un café au lait, s\'il vous plaît.', ko: '카페 오 레 한 잔 주세요.' },
        { s: 'chorus', t: 'Un croissant, s\'il vous plaît.', ko: '크루아상 하나 주세요.' },
        { s: 'chorus', t: 'L\'addition, s\'il vous plaît.', ko: '계산서 주세요.' }
      ]
    },
    {
      no: 15, id: 'kr-song-15', lang: 'fr', flag: '🇫🇷', langKo: '프랑스어', tts: 'fr-FR',
      emoji: '🛍️', theme: '쇼핑·가격', themeEn: 'Shopping & Price', title: 'Combien ça coûte ?',
      desc: '가격 → 세일 → 다른 사이즈 → 입어보기 → 구매 → 카드 결제',
      file: 'assets/songs/kr-song-15-fr-shopping.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: 'Combien ça coûte ?', ko: '얼마예요?' },
        { s: 'verse', t: 'C\'est en soldes ?', ko: '세일 중이에요?' },
        { s: 'verse', t: 'Vous avez une autre taille ?', ko: '다른 사이즈 있어요?' },
        { s: 'chorus', t: 'Je peux essayer ?', ko: '입어 봐도 돼요?' },
        { s: 'chorus', t: 'Je le prends.', ko: '이거 살게요.' },
        { s: 'chorus', t: 'Vous acceptez la carte ?', ko: '카드 되나요?' }
      ]
    },
    {
      no: 16, id: 'kr-song-16', lang: 'fr', flag: '🇫🇷', langKo: '프랑스어', tts: 'fr-FR',
      emoji: '🚉', theme: '역·길 찾기', themeEn: 'Station & Directions', title: 'Où est la gare ?',
      desc: '기차역 → 지하철역 → 우회전·직진 → 파리행 표 → 지하철 표값 → 막차',
      file: 'assets/songs/kr-song-16-fr-travel.mp3', seconds: 30,
      lyrics: [
        { s: 'verse', t: 'Où est la gare ?', ko: '기차역 어디예요?' },
        { s: 'verse', t: 'Où est la station de métro ?', ko: '지하철역이 어디예요?' },
        { s: 'verse', t: 'Tournez à droite.', ko: '오른쪽으로 도세요.' },
        { s: 'verse', t: 'Tout droit.', ko: '쭉 직진.' },
        { s: 'chorus', t: 'Un billet pour Paris, s\'il vous plaît.', ko: '파리행 표 한 장.' },
        { s: 'chorus', t: 'Combien coûte le billet de métro ?', ko: '지하철 표 얼마예요?' },
        { s: 'chorus', t: 'À quelle heure est le dernier train ?', ko: '막차 몇 시예요?' }
      ]
    },
    {
      no: 17, id: 'kr-song-17', lang: 'de', flag: '🇩🇪', langKo: '독일어', tts: 'de-DE',
      emoji: '👋', theme: '인사·일상', themeEn: 'Greeting & Daily', title: 'Hallo! Wie geht\'s?',
      desc: '인사 → 반가움 → 이름 → 출신 → 작별 인사',
      file: 'assets/songs/kr-song-17-de-greeting.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: 'Hallo! Wie geht\'s?', ko: '안녕! 잘 지내?' },
        { s: 'verse', t: 'Guten Tag.', ko: '안녕하세요.' },
        { s: 'verse', t: 'Freut mich.', ko: '만나서 반가워요.' },
        { s: 'chorus', t: 'Ich heiße Min.', ko: '제 이름은 민이에요.' },
        { s: 'chorus', t: 'Ich komme aus Korea.', ko: '한국에서 왔어요.' },
        { s: 'chorus', t: 'Tschüss!', ko: '안녕! (헤어질 때)' }
      ]
    },
    {
      no: 18, id: 'kr-song-18', lang: 'de', flag: '🇩🇪', langKo: '독일어', tts: 'de-DE',
      emoji: '🍺', theme: '식당·맥주', themeEn: 'Restaurant & Beer', title: 'Noch ein Bier, bitte',
      desc: '두 명 자리 → 추천 → 슈니첼 → 매운지 → 맥주 한 잔 더 → 감탄 → 계산서',
      file: 'assets/songs/kr-song-18-de-food.mp3', seconds: 31,
      lyrics: [
        { s: 'verse', t: 'Einen Tisch für zwei, bitte.', ko: '두 명 자리 부탁해요.' },
        { s: 'verse', t: 'Was empfehlen Sie?', ko: '뭐가 맛있어요? (추천해 주세요)' },
        { s: 'verse', t: 'Für mich ein Schnitzel.', ko: '슈니첼로 할게요.' },
        { s: 'verse', t: 'Ist es scharf?', ko: '매워요?' },
        { s: 'chorus', t: 'Noch ein Bier, bitte.', ko: '맥주 한 잔 더 주세요.' },
        { s: 'chorus', t: 'Das schmeckt fantastisch!', ko: '정말 맛있어요!' },
        { s: 'chorus', t: 'Die Rechnung, bitte.', ko: '계산서 주세요.' }
      ]
    },
    {
      no: 19, id: 'kr-song-19', lang: 'vi', flag: '🇻🇳', langKo: '베트남어', tts: 'vi-VN',
      emoji: '☕', theme: '카페·인사', themeEn: 'Cafe & Greeting', title: 'Cà phê sữa đá',
      desc: '인사 → 안부 → 카페쓰아다 → 덜 달게 → 가격 → 감탄',
      file: 'assets/songs/kr-song-19-vi-cafe.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: 'Xin chào!', ko: '안녕하세요!' },
        { s: 'verse', t: 'Bạn có khỏe không?', ko: '잘 지내요?' },
        { s: 'verse', t: 'Mình khỏe, cảm ơn.', ko: '잘 지내요, 고마워요.' },
        { s: 'chorus', t: 'Cho tôi một cà phê sữa đá.', ko: '카페쓰아다 한 잔 주세요.' },
        { s: 'chorus', t: 'Ít ngọt thôi.', ko: '조금만 달게요.' },
        { s: 'chorus', t: 'Bao nhiêu tiền?', ko: '얼마예요?' },
        { s: 'chorus', t: 'Ngon quá!', ko: '정말 맛있어요!' }
      ]
    },
    {
      no: 20, id: 'kr-song-20', lang: 'vi', flag: '🇻🇳', langKo: '베트남어', tts: 'vi-VN',
      emoji: '🛒', theme: '시장·흥정', themeEn: 'Market & Bargaining', title: 'Bớt chút đi!',
      desc: '시장 위치 → 가격 → 너무 비싸요 → 깎아 주세요 → 더 싼 것 → 이걸로 살게요',
      file: 'assets/songs/kr-song-20-vi-market.mp3', seconds: 28,
      lyrics: [
        { s: 'verse', t: 'chợ ở đâu?', ko: '시장 어디예요?' },
        { s: 'verse', t: 'Cái này bao nhiêu tiền?', ko: '이거 얼마예요?' },
        { s: 'verse', t: 'Đắt quá!', ko: '너무 비싸요!' },
        { s: 'chorus', t: 'Bớt chút đi.', ko: '좀 깎아 주세요.' },
        { s: 'chorus', t: 'Có loại nào rẻ hơn không?', ko: '더 싼 거 있어요?' },
        { s: 'chorus', t: 'Tôi lấy cái này.', ko: '이걸로 살게요.' }
      ]
    },
    {
      no: 21, id: 'kr-song-21', lang: 'de', flag: '🇩🇪', langKo: '독일어', tts: 'de-DE',
      emoji: '🚉', theme: '역·기차·길 찾기', themeEn: 'Station & Directions', title: 'Wo ist der Bahnhof?',
      desc: '역 위치 → 우회전 → 직진 → 표 사는 곳 → 다음 기차 → 도보 시간 → 막차',
      file: 'assets/songs/kr-song-21-de-travel.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: 'Wo ist der Bahnhof?', ko: '역이 어디예요?' },
        { s: 'verse', t: 'Biegen Sie rechts ab.', ko: '오른쪽으로 도세요.' },
        { s: 'verse', t: 'Gehen Sie geradeaus.', ko: '쭉 직진하세요.' },
        { s: 'verse', t: 'Wo kann ich eine Fahrkarte kaufen?', ko: '표는 어디서 사요?' },
        { s: 'chorus', t: 'Wann fährt der nächste Zug?', ko: '다음 기차 언제 와요?' },
        { s: 'chorus', t: 'Wie lange dauert es zu Fuß?', ko: '걸어서 얼마나 걸려요?' },
        { s: 'chorus', t: 'Wann fährt der letzte Zug?', ko: '막차 몇 시예요?' }
      ]
    },
    {
      no: 22, id: 'kr-song-22', lang: 'vi', flag: '🇻🇳', langKo: '베트남어', tts: 'vi-VN',
      emoji: '🚕', theme: '택시·호텔', themeEn: 'Taxi & Hotel', title: 'Đi đến khách sạn thế nào?',
      desc: '호텔 가는 길 → 택시 부르기 → 기사님 내려 주세요 → 택시 시간 → 예약 → 1박 가격 → 체크아웃',
      file: 'assets/songs/kr-song-22-vi-travel.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: 'Đi đến khách sạn của tôi thế nào?', ko: '제 호텔에 어떻게 가요?' },
        { s: 'verse', t: 'Gọi giúp mình một chiếc taxi.', ko: '택시 좀 불러 주시겠어요?' },
        { s: 'verse', t: 'Bác tài ơi, cho tôi xuống đây.', ko: '기사님, 여기서 내려 주세요.' },
        { s: 'verse', t: 'Đi taxi mất bao lâu?', ko: '택시로 얼마나 걸려요?' },
        { s: 'chorus', t: 'Tôi đã đặt phòng rồi.', ko: '예약했어요.' },
        { s: 'chorus', t: 'Phòng này bao nhiêu một đêm?', ko: '이 방 1박에 얼마예요?' },
        { s: 'chorus', t: 'Mấy giờ phải trả phòng?', ko: '체크아웃은 몇 시예요?' }
      ]
    },
    {
      no: 23, id: 'kr-song-23', lang: 'th', flag: '🇹🇭', langKo: '태국어', tts: 'th-TH',
      emoji: '☕', theme: '인사·카페', themeEn: 'Greeting & Cafe', title: 'สบายดีไหม',
      desc: '안부 인사 → 감사 → 반가움 → 아이스커피 주문 → 덜 달게 → 가격 → 감탄',
      file: 'assets/songs/kr-song-23-th-greeting.mp3', seconds: 30,
      lyrics: [
        { s: 'verse', t: 'สบายดีไหม', ko: '잘 지내세요?' },
        { s: 'verse', t: 'สบายดี ขอบคุณ', ko: '잘 지내요, 감사합니다.' },
        { s: 'verse', t: 'ยินดีที่ได้รู้จัก', ko: '만나서 반가워요.' },
        { s: 'verse', t: 'ขอสั่งกาแฟเย็นหนึ่งแก้ว', ko: '아이스커피 한 잔 주세요.' },
        { s: 'chorus', t: 'หวานน้อย', ko: '덜 달게요.' },
        { s: 'chorus', t: 'ราคาเท่าไหร่', ko: '얼마예요?' },
        { s: 'chorus', t: 'อร่อยมาก', ko: '정말 맛있어요.' }
      ]
    },
    {
      no: 24, id: 'kr-song-24', lang: 'th', flag: '🇹🇭', langKo: '태국어', tts: 'th-TH',
      emoji: '🍜', theme: '식당·안 맵게', themeEn: 'Restaurant & Mild', title: 'เผ็ดน้อย',
      desc: '두 명 자리 → 팟타이 → 매워요? → 덜 맵게 → 전혀 안 맵게 → 감탄 → 계산서',
      file: 'assets/songs/kr-song-24-th-food.mp3', seconds: 30,
      lyrics: [
        { s: 'verse', t: 'มีโต๊ะสำหรับสองคนไหม', ko: '두 명 자리 있어요?' },
        { s: 'verse', t: 'ขอผัดไทยกุ้งสด', ko: '새우 팟타이 하나 주세요.' },
        { s: 'verse', t: 'เมนูนี้เผ็ดไหม', ko: '이거 매워요?' },
        { s: 'chorus', t: 'เผ็ดน้อย', ko: '덜 맵게요.' },
        { s: 'chorus', t: 'ไม่เผ็ดเลย', ko: '전혀 안 맵게요.' },
        { s: 'chorus', t: 'อร่อยจริง ๆ', ko: '정말 맛있어요.' },
        { s: 'chorus', t: 'ขอบิล', ko: '계산서 주시겠어요?' }
      ]
    },
    {
      no: 25, id: 'kr-song-25', lang: 'th', flag: '🇹🇭', langKo: '태국어', tts: 'th-TH',
      emoji: '🛍️', theme: '택시·쇼핑', themeEn: 'Taxi & Shopping', title: 'อันนี้เท่าไหร่',
      desc: '택시 부르기 → 공항 가는 길 → 시간 → 가격 → 깎기 → 이걸로 → 카드',
      file: 'assets/songs/kr-song-25-th-travel.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: 'เรียกแท็กซี่ให้หน่อย', ko: '택시 좀 불러 주시겠어요?' },
        { s: 'verse', t: 'ไปสนามบินยังไง', ko: '공항에 어떻게 가요?' },
        { s: 'verse', t: 'ใช้เวลากี่นาที', ko: '몇 분 걸려요?' },
        { s: 'chorus', t: 'อันนี้เท่าไหร่', ko: '이거 얼마예요?' },
        { s: 'chorus', t: 'ลดได้ไหม', ko: '깎아 줄 수 있어요?' },
        { s: 'chorus', t: 'เอาอันนี้', ko: '이걸로 할게요.' },
        { s: 'chorus', t: 'รับบัตรเครดิตไหม', ko: '신용카드 받으세요?' }
      ]
    },
    {
      no: 26, id: 'kr-song-26', lang: 'id', flag: '🇮🇩', langKo: '인도네시아어', tts: 'id-ID',
      emoji: '👋', theme: '인사·일상', themeEn: 'Greeting & Daily', title: 'Halo! Apa kabar?',
      desc: '인사 → 잘 지내요 → 반가움 → 이름 → 출신 → 좋은 하루 → 작별',
      file: 'assets/songs/kr-song-26-id-greeting.mp3', seconds: 30,
      lyrics: [
        { s: 'verse', t: 'Halo! Apa kabar?', ko: '안녕! 잘 지내?' },
        { s: 'verse', t: 'Baik, terima kasih.', ko: '잘 지내요, 고마워요.' },
        { s: 'verse', t: 'Senang bertemu dengan Anda.', ko: '만나서 반가워요.' },
        { s: 'chorus', t: 'Nama saya Min.', ko: '제 이름은 민이에요.' },
        { s: 'chorus', t: 'Saya dari Korea.', ko: '한국에서 왔어요.' },
        { s: 'chorus', t: 'Semoga harimu menyenangkan!', ko: '좋은 하루 보내세요!' },
        { s: 'chorus', t: 'Sampai jumpa!', ko: '또 만나요 / 안녕!' }
      ]
    },
    {
      no: 27, id: 'kr-song-27', lang: 'id', flag: '🇮🇩', langKo: '인도네시아어', tts: 'id-ID',
      emoji: '🍛', theme: '식당·카페', themeEn: 'Restaurant & Cafe', title: 'Nasi goreng, ya',
      desc: '두 명 자리 → 추천 → 나시고렝 → 덜 맵게 → 감탄 → 카페라떼 → 카드',
      file: 'assets/songs/kr-song-27-id-food.mp3', seconds: 31,
      lyrics: [
        { s: 'verse', t: 'Meja untuk dua, ya.', ko: '두 명 자리 부탁해요.' },
        { s: 'verse', t: 'Ada rekomendasi?', ko: '뭐가 맛있어요? (추천해 주세요)' },
        { s: 'verse', t: 'Saya mau nasi goreng.', ko: '저는 나시고렝으로 할게요.' },
        { s: 'verse', t: 'Jangan terlalu pedas, ya.', ko: '너무 맵지 않게 해 주세요.' },
        { s: 'chorus', t: 'Makanannya enak sekali!', ko: '정말 맛있어요!' },
        { s: 'chorus', t: 'Saya mau pesan kopi susu.', ko: '카페라떼 한 잔 주세요.' },
        { s: 'chorus', t: 'Bisa bayar pakai kartu?', ko: '카드로 계산돼요?' }
      ]
    },
    {
      no: 28, id: 'kr-song-28', lang: 'id', flag: '🇮🇩', langKo: '인도네시아어', tts: 'id-ID',
      emoji: '🚖', theme: '길·택시·쇼핑', themeEn: 'Directions, Taxi & Shopping', title: 'Tolong panggil taksi',
      desc: '택시 부르기 → 호텔 가는 길 → 시간 → 가격 → 깎기 → 할인 → 이걸로',
      file: 'assets/songs/kr-song-28-id-travel.mp3', seconds: 29,
      lyrics: [
        { s: 'verse', t: 'Tolong panggil taksi.', ko: '택시 좀 불러 주시겠어요?' },
        { s: 'verse', t: 'Ke hotel saya bagaimana?', ko: '제 호텔에 어떻게 가요?' },
        { s: 'verse', t: 'Berapa lama?', ko: '몇 분 걸려요?' },
        { s: 'chorus', t: 'Berapa harga ini?', ko: '이거 얼마예요?' },
        { s: 'chorus', t: 'Bisa kurang sedikit?', ko: '좀 깎아 주실 수 있어요?' },
        { s: 'chorus', t: 'Ini lagi diskon?', ko: '할인 중이에요?' },
        { s: 'chorus', t: 'Saya ambil ini.', ko: '이거 살게요.' }
      ]
    },
    {
      no: 29, id: 'kr-song-29', lang: 'pt', flag: '🇵🇹', langKo: '포르투갈어', tts: 'pt-BR',
      emoji: '☕', theme: '인사·카페', themeEn: 'Greeting & Cafe', title: 'Oi! Tudo bem?',
      desc: '인사 → 잘 지내요 → 반가움 → 카페라떼 → 빵지케이주 → 가격 → 감탄',
      file: 'assets/songs/kr-song-29-pt-greeting.mp3', seconds: 30,
      lyrics: [
        { s: 'verse', t: 'Oi! Tudo bem?', ko: '안녕! 잘 지내?' },
        { s: 'verse', t: 'Tudo bem, obrigado.', ko: '잘 지내요, 고마워요.' },
        { s: 'verse', t: 'Prazer em conhecer você.', ko: '만나서 반가워요.' },
        { s: 'chorus', t: 'Um café com leite, por favor.', ko: '카페라떼 한 잔 주세요.' },
        { s: 'chorus', t: 'Um pão de queijo, por favor.', ko: '빵 지 케이주 하나 주세요.' },
        { s: 'chorus', t: 'Quanto é?', ko: '얼마예요?' },
        { s: 'chorus', t: 'Está uma delícia!', ko: '정말 맛있어요!' }
      ]
    },
    {
      no: 30, id: 'kr-song-30', lang: 'pt', flag: '🇵🇹', langKo: '포르투갈어', tts: 'pt-BR',
      emoji: '🚕', theme: '식당·택시·가격', themeEn: 'Restaurant, Taxi & Price', title: 'Pode chamar um táxi?',
      desc: '두 명 자리 → 페이조아다 → 계산서 → 택시 부르기 → 택시 시간 → 가격 → 카드',
      file: 'assets/songs/kr-song-30-pt-travel.mp3', seconds: 30,
      lyrics: [
        { s: 'verse', t: 'Uma mesa para dois, por favor.', ko: '두 명 자리 부탁해요.' },
        { s: 'verse', t: 'Vou querer a feijoada.', ko: '페이조아다 주세요.' },
        { s: 'verse', t: 'Pode trazer a conta?', ko: '계산서 주시겠어요?' },
        { s: 'chorus', t: 'Pode chamar um táxi?', ko: '택시 좀 불러 주시겠어요?' },
        { s: 'chorus', t: 'Quanto tempo de táxi?', ko: '택시로 얼마나 걸려요?' },
        { s: 'chorus', t: 'Quanto custa isso?', ko: '이거 얼마예요?' },
        { s: 'chorus', t: 'Posso pagar no cartão?', ko: '카드로 계산돼요?' }
      ]
    }
  ];
  var langs = [
    { id: 'all', flag: '🎵', name: '전체' },
    { id: 'en', flag: '🇺🇸', name: '영어' },
    { id: 'ja', flag: '🇯🇵', name: '일본어' },
    { id: 'zh', flag: '🇨🇳', name: '중국어' },
    { id: 'es', flag: '🇪🇸', name: '스페인어' },
    { id: 'fr', flag: '🇫🇷', name: '프랑스어' },
    { id: 'de', flag: '🇩🇪', name: '독일어' },
    { id: 'vi', flag: '🇻🇳', name: '베트남어' },
    { id: 'th', flag: '🇹🇭', name: '태국어' },
    { id: 'id', flag: '🇮🇩', name: '인도네시아어' },
    { id: 'pt', flag: '🇵🇹', name: '포르투갈어' }
  ];
  return { updated: '2026-12-27', tracks: tracks, langs: langs };
})();
