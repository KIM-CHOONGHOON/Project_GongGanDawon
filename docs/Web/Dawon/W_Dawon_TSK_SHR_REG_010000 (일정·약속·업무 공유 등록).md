# W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_TSK_SHR_REG_010000` · 대응 관리자 `W_Dawon_TSK_SHR_REG_510000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 일정·업무(`TSK`) > 공유(`SHR`) > 등록(`REG`) |
| 일련번호 | `010000` (Root 01) |
| 대응 APP | `A_Dawon_TSK_SHR_REG_010000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_TSK_SHR_REG_510000` |
| 하위 화면 | `W_Dawon_TSK_STS_REG_010200` 사유 및 증빙 등록 (Child 01은 예약) |
| 화면 경로 | `/web/dawon/tsk/shr/reg/010000` |
| 접근 권한 | 해당 대화방 참여자 |
| 목적 | 대화방 안에서 일정·약속·업무를 등록하고 담당자를 지정해 업무 카드로 공유 |

**화면 구성 (우측 슬라이드 패널 480px)**

| 영역 | 구성 |
|---|---|
| 헤더 | "일정·약속·업무 공유", 대상 대화방 이름, 닫기 |
| 유형 | 세그먼트: 일정 / 약속 / 업무 |
| 입력 | 제목* · 내용(여러 줄) · 장소(약속일 때만) · 시작 일시 · 마감(약속) 일시* — 날짜·시간 선택기 |
| 담당자 | 대화방 참여자 드롭다운(검색 가능, 기본값 본인) |
| 하단 버튼 | "취소" (보조) / "공유하기" (기본) |

**동작 규칙**
- 마감 일시는 시작 일시 이후여야 합니다(위반 시 필드 아래 `#FF5A5F` 안내).
- 공유 후 패널을 닫고, 대화방에 업무 카드 메시지가 실시간으로 추가됩니다.
- 입력 중 닫기를 누르면 확인 대화상자를 띄웁니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_SHR_REG_010000` | `Web/Dawon/src/pages/user/tsk/W_Dawon_TSK_SHR_REG_010000.jsx` |
| BE | `W_Dawon_TSK_SHR_REG_010000` | – |
| Route | `Route_W_Dawon_TSK_SHR_REG_010000` | `backend/src/routes/web/user/dawon/tsk/Route_W_Dawon_TSK_SHR_REG_010000.js` |
| Service | `Service_W_Dawon_TSK_SHR_REG_010000` | `backend/src/services/web/user/dawon/tsk/Service_W_Dawon_TSK_SHR_REG_010000.js` |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000001` | 대화방 정보와 참여 중인 회원 (등록자·참석자·담당자 확인) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000002` | 업무 등록 (팀·종일 여부·대표 담당자) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000003` | 업무 카드 메시지 등록 |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000004` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000005` | 참석자·담당자 알림 등록 |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000006` | 팀 목록·확인 (같은 대화방, 사용 중) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000007` | 팀원 목록 (참석자 기본값) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000008` | 참석자·담당자 등록 (뺐다가 다시 넣으면 처음 상태로) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000009` | 친구 여부 확인 (1:1 대화방) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000010` | 수정·취소할 업무 잠금 조회 (FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000011` | 참석자·담당자 목록 (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000012` | 업무 수정 (마감이 바뀌면 지연 예정일을 지움) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000013` | 업무 취소 (논리 삭제) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000014` | 참석자·담당자 제외 (논리 삭제) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000015` | 수정·취소 안내 시스템 메시지 등록 (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000016` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000017` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000018` | 일시가 바뀌면 참석 응답 초기화 (등록자 제외) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000019` | 업무 전체 상태 갱신 (참석자가 바뀐 뒤 다시 계산) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_SHR_REG_010000_000020` | 참석자·담당자 역할 변경 (2027-01-01 추가) |

## 3. 입출력 스펙

### `POST /api/web/dawon/tsk/shr/reg/010000`

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | 공유할 대화방 |
| | `taskTypeCd` | string | Y | `SCHEDULE` / `APPOINTMENT` / `WORK` |
| | `taskTitle` | string(200) | Y | 제목 |
| | `taskCn` | string | N | 내용 (최대 4,000자) |
| | `placeNm` | string(200) | N | 장소 |
| | `startDt` | string | N | `YYYY-MM-DD HH:mm:ss` |
| | `dueDt` | string | Y | `startDt` 이후여야 함 |
| | `assigneeUserId` | string | Y | 대화방 참여자여야 함 |
| Response `data` | `taskId` | string | | 업무ID |
| | `msgId` | string | | 업무 카드 메시지ID |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000001`로 등록자와 담당자가 모두 참여자(`LEAVE_YN='N'`)인지 확인, 아니면 `4030`
2. `TASK_ID` 채번 → `_000002` 등록 (`TASK_STS_CD='PENDING'`)
3. `MSG_ID` 채번 → `_000003` 업무 카드 메시지(`MSG_TYPE_CD='TASK'`, `TASK_ID` 연결) → `_000004` 최근 메시지 갱신
4. 담당자가 등록자와 다르면 `NOTICE_ID` 채번 → `_000005` 알림 등록 (`NOTICE_TYPE_CD='TASK'`, `LINK_PGM_ID='W_Dawon_TSK_STS_REG_010200'`, `REF_ID=TASK_ID`)
5. 커밋 후 소켓 emit

### 후속 수정 반영 (F-02, 2026-12-20)

근거: `08_TEAM_SCHEDULE.md` §2·§4 (결정 D-22).

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request 추가 | `teamId` | string | N | 팀 일정이면 팀ID (`_000006`로 같은 방·사용 중 확인, 아니면 `4000`) |
| | `allDayYn` | string | N | `Y`면 `startDt`·`dueDt`를 날짜로만 받고 `00:00:00`·`23:59:59`로 저장 |
| | `members[]` | array | N | `{ userId, taskMbrRoleCd: ATTENDEE / ASSIGNEE }`, 최대 100명. 비우고 `teamId`가 있으면 `_000007` 팀원 전원을 참석자로 |
| 변경 | `assigneeUserId` | string | 조건 | **대표 담당자**. 없으면 `members[]`의 첫 `ASSIGNEE`. 담당자가 한 명도 없으면 `4000` |
| Response 추가 | `memberCnt` | number | | 등록된 참석자·담당자 수 |

**처리 순서 변경 (단일 트랜잭션)**: `_000001`로 등록자·참석자·담당자 전원 참여 확인 → `_000002`(`TEAM_ID`, `ALL_DAY_YN`) → `_000008` 참석자·담당자마다 1행(대표 담당자 포함, 중복 제거) → `_000003`·`_000004` → `_000005` 참석자·담당자 알림(등록자 제외) → 커밋 후 emit.
- 화면: 팀 선택 칩, "종일" 스위치, 참석자·담당자 선택(대화방 참여자 중, 역할 토글).

### 개발 반영 (D-63)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.**

- **화면**: 지금 보던 화면(대화방·달력) 위에 오른쪽 패널로 엽니다(주소 `?taskForm={대화방ID|업무ID}&taskDate=`). 화면 경로로 직접 들어오면 달력 위에 열립니다. 업무ID를 주면 수정 화면이 됩니다.
- **누가**: 등록은 대화방 참여자, 수정·취소는 등록한 사람. 등록한 사람이 대화방을 나갔으면 방장이 할 수 있습니다. 종료된 방(`TSK_E_0003`)과 친구가 아닌 1:1 방(`TSK_E_0004`)은 막습니다.
- **화면 권한**: `requireAuth` + `requirePgmAuth`. 오류 문구는 `TB_MESSAGE_MASTER`, `data.detailCd`는 메시지 코드입니다.

| Method | 경로 | 요청 | 응답 |
|---|---|---|---|
| GET | `/api/web/dawon/tsk/shr/reg/010000?roomId=` 또는 `?taskId=` | – | `roomId`, `roomNm`, `taskTypes[]`, `mbrRoles[]`, `members[]{ userId, dispNm, meYn }`, `teams[]{ teamId, teamNm, userIds[] }`, `task`(수정일 때 지금 값) |
| POST | `/api/web/dawon/tsk/shr/reg/010000` | `roomId`, `taskTypeCd`, `taskTitle`, `taskCn`, `placeNm`, `startDt`, `dueDt`, `allDayYn`, `teamId`, `members[]{ userId, taskMbrRoleCd }` | `taskId`, `memberCnt` |
| PUT | `/api/web/dawon/tsk/shr/reg/010000` | `taskId` + 위와 같음 | `taskId` |
| PUT | `/api/web/dawon/tsk/shr/reg/010000/cancel` | `taskId` | `taskId` |

- `members[]`는 필수이고 담당자가 한 명 이상 있어야 합니다(`TSK_E_0006`). 대표 담당자(`ASSIGNEE_USER_ID`)는 첫 담당자로 서버가 정하며 `assigneeUserId`는 받지 않습니다. 팀을 고르면 화면이 팀원을 참석자로 채웁니다.
- 등록한 본인은 참석으로, 나머지는 미확인으로 시작합니다.
- **수정**: 일시가 바뀌면 등록자를 뺀 사람의 참석 응답을 다시 받고, 마감이 바뀌면 지연 예정일을 지웁니다. 참석자가 바뀌면 전체 상태를 다시 계산합니다. 새로 들어온 사람에게는 등록 알림, 나머지에게는 변경 알림을 보냅니다.
- **취소**: 논리 삭제. 되돌릴 수 없고 달력·할 일·현황에서 빠집니다. 대화의 업무 카드는 "취소된 일정"으로 바뀌며 참석자에게 알림을 보냅니다.
- 알림은 `NOTICE_TYPE_CD='TASK'`, 이동 화면은 `W_Dawon_TSK_STS_REG_010200`이고 커밋 뒤 `emitNotices()`를 부릅니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM_MBR` | SELECT | 참여 검증 |
| `TB_TASK_ITEM` | INSERT | |
| `TB_CHAT_MSG` | INSERT | 업무 카드 메시지 |
| `TB_CHAT_ROOM` | UPDATE | 최근 메시지 |
| `TB_NOTICE_MSG` | INSERT | 담당자 알림 |
| `TB_CHAT_ROOM_TEAM` | SELECT | 팀 확인 (F-02) |
| `TB_CHAT_ROOM_TEAM_MBR` | SELECT | 팀원 기본 참석자 (F-02) |
| `TB_TASK_MBR` | INSERT | 참석자·담당자 (F-02) |
| `TB_TASK_ITEM`·`TB_TASK_MBR` | SELECT, UPDATE | 수정·취소 (D-63) |
| `TB_USER_FRIEND` | SELECT | 1:1 방 친구 확인 (D-63) |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `task:created` | `room:{ROOM_ID}` | `{ msgId, msgTypeCd:'TASK', task:{ taskId, taskTypeCd, taskTitle, dueDt, assigneeUserNm, taskStsCd } }` | 커밋 후 |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn:'[업무] {제목}', lastMsgDt }` | 커밋 후 |
| 발신(BE) | `notice:new` | `user:{담당자ID}` | `{ noticeId, noticeTitle, linkPgmId, refId }` | 담당자 ≠ 등록자일 때 |

- R2: 없음 (증빙은 `W_Dawon_TSK_STS_REG_010200`)

- (F-02) `task:created` payload의 `task`에 `teamId`, `teamNm`, `allDayYn`, `memberCnt` 추가

- **소켓 (D-63)**: 일정이 등록·수정·취소되거나 상태·참석 확인이 바뀌면 그 대화방 참여자마다 `user:{USER_ID}` 채널로 **`task:changed`** 하나를 보냅니다: `{ roomId, action: CREATED | UPDATED | CANCELED | STATUS | CONFIRM, task: { taskId, taskTypeCd, taskTitle, startDt, dueDt, allDayYn, taskStsCd, cancelYn } | null, summary: { doneCnt, delayedCnt, incompleteCnt, pendingCnt } }`. 위의 `task:created`·`task:status`·`task:member-status`를 대신합니다(대화방을 열지 않은 달력·현황 화면도 받게 하기 위함). 커밋 뒤 발신.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_TSK_SHR_REG_010000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-02 반영: 팀·종일 여부, 참석자·담당자 여러 명(`TB_TASK_MBR`), 대표 담당자 유지 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_SHR_REG_010000` → `W_MeerKat_TSK_SHR_REG_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_SHR_REG_010000` → `W_Dawon_TSK_SHR_REG_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: Frontend·Backend 개발 완료 (API 4개 — GET·PUT·`/cancel` 신규, Query `_000009`~`_000020` 신규). 수정·취소, 겹침 창, `task:changed` 통일 | Claude Code |
