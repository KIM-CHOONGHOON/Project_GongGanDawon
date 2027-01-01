# A_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 인증(`AUT`) > 로그인 기기(`DEV`) > 목록(`LST`) |
| 일련번호 | `030000` (Root 03 — 대분류 `AUT` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_AUT_DEV_LST_030000` · WEB 관리자 `W_Dawon_AUT_DEV_LST_530000` |
| 상위 화면 | – |
| 주 사용자 | 회원 본인 |
| 진입 | 설정 "로그인 기기" |
| 이동 화면 | – |
| 화면 경로 | `/android/dawon/aut/dev/lst/030000` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §6·§7 |
| 목적 | 내 계정에 로그인된 기기(최대 4대)와 최근 비밀번호 변경 이력을 확인하고, 다른 기기를 로그아웃 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 상단 한도 요약: 휴대전화 n/2 · 태블릿 n/1 · PC n/1
- 기기 카드: 기기 이름, 유형 아이콘, 운영체제·앱 버전, 최근 사용, 접속 IP(마스킹). 현재 기기는 "이 기기" 배지
- 다른 기기 카드 "로그아웃" 위험 텍스트 버튼(`#FF5A5F`) → 확인 다이얼로그
- 하단 "비밀번호 변경 이력" 최근 10건(일시, 유형, 기기, IP 마스킹) + "비밀번호 변경" 보조 버튼 → `A_Dawon_AUT_LGN_UPD_020100`

**동작 규칙**
- 현재 세션은 이 화면에서 로그아웃할 수 없습니다(일반 로그아웃 사용)
- IP는 `decrypt` → `mask('IP')`(예: `211.234.*.*`)로만 보여 줍니다
- 최근 30일 안에 끝난 세션은 회색(`#3D2B1F` 40%)으로 함께 표시합니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_AUT_DEV_LST_030000` | `App/Dawon/android/frontend/src/pages/aut/A_Dawon_AUT_DEV_LST_030000.tsx` |
| BE | `A_Dawon_AUT_DEV_LST_030000` | – |
| Route | `Route_A_Dawon_AUT_DEV_LST_030000` | `App/Dawon/android/router/aut/Route_A_Dawon_AUT_DEV_LST_030000.js` |
| REST API | `RestApi_A_Dawon_AUT_DEV_LST_030000` | `App/Dawon/android/restAPI/aut/RestApi_A_Dawon_AUT_DEV_LST_030000.js` |
| Service | `Service_A_Dawon_AUT_DEV_LST_030000` | `App/Dawon/android/service/aut/Service_A_Dawon_AUT_DEV_LST_030000.js` |
| Query 파일 | `Query_A_Dawon_AUT_DEV_LST_030000` | `App/Dawon/android/Query/aut/Query_A_Dawon_AUT_DEV_LST_030000.js` |
| Query | `Query_A_Dawon_AUT_DEV_LST_030000_000001` | 내 세션 목록 (활성 + 최근 30일 종료) |
| Query | `Query_A_Dawon_AUT_DEV_LST_030000_000002` | 비밀번호 변경 이력 최근 10건 (PWD_HASH 제외) |
| Query | `Query_A_Dawon_AUT_DEV_LST_030000_000003` | 대상 세션 잠금 조회 (본인, FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_DEV_LST_030000_000004` | 세션 종료 (LOGOUT, 종료 사유) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `GET /api/android/dawon/aut/dev/lst/030000` — 로그인 기기·비밀번호 이력

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `sessions[]{ sessionId, deviceTypeCd, deviceNm, osNm, appVer, loginDt, lastUseDt, ipMasked, sessionStsCd, currentYn }` |  |  |  |
|  | `limits{ PHONE, TABLET, PC }` |  |  | 사용 수/한도 |
|  | `pwdHists[]{ chgDt, pwdChgTypeCd, deviceNm, osNm, ipMasked }` |  |  | `PWD_HASH` 제외 |

**처리 순서 (Service)**
1. `_000001` 내 세션 목록 → `_000002` 비밀번호 이력 10건 → IP 복호화·마스킹

### 3.2 `PUT /api/android/dawon/aut/dev/lst/030000/logout` — 다른 기기 로그아웃

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `sessionIds[]` | string[] | Y | 현재 세션 포함 시 `4000` |
| Response `data` | `revokedCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000003` 본인 세션 잠금 조회(남의 세션이면 `4030`)
2. `_000004` `LOGOUT`("본인이 다른 기기에서 로그아웃")
3. 커밋 후 각 세션에 `auth:logout`

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER_SESSION` | SELECT, UPDATE | `USER_ID` = 토큰 회원 |
| `TB_USER_PWD_HIST` | SELECT |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `auth:logout` | `session:{SESSION_ID}` | `{ reasonCd: 'USER_LOGOUT' }` | 종료 커밋 후 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/10·11` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_AUT_DEV_LST_030000` → `A_Dawon_AUT_DEV_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `App/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/App/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | WEB에 반영한 규칙(D-62)을 APP 개발 때 같이 적용 (`W_Dawon_AUT_DEV_LST_030000` §1·§3 참조). 이번에는 코드·Query 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_AUT_DEV_LST_030000` | Claude Code |
| 2027-01-01 | 개발 | BE(API 2개)와 화면 개발 완료. 다른 기기가 2대 이상이면 "다른 기기 모두 로그아웃" 표시, 끝난 로그인은 최근 10건 (D-72) | Claude Code |
