# 10. 회원 가입 · 로그인 · 개인정보 암호화 · 비밀번호 이력

> 설계서 v1.1 · 2026-12-20 · 목차: [README.md](README.md) · 결정 D-08 ~ D-13, D-19
> 대상 화면: `AUT` 대분류(가입·로그인·기기), `MBR_INV`(초대) — 친구·대화방은 [11_FRIEND_CHAT.md](11_FRIEND_CHAT.md)

## 1. 요구사항 정리

| No | 요구사항 | 설계 반영 |
|---|---|---|
| A-1 | 앱스토어에서 설치한 뒤 직접 가입 | 가입 화면 `*_AUT_SGN_REG_010000` |
| A-2 | 먼저 가입한 회원의 초대로 가입 유도, 안내는 문자 | 초대 코드 `TB_USER_INVITE` + **초대한 회원 휴대폰의 문자앱**으로 발송(§8) |
| A-3 | 이메일을 ID로 사용, 비밀번호는 본인이 입력 | 이메일 = 로그인 ID. 비밀번호 Argon2id 일방향 해시 |
| A-4 | 가입 시 휴대전화 인증, 인증에 성공해야 번호 등록 | SMS 인증번호 `TB_AUTH_SMS` |
| A-5 | 회원번호는 내부 일련번호 | `USER_ID` = **15자리 숫자, 왼쪽 0 패딩**, `000000000000001`부터(§2) |
| A-6 | 중복 = 휴대전화번호, 이메일 | 검색용 해시 `MOBILE_HASH`·`EMAIL_HASH` 유니크 키 |
| A-7 | 1인 최대 4대 로그인(PC·태블릿·휴대전화 2대), 항상 로그인 유지 | `TB_USER_SESSION`, Refresh 토큰 교체·연장(§7) |
| A-8 | 전화번호·이메일·비밀번호 암호화 | 전화·이메일 AES-256-GCM + HMAC 해시, 비밀번호 Argon2id(§4) |
| A-9 | 비밀번호 변경 이력(변경 일시, 변경 기기 등) | `TB_USER_PWD_HIST`(§6) |

## 2. 회원번호 (`TB_USER.USER_ID`)

| 항목 | 규칙 |
|---|---|
| 형식 | `CHAR(15)`, **숫자 15자리, 왼쪽 0 패딩, 접두사 없음** — 첫 회원 `000000000000001` |
| 채번 | 공통 인프라 `idGenerator`가 가입 트랜잭션 안에서 `SELECT MAX(USER_ID) ... FOR UPDATE` → +1 → 15자리 패딩 |
| 검증 | DDL `CHECK (USER_ID REGEXP '^[0-9]{15}$')` |
| 참조 컬럼 | 회원을 가리키는 모든 컬럼(`*_USER_ID` FK, 예: `RCV_USER_ID`, `DRIVER_USER_ID`)을 `CHAR(15)`로 맞춤. 감사 컬럼 `REG_USER_ID`·`MOD_USER_ID`는 `VARCHAR(20)` 유지(`SYSTEM` 기록용) |
| 노출 | 회원번호는 내부 식별자입니다. 화면에는 이름·마스킹 연락처를 보여 주고 회원번호를 보여 주지 않습니다 |
| 다른 PK | 다른 테이블의 PK는 기존 규칙(접두사 + 제로패딩)을 유지합니다. 회원번호만 접두사가 없는 예외입니다 |
| 1:1 방 키 | `TB_CHAT_ROOM.DIRECT_KEY` = 작은 회원번호 + `_` + 큰 회원번호 → 길이 31, 컬럼을 `VARCHAR(31)`로 확대 |

## 3. 가입 흐름

```mermaid
sequenceDiagram
    participant U as 사용자(앱)
    participant BE as 서버
    participant SMS as 문자 발송(알리고)
    U->>BE: ① 약관 동의 + 휴대전화번호
    BE->>BE: 번호 정규화 → MOBILE_HASH, 발송 한도 확인
    BE->>SMS: ② 인증번호 6자리 발송 (TB_AUTH_SMS: CODE_HASH, 3분)
    U->>BE: ③ 인증번호 입력
    BE-->>U: ④ 인증 토큰(10분, 1회용)
    U->>BE: ⑤ 이메일·비밀번호·이름 + 인증 토큰 (+ 초대 코드)
    BE->>BE: EMAIL_HASH·MOBILE_HASH 중복 확인 → USER_ID 채번 → 암호화 저장
    BE->>BE: 약관 동의 이력·비밀번호 이력(JOIN)·세션 등록, 초대 처리(친구 자동 수락 확인)
    BE-->>U: ⑥ Access·Refresh 토큰 (바로 로그인)
```

| 항목 | 규칙 |
|---|---|
| 약관 동의 (`TB_USER_AGREE`) | 필수: 이용약관 `TERMS`, 개인정보 수집·이용 `PRIVACY`, 만 14세 이상 `AGE14` / 선택: 마케팅 수신 `MARKETING`. 약관 버전과 동의 일시를 저장. 원문은 `15_COMMON_POLICY.md` §2(워드 원본, 푸터 "약관 조회") |
| 인증번호 | 6자리, 유효 3분, 입력 5회 실패 시 무효. 서버에는 `CODE_HASH`만 저장(HMAC-SHA256, 2026-12-23 — 6자리는 경우의 수가 적어 비밀 키 없는 해시는 역산됨) |
| 발송 한도 | 같은 번호 하루 5회, 같은 IP 하루 20회, 재발송 60초 간격 (문자 폭탄·요금 공격 방지) |
| 인증 토큰 | 인증에 성공하면 10분 유효한 1회용 토큰을 발급합니다. 가입 API는 이 토큰이 있어야 번호를 등록합니다 |
| 이메일 | 형식 검사 후 소문자로 정규화합니다. 이메일 인증 메일은 보내지 않습니다(D-10) |
| 비밀번호 | 8~64자, 영문과 숫자 포함, 이메일·휴대전화와 같은 문자열 금지 |
| **번호 재사용** | 이미 가입된 휴대전화로 새 사람이 인증에 성공하면 → 기존 계정의 `MOBILE_ENC`·`MOBILE_HASH`를 NULL로 바꾸고 `MOBILE_RELEASE_DT`를 기록한 뒤, 기존 회원에게 알림·푸시로 안내하고 새 가입을 허용합니다(이메일 안내는 메일 어댑터 확정 후). 기존 계정은 다음 로그인 때 번호 재인증을 요구합니다 |
| 상태 | 가입 즉시 `USER_STS_CD = ACTIVE`. **미가입자를 회원으로 미리 등록하는 `INVITED` 상태는 폐지**합니다(코드는 `USE_YN = 'N'`) |

### 3.1 문자 발송 — 알리고 (D-19)

| 항목 | 규칙 |
|---|---|
| 업체 | **알리고(Aligo)**. 인증번호 문자(가입·이메일 찾기·비밀번호 재설정·휴대전화 변경)에만 사용 |
| 호출 위치 | 공통 인프라 `common/sms/smsSender.js` 안에서만 호출합니다. Service는 `send(mobile, message)`만 부르고 업체 API를 직접 부르지 않습니다 |
| 비밀 값 | `SMS_PROVIDER=ALIGO`, `SMS_API_KEY`(API 키), `SMS_USER_ID`(알리고 계정 ID), `SMS_SENDER_NO`(발신번호) — `.env`에만 저장 |
| 발신번호 | 회사 대표번호를 알리고에 **사전 등록**해야 발송됩니다(전기통신사업법 발신번호 사전 등록) |
| 발송 서버 IP | 알리고는 등록된 IP의 요청만 받으므로 운영 서버의 고정 출구 IP를 등록합니다 |
| 메시지 | 단문(90바이트 이내). 예: "[공간다원] 인증번호 123456 (3분 이내 입력)" |
| 개발·테스트 | 개발 환경은 알리고 테스트 모드로 실제 발송하지 않습니다(`.env` `SMS_TEST_MODE=Y` → `testmode_yn=Y`, 2026-12-23). 실제 수신 확인이 필요하면 `N` |
| 발송 실패 | `TB_AUTH_SMS` 행의 `EXPIRE_DT`를 현재로 바꿔 무효화하고 "잠시 후 다시 시도"를 안내합니다. 로그에는 번호를 마스킹해 남깁니다 |
| 발송 시점 | DB 커밋 후 발송합니다 |
| 개인정보 처리 위탁 | 인증 문자를 보내려면 휴대전화 번호가 알리고에 전달됩니다. 개인정보 처리방침의 수탁자와 가입 약관 `PRIVACY` 문구에 알리고(문자 발송)를 적습니다(운영·법무 확인) |
| 초대 문자 | 초대(§8)는 회원 휴대폰의 문자앱으로 보내며 알리고를 쓰지 않습니다 |
| 확인 사항 | API 매개변수·테스트 모드 이름은 구현할 때 알리고 공식 문서로 다시 확인합니다 |

## 4. 개인정보 암호화

### 4.1 방식

| 정보 | 방식 | 저장 컬럼 | 비고 |
|---|---|---|---|
| 비밀번호 | **Argon2id** 일방향 해시 (memory 64MB, iterations 3, parallelism 1, 회원별 솔트 + 서버 비밀값 `PWD_PEPPER`) | `TB_USER.PWD_HASH` | 복호화 불가. 개인정보 보호법 안전성 확보조치 기준상 필수 |
| 이메일 | **AES-256-GCM** 양방향 암호화 + **HMAC-SHA256** 검색 해시 | `EMAIL_ENC`, `EMAIL_HASH` | 정규화(소문자·공백 제거) 후 해시 |
| 휴대전화 | 같음 | `MOBILE_ENC`, `MOBILE_HASH` | 정규화(숫자만, `010…`) 후 해시 |
| 접속 IP | AES-256-GCM | 세션·비밀번호 이력의 `*_IP_ENC` | IP도 개인정보로 취급 |
| 인증번호·토큰 | SHA-256 해시 (휴대전화 인증번호·인증 토큰은 HMAC-SHA256, 2026-12-23) | `CODE_HASH`, `VERIFY_TOKEN_HASH`, `REFRESH_HASH` 등 | 원문 미저장 |

- 이름(`USER_NM`)은 암호화하지 않습니다. 검색과 표시에 필요하고, 요구 범위(전화·이메일·비밀번호)에 포함되지 않습니다.
- 매장 대표번호(`TB_DLV_PARTNER.TEL_NO`, `TB_DLV_COMPANY.TEL_NO`)는 사업장 정보라 암호화 대상에서 제외합니다(D-12).

### 4.2 공통 인프라 `backend/src/common/crypto.js`

| 함수 | 용도 |
|---|---|
| `encrypt(plain)` / `decrypt(cipher)` | AES-256-GCM. 결과 = `v{키버전}:{IV}:{태그}:{암호문}` (Base64) |
| `blindHash(type, value)` | 정규화 후 HMAC-SHA256 (64자 hex). `type` = `EMAIL` / `MOBILE` |
| `hashPassword(pw)` / `verifyPassword(pw, hash)` | Argon2id. 검증 성공 시 이전 형식(bcrypt)이면 재해시 필요 여부 반환 |
| `mask(type, value)` | `010-****-5678`, `ab***@gmail.com`, IP `211.234.*.*` (`type` = `EMAIL` / `MOBILE` / `IP`) |

- 암호화·복호화·해시는 **이 모듈에서만** 합니다. Service·Query 파일에서 직접 암호 함수를 쓰지 않습니다.
- 키는 `.env`의 `USER_DATA_ENC_KEY`(32바이트, 암호화), `USER_DATA_HASH_KEY`(검색 해시), `PWD_PEPPER`(비밀번호)로 관리합니다. 운영 환경은 클라우드 KMS 보관을 권장합니다. **코드·문서·로그에 키를 기재하지 않습니다.**
- 키 교체: `ENC_KEY_VER`를 올리고 배치로 다시 암호화합니다(연 1회 권장). 검색 해시 키는 바꾸면 전체 재계산이 필요하므로 유출 시에만 교체합니다.

### 4.3 조회·검색·표시 규칙

| 상황 | 규칙 |
|---|---|
| 로그인 | 입력 이메일 → `EMAIL_HASH` 조회 → `verifyPassword` |
| 중복 확인·회원 찾기(휴대전화) | `MOBILE_HASH = ?` 또는 `IN (...)` (해시 목록은 서버가 계산) |
| 관리자 검색 | 이름은 부분 검색, 전화·이메일은 **전체 값 일치 검색만 가능**(해시 비교). 부분 검색(LIKE)은 불가 |
| 화면 표시 | 본인 화면은 복호화한 전체 값, 다른 회원·관리자 화면은 마스킹 값 |
| 응답 | Query는 암호문을 가져오고, Service가 `decrypt` → `mask` 후 응답합니다. 마스킹 전 값을 관리자 응답에 넣지 않습니다 |
| 로그 | 공통 로거가 이메일·전화 패턴을 마스킹합니다. 요청 본문의 `password`·`pwd` 필드는 기록하지 않습니다 |
| 백업 | 백업본에는 암호문만 남습니다. 키는 백업과 분리해 보관합니다 |
| AI 분석 | 문구 분석(`05_DLV_PARSER.md`)에는 전화·이메일을 보내지 않습니다(기존 원칙 유지) |

## 5. 비밀번호 정책

| 항목 | 규칙 |
|---|---|
| 형식 | 8~64자, 영문·숫자 포함 (특수문자 권장) |
| 로그인 실패 | 5회 연속 실패 시 10분 잠금(`LOCK_UNTIL_DT`), 성공 시 `LOGIN_FAIL_CNT = 0` |
| 재사용 금지 | **최근 3개** 비밀번호와 같으면 변경 거부 (`TB_USER_PWD_HIST.PWD_HASH`와 비교) |
| 변경 | 로그인 상태에서 현재 비밀번호 확인 후 변경 |
| 재설정 | 로그인 화면 "비밀번호 찾기" → 휴대전화 인증 → 새 비밀번호 |
| 변경 후 | 변경한 기기를 뺀 **모든 세션 `REVOKED`** → 각 기기에 `auth:logout`. 알림·푸시로 "비밀번호가 변경되었습니다(일시, 기기)" 안내(등록 이메일 안내는 메일 어댑터 확정 후 추가) |
| 관리자 | 관리자는 비밀번호를 정하거나 볼 수 없습니다. 계정 잠금 해제만 가능(사유 10~500자) |
| 알고리즘 갱신 | 기존 bcrypt 해시는 로그인 성공 시 Argon2id로 재해시하고 이력 `REHASH` 기록 |

## 6. 비밀번호 변경 이력 (`TB_USER_PWD_HIST`)

| 컬럼 | 내용 |
|---|---|
| `PWD_HIST_ID` | `PH` + 10자리 |
| `USER_ID` | 회원번호 |
| `PWD_CHG_TYPE_CD` | `JOIN` 가입 / `CHANGE` 본인 변경 / `RESET` 휴대전화 인증 재설정 / `REHASH` 알고리즘 갱신 |
| `PWD_HASH` | 그 시점 해시 (재사용 금지 검사용, 1년 후 NULL 처리) |
| `CHG_DT` | 변경 일시 |
| `SESSION_ID` | 변경한 로그인 세션 (재설정은 NULL 가능) |
| `DEVICE_TYPE_CD`, `DEVICE_NM`, `OS_NM`, `APP_VER` | 변경 기기 유형·이름·운영체제·앱 버전 |
| `CHG_IP_ENC` | 변경 IP (암호화) |

| 항목 | 규칙 |
|---|---|
| 기록 시점 | 비밀번호를 저장하는 같은 트랜잭션에서 1건 등록 |
| 본인 조회 | 기기 관리 화면에서 최근 10건 (일시, 유형, 기기, IP 마스킹) |
| 관리자 조회 | `W_Dawon_AUT_LGN_UPD_520100`에서 일시·유형·기기만 조회. `PWD_HASH`는 조회하지 않음 |
| 보관 | `PWD_HASH`는 1년 뒤 NULL, 나머지 이력은 3년 보관 후 삭제 (배치) |

## 7. 로그인 · 기기 · 항상 로그인 유지

### 7.1 기기 한도 (D-09)

| 기기 유형 (`DEVICE_TYPE`) | 최대 | 판단 기준 |
|---|---|---|
| `PHONE` 휴대전화 | 2 | APP — iOS iPhone, Android 휴대전화 |
| `TABLET` 태블릿 | 1 | APP — iPadOS, Android 태블릿(화면 최소 변 600dp 이상) |
| `PC` | 1 | WEB (일반 사용자 영역) |
| **합계** | **4** | |

- 한도를 넘으면 로그인을 막지 않고 **"로그인된 기기 중 하나를 로그아웃하세요"** 목록을 보여 줍니다. 사용자가 고른 기기를 `REVOKED` 처리한 뒤 로그인을 완료합니다.
- 같은 기기에서 다시 로그인하면(`DEVICE_UUID` 같음) 기존 세션을 교체하고 한도를 차지하지 않습니다.
- WEB 관리자 영역 로그인은 PC 슬롯을 함께 씁니다.

### 7.2 토큰과 세션 (`TB_USER_SESSION`)

| 항목 | 규칙 |
|---|---|
| Access 토큰 | JWT 30분. 담는 값: `USER_ID`, `SESSION_ID`, `USER_ROLE_CD` (구현: `sub`·`sid`·`role`, HS256 `JWT_SECRET`, 2026-12-23) |
| WEB Refresh 쿠키 | 이름 `dw_rt`, `HttpOnly`·`SameSite=Strict`·`Path=/api`, 운영 `Secure`, 90일 (2026-12-23) |
| Refresh 토큰 | 임의 문자열 256비트, 서버에는 `REFRESH_HASH`만 저장. **쓸 때마다 새 토큰으로 교체하고 만료일을 90일 뒤로 연장** → 90일 안에 한 번이라도 쓰면 계속 로그인 |
| 재사용 감지 | 이미 교체된 Refresh가 다시 오면 탈취로 보고 그 세션을 `REVOKED` |
| `requireAuth` | JWT 검증 + 세션 `ACTIVE` 확인(1분 캐시) + 회원 `ACTIVE` 확인 |
| 소켓 | 연결 시 JWT 검증, 소켓을 `session:{SESSION_ID}` 방에도 넣어 강제 로그아웃 시 `auth:logout` 발신 |
| 푸시 | 세션마다 `PUSH_TOKEN`(APP은 FCM·APNs, WEB은 웹 푸시 구독 정보 — 배송 알림 D-49). 로그아웃하면 지움 |
| 세션 상태 (`SESSION_STS`) | `ACTIVE` / `LOGOUT`(본인) / `REVOKED`(강제·한도 초과·비밀번호 변경) / `EXPIRED` |

### 7.3 기록 자동 삭제 (2027-01-01, D-62)

`backend/src/batch/authCleanupBatch.js`가 매일 03:30에 지웁니다. 서버가 새벽에 꺼져 있었을 수 있어 시작하고 1분 뒤에도 한 번 실행합니다. 지운 기록은 되돌릴 수 없고, 로그에는 건수만 남깁니다.

| 기록 | 보관 기간 |
|---|---|
| 로그인 기록 `TB_USER_SESSION` | 끝난 날부터 1년 (90일 동안 쓰지 않은 로그인은 `EXPIRED`로 바꾼 뒤 1년) |
| 비밀번호 이력 `TB_USER_PWD_HIST` | 암호값 1년, 나머지 3년 |
| 인증번호 `TB_AUTH_SMS` | 90일 |
| 앱 링크 문자 이력 `TB_HOM_SMS_LOG` | 1년 |
| 알림 `TB_NOTICE_MSG` | 1년 (회원 화면에는 90일만 보임) |

- 기간을 바꾸면 개인정보처리방침과 이 표를 함께 바꿉니다.

## 8. 회원 초대 (`TB_USER_INVITE`)

| 항목 | 규칙 |
|---|---|
| 초대 코드 | 8자리 영문 대문자·숫자(혼동 문자 0·O·1·I 제외), 유효 7일 |
| 초대 유형 (`INVITE_TYPE`) | `FRIEND`(친구) / `GROUP`(회원 그룹) / `PARTNER`(거래처 직원) / `COMPANY`(업체 관리자·기사) — `REF_ID`에 대상 그룹·거래처·업체ID |
| 문자 발송 | 앱이 OS 문자앱(`sms:` 링크) 또는 공유창을 **초대한 회원의 휴대폰에서** 열고, 회원이 직접 보냅니다. 서버는 문자를 보내지 않습니다 |
| 저장 | **받는 사람 번호를 저장하지 않습니다.** 가입한 뒤에 `TB_USER.INVITE_ID`로 초대자를 기록합니다 |
| 가입 후 처리 | `FRIEND` → 초대자와 **친구 자동 성립**(가입자가 가입 화면에서 "친구 추가" 확인) / `GROUP`·`PARTNER`·`COMPANY` → 해당 소속 등록 요청이 생기고 본인 수락 시 확정. 소속 확정은 초대자가 가입 알림을 받은 뒤 그룹·거래처·기사 화면에서 추가(`REQUESTED`) → 가입자가 **받은 초대·소속 수락**(`*_MBR_INV_LST_020100`)에서 수락 (D-21) |
| 그룹 초대 가입 (2027-01-01, D-64) | 그룹 초대로 가입하면 서버가 **가입과 함께 그룹 가입 요청(`REQUESTED`)을 등록**하고, 가입자가 받은 초대에서 수락하면 확정됩니다. 초대한 사람이 따로 추가할 필요가 없습니다. 가입할 때 초대한 사람이 더 이상 그룹장·관리자가 아니거나 그룹이 삭제됐으면 요청을 만들지 않습니다 |
| 문구 예 | "[공간다원] 홍길동님이 공간톡에 초대했어요. 설치 후 초대코드 MK7Q2ANP 입력 → https://…/i/MK7Q2ANP" |
| 법적 기준 | 회원 개인이 지인에게 1:1로 보내는 문자이므로 광고성 정보 전송(정보통신망법 제50조)에 해당하지 않도록 **서버 대량 발송·자동 발송을 하지 않습니다**. 연락처 "전체 선택" 기능도 두지 않습니다(앱 마켓 정책) |

## 9. 화면 ID (3벌 규칙, 거래별 MD 작성 완료 — `PROGRAM_LIST.md` §5.8~5.10·§6.8~6.10)

| APP / WEB 일반 사용자 | 화면 | WEB 관리자 | 관리자 화면 |
|---|---|---|---|
| `A_Dawon_AUT_SGN_REG_010000` / `W_Dawon_AUT_SGN_REG_010000` | 회원 가입 (약관·휴대전화 인증) | `W_Dawon_AUT_SGN_REG_510000` | 가입·인증 현황 (인증 발송량·실패율, 번호 재사용 처리 이력) |
| `A_Dawon_AUT_LGN_DTL_020000` / `W_Dawon_AUT_LGN_DTL_020000` | 로그인 (기기 한도 초과 시 기기 선택) | `W_Dawon_AUT_LGN_DTL_520000` | 로그인 이력 조회·잠금 해제 |
| `A_Dawon_AUT_LGN_UPD_020100` / `W_Dawon_AUT_LGN_UPD_020100` | 이메일 찾기·비밀번호 변경·재설정 | `W_Dawon_AUT_LGN_UPD_520100` | 비밀번호 변경 이력 조회 |
| `A_Dawon_AUT_DEV_LST_030000` / `W_Dawon_AUT_DEV_LST_030000` | 로그인 기기 관리 + 비밀번호 변경 이력 | `W_Dawon_AUT_DEV_LST_530000` | 회원 기기 조회·강제 로그아웃 |
| `A_Dawon_MBR_INV_REG_020000` / `W_Dawon_MBR_INV_REG_020000` | 회원 초대 (초대 코드·문자 공유) | `W_Dawon_MBR_INV_REG_520000` | 초대 현황 (발급·가입 전환 건수) |
| `A_Dawon_MBR_INV_LST_020100` / `W_Dawon_MBR_INV_LST_020100` | 받은 초대·소속 수락 (그룹·업체·거래처, 2026-12-20 F-07·F-10) | `W_Dawon_MBR_INV_LST_520100` | 소속 수락 현황 (장기 대기 일괄 취소) |

- 가입·로그인·비밀번호 찾기 API는 로그인 전에 호출하므로 `requireAuth`를 적용하지 않고, 대신 요청 한도(IP·번호 기준)를 적용합니다.
- 관리자 변경 작업(잠금 해제, 강제 로그아웃)은 사유 10~500자 필수, 대상자 알림으로 기록합니다.

## 10. 데이터 변경 요약

| 대상 | 변경 |
|---|---|
| `TB_USER` | `USER_ID` `CHAR(15)` 숫자. `LOGIN_ID`·`EMAIL`·`MOBILE_NO` 폐지 → `EMAIL_ENC`·`EMAIL_HASH`(UK)·`MOBILE_ENC`·`MOBILE_HASH`(UK)·`ENC_KEY_VER`·`MOBILE_VERIFY_DT`·`PWD_CHG_DT`·`LOGIN_FAIL_CNT`·`LOCK_UNTIL_DT`·`INVITE_ID`, `MOBILE_RELEASE_DT`(번호 해제일시). 기본 상태 `ACTIVE` |
| 신규 | `TB_AUTH_SMS`, `TB_USER_AGREE`, `TB_USER_SESSION`, `TB_USER_PWD_HIST`, `TB_USER_INVITE` |
| 회원 참조 컬럼 | 모든 테이블의 회원 FK 컬럼 `CHAR(10)` → `CHAR(15)` |
| 공통 코드 | `DEVICE_TYPE`, `PWD_CHG_TYPE`, `AGREE_TYPE`, `SMS_PURPOSE`, `SESSION_STS`, `INVITE_TYPE`, `INVITE_STS` 신설, `USER_STS.INVITED` 사용 중지 |
| 환경 변수 | `USER_DATA_ENC_KEY`, `USER_DATA_HASH_KEY`, `PWD_PEPPER`, `SMS_PROVIDER`(=`ALIGO`), `SMS_API_KEY`, `SMS_USER_ID`, `SMS_SENDER_NO` |
| 공통 인프라 | `common/crypto.js`, `common/sms/smsSender.js`(알리고), `common/rateLimit.js`(요청 한도), `common/auth.js`(세션 확인·기기 한도), `socket`(`auth:logout`), 공통 로거 마스킹, 배치 `authCleanupBatch.js`(인증번호·만료 세션·이력 보관 기간 정리) |

## 11. 기존 ID 영향 (후속 수정 F-07 ~ F-09 — 2026-12-20 거래별 MD 반영 완료, 상세: [09_EXTENSION_ROADMAP.md](09_EXTENSION_ROADMAP.md) §4)

| No | 대상 | 변경 |
|---|---|---|
| F-07 | `*_MBR_GRP_REG_010100`, `W_Dawon_MBR_GRP_REG_510100`, `*_MBR_GRP_LST_*` | 미가입자 사전 등록(`INVITED`) 폐지 → 가입 회원만 그룹 추가, 미가입자는 초대. 관리자 대리 등록 → 일괄 초대. 연락처 출력은 복호화한 뒤 마스킹, 검색은 해시 일치 |
| F-08 | 휴대전화로 회원을 찾는 화면 (`*_DLV_DRV_REG_*`, `*_DLV_PRT_REG_*`, `*_DLV_CMP_REG_*` 3벌) | `TB_USER.MOBILE_NO` 조회 → `MOBILE_HASH` 비교. 미가입이면 초대 버튼 |
| F-09 | 회원 연락처를 응답하는 모든 화면 | Service에서 `decrypt` → `mask` |
