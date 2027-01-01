# W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_TSK_TEM_REG_030000` · 대응 APP `A_Dawon_TSK_TEM_REG_030000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 일정·업무(`TSK`) > 팀(`TEM`) > 등록(`REG`) |
| 일련번호 | `530000` (Root 53 — 대분류 `TSK` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_TSK_TEM_REG_030000` 대화방 팀 등록 |
| 상위 화면 | – |
| 진입 | 사이드바 "업무 관리 > 팀" |
| 화면 경로 | `/web/admin/dawon/tsk/tem/reg/530000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` (서비스 운영자) |
| 근거 설계서 | `docs/Design/` `08_TEAM_SCHEDULE.md` §1·§3·§5, `02_DOMAIN_ROLE.md` §6 |
| 목적 | 전체 대화방의 팀을 조회하고, 신고·분쟁 시 팀을 사유와 함께 정리(삭제) |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 대화방(검색 선택), 키워드(팀명) |
| 표 | 열: 팀ID · 대화방 · 팀명 · 팀장 · 팀원 수 · 팀 일정 수 · 등록일 |
| 행 펼침 | 팀원 목록 |
| 위험 영역 | "팀 정리" + 사유 모달 |

**동작 규칙**
- 관리자는 팀을 만들거나 팀원을 바꾸지 않음(정리만)
- 정리 시 팀 일정은 대화방 전체 일정으로 전환, 대화방 안내 메시지 + 방장 알림
- 업체 채널(`company:*`)·대화방 채널에 입장하지 않고 60초 폴링으로 갱신합니다(화면이 보일 때만).
- 휴대전화·이메일은 마스킹(`#3D2B1F` 60%)하고, 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)과 `TB_DLV_PARSE_LOG.RAW_TEXT`(분석 원문)를 조회하지 않습니다.
- **업체 조건**: 운영자 조회 Query는 업체 검색 조건이 선택입니다(`COMPANY_ID = ?` 또는 전체). 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 반드시 조건에 포함합니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남기고 사유는 대상자 알림(`TB_NOTICE_MSG`, `NOTICE_TYPE_CD='DLV'` 또는 `TASK`)으로 기록합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_TEM_REG_530000` | `Web/Dawon/src/pages/admin/tsk/W_Dawon_TSK_TEM_REG_530000.jsx` |
| BE | `W_Dawon_TSK_TEM_REG_530000` | – |
| Route | `Route_W_Dawon_TSK_TEM_REG_530000` | `backend/src/routes/web/admin/dawon/tsk/Route_W_Dawon_TSK_TEM_REG_530000.js` |
| Service | `Service_W_Dawon_TSK_TEM_REG_530000` | `backend/src/services/web/admin/dawon/tsk/Service_W_Dawon_TSK_TEM_REG_530000.js` |
| Query 파일 | `Query_W_Dawon_TSK_TEM_REG_530000` | `backend/src/queries/web/admin/dawon/tsk/Query_W_Dawon_TSK_TEM_REG_530000.js` |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000001` | 전체 팀 목록 (팀 이름·대화방 이름, 팀장·지금 있는 팀원 수·일정 수, 페이징) |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000002` | 전체 팀 건수 |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000003` | 팀원 목록 |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000004` | 팀 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000005` | 팀 정리 (논리 삭제) |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000006` | 팀 일정의 팀 연결 해제 |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000007` | 운영 안내 시스템 메시지 등록 |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000008` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000009` | 대화방 이름과 방장 조회 |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000010` | 방장 알림 등록 (사유) |
| Query | `Query_W_Dawon_TSK_TEM_REG_530000_000011` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태·버전 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/tsk/tem/reg/530000?roomId=&keyword=&page=&size=` — 전체 팀 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `teamId`, `roomId`, `roomNm`, `teamNm`, `leaderUserNm`, `mbrCnt`, `taskCnt`, `regDt` |  |  |  |
| `data` | `totalCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` + `_000002`

### 3.2 `GET /api/web/admin/dawon/tsk/tem/reg/530000/members?teamId=` — 팀원 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `userId`, `userNm`, `teamRoleCd` |  |  |  |

**처리 순서 (Service)**
1. `_000003`

### 3.3 `PUT /api/web/admin/dawon/tsk/tem/reg/530000/delete` — 팀 정리

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `teamId` | string | Y |  |
|  | `reasonCn` | string(10~500) | Y | 변경 사유 (대상자 알림에 기록) |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000004` 잠금 → `_000005` 논리 삭제 → `_000006` 일정 팀 해제 → `_000007` 안내 메시지 → `_000008` 최근 메시지
2. `_000009` 방장 → `_000010` 알림 → 커밋 후 `team:updated`, `message:new`(대화방 채널)

### 3.4 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- 검색은 팀 이름과 대화방 이름. `roomId` 조건은 두지 않았습니다. 종료된 대화방의 팀은 나오지 않습니다.
- 팀원 수는 지금 대화방에 있는 사람만 셉니다. 나간 팀원은 상세에 "나감"으로 보입니다.
- 정리하면 팀 일정은 지우지 않고 대화방 전체 일정으로 바뀝니다. 방 안내 글, 방장 알림(사유 포함), `team:updated`(`DELETE`)를 보냅니다. 이미 정리된 팀은 `TSK_E_0008`.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM_TEAM` | SELECT, UPDATE |  |
| `TB_CHAT_ROOM_TEAM_MBR` | SELECT |  |
| `TB_CHAT_ROOM` | SELECT, UPDATE |  |
| `TB_CHAT_ROOM_MBR` | SELECT |  |
| `TB_TASK_ITEM` | SELECT, UPDATE |  |
| `TB_CHAT_MSG` | INSERT | 본문 조회 없음 |
| `TB_USER` | SELECT |  |
| `TB_NOTICE_MSG` | INSERT |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `team:updated` | `room:{ROOM_ID}` | `{ roomId, teamId, action: 'DELETE' }` | 커밋 후 |
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 운영 안내 메시지 | 커밋 후 |
| – | (소켓 미사용) | – | – | 관리자 화면은 업체·대화방 채널에 입장하지 않고 60초 폴링 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_TSK_TEM_REG_030000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_TEM_REG_530000` → `W_MeerKat_TSK_TEM_REG_530000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_TEM_REG_530000` → `W_Dawon_TSK_TEM_REG_530000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 3개, Query `_000011` 신규) | Claude Code |
