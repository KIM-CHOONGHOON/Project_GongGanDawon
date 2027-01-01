# W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리)

> WEB 관리자 전용 화면 · 대응 APP·WEB 일반 사용자 없음

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 관리자 (`PGM_AREA_CD = ADMIN`) |
| 분류 | 시스템(`SYS`) > 공통 코드(`COD`) > 관리(`MNG`) |
| 일련번호 | `540000` (Root 54) |
| 상위 화면 | 없음 |
| 진입 | 직원 메뉴 "시스템 관리 → 공통 기준 → 공통 코드 관리" |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` + Service 직원 재확인 |
| 목적 | 공통 코드의 이름과 순서를 고치고, 허용된 그룹에 항목을 추가하거나 사용 중지 |
| 화면 경로 | `/web/admin/dawon/sys/cod/mng/540000` |
| 근거 | 결정 D-60 (`docs/Design/README.md`), 일정 `docs/Design/16_DEV_SCHEDULE.md` 1단계 |

**화면 구성**
- 검색 바(그룹·코드·이름), 왼쪽 코드 그룹 목록(260px), 오른쪽 항목 표(순서 / 코드 / 이름 / 부가 속성 / 상태 / 마지막 수정 / 수정). 1280px 미만에서는 부가 속성과 마지막 수정 열을 접습니다.
- 수정·추가는 사유 입력 모달(`ReasonModal`) 안에서 합니다.

**동작 규칙**
- **코드값은 바꾸거나 지울 수 없습니다.** 서버 규칙과 저장된 자료가 같은 값을 쓰기 때문입니다.
- 항목 추가와 사용 중지는 `TB_COMM_CODE_GRP.EXT_YN = 'Y'`인 그룹만 됩니다. 처음 허용한 그룹은 8개입니다: `STS_REASON` · `REPORT_REASON` · `SITE_TYPE` · `PRJ_LRG` · `STACK_WEB` · `STACK_APP` · `STACK_BACK` · `STACK_DB`. 허용 여부는 화면에서 바꿀 수 없고, 서버가 그 값을 직접 비교하지 않는지 확인한 뒤 DB에서 바꿉니다.
- `PRJ_LRG`의 새 코드는 영문 대문자 3자(폴더 이름으로도 씀)입니다.
- 사용 중인 항목이 하나만 남으면 중지할 수 없습니다.
- 저장하면 공통 `common/code.js`의 기억해 둔 값을 비워 바로 적용됩니다. 이름을 코드에 직접 적은 기존 화면은 바뀐 이름이 보이지 않으며, 각 화면을 고칠 때 차례로 옮깁니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_SYS_COD_MNG_540000` | `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_COD_MNG_540000.jsx`, `Web/Dawon/src/api/W_Dawon_SYS_COD_MNG_540000.api.js` |
| BE | `W_Dawon_SYS_COD_MNG_540000` | – |
| Route | `Route_W_Dawon_SYS_COD_MNG_540000` | `backend/src/routes/web/admin/dawon/sys/Route_W_Dawon_SYS_COD_MNG_540000.js` |
| Service | `Service_W_Dawon_SYS_COD_MNG_540000` | `backend/src/services/web/admin/dawon/sys/Service_W_Dawon_SYS_COD_MNG_540000.js` |
| Query 파일 | `Query_W_Dawon_SYS_COD_MNG_540000` | `backend/src/queries/web/admin/dawon/sys/Query_W_Dawon_SYS_COD_MNG_540000.js` |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000001` | 코드 그룹 목록 (항목 수·사용 중지 수, 그룹·코드·이름 검색) |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000002` | 그룹 한 건 |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000003` | 그룹의 항목 목록 (마지막 수정자) |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000004` | 그룹 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000005` | 그룹의 항목 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000006` | 항목 이름·순서·사용 여부 수정 |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000007` | 항목 추가 |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000008` | 다른 직원 관리자 목록 (변경 알림 대상) |
| Query | `Query_W_Dawon_SYS_COD_MNG_540000_000009` | 변경 알림 등록 |
| 공통 인프라 | `common/code.js` | 코드 이름 읽기(1분 보관), 저장 뒤 비우기 |

## 3. 입출력 스펙

- 변경 API는 `reasonCn` 10~500자 필수(`COM_E_0004`). 문구는 모두 `TB_MESSAGE_MASTER`에서 읽고 `data.detailCd`로 메시지 코드를 줍니다.

### 3.1 `GET /api/web/admin/dawon/sys/cod/mng/540000?keyword=` — 코드 그룹 목록

- Response `list[]`: `grpCd`, `grpNm`, `extYn`, `dtlCnt`, `stopCnt`

### 3.2 `GET …/detail?grpCd=` — 그룹의 항목

- Response `group`: `grpCd`, `grpNm`, `grpDesc`, `extYn`, `codeLen`(정해진 길이, 없으면 null) / `list[]`: `codeDtlId`, `dtlCd`, `dtlNm`, `sortOrd`, `attr1`, `attr2`, `useYn`, `modDt`, `modUserNm`. 없는 그룹 `4040` `SYS_E_0001`

### 3.3 `PUT …` — 항목 수정

| 구분 | 필드 | 설명 |
|---|---|---|
| Request | `grpCd`, `codeDtlId`, `dtlNm`(100), `sortOrd`(0~9999), `useYn`, `modDt`, `reasonCn` | `modDt`는 화면이 읽은 마지막 수정 일시 |
| 오류 | `COM_E_0005` 다른 직원이 먼저 바꿈 · `COM_E_0007` 바뀐 내용 없음 · `SYS_E_0002` 허용하지 않는 그룹 · `SYS_E_0006` 마지막 항목 | `4090` |

**처리 순서 (단일 트랜잭션)**: `_000004` 그룹 잠금 → `_000005` 항목 잠금 → 확인 → `_000006` → `_000008`·`_000009` 다른 직원 관리자 알림(이전 → 이후 + 사유) → 커밋 → 기억해 둔 값 비우기, `notice:new`

### 3.4 `POST …` — 항목 추가

- Request `grpCd`, `dtlCd`, `dtlNm`, `sortOrd`, `reasonCn`. 형식 `SYS_E_0004`·`SYS_E_0005`, 중복 `SYS_E_0003`, 허용하지 않는 그룹 `SYS_E_0002`. 처리: `_000004`·`_000005` 잠금 → 채번(`CD`+8) → `_000007` → 알림

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_COMM_CODE_GRP` | SELECT | `EXT_YN` 항목 추가 허용 (2027-01-01 추가) |
| `TB_COMM_CODE_DTL` | SELECT, INSERT, UPDATE | 삭제 없음 |
| `TB_USER` | SELECT | 수정자 이름, 알림 대상 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='SYSTEM'`, 이동 화면 = 이 화면 |
| `TB_MESSAGE_MASTER` | SELECT | 안내 문구 |

## 5. 소켓 이벤트 / R2 처리

- 발신(BE) `notice:new` → 다른 직원 관리자 `user:{USER_ID}`, 커밋 뒤. 이 화면은 소켓을 직접 받지 않습니다.
- R2 사용 안 함.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | D-60: 신규 채번·Frontend·Backend 개발 완료 (API 4개, Query 9개) | Claude Code |
