# W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_STS_DSH_050000` · 대응 관리자 `W_Dawon_DLV_STS_DSH_550000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 현황(`STS`) > 대시보드(`DSH`) |
| 일련번호 | `050000` (Root 05 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_STS_DSH_050000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_STS_DSH_550000` 전체 업체 배송 현황 대시보드 |
| 상위 화면 | – |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | 요청 목록 상단 요약 줄, 업체 메뉴 |
| 이동 화면 | `W_Dawon_DLV_REQ_LST_030000`(상태 필터), `W_Dawon_DLV_GRP_MNG_040000`(미배차) |
| 화면 경로 | `/web/dawon/dlv/sts/dsh/050000` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `06_REALTIME_DASHBOARD.md` §3, `DESIGN_SYSTEM.md` §4.3 |
| 목적 | 당일 전체 요청 건수, 수거 건수(대·중·소), 배송 완료(대·중·소), 미배차, 기사별 진행을 실시간으로 확인 |

**화면 구성 (WEB 일반 사용자 레이아웃, 대시보드 그리드 (12열))**

| 영역 | 구성 |
|---|---|
| 1행 | KPI 카드 3장 + 미배차 카드 |
| 2행 | 시간대별 추이(8열) + 기사별 진행(4열) |
| 3행 | 미배차 목록 표 |

**동작 규칙**
- 화면 진입 시 1회 조회 후 `dlv:stats`로 KPI를 갱신, 목록·추이는 이벤트 수신 시 5초 디바운스 재조회
- 일자를 오늘이 아닌 날로 바꾸면 실시간 갱신을 끄고 조회만

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_STS_DSH_050000` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_STS_DSH_050000.jsx` |
| BE | `W_Dawon_DLV_STS_DSH_050000` | – |
| Route | `Route_W_Dawon_DLV_STS_DSH_050000` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_STS_DSH_050000.js` |
| Service | `Service_W_Dawon_DLV_STS_DSH_050000` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_STS_DSH_050000.js` |
| Query 파일 | `Query_W_Dawon_DLV_STS_DSH_050000` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_STS_DSH_050000.js` |
| Query | `Query_W_Dawon_DLV_STS_DSH_050000_000001` | 요청 건수 집계 (배송·매입·반품·취소·판매점 확인 대기·미배차) |
| Query | `Query_W_Dawon_DLV_STS_DSH_050000_000002` | 크기별 요청·수거·배송 완료 봉투 합계 |
| Query | `Query_W_Dawon_DLV_STS_DSH_050000_000003` | 기사별 진행 집계 |
| Query | `Query_W_Dawon_DLV_STS_DSH_050000_000004` | 미배차 목록 (오래된 순 20건) |
| Query | `Query_W_Dawon_DLV_STS_DSH_050000_000005` | 시간대별 요청·완료 추이 (1시간 단위) |
| Query | `Query_W_Dawon_DLV_STS_DSH_050000_000006` | 내 업체 목록 (사장·관리자, 업체 선택용) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/web/dawon/dlv/sts/dsh/050000?dlvDt=` — 현황 조회

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvDt` | string | N | 기본 오늘 |
| Response `data.requestCnt` | `total`, `delivery`, `return`, `canceled` |  |  |  |
| `data` | `unassignedCnt` | number |  |  |
| `data.pickup` / `data.delivered` | `reqCnt`, `bag{L`, `M`, `S}` |  |  |  |
| `data.byDriver[]` | `driverUserId`, `driverNm`, `assigned`, `pickedUp`, `delivered` |  |  |  |
| `data.hourly[]` | `hour`, `requested`, `delivered` |  |  |  |
| `data.unassigned[]` | `dlvReqId`, `groupBasePartnerNm`, `totalBagQty`, `regDt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` 건수 → `_000002` 크기별 → `_000003` 기사별 → `_000004` 미배차 → `_000005` 시간대

### 3.2 개발 확정 사항 (D-44, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 확정 내용 |
|---|---|
| `GET /companies` | 신규. 내가 활동 중인 사장·관리자인 업체 |
| `GET /?dlvDt=` | 비우면 오늘. `requestCnt`(취소 제외 합계·배송·반품·취소·봉투)·`unassignedCnt`·`pickup`(배송 완료 포함)·`delivered`·`byDriver[]`·`hourly[]`·`unassigned[]`(오래된 20건)·`refreshedDt` |

- **갱신은 30초 폴링**: 업체 소켓 채널(`company:{COMPANY_ID}`)과 `dlv:stats`는 만들지 않음. 배송 화면이 모두 30초마다 다시 조회하므로 우선 폴링으로 쓰고, 더 빠른 갱신이 필요해지면 추가
- **시간대별 추이**: 요청·배송 완료를 한 축의 묶은 막대로. 올리면 건수가 보이고 화면 낭독기에는 표로 제공. 배송 완료는 그날 안에 끝난 건만 셈
- 미배차 배지·표에서 묶음·배차와 상세로 이동

### 3.3 개발 확정 사항 (D-45, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

- `requestCnt`에 `purchase`(매입)·`waitSeller`(판매점 확인 대기) 추가. 확인 대기 건은 배송사가 아직 접수할 수 없으므로 요청 합계와 미배차에 넣지 않고 따로 보여 줌

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_REQ` | SELECT | `IX_DLV_REQ_01` |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_PARTNER` | SELECT |  |
| `TB_USER` | SELECT |  |
| `TB_DLV_COMPANY_MBR`·`TB_DLV_COMPANY` | SELECT | 업체 선택 목록 (D-44) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 수신(FE→BE) | `company:join` / `company:leave` | – | `{ companyId }` | 화면 진입·이탈 시. 서버가 사장·관리자 여부 확인 후 입장 |
| 수신(BE→FE) | `dlv:stats` | `company:{COMPANY_ID}` | 집계 객체 | KPI 즉시 반영 |
| 수신(BE→FE) | `dlv:requested` / `dlv:status` / `dlv:canceled` / `dlv:assigned` | `company:{COMPANY_ID}` |  | 5초 디바운스 재조회 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_STS_DSH_050000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_STS_DSH_050000` → `W_MeerKat_DLV_STS_DSH_050000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_STS_DSH_050000` → `W_Dawon_DLV_STS_DSH_050000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-44 확정·FE·BE 개발 완료: KPI·시간대별 추이·기사별 진행·미배차 목록, 30초 폴링(업체 소켓 채널은 만들지 않음), `GET /companies`·Query `_000006` 신규 | Claude Code |
| 2026-12-27 | 수정 | D-45 확정·FE·BE 개발 완료: 매입·판매점 확인 대기 건수 표시. Query `_000001` 변경 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
