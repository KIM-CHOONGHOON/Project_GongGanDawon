# W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_TSK_SHR_REG_010000` · 대응 APP `A_Dawon_TSK_SHR_REG_010000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 일정·업무(`TSK`) > 공유(`SHR`) > 등록(`REG`) |
| 일련번호 | `510000` (Root 51 = 일반 사용자 Root 01 + 50) |
| 대응 일반 사용자 | `W_Dawon_TSK_SHR_REG_010000` 일정·약속·업무 공유 등록 |
| 하위 화면 | `W_Dawon_TSK_STS_REG_510200` 업무 상태 이력·증빙 관리 (Child 01은 예약) |
| 화면 경로 | `/web/admin/dawon/tsk/shr/reg/510000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` |
| 목적 | 관리자가 대화방을 골라 일정·약속·업무를 등록하고, **여러 담당자에게 같은 업무를 한 번에 배정** |

**화면 구성 (관리자 공통 레이아웃, 단계형 폼)**

| 단계 | 구성 |
|---|---|
| ① 대화방 선택 | 검색(방 이름, 2자 이상) → 결과 표(방 이름 · 유형 · 참여자 수 · 최근 활동) 중 1개 선택. 종료된 방은 제외 |
| ② 업무 입력 | 유형(일정/약속/업무) · 제목* · 내용 · 장소 · 시작 일시 · 마감 일시* |
| ③ 담당자 선택 | 선택한 대화방 참여자 체크 목록(전체 선택 지원). **담당자 1명당 업무 1건**이 생성된다는 안내 문구 |
| ④ 확인 | "대화방 {이름}에 업무 n건을 배정합니다" 요약 → "배정하기" |
| 결과 | 생성된 업무ID 목록, `W_Dawon_TSK_STS_REG_510200` 바로가기 |

**동작 규칙**
- 담당자는 1~50명입니다. 담당자마다 `TB_TASK_ITEM` 1건과 업무 카드 메시지 1건이 생성됩니다.
- 업무 카드의 발신자는 관리자이며, 대화방에는 "관리자" 라벨로 표시됩니다(관리자가 참여자가 아니어도 됨).
- 마감 일시는 현재 이후, 시작 일시 이후여야 합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_SHR_REG_510000` | `Web/Dawon/src/pages/admin/tsk/W_Dawon_TSK_SHR_REG_510000.jsx` |
| BE | `W_Dawon_TSK_SHR_REG_510000` | – |
| Route | `Route_W_Dawon_TSK_SHR_REG_510000` | `backend/src/routes/web/admin/dawon/tsk/Route_W_Dawon_TSK_SHR_REG_510000.js` |
| Service | `Service_W_Dawon_TSK_SHR_REG_510000` | `backend/src/services/web/admin/dawon/tsk/Service_W_Dawon_TSK_SHR_REG_510000.js` |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000001` | 배정 대상 대화방 목록 (그룹 대화방·직원 상담방, 방 이름 또는 참여자 이름, 전체 건수, 페이징) |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000002` | 대화방과 참여 중인 회원 (담당자 후보) |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000003` | 업무 등록 (팀·종일 여부·대표 담당자) |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000004` | 업무 카드 메시지 등록 |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000005` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000006` | 담당자 알림 등록 |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000007` | 팀 목록·확인 (같은 대화방, 사용 중) |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000008` | 담당자 행 등록 (ASSIGNEE, 확인 WAIT) |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000009` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_510000_000010` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/tsk/shr/reg/510000/rooms` — 대화방 검색

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `keyword` | string | Y | 방 이름 2자 이상 |
| | `page` / `size` | number | N | 기본 1 / 20 |
| Response `data.rooms[]` | `roomId`, `roomTypeCd`, `roomNm` | string | | `DEL_YN='N'`만 |
| | `mbrCnt` | number | | |
| | `lastMsgDt` | string | | |

### 3.2 `GET /api/web/admin/dawon/tsk/shr/reg/510000/members?roomId=` — 담당자 후보

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Response `data.members[]` | `userId`, `userNm`, `roomRoleCd` | string | `LEAVE_YN='N'`, 사용자 `INACTIVE` 제외 |

### 3.3 `POST /api/web/admin/dawon/tsk/shr/reg/510000` — 업무 배정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | |
| | `taskTypeCd` | string | Y | `SCHEDULE` / `APPOINTMENT` / `WORK` |
| | `taskTitle` | string(200) | Y | |
| | `taskCn` | string | N | 최대 4,000자 |
| | `placeNm` | string(200) | N | |
| | `startDt` | string | N | |
| | `dueDt` | string | Y | |
| | `assigneeUserIds[]` | array | Y | 1~50명, 모두 대화방 참여자 |
| Response `data.tasks[]` | `taskId`, `assigneeUserId`, `msgId` | string | | 생성 결과 |

처리 순서 (단일 트랜잭션 — 일부라도 실패하면 전체 롤백)
1. `_000002`로 담당자 전원이 참여자인지 확인합니다. 한 명이라도 아니면 `4000`과 함께 해당 ID를 반환합니다.
2. 담당자마다 다음을 실행합니다.
   - `TASK_ID`를 채번해 `_000003`으로 등록합니다(`PENDING`, `REG_USER_ID` = 관리자).
   - `MSG_ID`를 채번해 `_000004` 업무 카드 메시지를 등록합니다.
   - `NOTICE_ID`를 채번해 `_000006`으로 담당자 알림을 등록합니다. `LINK_PGM_ID`는 `A_Dawon_TSK_STS_REG_010200`이고, WEB에서 열면 `W_Dawon_TSK_STS_REG_010200`으로 연결합니다.
3. `_000005`로 최근 메시지를 마지막 카드 기준으로 1회 갱신합니다.
4. 커밋 후 소켓 이벤트를 보냅니다.

### 3.4 후속 수정 반영 (F-02, 2026-12-20)

근거: `08_TEAM_SCHEDULE.md` §2 (결정 D-22 ④).

- 관리자 배정은 지금처럼 **담당자마다 업무 1건**을 만들고, 각 업무에 `_000008`로 담당자 1행(`ASSIGNEE`)을 넣습니다(대표 담당자와 같음).
- Request에 `teamId`(선택, `_000007` 확인), `allDayYn`(선택) 추가.

### 3.5 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- **그룹 대화방과 직원 상담방만** 배정합니다. 회원끼리의 1:1 방은 `TSK_E_0019`.
- 대화방 검색은 2자 이상. 후보 응답에 `teams[]`·`taskTypes[]`를 함께 줍니다.
- 담당자 1~50명(`TSK_E_0020`), 지금 참여 중인 사람만(`TSK_E_0007`), 마감은 지금보다 뒤(`TSK_E_0021`). 담당자마다 업무 1건이고 하나라도 실패하면 모두 되돌립니다.
- 대화방에 없는 관리자가 보낸 카드는 회원 화면에 이름 대신 **"공간다원 관리자"**와 "관리자" 칩으로 보입니다(`adminYn`).
- 배정한 뒤 고치거나 취소하는 일은 방장이 일정 상세에서 합니다(등록자가 대화방에 없을 때의 규칙, D-63).
- 커밋 뒤 `message:new`(카드마다)·`room:updated`·`task:changed`(`CREATED`, 한 번)·`notice:new`.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM` | SELECT, UPDATE | |
| `TB_CHAT_ROOM_MBR` | SELECT | 담당자 검증 |
| `TB_USER` | SELECT | |
| `TB_TASK_ITEM` | INSERT | 담당자 수만큼 |
| `TB_CHAT_MSG` | INSERT | 업무 카드 (`SEND_USER_ID` = 관리자) |
| `TB_NOTICE_MSG` | INSERT | 담당자 알림 |
| `TB_CHAT_ROOM_TEAM` | SELECT | 팀 확인 (F-02) |
| `TB_TASK_MBR` | INSERT | 담당자 행 (F-02) |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `task:created` | `room:{ROOM_ID}` | 업무 카드 메시지 (`sendUserNm: "관리자"`) — 담당자 수만큼 | 커밋 후 |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn:'[업무] {제목}', lastMsgDt }` | 커밋 후 1회 |
| 발신(BE) | `notice:new` | 담당자 `user:{USER_ID}` | `{ noticeId, noticeTitle, linkPgmId, refId }` | 커밋 후 |

- 모두 기존 이벤트이므로 APP·WEB 일반 사용자 화면은 수정 없이 실시간 반영됩니다.
- R2: 없음

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50) | Claude Code |
| 2026-12-20 | 수정 | F-02 반영: 담당자 행(`TB_TASK_MBR`)·팀·종일 여부 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_SHR_REG_510000` → `W_MeerKat_TSK_SHR_REG_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_SHR_REG_510000` → `W_Dawon_TSK_SHR_REG_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 3개, Query `_000009`·`_000010` 신규). 1:1 방 배정 제외 | Claude Code |
