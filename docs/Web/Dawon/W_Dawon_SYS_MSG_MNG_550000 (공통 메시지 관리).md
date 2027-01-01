# W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리)

> WEB 관리자 전용 화면 · 대응 APP·WEB 일반 사용자 없음

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 관리자 (`PGM_AREA_CD = ADMIN`) |
| 분류 | 시스템(`SYS`) > 메시지(`MSG`) > 관리(`MNG`) |
| 일련번호 | `550000` (Root 55) |
| 상위 화면 | 없음 |
| 진입 | 직원 메뉴 "시스템 관리 → 공통 기준 → 공통 메시지 관리" |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` + Service 직원 재확인 |
| 목적 | 서버가 화면에 보내는 오류·안내 문구를 코드 수정 없이 고침 |
| 화면 경로 | `/web/admin/dawon/sys/msg/mng/550000` |
| 근거 | 결정 D-60 (`docs/Design/README.md`), 일정 `docs/Design/16_DEV_SCHEDULE.md` 1단계 |

**화면 구성**
- 검색 바(업무 대분류·구분·코드와 문구), 표(코드 / 구분 / 문구 / 마지막 수정 / 수정), 페이지네이션. 값이 들어가는 자리는 "값 1"처럼 강조합니다.
- 수정 모달: 문구(500자), 미리보기, 사유

**동작 규칙**
- **문구만 고칩니다.** 메시지 코드는 서버 코드가 부르므로 바꾸거나 더하거나 사용 중지할 수 없습니다. 새 코드는 개발할 때 `CREATE_TABLES.sql`과 함께 등록합니다.
- 값이 들어가는 자리(`{0}`, `{1}`)는 개수까지 그대로 있어야 합니다. 순서는 바꿀 수 있습니다. 그 밖의 중괄호는 쓸 수 없습니다.
- 저장하면 `common/message.js`의 기억해 둔 문구를 비워 바로 적용됩니다.
- 아직 공통 메시지로 옮기지 않은 기존 화면의 문구는 이 목록에 없습니다. 화면을 고칠 때 차례로 옮깁니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_SYS_MSG_MNG_550000` | `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_MSG_MNG_550000.jsx`, `Web/Dawon/src/api/W_Dawon_SYS_MSG_MNG_550000.api.js` |
| BE | `W_Dawon_SYS_MSG_MNG_550000` | – |
| Route | `Route_W_Dawon_SYS_MSG_MNG_550000` | `backend/src/routes/web/admin/dawon/sys/Route_W_Dawon_SYS_MSG_MNG_550000.js` |
| Service | `Service_W_Dawon_SYS_MSG_MNG_550000` | `backend/src/services/web/admin/dawon/sys/Service_W_Dawon_SYS_MSG_MNG_550000.js` |
| Query 파일 | `Query_W_Dawon_SYS_MSG_MNG_550000` | `backend/src/queries/web/admin/dawon/sys/Query_W_Dawon_SYS_MSG_MNG_550000.js` |
| Query | `Query_W_Dawon_SYS_MSG_MNG_550000_000001` | 메시지 목록 (대분류·구분·검색어, 페이징) |
| Query | `Query_W_Dawon_SYS_MSG_MNG_550000_000002` | 메시지 건수 |
| Query | `Query_W_Dawon_SYS_MSG_MNG_550000_000003` | 등록된 대분류 목록 |
| Query | `Query_W_Dawon_SYS_MSG_MNG_550000_000004` | 메시지 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_MSG_MNG_550000_000005` | 문구 수정 |
| Query | `Query_W_Dawon_SYS_MSG_MNG_550000_000006` | 다른 직원 관리자 목록 (변경 알림 대상) |
| Query | `Query_W_Dawon_SYS_MSG_MNG_550000_000007` | 변경 알림 등록 |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/sys/msg/mng/550000?lrgCd=&msgLvlCd=&keyword=&page=&size=` — 메시지 목록

- Response `totalCnt`, `lrgCds[]`, `levels[]`, `list[]`: `msgCd`, `msgLvlCd`, `msgLvlNm`, `lrgCd`, `msgCn`, `useYn`, `modDt`, `modUserNm`

### 3.2 `PUT …` — 문구 수정

| 구분 | 필드 | 설명 |
|---|---|---|
| Request | `msgCd`, `msgCn`(500), `modDt`, `reasonCn`(10~500) | 줄바꿈은 빈칸으로 바꿈 |
| 오류 | `SYS_E_0007` 없는 메시지 · `COM_E_0005` 다른 직원이 먼저 바꿈 · `COM_E_0007` 바뀐 내용 없음 · `SYS_E_0008` 값 자리가 다름 | |

**처리 순서 (단일 트랜잭션)**: `_000004` 잠금 → 확인 → `_000005` → `_000006`·`_000007` 다른 직원 관리자 알림(이전 → 이후 + 사유) → 커밋 → 기억해 둔 문구 비우기, `notice:new`

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_MESSAGE_MASTER` | SELECT, UPDATE | 문구만 수정 |
| `TB_COMM_CODE_DTL` | SELECT | `MSG_LVL` 이름 (공통 `common/code.js`) |
| `TB_USER` | SELECT | 수정자 이름, 알림 대상 |
| `TB_NOTICE_MSG` | INSERT | 이동 화면 = 이 화면 |

## 5. 소켓 이벤트 / R2 처리

- 발신(BE) `notice:new` → 다른 직원 관리자 `user:{USER_ID}`, 커밋 뒤. 이 화면은 소켓을 직접 받지 않습니다.
- R2 사용 안 함.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | D-60: 신규 채번·Frontend·Backend 개발 완료 (API 2개, Query 7개), 단위 시험 `backend/test/sys.test.js` | Claude Code |
