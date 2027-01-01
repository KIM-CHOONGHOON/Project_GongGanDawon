# A_Dawon_MBR_FRD_LST_030000 (친구 목록)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 회원(`MBR`) > 친구(`FRD`) > 목록(`LST`) |
| 일련번호 | `030000` (Root 03 — 대분류 `MBR` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_MBR_FRD_LST_030000` · WEB 관리자 `W_Dawon_MBR_FRD_LST_530000` |
| 상위 화면 | – |
| 주 사용자 | 회원 |
| 진입 | 하단 탭 "친구"(첫 번째 탭) |
| 이동 화면 | `A_Dawon_MBR_FRD_REG_030100` 친구 찾기, 친구 "대화" → 1:1 방(`A_Dawon_CHT_ROM_REG_010100`, 후속 수정 F-11), `A_Dawon_MBR_INV_REG_020000` 초대 |
| 화면 경로 | `/android/dawon/mbr/frd/lst/030000` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) |
| 근거 설계서 | `docs/Design/` `11_FRIEND_CHAT.md` §2·§4.1·§5·§6 |
| 목적 | 친구·받은 요청·보낸 요청·차단 목록을 보고, 요청 수락·거절·취소, 친구 삭제·차단·신고, 별명·즐겨찾기·숨김을 관리 |

**화면 구성 (휴대전화 360×800 기준, 최소 폭 320)**
- 상단: 내 프로필 카드, 검색창(친구 이름·별명), `+` → 친구 찾기
- 탭 4개: 친구 / 받은 요청(배지 `#FF5A5F`) / 보낸 요청 / 차단
- 친구 행: 프로필, 이름(별명 우선), 즐겨찾기 별. 길게 누르면 시트: 대화·별명·즐겨찾기·숨김·삭제·차단·신고
- 받은 요청 카드: 인사말 + "수락"(기본 버튼) / "거절"(보조 버튼). 수락 직후 공간톡 심볼 + 축하 문구
- 친구 0명 빈 화면: 공간톡 심볼 + "친구 찾기" 기본 버튼 + "초대하기" 보조 버튼

**동작 규칙**
- 친구 = 두 행 모두 `ACCEPTED`. 거절해도 요청한 쪽에는 "요청됨"으로 보입니다(거절 사실 비공개)
- 삭제·요청 취소·차단 해제는 두 행을 논리 삭제합니다(관계 초기화, 다시 요청부터). 차단은 내 행만 `BLOCKED`, 상대에게 알리지 않습니다
- 친구를 삭제해도 1:1 방과 기록은 남고 입력창만 잠깁니다(대화방 화면 F-11)
- 신고: 사유(스팸·광고 / 욕설·괴롭힘 / 사기·사칭 / 기타) + 내용 200자. 같은 대상은 24시간에 1번, 하루 10건
- 이름·프로필만 보여 주고 상대의 전화·이메일·회원번호는 보여 주지 않습니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_MBR_FRD_LST_030000` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_FRD_LST_030000.tsx` |
| BE | `A_Dawon_MBR_FRD_LST_030000` | – |
| Route | `Route_A_Dawon_MBR_FRD_LST_030000` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_FRD_LST_030000.js` |
| REST API | `RestApi_A_Dawon_MBR_FRD_LST_030000` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_FRD_LST_030000.js` |
| Service | `Service_A_Dawon_MBR_FRD_LST_030000` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_FRD_LST_030000.js` |
| Query 파일 | `Query_A_Dawon_MBR_FRD_LST_030000` | `App/Dawon/android/Query/mbr/Query_A_Dawon_MBR_FRD_LST_030000.js` |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000001` | 관계 목록 (내 행 상태별, 상대 행 상태 포함) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000002` | (폐지 2027-01-02, D-72 — 만들지 않음) 받은 요청 목록 (RECEIVED) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000003` | (폐지 2027-01-02, D-72 — 만들지 않음) 보낸 요청 목록 (REQUESTED, 상대 거절도 요청됨 표시) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000004` | (폐지 2027-01-02, D-72 — 만들지 않음) 차단 목록 (BLOCKED) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000005` | 받은 요청 건수 (친구 요청·그룹 가입 요청, 메뉴 배지) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000006` | 관계 두 행 잠금 조회 (FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000007` | 두 행 수락 (ACCEPTED, 수락일시) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000008` | 내 행 상태 갱신 (거절·차단) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000009` | 한 행 논리 삭제 (요청 취소·친구 삭제·차단 해제) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000010` | 내 행 설정 갱신 (별명·즐겨찾기·숨김) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000011` | 신고 등록 |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000012` | 알림 등록 (친구 수락 안내) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000013` | 신고 중복·당일 건수 확인 (같은 대상 24시간) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000014` | 내 행 잠금과 표시 이름 (같은 회원의 신고·수락을 한 줄로 세움, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_FRD_LST_030000_000015` | 신고 접수 알림을 받을 직원 관리자 (신고한 사람과 신고당한 사람 제외) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `GET /api/android/dawon/mbr/frd/lst/030000?tabCd=&keyword=&page=&size=` — 친구·요청·차단 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `tabCd` | string | Y | `FRIEND` / `RECEIVED` / `SENT` / `BLOCKED` |
|  | `keyword` | string | N | 이름·별명 |
| Response `data.list[]` | `friendUserId`, `userNm`, `friendNickNm`, `profileImgUrl`, `friendStsCd`, `friendSrcCd`, `reqMsg`, `reqDt`, `acceptDt`, `favoriteYn`, `hideYn` |  |  |  |
| `data` | `receivedCnt` | number |  | 배지 |

**처리 순서 (Service)**
1. 탭별 `_000001`~`_000004`, 배지 `_000005`. 프로필 이미지는 R2 Presigned GET(10분)

### 3.2 `GET /api/android/dawon/mbr/frd/lst/030000/count` — 받은 요청 수 (하단 탭 배지)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `receivedCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000005`

### 3.3 `PUT /api/android/dawon/mbr/frd/lst/030000` — 관계 변경·설정·신고

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `friendUserId` | string | Y |  |
|  | `actionCd` | string | Y | `ACCEPT` / `REJECT` / `CANCEL` / `DELETE` / `BLOCK` / `UNBLOCK` / `SETTING` / `REPORT` |
|  | `friendNickNm`, `favoriteYn`, `hideYn` | string | N | `SETTING` |
|  | `reportReasonCd`, `reportCn`, `roomId` | string | N | `REPORT` |
| Response `data` | `friendStsCd` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 두 행 잠금 조회 → 동작과 현재 상태가 맞지 않으면 `4090`
2. `ACCEPT`(내 행 `RECEIVED`) → `_000007` 두 행 `ACCEPTED` → `_000012` 요청자 알림
3. `REJECT` → `_000008` 내 행 `REJECTED` / `BLOCK` → `_000008` 내 행 `BLOCKED`
4. `CANCEL`·`DELETE`·`UNBLOCK` → `_000009` 두 행 논리 삭제
5. `SETTING` → `_000010` 내 행만 갱신
6. `REPORT` → `_000013` 중복(24시간)·당일 10건 확인 → `_000011` 신고 등록(`RECEIVED`)
7. 커밋 후 `ACCEPT`는 `friend:accepted`(양쪽)·`notice:new`, `DELETE`는 `friend:removed`(상대)

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 아래 탭 "친구". 위쪽 탭은 친구 · 받은 요청 · 보낸 요청 3개이고, 차단한 회원·초대하기·숨긴 친구는 더보기(⋮)에 둡니다. 그룹은 목록 맨 위 "내 그룹" 줄로 들어갑니다. 친구를 누르면 아래 창에서 대화하기(주요 버튼)·별명·즐겨찾기·숨김·삭제·차단·신고를 고릅니다. 8명이 넘으면 이름 찾기 칸이 보입니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_FRD_LST_030000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 5개: `GET /` · `GET /count` · `PUT /` · `PUT /setting` · `POST /report`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER_FRIEND` | SELECT, UPDATE | 두 행 모델 |
| `TB_USER` | SELECT | 이름·프로필만 |
| `TB_USER_REPORT` | SELECT, INSERT | 신고 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='FRIEND'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 수신(FE) | `friend:requested` | 내 `user:{USER_ID}` | `{ fromUserId, fromUserNm, reqMsg }` | 받은 요청 탭·배지 갱신 |
| 발신(BE) | `friend:accepted` | 양쪽 `user:{USER_ID}` | `{ userId, friendUserId }` | 수락 커밋 후 |
| 발신(BE) | `friend:removed` | 상대 `user:{USER_ID}` (차단 제외) | `{ userId }` | 삭제 커밋 후 |
| 발신(BE) | `notice:new` | 요청자 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 수락 커밋 후 |

### 5.2 R2

| 항목 | 규칙 |
|---|---|
| 프로필 이미지 | `TB_USER.PROFILE_IMG_KEY`로 Presigned GET URL(유효 10분) 발급. 업로드는 이 화면 범위 밖 |

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/10·11` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_MBR_FRD_LST_030000` → `A_MeerKat_MBR_FRD_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_MBR_FRD_LST_030000` → `A_Dawon_MBR_FRD_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-64: WEB 개발 기준을 앱에도 적용 — 개발할 때 `W_Dawon_MBR_FRD_LST_030000`의 "개발 반영 (D-64)"과 `11_FRIEND_CHAT.md` §11을 따름 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_FRD_LST_030000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
