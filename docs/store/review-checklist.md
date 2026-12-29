# 앱스토어 심사 체크리스트

애플 App Review Guidelines 중 훌훌에 걸리는 항목과, 앱에서 어디에 있는지 정리했어요.
심사 메모(App Review Information → Notes)에 아래 "심사 메모 초안"을 붙여 넣으면 돼요.

## 1.2 사용자가 만든 콘텐츠 (익명 글 앱의 필수 조건)

| 요구 사항 | 훌훌에서 | 위치 |
|---|---|---|
| 불쾌한 콘텐츠를 거르는 방법 | 남을 공격·비하하는 표현은 올리기 전에 서버에서 막아요 | `has_bad_words`, 글쓰기 |
| 신고 기능 | 모든 글의 `⋯` → 신고 (위험해 보임·혐오·개인정보·광고) | 글 카드 → 신고 화면 |
| 연락처·광고 막기 | 전화번호, 이메일, 링크, SNS 아이디가 든 글은 서버에서 막아요 (익명 보호, 만남·광고 방지) | `has_contact`, 글쓰기·글 고치기 |
| 사용자 차단 | 신고 화면에서 "이 사람 글은 모두 안 볼래요" | 신고 화면, 설정 → 차단 풀기 |
| 운영자가 빠르게 대응 | 신고 즉시 운영자 알림(10분마다), 서로 다른 기기 3대가 신고하면 자동 숨김, 작성자 정지 | 운영자 화면 |
| 연락처 공개 | 설정 → 문의하기 | 설정 |
| 약관에 무관용 원칙 | 이용약관 2항 "훌훌은 이런 글을 참지 않아요" | 시작 안내에서 동의 |

## 그 밖의 항목

| 항목 | 훌훌에서 |
|---|---|
| 5.1.1(v) 계정 삭제 | 설정 → 내 데이터 모두 지우기 (서버에서 계정·글·공감 삭제) |
| 5.1.1 개인정보처리방침 | 앱 안(설정)과 공개 주소 https://psj98.github.io/hulhul/privacy |
| 5.1.2 데이터 수집 신고(App Privacy) | 아래 "개인정보 라벨" 대로 답해요 |
| 자살·자해 대응 | 힘든 표현이 보이면 올리기 전에 나라별 상담 번호 화면, 밤에는 숨 고르기 |
| 4.2 최소 기능 | 지도, 글쓰기, 공감, 주제·해결된 이야기 모아 보기, 알림, 잠금 |
| 연령 등급 | 아래 "연령 등급 설문 답 초안" 대로 답해요 |
| 로그인 | 없음 (익명). 심사용 계정이 필요 없다고 메모에 써요 |

## 연령 등급 설문 답 초안

애플이 2025년 7월에 등급을 4+ · 9+ · 13+ · 16+ · 18+ 로 바꾸고 설문 질문을 늘렸어요. 2026년 7월에는 소셜 미디어 질문도 생겼어요.
질문 문구는 App Store Connect 에서 바뀔 수 있으니, 제출할 때 화면에 나오는 질문에 맞춰 아래 뜻대로 답해요. (2026-12-29 기준 초안)

| 질문 (뜻) | 답 | 이유 |
|---|---|---|
| 폭력·잔혹·공포 (만화·실사) | 없음 | 앱이 만든 그런 콘텐츠가 없어요 |
| 성적 콘텐츠·노출 | 없음 | |
| 욕설·거친 유머 | 없음 | 욕설은 서버에서 막아요 |
| 술·담배·약물 | 없음 | |
| 도박·모의 도박·경품 | 없음 | |
| 성숙한·자극적인 주제 (Mature/Suggestive Themes) | **가끔/약함** | 사용자 글에 우울·자해 같은 힘든 이야기가 나올 수 있어요 |
| 의료·건강(웰니스) 주제 | **있음 · 치료 목적 아님** | 마음 건강 이야기와 상담 전화 안내가 있지만 진단·치료는 하지 않아요 |
| 사용자 생성 콘텐츠 | **있음** | 익명 글. 거르기·신고·차단·운영자 숨김이 있어요 |
| 사용자끼리 메시지·채팅 | 없음 | 댓글·쪽지가 없어요. 공감 버튼만 있어요 |
| 소셜 미디어 기능 | **있음** | 다른 사람 글을 보고 반응할 수 있어요 → 최소 13+, '소셜 미디어' 표시가 붙어요 |
| 위치 공유 | 없음 | 나라 이름만 쓰고 위치는 모으지 않아요 |
| 무제한 웹 접근 | 없음 | 정해진 링크(상담·방침)만 열어요 |
| 자녀 보호·연령 확인 기능 | 없음 | |
| 광고 | 없음 | |

예상 결과: **16+** 쯤. 약관이 만 14세 이상이라 13+ 가 나오면 '연령 등급 높이기(Override)'로 16+ 를 골라요.
설문 결과가 18+ 로 나와도 그대로 둬요.

## 개인정보 라벨 (App Privacy) 답 초안

- **사용자 콘텐츠 (글, 문의)**: 수집함 · 앱 기능 · 사용자와 연결 안 됨(익명) · 추적 안 함
- **식별자 (기기 번호, 알림 토큰)**: 수집함 · 앱 기능(정지 회피 방지, 알림) · 추적 안 함
- **진단 (앱 오류 기록)**: 수집함 · 앱 기능 · 추적 안 함
- 위치, 연락처, 사진, 광고 식별자: 수집 안 함

## 심사 메모 초안

```
HULHUL is an anonymous app for sharing worries. No sign-in is needed; an anonymous account is created on first launch.

Moderation:
- Posts containing slurs or attacks on others are blocked on the server before posting.
- Phone numbers, emails, links and social media IDs are blocked too, so users stay anonymous and can't arrange to meet.
- Every post has a menu (⋯) to report it or block its author.
- The operator gets a push notification for new reports and can hide posts and ban authors. Posts reported from 3 different devices are hidden automatically.
- Contact: Settings → Contact.

Safety: when a post contains self-harm language (Korean, English, Japanese and 7 more languages), the app shows local crisis hotlines before posting.

Account deletion: Settings → Delete all my data.
Data export: Settings → Export my posts.
```

## 출시 빌드 순서 (애플 개발자 계정이 생기면)

빌드 번호는 EAS가 빌드마다 자동으로 올려요 (`eas.json` production `autoIncrement`). 앱 버전(1.0.0)은 `app.json` 에서 직접 올려요.

1. `cd mobile && npx eas-cli build --platform ios --profile production` (처음엔 애플 계정으로 로그인하고 인증서를 만들도록 물어봐요)
2. `npx eas-cli submit --platform ios --latest` → App Store Connect 의 TestFlight 에 올라가요
3. 출시 뒤 앱 고침은 `npx eas-cli update --branch production` 으로 보내요 (지금까지 쓰던 `preview` 는 시험용)
4. 출시하면 서버 `app_config.store_url` 에 App Store 주소를 넣어요 (업데이트 안내 버튼이 이 주소로 가요)
