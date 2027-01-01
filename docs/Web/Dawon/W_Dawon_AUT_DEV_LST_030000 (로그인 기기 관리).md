# W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_AUT_DEV_LST_030000` · 대응 관리자 `W_Dawon_AUT_DEV_LST_530000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 인증(`AUT`) > 로그인 기기(`DEV`) > 목록(`LST`) |
| 일련번호 | `030000` (Root 03 — 대분류 `AUT` 단위 채번) |
| 대응 APP | `A_Dawon_AUT_DEV_LST_030000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_AUT_DEV_LST_530000` 회원 기기 조회·강제 로그아웃 |
| 상위 화면 | – |
| 주 사용자 | 회원 본인 |
| 진입 | 내 정보(`W_Dawon_MBR_PRF_UPD_040000`) "로그인 기기 관리", 비밀번호 변경 알림 |
| 이동 화면 | – |
| 화면 경로 | `/web/dawon/aut/dev/lst/030000` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §6·§7 |
| 목적 | 내 계정에 로그인된 기기(최대 4대)와 최근 비밀번호 변경 이력을 확인하고, 다른 기기를 로그아웃 |

**화면 구성 (WEB 일반 사용자 레이아웃, 설정 화면 본문 카드 2개)**

| 영역 | 구성 |
|---|---|
| 로그인 기기 카드 | 유형별 사용 대수, 표: 기기 · 유형 · 최근 사용 · 접속 IP · 상태 · 동작(로그아웃), "다른 기기 모두 로그아웃". 로그아웃은 확인 창을 거침 |
| 비밀번호 변경 이력 카드 | 표 10행 |

**동작 규칙**
- 로그아웃한 기기는 화면이 바로 로그인 전 상태로 바뀝니다(`auth:logout`, 2027-01-01 D-62)
- 90일 동안 쓰지 않아 기한이 지난 로그인은 배치가 돌기 전에도 "만료"로 보여 줍니다
- 회원이 바꾼 것이 아닌 재해시(`REHASH`)는 이력에서 뺍니다. 본인 계정 보호 기능이라 화면 권한(`requirePgmAuth`)으로 막지 않습니다
- 현재 세션은 이 화면에서 로그아웃할 수 없습니다(일반 로그아웃 사용)
- IP는 `decrypt` → `mask('IP')`(예: `211.234.*.*`)로만 보여 줍니다
- 최근 30일 안에 끝난 세션은 회색(`#3D2B1F` 40%)으로 함께 표시합니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_AUT_DEV_LST_030000` | `Web/Dawon/src/pages/user/aut/W_Dawon_AUT_DEV_LST_030000.jsx` |
| BE | `W_Dawon_AUT_DEV_LST_030000` | – |
| Route | `Route_W_Dawon_AUT_DEV_LST_030000` | `backend/src/routes/web/user/dawon/aut/Route_W_Dawon_AUT_DEV_LST_030000.js` |
| Service | `Service_W_Dawon_AUT_DEV_LST_030000` | `backend/src/services/web/user/dawon/aut/Service_W_Dawon_AUT_DEV_LST_030000.js` |
| Query 파일 | `Query_W_Dawon_AUT_DEV_LST_030000` | `backend/src/queries/web/user/dawon/aut/Query_W_Dawon_AUT_DEV_LST_030000.js` |
| Query | `Query_W_Dawon_AUT_DEV_LST_030000_000001` | 내 세션 목록 (활성 + 최근 30일 종료) |
| Query | `Query_W_Dawon_AUT_DEV_LST_030000_000002` | 비밀번호 변경 이력 최근 10건 (PWD_HASH 제외) |
| Query | `Query_W_Dawon_AUT_DEV_LST_030000_000003` | 대상 세션 잠금 조회 (본인, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_DEV_LST_030000_000004` | 세션 종료 (LOGOUT, 종료 사유) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `GET /api/web/dawon/aut/dev/lst/030000` — 로그인 기기·비밀번호 이력

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `sessions[]{ sessionId, deviceTypeCd, deviceTypeNm, deviceNm, osNm, loginDt, lastUseDt, endDt, endReason, ipMasked, sessionStsCd, sessionStsNm, currentYn }` |  |  |  |
|  | `limits[]{ deviceTypeCd, deviceTypeNm, useCnt, limitCnt }` |  |  | 사용 수/한도 |
|  | `pwdHists[]{ chgDt, pwdChgTypeCd, pwdChgTypeNm, deviceNm, osNm, ipMasked }` |  |  | `PWD_HASH` 제외 |

**처리 순서 (Service)**
1. `_000001` 내 세션 목록 → `_000002` 비밀번호 이력 10건 → IP 복호화·마스킹

### 3.2 `PUT /api/web/dawon/aut/dev/lst/030000/logout` — 다른 기기 로그아웃

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `sessionIds[]` | string[] | Y | 1~20개. 현재 세션 포함 시 `4000`(`AUT_E_0026`) |
| Response `data` | `revokedCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000003` 본인의 로그인 중인 세션만 잠금 조회. 하나도 없으면 `4040`(`AUT_E_0025`) — 남의 세션인지 이미 끝났는지 구분해 알리지 않음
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
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_Dawon_AUT_DEV_LST_030000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_AUT_DEV_LST_030000` → `W_Dawon_AUT_DEV_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-62: Frontend·Backend 개발 완료 (API 2개, Query 4개). 상태·종료 사유 표시, 모두 로그아웃, 즉시 로그아웃. 공통 `common/crypto.js`에 IP 마스킹 추가 | Claude Code |
