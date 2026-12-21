# 08. 팀별 · 일자별 · 시간대별 일정 공유

> 설계서 v1.0 · 2026-12-20 · 목차: [README.md](README.md) · 요구사항 R-4.1

## 1. 개념

```
대화방 ─┬─ 팀 A (팀장 1, 팀원 n)  ─┬─ 일정 12/21 09:00~12:00  ─ 참석자 3명 (확인/완료/증빙)
        │                          └─ 업무 12/22 마감         ─ 담당자 2명
        └─ 팀 B …
```

| 구분 | 테이블 | 설명 |
|---|---|---|
| 팀 | `TB_CHAT_ROOM_TEAM` | 대화방 안의 팀. **대화방 개설자(방장)**만 만들고 수정 |
| 팀원 | `TB_CHAT_ROOM_TEAM_MBR` | 대화방 참여자 중 선택. 한 사람이 여러 팀에 속할 수 있음 |
| 일정 | `TB_TASK_ITEM` (기존 + `TEAM_ID`, `ALL_DAY_YN` 추가) | 팀 지정 시 팀 일정, NULL이면 대화방 전체 일정 |
| 참석자·담당자 | `TB_TASK_MBR` (신규) | 일정별 여러 명. 역할(참석자/담당자), 확인, 완료, 사유 |

## 2. 참석자·담당자 (`TB_TASK_MBR`)

| 컬럼 | 설명 |
|---|---|
| `TASK_ID` + `USER_ID` | PK |
| `TASK_MBR_ROLE_CD` | `ATTENDEE` 참석자 / `ASSIGNEE` 담당자 (공통 코드 `TASK_MBR_ROLE`) |
| `CONFIRM_STS_CD` | `WAIT` 미확인 / `ACCEPT` 참석·수락 / `DECLINE` 불참 (공통 코드 `CONFIRM_STS`) |
| `CONFIRM_DT` | 확인 일시 |
| `TASK_STS_CD` | 개인별 진행 상태 `PENDING` / `DONE` / `DELAYED` / `INCOMPLETE` (기존 `TASK_STS`) |
| `DONE_DT`, `STS_REASON_CD`, `STS_REASON_CN` | 개인별 완료 일시·사유 |

**업무 전체 상태 계산 규칙** (`TB_TASK_ITEM.TASK_STS_CD`)

| 조건 | 업무 상태 |
|---|---|
| 담당자(없으면 참석자) 중 한 명이라도 `INCOMPLETE` | `INCOMPLETE` |
| 위가 아니고 `DELAYED`가 있음 | `DELAYED` |
| 모두 `DONE` | `DONE` |
| 그 밖 | `PENDING` |

- 기존 `ASSIGNEE_USER_ID`(1명)는 **대표 담당자**로 유지하고, 여러 명은 `TB_TASK_MBR`에 둡니다. 기존 화면 호환을 위해 대표 담당자도 `TB_TASK_MBR`에 함께 등록합니다.
- 상태 이력(`TB_TASK_STATUS_LOG`)에는 `USER_ID`(변경한 참석자)가 이미 `REG_USER_ID`로 남으므로 그대로 씁니다.
- 완료 증빙 사진·파일은 `TB_COMM_FILE`(`REF_TYPE = TASK`, 15일 보관)에 저장합니다.

## 3. 화면

| 화면 | 내용 |
|---|---|
| `*_TSK_TEM_REG_030000` 대화방 팀 등록 | 팀 만들기·이름·색 라벨(상태 색상 외 사용 금지 → 라벨은 텍스트 칩), 팀장 지정, 팀원 선택, 팀 삭제(논리 삭제) |
| `*_TSK_CAL_LST_040000` 팀 일정 달력 | 보기: 월 / 주 / 일(시간대). 필터: 팀, 참석자, 상태. 일정 카드에 참석자 확인 현황(예: 확인 3/5, 완료 2/5). 일정 탭 → 기존 상태·증빙 등록 화면(`*_TSK_STS_REG_010200`)으로 이동 |

**시간대 보기 (일·주)**: 07:00~22:00, 30분 단위 격자. 종일 일정은 상단 별도 줄. 같은 시간대에 팀이 겹치면 팀별 열로 나눕니다.

## 4. 실시간 이벤트 (기존 `room:{ROOM_ID}` 채널)

| 이벤트 | Payload | 발생 |
|---|---|---|
| `team:updated` | `{ roomId, teamId, action: CREATE/UPDATE/DELETE }` | 팀 등록·수정·삭제 커밋 후 |
| `task:member-status` | `{ taskId, userId, confirmStsCd, taskStsCd, taskSummaryStsCd }` | 참석자 확인·완료 커밋 후 |

- `task:member-status`를 받아야 하는 기존 화면(대화방 메인, 현황 대시보드)은 후속 수정 F-02~F-04로 반영 완료(2026-12-20, `09_EXTENSION_ROADMAP.md` §4).

## 5. 권한

| 동작 | 권한 |
|---|---|
| 팀 등록·수정·삭제 | 대화방 `ROOM_ROLE_CD = OWNER` |
| 팀 일정 등록 | 대화방 참여자 (기존 업무 등록 권한과 동일) |
| 참석 확인·완료·증빙 | 해당 일정의 `TB_TASK_MBR` 본인 |
| 달력 조회 | 대화방 참여자 |
| WEB 관리자(Root 53·54) | 서비스 운영자가 전체 대화방의 팀·일정 현황 조회(메시지 본문 미조회), 팀 정리(사유 필수) |
