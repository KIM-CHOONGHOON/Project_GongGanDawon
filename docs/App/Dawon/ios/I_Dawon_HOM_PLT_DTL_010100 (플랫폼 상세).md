# I_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세)

> 기능과 입출력은 안드로이드 화면 `A_Dawon_HOM_PLT_DTL_010100`와 같습니다. 이 문서에는 **iOS에서 다른 것만** 적고, 나머지는 [안드로이드 명세](<../android/A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md>)를 따릅니다(D-72).

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | iOS |
| 대응 화면 | 안드로이드 `A_Dawon_HOM_PLT_DTL_010100` · WEB `W_Dawon_HOM_PLT_DTL_010100` |
| 상위 화면 | `I_Dawon_HOM_PLT_LST_010000` |
| 화면 경로 | `/ios/dawon/hom/plt/dtl/010100` |
| 접근 권한 | 안드로이드와 같음 (화면 권한은 이 화면 ID로 따로 판정) |
| 상태 | 2027-01-02 개발 완료 (9-5단계). 실제 아이폰 확인은 남음 |

**iOS에서 다른 점**
- 기준 390×844, 최소 폭 320. 노치와 홈 표시줄 여백은 안전 영역으로 처리
- 뒤로 가기는 왼쪽 가장자리 밀기와 왼쪽 위 화살표. 누르는 곳 최소 44×44
- 날짜·시간 고르기, 공유 창, 알림 권한 안내는 iOS 기본 방식. 세부 기준 `docs/Design/18_APP.md` §4
- **Google Play 버튼을 두지 않습니다**(애플 심사 지침 2.3.10 — 다른 스토어 안내 금지). "웹으로 이용하기"만 보이고, 웹 주소가 없으면 "아이폰 앱은 준비하고 있습니다."로 안내

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `I_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/ios/frontend/src/pages/hom/I_Dawon_HOM_PLT_DTL_010100.tsx` |
| BE | `I_Dawon_HOM_PLT_DTL_010100` | – |
| Route | `Route_I_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/ios/router/hom/Route_I_Dawon_HOM_PLT_DTL_010100.js` |
| REST API | `RestApi_I_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/ios/restAPI/hom/RestApi_I_Dawon_HOM_PLT_DTL_010100.js` |
| Service | `Service_I_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/ios/service/hom/Service_I_Dawon_HOM_PLT_DTL_010100.js` |
| Query 파일 | `Query_I_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/ios/Query/hom/Query_I_Dawon_HOM_PLT_DTL_010100.js` |

- Query 6개의 순번과 기능은 안드로이드와 같고 앞글자만 `A` → `I`입니다.

## 3. 입출력 스펙

- 주소는 `/api/ios/dawon/hom/plt/dtl/010100`로 시작하고, 그 뒤 경로·요청·응답·오류 코드는 안드로이드 명세 §3과 같습니다.

## 4. 연관 테이블

- 안드로이드와 같음: `TB_HOM_PLATFORM` · `TB_HOM_VIDEO` · `TB_HOM_SMS_LOG`

## 5. 소켓 이벤트 / R2 처리

- 안드로이드와 같음. 소켓 접속 채널은 `IOS`.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | 앱을 안드로이드와 iOS로 분리하며 채번·명세 작성 (D-72) | Claude Code |
| 2027-01-02 | 수정 | iOS 화면과 서버 개발(D-72, 9-5단계) | Claude Code |
