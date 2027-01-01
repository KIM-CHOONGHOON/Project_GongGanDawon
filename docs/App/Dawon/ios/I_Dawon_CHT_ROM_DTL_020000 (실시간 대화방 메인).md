# I_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인)

> 기능과 입출력은 안드로이드 화면 `A_Dawon_CHT_ROM_DTL_020000`와 같습니다. 이 문서에는 **iOS에서 다른 것만** 적고, 나머지는 [안드로이드 명세](<../android/A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md>)를 따릅니다(D-72).

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | iOS |
| 대응 화면 | 안드로이드 `A_Dawon_CHT_ROM_DTL_020000` · WEB `W_Dawon_CHT_ROM_DTL_020000` |
| 상위 화면 | – |
| 화면 경로 | `/ios/dawon/cht/rom/dtl/020000` |
| 접근 권한 | 안드로이드와 같음 (화면 권한은 이 화면 ID로 따로 판정) |
| 상태 | 2027-01-02 개발 완료 (9-5단계). 실제 아이폰 확인은 남음 |

**iOS에서 다른 점**
- 기준 390×844, 최소 폭 320. 노치와 홈 표시줄 여백은 안전 영역으로 처리
- 뒤로 가기는 왼쪽 가장자리 밀기와 왼쪽 위 화살표. 누르는 곳 최소 44×44
- 날짜·시간 고르기, 공유 창, 알림 권한 안내는 iOS 기본 방식. 세부 기준 `docs/Design/18_APP.md` §4

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `I_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/ios/frontend/src/pages/cht/I_Dawon_CHT_ROM_DTL_020000.tsx` |
| BE | `I_Dawon_CHT_ROM_DTL_020000` | – |
| Route | `Route_I_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/ios/router/cht/Route_I_Dawon_CHT_ROM_DTL_020000.js` |
| REST API | `RestApi_I_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/ios/restAPI/cht/RestApi_I_Dawon_CHT_ROM_DTL_020000.js` |
| Service | `Service_I_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/ios/service/cht/Service_I_Dawon_CHT_ROM_DTL_020000.js` |
| Query 파일 | `Query_I_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/ios/Query/cht/Query_I_Dawon_CHT_ROM_DTL_020000.js` |

- Query 40개의 순번과 기능은 안드로이드와 같고 앞글자만 `A` → `I`입니다.

## 3. 입출력 스펙

- 주소는 `/api/ios/dawon/cht/rom/dtl/020000`로 시작하고, 그 뒤 경로·요청·응답·오류 코드는 안드로이드 명세 §3과 같습니다.

## 4. 연관 테이블

- 안드로이드와 같음: `TB_CHAT_ROOM_MBR` · `TB_CHAT_ROOM` · `TB_CHAT_MSG` · `TB_USER` · `TB_TASK_ITEM` · `TB_USER_FRIEND` · `TB_DLV_PARTNER` · `TB_DLV_COMPANY` · `TB_DLV_PARTNER_MBR` · `TB_DLV_COMPANY_MBR` · `TB_DLV_PARTNER_ALIAS` · `TB_DLV_KEYWORD` · `TB_DLV_PARSE_LOG` · `TB_DLV_REQ` · `TB_DLV_REQ_ITEM` · `TB_DLV_REQ_PRODUCT` · `TB_DLV_STATUS_LOG` · `TB_TASK_MBR` · `TB_CHAT_ROOM_TEAM` · `TB_COMM_FILE`

## 5. 소켓 이벤트 / R2 처리

- 안드로이드와 같음. 소켓 접속 채널은 `IOS`.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | 앱을 안드로이드와 iOS로 분리하며 채번·명세 작성 (D-72) | Claude Code |
| 2027-01-02 | 수정 | iOS 화면과 서버 개발(D-72, 9-5단계) | Claude Code |
