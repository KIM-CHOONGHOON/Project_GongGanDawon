# W_Dawon_AUT_LGN_DTL_020000 (로그인)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_AUT_LGN_DTL_020000` · 대응 관리자 `W_Dawon_AUT_LGN_DTL_520000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 인증(`AUT`) > 로그인(`LGN`) > 상세(`DTL`) |
| 일련번호 | `020000` (Root 02 — 대분류 `AUT` 단위 채번) |
| 대응 APP | `A_Dawon_AUT_LGN_DTL_020000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_AUT_LGN_DTL_520000` 로그인 이력 조회·잠금 해제 |
| 상위 화면 | – |
| 주 사용자 | 미로그인 회원 |
| 진입 | 앱 실행 시 Refresh 실패, 로그아웃 후, 가입 화면 "로그인" |
| 이동 화면 | 성공 → **공간다원 직원(`TB_USER.USER_TYPE_CD='STAFF'`, 응답 `user.userTypeCd`)이면 직원 전용 홈 `W_Dawon_HOM_STF_DSH_030000`**(단, 직원·관리자 화면 `/web/dawon/hom/stf/…`·`/web/admin/dawon/…`에서 로그인하러 왔으면 그 화면으로 돌아감, 2026-12-25). 그 밖의 회원은 로그인 모달을 열기 전 화면(헤더가 넘긴 `returnTo`), 없으면 공간다원 홈 `W_Dawon_HOM_PLT_LST_010000`. 이미 로그인한 상태로 이 주소에 들어와도 같은 규칙. 번호 재인증 필요 → 안내 화면에서 "번호 인증하기" → `W_Dawon_AUT_LGN_UPD_020100`(휴대전화 변경 모드, 화면 준비 중) / "나중에 하기" → 위 성공 규칙과 같은 화면. "이메일 찾기·비밀번호 재설정" → `W_Dawon_AUT_LGN_UPD_020100`. "회원 가입" → `W_Dawon_AUT_SGN_REG_010000` |
| 화면 경로 | `/web/dawon/aut/lgn/dtl/020000` |
| 접근 권한 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준). 로그아웃 API만 `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §4.3·§5·§7 |
| 목적 | 이메일·비밀번호로 로그인하고, 기기 한도(휴대전화 2·태블릿 1·PC 1)를 넘으면 로그아웃할 기기를 골라 로그인을 마치며, Refresh 토큰으로 항상 로그인 상태를 유지 |

**화면 구성 (모달 480px, 2026-12-23 변경 — 공간다원 홈을 배경으로 띄움, 화면 경로 `/web/dawon/aut/lgn/dtl/020000`)**

| 영역 | 구성 |
|---|---|
| 공통 | 공통 `Modal`(왼쪽 위 공간다원 로고 24px·닫기 X). 딤 클릭으로는 닫히지 않음(Esc·X는 닫힘) |
| ① 로그인 폼 (제목 "로그인") | 이메일 주소·비밀번호(보기 전환) 입력, 안내 "이 브라우저에서 90일 동안 로그인이 유지됩니다", 오류 문구(`#FF5A5F`), "로그인" 기본 버튼(두 칸 입력 전 비활성, 처리 중 "로그인하는 중"), "이메일 찾기 · 비밀번호 재설정" 텍스트 링크, "아직 회원이 아닌가요?" + "회원 가입" 보조 버튼 |
| ② 기기 한도 초과 (응답 `4090`) | 제목 "로그인할 기기를 정해 주세요", "PC는 1대까지…" 안내, 기기 행 라디오(기기 이름·유형·최근 사용일시, 선택 행 `#FFF8EE` 배경 + 왼쪽 4px `#D99B52`), "로그아웃하고 로그인" 위험 버튼(선택 전 비활성) → 같은 API를 `revokeSessionId`로 다시 호출, "취소" → ① |
| ③ 번호 재인증 안내 (`mobileVerifyRequiredYn='Y'`) | 정보 아이콘 `#D99B52`, "휴대전화 번호를 다시 인증해 주세요", "번호 인증하기"(기본)·"나중에 하기"(텍스트) |
| 헤더 (공통 레이아웃) | 로그인 전 "로그인"·"회원 가입"(현재 화면을 `returnTo`로 넘김), 로그인 후 "{이름}님"·"로그아웃" |

**동작 규칙**
- 5회 연속 실패 시 10분 잠금(`LOCK_UNTIL_DT`), 성공하면 실패 횟수 0
- 같은 기기(`DEVICE_UUID` 같음)로 다시 로그인하면 기존 세션을 종료하고 새 세션을 만들며 한도를 차지하지 않습니다
- Refresh는 쓸 때마다 새 값으로 교체하고 만료를 90일 뒤로 연장합니다. 이미 교체된 값(`PREV_REFRESH_HASH`)이 다시 오면 탈취로 보고 세션을 `REVOKED` 처리합니다
- 이전 형식(bcrypt) 비밀번호는 로그인 성공 시 Argon2id로 재해시하고 이력 `REHASH`를 남깁니다
- 토큰 갱신(`refresh`)은 공통 API 클라이언트(공통 인프라)가 401 응답 시 이 화면 BE의 URL로 호출합니다
- WEB 관리자 영역도 이 화면(WEB 일반 사용자)으로 로그인하고 PC 슬롯을 함께 씁니다
- WEB은 기기 유형을 서버가 `PC`로 고정합니다. Refresh 토큰은 `HttpOnly`·`Secure`·`SameSite=Strict` 쿠키(`dw_rt`, Path `/api`)로만 주고받습니다
- 로그인 실패 횟수 갱신(`_000002`)은 커밋한 뒤 `4010`을 돌려줍니다. 없는 이메일과 틀린 비밀번호는 같은 문구, 5회째 실패는 `4030`(`LOGIN_LOCKED`)
- 직전 Refresh 값이 30초 안에 다시 오면(탭 두 개가 동시에 갱신) 세션을 끊지 않고 `4010`(`REFRESH_RACE`) — 공통 API 호출기가 새 쿠키로 한 번 더 갱신합니다
- Access 토큰은 화면 메모리(공통 인프라 `router/useAuth.js`)에만 두고, 새로 고침하면 `/refresh`로 로그인 상태를 복원합니다
- 요청 한도: 로그인 IP당 분당 10회·하루 100회, 갱신 IP당 분당 60회

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_AUT_LGN_DTL_020000` | `Web/Dawon/src/pages/user/aut/W_Dawon_AUT_LGN_DTL_020000.jsx` |
| BE | `W_Dawon_AUT_LGN_DTL_020000` | – |
| Route | `Route_W_Dawon_AUT_LGN_DTL_020000` | `backend/src/routes/web/user/dawon/aut/Route_W_Dawon_AUT_LGN_DTL_020000.js` |
| Service | `Service_W_Dawon_AUT_LGN_DTL_020000` | `backend/src/services/web/user/dawon/aut/Service_W_Dawon_AUT_LGN_DTL_020000.js` |
| Query 파일 | `Query_W_Dawon_AUT_LGN_DTL_020000` | `backend/src/queries/web/user/dawon/aut/Query_W_Dawon_AUT_LGN_DTL_020000.js` |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000001` | 회원 잠금 조회 (EMAIL_HASH, 회원 구분 포함, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000002` | 로그인 실패 횟수·잠금 갱신 |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000003` | 로그인 성공 갱신 (실패 0·최종 로그인·재해시) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000004` | 비밀번호 이력 등록 (REHASH) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000005` | 같은 기기 활성 세션 조회 (DEVICE_UUID) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000006` | 기기 유형별 활성 세션 목록 (FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000007` | 세션 등록 |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000008` | 세션 종료 (LOGOUT·REVOKED, 종료 사유, 푸시 토큰 삭제) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000009` | Refresh 세션 잠금 조회 (현재·직전 해시, 회원 상태·구분 포함, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000010` | Refresh 교체·연장 (최근 사용·IP·푸시 토큰) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000011` | 알림 등록 (한도 초과로 로그아웃된 기기 안내) |
| Query | `Query_W_Dawon_AUT_LGN_DTL_020000_000012` | 허용 화면 목록 (회원 구분 권한 + 회원별 예외, 차단 우선, ACTIVE 화면) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/web/dawon/aut/lgn/dtl/020000` — 로그인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `email` | string | Y |  |
|  | `password` | string | Y | 로그에 남기지 않음 |
|  | `device` | `{ deviceTypeCd, deviceUuid, deviceNm, osNm, appVer, pushToken }` | Y |  |
|  | `revokeSessionId` | string | N | 기기 한도 초과 시 사용자가 고른 세션 |
| Response `data` | `accessToken`, `user{ userNm, userRoleCd }`, `mobileVerifyRequiredYn` |  |  | WEB은 `refreshToken`을 본문에 싣지 않고 HttpOnly 쿠키로만 내려 줌 |
| `code=4090`일 때 `data` | `detailCd='DEVICE_LIMIT'`, `deviceLimit{ deviceTypeCd, limitCnt, sessions[]{ sessionId, deviceNm, osNm, lastUseDt } }` |  |  | 한도 초과: 로그아웃할 기기 선택 요청 |
| 오류 `detailCd` | `LOGIN_FAILED`(4010) · `LOGIN_LOCKED`(4030, `lockRemainMin`) · `USER_INACTIVE`(4030) · `REVOKE_SESSION_INVALID`(4000) · `RATE_LIMIT`(4000) |  |  |  |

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

### 3.2 `POST /api/web/dawon/aut/lgn/dtl/020000/refresh` — 토큰 갱신 (교체·연장)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `refreshToken` | string | Y | WEB은 쿠키 |
|  | `pushToken` | string | N | 바뀌었으면 갱신 |
| Response `data` | `accessToken`, `user`, `mobileVerifyRequiredYn`, `pgmAuth[]`, `pgmAuthVer` |  |  | WEB은 새 `refreshToken`을 쿠키로만 내려 줌 |
| 오류 `detailCd` (4010) | `NO_REFRESH` · `REFRESH_INVALID` · `REFRESH_REUSED` · `SESSION_ENDED` · `REFRESH_RACE` |  |  | `REFRESH_RACE` 외에는 쿠키 삭제 |

**처리 순서 (Service)**
1. SHA-256 → `_000009` 세션 잠금 조회(현재 또는 직전 해시)
2. 직전 해시와 일치 → 재사용 감지: `_000008` `REVOKED` → `4010` + `auth:logout`
3. 세션 `ACTIVE`·만료 전·회원 `ACTIVE` 확인 → `_000010` 새 해시로 교체·90일 연장·최근 사용·IP

### 3.3 `POST /api/web/dawon/aut/lgn/dtl/020000/logout` — 로그아웃

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | – |  |  | 토큰의 `SESSION_ID` |
| Response `data` | – |  |  |  |

**처리 순서 (Service)**
1. `_000008` 현재 세션 `LOGOUT`, 푸시 토큰 삭제

### 3.4 후속 수정 반영 (F-15, 2026-12-21)

근거: `docs/Design/13_SYS_AUTH_SITE.md` §3 (결정 D-24).

- 로그인(`POST /api/web/dawon/aut/lgn/dtl/020000`)과 토큰 갱신(`/refresh`) 응답에 아래를 추가합니다. 갱신은 Refresh 교체 후 `_000012`을 다시 조회합니다.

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
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_Dawon_AUT_LGN_DTL_020000` 기준) | Claude Code |
| 2026-12-21 | 수정 | F-15 반영: 회원 구분(`userTypeCd`)·허용 화면 목록(`pgmAuth[]`) 응답, JWT `utp` 클레임, `auth:pgm-changed` 수신 | Claude Code |
| 2026-12-23 | 개발 | Frontend·Backend 개발: 화면을 **모달(480px)** 로 변경(①로그인 폼 ②기기 한도 초과 ③번호 재인증 안내, Stitch 시안 기준), 이동 화면을 WEB 기준(이전 화면·홈)으로 정리, API 3개(로그인·갱신·로그아웃)와 Query `_000001`~`_000012` 구현(신규 채번 없음), 오류 `detailCd`·탭 동시 갱신(`REFRESH_RACE`)·요청 한도 기록. 공통 인프라 `common/auth.js`(`requireAuth`·Refresh 쿠키 읽기·삭제·JWT `utp`), `common/crypto.js`(`needsPasswordRehash`), `api/http.js`(401 자동 갱신), `router/useAuth.js`(로그인 상태), `layouts/WebUserLayout.jsx`(로그아웃·`returnTo`), `router/index.jsx`·`paths.js` 함께 수정. 소켓 `auth:logout`·`notice:new` 발신은 소켓 서버 작성 때 추가, `pgmAuthVer`는 0 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_AUT_LGN_DTL_020000` → `W_Dawon_AUT_LGN_DTL_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2026-12-25 | 수정 | 로그인 후 이동: 공간다원 직원(`USER_TYPE_CD='STAFF'`)은 직원 전용 홈 `W_Dawon_HOM_STF_DSH_030000`으로 이동(직원·관리자 화면에서 온 경우는 그 화면으로). 일반 회원·플랫폼 거래처는 그대로. 로그인 성공·기기 선택 후 로그인·번호 재인증 "나중에 하기"·이미 로그인한 상태로 들어온 경우 모두 적용. Backend 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 기기 한도로 로그아웃된 기기 알림을 커밋 뒤 `notice:new`로 발신. 공통 소켓 클라이언트가 `auth:pgm-changed`를 받으면 `/refresh`를 부름. `auth:logout`은 아직 미구현. API·Query 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | D-62: 이메일 찾기·비밀번호 재설정·번호 재인증 링크 연결, 기기 한도로 밀려난 기기에 `auth:logout` 발신(바로 로그인 전 상태로). Refresh 재사용 감지로 끝낸 세션은 같은 브라우저일 수 있어 보내지 않음. 서버 문구를 `TB_MESSAGE_MASTER`로 이전하되 화면이 구분에 쓰는 `detailCd`(`LOGIN_LOCKED` 등)는 그대로 둠 | Claude Code |
| 2027-01-01 | 수정 | D-65: 로그인 뒤 이동 변경 — 공간다원 홈에서 로그인한 회원은 회원 홈으로, 직원은 친구·대화·일정·프로젝트 화면에서 왔으면 그 화면으로 (Frontend만) | Claude Code |
