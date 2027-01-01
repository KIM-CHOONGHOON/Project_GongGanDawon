# W_Dawon_DLV_PRT_LST_510000 (전체 거래처 조회)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_DLV_PRT_LST_010000` · 대응 APP `A_Dawon_DLV_PRT_LST_010000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 배송(`DLV`) > 거래처(`PRT`) > 목록(`LST`) |
| 일련번호 | `510000` (Root 51 — 대분류 `DLV` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_DLV_PRT_LST_010000` 거래처 목록 |
| 상위 화면 | – |
| 진입 | 사이드바 "배송 관리 > 거래처" |
| 화면 경로 | `/web/admin/dawon/dlv/prt/lst/510000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` (서비스 운영자) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §3, `04_DLV_GROUP_DISPATCH.md` §2, `02_DOMAIN_ROLE.md` §6 |
| 목적 | 모든 배송업체의 거래처를 조회해 중복·오등록·위치 미확인 거래처를 찾음 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 업체(검색 선택), 유형, 사용 여부, 위치 미확인, 키워드(거래처명·사업자번호) |
| 표 | 열: 거래처ID · 업체 · 유형 · 거래처명 · 사업자번호 · 전화(마스킹) · 권역 · 위치 · 소속 사용자 수 · 사용 · 등록일 |
| 행 클릭 | `W_Dawon_DLV_PRT_REG_510100` 정정 패널 |

**동작 규칙**
- 전화번호는 가운데 4자리 마스킹, 주소는 도로명까지만 표시(상세 주소 제외)
- 업체 채널(`company:*`)·대화방 채널에 입장하지 않고 60초 폴링으로 갱신합니다(화면이 보일 때만).
- 휴대전화·이메일은 마스킹(`#3D2B1F` 60%)하고, 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)과 `TB_DLV_PARSE_LOG.RAW_TEXT`(분석 원문)를 조회하지 않습니다.
- **업체 조건**: 운영자 조회 Query는 업체 검색 조건이 선택입니다(`COMPANY_ID = ?` 또는 전체). 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 반드시 조건에 포함합니다.
- 사이드바 "배송 관리" 메뉴 그룹은 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다(`DESIGN_SYSTEM.md` §7.2 메뉴 목록 확장).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_PRT_LST_510000` | `Web/Dawon/src/pages/admin/dlv/W_Dawon_DLV_PRT_LST_510000.jsx` |
| BE | `W_Dawon_DLV_PRT_LST_510000` | – |
| Route | `Route_W_Dawon_DLV_PRT_LST_510000` | `backend/src/routes/web/admin/dawon/dlv/Route_W_Dawon_DLV_PRT_LST_510000.js` |
| Service | `Service_W_Dawon_DLV_PRT_LST_510000` | `backend/src/services/web/admin/dawon/dlv/Service_W_Dawon_DLV_PRT_LST_510000.js` |
| Query 파일 | `Query_W_Dawon_DLV_PRT_LST_510000` | `backend/src/queries/web/admin/dawon/dlv/Query_W_Dawon_DLV_PRT_LST_510000.js` |
| Query | `Query_W_Dawon_DLV_PRT_LST_510000_000001` | 전체 거래처 목록 (업체·유형·사용·위치·키워드, 페이징, 활동·수락 소속 사용자 수) |
| Query | `Query_W_Dawon_DLV_PRT_LST_510000_000002` | 전체 거래처 건수 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태·버전 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/dlv/prt/lst/510000?companyId=&partnerTypeCd=&useYn=&noGeoYn=&keyword=&page=&size=` — 전체 거래처 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `companyId`, `partnerTypeCd`, `useYn`, `noGeoYn`, `keyword` | string | N |  |
|  | `page`, `size` | number | N | 20/50/100 |
| Response `data.list[]` | `partnerId`, `companyId`, `companyNm`, `partnerTypeCd`, `partnerNm`, `bizRegNo`, `telMasked`, `addr`, `zoneNm`, `geoYn`, `mbrCnt`, `useYn`, `regDt` |  |  |  |
| `data` | `totalCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` + `_000002`, Service에서 전화 마스킹

### 3.2 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- 표의 "소속 사용자 수"(`mbrCnt`)는 활동·수락한 소속 사용자만 셉니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_PARTNER` | SELECT |  |
| `TB_DLV_COMPANY` | SELECT |  |
| `TB_DLV_ZONE` | SELECT |  |
| `TB_DLV_PARTNER_MBR` | SELECT |  |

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
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_DLV_PRT_LST_010000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 소속 사용자 수를 수락 소속으로 한정 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_PRT_LST_510000` → `W_MeerKat_DLV_PRT_LST_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_PRT_LST_510000` → `W_Dawon_DLV_PRT_LST_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
