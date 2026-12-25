# 말팝 (MalPop) — standalone web app (kr.malpop.com)

한국어 사용자를 위한 1분 회화 파트너 **말팝 v1.7.0**의 독립 웹 사이트 저장소입니다. GitHub Pages(`main` 브랜치 루트)에서 **https://kr.malpop.com/** 로 서비스됩니다.

- 버전: **말팝 v1.7.0** (`onvia-play-apps/malpop/www/` 커밋 `33fa79e` 필수 단어장 1,000개 + `3b35d93` 핵심 패턴 1,000개·칩 줄바꿈 + 기존 `76f76a4` 퀴즈 모듈 + `4a4deb9` 웹 커스터마이즈) 기반
- 학습 언어 10개: EN · 中文 · 日本語 · ES · VI · TH · FR · DE · ID · PT-BR
- 콘텐츠: 스몰톡·상황멘트 **4,330**문장(그중 설렘·플러팅 100개씩 **1,000**개) · 핵심 패턴 **1,000**개(10개 언어 각 100개씩 · 예문 **2,000**) · 📚 필수 단어장 **1,000**개(10개 언어 × 100개 · 한글 발음·뜻·예문 · 1탭 플래시카드 · 50개 무료 / 950개 Pro) · 1분 실전 대화 **10**종 · AI 튜터 **13**명 · 🎮 오늘의 1분 퀴즈 **70**문제(매일 5문제)
- 웹 기능: 무료 체험용 내장 MP3 **32**개(`assets/audio/free/`, 10개 언어 전부 — de·id·pt 각 3개 추가), `tts.js` MP3-first + 10개 언어, 하단 5탭 내비(오늘·상황·퀴즈·저장·Pro), `← 말팝 홈` 상단 바(https://kr.malpop.com/ 자체 홈), `translate="no"` 보호, 푸터 `onviatrading365@gmail.com` · `malpop.com` 링크
- PC 와이드 레이아웃(v1.5): `≥900px`에서 `max-width: 1080px` · 상황 카드 5열(900~1023px은 4열) · 와이드 바로가기 3열 · 스몰톡·패턴·단어장 2열 · 하단 내비 1080px. 모바일(≤899px)은 기존 2열 그대로
- v1.6(2026-12-25): 핵심 패턴 화면의 10개 언어 칩·주제 칩을 줄바꿈(`#patLangTabs`·`#patCatTabs{flex-wrap:wrap;overflow-x:visible}`)으로 바꿔 `PT 포르투갈어`가 오른쪽에서 잘리지 않게 수정 — 1280·1080·390·360px 모두 10개 칩 100% 표시·가로 오버플로 0
- v1.7(2026-12-26): 앱 v1.7.0 동기화 — 홈 `📚 필수 단어장 1,000개` 배너 → `#viewVocab`(단어 카드 20장씩 더 보기 · 🃏 1탭 플래시카드 · 🔊 `MalPopTTS.speak` 듣기 · ☆ 저장 · 첫 열기 때 `vocab-data.js` 지연 로드 · 언어별 앞 5개 50개 무료 / 950개 Pro). `vocab-ui.js` 10개 언어·주제 칩 줄바꿈으로 `PT 포르투갈어` 잘림 0. PC 와이드에서 단어장 플래시카드가 1열 가운데 정렬
- 상위 허브: https://malpop.com/
- 개인정보처리방침: https://kr.malpop.com/privacy.html

## 구조

| 파일 | 설명 |
|---|---|
| `index.html` | 단일 페이지 앱 (홈·상황 4,330·핵심 패턴 1,000·📚 필수 단어장 1,000·1분 실전 대화 10종·플러팅 1,000·튜터·오늘의 1분 퀴즈) |
| `quiz.css` / `quiz-engine.js` / `quiz-data.json` | 🎮 오늘의 1분 퀴즈 모듈 (70문제 데일리 5문제, v1.5.0) |
| `vocab-ui.js` / `vocab-data.js` | 📚 10개 언어 필수 단어장 1,000개(v1.7) — 단어 카드·1탭 플래시카드·듣기·☆ 저장 |
| `data-{en,zh,ja,es,vi,th,fr,de,id,pt}.js` | 스몰톡 데이터 (10개 언어, 4,330문장) |
| `patterns-{...}.js` / `patterns-ui.js` | 핵심 패턴 1,000개(10개 언어 각 100개 · 예문 2,000) 및 화면 로직 |
| `smalltalk.js` / `saved.js` / `tts.js` | 상황멘트 화면·저장함·음성 브리지 |
| `assets/` | 로고·튜터 이미지, `assets/audio/free/` 무료 체험 MP3 32개 |
| `manifest.json` / `icon-*.png` | PWA 매니페스트·아이콘 |
| `privacy.html` | 개인정보처리방침 |

## 도메인

`CNAME` 파일에 `kr.malpop.com`이 설정되어 있고, 가비아 DNS의 CNAME 레코드가 `yguyakorea-netizen.github.io.`를 가리킵니다. HTTPS는 GitHub Pages 무료 인증서(Enforce HTTPS)로 제공됩니다.
