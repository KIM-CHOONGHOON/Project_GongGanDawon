# W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_CHT_ROM_DTL_020000` · 대응 APP `A_Dawon_CHT_ROM_DTL_020000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 상세(`DTL`) |
| 일련번호 | `520000` (Root 52 = 일반 사용자 Root 02 + 50) |
| 대응 일반 사용자 | `W_Dawon_CHT_ROM_DTL_020000` 실시간 대화방 메인 |
| 진입 | `W_Dawon_CHT_ROM_LST_510000` 행 클릭, `W_Dawon_CHT_ROM_REG_510100` 결과 링크 |
| 화면 경로 | `/web/admin/dawon/cht/rom/dtl/520000?roomId=` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` |
| 목적 | 대화방의 **메타정보**(참여자, 활동량, 업무 현황)를 확인하고 대화방 종료·참여자 강제 퇴장을 처리. **메시지 본문은 볼 수 없음** |

**화면 구성 (관리자 공통 레이아웃, 2열)**

| 영역 | 구성 |
|---|---|
| 상단 정보 카드 | 대화방ID · 유형 · 방 이름 · 개설자 · 개설일 · 연결 그룹 · 상태(운영 중 / 종료) · 최근 활동 일시 |
| 활동 차트 | 최근 30일 일자별 메시지 수 막대(`#D99B52`). **건수만** 표시 |
| 업무 현황 카드 | 완료 / 지연 / 미완료 / 대기 건수 (상태 색상 고정). 클릭 → `W_Dawon_TSK_STS_REG_510200` (해당 대화방 필터) |
| 참여자 표 | 열: 이름 · 역할 · 입장일 · 퇴장 여부·일시 · 마지막 읽음 일시 · 동작("강제 퇴장") |
| 위험 영역 (하단) | "대화방 종료" 위험 버튼(`#FF5A5F`) |
| 처리 모달 | 강제 퇴장·종료 시 **사유(필수, 10~500자)** + 대화방 안내 메시지 표시 여부(기본 표시) + 확인 입력(종료 시 방 이름 재입력) |

**동작 규칙**
- 메시지 본문 열람 기능은 제공하지 않습니다. 신고 메시지 열람 기능은 별도 화면(미채번)으로 분리해 승인 후 설계합니다.
- 1:1(`DIRECT`) 대화방은 참여자 강제 퇴장을 할 수 없고 종료만 가능합니다.
- 방장(`OWNER`)을 퇴장시키면 남은 참여자 중 입장일이 가장 이른 회원이 방장이 됩니다.
- 종료된 대화방은 모든 버튼이 비활성화되고 "종료됨" 띠를 표시합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_CHT_ROM_DTL_520000` | `Web/Dawon/src/pages/admin/cht/W_Dawon_CHT_ROM_DTL_520000.jsx` |
| BE | `W_Dawon_CHT_ROM_DTL_520000` | – |
| Route | `Route_W_Dawon_CHT_ROM_DTL_520000` | `backend/src/routes/web/admin/dawon/cht/Route_W_Dawon_CHT_ROM_DTL_520000.js` |
| Service | `Service_W_Dawon_CHT_ROM_DTL_520000` | `backend/src/services/web/admin/dawon/cht/Service_W_Dawon_CHT_ROM_DTL_520000.js` |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000001` | 대화방 기본 정보 (메시지 본문 제외) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000002` | 참여자 목록 (입장·퇴장·마지막 읽음, 대화방 표시 이름) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000003` | 일자별 메시지 수 (최근 30일, 본문 제외) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000004` | 업무 상태 요약 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000005` | 대화방 종료 (논리 삭제) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000006` | 참여자 강제 퇴장 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000007` | 운영 시스템 메시지 등록 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000008` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000009` | 대상 회원 알림 등록 (종료·퇴장 사유) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000010` | 방장 승계 (ROOM_ROLE_CD 변경) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000011` | 대화방 잠금 조회 (종료·퇴장을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000012` | 나간 회원이 맡은 업무의 참석자 상태 (전체 상태 다시 계산용, FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000013` | 업무 전체 상태 갱신 (나간 사람을 뺀 재계산) (2027-01-01 추가) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_520000_000014` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/cht/rom/dtl/520000?roomId=` — 운영 정보

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Query | `roomId` | string (필수) | 없으면 `4040` |
| Response `data.room` | `roomId`, `roomTypeCd`, `roomNm`, `grpId`, `regUserNm`, `regDt`, `lastMsgDt`, `delYn` | | `_000001` |
| `data.members[]` | `userId`, `userNm`, `roomRoleCd`, `joinDt`, `leaveYn`, `leaveDt`, `lastReadDt` | | `_000002` (`lastReadDt` = `LAST_READ_MSG_ID` 메시지의 `REG_DT`) |
| `data.dailyMsgCnt[]` | `ymd`, `msgCnt` | | `_000003`, 메시지가 없는 날은 0으로 채움 |
| `data.taskSummary` | `doneCnt`, `delayedCnt`, `incompleteCnt`, `pendingCnt` | number | `_000004` |

### 3.2 `PUT /api/web/admin/dawon/cht/rom/dtl/520000/close` — 대화방 종료

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | |
| | `reasonCn` | string | Y | 10~500자 |
| | `noticeInRoomYn` | `Y`/`N` | N | 기본 `Y` — 대화방에 종료 안내 시스템 메시지 |
| Response `data` | `roomId`, `closedDt` | string | | |

처리 순서 (단일 트랜잭션)
1. `_000001`로 방을 확인합니다. 이미 종료된 방이면 `4090`을 반환합니다.
2. `noticeInRoomYn='Y'`이면 `MSG_ID`를 채번해 `_000007`로 시스템 메시지("관리자에 의해 대화방이 종료되었습니다")를 등록하고 `_000008`을 실행합니다.
3. `_000005`로 `DEL_YN='Y'` 처리합니다.
4. 퇴장하지 않은 참여자마다 `_000009` 알림을 등록합니다. 내용은 사유이며, `NOTICE_TYPE_CD`는 `SYSTEM`입니다.
5. 커밋 후 소켓 이벤트를 보냅니다.

### 3.3 `PUT /api/web/admin/dawon/cht/rom/dtl/520000/member-leave` — 참여자 강제 퇴장

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | `GROUP` 방만 |
| | `userIds[]` | array | Y | 1~50명 |
| | `reasonCn` | string | Y | 10~500자 |
| | `noticeInRoomYn` | `Y`/`N` | N | 기본 `Y` |
| Response `data` | `leftCnt` | number | | |
| | `newOwnerUserId` | string | | 방장이 바뀐 경우 |

- `_000006`은 `LEAVE_YN='Y'`, `LEAVE_DT=NOW()`, `MOD_USER_ID` = 관리자를 설정합니다.
- 퇴장자 중 방장이 있으면 Service가 `_000002` 결과에서 남은 참여자 중 입장일이 가장 이른 회원을 고릅니다. 그 회원은 `_000010`으로 `ROOM_ROLE_CD='OWNER'`가 됩니다. 남은 참여자가 없으면 대화방을 종료(`_000005`)합니다.
- 시스템 메시지: "{이름}님이 관리자에 의해 대화방에서 나갔습니다"

### 3.4 후속 수정 반영 (F-11, 2026-12-20)

- 방 종류 `PARTNER`·`COMPANY`는 소속(거래처·업체)이 참여 근거이므로 **강제 퇴장 대신 소속 해제를 안내**합니다(거래처 정보 정정 `W_Dawon_DLV_PRT_REG_510100`, 기사 정정 `W_Dawon_DLV_DRV_REG_520100`). 이 두 종류에서 `member-leave`는 `4030`.
- 기본 정보에 방 종류 배지(거래처 / 업체)를 표시합니다. 참여자 목록의 알림 단계(`NOTI_LEVEL_CD`)는 조회하지 않습니다.

### 3.5 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- **강제 퇴장은 그룹 대화방과 이름이 있는 직원 상담방만** 됩니다. 1:1 방은 `CHT_E_0003`이고 종료만 할 수 있습니다(`room.canKickYn`).
- 나간 사람이 맡은 업무는 남은 사람 기준으로 전체 상태를 다시 계산하고, 바뀌면 `task:changed`를 보냅니다.
- 방장을 내보내면 가장 먼저 들어온 회원이 방장이 됩니다(`room:member-left`에 `newOwnerUserId`). 아무도 남지 않으면 방도 종료합니다.
- 방 안내 글에는 사유를 넣지 않고, 사유는 대상 회원 알림으로만 전합니다. 이미 종료된 방은 `CHT_E_0002`.
- **종료는 되돌릴 수 없습니다.** 회원끼리의 1:1 방을 종료하면 두 회원은 1:1 방을 다시 열 수 없습니다(확인 창에 표시).
- 방을 고르지 않고 메뉴로 열면 목록으로 안내합니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM` | SELECT, UPDATE | 종료(`DEL_YN`), 최근 메시지 |
| `TB_CHAT_ROOM_MBR` | SELECT, UPDATE | 퇴장·방장 승계 |
| `TB_CHAT_MSG` | SELECT(건수·일시만), INSERT | **`MSG_CN` 조회 금지** — Query에서 컬럼을 선택하지 않음 |
| `TB_TASK_ITEM` | SELECT | 업무 요약 |
| `TB_USER` | SELECT | 이름 |
| `TB_NOTICE_MSG` | INSERT | 사유 기록·안내 |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 시점 | 비고 |
|---|---|---|---|---|---|
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 시스템 메시지 | 커밋 후 | 기존 이벤트 |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn, lastMsgDt }` | 커밋 후 | 기존 이벤트 |
| 발신(BE) | `room:closed` | `room:{ROOM_ID}`, 참여자 `user:{USER_ID}` | `{ roomId, closedDt }` | 종료 커밋 후 | **신규 이벤트** |
| 발신(BE) | `room:member-left` | `room:{ROOM_ID}`, 대상 `user:{USER_ID}` | `{ roomId, userIds[], newOwnerUserId }` | 퇴장 커밋 후 | **신규 이벤트** |
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 커밋 후 | 기존 이벤트 |

> ⚠️ **연관 ID 후속 수정 필요 (이번 작업에서 수정하지 않음 — 격리 원칙)**
> - `room:closed`, `room:member-left` 수신 처리를 `A_Dawon_CHT_ROM_LST_010000`, `A_Dawon_CHT_ROM_DTL_020000`, `W_Dawon_CHT_ROM_LST_010000`, `W_Dawon_CHT_ROM_DTL_020000`에 추가해야 합니다(목록에서 제거, 입력창 비활성화).
> - `A_Dawon_CHT_ROM_DTL_020000`·`W_Dawon_CHT_ROM_DTL_020000`의 `Query_..._000001`(참여자 여부 확인)에 **대화방 `DEL_YN='N'` 조건**을 추가해야 종료된 방에 메시지를 보낼 수 없습니다.
> - 위 수정은 별도 "수정 요청"으로 분석·승인 후 진행합니다.

- R2: 없음

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50, 메시지 본문 비노출) | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 거래처·업체 방 강제 퇴장 제한, 방 종류 배지 | Claude Code |
| 2026-12-21 | 수정 | `_000010` Query 설명 표기를 등록부(`PROGRAM_LIST.md` §6.3)와 일치시킴: 설명 안 백틱 제거 — 문서 정정, 동작 변경 없음 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_CHT_ROM_DTL_520000` → `W_MeerKat_CHT_ROM_DTL_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_CHT_ROM_DTL_520000` → `W_Dawon_CHT_ROM_DTL_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 3개, Query `_000011`~`_000014` 신규). 1:1 방 강제 퇴장 제외, 업무 상태 다시 계산 | Claude Code |
