# A_Dawon_MBR_INV_REG_020000 (회원 초대)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 회원(`MBR`) > 초대(`INV`) > 등록(`REG`) |
| 일련번호 | `020000` (Root 02 — 대분류 `MBR` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_MBR_INV_REG_020000` · WEB 관리자 `W_Dawon_MBR_INV_REG_520000` |
| 상위 화면 | – |
| 주 사용자 | 회원 |
| 진입 | 친구 탭 "초대하기", 회원 그룹·거래처·업체 화면의 "초대"(후속 수정 F-07·F-10에서 연결) |
| 이동 화면 | – |
| 화면 경로 | `/android/dawon/mbr/inv/reg/020000` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`). 유형별 추가 확인: `GROUP` 그룹 `OWNER`·`ADMIN`, `PARTNER`·`COMPANY` 업체 `OWNER`·`MANAGER` |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §8, `11_FRIEND_CHAT.md` §3 |
| 목적 | 초대 코드를 발급하고 **내 휴대폰의 문자앱·공유창**으로 지인에게 보내며, 보낸 초대의 가입 여부를 확인 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 유형 선택(친구 기본) → "초대 코드 만들기" → 코드·링크 카드(유효 7일)
- "문자로 보내기"(OS 문자앱 `sms:` 링크, 받는 사람은 사용자가 직접 선택) / "공유하기"(공유창) / "복사"
- 내 초대 목록: 코드, 유형, 상태 칩(발급·가입·만료·취소), 가입한 사람 이름, 만료일. 발급 상태는 "취소" 텍스트 버튼

**동작 규칙**
- **서버는 문자를 보내지 않고, 받는 사람 번호를 받거나 저장하지 않습니다**(정보통신망법 제50조 광고성 전송 회피, 앱 마켓 정책)
- 연락처 "전체 선택"·여러 명 동시 발송 기능을 두지 않습니다
- 초대 코드 8자리(영문 대문자·숫자, 0·O·1·I 제외), 유효 7일, 1회 가입용. 회원당 하루 30건
- 문구: "[공간다원] {이름}님이 공간톡에 초대했어요. 설치 후 초대코드 {코드} 입력 → {서비스 주소}/i/{코드}"
- `REF_ID`에 대상 그룹·거래처·업체ID. 가입 후 소속 등록·본인 수락은 F-07·F-10 화면에서 처리

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_MBR_INV_REG_020000` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_INV_REG_020000.tsx` |
| BE | `A_Dawon_MBR_INV_REG_020000` | – |
| Route | `Route_A_Dawon_MBR_INV_REG_020000` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_INV_REG_020000.js` |
| REST API | `RestApi_A_Dawon_MBR_INV_REG_020000` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_INV_REG_020000.js` |
| Service | `Service_A_Dawon_MBR_INV_REG_020000` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_INV_REG_020000.js` |
| Query 파일 | `Query_A_Dawon_MBR_INV_REG_020000` | `App/Dawon/android/Query/mbr/Query_A_Dawon_MBR_INV_REG_020000.js` |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000001` | 초대 코드 중복 확인 |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000002` | 초대 등록 (7일) |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000003` | 내 초대 목록 (그룹 이름, 가입자 대화명, 최근 100건) |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000004` | 당일 발급 건수 |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000005` | 초대 잠금 조회 (본인·발급 상태·기한 안, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000006` | 초대 취소 (CANCELED) |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000007` | 내가 초대할 수 있는 그룹 (그룹장·관리자, 내 행 ACCEPTED) |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000008` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 역할 확인 (OWNER·MANAGER, 활동·수락 구성원) |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000009` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 확인 (내가 활동·수락한 사장·관리자인 업체의 사용 중 거래처) |
| Query | `Query_A_Dawon_MBR_INV_REG_020000_000010` | 내 행 잠금과 표시 이름 (하루 한도를 정확히 세기 위해 한 줄로 세움, FOR UPDATE) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/android/dawon/mbr/inv/reg/020000` — 초대 코드 발급

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `inviteTypeCd` | string | Y | `FRIEND` / `GROUP` / `PARTNER` / `COMPANY` |
|  | `refId` | string | 조건 | `FRIEND` 외 필수 |
| Response `data` | `inviteId`, `inviteCd`, `inviteUrl`, `smsText`, `expireDt` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000004` 당일 발급 30건 초과 → `4000`
2. 유형별 권한: `GROUP` → `_000007`, `COMPANY` → `_000008`, `PARTNER` → `_000009` (실패 `4030`)
3. 코드 생성 → `_000001` 중복이면 다시 생성 → `_000002` 등록(7일)

### 3.2 `GET /api/android/dawon/mbr/inv/reg/020000?inviteStsCd=&page=&size=` — 내 초대 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `inviteId`, `inviteCd`, `inviteTypeCd`, `refNm`, `inviteStsCd`, `joinUserNm`, `expireDt`, `regDt` |  |  | 만료일이 지난 발급 건은 `EXPIRED`로 표시 |

### 3.3 `PUT /api/android/dawon/mbr/inv/reg/020000/cancel` — 초대 취소

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `inviteId` | string | Y |  |
| Response `data` | – |  |  |  |

**처리 순서 (Service)**
1. `_000005` 본인·발급 상태 잠금 조회 → 없으면 `4040`
2. `_000006` `CANCELED`

### 3.4 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- 초대 발급 권한(`_000007`~`_000009`)은 수락한 소속에서만 인정합니다. 수락 대기 중인 그룹 관리자·업체 관리자는 초대 코드를 발급할 수 없습니다(`4030`).

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 친구로 초대할지 어느 그룹으로 초대할지 고르고 버튼 하나를 누르면 코드를 만들어 휴대전화의 공유 창을 엽니다. 주소는 `https://gonggandawon.kr/i/코드`이고 앱이 없으면 웹에서 가입합니다. 서버는 문자를 보내지 않습니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_INV_REG_020000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 3개: `POST /` · `GET /` · `PUT /cancel`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER_INVITE` | SELECT, INSERT, UPDATE | 받는 사람 정보 없음 |
| `TB_USER` | SELECT | 가입자 이름 |
| `TB_MEMBER_GROUP` | SELECT | 권한 확인 |
| `TB_DLV_COMPANY_MBR` | SELECT | 권한 확인 |
| `TB_DLV_PARTNER` | SELECT | 권한 확인 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 이 화면은 소켓 이벤트를 송수신하지 않습니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/10·11` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 초대 권한 확인에 소속 수락 조건 추가 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_MBR_INV_REG_020000` → `A_MeerKat_MBR_INV_REG_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_MBR_INV_REG_020000` → `A_Dawon_MBR_INV_REG_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | D-64: WEB 개발 기준을 앱에도 적용 — 개발할 때 `W_Dawon_MBR_INV_REG_020000`의 "개발 반영 (D-64)"과 `11_FRIEND_CHAT.md` §11을 따름 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_INV_REG_020000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
