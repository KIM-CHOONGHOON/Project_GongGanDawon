# W_Dawon_DLV_STS_DSH_550000 (전체 업체 배송 현황 대시보드)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_DLV_STS_DSH_050000` · 대응 APP `A_Dawon_DLV_STS_DSH_050000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 배송(`DLV`) > 현황(`STS`) > 대시보드(`DSH`) |
| 일련번호 | `550000` (Root 55 — 대분류 `DLV` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_DLV_STS_DSH_050000` 당일 실시간 배송 현황 |
| 상위 화면 | – |
| 진입 | 사이드바 "현황 > 배송 현황" |
| 화면 경로 | `/web/admin/dawon/dlv/sts/dsh/550000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` (서비스 운영자) |
| 근거 설계서 | `docs/Design/` `06_REALTIME_DASHBOARD.md` §3, `DESIGN_SYSTEM.md` §4.3, `02_DOMAIN_ROLE.md` §6 |
| 목적 | 전체 업체의 배송 처리량·미배차·취소, 30일 추이, 문구 분석 방법 비율, 파일 보관 현황을 모니터링 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| KPI 카드 | 오늘 요청 · 수거(대/중/소) · 완료(대/중/소) · 미배차 · 취소 |
| 차트 | 30일 일자별 요청·완료 추이, 분석 방법(규칙/AI/직접) 비율, 분석 실패율 |
| 표 | 업체별 집계(미배차·취소 많은 순 20개) |
| 파일 카드 | 보관 중·만료 파일 수와 용량 (`TB_COMM_FILE`, `TB_DLV_FILE`) |

**동작 규칙**
- 60초 폴링, 기간 선택 시 폴링 중지
- 업체 채널(`company:*`)·대화방 채널에 입장하지 않고 60초 폴링으로 갱신합니다(화면이 보일 때만).
- 휴대전화·이메일은 마스킹(`#3D2B1F` 60%)하고, 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)과 `TB_DLV_PARSE_LOG.RAW_TEXT`(분석 원문)를 조회하지 않습니다.
- **업체 조건**: 운영자 조회 Query는 업체 검색 조건이 선택입니다(`COMPANY_ID = ?` 또는 전체). 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 반드시 조건에 포함합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_STS_DSH_550000` | `Web/Dawon/src/pages/admin/dlv/W_Dawon_DLV_STS_DSH_550000.jsx` |
| BE | `W_Dawon_DLV_STS_DSH_550000` | – |
| Route | `Route_W_Dawon_DLV_STS_DSH_550000` | `backend/src/routes/web/admin/dawon/dlv/Route_W_Dawon_DLV_STS_DSH_550000.js` |
| Service | `Service_W_Dawon_DLV_STS_DSH_550000` | `backend/src/services/web/admin/dawon/dlv/Service_W_Dawon_DLV_STS_DSH_550000.js` |
| Query 파일 | `Query_W_Dawon_DLV_STS_DSH_550000` | `backend/src/queries/web/admin/dawon/dlv/Query_W_Dawon_DLV_STS_DSH_550000.js` |
| Query | `Query_W_Dawon_DLV_STS_DSH_550000_000001` | 전체 상태별 건수 (기준일) |
| Query | `Query_W_Dawon_DLV_STS_DSH_550000_000002` | 크기별 수거·완료 합계 (기준일) |
| Query | `Query_W_Dawon_DLV_STS_DSH_550000_000003` | 업체별 집계 (미배차·취소 많은 순 20개) |
| Query | `Query_W_Dawon_DLV_STS_DSH_550000_000004` | 일자별 요청·완료·취소 추이 (최근 30일) |
| Query | `Query_W_Dawon_DLV_STS_DSH_550000_000005` | 문구 분석 방법·상태 비율 |
| Query | `Query_W_Dawon_DLV_STS_DSH_550000_000006` | 파일 보관·만료 현황 (건수·용량) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태·버전 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/dlv/sts/dsh/550000?baseDt=&fromDt=&toDt=` — 전체 현황

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.today` | `requestCnt`, `pickup`, `delivered`, `unassignedCnt`, `canceledCnt` |  |  |  |
| `data.daily[]` | `dt`, `requested`, `delivered`, `canceled` |  |  |  |
| `data.byCompany[]` | `companyId`, `companyNm`, `reqCnt`, `unassignedCnt`, `canceledCnt`, `deliveredRate` |  |  |  |
| `data.parse` | `ruleCnt`, `llmCnt`, `manualCnt`, `failedCnt` |  |  |  |
| `data.files` | `commActive`, `commExpired`, `dlvActive`, `dlvExpired`, `activeBytes` |  |  |  |

**처리 순서 (Service)**
1. `_000001`~`_000006`

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_REQ` | SELECT |  |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_COMPANY` | SELECT |  |
| `TB_DLV_PARSE_LOG` | SELECT | 건수만, 원문 미조회 |
| `TB_COMM_FILE` | SELECT | 건수·용량 |
| `TB_DLV_FILE` | SELECT | 건수·용량 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| – | (소켓 미사용) | – | – | 관리자 화면은 업체·대화방 채널에 입장하지 않고 60초 폴링 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_DLV_STS_DSH_050000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_STS_DSH_550000` → `W_MeerKat_DLV_STS_DSH_550000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_STS_DSH_550000` → `W_Dawon_DLV_STS_DSH_550000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
