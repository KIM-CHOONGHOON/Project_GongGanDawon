# I_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록)

> 기능과 입출력은 안드로이드 화면 `A_Dawon_TSK_STS_REG_010200`와 같습니다. 이 문서에는 **iOS에서 다른 것만** 적고, 나머지는 [안드로이드 명세](<../android/A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md>)를 따릅니다(D-72).

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | iOS |
| 대응 화면 | 안드로이드 `A_Dawon_TSK_STS_REG_010200` · WEB `W_Dawon_TSK_STS_REG_010200` |
| 상위 화면 | `I_Dawon_TSK_SHR_REG_010000` 일정·약속·업무 공유 등록 |
| 화면 경로 | `/ios/dawon/tsk/sts/reg/010200` |
| 접근 권한 | 안드로이드와 같음 (화면 권한은 이 화면 ID로 따로 판정) |
| 상태 | 2027-01-02 개발 완료 (9-5단계). 실제 아이폰 확인은 남음 |

**iOS에서 다른 점**
- 기준 390×844, 최소 폭 320. 노치와 홈 표시줄 여백은 안전 영역으로 처리
- 뒤로 가기는 왼쪽 가장자리 밀기와 왼쪽 위 화살표. 누르는 곳 최소 44×44
- 날짜·시간 고르기, 공유 창, 알림 권한 안내는 iOS 기본 방식. 세부 기준 `docs/Design/18_APP.md` §4
- 변경 예정일은 아래 창의 돌림판에서 고름. 사진은 JPG로 바꿔 올리고(HEIC는 서버가 받지 않음), 받은 문서는 공유 창으로 엶

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `I_Dawon_TSK_STS_REG_010200` | `App/Dawon/ios/frontend/src/pages/tsk/I_Dawon_TSK_STS_REG_010200.tsx` |
| BE | `I_Dawon_TSK_STS_REG_010200` | – |
| Route | `Route_I_Dawon_TSK_STS_REG_010200` | `App/Dawon/ios/router/tsk/Route_I_Dawon_TSK_STS_REG_010200.js` |
| REST API | `RestApi_I_Dawon_TSK_STS_REG_010200` | `App/Dawon/ios/restAPI/tsk/RestApi_I_Dawon_TSK_STS_REG_010200.js` |
| Service | `Service_I_Dawon_TSK_STS_REG_010200` | `App/Dawon/ios/service/tsk/Service_I_Dawon_TSK_STS_REG_010200.js` |
| Query 파일 | `Query_I_Dawon_TSK_STS_REG_010200` | `App/Dawon/ios/Query/tsk/Query_I_Dawon_TSK_STS_REG_010200.js` |

- Query 17개의 순번과 기능은 안드로이드와 같고 앞글자만 `A` → `I`입니다.

## 3. 입출력 스펙

- 주소는 `/api/ios/dawon/tsk/sts/reg/010200`로 시작하고, 그 뒤 경로·요청·응답·오류 코드는 안드로이드 명세 §3과 같습니다.

## 4. 연관 테이블

- 안드로이드와 같음: `TB_TASK_ITEM` · `TB_CHAT_ROOM_MBR` · `TB_TASK_STATUS_LOG` · `TB_CHAT_MSG` · `TB_CHAT_ROOM` · `TB_TASK_MBR` · `TB_COMM_FILE`

## 5. 소켓 이벤트 / R2 처리

- 안드로이드와 같음. 소켓 접속 채널은 `IOS`.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | 앱을 안드로이드와 iOS로 분리하며 채번·명세 작성 (D-72) | Claude Code |
| 2027-01-02 | 수정 | iOS 화면과 서버 개발(D-72, 9-5단계) | Claude Code |
