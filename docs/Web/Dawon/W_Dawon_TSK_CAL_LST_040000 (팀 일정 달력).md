# W_Dawon_TSK_CAL_LST_040000 (팀 일정 달력)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_TSK_CAL_LST_040000` · 대응 관리자 `W_Dawon_TSK_CAL_LST_540000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 일정·업무(`TSK`) > 달력(`CAL`) > 목록(`LST`) |
| 일련번호 | `040000` (Root 04 — 대분류 `TSK` 단위 채번) |
| 대응 APP | `A_Dawon_TSK_CAL_LST_040000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_TSK_CAL_LST_540000` 전체 팀 일정 현황 |
| 상위 화면 | – |
| 주 사용자 | 대화방 참여자 |
| 진입 | 대화방 메뉴 "일정 달력"(후속 수정 F-02에서 진입 추가), 알림 |
| 이동 화면 | `W_Dawon_TSK_STS_REG_010200` 상태·증빙 등록, `W_Dawon_TSK_SHR_REG_010000` 일정 등록, `W_Dawon_TSK_TEM_REG_030000` 팀 관리 |
| 화면 경로 | `/web/dawon/tsk/cal/lst/040000` |
| 접근 권한 | `requireAuth` + 대화방 참여자 |
| 근거 설계서 | `docs/Design/` `08_TEAM_SCHEDULE.md` §2~§4 |
| 목적 | 대화방의 팀별·일자별·시간대별 일정을 월·주·일 달력으로 보고, 참석자·담당자별 확인 현황을 확인하며 내 참석 여부를 응답 |

**화면 구성 (WEB 일반 사용자 레이아웃, 중앙 대화 영역 대신 전체 폭 달력 (좌측 대화방 목록 360px 유지))**

| 영역 | 구성 |
|---|---|
| 상단 바 | 보기 전환, 날짜 이동, 팀·참석자·상태 필터, "일정 등록" |
| 달력 | 월: 7열 격자 / 주: 7열 × 시간 / 일: 팀별 열 × 시간 |
| 우측 상세 패널 (320px) | 선택 일정의 참석자 표, 내 응답 버튼 |

**동작 규칙**
- 조회 범위: 월 보기 = 해당 월 앞뒤 주 포함 최대 6주, 주 = 7일, 일 = 1일
- 참석 응답은 해당 일정의 `TB_TASK_MBR` 본인만 가능. 완료·사유·증빙은 상태 등록 화면에서 처리
- 일정에 `TB_TASK_MBR` 행이 없으면(기존 업무) 대표 담당자만 표시
- 연관 후속 수정(이 문서 범위 밖, 별도 요청): F-02 진입 추가, F-03 업무 등록·상태 등록 화면의 팀·참석자(`TB_TASK_MBR`) 반영

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_CAL_LST_040000` | `Web/Dawon/src/pages/user/tsk/W_Dawon_TSK_CAL_LST_040000.jsx` |
| BE | `W_Dawon_TSK_CAL_LST_040000` | – |
| Route | `Route_W_Dawon_TSK_CAL_LST_040000` | `backend/src/routes/web/user/dawon/tsk/Route_W_Dawon_TSK_CAL_LST_040000.js` |
| Service | `Service_W_Dawon_TSK_CAL_LST_040000` | `backend/src/services/web/user/dawon/tsk/Service_W_Dawon_TSK_CAL_LST_040000.js` |
| Query 파일 | `Query_W_Dawon_TSK_CAL_LST_040000` | `backend/src/queries/web/user/dawon/tsk/Query_W_Dawon_TSK_CAL_LST_040000.js` |
| Query | `Query_W_Dawon_TSK_CAL_LST_040000_000001` | 대화방 참여자 확인 |
| Query | `Query_W_Dawon_TSK_CAL_LST_040000_000002` | 팀 목록 |
| Query | `Query_W_Dawon_TSK_CAL_LST_040000_000003` | 기간 일정 목록 (대화방·팀·내 일정·상태 필터, 확인·완료 인원) |
| Query | `Query_W_Dawon_TSK_CAL_LST_040000_000004` | (폐지 2027-01-01, D-63) 일정별 참석자·담당자 현황 (일정ID 목록) |
| Query | `Query_W_Dawon_TSK_CAL_LST_040000_000005` | (폐지 2027-01-01, D-63) 내 참석 응답 갱신 |
| Query | `Query_W_Dawon_TSK_CAL_LST_040000_000006` | (폐지 2027-01-01, D-63) 참석 응답 대상 조회 (본인 행, FOR UPDATE) |
| Query | `Query_W_Dawon_TSK_CAL_LST_040000_000007` | 내 대화방 목록 (필터용, 1:1 방은 상대 이름) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`

### 3.1 `GET /api/web/dawon/tsk/cal/lst/040000?roomId=&viewCd=&baseDt=&teamId=&myYn=&taskStsCd=` — 달력 조회

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y |  |
|  | `viewCd` | string | N | `MONTH`(기본) / `WEEK` / `DAY` |
|  | `baseDt` | string | N | 기본 오늘 |
|  | `teamId` | string | N |  |
|  | `myYn` | string | N | `Y`면 내가 참석자·담당자인 일정만 |
|  | `taskStsCd` | string | N | 콤마 구분 |
| Response `data.teams[]` | `teamId`, `teamNm` |  |  |  |
| `data.tasks[]` | `taskId`, `taskTypeCd`, `taskTitle`, `startDt`, `dueDt`, `allDayYn`, `teamId`, `teamNm`, `taskStsCd`, `assigneeUserNm` |  |  |  |
|  | `confirmCnt`, `acceptCnt`, `doneCnt`, `mbrCnt` | number |  |  |
| `data.tasks[].members[]` | `userId`, `userNm`, `taskMbrRoleCd`, `confirmStsCd`, `taskStsCd` |  |  |  |
| `data.range` | `fromDt`, `toDt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` 참여 확인 → `_000002` 팀 → `_000003` 기간 일정 → `_000004` 참석자 현황 병합

### 3.2 `PUT /api/web/dawon/tsk/cal/lst/040000/confirm` — 내 참석 응답 (폐지 2027-01-01, D-63 — `W_Dawon_TSK_STS_REG_010200`에서 응답)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `taskId` | string | Y |  |
|  | `confirmStsCd` | string | Y | `ACCEPT` / `DECLINE` |
| Response `data` | `confirmStsCd`, `confirmDt` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 대상 잠금(본인 행) → 없으면 `4030` → `_000005` 갱신 → 커밋 후 `task:member-status`

### 3.3 개발 반영 (D-63)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.**

- **진입**: 회원 위쪽 메뉴 "일정", 직원 메뉴 업무·일정 관리 > 내 일정, 대화방의 "일정" 탭(`?roomId=`). 대화방 목록은 함께 띄우지 않고 달력이 전체 폭을 씁니다.
- **조회 범위**: `roomId`가 없으면 내가 참석자·담당자인 **모든 대화방의 일정**, 있으면 그 대화방의 일정. 고른 조건(보기·날짜·대화방·팀·상태·내 일정만)은 주소에 남습니다.
- **월**: 하루 3건까지 보이고 나머지는 "n개 더"를 누르면 일 보기로 갑니다. **주·일**: 07~22시를 기본으로 일정에 맞춰 넓히고, 겹치면 나란히 그립니다. 종일이거나 여러 날에 걸친 일정은 위쪽 "종일" 줄, 마감만 있는 일정은 마감 전 30분 칸에 그립니다. 팀별로 열을 나누지 않고 팀 필터로 봅니다.
- 지연된 일정은 변경 예정일까지 이어서 그립니다. 점선 테두리는 내가 아직 참석 여부를 알리지 않은 일정, 금색 테두리는 24시간 안에 마감되는 일정입니다.
- 일정을 누르면 상세 창이 이 화면 위에 열리고, 참석 응답과 참석자 표는 그 창에 있습니다(오른쪽 상세 패널은 두지 않음).
- 일정 등록은 대화방을 골랐을 때 할 수 있습니다.
- 응답: `range{ fromDt, toDt }`, `rooms[]`, `teams[]`, `types[]`, `statuses[]`, `overYn`(500건 초과), `tasks[]{ taskId, roomId, roomNm, taskTypeCd, taskTitle, placeNm, startDt, dueDt, changedDueDt, allDayYn, taskStsCd, teamId, teamNm, myConfirmStsCd, mbrCnt, acceptCnt, waitCnt, doneCnt }`. `members[]`는 보내지 않습니다.
- `task:changed`·`team:updated`와 소켓 재연결 때 0.5초 모아 다시 조회합니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_TASK_ITEM` | SELECT | `IX_TASK_ITEM_04` |
| `TB_TASK_MBR` | SELECT, UPDATE |  |
| `TB_CHAT_ROOM_TEAM` | SELECT |  |
| `TB_CHAT_ROOM_MBR` | SELECT |  |
| `TB_USER` | SELECT |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `task:member-status` | `room:{ROOM_ID}` | `{ taskId, userId, confirmStsCd, taskStsCd, taskSummaryStsCd }` | 응답 커밋 후 |
| 수신(BE→FE) | `task:created` / `task:status` / `task:member-status` / `team:updated` | `room:{ROOM_ID}` |  | 보이는 범위 재조회(1초 디바운스) |

### 5.2 R2

- R2 처리 없음.

- **소켓 (D-63)**: 일정이 등록·수정·취소되거나 상태·참석 확인이 바뀌면 그 대화방 참여자마다 `user:{USER_ID}` 채널로 **`task:changed`** 하나를 보냅니다: `{ roomId, action: CREATED | UPDATED | CANCELED | STATUS | CONFIRM, task: { taskId, taskTypeCd, taskTitle, startDt, dueDt, allDayYn, taskStsCd, cancelYn } | null, summary: { doneCnt, delayedCnt, incompleteCnt, pendingCnt } }`. 위의 `task:created`·`task:status`·`task:member-status`를 대신합니다(대화방을 열지 않은 달력·현황 화면도 받게 하기 위함). 커밋 뒤 발신.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_TSK_CAL_LST_040000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_CAL_LST_040000` → `W_MeerKat_TSK_CAL_LST_040000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_CAL_LST_040000` → `W_Dawon_TSK_CAL_LST_040000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: Frontend·Backend 개발 완료 (API 1개, `/confirm` 폐지, Query `_000007` 신규·`_000004`~`_000006` 폐지). 모든 대화방의 내 일정 보기 추가 | Claude Code |
