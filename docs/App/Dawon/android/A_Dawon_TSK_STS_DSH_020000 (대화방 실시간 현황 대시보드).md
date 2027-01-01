# A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 일정·업무(`TSK`) > 상태(`STS`) > 대시보드(`DSH`) |
| 일련번호 | `020000` (Root 02) |
| 진입 | `A_Dawon_CHT_ROM_DTL_020000` 헤더 대시보드 아이콘, 요약 바 칩 |
| 이동 화면 | 목록 항목 탭 → `A_Dawon_TSK_STS_REG_010200` |
| 목적 | 대화방 하나의 일정·약속·업무 진행 현황을 실시간으로 집계해 보여 줌 |

**화면 구성**
- 상단 상태 카드 4개: 완료 / 지연 / 미완료 / 대기 (건수 + 비율), 색상은 `DESIGN_SYSTEM.md` §4
- 완료율 진행 바 (`#10B981`, 배경 `#F0E4D4`)
- 담당자별 현황: 이름 + 상태별 건수 막대
- **주의 필요 목록**: 미완료 → 지연 순, 최신 사유와 변경 예정일 표시
- **마감 임박 목록**: 24시간 이내 마감인 대기 업무 (골드 테두리)
- 필터: 상태 칩(요약 바에서 진입 시 해당 상태 선택), 유형(일정/약속/업무)
- 모든 업무 완료 시: 공간톡 심볼 + 축하 문구

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_TSK_STS_DSH_020000` | `App/Dawon/android/frontend/src/pages/tsk/A_Dawon_TSK_STS_DSH_020000.tsx` |
| BE | `A_Dawon_TSK_STS_DSH_020000` | – |
| Route | `Route_A_Dawon_TSK_STS_DSH_020000` | `App/Dawon/android/router/tsk/Route_A_Dawon_TSK_STS_DSH_020000.js` |
| REST API | `RestApi_A_Dawon_TSK_STS_DSH_020000` | `App/Dawon/android/restAPI/tsk/RestApi_A_Dawon_TSK_STS_DSH_020000.js` |
| Service | `Service_A_Dawon_TSK_STS_DSH_020000` | `App/Dawon/android/service/tsk/Service_A_Dawon_TSK_STS_DSH_020000.js` |
| Query | `Query_A_Dawon_TSK_STS_DSH_020000_000001` | 참여자 여부 확인과 방 이름 (1:1 방은 상대 이름) |
| Query | `Query_A_Dawon_TSK_STS_DSH_020000_000002` | 상태별 건수 집계 (유형·팀 필터) |
| Query | `Query_A_Dawon_TSK_STS_DSH_020000_000003` | 참석자·담당자별 상태 집계 (개인 상태 기준, 나간 사람 제외) |
| Query | `Query_A_Dawon_TSK_STS_DSH_020000_000004` | 지연·미완료 목록 (최신 사유 포함, 미완료 먼저, 최대 50건) |
| Query | `Query_A_Dawon_TSK_STS_DSH_020000_000005` | 마감 임박 목록 (24시간 이내와 마감이 지난 대기, 최대 50건) |
| Query | `Query_A_Dawon_TSK_STS_DSH_020000_000006` | 팀 목록 (필터용) |
| Query | `Query_A_Dawon_TSK_STS_DSH_020000_000007` | 참석 확인 현황 (끝나지 않은 일정 중 미확인·불참이 있는 것, 최대 50건) |

## 3. 입출력 스펙

### `GET /api/android/dawon/tsk/sts/dsh/020000?roomId=`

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

### 3.99 개발 결과 (2027-01-02, 9-3단계) — 위 내용과 다르면 이것이 기준

- **화면**: 대화방 정보 → 할 일 → 현황으로 들어갑니다. 표 대신 카드 목록이고, 확인이 필요한 일정·곧 마감·참석 확인 대기를 사람별 현황보다 위에 둡니다. 상태 숫자를 누르면 그 상태만 보이는 달력이 열립니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_TSK_STS_DSH_020000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 1개: `GET /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 | Claude Code |
| 2026-12-20 | 수정 | F-04 반영: 팀 필터, 참석자별 집계, 참석 확인 현황, `task:member-status` 수신 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_TSK_STS_DSH_020000` → `A_MeerKat_TSK_STS_DSH_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_TSK_STS_DSH_020000` → `A_Dawon_TSK_STS_DSH_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: 대응 WEB 화면 개발에서 정한 규칙을 APP 개발 때 똑같이 적용 (수정·취소·다시 진행, 증빙 PC 저장소 저장, `task:changed` 이벤트, 나간 사람 제외). 상세는 WEB 명세의 "개발 반영 (D-63)" | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_TSK_STS_DSH_020000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-3단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
