# W_Dawon_DLV_DRV_LST_020000 (기사 목록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_DRV_LST_020000` · 대응 관리자 `W_Dawon_DLV_DRV_LST_520000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 기사(`DRV`) > 목록(`LST`) |
| 일련번호 | `020000` (Root 02 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_DRV_LST_020000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_DRV_LST_520000` 전체 기사 조회 |
| 상위 화면 | – |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | 업체 메뉴 "기사" |
| 이동 화면 | `W_Dawon_DLV_DRV_REG_020100` 기사 등록·수정, `W_Dawon_DLV_WRK_LST_060000` 기사 배차 목록(조회) |
| 화면 경로 | `/web/dawon/dlv/drv/lst/020000` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §4·§6 |
| 목적 | 업체 기사의 활동 여부, 차량, 오늘 배정·수거·완료 건수를 한눈에 확인 |

**화면 구성 (WEB 일반 사용자 레이아웃, 목록 표)**

| 영역 | 구성 |
|---|---|
| 상단 바 | 일자, 활동 여부, 검색, "기사 등록" 기본 버튼 |
| 표 | 열: 이름 · 휴대전화(마스킹) · 차량번호 · 활동 · 배정 · 수거 · 완료 · 진행률 막대 · 합류일 |

**동작 규칙**
- 진행 건수는 선택 일자의 `TB_DLV_REQ` 기준(취소 제외)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_DRV_LST_020000` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_DRV_LST_020000.jsx` |
| BE | `W_Dawon_DLV_DRV_LST_020000` | – |
| Route | `Route_W_Dawon_DLV_DRV_LST_020000` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_DRV_LST_020000.js` |
| Service | `Service_W_Dawon_DLV_DRV_LST_020000` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_DRV_LST_020000.js` |
| Query 파일 | `Query_W_Dawon_DLV_DRV_LST_020000` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_DRV_LST_020000.js` |
| Query | `Query_W_Dawon_DLV_DRV_LST_020000_000001` | 직원 목록 (기사·사장·관리자, 활동 여부·키워드, 배송 담당·담당 권역·차량번호, 소속 수락 상태·MOBILE_ENC) |
| Query | `Query_W_Dawon_DLV_DRV_LST_020000_000002` | 기사별 배정·수거·완료 건수 (일자) |
| Query | `Query_W_Dawon_DLV_DRV_LST_020000_000003` | 내 업체 목록 (사장·관리자, 업체 선택용) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/web/dawon/dlv/drv/lst/020000?dlvDt=&activeYn=&keyword=` — 기사 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvDt` | string | N | 기본 오늘 |
|  | `activeYn` | string | N | 기본 `Y` |
|  | `keyword` | string | N | 이름 |
| Response `data.list[]` | `userId`, `userNm`, `phoneMasked`, `vehicleNo`, `activeYn`, `joinDt` |  |  |  |
|  | `assignedCnt`, `pickedUpCnt`, `deliveredCnt` | number |  | 선택 일자 기준 |

**처리 순서 (Service)**
1. `_000001` 기사 목록 → 기사ID 목록으로 `_000002` 일자별 건수 → 병합

### 3.2 후속 수정 반영 (F-09·F-10, 2026-12-20)

- 휴대전화는 Query가 `MOBILE_ENC`만 읽고 Service가 `common/crypto.js`로 복호화 → `mask('MOBILE')`해 `mobileNoMasked`로 응답합니다. 원문 번호는 응답하지 않습니다 (F-09).
- 키워드 검색은 **이름 부분 일치만** 지원합니다(휴대전화 부분 검색 불가, `10_AUTH_MEMBER.md` §6).
- 응답에 `joinStsCd` 추가. 수락 대기 기사는 목록 아래 "수락 대기" 묶음에 회색(`#3D2B1F` 40%)으로 보이고 배정·현황 건수는 0입니다 (F-10).

### 3.3 개발 확정 사항 (D-37, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

- `GET /companies` 신규: 내가 활동 중인 사장·관리자인 업체 `list[]`(`companyId`·`companyNm`·`companyRoleCd`·`companyStsCd`). 업체가 2곳 이상이면 화면 위에서 고르고, 고른 업체는 주소 `?companyId=`로 유지
- 목록은 **운영(`ACTIVE`) 업체만**. 승인 대기·정지 업체는 화면에 안내만 표시(서버도 `4030`)
- `activeYn`: `Y`(기본) = 활동 + 수락 대기, `N` = 해제 + 거절, 빈 값 = 전체. 취소한 초대는 어디에도 나오지 않음
- 건수는 취소 제외: `assignedCnt` = 그날 맡은 전체, `pickedUpCnt` = 수거를 마친 건(배송 완료 포함), `deliveredCnt` = 배송 완료. 진행률 막대는 수거(골드) 위에 완료(그린)
- 응답 `mobileNoMasked`·`joinStsCd`(`phoneMasked`는 쓰지 않음). 회원번호는 화면·주소에 드러내지 않음
- 기사 이름을 누르면 `W_Dawon_DLV_DRV_REG_020100`가 이 화면 위에 슬라이드 패널로 열림(라우터 중첩, 코드는 import하지 않음). "배차 보기"는 `W_Dawon_DLV_WRK_LST_060000` 개발 때 연결
- 진입: `W_Dawon_DLV_CMP_REG_070000`의 "기사 관리" 버튼(운영 업체)

### 3.4 개발 확정 사항 (D-46, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

- 기사와 함께 **사장·관리자도** 목록에 보임. `companyRoleCd`·`driveYn`(배송 담당)·`zoneNms`(담당 권역) 추가. 배송을 맡지 않는 사장·관리자는 "배송 안 함"으로 표시
- 이름을 누르면 차량번호·배송 담당·담당 권역을 바꾸는 패널(`W_Dawon_DLV_DRV_REG_020100`)이 열림

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_COMPANY_MBR` | SELECT | `COMPANY_ROLE_CD='DRIVER'` |
| `TB_USER` | SELECT | 휴대전화 마스킹 |
| `TB_DLV_REQ` | SELECT |  |
| `TB_DLV_COMPANY` | SELECT | 업체 선택 목록 |
| `TB_DLV_ZONE_MBR`·`TB_DLV_ZONE` | SELECT | 담당 권역 (D-46) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 이 화면은 소켓 이벤트를 송수신하지 않습니다(조회 시점 데이터).

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_DRV_LST_020000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-09·F-10 반영: 연락처 복호화·마스킹, 수락 대기 기사 표시 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_DRV_LST_020000` → `W_MeerKat_DLV_DRV_LST_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_DRV_LST_020000` → `W_Dawon_DLV_DRV_LST_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-37 확정·FE·BE 개발 완료: 업체 선택 `GET /companies`, 활동 여부 조건·건수 기준 확정. Query `_000001`·`_000002` 구현·`_000003` 신규 | Claude Code |
| 2026-12-27 | 수정 | D-46 확정·FE·BE 개발 완료: 사장·관리자, 배송 담당, 담당 권역 표시. Query `_000001` 변경 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
