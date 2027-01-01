# A_Dawon_CHT_ROM_LST_010000 (대화방 목록)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 목록(`LST`) |
| 일련번호 | `010000` (Root 01) |
| 하위 화면 | `A_Dawon_CHT_ROM_REG_010100` 대화방 개설 |
| 이동 화면 | `A_Dawon_CHT_ROM_DTL_020000` 실시간 대화방 메인 |
| 목적 | 내가 참여 중인 1:1·N:N 대화방을 최근 메시지 순으로 보여 주고 안 읽은 수를 표시 |

**화면 구성**
- 상단: 제목 "대화", 우측 `+` 버튼 → `A_Dawon_CHT_ROM_REG_010100`
- 대화방 행: 방 이름(1:1은 상대 이름), 최근 메시지 미리보기, 시간, 안 읽은 수 배지(`#FF5A5F`), 진행 중 업무 중 지연·미완료가 있으면 작은 상태 점
- 행 탭 → `A_Dawon_CHT_ROM_DTL_020000?roomId=`
- 빈 목록: 공간톡 심볼 + "대화를 시작해 보세요"

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_CHT_ROM_LST_010000` | `App/Dawon/android/frontend/src/pages/cht/A_Dawon_CHT_ROM_LST_010000.tsx` |
| BE | `A_Dawon_CHT_ROM_LST_010000` | – |
| Route | `Route_A_Dawon_CHT_ROM_LST_010000` | `App/Dawon/android/router/cht/Route_A_Dawon_CHT_ROM_LST_010000.js` |
| REST API | `RestApi_A_Dawon_CHT_ROM_LST_010000` | `App/Dawon/android/restAPI/cht/RestApi_A_Dawon_CHT_ROM_LST_010000.js` |
| Service | `Service_A_Dawon_CHT_ROM_LST_010000` | `App/Dawon/android/service/cht/Service_A_Dawon_CHT_ROM_LST_010000.js` |
| Query | `Query_A_Dawon_CHT_ROM_LST_010000_000001` | 내 대화방 목록 (탭·방 종류, 최근 메시지, 안 읽은 수, 알림 단계, 차단한 1:1·종료 방·퇴장 방 제외) |
| Query | `Query_A_Dawon_CHT_ROM_LST_010000_000002` | 탭별 안 읽은 방 수 |

## 3. 입출력 스펙

### `GET /api/android/dawon/cht/rom/lst/010000`

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `keyword` | string | N | 방 이름·참여자 이름 검색 |
| Response `data.rooms[]` | `roomId` | string | | 대화방ID |
| | `roomTypeCd` | string | | `DIRECT` / `GROUP` |
| | `roomNm` | string | | 방 이름 (DIRECT는 상대 이름으로 치환) |
| | `mbrCnt` | number | | 참여자 수 (`LEAVE_YN='N'`) |
| | `lastMsgCn` | string | | 최근 메시지 미리보기 (최대 50자, FILE/TASK는 "[사진]", "[업무]") |
| | `lastMsgDt` | string | | 최근 메시지 일시 |
| | `unreadCnt` | number | | `MSG_ID > LAST_READ_MSG_ID` 건수 |
| | `alertTaskCnt` | number | | `DELAYED` + `INCOMPLETE` 업무 수 |

- 정렬: `LAST_MSG_DT DESC`, 없으면 `REG_DT DESC`

### 후속 수정 반영 (F-11, 2026-12-20)

근거: `11_FRIEND_CHAT.md` §7-10·§7-11.

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Request 추가 | `tabCd` | string | `ALL`(기본) / `WORK`(거래처·업체: `PARTNER`·`COMPANY`) / `PERSONAL`(친구·그룹: `DIRECT`·`GROUP`) |
| Response 추가 | `rooms[].roomTypeCd` | string | `DIRECT` / `GROUP` / `PARTNER` / `COMPANY` |
| | `rooms[].notiLevelCd` | string | 내 알림 단계. `OFF`면 안 읽은 배지를 회색(`#3D2B1F` 40%)으로 |
| | `tabUnread` | object | `{ ALL, WORK, PERSONAL }` 안 읽은 방 수 (`_000002`) |

- 내가 차단한(`BLOCKED`) 상대와의 1:1 방은 목록에서 숨깁니다(`11_FRIEND_CHAT.md` §4.1).
- 화면: 상단 탭 3개 "전체 / 거래처·업체 / 친구·그룹" + 탭별 안 읽은 배지(`#FF5A5F`). 방 행에 거래처 방은 "거래처", 업체 방은 "업체" 글자 배지.

### 후속 수정 반영 (F-06, 2026-12-20)

근거: `docs/Web/README.md` §7.

- 목록은 운영 중(`TB_CHAT_ROOM.DEL_YN='N'`)이고 내 행이 `LEAVE_YN='N'`인 방만 보여 줍니다.
- `room:closed`를 받으면 해당 행을 회색(`#3D2B1F` 40%) "종료됨"으로 바꾸고, 다음 조회부터 목록에서 빠집니다.
- `room:member-left`의 `userIds[]`에 내가 있으면 해당 행을 바로 제거하고 탭별 안 읽은 수를 다시 계산합니다.

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 아래 탭 "대화"이고 로그인하면 처음 보이는 화면입니다. 전체·상담·친구·그룹 탭은 직원에게만 보입니다. 새 메시지가 오면 그 줄만 바꿔 맨 위로 올립니다. 아래 탭의 숫자는 안 읽은 대화방 수입니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_CHT_ROM_LST_010000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 1개: `GET /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 조건 |
|---|---|---|
| `TB_CHAT_ROOM_MBR` | SELECT | `USER_ID = 로그인 사용자`, `LEAVE_YN = 'N'` |
| `TB_CHAT_ROOM` | SELECT | `DEL_YN = 'N'` |
| `TB_CHAT_MSG` | SELECT | 최근 메시지, 안 읽은 수 |
| `TB_USER` | SELECT | DIRECT 방 상대 이름 |
| `TB_TASK_ITEM` | SELECT | 지연·미완료 업무 수 |
| `TB_USER_FRIEND` | SELECT | 차단한 1:1 방 숨김 (F-11) |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 처리 |
|---|---|---|---|---|
| 수신 | `room:updated` | `user:{USER_ID}` | `{ roomId, lastMsgCn, lastMsgDt, unreadCnt }` | 해당 행 갱신 후 맨 위로 이동 |
| 수신 | `room:created` | `user:{USER_ID}` | `{ roomId, roomTypeCd, roomNm }` | 목록 맨 위에 추가 |

- 이 화면은 이벤트를 **수신만** 합니다. 발신은 `A_Dawon_CHT_ROM_DTL_020000`, `A_Dawon_CHT_ROM_REG_010100`의 Service가 담당합니다.
- R2: 없음

- (F-11) `room:created` payload의 `roomTypeCd`로 현재 탭에 넣을지 판단합니다.

- (F-06) 수신 `room:closed` → `user:{USER_ID}` `{ roomId, closedDt }`, 수신 `room:member-left` → `user:{USER_ID}` `{ roomId, userIds[], newOwnerUserId }` (발신: `W_Dawon_CHT_ROM_DTL_520000`)

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 방 목록 탭(전체/거래처·업체/친구·그룹), 방 종류·알림 단계, 차단 방 숨김 | Claude Code |
| 2026-12-20 | 수정 | F-06 반영: 종료·퇴장 방 제외, `room:closed`·`room:member-left` 수신 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_CHT_ROM_LST_010000` → `A_MeerKat_CHT_ROM_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_CHT_ROM_LST_010000` → `A_Dawon_CHT_ROM_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_CHT_ROM_LST_010000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
