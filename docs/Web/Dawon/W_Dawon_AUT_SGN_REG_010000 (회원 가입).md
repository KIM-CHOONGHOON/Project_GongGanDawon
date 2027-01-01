# W_Dawon_AUT_SGN_REG_010000 (회원 가입)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_AUT_SGN_REG_010000` · 대응 관리자 `W_Dawon_AUT_SGN_REG_510000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 인증(`AUT`) > 회원 가입(`SGN`) > 등록(`REG`) |
| 일련번호 | `010000` (Root 01 — 대분류 `AUT` 단위 채번) |
| 대응 APP | `A_Dawon_AUT_SGN_REG_010000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_AUT_SGN_REG_510000` 가입·인증 현황 |
| 상위 화면 | – |
| 주 사용자 | 미가입자 |
| 진입 | 홈페이지 헤더 "회원 가입" 버튼, 화면 주소 직접 입력, 초대 링크(`/i/{초대코드}` → 화면 주소 `?inviteCd=`) |
| 이동 화면 | 가입 완료 → "시작하기" → 회원 홈(`W_Dawon_HOM_MYP_DSH_020000`) (2026-12-21 변경: 공간톡 친구 탭은 별도 앱 `Web/Dawon`). 이미 가입한 사람은 `W_Dawon_AUT_LGN_DTL_020000`. 닫기 → 이전 화면(주소로 바로 들어왔으면 공간다원 홈) |
| 화면 경로 | `/web/dawon/aut/sgn/reg/010000` |
| 접근 권한 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §2·§3·§4·§8, `11_FRIEND_CHAT.md` §3 |
| 목적 | 약관 동의 → 휴대전화 인증 → 이메일·비밀번호·이름 입력으로 가입하고, 바로 로그인 상태로 진입 |

**화면 구성 (모달 480px — 공간다원 홈을 배경으로 띄움, 공통 Modal의 왼쪽 위 로고 24px·제목·닫기, 딤 클릭으로는 닫지 않음. 단계 표시 1·2·3)**

| 영역 | 구성 |
|---|---|
| 단계 표시 | 약관 → 휴대전화 인증 → 계정 정보 |
| 1 약관 동의 | 전체 동의 + 필수 3(`TERMS`·`PRIVACY`·`AGE14`)·선택 1(`MARKETING`). 필수 3개를 모두 체크해야 "다음" 활성. "보기"는 가입 창 위에 약관 창(720px, "닫기"·"동의하기")을 겹쳐 열어 입력하던 내용을 그대로 둡니다. `AGE14`는 문서가 없어 "보기"가 없고, 게시하지 않은 선택 약관은 목록에서 뺍니다. 약관 버전은 3.6에서 받습니다(2027-01-01, D-61) |
| 2 휴대전화 인증 | 번호 입력 + "인증번호 받기" → 인증번호 6칸(붙여 넣기 가능, 6자리가 차면 자동 확인), 남은 시간 `mm:ss`(1분 미만 `#FF5A5F`), "다시 받기"는 `resendAfterSec` 뒤 활성. 인증되면 번호 읽기 전용 + "인증되었습니다" |
| 3 계정 정보 | 이메일 + "중복 확인", 비밀번호(보기 전환, 규칙 충족 시 `#10B981`), 비밀번호 확인, 이름(50자). 초대 코드가 확인되면 초대 카드, 친구 초대면 "친구 되기" 체크(기본 켬). 중복 확인 통과·규칙 충족·일치·이름 입력 시 "가입하기" 활성 |
| 완료 | 마스코트(축하) 자리표시 + "가입을 환영합니다" + "시작하기" |
| 하단 (1~3단계) | "이미 계정이 있나요? 로그인" 링크 → `W_Dawon_AUT_LGN_DTL_020000` |

**동작 규칙**
- **약관 버전(D-61)**: 동의한 버전이 지금 시행 중인 버전과 다르면 `4090` `AUT_E_0019`로 거절하고, 화면은 1단계로 돌아가 새 약관을 다시 읽고 동의하게 합니다(휴대전화 인증은 유지). 필수 약관이 게시되지 않았으면 문자 발송과 가입을 모두 막습니다(`AUT_E_0020`)
- 휴대전화 인증 시간(10분)이 지나 가입이 거절되면 화면은 2단계로 돌아갑니다
- 가입이 끝나면 화면이 `/refresh`를 불러 로그인 상태와 허용 화면을 바로 받습니다
- 오류 문구는 `TB_MESSAGE_MASTER`에서 읽고 `data.detailCd`는 메시지 코드입니다(2027-01-01, D-61)
- 이메일은 소문자로 정규화하고 형식만 검사합니다(인증 메일 없음, D-10)
- 비밀번호 8~64자, 영문·숫자 포함, 이메일·휴대전화와 같은 문자열 금지. FE와 BE 모두 검사
- **번호 재사용**: 이미 다른 계정이 쓰는 번호로 인증에 성공하면 기존 계정의 번호를 해제(`MOBILE_RELEASE_DT` 기록)하고 기존 회원에게 알림을 남긴 뒤 가입을 허용합니다. 기존 회원은 다음 로그인 때 번호 재인증을 합니다
- 기존 회원 안내는 현재 알림(`TB_NOTICE_MSG`)·푸시로만 보냅니다. 이메일 안내는 메일 어댑터 확정 후 추가합니다(미결)
- 가입하면 `USER_STS_CD = ACTIVE`, 친구 코드(`FRIEND_CD`, 8자리)를 발급합니다
- 초대 유형 `GROUP`·`PARTNER`·`COMPANY`는 초대를 `JOINED`로만 처리하고 초대자에게 "가입했어요" 알림을 보냅니다. 소속 등록·본인 수락은 후속 수정 F-07·F-10 화면에서 처리합니다
- 이메일·휴대전화·비밀번호 원문은 DB·로그에 남기지 않습니다(`common/crypto.js`만 사용)
- WEB은 기기 유형을 서버가 `PC`로 고정합니다. Refresh 토큰은 `HttpOnly`·`Secure`·`SameSite=Strict` 쿠키로 내려 줍니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_AUT_SGN_REG_010000` | `Web/Dawon/src/pages/user/aut/W_Dawon_AUT_SGN_REG_010000.jsx` |
| BE | `W_Dawon_AUT_SGN_REG_010000` | – |
| Route | `Route_W_Dawon_AUT_SGN_REG_010000` | `backend/src/routes/web/user/dawon/aut/Route_W_Dawon_AUT_SGN_REG_010000.js` |
| Service | `Service_W_Dawon_AUT_SGN_REG_010000` | `backend/src/services/web/user/dawon/aut/Service_W_Dawon_AUT_SGN_REG_010000.js` |
| Query 파일 | `Query_W_Dawon_AUT_SGN_REG_010000` | `backend/src/queries/web/user/dawon/aut/Query_W_Dawon_AUT_SGN_REG_010000.js` |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000001` | 번호별 당일 발송 건수 (MOBILE_HASH·용도) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000002` | IP별 당일 발송 건수 (REQ_IP_HASH) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000003` | 인증번호 등록 (CODE_HASH, 3분 만료) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000004` | 인증 대상 잠금 조회 (인증ID·용도, 만료·인증 완료 여부, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000005` | 입력 시도·인증 성공 갱신 (TRY_CNT, VERIFY_DT, VERIFY_TOKEN_HASH) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000006` | 이메일 중복 확인 (EMAIL_HASH) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000007` | 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000008` | 인증 토큰 사용 처리 (USED_YN) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000009` | 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000010` | 기존 회원 번호 해제 (MOBILE_ENC·MOBILE_HASH NULL, MOBILE_RELEASE_DT) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000011` | 회원 등록 |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000012` | 약관 동의 등록 |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000013` | 비밀번호 이력 등록 (JOIN, 기기·IP 암호문) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000014` | 로그인 세션 등록 |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000015` | 초대 코드 조회 (유효 여부·초대자 이름, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000016` | 초대 가입 처리 (JOINED, 가입 회원번호) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000017` | 친구 관계 두 행 등록 (초대 친구 자동 수락) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000018` | 알림 등록 (번호 해제 안내·초대자 가입 안내) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000019` | 친구 코드 중복 확인 (FRIEND_CD) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000020` | 인증번호 무효화 (발송 실패 시 EXPIRE_DT 현재로, 2026-12-23 추가) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000021` | 가입에 쓰는 약관 버전 (종류·버전·상태·시행일·원본 파일, 2027-01-01 추가) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000022` | 그룹 초대 확인 (초대한 사람이 아직 그룹장·관리자인지, 2027-01-01 D-64) (2027-01-01 추가) |
| Query | `Query_W_Dawon_AUT_SGN_REG_010000_000023` | 그룹 가입 요청 등록 (가입한 회원이 받은 초대에서 수락, 2027-01-01 D-64) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/web/dawon/aut/sgn/reg/010000/sms` — 인증번호 발송

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `purposeCd` | string | Y | `JOIN` 고정 |
|  | `mobileNo` | string | Y | 숫자만 또는 `010-0000-0000` (서버가 정규화). 저장하지 않고 해시만 사용 |
| Response `data` | `smsAuthId`, `expireSec`, `resendAfterSec` |  |  | `expireSec` = 180, `resendAfterSec` = 60 |

**처리 순서 (Service, 단일 트랜잭션)**
1. `common/crypto.js` `mobileHash(mobileNo)`·`ipHash(ip)` → 번호 해시, 요청 IP 해시 계산
2. `_000001` 직전 발송 60초 이내 → `4000`(`AUT_E_0009`, `waitSec`) · 번호별 당일 5회 이상 또는 `_000002` IP별 당일 20회 이상 → `4000`(`AUT_E_0010`)
3. `JOIN`은 이미 가입된 번호여도 발송합니다(번호 재사용 처리). 응답에 기존 가입 여부를 넣지 않습니다(가입 여부 노출 방지)
4. 6자리 난수(`randomCode6`) → `CODE_HASH` = HMAC-SHA256(`USER_DATA_HASH_KEY`, 인증ID + 인증번호, `smsCodeHash`) → `_000003` 등록(IP는 `encrypt`로 `REQ_IP_ENC`) → 커밋
5. 커밋 후 공통 어댑터 `common/sms/smsSender.js`(알리고)로 "[공간다원] 인증번호 123456 (3분 이내 입력)" 발송(`SMS_TEST_MODE=Y`면 알리고 테스트 모드). 발송 실패 시 `_000020`으로 해당 행 `EXPIRE_DT`를 현재로 바꿔 무효화하고 `5000`(`AUT_E_0011`) "잠시 후 다시 시도" 안내

### 3.2 `POST /api/web/dawon/aut/sgn/reg/010000/sms/verify` — 인증번호 확인 → 인증 토큰

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `smsAuthId` | string | Y |  |
|  | `code` | string(6) | Y |  |
| Response `data` | `verifyToken`, `expireSec` |  |  | 인증 토큰 10분, 1회용 (원문은 응답에만, DB에는 해시) |

**처리 순서 (Service)**
1. `_000004` 인증 대상 잠금 조회(인증ID·용도 `JOIN`) → 없음·만료·이미 인증됨 `4040`(`AUT_E_0012`), 시도 5회 이상 `4030`(`AUT_E_0013`)
2. 코드 해시 비교(시간 차이 없는 비교) 실패 → `_000005` 시도 횟수 +1 후 커밋, `4000`(`AUT_E_0014`, `data.remainCnt` 남은 횟수)
3. 성공 → 256비트 토큰(base64url) 발급, `_000005`로 `VERIFY_DT`·`VERIFY_TOKEN_HASH`(HMAC-SHA256) 저장. 원문 토큰은 응답에만

### 3.3 `POST /api/web/dawon/aut/sgn/reg/010000/check` — 이메일 중복 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `email` | string | Y |  |
| Response `data` | `availableYn` |  |  |  |

**처리 순서 (Service)**
1. 이메일 소문자 정규화·형식 검사(100자) → `emailHash(email)` → `_000006` 조회. 요청 한도 IP당 분당 20회(`common/rateLimit.js`, 넘으면 `4000` `RATE_LIMIT`)

### 3.4 `GET /api/web/dawon/aut/sgn/reg/010000/invite?inviteCd=` — 초대 코드 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `inviteCd` | string(8) | Y |  |
| Response `data` | `inviteTypeCd`, `inviterNm`, `expireDt` |  |  | 초대자 이름만 표시 |

**처리 순서 (Service)**
1. 초대 코드 형식(영문 대문자·숫자 8자리) 확인 → `_000015` 조회 → 없음·만료·사용됨 `4040`(`AUT_E_0015`). 요청 한도 IP당 분당 20회

### 3.5 `POST /api/web/dawon/aut/sgn/reg/010000` — 가입

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `verifyToken` | string | Y | 휴대전화 인증 토큰 |
|  | `mobileNo` | string | Y | 인증한 휴대전화 번호 (2026-12-23 추가 — 토큰 행에는 번호 해시만 있어 `MOBILE_ENC`를 만들려면 원문이 필요. 서버가 토큰의 `MOBILE_HASH`와 같은지 확인) |
|  | `email` | string(100) | Y |  |
|  | `password` | string(8~64) | Y | 로그에 남기지 않음 |
|  | `userNm` | string(50) | Y |  |
|  | `agrees[]` | `{ agreeTypeCd, agreeVer, agreeYn }` | Y | 필수 3개 `Y` 아니면 `4000`(`AUT_E_0008`). `agreeVer`는 3.6에서 받은 버전(`AGE14`는 생략) |
|  | `inviteCd`, `inviteFriendYn` | string | N |  |
|  | `device` | `{ deviceTypeCd, deviceUuid, deviceNm, osNm, appVer, pushToken }` | Y |  |
| Response `data` | `accessToken`, `user{ userNm, friendCd }`, `friendYn` |  |  | WEB은 Refresh 토큰을 응답 본문 대신 쿠키 `dw_rt`(`HttpOnly`·`SameSite=Strict`·`Path=/api`, 운영 `Secure`, 90일)로만 내려 줍니다 |

**처리 순서 (Service, 단일 트랜잭션)**
0. (Route) 입력 검사: 이메일 형식, 휴대전화 `01X` 10~11자리, 비밀번호 규칙(화면과 같음), 이름 1~50자, 필수 약관 3개 `Y`, 기기 UUID 형식 → `4000`. 기기 유형은 `PC`로 고정. 요청 한도 IP당 분당 10회. `_000021`로 약관 버전 확인(`AUT_E_0019`·`AUT_E_0020`)과 `hashPassword`(Argon2id + `PWD_PEPPER`)는 트랜잭션 밖에서 처리
1. `_000007` 인증 토큰 잠금 조회(미사용·인증 후 10분 이내) → 없음·만료·사용됨 또는 `mobileHash(mobileNo)` 불일치 `4010`(`AUT_E_0016`) → `_000008` 사용 처리
2. `_000006` 이메일 중복 → `4090`(`AUT_E_0017`)
3. `idGenerator`로 `USER_ID`(15자리) 채번 → `_000009` 같은 번호 회원 잠금 조회 → 있으면 `_000010` 번호 해제 + `_000018` 기존 회원 알림(`NOTICE_TYPE_CD='AUTH'`, 이동 화면 `W_Dawon_AUT_LGN_UPD_020100`)
4. 초대 코드가 있으면 `_000015` 잠금 조회(유효하지 않으면 초대 없이 가입) → `FRIEND_CD` 생성 후 `_000019` 중복이면 다시 생성(최대 5회) → `_000011` 회원 등록(`EMAIL_ENC`·`EMAIL_HASH`·`MOBILE_ENC`·`MOBILE_HASH`·`MOBILE_VERIFY_DT`=토큰 인증일시, `ACTIVE`·`USER`·`GENERAL`)
5. `_000012` 약관 동의 등록(항목별 1행, 최대 4행). 버전은 화면 값이 아니라 서버가 확인한 시행 중인 버전, 게시하지 않은 선택 약관은 남기지 않음
6. 초대가 있으면 `_000016` `JOINED` 처리 → `FRIEND`이고 `inviteFriendYn='Y'`면 `_000017` 친구 두 행 `ACCEPTED`(경로 `INVITE`) → `_000018` 초대자 알림
7. `_000014` 세션 등록(Refresh 해시, 90일) → `_000013` 비밀번호 이력(`JOIN`, 세션ID·기기·IP 암호문 — 세션 FK 때문에 세션 뒤에 등록) → Access JWT 30분 발급(`common/auth.js`, `sub`=회원번호·`sid`=세션ID·`role`)
8. 동시 가입으로 이메일·휴대전화·친구 코드 유니크 키가 겹치면 `4090`(`AUT_E_0018`)
9. 커밋 후 `notice:new` 발신(2027-01-01, D-60). 친구 성립 시 `friend:accepted`는 친구 기능 때 추가

### 3.6 `GET /api/web/dawon/aut/sgn/reg/010000/terms` — 지금 동의받는 약관 버전 (2027-01-01)

- Response `joinOpenYn`(필수 약관이 모두 있으면 `Y`), `terms[]`: `agreeTypeCd`, `agreeVer`, `draftYn`. 요청 한도 IP당 1분 60회

### 3.7 `GET /api/web/dawon/aut/sgn/reg/010000/terms/view?agreeTypeCd=` — 약관 본문 (2027-01-01)

- `agreeTypeCd`: `TERMS`·`PRIVACY`·`MARKETING`. Response `agreeVer`, `draftYn`, `effectDt`, `html`. 없으면 `4040` `HOM_E_0001`. 변환은 공통 `common/terms.js`

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_AUTH_SMS` | SELECT, INSERT, UPDATE | 번호는 해시만 |
| `TB_USER` | SELECT, INSERT, UPDATE | `*_ENC`·`*_HASH`, `MOBILE_RELEASE_DT` |
| `TB_USER_AGREE` | INSERT |  |
| `TB_TERMS` | SELECT | 시행 중인 약관 버전 (D-61) |
| `TB_MESSAGE_MASTER` | SELECT | 안내 문구 |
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
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_Dawon_AUT_SGN_REG_010000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_AUT_SGN_REG_010000` → `W_Dawon_AUT_SGN_REG_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2026-12-23 | 수정 | Backend 작성 완료: 3.3 이메일 중복 확인·3.4 초대 코드 확인·3.5 가입(Query `_000006`~`_000019`). 3.5 요청에 `mobileNo` 추가, 처리 순서 보정(비밀번호 이력은 세션 뒤). 공통 인프라 `common/crypto.js`(이메일 해시·Argon2id·Refresh 토큰·친구 코드), `common/auth.js`(Access JWT·Refresh 쿠키) 신규, `common/rateLimit.js`(메모리 요청 한도) 신규, `common/idGenerator.js`(`TB_USER`·`TB_USER_AGREE`·`TB_USER_PWD_HIST`·`TB_USER_SESSION`·`TB_NOTICE_MSG`). 패키지 `@node-rs/argon2`·`jsonwebtoken`. 화면: 가입 요청에 `mobileNo`, 입력칸 높이 CSS 수정(`.field > .input`). 소켓 알림은 미구현 | Claude Code |
| 2026-12-23 | 수정 | Backend 일부 작성: 3.1 인증번호 발송·3.2 인증번호 확인(Route·Service·Query `_000001`~`_000005`), Query `_000020` 인증번호 무효화 신규 채번, `_000004` 조회 기준을 인증ID로 보정, 인증번호·토큰 해시를 HMAC-SHA256으로 변경. 공통 인프라 `common/crypto.js`(AES-256-GCM·인증번호·토큰), `common/idGenerator.js`(`TB_AUTH_SMS`), `common/sms/smsSender.js`(테스트 모드 `SMS_TEST_MODE`) 수정. 3.3~3.5는 미작성 | Claude Code |
| 2026-12-21 | 수정 | 화면 작성(Frontend): 가운데 카드 페이지 → 모달로 변경, 헤더 "회원 가입" 버튼으로 진입, 가입 후 이동 화면을 회원 홈으로 변경. 파일 `Web/Dawon/src/pages/user/aut/W_Dawon_AUT_SGN_REG_010000.jsx`·`.module.css`, `Web/Dawon/src/api/W_Dawon_AUT_SGN_REG_010000.api.js`. Backend(Route·Service·Query)는 미작성 | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 번호가 해제된 회원과 초대한 회원에게 커밋 뒤 `notice:new` 발신. `friend:accepted`는 친구 기능 때 추가. API·Query 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | 약관 연결(D-61): 약관 보기 창, 시행 중인 버전 확인과 다시 동의, 필수 약관 미게시 때 가입 중지, API 2개(`/terms`·`/terms/view`)·Query `_000021` 신규. 서버 문구를 공통 메시지로 이전(`data.detailCd`가 메시지 코드로 바뀜). 가입 직후 로그인 상태가 화면에 반영되지 않던 문제와 인증 시간이 지났을 때 되돌아갈 수 없던 문제 수정 | Claude Code |
| 2027-01-01 | 수정 | D-64: 초대한 사람을 대화명으로 표시, 그룹 초대로 가입하면 그룹 가입 요청 자동 등록(Query `_000022`·`_000023` 신규), 초대 친구 자동 성립 때 `friend:accepted` 발신 | Claude Code |
