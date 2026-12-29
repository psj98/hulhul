# 앱스토어 심사 체크리스트

애플 App Review Guidelines 중 훌훌에 걸리는 항목과, 앱에서 어디에 있는지 정리했어요.
심사 메모(App Review Information → Notes)에 아래 "심사 메모 초안"을 붙여 넣으면 돼요.

## 1.2 사용자가 만든 콘텐츠 (익명 글 앱의 필수 조건)

| 요구 사항 | 훌훌에서 | 위치 |
|---|---|---|
| 불쾌한 콘텐츠를 거르는 방법 | 남을 공격·비하하는 표현은 올리기 전에 서버에서 막아요 | `has_bad_words`, 글쓰기 |
| 신고 기능 | 모든 글의 `⋯` → 신고 (위험해 보임·혐오·개인정보·광고) | 글 카드 → 신고 화면 |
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
| 연령 등급 | 익명 사용자 글이 있어 **17+** 로 고르는 걸 추천해요 (사용자 생성 콘텐츠 무제한 접근) |
| 로그인 | 없음 (익명). 심사용 계정이 필요 없다고 메모에 써요 |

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
- Every post has a menu (⋯) to report it or block its author.
- The operator gets a push notification for new reports and can hide posts and ban authors. Posts reported from 3 different devices are hidden automatically.
- Contact: Settings → Contact.

Safety: when a post contains self-harm language, the app shows local crisis hotlines before posting.

Account deletion: Settings → Delete all my data.
```
