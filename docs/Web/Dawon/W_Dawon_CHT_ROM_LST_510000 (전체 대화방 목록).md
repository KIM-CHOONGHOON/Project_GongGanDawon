# W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_CHT_ROM_LST_010000` · 대응 APP `A_Dawon_CHT_ROM_LST_010000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 목록(`LST`) |
| 일련번호 | `510000` (Root 51 = 일반 사용자 Root 01 + 50) |
| 대응 일반 사용자 | `W_Dawon_CHT_ROM_LST_010000` 대화방 목록 |
| 하위 화면 | `W_Dawon_CHT_ROM_REG_510100` 그룹 공지 대화방 일괄 개설 |
| 이동 화면 | 행 클릭 → `W_Dawon_CHT_ROM_DTL_520000` 대화방 운영 관리 |
| 화면 경로 | `/web/admin/dawon/cht/rom/lst/510000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` |
| 목적 | 서비스 전체 대화방의 운영 현황(참여자 수, 메시지 수, 최근 활동)을 **메시지 본문 없이** 조회 |

**화면 구성 (관리자 공통 레이아웃)**

| 영역 | 구성 |
|---|---|
| 사이드바 | 회원 관리 · **대화방 관리** · 업무 관리 · 현황 |
| 검색 바 | 유형(전체 / 1:1 / N:N), 상태(운영 중 / 종료), 개설 기간(시작일~종료일), 키워드(방 이름·참여자 이름), 정렬(최근 활동순 / 개설일순 / 메시지 많은 순) |
| 대화방 표 | 열: 대화방ID · 유형 · 방 이름(1:1은 "참여자A ↔ 참여자B") · 참여자 수 · 메시지 수 · 진행 중 업무 수 · 최근 활동 · 개설일 · 상태 칩 |
| 참여자 미리보기 | 참여자 수 셀 클릭 → 팝오버로 참여자 목록(이름, 역할, 퇴장 여부) |
| 우측 상단 버튼 | "그룹 공지 대화방 개설" (기본) → `W_Dawon_CHT_ROM_REG_510100` |
| 페이지네이션 | 20 / 50 / 100건 |

**동작 규칙**
- **메시지 본문과 최근 메시지 미리보기는 표시하지 않습니다**(개인정보 보호 기본안). 최근 활동은 일시만 보여 줍니다.
- 최근 30일 동안 메시지가 없는 대화방은 "휴면" 회색 칩으로 표시합니다.
- 종료된 대화방(`DEL_YN='Y'`)은 상태 필터가 "종료"일 때만 보입니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_CHT_ROM_LST_510000` | `Web/Dawon/src/pages/admin/cht/W_Dawon_CHT_ROM_LST_510000.jsx` |
| BE | `W_Dawon_CHT_ROM_LST_510000` | – |
| Route | `Route_W_Dawon_CHT_ROM_LST_510000` | `backend/src/routes/web/admin/dawon/cht/Route_W_Dawon_CHT_ROM_LST_510000.js` |
| Service | `Service_W_Dawon_CHT_ROM_LST_510000` | `backend/src/services/web/admin/dawon/cht/Service_W_Dawon_CHT_ROM_LST_510000.js` |
| Query | `Query_W_Dawon_CHT_ROM_LST_510000_000001` | 전체 대화방 목록 (유형·상태·개설 기간·방 이름/참여자 이름, 참여자·메시지·진행 중 업무 수, 정렬, 페이징) |
| Query | `Query_W_Dawon_CHT_ROM_LST_510000_000002` | 전체 대화방 건수 |
| Query | `Query_W_Dawon_CHT_ROM_LST_510000_000003` | 대화방 참여자 목록 |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/cht/rom/lst/510000` — 전체 대화방 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `roomTypeCd` | string | N | `DIRECT` / `GROUP` |
| | `roomSts` | string | N | `OPEN`(기본) / `CLOSED` |
| | `fromDt`, `toDt` | string | N | 개설일 범위 `YYYY-MM-DD`, 최대 1년 |
| | `keyword` | string | N | 방 이름 또는 참여자 이름 (2자 이상) |
| | `sort` | string | N | `LAST_MSG_DT`(기본) / `REG_DT` / `MSG_CNT` |
| | `page` / `size` | number | N | 기본 1 / 20 |
| Response `data` | `totalCnt` | number | | `_000002` |
| `data.rooms[]` | `roomId`, `roomTypeCd`, `roomNm` | string | | `DIRECT`는 참여자 2명 이름 조합 |
| | `grpId` | string | | 그룹에서 개설한 경우 |
| | `mbrCnt` | number | | `LEAVE_YN='N'` |
| | `msgCnt` | number | | 삭제 제외 메시지 수 |
| | `openTaskCnt` | number | | `PENDING`+`DELAYED`+`INCOMPLETE` |
| | `lastMsgDt`, `regDt` | string | | |
| | `isDormant` | boolean | | 최근 30일 메시지 없음 |
| | `delYn` | string | | 종료 여부 |

- 메시지 수 집계는 `IX_CHAT_MSG_01 (ROOM_ID, MSG_ID)`를 사용한 서브쿼리로 처리합니다. 데이터가 커지면 `TB_CHAT_ROOM`에 집계 컬럼을 추가하는 안을 검토합니다(별도 승인 필요).

### 3.2 `GET /api/web/admin/dawon/cht/rom/lst/510000/members?roomId=` — 참여자 목록

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Query | `roomId` | string (필수) | |
| Response `data.members[]` | `userId`, `userNm` | string | |
| | `roomRoleCd` | string | `OWNER` / `MEMBER` |
| | `joinDt`, `leaveYn`, `leaveDt` | string | |

### 3.3 후속 수정 반영 (F-11, 2026-12-20)

- `roomTypeCd` 필터에 `PARTNER`(거래처 방)·`COMPANY`(업체 공지방)를 추가합니다. 검색 바 유형: 전체 / 1:1 / 그룹 / 거래처 / 업체.
- 관리자는 친구 관계를 조회하지 않습니다(`11_FRIEND_CHAT.md` §5). 메시지 본문(`MSG_CN`)도 조회하지 않습니다.

### 3.4 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- 유형은 1:1·그룹·직원 상담방 세 가지입니다(`roomTypes[]`로 이름을 내려 줌). 거래처·업체 방은 나오지 않습니다(D-53).
- 이름 없는 방은 참여자 이름을 이어 보이고("가방장 ↔ 나담당"), 검색어는 방 이름과 참여자 이름에서 찾습니다.
- `dormantYn`: 마지막 대화(없으면 개설일)가 30일 넘게 지난 방.
- 방 번호는 표에 보이지 않습니다. 대화 내용은 조회하지 않습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM` | SELECT | 유형·기간·상태 필터 |
| `TB_CHAT_ROOM_MBR` | SELECT | 참여자 수, 참여자 이름 검색 |
| `TB_CHAT_MSG` | SELECT | **건수만** 집계, `MSG_CN` 컬럼은 조회하지 않음 |
| `TB_USER` | SELECT | 참여자 이름 |
| `TB_TASK_ITEM` | SELECT | 진행 중 업무 수 |

## 5. 소켓 이벤트 / R2 처리

| 구분 | 내용 |
|---|---|
| 소켓 | 없음 (관리자는 대화방 소켓 채널에 입장하지 않음) |
| R2 | 없음 |

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50, 메시지 본문 비노출) | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 방 종류 필터 `PARTNER`·`COMPANY` | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_CHT_ROM_LST_510000` → `W_MeerKat_CHT_ROM_LST_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_CHT_ROM_LST_510000` → `W_Dawon_CHT_ROM_LST_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 2개, Query `_000001`~`_000003`) | Claude Code |
