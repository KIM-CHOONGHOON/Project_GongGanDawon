# A_Dawon_AUT_LGN_DTL_020000 (로그인)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 인증(`AUT`) > 로그인(`LGN`) > 상세(`DTL`) |
| 일련번호 | `020000` (Root 02 — 대분류 `AUT` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_AUT_LGN_DTL_020000` · WEB 관리자 `W_Dawon_AUT_LGN_DTL_520000` |
| 상위 화면 | – |
| 주 사용자 | 미로그인 회원 |
| 진입 | 앱 실행 시 Refresh 실패, 로그아웃 후, 가입 화면 "로그인" |
| 이동 화면 | 성공 → 마지막 하단 탭. 번호 재인증 필요 → `A_Dawon_AUT_LGN_UPD_020100`(휴대전화 변경 모드). "이메일 찾기·비밀번호 재설정" → `A_Dawon_AUT_LGN_UPD_020100` |
| 화면 경로 | `/android/dawon/aut/lgn/dtl/020000` |
| 접근 권한 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준). 로그아웃 API만 `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §4.3·§5·§7 |
| 목적 | 이메일·비밀번호로 로그인하고, 기기 한도(휴대전화 2·태블릿 1·PC 1)를 넘으면 로그아웃할 기기를 골라 로그인을 마치며, Refresh 토큰으로 항상 로그인 상태를 유지 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 이메일, 비밀번호(보기 토글), "로그인" 기본 버튼, "이메일 찾기 / 비밀번호 재설정" 텍스트 버튼, "가입하기" 보조 버튼
- 실패 안내: "이메일 또는 비밀번호가 맞지 않습니다"(어느 쪽이 틀렸는지 알리지 않음). 5회 실패 시 "10분 뒤 다시 시도" + 남은 시간
- 기기 한도 초과: 로그인된 기기 목록 시트(기기 이름·유형·최근 사용) → 하나 고르고 위험 버튼 "로그아웃하고 로그인"(`#FF5A5F`)
- 번호 재인증 필요: "휴대전화 번호를 다시 인증해 주세요" 안내 후 이동

**동작 규칙**
- 5회 연속 실패 시 10분 잠금(`LOCK_UNTIL_DT`), 성공하면 실패 횟수 0
- 같은 기기(`DEVICE_UUID` 같음)로 다시 로그인하면 기존 세션을 종료하고 새 세션을 만들며 한도를 차지하지 않습니다
- Refresh는 쓸 때마다 새 값으로 교체하고 만료를 90일 뒤로 연장합니다. 이미 교체된 값(`PREV_REFRESH_HASH`)이 다시 오면 탈취로 보고 세션을 `REVOKED` 처리합니다
- 이전 형식(bcrypt) 비밀번호는 로그인 성공 시 Argon2id로 재해시하고 이력 `REHASH`를 남깁니다
- 토큰 갱신(`refresh`)은 공통 API 클라이언트(공통 인프라)가 401 응답 시 이 화면 BE의 URL로 호출합니다
- WEB 관리자 영역도 이 화면(WEB 일반 사용자)으로 로그인하고 PC 슬롯을 함께 씁니다
- 기기 유형은 APP이 보낸 `deviceTypeCd`(`PHONE`·`TABLET`, 태블릿 = 화면 최소 변 600dp 이상). Refresh는 Keychain·Keystore에 보관

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_AUT_LGN_DTL_020000` | `App/Dawon/android/frontend/src/pages/aut/A_Dawon_AUT_LGN_DTL_020000.tsx` |
| BE | `A_Dawon_AUT_LGN_DTL_020000` | – |
| Route | `Route_A_Dawon_AUT_LGN_DTL_020000` | `App/Dawon/android/router/aut/Route_A_Dawon_AUT_LGN_DTL_020000.js` |
| REST API | `RestApi_A_Dawon_AUT_LGN_DTL_020000` | `App/Dawon/android/restAPI/aut/RestApi_A_Dawon_AUT_LGN_DTL_020000.js` |
| Service | `Service_A_Dawon_AUT_LGN_DTL_020000` | `App/Dawon/android/service/aut/Service_A_Dawon_AUT_LGN_DTL_020000.js` |
| Query 파일 | `Query_A_Dawon_AUT_LGN_DTL_020000` | `App/Dawon/android/Query/aut/Query_A_Dawon_AUT_LGN_DTL_020000.js` |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000001` | 회원 잠금 조회 (EMAIL_HASH, 회원 구분 포함, FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000002` | 로그인 실패 횟수·잠금 갱신 |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000003` | 로그인 성공 갱신 (실패 0·최종 로그인·재해시) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000004` | 비밀번호 이력 등록 (REHASH) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000005` | 같은 기기 활성 세션 조회 (DEVICE_UUID) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000006` | 기기 유형별 활성 세션 목록 (FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000007` | 세션 등록 |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000008` | 세션 종료 (LOGOUT·REVOKED, 종료 사유, 푸시 토큰 삭제) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000009` | Refresh 세션 잠금 조회 (현재·직전 해시, 회원 상태·구분 포함, FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000010` | Refresh 교체·연장 (최근 사용·IP·푸시 토큰) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000011` | 알림 등록 (한도 초과로 로그아웃된 기기 안내) |
| Query | `Query_A_Dawon_AUT_LGN_DTL_020000_000012` | 허용 화면 목록 (회원 구분 권한 + 회원별 예외, 차단 우선, ACTIVE 화면) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/android/dawon/aut/lgn/dtl/020000` — 로그인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `email` | string | Y |  |
|  | `password` | string | Y | 로그에 남기지 않음 |
|  | `device` | `{ deviceTypeCd, deviceUuid, deviceNm, osNm, appVer, pushToken }` | Y |  |
|  | `revokeSessionId` | string | N | 기기 한도 초과 시 사용자가 고른 세션 |
| Response `data` | `accessToken`, `refreshToken`, `user{ userNm, userRoleCd }`, `mobileVerifyRequiredYn` |  |  |  |
| `code=4090`일 때 `data` | `deviceLimit{ deviceTypeCd, sessions[]{ sessionId, deviceNm, osNm, lastUseDt } }` |  |  | 한도 초과: 로그아웃할 기기 선택 요청 |

**처리 순서 (Service, 단일 트랜잭션)**
1. `blindHash('EMAIL')` → `_000001` 회원 잠금 조회 → 없음은 `4010`(같은 문구)
2. `LOCK_UNTIL_DT`가 미래면 `4030` + 남은 시간
3. `verifyPassword` 실패 → `_000002` 실패 +1(5회면 10분 잠금) → `4010`
4. 성공 → `_000003` 실패 0·최종 로그인(재해시 필요 시 새 `PWD_HASH`) → 재해시면 `_000004` 이력(`REHASH`)
5. `_000005` 같은 기기 세션 → 있으면 `_000008` 종료("같은 기기 재로그인")
6. `_000006` 같은 유형 활성 세션 잠금 조회 → 한도 초과이고 `revokeSessionId` 없음 → 롤백 후 `4090` + 기기 목록
7. `revokeSessionId`가 그 목록에 있으면 `_000008` `REVOKED`("기기 한도 초과") + `_000011` 알림
8. `_000007` 세션 등록 → JWT(`USER_ID`·`SESSION_ID`·`USER_ROLE_CD`) 발급. `MOBILE_HASH`가 NULL이면 `mobileVerifyRequiredYn='Y'`
9. 커밋 후 종료된 세션 채널 `session:{SESSION_ID}`로 `auth:logout`

### 3.2 `POST /api/android/dawon/aut/lgn/dtl/020000/refresh` — 토큰 갱신 (교체·연장)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `refreshToken` | string | Y | WEB은 쿠키 |
|  | `pushToken` | string | N | 바뀌었으면 갱신 |
| Response `data` | `accessToken`, `refreshToken` |  |  |  |

**처리 순서 (Service)**
1. SHA-256 → `_000009` 세션 잠금 조회(현재 또는 직전 해시)
2. 직전 해시와 일치: 120초 안이면 통신이 끊겨 새 토큰을 못 받은 것으로 보고 다시 발급(D-72), 그보다 늦으면 재사용 감지 — `_000008` `REVOKED` → `4010` + `auth:logout`
3. 세션 `ACTIVE`·만료 전·회원 `ACTIVE` 확인 → `_000010` 새 해시로 교체·90일 연장·최근 사용·IP

### 3.3 `POST /api/android/dawon/aut/lgn/dtl/020000/logout` — 로그아웃

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | – |  |  | 토큰의 `SESSION_ID` |
| Response `data` | – |  |  |  |

**처리 순서 (Service)**
1. `_000008` 현재 세션 `LOGOUT`, 푸시 토큰 삭제

### 3.4 후속 수정 반영 (F-15, 2026-12-21)

근거: `docs/Design/13_SYS_AUTH_SITE.md` §3 (결정 D-24).

- 로그인(`POST /api/android/dawon/aut/lgn/dtl/020000`)과 토큰 갱신(`/refresh`) 응답에 아래를 추가합니다. 갱신은 Refresh 교체 후 `_000012`을 다시 조회합니다.

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Response 추가 `data.user` | `userTypeCd` | string | `GENERAL` / `STAFF` / `PLATFORM_PARTNER` |
| `data` | `pgmAuth[]` | array | 이 회원이 쓸 수 있는 FE ID 목록 (`_000012` 결과를 Service가 판정: DENY 우선, 행 없으면 차단) |
| `data` | `pgmAuthVer` | number | 권한 캐시 버전 (공통 인프라) |

- Access JWT에 `utp`(회원 구분) 클레임을 추가합니다. 화면 표시는 `pgmAuth[]`로 하고, 서버 판정은 공통 인프라 `requirePgmAuth`가 DB 캐시로 다시 확인합니다(토큰 값만 믿지 않음).
- 하단 탭·메뉴는 `pgmAuth[]`에 있는 화면만 보여 줍니다. 공간다원 직원(`STAFF`)이면 직원 전용 메뉴(`*_HOM_STF_DSH_030000`)가 추가로 보입니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, UPDATE | `EMAIL_HASH`로 조회 |
| `TB_USER_SESSION` | SELECT, INSERT, UPDATE | 기기 한도 |
| `TB_USER_PWD_HIST` | INSERT | `REHASH` |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='AUTH'` |
| `TB_PGM_AUTH` | SELECT | 회원 구분별 화면 권한 (F-15) |
| `TB_USER_PGM_AUTH` | SELECT | 회원별 권한 예외 (F-15) |
| `TB_PGM_MGMT` | SELECT | ACTIVE 화면 (F-15) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `auth:logout` | `session:{SESSION_ID}` | `{ reasonCd }` (`DEVICE_LIMIT`·`REUSE_DETECTED`) | 세션 종료 커밋 후 |
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 기기 한도 로그아웃 알림 커밋 후 |

### 5.2 R2

- R2 처리 없음.

- (F-15) 수신 `auth:pgm-changed`(`usertype:{USER_TYPE_CD}`·`user:{USER_ID}`) → 공통 레이아웃이 `/refresh`를 호출해 `pgmAuth[]`를 다시 받음. 소켓 연결 시 `usertype:{USER_TYPE_CD}` 채널에도 입장(공통 인프라 `socketServer`)

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/10·11` 기준) | Claude Code |
| 2026-12-21 | 수정 | F-15 반영: 회원 구분(`userTypeCd`)·허용 화면 목록(`pgmAuth[]`) 응답, JWT `utp` 클레임, `auth:pgm-changed` 수신 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_AUT_LGN_DTL_020000` → `A_Dawon_AUT_LGN_DTL_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `App/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/App/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_AUT_LGN_DTL_020000` | Claude Code |
| 2027-01-01 | 개발 | BE 개발 완료(API 3개). 실패 응답의 구분은 `data.detailCd`, 문구는 `TB_MESSAGE_MASTER`(WEB과 같음). 통신 끊김 재발급 120초 | Claude Code |
| 2027-01-01 | 개발 | 화면 개발 완료. 기기 한도를 넘으면 아래에서 올라오는 창에서 로그아웃할 기기를 고름. 번호 재인증 안내는 로그인 뒤 "내 정보" 탭 위쪽에 표시 (D-72) | Claude Code |
