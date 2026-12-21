# W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_AUT_SGN_REG_010000` · 대응 APP `A_Dawon_AUT_SGN_REG_010000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 인증(`AUT`) > 회원 가입(`SGN`) > 등록(`REG`) |
| 일련번호 | `510000` (Root 51 — 대분류 `AUT` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_AUT_SGN_REG_010000` 회원 가입 |
| 상위 화면 | – |
| 진입 | 사이드바 "회원 관리 > 가입·인증" |
| 화면 경로 | `/web/admin/dawon/aut/sgn/reg/510000` |
| 접근 권한 | `requireAuth` + `requireAdmin` (`USER_ROLE_CD = 'ADMIN'`, 서비스 운영자) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §3·§4, `PROJECT_GUIDE.md` §8.1·§8.3 |
| 목적 | 가입 수, 휴대전화 인증 발송·성공·실패, IP별 과다 발송, 약관 동의율, 번호 재사용 해제 이력을 조회(조회 전용) |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 기간(기본 최근 30일) |
| KPI 카드 | 가입 수(`#10B981`) · 인증 발송(`#3D2B1F`) · 인증 성공률(`#D99B52`) · 실패·만료(`#FF5A5F`) |
| 차트 | 일자별 가입·발송 추이 (상태 색상만) |
| 표 1 | 용도별 발송·성공·실패·만료 |
| 표 2 | IP별 발송 상위 20 (IP 마스킹) |
| 표 3 | 번호 재사용 해제 이력 (이름, 마스킹 이메일, 해제 일시, 페이징) |

**동작 규칙**
- 인증번호·토큰 해시와 번호 해시는 응답에 넣지 않습니다. IP는 `mask('IP')`
- 문자 발송 업체(알리고)의 잔여 건수는 보여 주지 않습니다(외부 계정 정보). 우리 DB 기준 통계만
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 사이드바 "회원 관리" 하위 메뉴(가입·인증 / 로그인 / 비밀번호 이력 / 로그인 기기 / 초대 / 친구·신고)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_AUT_SGN_REG_510000` | `Web/Dawon/src/pages/admin/aut/W_Dawon_AUT_SGN_REG_510000.jsx` |
| BE | `W_Dawon_AUT_SGN_REG_510000` | – |
| Route | `Route_W_Dawon_AUT_SGN_REG_510000` | `backend/src/routes/web/admin/dawon/aut/Route_W_Dawon_AUT_SGN_REG_510000.js` |
| Service | `Service_W_Dawon_AUT_SGN_REG_510000` | `backend/src/services/web/admin/dawon/aut/Service_W_Dawon_AUT_SGN_REG_510000.js` |
| Query 파일 | `Query_W_Dawon_AUT_SGN_REG_510000` | `backend/src/queries/web/admin/dawon/aut/Query_W_Dawon_AUT_SGN_REG_510000.js` |
| Query | `Query_W_Dawon_AUT_SGN_REG_510000_000001` | 일자별 가입 수 (기간) |
| Query | `Query_W_Dawon_AUT_SGN_REG_510000_000002` | 용도별 인증번호 발송·성공·실패·만료 (기간) |
| Query | `Query_W_Dawon_AUT_SGN_REG_510000_000003` | IP별 발송 상위 20 (기간) |
| Query | `Query_W_Dawon_AUT_SGN_REG_510000_000004` | 약관 유형별 동의율 (기간 가입자) |
| Query | `Query_W_Dawon_AUT_SGN_REG_510000_000005` | 번호 해제 이력 (기간, 페이징) |
| Query | `Query_W_Dawon_AUT_SGN_REG_510000_000006` | 번호 해제 건수 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/aut/sgn/reg/510000?fromDt=&toDt=` — 가입·인증 통계

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `daily[]{ dt, joinCnt, smsCnt, verifyCnt }`, `byPurpose[]{ smsPurposeCd, sendCnt, verifyCnt, failCnt, expireCnt }` |  |  |  |
|  | `topIps[]{ ipMasked, sendCnt }`, `agreeRates[]{ agreeTypeCd, agreeRate }` |  |  |  |

**처리 순서 (Service)**
1. `_000001`~`_000004` 실행, IP는 `decrypt` → `mask('IP')`

### 3.2 `GET /api/web/admin/dawon/aut/sgn/reg/510000/releases?fromDt=&toDt=&page=&size=` — 번호 해제 이력

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `userNm`, `emailMasked`, `mobileReleaseDt`, `userStsCd` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000005` 목록·`_000006` 건수

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT | 마스킹 |
| `TB_AUTH_SMS` | SELECT | 집계만 |
| `TB_USER_AGREE` | SELECT | 집계만 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 이 화면은 소켓 이벤트를 송수신하지 않습니다(관리자 화면은 60초 폴링).

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_Dawon_AUT_SGN_REG_010000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_AUT_SGN_REG_510000` → `W_Dawon_AUT_SGN_REG_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
