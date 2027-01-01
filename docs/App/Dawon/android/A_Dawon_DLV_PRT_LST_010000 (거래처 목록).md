# A_Dawon_DLV_PRT_LST_010000 (거래처 목록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | APP |
| 분류 | 배송(`DLV`) > 거래처(`PRT`) > 목록(`LST`) |
| 일련번호 | `010000` (Root 01 — 대분류 `DLV` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_DLV_PRT_LST_010000` · WEB 관리자 `W_Dawon_DLV_PRT_LST_510000` |
| 상위 화면 | – |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | 업체 메뉴 "거래처", `A_Dawon_DLV_REQ_LST_030000` 거래처 이름 |
| 이동 화면 | `A_Dawon_DLV_PRT_REG_010100` 거래처 등록·수정 |
| 화면 경로 | `/app/dawon/dlv/prt/lst/010000` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §3, `04_DLV_GROUP_DISPATCH.md` §2 |
| 목적 | 배송업체의 소매점·도매점 거래처를 유형·권역·키워드로 찾고, 위치(좌표)가 확인되지 않은 거래처를 정리 |

**화면 구성 (모바일 390×844)**
- 상단: 업체 선택 드롭다운(여러 업체 소속 시), 검색창(거래처명·별칭)
- 유형 탭: 전체 / 소매점 / 도매점, 그 아래 권역 필터 칩(가로 스크롤) + "위치 미확인" 칩
- 거래처 카드: 거래처명, 유형 배지(소매점·도매점), 권역명, 주소 한 줄, 별칭 수, 소속 사용자 수. 좌표가 없으면 `#D99B52` "위치 미확인" 캡션
- 카드 탭 → `A_Dawon_DLV_PRT_REG_010100`(수정 모드), 우하단 `+` 버튼 → 등록 모드
- 빈 목록: 공간톡 심볼 + "첫 거래처를 등록해 보세요"

**동작 규칙**
- 사용 중지(`USE_YN='N'`) 거래처는 기본 숨김, 필터로 표시
- 목록은 20건씩 무한 스크롤(APP) / 페이지네이션 20·50·100(WEB)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_DLV_PRT_LST_010000` | `App/Dawon/src/pages/dlv/A_Dawon_DLV_PRT_LST_010000.jsx` |
| BE | `A_Dawon_DLV_PRT_LST_010000` | – |
| Route | `Route_A_Dawon_DLV_PRT_LST_010000` | `backend/src/routes/app/dawon/dlv/Route_A_Dawon_DLV_PRT_LST_010000.js` |
| Service | `Service_A_Dawon_DLV_PRT_LST_010000` | `backend/src/services/app/dawon/dlv/Service_A_Dawon_DLV_PRT_LST_010000.js` |
| Query 파일 | `Query_A_Dawon_DLV_PRT_LST_010000` | `backend/src/queries/app/dawon/dlv/Query_A_Dawon_DLV_PRT_LST_010000.js` |
| Query | `Query_A_Dawon_DLV_PRT_LST_010000_000001` | 거래처 목록 (유형·권역·키워드·위치 미확인, 페이징, 별칭 수·활동·수락 소속 사용자 수) |
| Query | `Query_A_Dawon_DLV_PRT_LST_010000_000002` | 거래처 건수 |
| Query | `Query_A_Dawon_DLV_PRT_LST_010000_000003` | 권역 목록 (거래처 수) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/app/dawon/dlv/prt/lst/010000?partnerTypeCd=&zoneId=&keyword=&noGeoYn=&useYn=&page=&size=` — 거래처 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `partnerTypeCd` | string | N | `RETAIL` / `WHOLESALE` |
|  | `zoneId` | string | N | 권역 필터 |
|  | `keyword` | string | N | 거래처명·별칭 부분 일치 |
|  | `noGeoYn` | string | N | `Y`면 좌표 없는 거래처만 |
|  | `page`, `size` | number | N | 기본 1, 20 |
| Response `data.list[]` | `partnerId`, `partnerTypeCd`, `partnerNm`, `addr`, `addrDtl`, `zoneId`, `zoneNm` |  |  |  |
|  | `geoYn`, `aliasCnt`, `mbrCnt`, `useYn`, `roomId` |  |  | `geoYn` = 좌표 보유 여부 |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `requireCompanyRole`이 확인한 `COMPANY_ID`로 `_000001`(목록)·`_000002`(건수) 실행

### 3.2 `GET /api/app/dawon/dlv/prt/lst/010000/zones` — 권역 목록 (필터용)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `zoneId`, `zoneNm`, `partnerCnt`, `sortOrd` |  |  | 사용 중 권역만 |

### 3.3 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- `mbrCnt`는 활동·수락한 소속 사용자만 셉니다. 수락 대기 수는 거래처 등록 화면 상세에서 봅니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_PARTNER` | SELECT | `COMPANY_ID` 조건 필수 |
| `TB_DLV_ZONE` | SELECT |  |
| `TB_DLV_PARTNER_ALIAS` | SELECT | 키워드 검색·별칭 수 |
| `TB_DLV_PARTNER_MBR` | SELECT | 소속 사용자 수 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 이 화면은 소켓 이벤트를 송수신하지 않습니다(조회 시점 데이터).

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 소속 사용자 수를 수락 소속으로 한정 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_DLV_PRT_LST_010000` → `A_MeerKat_DLV_PRT_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_DLV_PRT_LST_010000` → `A_Dawon_DLV_PRT_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
