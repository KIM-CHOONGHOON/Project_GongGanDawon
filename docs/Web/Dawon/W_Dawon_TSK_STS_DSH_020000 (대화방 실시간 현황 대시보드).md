# W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_TSK_STS_DSH_020000` · 대응 관리자 `W_Dawon_TSK_STS_DSH_520000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 일정·업무(`TSK`) > 상태(`STS`) > 대시보드(`DSH`) |
| 일련번호 | `020000` (Root 02) |
| 대응 APP | `A_Dawon_TSK_STS_DSH_020000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_TSK_STS_DSH_520000` |
| 화면 경로 | `/web/dawon/tsk/sts/dsh/020000` |
| 접근 권한 | 해당 대화방 참여자 |
| 목적 | 대화방 하나의 일정·약속·업무 진행 현황을 실시간으로 집계 |

**화면 구성 (전체 페이지, 3열 그리드)**

| 영역 | 구성 |
|---|---|
| 헤더 | 대화방 이름, "대화방으로 돌아가기" 링크, 유형 필터(전체 / 일정 / 약속 / 업무) |
| 상태 카드 4개 (가로) | 완료 / 지연 / 미완료 / 대기 — 건수, 비율. 카드 클릭 → 아래 목록 상태 필터 |
| 완료율 바 | `#10B981`, 배경 `#F0E4D4`, 우측에 % 표시 |
| 담당자별 현황 | 가로 누적 막대(완료·지연·미완료·대기 색상 고정) |
| 주의 필요 표 | 미완료 → 지연 순. 열: 상태 · 제목 · 담당자 · 마감 · 변경 예정일 · 최신 사유 · 최근 변경 일시 |
| 마감 임박 표 | 24시간 이내 마감 대기 업무, 행 좌측 `#D99B52` 테두리 |
| 모두 완료 시 | 공간톡 심볼 + 축하 문구 |

**동작 규칙**
- 표 행 클릭 → `W_Dawon_TSK_STS_REG_010200` 모달
- 실시간 이벤트 수신 시 상태 카드는 즉시, 표는 1초 디바운스 후 재조회합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_STS_DSH_020000` | `Web/Dawon/src/pages/user/tsk/W_Dawon_TSK_STS_DSH_020000.jsx` |
| BE | `W_Dawon_TSK_STS_DSH_020000` | – |
| Route | `Route_W_Dawon_TSK_STS_DSH_020000` | `backend/src/routes/web/user/dawon/tsk/Route_W_Dawon_TSK_STS_DSH_020000.js` |
| Service | `Service_W_Dawon_TSK_STS_DSH_020000` | `backend/src/services/web/user/dawon/tsk/Service_W_Dawon_TSK_STS_DSH_020000.js` |
| Query | `Query_W_Dawon_TSK_STS_DSH_020000_000001` | 참여자 여부 확인과 방 이름 (1:1 방은 상대 이름) |
| Query | `Query_W_Dawon_TSK_STS_DSH_020000_000002` | 상태별 건수 집계 (유형·팀 필터) |
| Query | `Query_W_Dawon_TSK_STS_DSH_020000_000003` | 참석자·담당자별 상태 집계 (개인 상태 기준, 나간 사람 제외) |
| Query | `Query_W_Dawon_TSK_STS_DSH_020000_000004` | 지연·미완료 목록 (최신 사유 포함, 미완료 먼저, 최대 50건) |
| Query | `Query_W_Dawon_TSK_STS_DSH_020000_000005` | 마감 임박 목록 (24시간 이내와 마감이 지난 대기, 최대 50건) |
| Query | `Query_W_Dawon_TSK_STS_DSH_020000_000006` | 팀 목록 (필터용) |
| Query | `Query_W_Dawon_TSK_STS_DSH_020000_000007` | 참석 확인 현황 (끝나지 않은 일정 중 미확인·불참이 있는 것, 최대 50건) |

## 3. 입출력 스펙

### `GET /api/web/dawon/tsk/sts/dsh/020000?roomId=`

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Query | `roomId` | string (필수) | 참여자가 아니면 `4030` |
| | `taskTypeCd` | string | 유형 필터 (선택) |
| Response `data.summary` | `totalCnt`, `doneCnt`, `delayedCnt`, `incompleteCnt`, `pendingCnt` | number | |
| | `doneRate` | number | 완료율(%) 소수 첫째 자리 |
| `data.byAssignee[]` | `userId`, `userNm`, `doneCnt`, `delayedCnt`, `incompleteCnt`, `pendingCnt` | | 담당자별 |
| `data.alertTasks[]` | `taskId`, `taskTitle`, `taskTypeCd`, `taskStsCd`, `assigneeUserNm`, `dueDt`, `changedDueDt`, `reasonCd`, `reasonNm`, `reasonCn`, `lastLogDt` | | 미완료 → 지연 순 |
| `data.dueSoonTasks[]` | `taskId`, `taskTitle`, `taskTypeCd`, `assigneeUserNm`, `dueDt` | | `PENDING` 중 `DUE_DT` ≤ 지금 + 24시간, 마감 빠른 순 |

- 모든 집계는 `TB_TASK_ITEM.DEL_YN = 'N'` 기준

### 후속 수정 반영 (F-04, 2026-12-20)

근거: `08_TEAM_SCHEDULE.md` §2·§4.

- Request에 `teamId`(선택) 추가. 응답에 `teams[]`(`_000006`), `confirmPending[]{ taskId, taskTitle, dueDt, waitCnt, declineCnt }`(`_000007`) 추가.
- `byAssignee[]`는 `TB_TASK_MBR`의 개인 상태로 집계합니다(참석자·담당자 모두, 역할 표시).
- 화면: 상단 팀 필터 칩, "참석 확인 대기" 카드.

### 개발 반영 (D-63)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.**

- **진입**: 대화방과 달력의 "현황"(`?roomId=`). 상태 카드를 누르면 그 상태로 거른 달력이 열리고, 표의 제목을 누르면 상세 창이 이 화면 위에 열립니다.
- 응답: `roomNm`, `types[]`, `teams[]`, `summary`, `byMember[]{ userId, dispNm, 상태별 건수 }`(`byAssignee[]`를 대신함, 참석자·담당자 모두), `alertTasks[]`, `dueSoonTasks[]{ …, overYn }`, `confirmPending[]`. 표는 각각 50건까지입니다.
- "마감이 가까운 일정"에는 24시간 안에 마감되는 것과 **마감이 지났는데 아직 대기인 것**("마감 지남")을 함께 보여 줍니다.
- 사람별 막대는 상태 색을 쓰고 옆에 상태 이름과 건수를 글로 적습니다. 대화방을 나간 사람은 뺍니다.
- `task:changed`·`team:updated`와 소켓 재연결 때 0.5초 모아 다시 조회합니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM_MBR` | SELECT | 참여 검증 |
| `TB_TASK_ITEM` | SELECT | `IX_TASK_ITEM_01 (ROOM_ID, TASK_STS_CD, DEL_YN)` 활용 |
| `TB_TASK_STATUS_LOG` | SELECT | 업무별 최신 이력 1건 |
| `TB_USER` | SELECT | 담당자 이름 |
| `TB_COMM_CODE_DTL` | SELECT | 사유 코드명(`STS_REASON`) |
| `TB_TASK_MBR` | SELECT | 개인 상태·확인 집계 (F-04) |
| `TB_CHAT_ROOM_TEAM` | SELECT | 팀 필터 (F-04) |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 처리 |
|---|---|---|---|---|
| 발신(FE) | `room:join` | – | `{ roomId }` | 대화방 메인과 같은 방 구독 (이미 입장 상태면 생략) |
| 수신 | `task:status` | `room:{ROOM_ID}` | `{ taskId, taskStsCd, summary }` | 요약 카드 즉시 갱신 후 목록은 API 재조회(디바운스 1초) |
| 수신 | `task:created` | `room:{ROOM_ID}` | 업무 카드 | 대기 건수 +1, 목록 재조회 |

- 이 화면은 이벤트를 **수신만** 합니다.
- R2: 없음

- (F-04) 수신 `task:member-status`(`room:{ROOM_ID}`) → 1초 디바운스 후 재조회, `team:updated` → 팀 필터 재조회

- **소켓 (D-63)**: 일정이 등록·수정·취소되거나 상태·참석 확인이 바뀌면 그 대화방 참여자마다 `user:{USER_ID}` 채널로 **`task:changed`** 하나를 보냅니다: `{ roomId, action: CREATED | UPDATED | CANCELED | STATUS | CONFIRM, task: { taskId, taskTypeCd, taskTitle, startDt, dueDt, allDayYn, taskStsCd, cancelYn } | null, summary: { doneCnt, delayedCnt, incompleteCnt, pendingCnt } }`. 위의 `task:created`·`task:status`·`task:member-status`를 대신합니다(대화방을 열지 않은 달력·현황 화면도 받게 하기 위함). 커밋 뒤 발신.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_TSK_STS_DSH_020000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-04 반영: 팀 필터, 참석자별 집계, 참석 확인 현황, `task:member-status` 수신 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_STS_DSH_020000` → `W_MeerKat_TSK_STS_DSH_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_STS_DSH_020000` → `W_Dawon_TSK_STS_DSH_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: Frontend·Backend 개발 완료 (API 1개, Query 7개). 마감 지난 대기 표시, 나간 사람 제외 | Claude Code |
