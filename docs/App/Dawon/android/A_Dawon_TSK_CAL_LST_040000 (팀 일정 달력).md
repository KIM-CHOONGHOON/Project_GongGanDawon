# A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 일정·업무(`TSK`) > 달력(`CAL`) > 목록(`LST`) |
| 일련번호 | `040000` (Root 04 — 대분류 `TSK` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_TSK_CAL_LST_040000` · WEB 관리자 `W_Dawon_TSK_CAL_LST_540000` |
| 상위 화면 | – |
| 주 사용자 | 대화방 참여자 |
| 진입 | 대화방 메뉴 "일정 달력"(후속 수정 F-02에서 진입 추가), 알림 |
| 이동 화면 | `A_Dawon_TSK_STS_REG_010200` 상태·증빙 등록, `A_Dawon_TSK_SHR_REG_010000` 일정 등록, `A_Dawon_TSK_TEM_REG_030000` 팀 관리 |
| 화면 경로 | `/android/dawon/tsk/cal/lst/040000` |
| 접근 권한 | `requireAuth` + 대화방 참여자 |
| 근거 설계서 | `docs/Design/` `08_TEAM_SCHEDULE.md` §2~§4 |
| 목적 | 대화방의 팀별·일자별·시간대별 일정을 월·주·일 달력으로 보고, 참석자·담당자별 확인 현황을 확인하며 내 참석 여부를 응답 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 상단: 보기 전환(월/주/일), 날짜 이동, 오늘
- 필터 칩: 팀(전체·팀별), 참석자(나만), 상태(대기·완료·지연·미완료)
- 월: 날짜 칸에 상태 색 점 + 건수. 날짜 탭 → 하단 시트 일정 목록
- 주·일: 07:00~22:00 30분 격자, 종일 일정은 상단 줄. 같은 시간 팀이 겹치면 팀별 열
- 일정 카드: 제목, 시간, 팀명, 상태 칩, 확인 현황 "확인 3/5 · 완료 2/5"
- 카드 탭 → 상세 시트: 참석자·담당자별 확인(미확인/참석/불참)·상태, 내 응답 버튼(참석/불참), "상태·증빙 등록" 이동

**동작 규칙**
- 조회 범위: 월 보기 = 해당 월 앞뒤 주 포함 최대 6주, 주 = 7일, 일 = 1일
- 참석 응답은 해당 일정의 `TB_TASK_MBR` 본인만 가능. 완료·사유·증빙은 상태 등록 화면에서 처리
- 일정에 `TB_TASK_MBR` 행이 없으면(기존 업무) 대표 담당자만 표시
- 연관 후속 수정(이 문서 범위 밖, 별도 요청): F-02 진입 추가, F-03 업무 등록·상태 등록 화면의 팀·참석자(`TB_TASK_MBR`) 반영

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_TSK_CAL_LST_040000` | `App/Dawon/android/frontend/src/pages/tsk/A_Dawon_TSK_CAL_LST_040000.tsx` |
| BE | `A_Dawon_TSK_CAL_LST_040000` | – |
| Route | `Route_A_Dawon_TSK_CAL_LST_040000` | `App/Dawon/android/router/tsk/Route_A_Dawon_TSK_CAL_LST_040000.js` |
| REST API | `RestApi_A_Dawon_TSK_CAL_LST_040000` | `App/Dawon/android/restAPI/tsk/RestApi_A_Dawon_TSK_CAL_LST_040000.js` |
| Service | `Service_A_Dawon_TSK_CAL_LST_040000` | `App/Dawon/android/service/tsk/Service_A_Dawon_TSK_CAL_LST_040000.js` |
| Query 파일 | `Query_A_Dawon_TSK_CAL_LST_040000` | `App/Dawon/android/Query/tsk/Query_A_Dawon_TSK_CAL_LST_040000.js` |
| Query | `Query_A_Dawon_TSK_CAL_LST_040000_000001` | 대화방 참여자 확인 |
| Query | `Query_A_Dawon_TSK_CAL_LST_040000_000002` | 팀 목록 |
| Query | `Query_A_Dawon_TSK_CAL_LST_040000_000003` | 기간 일정 목록 (대화방·팀·내 일정·상태 필터, 확인·완료 인원) |
| Query | `Query_A_Dawon_TSK_CAL_LST_040000_000004` | (폐지 2027-01-02, D-72 — 만들지 않음) 일정별 참석자·담당자 현황 (일정ID 목록) |
| Query | `Query_A_Dawon_TSK_CAL_LST_040000_000005` | (폐지 2027-01-02, D-72 — 만들지 않음) 내 참석 응답 갱신 |
| Query | `Query_A_Dawon_TSK_CAL_LST_040000_000006` | (폐지 2027-01-02, D-72 — 만들지 않음) 참석 응답 대상 조회 (본인 행, FOR UPDATE) |
| Query | `Query_A_Dawon_TSK_CAL_LST_040000_000007` | 내 대화방 목록 (필터용, 1:1 방은 상대 이름) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`

### 3.1 `GET /api/android/dawon/tsk/cal/lst/040000?roomId=&viewCd=&baseDt=&teamId=&myYn=&taskStsCd=` — 달력 조회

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

### 3.2 `PUT /api/android/dawon/tsk/cal/lst/040000/confirm` — 내 참석 응답

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `taskId` | string | Y |  |
|  | `confirmStsCd` | string | Y | `ACCEPT` / `DECLINE` |
| Response `data` | `confirmStsCd`, `confirmDt` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 대상 잠금(본인 행) → 없으면 `4030` → `_000005` 갱신 → 커밋 후 `task:member-status`

### 3.99 개발 결과 (2027-01-02, 9-3단계) — 위 내용과 다르면 이것이 기준

- **화면**: 아래 탭 "일정"이고, 대화방 정보에서 열면 그 방의 달력만 보입니다. 보기는 달·주 두 가지입니다. 달은 날마다 상태 색 점을 3개까지 찍고 고른 날의 일정을 아래 목록으로, 주는 날짜 줄 아래에 고른 날의 시간표를 그립니다(일 보기는 주에 합침). 옆으로 밀거나 화살표로 앞뒤로 옮깁니다. 대화방·팀·상태·내 일정만은 "골라 보기" 창에 모았습니다. 등록은 오른쪽 위 더하기이고, 방을 고르지 않았으면 먼저 고릅니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_TSK_CAL_LST_040000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 1개: `GET /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_TSK_CAL_LST_040000` → `A_MeerKat_TSK_CAL_LST_040000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_TSK_CAL_LST_040000` → `A_Dawon_TSK_CAL_LST_040000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: 대응 WEB 화면 개발에서 정한 규칙을 APP 개발 때 똑같이 적용 (수정·취소·다시 진행, 증빙 PC 저장소 저장, `task:changed` 이벤트, 나간 사람 제외). 상세는 WEB 명세의 "개발 반영 (D-63)" | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_TSK_CAL_LST_040000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-3단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
