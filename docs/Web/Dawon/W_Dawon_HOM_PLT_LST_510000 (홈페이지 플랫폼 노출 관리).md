# W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_HOM_PLT_LST_010000` · 대응 APP `A_Dawon_HOM_PLT_LST_010000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 홈페이지(`HOM`) > 플랫폼 소개(`PLT`) > 목록(`LST`) |
| 일련번호 | `510000` (Root 51 / Child 00 — 일반 사용자 Root + 50) |
| 대응 일반 사용자 | `W_Dawon_HOM_PLT_LST_010000` |
| 상위 화면 | – |
| 진입 | 사이드바 "홈페이지 관리 > 플랫폼" |
| 화면 경로 | `/web/admin/dawon/hom/plt/lst/510000` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (`USER_ROLE_CD = 'ADMIN'` 그리고 `USER_TYPE_CD = 'STAFF'`) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §6 (결정 D-25), `PROJECT_GUIDE.md` §8.1 |
| 목적 | 홈페이지에 노출할 공간다원 플랫폼을 등록·수정·숨김·삭제하고 노출 순서를 정함 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 노출 여부, 플랫폼명 키워드 |
| 표 | 순서 · 아이콘 · 플랫폼명 · 한 줄 소개 · Google Play 주소 유무 · 영상 수 · 최근 30일 문자 수 · 노출 |
| 등록·수정 슬라이드 패널 480px | 이름, 아이콘(Tabler 아이콘 선택), 한 줄 소개(50자), 설명(1000자), Google Play 주소, 웹 주소, 노출 |
| 순서 변경 | 행 끌어 놓기 → "순서 저장" |

**동작 규칙**
- 콘텐츠 편집이므로 사유를 받지 않습니다(`PROJECT_GUIDE.md` §8.1 예외 — 회원에게 영향을 주는 상태·권한 변경이 아님). 수정자는 `MOD_USER_ID`로 남습니다.
- 주소는 `https://`만 허용하고, Google Play 주소는 `play.google.com` 도메인만 허용합니다.
- 삭제는 논리 삭제이며 소속 영상도 함께 숨깁니다. 같은 이름으로 다시 등록하면 삭제 행을 복원합니다(`UK_HOM_PLATFORM_01`).
- 공개 화면은 5분 캐시라 변경은 최대 5분 뒤 홈페이지에 반영됩니다.
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않습니다. 수정자는 이름만 표시합니다.
- 사이드바 "홈페이지 관리"(플랫폼 / 영상 / 공지 / 문자 발송) 메뉴는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_HOM_PLT_LST_510000` | `Web/Dawon/src/pages/admin/hom/W_Dawon_HOM_PLT_LST_510000.jsx` |
| BE | `W_Dawon_HOM_PLT_LST_510000` | – |
| Route | `Route_W_Dawon_HOM_PLT_LST_510000` | `backend/src/routes/web/admin/dawon/hom/Route_W_Dawon_HOM_PLT_LST_510000.js` |
| Service | `Service_W_Dawon_HOM_PLT_LST_510000` | `backend/src/services/web/admin/dawon/hom/Service_W_Dawon_HOM_PLT_LST_510000.js` |
| Query 파일 | `Query_W_Dawon_HOM_PLT_LST_510000` | `backend/src/queries/web/admin/dawon/hom/Query_W_Dawon_HOM_PLT_LST_510000.js` |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000001` | 플랫폼 목록 (노출·키워드, 영상 수·최근 30일 문자 수, 페이징) |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000002` | 플랫폼 건수 |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000003` | 플랫폼명 중복 확인 (삭제 행 포함) |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000004` | 플랫폼 등록 (삭제 행은 복원) |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000005` | 플랫폼 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000006` | 플랫폼 수정 (소개·주소·아이콘·노출) |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000007` | 노출 순서 일괄 변경 |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000008` | 플랫폼 삭제 (논리 삭제) |
| Query | `Query_W_Dawon_HOM_PLT_LST_510000_000009` | 소속 영상 일괄 숨김 (플랫폼 삭제 시) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin` + `requirePgmAuth`, Service에서 `USER_TYPE_CD = 'STAFF'` 재확인(`4030`). 응답 `{ success, code, message, data }`, 입력 오류 `4000`, 중복·상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/hom/plt/lst/510000?dispYn=&keyword=&page=&size=` — 플랫폼 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `platformId`, `sortOrd`, `iconNm`, `platformNm`, `summaryCn`, `playStoreUrl`, `webUrl`, `videoCnt`, `smsCnt30d`, `dispYn` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`

### 3.2 `POST /api/web/admin/dawon/hom/plt/lst/510000` — 플랫폼 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformNm`·`iconNm`·`summaryCn`·`descCn` | string | Y |  |
|  | `playStoreUrl`·`webUrl`·`dispYn` | string | N |  |
| Response `data` | `platformId` | string |  |  |

**처리 순서 (Service)**
1. `_000003` 중복 확인(사용 중이면 `4090`, 삭제 행이면 복원)
2. `PLATFORM_ID` 채번(`common/idGenerator.js`) → 로고 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}` 생성(없으면, D-28) → `_000004` (순서는 마지막, `LOGO_SAVE_PATH`에 폴더 위치 입력)

### 3.3 `PUT /api/web/admin/dawon/hom/plt/lst/510000` — 플랫폼 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformId` + 등록 항목 |  | Y |  |

**처리 순서 (Service)**
1. `_000005` → 이름이 바뀌면 `_000003` → `_000006`

### 3.4 `PUT /api/web/admin/dawon/hom/plt/lst/510000/sort` — 노출 순서 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformIds[]` | array | Y | 표시 순서대로 전체 |

**처리 순서 (Service)**
1. `_000005`(전체 잠금) → `_000007`

### 3.5 `PUT /api/web/admin/dawon/hom/plt/lst/510000/delete` — 플랫폼 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformId` | string | Y |  |

**처리 순서 (Service)**
1. `_000005` → `_000008` → `_000009`

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_HOM_PLATFORM` | SELECT, INSERT, UPDATE | 등록 시 `LOGO_SAVE_PATH` 입력·로고 폴더 생성(D-28). 로고 원본 파일명·확장자·저장 파일명은 로고 업로드 API 채번 전까지 이 화면에서 입력하지 않음(파일을 폴더에 두고 SQL로 입력). QR 저장 파일 컬럼 4개(D-27)는 QR 업로드 API 채번 전까지 이 화면에서 입력하지 않음 — 파일을 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`에 두고 SQL로 입력 |
| `TB_HOM_VIDEO` | SELECT, UPDATE | 영상 수·일괄 숨김 |
| `TB_HOM_SMS_LOG` | SELECT | 최근 30일 건수 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓 이벤트를 보내거나 받지 않습니다(관리자 화면, 폴링). 공개 화면은 5분 캐시로 반영됩니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_Dawon_HOM_PLT_LST_010000` 기준, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_HOM_PLT_LST_510000` → `W_Dawon_HOM_PLT_LST_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 QR 저장 파일(D-27): `TB_HOM_PLATFORM` QR 컬럼 4개(`QR_SAVE_PATH`·`QR_ORG_FILE_NM`·`QR_FILE_EXT`·`QR_SAVE_FILE_NM`) 반영, QR 표시 규칙 변경 (API·Query 순번 변경 없음) | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 로고 저장 파일(D-28): `TB_HOM_PLATFORM` 로고 컬럼 4개(`LOGO_SAVE_PATH`·`LOGO_ORG_FILE_NM`·`LOGO_FILE_EXT`·`LOGO_SAVE_FILE_NM`) 반영, 로고 표시 규칙 추가 (API·Query 순번 변경 없음) | Claude Code |
