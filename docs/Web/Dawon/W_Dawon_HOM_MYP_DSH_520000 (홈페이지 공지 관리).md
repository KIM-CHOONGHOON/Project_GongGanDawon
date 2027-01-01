# W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_HOM_MYP_DSH_020000` · 대응 APP `A_Dawon_HOM_MYP_DSH_020000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 홈페이지(`HOM`) > 회원 홈(`MYP`) > 대시보드(`DSH`) |
| 일련번호 | `520000` (Root 52 / Child 00 — 일반 사용자 Root + 50) |
| 대응 일반 사용자 | `W_Dawon_HOM_MYP_DSH_020000` |
| 상위 화면 | – |
| 진입 | 사이드바 "홈페이지 관리 > 공지" |
| 화면 경로 | `/web/admin/dawon/hom/myp/dsh/520000` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (`USER_ROLE_CD = 'ADMIN'` 그리고 `USER_TYPE_CD = 'STAFF'`) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §6 (결정 D-25), `PROJECT_GUIDE.md` §8.1 |
| 목적 | 홈페이지 공지를 대상(전체 / 회원 / 공간다원 직원)과 게시 기간을 정해 등록·수정·삭제 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 대상, 게시 상태(예정 / 게시 중 / 종료), 제목 키워드 |
| 표 | 고정 · 대상 · 제목 · 게시 기간 · 상태 · 수정자 · 수정일시 |
| 등록·수정 슬라이드 패널 480px | 대상, 제목(100자), 내용, 게시 시작·종료, 상단 고정 |

**동작 규칙**
- 대상 `ALL`은 공간다원 홈(공개), `MEMBER`는 회원 홈, `STAFF`는 회원 홈·직원 전용 홈(직원만)에 보입니다.
- 콘텐츠 편집이므로 사유를 받지 않습니다. 회원 개인 알림(`TB_NOTICE_MSG`)은 보내지 않습니다.
- 내용은 일반 텍스트로 저장하고, 화면은 HTML로 해석하지 않고 줄바꿈만 반영합니다.
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않습니다. 수정자는 이름만 표시합니다.
- 사이드바 "홈페이지 관리"(플랫폼 / 영상 / 공지 / 문자 발송) 메뉴는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_HOM_MYP_DSH_520000` | `Web/Dawon/src/pages/admin/hom/W_Dawon_HOM_MYP_DSH_520000.jsx` |
| BE | `W_Dawon_HOM_MYP_DSH_520000` | – |
| Route | `Route_W_Dawon_HOM_MYP_DSH_520000` | `backend/src/routes/web/admin/dawon/hom/Route_W_Dawon_HOM_MYP_DSH_520000.js` |
| Service | `Service_W_Dawon_HOM_MYP_DSH_520000` | `backend/src/services/web/admin/dawon/hom/Service_W_Dawon_HOM_MYP_DSH_520000.js` |
| Query 파일 | `Query_W_Dawon_HOM_MYP_DSH_520000` | `backend/src/queries/web/admin/dawon/hom/Query_W_Dawon_HOM_MYP_DSH_520000.js` |
| Query | `Query_W_Dawon_HOM_MYP_DSH_520000_000001` | 공지 목록 (대상·게시 상태·제목, 페이징) |
| Query | `Query_W_Dawon_HOM_MYP_DSH_520000_000002` | 공지 건수 |
| Query | `Query_W_Dawon_HOM_MYP_DSH_520000_000003` | 공지 등록 |
| Query | `Query_W_Dawon_HOM_MYP_DSH_520000_000004` | 공지 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_HOM_MYP_DSH_520000_000005` | 공지 수정 |
| Query | `Query_W_Dawon_HOM_MYP_DSH_520000_000006` | 공지 삭제 (논리 삭제) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin` + `requirePgmAuth`, Service에서 `USER_TYPE_CD = 'STAFF'` 재확인(`4030`). 응답 `{ success, code, message, data }`, 입력 오류 `4000`, 중복·상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/hom/myp/dsh/520000?noticeTargetCd=&postStsCd=&keyword=&page=&size=` — 공지 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `homNoticeId`, `pinYn`, `noticeTargetCd`, `noticeTitle`, `postStartDt`, `postEndDt`, `postStsCd`, `modUserNm`, `modDt` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`

### 3.2 `POST /api/web/admin/dawon/hom/myp/dsh/520000` — 공지 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `noticeTargetCd`·`noticeTitle`·`noticeCn`·`postStartDt` | string | Y |  |
|  | `postEndDt`·`pinYn` |  | N | 종료 > 시작 |
| Response `data` | `homNoticeId` | string |  |  |

**처리 순서 (Service)**
1. `HOM_NOTICE_ID` 채번 → `_000003`

### 3.3 `PUT /api/web/admin/dawon/hom/myp/dsh/520000` — 공지 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `homNoticeId` + 등록 항목 |  | Y |  |

**처리 순서 (Service)**
1. `_000004` → `_000005`

### 3.4 `PUT /api/web/admin/dawon/hom/myp/dsh/520000/delete` — 공지 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `homNoticeId` | string | Y |  |

**처리 순서 (Service)**
1. `_000004` → `_000006`

### 3.5 개발 반영 (D-65)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/12_GONGGAN_HOMEPAGE.md` §10.

- 목록에 `noticeCn`·`noticeTargetNm`·`postStsNm`(예정·게시 중·종료)을 더했고, `targets[]`·`postStss[]`를 함께 내려 줍니다. 내용은 5,000자까지.
- 수정·삭제는 `modDt` 필수(`COM_E_0005`), 종료가 시작보다 앞이면 `HOM_E_0014`.
- 대상 `ALL`은 회원 홈에도 보입니다. 공간다원 홈·회원 홈·직원 전용 홈 모두 제목을 누르면 내용이 펼쳐집니다(공통 `HomeNotices`).
- 60초 자동 갱신은 두지 않았습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_HOM_NOTICE` | SELECT, INSERT, UPDATE |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓 이벤트를 보내거나 받지 않습니다(관리자 화면, 폴링). 공개 화면은 5분 캐시로 반영됩니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_Dawon_HOM_MYP_DSH_020000` 기준, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_HOM_MYP_DSH_520000` → `W_Dawon_HOM_MYP_DSH_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-65: Frontend·Backend 개발 완료 (API 4개, Query `_000001`~`_000006`) | Claude Code |
