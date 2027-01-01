# W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_TSK_CAL_LST_040000` · 대응 APP `A_Dawon_TSK_CAL_LST_040000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 일정·업무(`TSK`) > 달력(`CAL`) > 목록(`LST`) |
| 일련번호 | `540000` (Root 54 — 대분류 `TSK` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_TSK_CAL_LST_040000` 팀 일정 달력 |
| 상위 화면 | – |
| 진입 | 사이드바 "현황 > 팀 일정" |
| 화면 경로 | `/web/admin/dawon/tsk/cal/lst/540000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` (서비스 운영자) |
| 근거 설계서 | `docs/Design/` `08_TEAM_SCHEDULE.md` §2~§4, `02_DOMAIN_ROLE.md` §6 |
| 목적 | 전체 대화방의 팀 일정 수와 참석 확인률을 기간별로 조회(일정 내용 편집 없음) |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 기간(최대 31일), 대화방, 팀 |
| 표 | 열: 대화방 · 팀 · 일정 수 · 참석자 수 · 확인률 · 완료율 · 미완료 수 |
| 행 클릭 | 해당 팀 일정 목록(제목·일시·상태·확인 현황) |

**동작 규칙**
- 조회 전용(일정 내용·참석 응답은 바꾸지 않음)
- 업체 채널(`company:*`)·대화방 채널에 입장하지 않고 60초 폴링으로 갱신합니다(화면이 보일 때만).
- 휴대전화·이메일은 마스킹(`#3D2B1F` 60%)하고, 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)과 `TB_DLV_PARSE_LOG.RAW_TEXT`(분석 원문)를 조회하지 않습니다.
- **업체 조건**: 운영자 조회 Query는 업체 검색 조건이 선택입니다(`COMPANY_ID = ?` 또는 전체). 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 반드시 조건에 포함합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_CAL_LST_540000` | `Web/Dawon/src/pages/admin/tsk/W_Dawon_TSK_CAL_LST_540000.jsx` |
| BE | `W_Dawon_TSK_CAL_LST_540000` | – |
| Route | `Route_W_Dawon_TSK_CAL_LST_540000` | `backend/src/routes/web/admin/dawon/tsk/Route_W_Dawon_TSK_CAL_LST_540000.js` |
| Service | `Service_W_Dawon_TSK_CAL_LST_540000` | `backend/src/services/web/admin/dawon/tsk/Service_W_Dawon_TSK_CAL_LST_540000.js` |
| Query 파일 | `Query_W_Dawon_TSK_CAL_LST_540000` | `backend/src/queries/web/admin/dawon/tsk/Query_W_Dawon_TSK_CAL_LST_540000.js` |
| Query | `Query_W_Dawon_TSK_CAL_LST_540000_000001` | 팀 일정 목록 (기간, 확인·완료 인원, 최대 200건) |
| Query | `Query_W_Dawon_TSK_CAL_LST_540000_000002` | 팀별 일정·참석 확인·완료 집계 (기간, 팀 이름·대화방 이름, 전체 건수, 페이징) |
| Query | `Query_W_Dawon_TSK_CAL_LST_540000_000003` | (폐지 2027-01-01, D-67 — `_000002`에 합침) 팀별 집계 건수 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태·버전 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/tsk/cal/lst/540000?fromDt=&toDt=&roomId=&teamId=&page=&size=` — 팀별 일정 집계

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `roomId`, `roomNm`, `teamId`, `teamNm`, `taskCnt`, `mbrCnt`, `confirmRate`, `doneRate`, `incompleteCnt` |  |  |  |
| `data` | `totalCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000002` + `_000003`

### 3.2 `GET /api/web/admin/dawon/tsk/cal/lst/540000/tasks?teamId=&fromDt=&toDt=` — 팀 일정 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `taskId`, `taskTitle`, `startDt`, `dueDt`, `taskStsCd`, `mbrCnt`, `acceptCnt`, `doneCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000001`

### 3.3 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- 기간에 하루라도 걸친 일정을 셉니다. 기본 오늘부터 7일, 최대 31일(`COM_E_0016`). 조건은 기간과 검색어(팀·대화방 이름)입니다.
- `mbrCnt`는 일정마다 더한 참석자 수이고 대화방을 나간 사람은 뺍니다. `confirmRate`는 그중 참석으로 답한 비율, `doneRate`는 전체 상태가 완료인 일정의 비율입니다.
- 한 팀의 일정은 200건까지 보입니다. 자동 갱신은 두지 않았습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_TASK_ITEM` | SELECT |  |
| `TB_TASK_MBR` | SELECT |  |
| `TB_CHAT_ROOM_TEAM` | SELECT |  |
| `TB_CHAT_ROOM` | SELECT |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| – | (소켓 미사용) | – | – | 관리자 화면은 업체·대화방 채널에 입장하지 않고 60초 폴링 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_TSK_CAL_LST_040000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_CAL_LST_540000` → `W_MeerKat_TSK_CAL_LST_540000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_CAL_LST_540000` → `W_Dawon_TSK_CAL_LST_540000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 2개). Query `_000003`은 `_000002`에 합쳐 폐지 | Claude Code |
