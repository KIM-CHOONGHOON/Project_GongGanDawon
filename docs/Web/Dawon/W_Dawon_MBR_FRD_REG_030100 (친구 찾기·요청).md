# W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_MBR_FRD_REG_030100` · 대응 관리자 `W_Dawon_MBR_FRD_REG_530100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 친구(`FRD`) > 등록(`REG`) |
| 일련번호 | `030100` (Root 03 / Child 01 — 대분류 `MBR` 단위 채번) |
| 대응 APP | `A_Dawon_MBR_FRD_REG_030100` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_MBR_FRD_REG_530100` 친구 요청 제한 관리 |
| 상위 화면 | `W_Dawon_MBR_FRD_LST_030000` 친구 목록 |
| 주 사용자 | 회원 |
| 진입 | `W_Dawon_MBR_FRD_LST_030000` `+`, 대화방 참여자 프로필 "친구 요청"(경로 `ROOM`), 친구 아님 1:1 방 안내 바 "친구 요청" |
| 이동 화면 | 요청 후 `W_Dawon_MBR_FRD_LST_030000` 보낸 요청 탭 |
| 화면 경로 | `/web/dawon/mbr/frd/reg/030100` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) + 요청 한도 `common/rateLimit.js`(검색 분당 20회, 연락처 하루 3회) |
| 근거 설계서 | `docs/Design/` `11_FRIEND_CHAT.md` §2·§3·§5·§6 |
| 목적 | 휴대전화 번호·연락처·이메일·친구 코드(QR)로 가입한 회원을 찾아 친구 요청을 보내고, 내 친구 코드와 "번호로 나를 찾기" 설정을 관리 |

**화면 구성 (WEB 일반 사용자 레이아웃, 본문 카드, 상단 탭)**

| 영역 | 구성 |
|---|---|
| 탭 | 번호 / 연락처 파일 / 이메일 / 친구 코드 |
| 연락처 파일 | vCard·CSV를 **브라우저에서 읽어 번호만** 전송(파일은 업로드하지 않음) |
| 결과 | APP과 같은 결과 카드·요청 버튼 |

**동작 규칙**
- 검색은 전체 값 일치만 가능합니다(해시 비교). 결과가 없거나 상대가 번호 찾기를 껐으면 같은 문구 "찾을 수 없습니다"
- **연락처 번호는 HMAC 키가 서버에만 있으므로 기기에서 해시하지 않고 TLS로 정규화 번호를 보냅니다.** 서버는 메모리에서 `blindHash`로 바꿔 비교한 뒤 버리며 저장·로그하지 않습니다. 결과는 가입 회원만 돌려줍니다
- 요청 한도: 하루 50건, 대기 중인 보낸 요청 200건. 거절된 상대에게는 30일 뒤 다시 요청 가능. 관리자 제한(`FRIEND_REQ_LIMIT_DT`) 중이면 `4030`
- 어느 한쪽이 차단한 관계는 요청할 수 없습니다(차단 사실은 알리지 않고 같은 실패 문구)
- 상대가 이미 나에게 요청해 둔 상태면 요청 대신 바로 친구가 됩니다(두 행 `ACCEPTED`)
- 결과에는 이름·프로필·관계 상태만 보여 주고 상대의 전화·이메일은 보여 주지 않습니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_FRD_REG_030100` | `Web/Dawon/src/pages/user/mbr/W_Dawon_MBR_FRD_REG_030100.jsx` |
| BE | `W_Dawon_MBR_FRD_REG_030100` | – |
| Route | `Route_W_Dawon_MBR_FRD_REG_030100` | `backend/src/routes/web/user/dawon/mbr/Route_W_Dawon_MBR_FRD_REG_030100.js` |
| Service | `Service_W_Dawon_MBR_FRD_REG_030100` | `backend/src/services/web/user/dawon/mbr/Service_W_Dawon_MBR_FRD_REG_030100.js` |
| Query 파일 | `Query_W_Dawon_MBR_FRD_REG_030100` | `backend/src/queries/web/user/dawon/mbr/Query_W_Dawon_MBR_FRD_REG_030100.js` |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000001` | 회원 찾기 (MOBILE_HASH, 번호 찾기 허용, ACTIVE) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000002` | 회원 찾기 (EMAIL_HASH, ACTIVE) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000003` | 회원 찾기 (FRIEND_CD, ACTIVE) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000004` | (보류 2027-01-01, D-64 — 앱 단계에서 다시 정함) 연락처 일치 회원 (MOBILE_HASH IN, 번호 찾기 허용, 최대 500) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000005` | 관계 상태 조회 (내 행·상대 행) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000006` | 보낸 요청 건수 (당일·답을 기다리는 것) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000007` | 내 표시 이름과 친구 요청 제한 확인 (FRIEND_REQ_LIMIT_DT) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000008` | 관계 두 행 잠금 조회 (지운 행 포함, 거절 30일·취소 24시간 경과 여부, FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000009` | 친구 요청 한 행 등록 (지웠거나 거절한 행은 다시 씀) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000010` | 상대 요청 자동 수락 (두 행 ACCEPTED) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000011` | 알림 등록 (요청 받음·수락) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000012` | 내 친구 코드·번호 찾기 허용 조회 |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000013` | 번호로 찾기 허용 변경 |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000014` | 두 회원 잠금 (서로 동시에 요청해도 한 줄로 처리, FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000015` | 같은 대화방에 함께 있는지 (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_FRD_REG_030100_000016` | 같은 그룹 회원인지 (둘 다 수락) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/web/dawon/mbr/frd/reg/030100/search` — 번호·이메일·친구 코드로 찾기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `searchTypeCd` | string | Y | `PHONE` / `EMAIL` / `CODE` |
|  | `searchValue` | string | Y | 요청 본문으로만 받음(URL 금지) |
| Response `data` | `user{ userId, userNm, profileImgUrl, relationCd }` |  |  | `relationCd`: `NONE`·`REQUESTED`·`RECEIVED`·`FRIEND` |

**처리 순서 (Service)**
1. 유형별 `_000001`(번호, 찾기 허용) · `_000002`(이메일) · `_000003`(코드). 본인이면 `4000`
2. `_000005` 관계 상태 → 어느 쪽이든 `BLOCKED`면 "찾을 수 없습니다"

### 3.2 `POST /api/web/dawon/mbr/frd/reg/030100/contacts` — 연락처 일치 회원 찾기 (보류 2027-01-01, D-64 — 앱 단계에서 다시 정함)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `mobileNos[]` | string[] | Y | 최대 500건 |
| Response `data.list[]` | `userId`, `userNm`, `profileImgUrl`, `relationCd` |  |  | 가입 회원만 |

**처리 순서 (Service)**
1. 하루 3회 한도 → 번호마다 `blindHash` → `_000004` IN 조회(찾기 허용 회원) → `_000005` 관계 상태
2. 요청의 번호 목록은 응답 후 메모리에서 버립니다

### 3.3 `POST /api/web/dawon/mbr/frd/reg/030100` — 친구 요청

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `targetUserId` | string | Y | 검색 결과·대화방 프로필에서 받은 값 |
|  | `friendSrcCd` | string | Y | `PHONE`·`EMAIL`·`CODE`·`ROOM` |
|  | `reqMsg` | string(50) | N |  |
| Response `data` | `friendStsCd` |  |  | `REQUESTED` 또는 바로 `ACCEPTED` |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000007` 요청 제한 확인 → 제한 중 `4030`
2. `_000006` 당일 50건·대기 200건 초과 → `4000`
3. `_000008` 두 행 잠금 조회 → 차단 `4030`, 이미 친구·요청 중 `4090`, 거절 후 30일 미경과 `4090`
4. 상대 행이 `REQUESTED`(상대가 먼저 요청) → `_000010` 두 행 `ACCEPTED` → `_000011` 알림
5. 그 외 → `_000009` 내 행 `REQUESTED` / 상대 행 `RECEIVED` 등록(삭제된 행은 갱신) → `_000011` 상대 알림
6. 커밋 후 `friend:requested` 또는 `friend:accepted`, `notice:new`

### 3.4 `GET /api/web/dawon/mbr/frd/reg/030100/me` — 내 친구 코드·찾기 설정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `friendCd`, `qrText`, `phoneSearchYn` |  |  | `qrText` = `{서비스 주소}/f/{친구코드}` |

**처리 순서 (Service)**
1. `_000012`

### 3.5 `PUT /api/web/dawon/mbr/frd/reg/030100/me` — 번호로 나를 찾기 설정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `phoneSearchYn` | string | Y |  |
| Response `data` | `phoneSearchYn` |  |  |  |

**처리 순서 (Service)**
1. `_000013`

### 3.6 개발 반영 (D-64)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 규칙은 `docs/Design/11_FRIEND_CHAT.md` §11.

- **찾은 회원의 회원번호를 내려 주지 않습니다.** 대신 서버가 암호화한 `findToken`(10분, 찾은 본인만 사용)을 주고, 요청할 때 그 값을 돌려받습니다. 친구가 되기 전에는 이름을 가려 보여 줍니다(대화명이 있으면 대화명).
- 나를 차단한 회원은 "찾지 못했습니다"로 답합니다. 내가 차단한 회원은 `BLOCKED`로 알려 줍니다.

| Method | 경로 | 요청 | 응답 |
|---|---|---|---|
| POST | `/api/web/dawon/mbr/frd/reg/030100/search` | `searchTypeCd`(`PHONE`·`EMAIL`·`CODE`), `searchValue` | `user{ dispNm, relationCd, findToken }` |
| POST | `/api/web/dawon/mbr/frd/reg/030100` | `findToken` 또는 `{ roomId \| grpId, targetUserId }`, `reqMsg`(50자) | `friendStsCd`(`REQUESTED`·`ACCEPTED`) |
| GET | `/api/web/dawon/mbr/frd/reg/030100/me` | – | `friendCd`, `phoneSearchYn` |
| PUT | `/api/web/dawon/mbr/frd/reg/030100/me` | `phoneSearchYn` | – |

- 대화방이나 그룹에서 고른 회원에게 요청할 때는 **두 사람이 지금 그 대화방(그룹)에 함께 있는지 서버가 확인**합니다. 경로는 `ROOM`·`GROUP`으로 남깁니다.
- 거절된 뒤 30일 안에 다시 요청하면 화면에는 요청된 것으로 보이지만 상대에게 알리지 않습니다. 요청을 취소했다 다시 보내도 같습니다.
- 한도: 찾기는 **회원마다** 분당 20회, 친구 요청은 하루 50건·대기 200건.
- **친구 링크** `/f/{친구 코드}`: 친구 찾기가 열리고 그 회원을 바로 찾습니다. 내 코드 QR도 이 주소입니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, UPDATE | 해시 일치 조회만 |
| `TB_USER_FRIEND` | SELECT, INSERT, UPDATE | 두 행 모델 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='FRIEND'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `friend:requested` | 상대 `user:{USER_ID}` | `{ fromUserId, fromUserNm, reqMsg }` | 요청 커밋 후 |
| 발신(BE) | `friend:accepted` | 양쪽 `user:{USER_ID}` | `{ userId, friendUserId }` | 자동 수락 커밋 후 |
| 발신(BE) | `notice:new` | 상대 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 알림 커밋 후 |

### 5.2 R2

| 항목 | 규칙 |
|---|---|
| 프로필 이미지 | 검색 결과의 `PROFILE_IMG_KEY`로 Presigned GET URL(유효 10분) 발급 |

- **소켓 (D-64)**: `friend:requested {}`(상대 — 누가 보냈는지는 넣지 않음), 상대의 요청이 먼저 있어 바로 친구가 되면 `friend:accepted { userId }`(양쪽).

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_MBR_FRD_REG_030100` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_FRD_REG_030100` → `W_MeerKat_MBR_FRD_REG_030100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_FRD_REG_030100` → `W_Dawon_MBR_FRD_REG_030100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-64: Frontend·Backend 개발 완료 (API 4개, `/contacts` 보류, Query `_000014`~`_000016` 신규). 회원번호 대신 확인 토큰, 함께 있는지 확인, 친구 링크 `/f/코드` | Claude Code |
