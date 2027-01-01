# A_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 일정·업무(`TSK`) > 공유(`SHR`) > 등록(`REG`) |
| 일련번호 | `010000` (Root 01) |
| 하위 화면 | `A_Dawon_TSK_STS_REG_010200` 사유 및 증빙 등록 (Child 01은 예약) |
| 진입 | `A_Dawon_CHT_ROM_DTL_020000` 입력창 `+` 메뉴 |
| 목적 | 대화방 안에서 일정·약속·업무를 등록하고 담당자를 지정해 업무 카드로 공유 |

**화면 구성 (하단 시트)**
- 유형 선택 세그먼트: 일정 / 약속 / 업무
- 제목(필수), 내용, 장소(약속일 때 표시), 시작 일시, 마감(약속) 일시(필수)
- 담당자 선택: 대화방 참여자 중 1명 (기본값 본인)
- 하단 기본 버튼 "공유하기" → 대화방에 업무 카드 메시지 생성 후 시트 닫힘

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_TSK_SHR_REG_010000` | `App/Dawon/android/frontend/src/pages/tsk/A_Dawon_TSK_SHR_REG_010000.tsx` |
| BE | `A_Dawon_TSK_SHR_REG_010000` | – |
| Route | `Route_A_Dawon_TSK_SHR_REG_010000` | `App/Dawon/android/router/tsk/Route_A_Dawon_TSK_SHR_REG_010000.js` |
| REST API | `RestApi_A_Dawon_TSK_SHR_REG_010000` | `App/Dawon/android/restAPI/tsk/RestApi_A_Dawon_TSK_SHR_REG_010000.js` |
| Service | `Service_A_Dawon_TSK_SHR_REG_010000` | `App/Dawon/android/service/tsk/Service_A_Dawon_TSK_SHR_REG_010000.js` |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000001` | 대화방 정보와 참여 중인 회원 (등록자·참석자·담당자 확인) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000002` | 업무 등록 (팀·종일 여부·대표 담당자) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000003` | 업무 카드 메시지 등록 |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000004` | 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000005` | 참석자·담당자 알림 등록 |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000006` | 팀 목록·확인 (같은 대화방, 사용 중) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000007` | 팀원 목록 (참석자 기본값) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000008` | 참석자·담당자 등록 (뺐다가 다시 넣으면 처음 상태로) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000009` | 친구 여부 확인 (1:1 대화방) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000010` | 수정·취소할 업무 잠금 조회 (FOR UPDATE) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000011` | 참석자·담당자 목록 |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000012` | 업무 수정 (마감이 바뀌면 지연 예정일을 지움) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000013` | 업무 취소 (논리 삭제) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000014` | 참석자·담당자 제외 (논리 삭제) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000015` | 수정·취소 안내 시스템 메시지 등록 |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000016` | 참여자별 안 읽은 수 (실시간 발신용) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000017` | 대화방 현황 집계 (실시간 발신용) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000018` | 일시가 바뀌면 참석 응답 초기화 (등록자 제외) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000019` | 업무 전체 상태 갱신 (참석자가 바뀐 뒤 다시 계산) |
| Query | `Query_A_Dawon_TSK_SHR_REG_010000_000020` | 참석자·담당자 역할 변경 |

## 3. 입출력 스펙

### `POST /api/android/dawon/tsk/shr/reg/010000`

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
4. 담당자가 등록자와 다르면 `NOTICE_ID` 채번 → `_000005` 알림 등록 (`NOTICE_TYPE_CD='TASK'`, `LINK_PGM_ID='A_Dawon_TSK_STS_REG_010200'`, `REF_ID=TASK_ID`)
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

### 3.99 개발 결과 (2027-01-02, 9-3단계) — 위 내용과 다르면 이것이 기준

- **화면**: 2단계(무엇을 언제 → 누구와)입니다. 날짜와 시각은 안드로이드 대화상자로 고르고, 시작을 옮기면 걸리는 시간을 그대로 두고 마감도 함께 옮깁니다. 이름을 누르면 더하거나 빠지고, 오른쪽을 누르면 참석자·담당자가 바뀝니다. 쓰던 내용이 있으면 나가기 전에 묻습니다. 고치기 화면 아래에 일정 취소가 있습니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_TSK_SHR_REG_010000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 4개: `GET /` · `POST /` · `PUT /` · `PUT /cancel`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `task:created` | `room:{ROOM_ID}` | `{ msgId, msgTypeCd:'TASK', task:{ taskId, taskTypeCd, taskTitle, dueDt, assigneeUserNm, taskStsCd } }` | 커밋 후 |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn:'[업무] {제목}', lastMsgDt }` | 커밋 후 |
| 발신(BE) | `notice:new` | `user:{담당자ID}` | `{ noticeId, noticeTitle, linkPgmId, refId }` | 담당자 ≠ 등록자일 때 |

- R2: 없음 (증빙은 `A_Dawon_TSK_STS_REG_010200`)

- (F-02) `task:created` payload의 `task`에 `teamId`, `teamNm`, `allDayYn`, `memberCnt` 추가

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 | Claude Code |
| 2026-12-20 | 수정 | F-02 반영: 팀·종일 여부, 참석자·담당자 여러 명(`TB_TASK_MBR`), 대표 담당자 유지 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_TSK_SHR_REG_010000` → `A_MeerKat_TSK_SHR_REG_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_TSK_SHR_REG_010000` → `A_Dawon_TSK_SHR_REG_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: 대응 WEB 화면 개발에서 정한 규칙을 APP 개발 때 똑같이 적용 (수정·취소·다시 진행, 증빙 PC 저장소 저장, `task:changed` 이벤트, 나간 사람 제외). 상세는 WEB 명세의 "개발 반영 (D-63)" | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_TSK_SHR_REG_010000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-3단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
