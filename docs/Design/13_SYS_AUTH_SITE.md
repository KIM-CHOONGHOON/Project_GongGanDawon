# 13. 회원 구분 · 화면 권한 · 사이트·키 관리 설계

> 설계 버전 v1.0 · 작성 2026-12-21 · 상태: **DDL·거래별 MD 작성 완료** (결정 D-24)
> 관련: `docs/Table/CREATE_TABLES.sql` 38~42번, `docs/Program/PROGRAM_LIST.md` §4.10·§5.11·§6.11, `PROJECT_GUIDE.md` §7·§8.4

## 1. 목적

| 요구 | 설계 |
|---|---|
| 회원을 일반 회원·공간다원 직원·플랫폼 거래처 등으로 구분 | `TB_USER.USER_TYPE_CD` (공통 코드 `USER_TYPE`, 값 추가 가능) |
| 로그인한 회원별로 쓸 수 있는 거래 화면을 관리 | `TB_PGM_AUTH`(구분별) + `TB_USER_PGM_AUTH`(회원별 예외) + 공통 미들웨어 `requirePgmAuth` |
| 공간다원·플랫폼별 가입 사이트의 ID·비밀번호·API Key·유효기간 등 운영 정보를 광범위하게 관리 | `TB_SITE` · `TB_SITE_KEY`(암호문) · `TB_SITE_KEY_LOG`(열람·변경 이력) + 만료 알림 배치 |

## 2. 회원 구분 (`USER_TYPE_CD`)

| 값 | 의미 | 비고 |
|---|---|---|
| `GENERAL` | 일반 회원 | 가입 시 기본값 |
| `STAFF` | 공간다원 직원 | 직원 전용 화면, 관리자 화면(`USER_ROLE_CD='ADMIN'`과 함께) |
| `PLATFORM_PARTNER` | 플랫폼 거래처 | 배송 거래처(`TB_DLV_PARTNER`, 소매점·도매점)와 다른 개념 — 공간다원 플랫폼 사업 파트너 |

- `USER_ROLE_CD`(USER/ADMIN)는 그대로 둡니다. **구분(누구인가)과 권한(관리자인가)을 따로 관리**합니다.
- 관리자 화면·사이트 관리는 `USER_ROLE_CD='ADMIN'` **그리고** `USER_TYPE_CD='STAFF'`인 회원만 씁니다.
- 구분 변경: `W_Dawon_MBR_GRP_REG_510100` `PUT /user-type`(사유 필수, 자기 자신·마지막 직원 관리자 변경 금지).
- 최초 직원 관리자: `CREATE_TABLES.sql` 하단 주석 UPDATE로 운영자가 직접 지정.

## 3. 화면 권한

### 3.1 판정 규칙 (공통 인프라 `common/auth.js` `requirePgmAuth(pgmId)`)

```
① 회원별 예외(TB_USER_PGM_AUTH, DEL_YN='N', START_DT ≤ 지금 ≤ END_DT)와
   구분 권한(TB_PGM_AUTH, USER_TYPE_CD = 회원 구분, USE_YN='Y')을 모은다
② DENY가 하나라도 있으면 → 차단 (4030)
③ ALLOW가 있으면 → 허용
④ 아무 행도 없으면 → 차단 (화이트리스트)
```

- 판정 대상은 **FE 화면 ID**입니다. 각 Route는 자기 화면 ID로 `requirePgmAuth`를 적용합니다(APP·WEB 일반 사용자·WEB 관리자 모두). 공개 API(`AUT` 가입·로그인·찾기, `HOM` 홈·상세)는 예외입니다.
- 화면 권한은 **바깥 관문**입니다. 업체 역할(`requireCompanyRole`), 친구 규칙, 소속 수락(D-21), 대화방 참여 확인 같은 업무 규칙은 지금처럼 Service가 그대로 확인합니다.
- 캐시: 회원별 허용 목록을 메모리에 두고 권한 버전(`pgmAuthVer`)이 바뀌면 다시 읽습니다. 권한·구분 변경 BE가 커밋 후 `bumpPgmAuthVersion()`을 호출합니다.

### 3.2 초기 권한 (DDL 시드)

| 대상 화면 | GENERAL | STAFF | PLATFORM_PARTNER |
|---|---|---|---|
| 일반 사용자 영역(APP·WEB, 직원 전용 `STF` 제외) | 허용 | 허용 | 허용 |
| 직원 전용(`*_HOM_STF_*`) | – | 허용 | – |
| 관리자 영역(Root 51~99) | – | 허용 | – |

- 도입하는 순간 기존 화면이 막히지 않도록 일반 사용자 화면은 모두 허용으로 시작합니다. 새 화면을 채번하면 같은 규칙으로 `TB_PGM_AUTH` 행을 추가합니다.
- 공간다원 직원의 시스템 관리 화면(`W_Dawon_SYS_*`) 권한은 구분·회원 단위 모두 차단할 수 없습니다(자기 잠금 방지).

### 3.3 클라이언트 반영

- 로그인·토큰 갱신(`*_AUT_LGN_DTL_020000`) 응답: `user.userTypeCd`, `pgmAuth[]`(허용 FE ID), `pgmAuthVer`. Access JWT에 `utp` 클레임.
- 메뉴·하단 탭은 `pgmAuth[]`에 있는 화면만 표시합니다.
- 권한이 바뀌면 BE가 `auth:pgm-changed`를 보냅니다: 구분 단위는 채널 `usertype:{USER_TYPE_CD}`(소켓 연결 시 입장), 회원 단위는 `user:{USER_ID}`. 공통 레이아웃이 받아 `/refresh`를 호출합니다.

### 3.4 관리 화면

| ID | 화면 | 내용 |
|---|---|---|
| `W_Dawon_SYS_PGM_MNG_510000` | 회원 구분별 화면 권한 관리 | 화면 × 구분 표, 허용/차단 일괄 변경, 권한 미지정 화면 확인 |
| `W_Dawon_SYS_PGM_MNG_510100` | 회원별 권한 예외 관리 | 회원 검색, 실제 적용 권한, 예외 지정(기간·사유)·해제 |

## 4. 사이트·키 관리

### 4.1 데이터

| 테이블 | 내용 |
|---|---|
| `TB_SITE` | 소유(공간다원 / 서비스 플랫폼), 플랫폼명, 유형(개발 플랫폼·클라우드·도메인·결제·문자·AI·앱 스토어·업무 서비스·기타), 사이트명, URL, 담당 직원, 메모 |
| `TB_SITE_KEY` | 사이트별 계정·키 여러 개: 유형(로그인 계정·API Key·API Secret·접근 토큰·인증서·SSH 키·기타), 로그인 ID 암호문, 비밀값 암호문, 뒤 4자리, 대응 `.env` 변수 **이름**, 사용처, 발급일, **만료일**, 알림 일수, 상태 |
| `TB_SITE_KEY_LOG` | 등록·수정·원문 보기·복사·교체·삭제 이력(사유, IP 암호문·해시). 삭제하지 않음 |

### 4.2 보호 원칙

| 항목 | 원칙 |
|---|---|
| 암호화 | AES-256-GCM, 공통 인프라 `common/crypto.js`의 사이트 전용 함수, **키 `SITE_SECRET_ENC_KEY`는 회원 개인정보 키와 분리**. 키 교체 시 `ENC_KEY_VER` 증가 후 배치 재암호화 |
| 저장 금지 | 평문 비밀값을 DB·로그·알림·소켓·URL·메모에 남기지 않음. 요청 로거는 `/api/web/admin/dawon/sys/sit/` 본문 미기록 |
| 표시 | 목록·상세는 `••••` + 뒤 4자리. 원문은 "보기"에서 사유 + 본인 비밀번호 재확인 후 30초 표시, "복사"는 클립보드 30초 후 비움 |
| 한도 | 원문 보기는 관리자당 시간당 10회, 비밀번호 재확인 3회 실패 시 15분 잠금, 응답 `Cache-Control: no-store` |
| 범위 | 서버 실행용 비밀값(DB 비밀번호, JWT 시크릿, 암호화 키 자체)은 저장하지 않음 — `.env`/KMS 유지. 이 테이블은 **등록부와 만료 관리용** |
| 접근 | `USER_ROLE_CD='ADMIN'` 그리고 `USER_TYPE_CD='STAFF'` |
| 키 분실 | `SITE_SECRET_ENC_KEY`를 잃으면 저장된 비밀값을 복구할 수 없음 — 운영은 KMS 보관과 별도 백업 권장 |

### 4.3 만료 알림 배치 (공통 인프라 `batch/siteKeyExpireBatch.js`)

1. 매일 09:00(KST) `KEY_STS_CD='ACTIVE'`이고 `EXPIRE_DT`가 `ALERT_DAYS` 이내인 키를 찾습니다.
2. 만료 30·7·1일 전에 담당 직원과 직원 관리자에게 `TB_NOTICE_MSG`(`SYSTEM`) + `notice:new`를 보냅니다(`LAST_ALERT_DT`로 중복 방지).
3. 만료일이 지난 키는 `KEY_STS_CD='EXPIRED'`로 바꿉니다.

### 4.4 관리 화면

`W_Dawon_SYS_SIT_MNG_520000` 사이트·키 관리 — 사이트 목록, 키 등록·교체·폐기, 원문 보기·복사(이력), 만료 임박 KPI, 이력 조회.

## 5. 영향 (후속 수정 F-15, 2026-12-21 반영)

| ID | 변경 |
|---|---|
| `A_Dawon_AUT_LGN_DTL_020000`, `W_Dawon_AUT_LGN_DTL_020000` | 회원 구분·허용 화면 응답, JWT `utp`, `auth:pgm-changed` 수신 (Query +1) |
| `W_Dawon_MBR_GRP_LST_510000` | 회원 구분 필터·열 (Query 설명 변경 2) |
| `W_Dawon_MBR_GRP_REG_510100` | 회원 구분 변경 API, 마지막 직원 관리자 보호 (Query +2) |
| 공통 인프라 | `common/auth.js` `requirePgmAuth`·`bumpPgmAuthVersion`, `common/crypto.js` 사이트 전용 함수, `socket/socketServer.js` `usertype:*` 채널, `batch/siteKeyExpireBatch.js`, 요청 로거 제외 경로, `WebAdminLayout` "시스템 관리" 메뉴 — 코드 작성 때 구현 |

## 6. 미결 사항

| 항목 | 상태 |
|---|---|
| 관리자 작업 전용 감사 테이블 | 미정 — 권한 변경 사유는 직원 관리자 알림으로 기록 |
| 운영 DB 반영 | 대기 (개발 DB 미생성) — ALTER는 `CREATE_TABLES.sql` 하단 주석 |

## 7. 변경 이력

| 일자 | 버전 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | v1.0 | 최초 작성 (결정 D-24): 회원 구분, 화면 권한 2종 테이블, 사이트·키 3종 테이블, SYS 화면 3개, 후속 수정 F-15 | Claude Code |
| 2027-01-01 | v1.1 | 사이트·키, 인증 관리, 알림 현황, 약관 게시 화면 개발(D-66) — §8 | Claude Code |

## 8. 관리자 운영 화면을 개발하며 정한 것 (2027-01-01, D-66)

> 위 내용과 다르면 이 절이 우선합니다.

| 항목 | 기준 |
|---|---|
| 입력 확인 | 관리자 Route의 페이지·기간(최대 90일)·사유·날짜·회원 검색은 공통 `common/adminInput.js`만 사용 |
| 회원 찾기 | 이메일·휴대전화는 전체 값만, 요청 본문으로만. 회원번호는 표와 주소에 나오지 않음 |
| 사이트 키 암호화 | `encryptSiteSecret`·`decryptSiteSecret`(키 `SITE_SECRET_ENC_KEY`), 암호문을 키ID·항목에 묶음. 뒤 4자리는 `common/siteKeyRule.js` 규칙으로만 남김 |
| 원문 보기 | 사유 + 본인 비밀번호 + 이력. 비밀번호는 로그인과 함께 5번 틀리면 10분 잠금, 보기는 한 시간 10번 |
| 만료 알림 | 매일 09:00과 서버를 켠 1분 뒤. 키마다 정한 시작 일수와 30·7·1일 전, 만료된 때 한 번씩. 서버가 꺼져 있던 날이 있어도 빠뜨리지 않음. 담당 직원과 직원 관리자에게 알림 |
| 강제 로그아웃 | 관리자가 지금 쓰는 기기는 제외. 사유는 회원 알림으로 전달 |
| 알림 현황 | 내용은 조회하지 않고, 받은 회원과 제목 속 회원 이름을 가림 |
| 약관 게시 | 기준은 `15_COMMON_POLICY.md` §2 |
| 자동 갱신 | 가입·인증 현황과 알림 현황만 60초마다. 나머지는 직접 조회 |
| 화면 부품 | 일자별 막대·지표 카드·기간 `DayChart.jsx`, 회원 찾기 표 `UserFinder.jsx` |
| 하지 않은 것 | 기존 회원의 약관 다시 동의, 회원 탈퇴(이후 D-70에서 완료), 관리자 작업 기록 전용 테이블 |
