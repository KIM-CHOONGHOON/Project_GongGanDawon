# W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려)

> WEB 관리자 화면 · 프로젝트 관리(`PRJ`) · APP·회원 화면 대응 없음

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 프로젝트(`PRJ`) > AI 프롬프트(`AIP`) > 승인(`APR`) |
| 일련번호 | `510100` |
| 상위 화면 | – |
| 진입 | 사이드바 "프로젝트 관리" |
| 화면 경로 | `/web/admin/dawon/prj/aip/apr/510100` |
| 접근 권한 | 공간다원 직원(`USER_TYPE_CD = 'STAFF'`) + 관리자(`USER_ROLE_CD = 'ADMIN'`) |
| 근거 설계서 | `docs/Design/14_PRJ_MANAGEMENT.md` (D-50~D-52) |
| 목적 | 직원이 요청한 개발 프롬프트를 확인하고 승인하거나 반려 |

**화면 구성**

| 영역 | 구성 |
|---|---|
| 검색 바 | 상태, 프로젝트 이름 |
| 표 | 프로젝트 · 버전 · 상태 · 요청자 · 요청일시 · 처리자 · 처리일시 (승인 요청 먼저) |
| 상세 창 | 전체 글 / 바로 앞 승인본에서 달라진 줄 · 처리 이력 · 반려(위험) · 승인 |
| 사유 창 | 10~500자 필수 |

**동작 규칙**
- **요청한 본인은 승인·반려 불가**(`PRJ_E_0009`) — 직원 관리자가 2명 이상 있어야 승인할 수 있음
- 승인하면 `LOCKED`, 반려하면 `REJECTED`. 승인 직전에 비밀값을 한 번 더 검사
- 초안은 이 화면에 보이지 않음. 회원번호는 내려 주지 않고 본인 여부(`selfYn`)만

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_PRJ_AIP_APR_510100` | `Web/Dawon/src/pages/admin/prj/W_Dawon_PRJ_AIP_APR_510100.jsx` |
| API 호출 | – | `Web/Dawon/src/api/W_Dawon_PRJ_AIP_APR_510100.api.js` |
| BE | `W_Dawon_PRJ_AIP_APR_510100` | – |
| Route | `Route_W_Dawon_PRJ_AIP_APR_510100` | `backend/src/routes/web/admin/dawon/prj/Route_W_Dawon_PRJ_AIP_APR_510100.js` |
| Service | `Service_W_Dawon_PRJ_AIP_APR_510100` | `backend/src/services/web/admin/dawon/prj/Service_W_Dawon_PRJ_AIP_APR_510100.js` |
| Query 파일 | `Query_W_Dawon_PRJ_AIP_APR_510100` | `backend/src/queries/web/admin/dawon/prj/Query_W_Dawon_PRJ_AIP_APR_510100.js` |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000001` | 승인 대상 목록 (초안 제외, 승인 요청 먼저) |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000002` | 건수와 승인 대기 수 |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000003` | 상세 (본문) |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000004` | 처리 이력 |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000005` | 바로 앞 승인본 (달라진 줄 비교용) |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000006` | 처리 대상 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000007` | 승인·반려 |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000008` | 승인 이력 등록 |
| Query | `Query_W_Dawon_PRJ_AIP_APR_510100_000009` | 요청자 알림 등록 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`. 오류 문구는 `TB_MESSAGE_MASTER`에서 읽고 메시지 코드를 `data.detailCd`로 내려 줍니다.

### 3.1 `GET /api/web/admin/dawon/prj/aip/apr/510100` — 승인 목록

| 구분 | 내용 |
|---|---|
| 요청 | `promptStsCd`, `keyword`, `page`, `size` |
| 응답 `data` | `list[]`(`promptId`, `prjNm`, `prjCd`, `verNo`, `promptStsCd`, `reqUserNm`, `reqDt`, `apprUserNm`, `apprDt`, `selfYn`), `totalCnt`, `readyCnt` |
| 처리 순서 | `_000001`·`_000002` |

### 3.2 `GET /api/web/admin/dawon/prj/aip/apr/510100/detail?promptId=` — 상세

| 구분 | 내용 |
|---|---|
| 요청 | `promptId` |
| 응답 `data` | `detail`(본문 포함), `history[]`, `prev`(바로 앞 승인본) |
| 처리 순서 | `_000003`·`_000004`·`_000005` |

### 3.3 `PUT /api/web/admin/dawon/prj/aip/apr/510100/decide` — 승인·반려

| 구분 | 내용 |
|---|---|
| 요청 | `promptId`, `apprActCd`(`APPROVE`/`REJECT`), `reasonCn`(10~500자) |
| 응답 `data` | `promptId` |
| 처리 순서 | `_000006` 잠금 → 요청자 확인 → `_000007` → `_000008` → `_000009` |

## 4. 연관 테이블

| 테이블 | 사용 |
|---|---|
| `TB_PRJ` | SELECT |
| `TB_PRJ_PROMPT` | SELECT, UPDATE |
| `TB_PRJ_APPR` | SELECT, INSERT |
| `TB_NOTICE_MSG` | INSERT |
| `TB_USER` | SELECT |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | 시점 |
|---|---|---|---|
| 발신(BE) | `notice:new` | 요청한 직원 `user:{USER_ID}` | 승인·반려 커밋 후 |
- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | 화면·API 개발 완료 (D-50~D-52) | Claude Code |
