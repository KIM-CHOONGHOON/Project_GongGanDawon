# A_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 일정·업무(`TSK`) > 팀(`TEM`) > 등록(`REG`) |
| 일련번호 | `030000` (Root 03 — 대분류 `TSK` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_TSK_TEM_REG_030000` · WEB 관리자 `W_Dawon_TSK_TEM_REG_530000` |
| 상위 화면 | – |
| 주 사용자 | 대화방 개설자 |
| 진입 | `A_Dawon_CHT_ROM_DTL_020000` 대화방 메뉴 "팀 관리"(후속 수정 F-02에서 진입 추가), `A_Dawon_TSK_CAL_LST_040000` 팀 필터 "팀 관리" |
| 이동 화면 | `A_Dawon_TSK_CAL_LST_040000` 팀 일정 달력 |
| 화면 경로 | `/android/dawon/tsk/tem/reg/030000` |
| 접근 권한 | `requireAuth` + 대화방 참여자(조회) / 대화방 `ROOM_ROLE_CD='OWNER'`(등록·수정·삭제) |
| 근거 설계서 | `docs/Design/` `08_TEAM_SCHEDULE.md` §1·§3·§5 |
| 목적 | 대화방 개설자가 대화방 참여자로 팀을 만들고 팀장·팀원을 지정해, 팀별 일정 공유의 기준을 만듦 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 팀 카드 목록: 팀명, 팀장, 팀원 수, 설명. 탭 → 팀원 목록 펼침
- 방장에게만 `+ 팀 만들기`, 카드 메뉴(수정·삭제)
- 팀 편집 시트: 팀명*, 설명, 팀원 선택(대화방 참여자 체크 목록, 팀장 1명 지정)
- 삭제 확인: "팀 일정은 대화방 전체 일정으로 바뀝니다"

**동작 규칙**
- 팀원은 현재 대화방 참여자만 가능
- 팀명은 대화방 안에서 중복 불가(`4090`)
- 팀 삭제 시 그 팀 일정의 `TEAM_ID`를 NULL로 바꿔 대화방 전체 일정으로 유지
- 연관 후속 수정(이 문서 범위 밖, 별도 요청): F-02 대화방 메인 메뉴에 "팀 관리"·"일정 달력" 진입 추가

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_TSK_TEM_REG_030000` | `App/Dawon/android/frontend/src/pages/tsk/A_Dawon_TSK_TEM_REG_030000.tsx` |
| BE | `A_Dawon_TSK_TEM_REG_030000` | – |
| Route | `Route_A_Dawon_TSK_TEM_REG_030000` | `App/Dawon/android/router/tsk/Route_A_Dawon_TSK_TEM_REG_030000.js` |
| REST API | `RestApi_A_Dawon_TSK_TEM_REG_030000` | `App/Dawon/android/restAPI/tsk/RestApi_A_Dawon_TSK_TEM_REG_030000.js` |
| Service | `Service_A_Dawon_TSK_TEM_REG_030000` | `App/Dawon/android/service/tsk/Service_A_Dawon_TSK_TEM_REG_030000.js` |
| Query 파일 | `Query_A_Dawon_TSK_TEM_REG_030000` | `App/Dawon/android/Query/tsk/Query_A_Dawon_TSK_TEM_REG_030000.js` |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000001` | 대화방과 내 역할 확인 (방장 여부) |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000002` | 대화방 참여자 목록 |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000003` | 팀 목록 |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000004` | 팀원 목록 (지금 대화방에 있는 사람만) |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000005` | 팀 등록 |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000006` | 팀 수정 |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000007` | 팀 삭제 (논리 삭제) |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000008` | 팀원 등록 (중복 시 복원·역할 변경) |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000009` | 팀원 모두 제외 (논리 삭제, 이어서 _000008 로 다시 채움) |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000010` | 팀 일정의 팀 연결 해제 |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000011` | 팀 안내 시스템 메시지 등록 |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000012` | 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000013` | 참여자별 안 읽은 수 (실시간 발신용) |
| Query | `Query_A_Dawon_TSK_TEM_REG_030000_000014` | 대화방 잠금 (팀 변경을 한 줄로 세움, FOR UPDATE) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`

### 3.1 `GET /api/android/dawon/tsk/tem/reg/030000?roomId=` — 팀 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.isOwner` | `boolean` |  |  |  |
| `data.teams[]` | `teamId`, `teamNm`, `teamDesc`, `sortOrd`, `mbrCnt`, `leaderUserNm` |  |  |  |
| `data.teams[].members[]` | `userId`, `userNm`, `teamRoleCd` |  |  |  |
| `data.roomMembers[]` | `userId`, `userNm` |  |  | 방장일 때만 |

**처리 순서 (Service)**
1. `_000001` 방장 여부 → `_000003` 팀 → `_000004` 팀원 → (방장) `_000002` 참여자

### 3.2 `POST /api/android/dawon/tsk/tem/reg/030000` — 팀 등록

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

### 3.3 `PUT /api/android/dawon/tsk/tem/reg/030000` — 팀 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `teamId` | string | Y |  |
|  | `teamNm`, `teamDesc` | string | N |  |
|  | `addMembers[]` | array | N |  |
|  | `removeUserIds[]` | string[] | N |  |
|  | `leaderUserId` | string | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 팀 정보 → `_000008` 추가(중복 시 복원) / `_000009` 제외 → 커밋 후 `team:updated`

### 3.4 `PUT /api/android/dawon/tsk/tem/reg/030000/delete` — 팀 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `teamId` | string | Y |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000007` 팀 논리 삭제 → `_000010` 팀 일정 `TEAM_ID` 해제 → `_000011`·`_000012` 안내 → 커밋 후 `team:updated`

### 3.99 개발 결과 (2027-01-02, 9-3단계) — 위 내용과 다르면 이것이 기준

- **화면**: 대화방 정보 → 할 일 → 팀으로 들어갑니다(1:1 방에는 없음). 목록과 만들기·고치기를 한 화면 ID 안에서 나눴고, 처음 고른 사람이 팀장이 됩니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_TSK_TEM_REG_030000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 4개: `GET /` · `POST /` · `PUT /` · `PUT /delete`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_TSK_TEM_REG_030000` → `A_MeerKat_TSK_TEM_REG_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_TSK_TEM_REG_030000` → `A_Dawon_TSK_TEM_REG_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: 대응 WEB 화면 개발에서 정한 규칙을 APP 개발 때 똑같이 적용 (수정·취소·다시 진행, 증빙 PC 저장소 저장, `task:changed` 이벤트, 나간 사람 제외). 상세는 WEB 명세의 "개발 반영 (D-63)" | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_TSK_TEM_REG_030000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-3단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
