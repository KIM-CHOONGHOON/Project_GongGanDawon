# A_Dawon_AUT_SGN_REG_010000 (회원 가입)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 인증(`AUT`) > 회원 가입(`SGN`) > 등록(`REG`) |
| 일련번호 | `010000` (Root 01 — 대분류 `AUT` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_AUT_SGN_REG_010000` · WEB 관리자 `W_Dawon_AUT_SGN_REG_510000` |
| 상위 화면 | – |
| 주 사용자 | 미가입자 |
| 진입 | 앱 첫 화면 "가입하기", 초대 링크(`/i/{초대코드}`) |
| 이동 화면 | 가입 완료 → 친구 탭(`A_Dawon_MBR_FRD_LST_030000`). 이미 가입한 사람은 `A_Dawon_AUT_LGN_DTL_020000` |
| 화면 경로 | `/android/dawon/aut/sgn/reg/010000` |
| 접근 권한 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §2·§3·§4·§8, `11_FRIEND_CHAT.md` §3 |
| 목적 | 약관 동의 → 휴대전화 인증 → 이메일·비밀번호·이름 입력으로 가입하고, 바로 로그인 상태로 진입 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 1단계 약관: "전체 동의" 체크 + 필수 3개(이용약관·개인정보 수집·이용·만 14세 이상) + 선택 1개(마케팅). 각 항목 "보기" 시트
- 2단계 휴대전화: 번호 입력 → "인증번호 받기" → 6칸 입력(남은 시간 `mm:ss`, 1분 미만 `#FF5A5F`), 재발송은 60초 뒤 활성
- 3단계 계정: 이메일(중복 확인 즉시 표시), 비밀번호·확인(규칙 안내), 이름. 초대 링크로 들어오면 초대 코드 자동 입력 + "홍길동님의 초대" 카드
- 초대 유형이 친구면 "홍길동님과 친구 맺기" 체크(기본 켬)
- 완료: 공간톡 심볼 + 축하 문구 + "친구 찾기" 기본 버튼

**동작 규칙**
- 이메일은 소문자로 정규화하고 형식만 검사합니다(인증 메일 없음, D-10)
- 비밀번호 8~64자, 영문·숫자 포함, 이메일·휴대전화와 같은 문자열 금지. FE와 BE 모두 검사
- **번호 재사용**: 이미 다른 계정이 쓰는 번호로 인증에 성공하면 기존 계정의 번호를 해제(`MOBILE_RELEASE_DT` 기록)하고 기존 회원에게 알림을 남긴 뒤 가입을 허용합니다. 기존 회원은 다음 로그인 때 번호 재인증을 합니다
- 기존 회원 안내는 현재 알림(`TB_NOTICE_MSG`)·푸시로만 보냅니다. 이메일 안내는 메일 어댑터 확정 후 추가합니다(미결)
- 가입하면 `USER_STS_CD = ACTIVE`, 친구 코드(`FRIEND_CD`, 8자리)를 발급합니다
- 초대 유형 `GROUP`·`PARTNER`·`COMPANY`는 초대를 `JOINED`로만 처리하고 초대자에게 "가입했어요" 알림을 보냅니다. 소속 등록·본인 수락은 후속 수정 F-07·F-10 화면에서 처리합니다
- 이메일·휴대전화·비밀번호 원문은 DB·로그에 남기지 않습니다(`common/crypto.js`만 사용)
- 기기 유형은 APP이 보낸 `deviceTypeCd`(`PHONE`·`TABLET`)를 씁니다. 가입 직후 세션도 기기 한도(휴대전화 2·태블릿 1)에 포함됩니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_AUT_SGN_REG_010000` | `App/Dawon/android/frontend/src/pages/aut/A_Dawon_AUT_SGN_REG_010000.tsx` |
| BE | `A_Dawon_AUT_SGN_REG_010000` | – |
| Route | `Route_A_Dawon_AUT_SGN_REG_010000` | `App/Dawon/android/router/aut/Route_A_Dawon_AUT_SGN_REG_010000.js` |
| REST API | `RestApi_A_Dawon_AUT_SGN_REG_010000` | `App/Dawon/android/restAPI/aut/RestApi_A_Dawon_AUT_SGN_REG_010000.js` |
| Service | `Service_A_Dawon_AUT_SGN_REG_010000` | `App/Dawon/android/service/aut/Service_A_Dawon_AUT_SGN_REG_010000.js` |
| Query 파일 | `Query_A_Dawon_AUT_SGN_REG_010000` | `App/Dawon/android/Query/aut/Query_A_Dawon_AUT_SGN_REG_010000.js` |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000001` | 번호별 당일 발송 건수 (MOBILE_HASH·용도) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000002` | IP별 당일 발송 건수 (REQ_IP_HASH) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000003` | 인증번호 등록 (CODE_HASH, 3분 만료) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000004` | 인증 대상 잠금 조회 (번호 해시·용도, 최근 미인증 건, FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000005` | 입력 시도·인증 성공 갱신 (TRY_CNT, VERIFY_DT, VERIFY_TOKEN_HASH) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000006` | 이메일 중복 확인 (EMAIL_HASH) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000007` | 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000008` | 인증 토큰 사용 처리 (USED_YN) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000009` | 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000010` | 기존 회원 번호 해제 (MOBILE_ENC·MOBILE_HASH NULL, MOBILE_RELEASE_DT) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000011` | 회원 등록 |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000012` | 약관 동의 등록 |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000013` | 비밀번호 이력 등록 (JOIN, 기기·IP 암호문) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000014` | 로그인 세션 등록 |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000015` | 초대 코드 조회 (유효 여부·초대자 이름, FOR UPDATE) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000016` | 초대 가입 처리 (JOINED, 가입 회원번호) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000017` | 친구 관계 두 행 등록 (초대 친구 자동 수락) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000018` | 알림 등록 (번호 해제 안내·초대자 가입 안내) |
| Query | `Query_A_Dawon_AUT_SGN_REG_010000_000019` | 친구 코드 중복 확인 (FRIEND_CD) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/android/dawon/aut/sgn/reg/010000/sms` — 인증번호 발송

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `purposeCd` | string | Y | `JOIN` 고정 |
|  | `mobileNo` | string | Y | 숫자만 또는 `010-0000-0000` (서버가 정규화). 저장하지 않고 해시만 사용 |
| Response `data` | `smsAuthId`, `expireSec`, `resendAfterSec` |  |  | `expireSec` = 180, `resendAfterSec` = 60 |

**처리 순서 (Service, 단일 트랜잭션)**
1. `common/crypto.js` `blindHash('MOBILE', mobileNo)` → 번호 해시, 요청 IP 해시 계산
2. `_000001` 번호별 당일 5회 초과 · `_000002` IP별 당일 20회 초과 · 직전 발송 60초 이내 → `4290` 성격의 `4000`("잠시 후 다시 시도")
3. `JOIN`은 이미 가입된 번호여도 발송합니다(번호 재사용 처리). 응답에 기존 가입 여부를 넣지 않습니다(가입 여부 노출 방지)
4. 6자리 난수 생성 → SHA-256 `CODE_HASH` → `_000003` 등록(IP는 `encrypt`로 `REQ_IP_ENC`)
5. 커밋 후 공통 어댑터 `common/sms/smsSender.js`(알리고)로 발송. 발송 실패 시 해당 행 `EXPIRE_DT`를 현재로 바꿔 무효화하고 "잠시 후 다시 시도" 안내

### 3.2 `POST /api/android/dawon/aut/sgn/reg/010000/sms/verify` — 인증번호 확인 → 인증 토큰

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `smsAuthId` | string | Y |  |
|  | `code` | string(6) | Y |  |
| Response `data` | `verifyToken`, `expireSec` |  |  | 인증 토큰 10분, 1회용 (원문은 응답에만, DB에는 해시) |

**처리 순서 (Service)**
1. `_000004` 인증 대상 잠금 조회 → 없음·만료 `4040`, 시도 5회 초과 `4030`
2. 코드 해시 비교 실패 → `_000005` 시도 횟수 +1 후 `4000`(남은 횟수 반환)
3. 성공 → 256비트 토큰 발급, `_000005`로 `VERIFY_DT`·`VERIFY_TOKEN_HASH` 저장

### 3.3 `POST /api/android/dawon/aut/sgn/reg/010000/check` — 이메일 중복 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `email` | string | Y |  |
| Response `data` | `availableYn` |  |  |  |

**처리 순서 (Service)**
1. `blindHash('EMAIL', email)` → `_000006` 조회. 요청 한도 IP당 분당 20회

### 3.4 `GET /api/android/dawon/aut/sgn/reg/010000/invite?inviteCd=` — 초대 코드 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `inviteCd` | string(8) | Y |  |
| Response `data` | `inviteTypeCd`, `inviterNm`, `expireDt` |  |  | 초대자 이름만 표시 |

**처리 순서 (Service)**
1. `_000015` 조회 → 없음·만료·사용됨 `4040`

### 3.5 `POST /api/android/dawon/aut/sgn/reg/010000` — 가입

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `verifyToken` | string | Y | 휴대전화 인증 토큰 |
|  | `email` | string(100) | Y |  |
|  | `password` | string(8~64) | Y | 로그에 남기지 않음 |
|  | `userNm` | string(50) | Y |  |
|  | `agrees[]` | `{ agreeTypeCd, agreeVer, agreeYn }` | Y | 필수 3개 `Y` 아니면 `4000` |
|  | `inviteCd`, `inviteFriendYn` | string | N |  |
|  | `device` | `{ deviceTypeCd, deviceUuid, deviceNm, osNm, appVer, pushToken }` | Y |  |
| Response `data` | `accessToken`, `refreshToken`, `user{ userNm, friendCd }` |  |  | WEB은 `refreshToken`을 쿠키로 |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000007` 인증 토큰 잠금 조회 → 없음·만료·사용됨 `4010` → `_000008` 사용 처리
2. `_000006` 이메일 중복 → `4090`
3. `_000009` 같은 번호 회원 잠금 조회 → 있으면 `_000010` 번호 해제 + `_000018` 기존 회원 알림(`NOTICE_TYPE_CD='AUTH'`)
4. `idGenerator`로 `USER_ID`(15자리) 채번, `hashPassword` → `FRIEND_CD` 생성 후 `_000019` 중복이면 다시 생성 → `_000011` 회원 등록(`EMAIL_ENC`·`EMAIL_HASH`·`MOBILE_ENC`·`MOBILE_HASH`·`MOBILE_VERIFY_DT`)
5. `_000012` 약관 동의 등록(항목별 1행) → `_000013` 비밀번호 이력(`JOIN`, 기기·IP 암호문)
6. 초대 코드가 있으면 `_000015` 잠금 조회 → `_000016` `JOINED` 처리 → `FRIEND`이고 `inviteFriendYn='Y'`면 `_000017` 친구 두 행 `ACCEPTED`(경로 `INVITE`) → `_000018` 초대자 알림
7. `_000014` 세션 등록(Refresh 해시, 90일) → JWT 발급
8. 커밋 후 `notice:new`, 친구 성립 시 `friend:accepted` 발신

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_AUTH_SMS` | SELECT, INSERT, UPDATE | 번호는 해시만 |
| `TB_USER` | SELECT, INSERT, UPDATE | `*_ENC`·`*_HASH`, `MOBILE_RELEASE_DT` |
| `TB_USER_AGREE` | INSERT |  |
| `TB_USER_PWD_HIST` | INSERT | `JOIN` |
| `TB_USER_SESSION` | INSERT |  |
| `TB_USER_INVITE` | SELECT, UPDATE |  |
| `TB_USER_FRIEND` | INSERT | 두 행 모델 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='AUTH'`·`FRIEND` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 가입 커밋 후 (번호 해제된 기존 회원·초대자) |
| 발신(BE) | `friend:accepted` | 양쪽 `user:{USER_ID}` | `{ userId, friendUserId }` | 초대 친구 자동 성립 커밋 후 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/10·11` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_AUT_SGN_REG_010000` → `A_Dawon_AUT_SGN_REG_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `App/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/App/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | 약관 버전 확인·다시 동의, 필수 약관 미게시 때 가입 중지(D-61)를 APP 개발 때 같은 규칙으로 적용 (`W_Dawon_AUT_SGN_REG_010000` §1·§3.6 참조). 이번에는 코드·Query 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_AUT_SGN_REG_010000` | Claude Code |
| 2027-01-01 | 개발 | BE(API 7개)와 화면 개발 완료. 작은 화면에 맞춰 3단계를 4단계(약관 → 휴대전화 → 이메일·이름 → 비밀번호)로 나눔. 이메일 중복은 "다음"을 누를 때 확인. 약관 버전·본문 API `/terms`·`/terms/view`는 WEB과 같음(D-61). 초대 링크로 앱이 열리는 기능은 9-2단계 (D-72) | Claude Code |
