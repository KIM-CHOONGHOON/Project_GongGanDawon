# W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_AUT_LGN_UPD_020100` · 대응 APP `A_Dawon_AUT_LGN_UPD_020100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 인증(`AUT`) > 로그인(`LGN`) > 수정(`UPD`) |
| 일련번호 | `520100` (Root 52 / Child 01 — 대분류 `AUT` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_AUT_LGN_UPD_020100` 이메일 찾기·비밀번호 변경 |
| 상위 화면 | `W_Dawon_AUT_LGN_DTL_520000` 로그인 이력 조회·잠금 해제 |
| 진입 | 사이드바 "회원 관리 > 비밀번호 이력" |
| 화면 경로 | `/web/admin/dawon/aut/lgn/upd/520100` |
| 접근 권한 | `requireAuth` + `requireAdmin` (`USER_ROLE_CD = 'ADMIN'`, 서비스 운영자) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §6, `PROJECT_GUIDE.md` §8.1·§8.3 |
| 목적 | 회원별·기간별 비밀번호 변경 이력(일시·유형·기기)과 유형별 추이를 조회(조회 전용) |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 회원(로그인 이력 화면에서 넘겨받음), 유형, 기간 |
| 표 | 변경 일시 · 회원 이름 · 유형 · 기기 · 운영체제 · IP(마스킹) |
| 차트 | 유형별 일자 추이 (최근 30일) |

**동작 규칙**
- `PWD_HASH`는 조회하지 않습니다
- 회원 선택은 `W_Dawon_AUT_LGN_DTL_520000`에서 넘겨받은 `userId`를 씁니다(회원번호는 화면에 표시하지 않음)
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 사이드바 "회원 관리" 하위 메뉴(가입·인증 / 로그인 / 비밀번호 이력 / 로그인 기기 / 초대 / 친구·신고)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_AUT_LGN_UPD_520100` | `Web/Dawon/src/pages/admin/aut/W_Dawon_AUT_LGN_UPD_520100.jsx` |
| BE | `W_Dawon_AUT_LGN_UPD_520100` | – |
| Route | `Route_W_Dawon_AUT_LGN_UPD_520100` | `backend/src/routes/web/admin/dawon/aut/Route_W_Dawon_AUT_LGN_UPD_520100.js` |
| Service | `Service_W_Dawon_AUT_LGN_UPD_520100` | `backend/src/services/web/admin/dawon/aut/Service_W_Dawon_AUT_LGN_UPD_520100.js` |
| Query 파일 | `Query_W_Dawon_AUT_LGN_UPD_520100` | `backend/src/queries/web/admin/dawon/aut/Query_W_Dawon_AUT_LGN_UPD_520100.js` |
| Query | `Query_W_Dawon_AUT_LGN_UPD_520100_000001` | 비밀번호 변경 이력 (회원·유형·기간, 페이징, PWD_HASH 제외) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_520100_000002` | 비밀번호 변경 이력 건수 |
| Query | `Query_W_Dawon_AUT_LGN_UPD_520100_000003` | 유형별 일자 추이 (기간) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/aut/lgn/upd/520100?userId=&pwdChgTypeCd=&fromDt=&toDt=&page=&size=` — 비밀번호 변경 이력

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `chgDt`, `userNm`, `pwdChgTypeCd`, `deviceTypeCd`, `deviceNm`, `osNm`, `ipMasked` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001` 목록·`_000002` 건수, IP `decrypt` → `mask('IP')`

### 3.2 `GET /api/web/admin/dawon/aut/lgn/upd/520100/trend?fromDt=&toDt=` — 유형별 추이

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `dt`, `pwdChgTypeCd`, `cnt` |  |  |  |

**처리 순서 (Service)**
1. `_000003`

### 3.3 개발 반영 (D-66)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/13_SYS_AUTH_SITE.md` §8.

- 회원을 고르지 않고 열면 모든 회원의 이력을 보입니다. 추이는 조회 조건(회원·유형·기간)을 그대로 따릅니다.
- 추이 응답은 `types[]`(유형 이름)와 `days[]{ dt, JOIN, CHANGE, RESET, REHASH }`(빈 날은 0)입니다. 기간은 90일까지.
- 60초 자동 갱신은 두지 않았습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER_PWD_HIST` | SELECT | `PWD_HASH` 제외 |
| `TB_USER` | SELECT | 이름 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 이 화면은 소켓 이벤트를 송수신하지 않습니다(관리자 화면은 60초 폴링).

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_Dawon_AUT_LGN_UPD_020100` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_AUT_LGN_UPD_520100` → `W_Dawon_AUT_LGN_UPD_520100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-66: Frontend·Backend 개발 완료 (API 2개, Query `_000001`~`_000003`) | Claude Code |
