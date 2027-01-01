# W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_AUT_LGN_UPD_020100` · 대응 관리자 `W_Dawon_AUT_LGN_UPD_520100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 인증(`AUT`) > 로그인(`LGN`) > 수정(`UPD`) |
| 일련번호 | `020100` (Root 02 / Child 01 — 대분류 `AUT` 단위 채번) |
| 대응 APP | `A_Dawon_AUT_LGN_UPD_020100` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_AUT_LGN_UPD_520100` 비밀번호 변경 이력 조회 |
| 상위 화면 | `W_Dawon_AUT_LGN_DTL_020000` 로그인 |
| 주 사용자 | 회원 (찾기·재설정은 미로그인) |
| 진입 | `W_Dawon_AUT_LGN_DTL_020000` "이메일 찾기 / 비밀번호 재설정", 설정 "비밀번호 변경"·"휴대전화 변경", 로그인 후 번호 재인증 안내 |
| 이동 화면 | 재설정 완료 → 로그인 화면. 변경 완료 → 설정 |
| 화면 경로 | `/web/dawon/aut/lgn/upd/020100` |
| 접근 권한 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준) (발송·확인·이메일 찾기·재설정). 비밀번호 변경·휴대전화 변경은 `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §3·§5·§6 |
| 목적 | 휴대전화 인증으로 이메일을 찾거나 비밀번호를 재설정하고, 로그인 상태에서 비밀번호·휴대전화 번호를 변경 |

**화면 구성 (WEB 일반 사용자 레이아웃, 가운데 카드 480px, 상단 탭)**

| 영역 | 구성 |
|---|---|
| 탭 | 로그인 전: 이메일 찾기 / 비밀번호 재설정. 로그인 후: 비밀번호 변경 / 휴대전화 변경 / 비밀번호 재설정. 주소 `?tab=find\|reset\|change\|mobile`로 바로 엶 |
| 본문 | APP과 같은 입력 흐름 |

**동작 규칙**
- **가입 여부를 알리지 않음 (2027-01-01, D-62)**: 찾기·재설정은 가입하지 않은 번호에도 같은 응답과 안내("가입한 번호라면 인증번호가 도착합니다")를 주고 문자는 보내지 않습니다. 발송은 응답과 따로 처리해 걸린 시간이나 발송 실패로도 드러나지 않습니다
- **현재 비밀번호 확인**: 비밀번호 변경과 휴대전화 변경에 필요합니다. 로그인과 같은 횟수를 함께 세어 5번 틀리면 10분 잠깁니다. 로그인 만료(`4010`)와 섞이지 않게 입력 오류(`4000`)로 응답합니다
- 재사용 금지는 지금 비밀번호와 최근 3개를 비교합니다
- 인증 토큰을 쓴 요청이 거절되면 토큰도 되돌려져 10분 안에는 값을 고쳐 다시 보낼 수 있습니다. 시간이 지나면 휴대전화 인증부터 다시 합니다
- 번호가 해제된 회원은 이 화면을 열면 휴대전화 변경 탭이 먼저 보입니다
- 오류·알림 문구는 `TB_MESSAGE_MASTER`에서 읽고 `data.detailCd`는 메시지 코드입니다. 본인 계정 보호 기능이라 화면 권한(`requirePgmAuth`)으로 막지 않습니다
- 새 비밀번호는 최근 3개 비밀번호와 같으면 거부(`4090`)합니다
- 비밀번호 변경·재설정 후 다른 모든 세션을 `REVOKED` 하고 `auth:logout`을 보냅니다. 재설정은 현재 세션이 없으므로 전체 종료합니다
- 변경·재설정이 끝나면 알림과 푸시로 "비밀번호가 변경되었습니다(일시, 기기)"를 보냅니다. 이메일 안내는 메일 어댑터 확정 후 추가합니다(미결)
- 재설정은 입력 이메일의 해시와 인증 번호 해시가 같은 회원일 때만 허용합니다. 다르면 같은 문구로 `4040`(계정 존재 여부 노출 방지)
- 재설정·변경 성공 시 로그인 잠금도 해제합니다
- 휴대전화 변경 시 그 번호를 쓰는 다른 회원이 있으면 가입 화면과 같은 번호 재사용 규칙을 적용합니다
- 비밀번호 이력의 기기 유형은 `PC`로 기록합니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_AUT_LGN_UPD_020100` | `Web/Dawon/src/pages/user/aut/W_Dawon_AUT_LGN_UPD_020100.jsx` |
| BE | `W_Dawon_AUT_LGN_UPD_020100` | – |
| Route | `Route_W_Dawon_AUT_LGN_UPD_020100` | `backend/src/routes/web/user/dawon/aut/Route_W_Dawon_AUT_LGN_UPD_020100.js` |
| Service | `Service_W_Dawon_AUT_LGN_UPD_020100` | `backend/src/services/web/user/dawon/aut/Service_W_Dawon_AUT_LGN_UPD_020100.js` |
| Query 파일 | `Query_W_Dawon_AUT_LGN_UPD_020100` | `backend/src/queries/web/user/dawon/aut/Query_W_Dawon_AUT_LGN_UPD_020100.js` |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000001` | 번호별 당일 발송 건수 (MOBILE_HASH·용도) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000002` | IP별 당일 발송 건수 (REQ_IP_HASH) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000003` | 인증번호 등록 (CODE_HASH, 3분 만료) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000004` | 인증 대상 잠금 조회 (인증ID·용도, 만료·인증 완료 여부, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000005` | 입력 시도·인증 성공 갱신 (TRY_CNT, VERIFY_DT, VERIFY_TOKEN_HASH) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000006` | 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000007` | 인증 토큰 사용 처리 (USED_YN) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000008` | 회원 조회 (MOBILE_HASH, ACTIVE) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000009` | 회원 잠금 조회 (USER_ID, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000010` | 최근 비밀번호 이력 3건 (PWD_HASH, 재해시 제외) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000011` | 비밀번호 갱신 (변경일시, 실패 0·잠금 해제) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000012` | 비밀번호 이력 등록 (CHANGE·RESET, 기기·IP 암호문) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000013` | 활성 세션 목록 (현재 세션 제외, 재설정은 전체) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000014` | 세션 일괄 종료 (REVOKED, 비밀번호 변경) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000015` | 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000016` | 기존 회원 번호 해제 (MOBILE_RELEASE_DT) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000017` | 휴대전화 변경 (MOBILE_ENC·MOBILE_HASH·인증일시) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000018` | 알림 등록 (비밀번호 변경·번호 해제 안내) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000019` | 현재 세션의 기기 정보 (비밀번호 이력용, 2027-01-01 추가) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000020` | 인증번호 무효화 (발송 실패 시 EXPIRE_DT 현재로, 2027-01-01 추가) |
| Query | `Query_W_Dawon_AUT_LGN_UPD_020100_000021` | 현재 비밀번호 확인 실패 횟수·잠금 (5회면 10분, 2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/web/dawon/aut/lgn/upd/020100/sms` — 인증번호 발송

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `purposeCd` | string | Y | `FIND_EMAIL` / `RESET_PWD` / `CHANGE_MOBILE` |
|  | `mobileNo` | string | Y | 숫자만 또는 `010-0000-0000` (서버가 정규화). 저장하지 않고 해시만 사용 |
| Response `data` | `smsAuthId`, `expireSec`, `resendAfterSec` |  |  | `expireSec` = 180, `resendAfterSec` = 60 |

**처리 순서 (Service, 단일 트랜잭션)**
1. `common/crypto.js` `blindHash('MOBILE', mobileNo)` → 번호 해시, 요청 IP 해시 계산
2. `_000001` 번호별 당일 5회 초과 · `_000002` IP별 당일 20회 초과 · 직전 발송 60초 이내 → `4290` 성격의 `4000`("잠시 후 다시 시도")
3. `FIND_EMAIL`·`RESET_PWD`는 `_000008`로 가입 번호인지 확인하되, 없어도 인증번호 행을 만들고 같은 응답을 줍니다(발송하지 않음). `CHANGE_MOBILE`은 로그인 토큰 필수
4. 6자리 난수 생성 → SHA-256 `CODE_HASH` → `_000003` 등록(IP는 `encrypt`로 `REQ_IP_ENC`)
5. 커밋 후 공통 어댑터 `common/sms/smsSender.js`(알리고)로 발송. 발송 실패 시 `_000020`으로 무효화. `CHANGE_MOBILE`만 실패를 알리고(`AUT_E_0011`), 나머지는 기다리지 않고 응답

### 3.2 `POST /api/web/dawon/aut/lgn/upd/020100/sms/verify` — 인증번호 확인 → 인증 토큰

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `purposeCd` | string | Y | 발송 때와 같은 용도 |
|  | `smsAuthId` | string | Y |  |
|  | `code` | string(6) | Y |  |
| Response `data` | `verifyToken`, `expireSec` |  |  | 인증 토큰 10분, 1회용 (원문은 응답에만, DB에는 해시) |

**처리 순서 (Service)**
1. `_000004` 인증 대상 잠금 조회 → 없음·만료 `4040`, 시도 5회 초과 `4030`
2. 코드 해시 비교 실패 → `_000005` 시도 횟수 +1 후 `4000`(남은 횟수 반환)
3. 성공 → 256비트 토큰 발급, `_000005`로 `VERIFY_DT`·`VERIFY_TOKEN_HASH` 저장

### 3.3 `POST /api/web/dawon/aut/lgn/upd/020100/find-email` — 이메일 찾기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `verifyToken` | string | Y | `FIND_EMAIL` 인증 토큰 |
| Response `data` | `emailMasked` |  |  | 없으면 `4040` |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 토큰 잠금 조회 → `_000007` 사용 처리
2. `_000008` 번호 해시로 회원 조회 → `decrypt` → `mask('EMAIL')`

### 3.4 `PUT /api/web/dawon/aut/lgn/upd/020100/reset` — 비밀번호 재설정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `verifyToken` | string | Y | `RESET_PWD` 인증 토큰 |
|  | `email` | string | Y |  |
|  | `newPassword` | string | Y |  |
|  | `device{ deviceNm, osNm, appVer }` | object | N | 이력에 남길 기기 이름 (유형은 서버가 `PC`로 고정) |
| Response `data` | – |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` → `_000007` 토큰 사용
2. `_000008` 번호 해시 회원 → 이메일 해시 비교 → `_000009` 회원 잠금
3. `_000010` 최근 3개와 비교 → 같으면 `4090`
4. `_000011` 비밀번호 갱신·잠금 해제 → `_000012` 이력(`RESET`, 세션 없음, 기기·IP)
5. `_000013` 활성 세션 전체 → `_000014` 일괄 `REVOKED` → `_000018` 알림
6. 커밋 후 각 세션에 `auth:logout`

### 3.5 `PUT /api/web/dawon/aut/lgn/upd/020100` — 비밀번호 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `currentPassword`, `newPassword` | string | Y |  |
| Response `data` | `revokedCnt` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000009` 회원 잠금 → 잠금 중이면 `4030`(`AUT_E_0022`) → `verifyPassword` 실패면 `_000021` 커밋 후 `4000`(`AUT_E_0021`, `remainCnt`), 5번째면 `4030`
2. `_000010` 재사용 검사(`AUT_E_0023`) → `_000011` 갱신 → `_000019` 기기 → `_000012` 이력(`CHANGE`, 현재 세션·기기)
3. `_000013` 현재 세션 제외 활성 세션 → `_000014` `REVOKED` → `_000018` 알림
4. 커밋 후 `auth:logout`, `notice:new`

### 3.6 `PUT /api/web/dawon/aut/lgn/upd/020100/mobile` — 휴대전화 변경 (번호 재인증 포함)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `verifyToken` | string | Y | `CHANGE_MOBILE` 인증 토큰 |
|  | `mobileNo` | string | Y | 인증한 새 번호. 토큰의 번호 해시와 같아야 함(`AUT_E_0016`) (2027-01-01 추가) |
|  | `currentPassword` | string | Y | 현재 비밀번호 (2027-01-01 추가) |
| Response `data` | `mobileMasked` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000009` 회원 잠금 → 현재 비밀번호 확인(3.5와 같음) → `_000006` → `_000007` 토큰 사용, 번호 해시 비교
2. `_000015` 그 번호를 쓰는 다른 회원 잠금 → 있으면 `_000016` 번호 해제 + `_000018` 알림
3. `_000017` 내 번호 변경(`MOBILE_ENC`·`MOBILE_HASH`·`MOBILE_VERIFY_DT`) → `_000018` 본인 알림

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_AUTH_SMS` | SELECT, INSERT, UPDATE |  |
| `TB_USER` | SELECT, UPDATE |  |
| `TB_USER_PWD_HIST` | SELECT, INSERT | `PWD_HASH`는 재사용 검사에만 |
| `TB_USER_SESSION` | SELECT, UPDATE |  |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='AUTH'` |
| `TB_MESSAGE_MASTER` | SELECT | 오류·알림 문구 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `auth:logout` | `session:{SESSION_ID}` | `{ reasonCd: 'PWD_CHANGED' }` | 비밀번호 변경·재설정 커밋 후 |
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 알림 커밋 후 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_Dawon_AUT_LGN_UPD_020100` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_AUT_LGN_UPD_020100` → `W_Dawon_AUT_LGN_UPD_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-62: Frontend·Backend 개발 완료 (API 6개, Query `_000019`~`_000021` 신규). 휴대전화 변경 요청에 새 번호와 현재 비밀번호 추가, 현재 비밀번호 잠금, 가입 여부 비노출, 로그인 전·후 탭 구분 | Claude Code |
