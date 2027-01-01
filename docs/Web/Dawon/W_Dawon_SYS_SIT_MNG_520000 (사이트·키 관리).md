# W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리)

> WEB 관리자 전용 화면 · APP·WEB 일반 사용자 대응 화면 없음(관리자 전용 운영 화면, `SYS` 대분류) · 설계서 `docs/Design/13_SYS_AUTH_SITE.md`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 시스템(`SYS`) > 사이트(`SIT`) > 관리(`MNG`) |
| 일련번호 | `520000` (Root 52 / Child 00 — 대분류 `SYS` 단위 채번, 관리자 전용이라 Root 51부터) |
| 상위 화면 | – |
| 진입 | 사이드바 "시스템 관리 > 사이트·키" |
| 화면 경로 | `/web/admin/dawon/sys/sit/mng/520000` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (`USER_ROLE_CD = 'ADMIN'` 그리고 `USER_TYPE_CD = 'STAFF'`, 공간다원 직원 관리자) |
| 근거 설계서 | `docs/Design/13_SYS_AUTH_SITE.md`, `PROJECT_GUIDE.md` §8.1·§8.4 |
| 목적 | 공간다원과 각 플랫폼이 가입한 웹사이트·외부 서비스의 계정 ID·비밀번호·API Key·토큰·인증서와 유효기간을 암호화해 등록하고, 만료 전에 교체하도록 관리 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 소유(공간다원 / 서비스 플랫폼), 플랫폼명, 사이트 유형, 키워드(사이트명·URL) |
| 만료 임박 카드 | KPI 카드 3장: 30일 이내 만료(상단 바 `#D99B52`) · 7일 이내(`#FF5A5F`) · 만료됨(`#FF5A5F`) |
| 사이트 표 | 소유 · 플랫폼 · 유형 · 사이트명 · URL · 담당 직원 · 키 수 · 가장 빠른 만료일 |
| 우측 슬라이드 패널 480px | 사이트 정보 + 키 목록(키 이름 · 유형 · 로그인 ID `••••` · 비밀값 `••••1234` · `.env` 이름 · 만료일 · 상태 칩) + 버튼 "보기"·"복사"·"교체"·"폐기" |
| 비밀값 보기 모달 | 사유 10~500자 + 내 비밀번호 재확인 → 원문을 30초 동안 표시 후 자동으로 가림, "복사"는 클립보드 30초 후 비움 |
| 이력 탭 | 등록·수정·보기·복사·교체·삭제 이력(일시 · 관리자 · 유형 · 사유 · 마스킹 IP) |

**동작 규칙**
- **비밀값은 암호문만 저장**: 로그인 ID·비밀번호·API Key·토큰·인증서는 Service에서 공통 인프라 `common/crypto.js`의 사이트 전용 함수(`encryptSiteSecret`/`decryptSiteSecret`, 키 `SITE_SECRET_ENC_KEY` — 회원 개인정보 키와 분리)로만 암호화·복호화합니다. 평문은 DB·로그·알림·소켓·URL 어디에도 남기지 않습니다.
- 목록·상세 응답에는 암호문과 원문을 넣지 않고 `SECRET_TAIL`(뒤 4자리) 마스킹만 줍니다. 원문은 `/keys/reveal`에서만, 사유 + 본인 비밀번호 재확인 후 반환하고 `TB_SITE_KEY_LOG`에 `VIEW`/`COPY` 이력을 남깁니다.
- `/keys/reveal`은 관리자 1명당 시간당 10회로 제한하고(`common/rateLimit.js`), 비밀번호 재확인 3회 실패 시 15분간 보기를 막습니다. 응답 헤더 `Cache-Control: no-store`.
- 요청 로거는 `/api/web/admin/dawon/sys/sit/` 경로의 요청·응답 본문을 기록하지 않습니다(공통 인프라 로거 제외 경로).
- 서버가 실행할 때 쓰는 비밀값(DB 비밀번호, JWT 시크릿, 암호화 키 자체)은 이 화면에 등록하지 않습니다. 실행용 키는 계속 `.env`(운영은 KMS)에서 읽고, 이 화면에는 대응하는 `.env` 변수 **이름**(`ENV_VAR_NM`)만 기록합니다.
- `MEMO_CN`(메모)에는 비밀값을 적지 않도록 입력란 아래에 경고 캡션을 표시합니다.
- 만료 알림: 공통 인프라 `batch/siteKeyExpireBatch.js`가 매일 09:00(KST) `ALERT_DAYS` 이내 키를 찾아 만료 30·7·1일 전에 담당 직원과 직원 관리자에게 알림을 보내고, 만료된 키는 `KEY_STS_CD='EXPIRED'`로 바꿉니다(배치 SQL은 배치 안에 둠).
- 키 교체(`ROTATE`)는 새 비밀값으로 덮어쓰고 `LAST_ROTATE_DT`·`ISSUE_DT`·`EXPIRE_DT`를 갱신합니다. 이전 비밀값은 보관하지 않습니다.
- 삭제는 논리 삭제이며 사이트를 지우면 소속 키도 함께 논리 삭제하고 `REVOKED`로 바꿉니다. 이력(`TB_SITE_KEY_LOG`)은 지우지 않습니다.
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다(사이트·키 관리의 본인 비밀번호 재확인만 예외).
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남깁니다.
- 사이드바 "시스템 관리" 메뉴(화면 권한 / 회원별 권한 / 사이트·키)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_SYS_SIT_MNG_520000` | `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_SIT_MNG_520000.jsx` |
| BE | `W_Dawon_SYS_SIT_MNG_520000` | – |
| Route | `Route_W_Dawon_SYS_SIT_MNG_520000` | `backend/src/routes/web/admin/dawon/sys/Route_W_Dawon_SYS_SIT_MNG_520000.js` |
| Service | `Service_W_Dawon_SYS_SIT_MNG_520000` | `backend/src/services/web/admin/dawon/sys/Service_W_Dawon_SYS_SIT_MNG_520000.js` |
| Query 파일 | `Query_W_Dawon_SYS_SIT_MNG_520000` | `backend/src/queries/web/admin/dawon/sys/Query_W_Dawon_SYS_SIT_MNG_520000.js` |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000001` | 사이트 목록 (키 수·가장 빠른 만료일, 페이징) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000002` | 사이트 건수 |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000003` | 사이트의 키 목록 (암호문 제외, 등록 여부와 뒤 4자리) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000004` | 사이트 등록 |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000005` | 사이트 수정 |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000006` | 사이트 삭제 (논리 삭제) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000007` | 키 등록 |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000008` | 키 수정·교체 (만료일이 바뀌면 알림 기록을 지움) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000009` | 키 잠금 조회 (암호문 포함, FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000010` | 키 폐기 (한 개 또는 사이트의 모든 키, 논리 삭제) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000011` | 이력 등록 |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000012` | 이력 목록 (폐기한 키·삭제한 사이트 포함, 전체 건수, 페이징) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000013` | 만료 임박·만료 키 목록 (기준 일수 안) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000014` | 본인 비밀번호 확인용 잠금 조회 (응답에 넣지 않음, FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000015` | 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) (2027-01-01 추가) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000016` | 사이트 한 건 (잠금, FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000017` | 담당자로 고를 직원 목록 (2027-01-01 추가) |
| Query | `Query_W_Dawon_SYS_SIT_MNG_520000_000018` | 플랫폼 이름 목록 (소유가 서비스 플랫폼일 때 고름) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin` + `requirePgmAuth`, Service에서 `USER_TYPE_CD = 'STAFF'` 재확인(아니면 `4030`). 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/sys/sit/mng/520000?siteOwnerCd=&siteTypeCd=&platformNm=&keyword=&page=&size=` — 사이트 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `siteId`, `siteOwnerCd`, `platformNm`, `siteTypeCd`, `siteNm`, `siteUrl`, `mgrUserNm`, `keyCnt`, `minExpireDt` |  |  |  |
| `data` | `totalCnt`, `expire30Cnt`, `expire7Cnt`, `expiredCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`·`_000013`

### 3.2 `GET /api/web/admin/dawon/sys/sit/mng/520000/detail?siteId=` — 사이트 상세·키 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.site` | `siteId`, `siteOwnerCd`, `platformNm`, `siteTypeCd`, `siteNm`, `siteUrl`, `mgrUserId`, `mgrUserNm`, `memoCn`, `useYn` |  |  |  |
| `data.keys[]` | `siteKeyId`, `keyTypeCd`, `keyNm`, `loginIdMasked`, `secretMasked`(`••••` + 뒤 4자리), `envVarNm`, `usePlaceCn`, `issueDt`, `expireDt`, `remainDays`, `keyStsCd`, `lastRotateDt` |  |  | 암호문·원문 없음 |

**처리 순서 (Service)**
1. `_000003`, 로그인 ID 마스킹은 Service에서 복호화 후 `mask`

### 3.3 `POST /api/web/admin/dawon/sys/sit/mng/520000` — 사이트 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `siteOwnerCd`·`siteTypeCd`·`siteNm` | string | Y |  |
|  | `platformNm` | string | 조건 | `PLATFORM`이면 필수 |
|  | `siteUrl`·`mgrUserId`·`memoCn`·`sortOrd` |  | N | `siteUrl`은 `https://`만 |
| Response `data` | `siteId` | string |  |  |

**처리 순서 (Service)**
1. `SITE_ID` 채번(`common/idGenerator.js`) → `_000004` → `_000011`(`CREATE`)

### 3.4 `PUT /api/web/admin/dawon/sys/sit/mng/520000` — 사이트 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `siteId` + 등록 항목 |  | Y |  |

**처리 순서 (Service)**
1. `_000005` → `_000011`(`UPDATE`)

### 3.5 `PUT /api/web/admin/dawon/sys/sit/mng/520000/delete` — 사이트 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `siteId` | string | Y |  |
|  | `reasonCn` | string(10~500) | Y |  |

**처리 순서 (Service)**
1. `_000006` → `_000010`(사이트 소속 키 일괄) → `_000011`(`DELETE`)

### 3.6 `POST /api/web/admin/dawon/sys/sit/mng/520000/keys` — 키 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `siteId`·`keyTypeCd`·`keyNm` | string | Y |  |
|  | `loginId` | string | N | 로그인 계정이면 필수 |
|  | `secret` | string | N | 최대 8KB, `type=password` 입력 |
|  | `envVarNm`·`usePlaceCn`·`issueDt`·`expireDt`·`alertDays` |  | N | `alertDays` 1~90, 기본 30 |
| Response `data` | `siteKeyId`, `secretMasked` |  |  |  |

**처리 순서 (Service)**
1. Service에서 `encryptSiteSecret` → `SECRET_TAIL` 계산 → `SITE_KEY_ID` 채번 → `_000007` → `_000011`(`CREATE`)

### 3.7 `PUT /api/web/admin/dawon/sys/sit/mng/520000/keys` — 키 수정·교체

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `siteKeyId` | string | Y |  |
|  | `secret` | string | N | 있으면 교체(`ROTATE`) |
|  | `reasonCn` | string(10~500) | 조건 | 교체 시 필수 |
|  | 그 밖의 항목 |  | N | 키 등록과 같음 |

**처리 순서 (Service)**
1. `_000009` 잠금 → 암호화 → `_000008` → `_000011`(`UPDATE` 또는 `ROTATE`)

### 3.8 `PUT /api/web/admin/dawon/sys/sit/mng/520000/keys/delete` — 키 폐기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `siteKeyId` | string | Y |  |
|  | `reasonCn` | string(10~500) | Y |  |

**처리 순서 (Service)**
1. `_000009` → `_000010` → `_000011`(`DELETE`)

### 3.9 `POST /api/web/admin/dawon/sys/sit/mng/520000/keys/reveal` — 비밀값 원문 보기·복사

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `siteKeyId` | string | Y |  |
|  | `pwd` | string | Y | 본인 로그인 비밀번호 |
|  | `logTypeCd` | string | Y | `VIEW` / `COPY` |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | `loginId`, `secret`, `revealSec`(30) |  |  | `Cache-Control: no-store` |

**처리 순서 (Service)**
1. 요청 한도 확인(시간당 10회, 실패 잠금)
2. `_000014` 본인 `PWD_HASH`로 Argon2id 검증(실패 `4010`)
3. `_000009` 키 조회 → `decryptSiteSecret`
4. `_000011`(`VIEW`/`COPY`, 사유, IP 암호문·해시) 커밋 후 원문 반환

### 3.10 `GET /api/web/admin/dawon/sys/sit/mng/520000/logs?siteId=&siteKeyId=&logTypeCd=&fromDt=&toDt=&page=&size=` — 이력 조회

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `siteLogId`, `siteNm`, `keyNm`, `logTypeCd`, `reasonCn`, `regUserNm`, `ipMasked`, `regDt` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000012`

### 3.11 `GET /api/web/admin/dawon/sys/sit/mng/520000/expiring?days=` — 만료 임박 키 (폐지 2027-01-01, D-66 — 목록 응답에 합침)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `siteKeyId`, `siteNm`, `keyNm`, `expireDt`, `remainDays`, `mgrUserNm`, `keyStsCd` |  |  |  |

**처리 순서 (Service)**
1. `_000013` (`days` 1~90, 기본 30)

### 3.12 개발 반영 (D-66)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/13_SYS_AUTH_SITE.md` §8.

- **비밀번호 재확인**이 틀리면 `4010`이 아니라 `4000`(`AUT_E_0021`)입니다(`4010`은 로그인 만료로 처리됨). 틀린 횟수는 로그인과 함께 세어 5번이면 10분 동안 잠깁니다(`AUT_E_0022`). 위의 "3회 실패 시 15분"은 쓰지 않습니다.
- **암호화**: `common/crypto.js`의 `encryptSiteSecret`·`decryptSiteSecret`. 암호문을 키ID와 항목에 묶어 다른 키의 암호문과 바꿔 넣으면 풀리지 않습니다(`SYS_E_0013`).
- **뒤 4자리**는 12자 이상인 API Key·Secret·토큰·기타만 남깁니다. 비밀번호·인증서·SSH 키는 남기지 않습니다.
- **목록 응답**에 `expiring[]`(30일 안 만료·만료된 키, 최대 200개)와 `options`(코드·직원·플랫폼 목록)를 함께 줍니다. `/expiring`은 없앴습니다.
- 상세·목록은 로그인 ID를 복호화하지 않고 등록 여부(`loginIdYn`·`secretYn`)만 줍니다.
- 수정·삭제·교체·폐기는 `modDt` 필수(`COM_E_0005`). 사이트 이름·메모·키 이름·사용처에 비밀값으로 보이는 내용이 있으면 막습니다(`SYS_E_0011`, `common/prj/secretGuard.js`).
- 보기 창: "30초 동안 보기"와 "바로 복사"가 따로 이력에 남습니다(`VIEW`·`COPY`). 30초가 지나거나 창을 닫거나 다른 탭으로 가면 화면에서 지웁니다. 비밀번호가 틀린 시도는 이력에 남기지 않습니다.
- 만료일은 그날 23:59:59까지로 봅니다. 만료일을 늘리면 상태가 다시 사용으로 바뀌고 알림도 새로 시작합니다.
- 키를 폐기해도 암호문은 지우지 않고 남아 있습니다(논리 삭제). 화면에서는 다시 볼 수 없습니다.
- 60초 자동 갱신은 두지 않았습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_SITE` | SELECT, INSERT, UPDATE | 사이트 |
| `TB_SITE_KEY` | SELECT, INSERT, UPDATE | `LOGIN_ID_ENC`·`SECRET_ENC` 암호문, 원문 미저장 |
| `TB_SITE_KEY_LOG` | SELECT, INSERT | 열람·변경 이력 (삭제 없음) |
| `TB_USER` | SELECT | 담당 직원 이름, 본인 `PWD_HASH`(재확인용, 응답 미포함) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓 이벤트를 보내거나 받지 않습니다. 비밀값은 어떤 이벤트에도 싣지 않습니다. 만료 알림은 배치가 `TB_NOTICE_MSG` + `notice:new`로 보냅니다.

### 5.2 R2

- R2 처리 없음. 인증서 파일도 R2에 올리지 않고 암호문으로만 저장합니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 관리자 전용 화면 최초 작성 (회원 구분·화면 권한·사이트 관리, 결정 D-24) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_SYS_SIT_MNG_520000` → `W_Dawon_SYS_SIT_MNG_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-66: Frontend·Backend·만료 배치 개발 완료 (API 10개, `/expiring` 폐지, Query `_000015`~`_000018` 신규). 비밀번호 재확인은 로그인과 같은 잠금 규칙 | Claude Code |
