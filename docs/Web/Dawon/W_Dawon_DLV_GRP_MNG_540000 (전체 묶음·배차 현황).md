# W_Dawon_DLV_GRP_MNG_540000 (전체 묶음·배차 현황)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_DLV_GRP_MNG_040000` · 대응 APP `A_Dawon_DLV_GRP_MNG_040000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 배송(`DLV`) > 묶음(`GRP`) > 관리(`MNG`) |
| 일련번호 | `540000` (Root 54 — 대분류 `DLV` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_DLV_GRP_MNG_040000` 배송 묶음 조정·기사 배정 |
| 상위 화면 | – |
| 진입 | 사이드바 "배송 관리 > 묶음·배차" |
| 화면 경로 | `/web/admin/dawon/dlv/grp/mng/540000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` (서비스 운영자) |
| 근거 설계서 | `docs/Design/` `04_DLV_GROUP_DISPATCH.md` 전체, `02_DOMAIN_ROLE.md` §6 |
| 목적 | 업체별 일자 묶음·배차 현황을 조회(편집 없음)해 배차 지연 업체를 파악 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 업체, 일자, 묶음 상태 |
| 표 | 열: 업체 · 묶음명 · 기사 · 상태 · 요청 수 · 봉투 합계 · 배차 확정 일시 |
| 행 펼침 | 묶음 요청 목록 |

**동작 규칙**
- 조회 전용
- 업체 채널(`company:*`)·대화방 채널에 입장하지 않고 60초 폴링으로 갱신합니다(화면이 보일 때만).
- 휴대전화·이메일은 마스킹(`#3D2B1F` 60%)하고, 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)과 `TB_DLV_PARSE_LOG.RAW_TEXT`(분석 원문)를 조회하지 않습니다.
- **업체 조건**: 운영자 조회 Query는 업체 검색 조건이 선택입니다(`COMPANY_ID = ?` 또는 전체). 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 반드시 조건에 포함합니다.
- 사이드바 "배송 관리" 메뉴 그룹은 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다(`DESIGN_SYSTEM.md` §7.2 메뉴 목록 확장).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_GRP_MNG_540000` | `Web/Dawon/src/pages/admin/dlv/W_Dawon_DLV_GRP_MNG_540000.jsx` |
| BE | `W_Dawon_DLV_GRP_MNG_540000` | – |
| Route | `Route_W_Dawon_DLV_GRP_MNG_540000` | `backend/src/routes/web/admin/dawon/dlv/Route_W_Dawon_DLV_GRP_MNG_540000.js` |
| Service | `Service_W_Dawon_DLV_GRP_MNG_540000` | `backend/src/services/web/admin/dawon/dlv/Service_W_Dawon_DLV_GRP_MNG_540000.js` |
| Query 파일 | `Query_W_Dawon_DLV_GRP_MNG_540000` | `backend/src/queries/web/admin/dawon/dlv/Query_W_Dawon_DLV_GRP_MNG_540000.js` |
| Query | `Query_W_Dawon_DLV_GRP_MNG_540000_000001` | 업체별 묶음 현황 (일자·상태, 페이징) |
| Query | `Query_W_Dawon_DLV_GRP_MNG_540000_000002` | 묶음 건수 |
| Query | `Query_W_Dawon_DLV_GRP_MNG_540000_000003` | 묶음 요청 목록 (전표번호) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태·버전 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/dlv/grp/mng/540000?companyId=&dlvDt=&groupStsCd=&page=&size=` — 묶음 현황

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `dlvGroupId`, `companyNm`, `groupNm`, `driverUserNm`, `groupStsCd`, `reqCnt`, `bagL`, `bagM`, `bagS`, `dispatchDt` |  |  |  |
| `data` | `totalCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` + `_000002`

### 3.2 `GET /api/web/admin/dawon/dlv/grp/mng/540000/requests?dlvGroupId=` — 묶음 요청 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `dlvReqId`, `dlvStsCd`, `groupBasePartnerNm`, `totalBagQty` |  |  |  |

**처리 순서 (Service)**
1. `_000003`

### 3.3 후속 수정 반영 (F-13, 2026-12-20)

- 묶음 요청 목록에 전표번호(`MMDD-0000`) 열을 추가합니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_GROUP` | SELECT |  |
| `TB_DLV_REQ` | SELECT |  |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_COMPANY` | SELECT |  |
| `TB_DLV_PARTNER` | SELECT |  |
| `TB_USER` | SELECT |  |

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
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_DLV_GRP_MNG_040000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 전표번호 열 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_GRP_MNG_540000` → `W_MeerKat_DLV_GRP_MNG_540000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_GRP_MNG_540000` → `W_Dawon_DLV_GRP_MNG_540000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
