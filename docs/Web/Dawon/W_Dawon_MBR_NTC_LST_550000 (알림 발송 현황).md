# W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황)

> 대응 WEB 일반 사용자: `W_Dawon_MBR_NTC_LST_050000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 관리자 (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 알림(`NTC`) > 목록(`LST`) |
| 일련번호 | `550000` (Root 55) |
| 상위 화면 | 없음 |
| 진입 | 직원 메뉴 "회원 관리 → 알림 → 알림 발송 현황" |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (공간다원 직원 관리자) |
| 목적 | 알림이 제대로 나가고 읽히는지 건수로 확인 |
| 화면 경로 | `/web/admin/dawon/mbr/ntc/lst/550000` |
| 근거 | 결정 D-60 (`docs/Design/README.md`), 일정 `docs/Design/16_DEV_SCHEDULE.md` 1단계 |

**개발 상태**: 2027-01-01 개발 완료 (D-66).

**화면 구성**
- 검색 바(기간 기본 7일·최대 90일, 유형, 읽음 여부), KPI 카드(발송 / 읽음 / 안 읽음), 일자별 표, 발송 목록 표와 페이지네이션

**동작 규칙**
- 조회만 합니다. 알림을 대신 읽거나 지우거나 보낼 수 없습니다.
- **알림 내용(`NOTICE_CN`)은 보여 주지 않습니다.** 사유나 개인 사정이 들어 있을 수 있어 유형·제목·읽음 여부만 보이고, 받는 사람 이름은 마스킹합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_NTC_LST_550000` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_NTC_LST_550000.jsx`, `Web/Dawon/src/api/W_Dawon_MBR_NTC_LST_550000.api.js` |
| BE | `W_Dawon_MBR_NTC_LST_550000` | – |
| Route | `Route_W_Dawon_MBR_NTC_LST_550000` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_NTC_LST_550000.js` |
| Service | `Service_W_Dawon_MBR_NTC_LST_550000` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_NTC_LST_550000.js` |
| Query 파일 | `Query_W_Dawon_MBR_NTC_LST_550000` | `backend/src/queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_NTC_LST_550000.js` |
| Query | `Query_W_Dawon_MBR_NTC_LST_550000_000001` | 일자·유형별 발송·읽음 건수 (기간) |
| Query | `Query_W_Dawon_MBR_NTC_LST_550000_000002` | 알림 발송 목록 (유형·읽음·기간, 내용 제외, 페이징) |
| Query | `Query_W_Dawon_MBR_NTC_LST_550000_000003` | 알림 발송 건수 |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/mbr/ntc/lst/550000` — 발송 현황

| 구분 | 필드 | 설명 |
|---|---|---|
| Request | `fromDt`, `toDt`, `noticeTypeCd`, `readYn`, `page`, `size` | 기간 최대 90일 |
| Response | `summary[]`: `regDt`, `noticeTypeCd`, `sendCnt`, `readCnt` | 일자·유형별 집계 (`_000001`) |
|  | `totalCnt`, `list[]`: `noticeTypeCd`, `noticeTitle`, `rcvUserNm`(마스킹), `readYn`, `regDt` | 목록 (`_000002`·`_000003`) |

### 3.2 개발 반영 (D-66)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/13_SYS_AUTH_SITE.md` §8.

- 응답: `kpi{ sendCnt, readCnt }`, `days[]{ dt, readCnt, unreadCnt }`, `byType[]{ noticeTypeNm, sendCnt, readCnt }`, `types[]`, `list[]`. 유형·읽음 조건은 목록에만 적용합니다.
- **제목 맨 앞의 회원 이름도 가립니다**("홍*동님이 친구 요청을 보냈습니다"). 관리자에게 누가 누구와 친구인지 드러내지 않기 위해서입니다.
- 화면이 보일 때 60초마다 갱신합니다. 알림은 1년 뒤 삭제됩니다(D-62).

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_NOTICE_MSG` | SELECT | `NOTICE_CN`은 조회하지 않음 |
| `TB_USER` | SELECT | 받는 사람 이름 (마스킹) |

## 5. 소켓 이벤트 / R2 처리

- 소켓 없음(관리자 화면). 화면이 보일 때 60초마다 다시 조회합니다.
- R2 사용 안 함.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | D-60: 신규 채번·명세 작성 (코드는 7단계) | Claude Code |
| 2027-01-01 | 수정 | D-66: Frontend·Backend 개발 완료 (API 1개, Query `_000001`~`_000003`). 제목 속 회원 이름 가림 | Claude Code |
