# W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_TSK_TEM_REG_030000` · 대응 관리자 `W_Dawon_TSK_TEM_REG_530000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 일정·업무(`TSK`) > 팀(`TEM`) > 등록(`REG`) |
| 일련번호 | `030000` (Root 03 — 대분류 `TSK` 단위 채번) |
| 대응 APP | `A_Dawon_TSK_TEM_REG_030000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_TSK_TEM_REG_530000` 전체 팀 관리 |
| 상위 화면 | – |
| 주 사용자 | 대화방 개설자 |
| 진입 | `W_Dawon_CHT_ROM_DTL_020000` 대화방 메뉴 "팀 관리"(후속 수정 F-02에서 진입 추가), `W_Dawon_TSK_CAL_LST_040000` 팀 필터 "팀 관리" |
| 이동 화면 | `W_Dawon_TSK_CAL_LST_040000` 팀 일정 달력 |
| 화면 경로 | `/web/dawon/tsk/tem/reg/030000` |
| 접근 권한 | `requireAuth` + 대화방 참여자(조회) / 대화방 `ROOM_ROLE_CD='OWNER'`(등록·수정·삭제) |
| 근거 설계서 | `docs/Design/` `08_TEAM_SCHEDULE.md` §1·§3·§5 |
| 목적 | 대화방 개설자가 대화방 참여자로 팀을 만들고 팀장·팀원을 지정해, 팀별 일정 공유의 기준을 만듦 |

**화면 구성 (WEB 일반 사용자 레이아웃, 우측 업무 패널(320px) 안 "팀" 탭 + 편집 모달 640px)**

| 영역 | 구성 |
|---|---|
| 업무 패널 "팀" 탭 | 팀 목록, 팀원 아바타 |
| 편집 모달 | 좌측 참여자 목록(검색) → 우측 팀원 목록(팀장 지정) 이동형 선택 |

**동작 규칙**
- 팀원은 현재 대화방 참여자만 가능
- 팀명은 대화방 안에서 중복 불가(`4090`)
- 팀 삭제 시 그 팀 일정의 `TEAM_ID`를 NULL로 바꿔 대화방 전체 일정으로 유지
- 연관 후속 수정(이 문서 범위 밖, 별도 요청): F-02 대화방 메인 메뉴에 "팀 관리"·"일정 달력" 진입 추가

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_TEM_REG_030000` | `Web/Dawon/src/pages/user/tsk/W_Dawon_TSK_TEM_REG_030000.jsx` |
| BE | `W_Dawon_TSK_TEM_REG_030000` | – |
| Route | `Route_W_Dawon_TSK_TEM_REG_030000` | `backend/src/routes/web/user/dawon/tsk/Route_W_Dawon_TSK_TEM_REG_030000.js` |
| Service | `Service_W_Dawon_TSK_TEM_REG_030000` | `backend/src/services/web/user/dawon/tsk/Service_W_Dawon_TSK_TEM_REG_030000.js` |
| Query 파일 | `Query_W_Dawon_TSK_TEM_REG_030000` | `backend/src/queries/web/user/dawon/tsk/Query_W_Dawon_TSK_TEM_REG_030000.js` |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000001` | 대화방과 내 역할 확인 (방장 여부) |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000002` | 대화방 참여자 목록 |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000003` | 팀 목록 |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000004` | 팀원 목록 (지금 대화방에 있는 사람만) |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000005` | 팀 등록 |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000006` | 팀 수정 |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000007` | 팀 삭제 (논리 삭제) |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000008` | 팀원 등록 (중복 시 복원·역할 변경) |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000009` | 팀원 모두 제외 (논리 삭제, 이어서 _000008 로 다시 채움) |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000010` | 팀 일정의 팀 연결 해제 |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000011` | 팀 안내 시스템 메시지 등록 |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000012` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000013` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_TEM_REG_030000_000014` | 대화방 잠금 (팀 변경을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`

### 3.1 `GET /api/web/dawon/tsk/tem/reg/030000?roomId=` — 팀 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.isOwner` | `boolean` |  |  |  |
| `data.teams[]` | `teamId`, `teamNm`, `teamDesc`, `sortOrd`, `mbrCnt`, `leaderUserNm` |  |  |  |
| `data.teams[].members[]` | `userId`, `userNm`, `teamRoleCd` |  |  |  |
| `data.roomMembers[]` | `userId`, `userNm` |  |  | 방장일 때만 |

**처리 순서 (Service)**
1. `_000001` 방장 여부 → `_000003` 팀 → `_000004` 팀원 → (방장) `_000002` 참여자

### 3.2 `POST /api/web/dawon/tsk/tem/reg/030000` — 팀 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y |  |
|  | `teamNm` | string(100) | Y |  |
|  | `teamDesc` | string(500) | N |  |
|  | `members[]` | array | Y | `{ userId, teamRoleCd }`, 팀장 1명 |
| Response `data` | `teamId` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000001` 방장 확인 → `_000002` 참여자 여부 검증 → `TEAM_ID` 채번 → `_000005` → `_000008` 팀원
2. `_000011` 시스템 메시지("'{팀명}' 팀이 만들어졌습니다") → `_000012` → 커밋 후 `team:updated`, `message:new`

### 3.3 `PUT /api/web/dawon/tsk/tem/reg/030000` — 팀 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `teamId` | string | Y |  |
|  | `teamNm`, `teamDesc` | string | N |  |
|  | `addMembers[]` | array | N |  |
|  | `removeUserIds[]` | string[] | N |  |
|  | `leaderUserId` | string | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 팀 정보 → `_000008` 추가(중복 시 복원) / `_000009` 제외 → 커밋 후 `team:updated`

### 3.4 `PUT /api/web/dawon/tsk/tem/reg/030000/delete` — 팀 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `teamId` | string | Y |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000007` 팀 논리 삭제 → `_000010` 팀 일정 `TEAM_ID` 해제 → `_000011`·`_000012` 안내 → 커밋 후 `team:updated`

### 3.5 개발 반영 (D-63)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.**

- **화면**: 지금 보던 화면 위에 창으로 엽니다(주소 `?teams={대화방ID}`). 대화방의 "팀", 달력의 "팀"에서 엽니다.
- **누가**: 조회는 대화방 참여자, 만들기·수정·삭제는 방장(`TSK_E_0015`). 1:1 방에는 팀을 만들 수 없습니다(`TSK_E_0018`).

| Method | 요청 | 응답 |
|---|---|---|
| GET `?roomId=` | – | `canEditYn`, `teams[]{ teamId, teamNm, teamDesc, members[]{ userId, dispNm, teamRoleCd } }`, `roomMembers[]`(바꿀 수 있을 때만) |
| POST | `roomId`, `teamNm`, `teamDesc`, `members[]{ userId, teamRoleCd }` | `teamId` |
| PUT | `roomId`, `teamId`, `teamNm`, `teamDesc`, `members[]` — **팀원 전체를 새 목록으로 바꿈**(`addMembers`·`removeUserIds`·`leaderUserId`는 쓰지 않음) | `teamId` |
| PUT `/delete` | `roomId`, `teamId` | `teamId` |

- 팀장은 정확히 한 명(`TSK_E_0017`), 팀 이름은 대화방 안에서 하나만(`4090` `TSK_E_0016`). 대화방 행을 잠가 같은 이름이 동시에 생기지 않게 합니다.
- 대화방을 나간 사람은 팀원 목록에서 빠집니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM_TEAM` | SELECT, INSERT, UPDATE |  |
| `TB_CHAT_ROOM_TEAM_MBR` | SELECT, INSERT, UPDATE |  |
| `TB_CHAT_ROOM_MBR` | SELECT | 권한·참여자 |
| `TB_USER` | SELECT |  |
| `TB_TASK_ITEM` | UPDATE | `TEAM_ID` 해제 |
| `TB_CHAT_MSG` | INSERT |  |
| `TB_CHAT_ROOM` | UPDATE |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `team:updated` | `room:{ROOM_ID}` | `{ roomId, teamId, action }` (`CREATE`/`UPDATE`/`DELETE`) | 커밋 후 |
| 발신(BE) | `message:new`, `room:updated` | `room:{ROOM_ID}`, 참여자 `user:{USER_ID}` | 안내 메시지 | 등록·삭제 커밋 후 |
| 수신(BE→FE) | `team:updated` | `room:{ROOM_ID}` |  | 목록 재조회 |

### 5.2 R2

- R2 처리 없음.

- **소켓 (D-63)**: `team:updated`는 대화방 채널이 아니라 참여자마다 `user:{USER_ID}` 채널로 보냅니다(달력·현황 화면도 받음).

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_TSK_TEM_REG_030000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_TEM_REG_030000` → `W_MeerKat_TSK_TEM_REG_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_TEM_REG_030000` → `W_Dawon_TSK_TEM_REG_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: Frontend·Backend 개발 완료 (API 4개, Query `_000013`·`_000014` 신규). 팀원 전체 교체 방식, `team:updated` 개인 채널 | Claude Code |
