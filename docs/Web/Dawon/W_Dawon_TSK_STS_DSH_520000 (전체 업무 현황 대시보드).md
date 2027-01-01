# W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_TSK_STS_DSH_020000` · 대응 APP `A_Dawon_TSK_STS_DSH_020000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 일정·업무(`TSK`) > 상태(`STS`) > 대시보드(`DSH`) |
| 일련번호 | `520000` (Root 52 = 일반 사용자 Root 02 + 50) |
| 대응 일반 사용자 | `W_Dawon_TSK_STS_DSH_020000` 대화방 실시간 현황 대시보드 |
| 진입 | 사이드바 "현황" (관리자 로그인 후 첫 화면) |
| 이동 화면 | 표 행 클릭 → `W_Dawon_TSK_STS_REG_510200`, 대화방 행 클릭 → `W_Dawon_CHT_ROM_DTL_520000` |
| 화면 경로 | `/web/admin/dawon/tsk/sts/dsh/520000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` |
| 목적 | 서비스 전체 대화방의 업무 진행 현황을 기간별로 집계하고, 지연·미완료가 많은 대화방과 담당자를 찾아냄 |

**화면 구성 (관리자 공통 레이아웃, 12열 그리드)**

| 영역 | 구성 |
|---|---|
| 필터 바 | 기간(오늘 / 7일 / 30일(기본) / 직접 선택, 최대 1년, 마감일 기준), 유형(전체/일정/약속/업무), "새로고침", 마지막 갱신 시각 |
| KPI 카드 5개 | 전체 · 완료 · 지연 · 미완료 · 대기 (건수, 전체 대비 %). 색상은 상태 색상 고정 |
| 완료율 게이지 | `#10B981` 진행 바 + 상태 색 |
| 일자별 추이 차트 | 최근 30일 상태 변경 건수 누적 막대(완료·지연·미완료) |
| 사유 분포 | 지연·미완료 사유 코드별 가로 막대 |
| 주의 대화방 Top 20 표 | 대화방 · 미완료 · 지연 · 전체 · 완료율 (미완료 → 지연 많은 순) |
| 주의 담당자 Top 20 표 | 담당자 · 미완료 · 지연 · 전체 · 완료율 |
| 전체 지연·미완료 목록 | 페이지네이션 표: 상태 · 제목 · 대화방 · 담당자 · 마감 · 변경 예정일 · 최신 사유 · 경과 일수 |

**동작 규칙**
- 관리자 대시보드는 소켓을 구독하지 않고 **60초 자동 새로고침**(화면이 보일 때만)으로 갱신합니다. 전체 대화방 이벤트를 관리자에게 보내려면 다른 ID의 Service 수정이 필요하므로 이번 범위에서 제외했습니다.
- 집계 기준: `TB_TASK_ITEM.DEL_YN='N'`, 종료된 대화방(`TB_CHAT_ROOM.DEL_YN='Y'`)의 업무는 제외합니다.
- 차트 색상은 `DESIGN_SYSTEM.md` §4 상태 색상만 사용합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_STS_DSH_520000` | `Web/Dawon/src/pages/admin/tsk/W_Dawon_TSK_STS_DSH_520000.jsx` |
| BE | `W_Dawon_TSK_STS_DSH_520000` | – |
| Route | `Route_W_Dawon_TSK_STS_DSH_520000` | `backend/src/routes/web/admin/dawon/tsk/Route_W_Dawon_TSK_STS_DSH_520000.js` |
| Service | `Service_W_Dawon_TSK_STS_DSH_520000` | `backend/src/services/web/admin/dawon/tsk/Service_W_Dawon_TSK_STS_DSH_520000.js` |
| Query | `Query_W_Dawon_TSK_STS_DSH_520000_000001` | 전체 상태별 건수 (기간·유형) |
| Query | `Query_W_Dawon_TSK_STS_DSH_520000_000002` | 대화방별 상태 집계 (미완료·지연이 있는 곳, 많은 순 20개) |
| Query | `Query_W_Dawon_TSK_STS_DSH_520000_000003` | 담당자별 상태 집계 (개인 상태 기준, 대화방을 나간 사람 제외, 많은 순 20명) |
| Query | `Query_W_Dawon_TSK_STS_DSH_520000_000004` | 일자별 상태 변경 추이 (최근 30일) |
| Query | `Query_W_Dawon_TSK_STS_DSH_520000_000005` | 지연·미완료 사유별 집계 |
| Query | `Query_W_Dawon_TSK_STS_DSH_520000_000006` | 전체 지연·미완료 목록 (최신 사유, 미완료 먼저, 전체 건수, 페이징) |
| Query | `Query_W_Dawon_TSK_STS_DSH_520000_000007` | 팀별 상태 집계 (미완료·지연이 있는 팀, 많은 순 20팀) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/tsk/sts/dsh/520000` — 전체 현황 집계

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `fromDt`, `toDt` | string | N | 기본 최근 30일, 최대 1년 |
| | `taskTypeCd` | string | N | |
| Response `data.summary` | `totalCnt`, `doneCnt`, `delayedCnt`, `incompleteCnt`, `pendingCnt` | number | | `_000001` |
| | `doneRate` | number | | 소수 첫째 자리 |
| `data.topRooms[]` | `roomId`, `roomNm`, `incompleteCnt`, `delayedCnt`, `totalCnt`, `doneRate` | | | `_000002` |
| `data.topAssignees[]` | `userId`, `userNm`, `incompleteCnt`, `delayedCnt`, `totalCnt`, `doneRate` | | | `_000003` |
| `data.dailyTrend[]` | `ymd`, `doneCnt`, `delayedCnt`, `incompleteCnt` | | | `_000004` (상태 이력 `AFTER_STS_CD` 기준) |
| `data.reasons[]` | `reasonCd`, `reasonNm`, `delayedCnt`, `incompleteCnt` | | | `_000005` |
| `data.refreshedDt` | string | | | 서버 집계 시각 |

### 3.2 `GET /api/web/admin/dawon/tsk/sts/dsh/520000/alerts` — 전체 지연·미완료 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `fromDt`, `toDt`, `taskTypeCd` | string | N | 3.1과 동일 |
| | `taskStsCd` | string | N | `DELAYED` / `INCOMPLETE`, 없으면 둘 다 |
| | `page` / `size` | number | N | 기본 1 / 20 |
| Response `data` | `totalCnt` | number | | |
| `data.tasks[]` | `taskId`, `taskStsCd`, `taskTitle`, `roomId`, `roomNm`, `assigneeUserNm`, `dueDt`, `changedDueDt`, `reasonNm`, `reasonCn`, `elapsedDays` | | | `_000006`, `elapsedDays` = 마감 이후 경과 일수 |

### 3.3 후속 수정 반영 (F-04, 2026-12-20)

- 담당자별 집계를 `TB_TASK_MBR` 개인 상태 기준으로 바꾸고, "팀별 현황" 표(`_000007`, 미완료·지연 많은 순 20팀)를 추가합니다. 갱신은 기존처럼 60초 폴링입니다.

### 3.4 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- 기간은 **마감일 기준**이고 기본 최근 30일, 최대 366일(`COM_E_0016`). 빠른 기간: 오늘·최근 7일·최근 30일·앞으로 7일.
- 취소한 업무와 종료된 대화방의 업무는 뺍니다. 담당자 집계는 개인 상태 기준이고 대화방을 나간 사람은 뺍니다.
- 살펴볼 대화방·담당자·팀은 미완료나 지연이 있는 것만 20개까지. 일자별 상태 변경은 조회 기간과 관계없이 최근 30일입니다.
- 화면이 보일 때 60초마다 갱신합니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_TASK_ITEM` | SELECT | `IX_TASK_ITEM_03 (DUE_DT)` 기간 필터 |
| `TB_TASK_STATUS_LOG` | SELECT | 추이·사유·최신 사유 |
| `TB_CHAT_ROOM` | SELECT | 종료된 방 제외, 방 이름 |
| `TB_USER` | SELECT | 담당자 이름 |
| `TB_COMM_CODE_DTL` | SELECT | 사유 코드명 (`STS_REASON`) |
| `TB_TASK_MBR` | SELECT | 개인 상태 집계 (F-04) |
| `TB_CHAT_ROOM_TEAM` | SELECT | 팀별 집계 (F-04) |

- 데이터가 많아지면 일 단위 집계 테이블(신규 채번 필요)을 검토합니다. 현재는 실시간 집계입니다.

## 5. 소켓 이벤트 / R2 처리

| 구분 | 내용 |
|---|---|
| 소켓 | 없음 — 60초 폴링 (위 동작 규칙 참조) |
| R2 | 없음 |

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50) | Claude Code |
| 2026-12-20 | 수정 | F-04 반영: 개인 상태 기준 담당자 집계, 팀별 현황 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_STS_DSH_520000` → `W_MeerKat_TSK_STS_DSH_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_STS_DSH_520000` → `W_Dawon_TSK_STS_DSH_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 2개, Query `_000001`~`_000007`) | Claude Code |
