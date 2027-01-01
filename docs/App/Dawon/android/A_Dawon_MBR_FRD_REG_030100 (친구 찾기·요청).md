# A_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 회원(`MBR`) > 친구(`FRD`) > 등록(`REG`) |
| 일련번호 | `030100` (Root 03 / Child 01 — 대분류 `MBR` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_MBR_FRD_REG_030100` · WEB 관리자 `W_Dawon_MBR_FRD_REG_530100` |
| 상위 화면 | `A_Dawon_MBR_FRD_LST_030000` 친구 목록 |
| 주 사용자 | 회원 |
| 진입 | `A_Dawon_MBR_FRD_LST_030000` `+`, 대화방 참여자 프로필 "친구 요청"(경로 `ROOM`), 친구 아님 1:1 방 안내 바 "친구 요청" |
| 이동 화면 | 요청 후 `A_Dawon_MBR_FRD_LST_030000` 보낸 요청 탭 |
| 화면 경로 | `/android/dawon/mbr/frd/reg/030100` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) + 요청 한도 `common/rateLimit.js`(검색 분당 20회, 연락처 하루 3회) |
| 근거 설계서 | `docs/Design/` `11_FRIEND_CHAT.md` §2·§3·§5·§6 |
| 목적 | 휴대전화 번호·연락처·이메일·친구 코드(QR)로 가입한 회원을 찾아 친구 요청을 보내고, 내 친구 코드와 "번호로 나를 찾기" 설정을 관리 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 찾기 방법 탭: 번호 / 연락처 / 이메일 / 친구 코드·QR
- 번호·이메일: 전체 값 입력 → 결과 카드 1개(이름·프로필, 관계 상태) + 인사말(50자) + "친구 요청" 기본 버튼
- 연락처: 권한 안내 → 허락 시 가입 회원만 목록(최대 500명), 각 행 "요청". "전체 요청" 버튼 없음
- 친구 코드·QR: 내 코드·QR 표시 + "QR 스캔" + 코드 입력
- 설정 줄: "휴대전화 번호로 나를 찾을 수 있음" 스위치(기본 켬)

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
| FE | `A_Dawon_MBR_FRD_REG_030100` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_FRD_REG_030100.tsx` |
| BE | `A_Dawon_MBR_FRD_REG_030100` | – |
| Route | `Route_A_Dawon_MBR_FRD_REG_030100` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_FRD_REG_030100.js` |
| REST API | `RestApi_A_Dawon_MBR_FRD_REG_030100` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_FRD_REG_030100.js` |
| Service | `Service_A_Dawon_MBR_FRD_REG_030100` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_FRD_REG_030100.js` |
| Query 파일 | `Query_A_Dawon_MBR_FRD_REG_030100` | `App/Dawon/android/Query/mbr/Query_A_Dawon_MBR_FRD_REG_030100.js` |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000001` | 회원 찾기 (MOBILE_HASH, 번호 찾기 허용, ACTIVE) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000002` | 회원 찾기 (EMAIL_HASH, ACTIVE) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000003` | 회원 찾기 (FRIEND_CD, ACTIVE) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000004` | (폐지 2027-01-02, D-72 — 만들지 않음) 연락처 일치 회원 (MOBILE_HASH IN, 번호 찾기 허용, 최대 500) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000005` | 관계 상태 조회 (내 행·상대 행) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000006` | 보낸 요청 건수 (당일·답을 기다리는 것) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000007` | 내 표시 이름과 친구 요청 제한 확인 (FRIEND_REQ_LIMIT_DT) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000008` | 관계 두 행 잠금 조회 (지운 행 포함, 거절 30일·취소 24시간 경과 여부, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000009` | 친구 요청 한 행 등록 (지웠거나 거절한 행은 다시 씀) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000010` | 상대 요청 자동 수락 (두 행 ACCEPTED) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000011` | 알림 등록 (요청 받음·수락) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000012` | 내 친구 코드·번호 찾기 허용 조회 |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000013` | 번호로 찾기 허용 변경 |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000014` | 두 회원 잠금 (서로 동시에 요청해도 한 줄로 처리, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000015` | 같은 대화방에 함께 있는지 |
| Query | `Query_A_Dawon_MBR_FRD_REG_030100_000016` | 같은 그룹 회원인지 (둘 다 수락) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `POST /api/android/dawon/mbr/frd/reg/030100/search` — 번호·이메일·친구 코드로 찾기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `searchTypeCd` | string | Y | `PHONE` / `EMAIL` / `CODE` |
|  | `searchValue` | string | Y | 요청 본문으로만 받음(URL 금지) |
| Response `data` | `user{ userId, userNm, profileImgUrl, relationCd }` |  |  | `relationCd`: `NONE`·`REQUESTED`·`RECEIVED`·`FRIEND` |

**처리 순서 (Service)**
1. 유형별 `_000001`(번호, 찾기 허용) · `_000002`(이메일) · `_000003`(코드). 본인이면 `4000`
2. `_000005` 관계 상태 → 어느 쪽이든 `BLOCKED`면 "찾을 수 없습니다"

### 3.2 `POST /api/android/dawon/mbr/frd/reg/030100/contacts` — 연락처 일치 회원 찾기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `mobileNos[]` | string[] | Y | 최대 500건 |
| Response `data.list[]` | `userId`, `userNm`, `profileImgUrl`, `relationCd` |  |  | 가입 회원만 |

**처리 순서 (Service)**
1. 하루 3회 한도 → 번호마다 `blindHash` → `_000004` IN 조회(찾기 허용 회원) → `_000005` 관계 상태
2. 요청의 번호 목록은 응답 후 메모리에서 버립니다

### 3.3 `POST /api/android/dawon/mbr/frd/reg/030100` — 친구 요청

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

### 3.4 `GET /api/android/dawon/mbr/frd/reg/030100/me` — 내 친구 코드·찾기 설정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `friendCd`, `qrText`, `phoneSearchYn` |  |  | `qrText` = `{서비스 주소}/f/{친구코드}` |

**처리 순서 (Service)**
1. `_000012`

### 3.5 `PUT /api/android/dawon/mbr/frd/reg/030100/me` — 번호로 나를 찾기 설정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `phoneSearchYn` | string | Y |  |
| Response `data` | `phoneSearchYn` |  |  |  |

**처리 순서 (Service)**
1. `_000013`

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 찾는 방법을 고르지 않습니다. 입력한 값이 번호·이메일·친구 코드(8자리) 가운데 무엇인지 앱이 알아내고, 전체가 맞지 않으면 요청을 보내지 않고 안내합니다. 대화방·그룹에서 들어오면 찾기 없이 인사말과 요청만 보입니다. 내 친구 코드는 휴대전화의 공유 창으로 보냅니다. **주소록 권한은 묻지 않습니다**(연락처로 찾기 보류).
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_FRD_REG_030100`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 4개: `POST /search` · `POST /` · `GET /me` · `PUT /me`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/10·11` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_MBR_FRD_REG_030100` → `A_MeerKat_MBR_FRD_REG_030100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_MBR_FRD_REG_030100` → `A_Dawon_MBR_FRD_REG_030100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-64: WEB 개발 기준을 앱에도 적용 — 개발할 때 `W_Dawon_MBR_FRD_REG_030100`의 "개발 반영 (D-64)"과 `11_FRIEND_CHAT.md` §11을 따름 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_FRD_REG_030100` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
