# W_Dawon_MBR_FRD_LST_030000 (친구 목록)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_MBR_FRD_LST_030000` · 대응 관리자 `W_Dawon_MBR_FRD_LST_530000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 친구(`FRD`) > 목록(`LST`) |
| 일련번호 | `030000` (Root 03 — 대분류 `MBR` 단위 채번) |
| 대응 APP | `A_Dawon_MBR_FRD_LST_030000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_MBR_FRD_LST_530000` 친구 요청·신고 현황 |
| 상위 화면 | – |
| 주 사용자 | 회원 |
| 진입 | 하단 탭 "친구"(첫 번째 탭) |
| 이동 화면 | `W_Dawon_MBR_FRD_REG_030100` 친구 찾기, 친구 "대화" → 1:1 방(`W_Dawon_CHT_ROM_REG_010100`, 후속 수정 F-11), `W_Dawon_MBR_INV_REG_020000` 초대 |
| 화면 경로 | `/web/dawon/mbr/frd/lst/030000` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) |
| 근거 설계서 | `docs/Design/` `11_FRIEND_CHAT.md` §2·§4.1·§5·§6 |
| 목적 | 친구·받은 요청·보낸 요청·차단 목록을 보고, 요청 수락·거절·취소, 친구 삭제·차단·신고, 별명·즐겨찾기·숨김을 관리 |

**화면 구성 (WEB 일반 사용자 레이아웃, 좌측 탭 목록 360px + 우측 프로필 패널)**

| 영역 | 구성 |
|---|---|
| 좌측 | 탭 4개와 목록, 검색 |
| 우측 프로필 패널 | 선택한 친구 정보, "대화" 기본 버튼, 별명·즐겨찾기·숨김, 위험 영역(삭제·차단·신고) |

**동작 규칙**
- 친구 = 두 행 모두 `ACCEPTED`. 거절해도 요청한 쪽에는 "요청됨"으로 보입니다(거절 사실 비공개)
- 삭제·요청 취소·차단 해제는 두 행을 논리 삭제합니다(관계 초기화, 다시 요청부터). 차단은 내 행만 `BLOCKED`, 상대에게 알리지 않습니다
- 친구를 삭제해도 1:1 방과 기록은 남고 입력창만 잠깁니다(대화방 화면 F-11)
- 신고: 사유(스팸·광고 / 욕설·괴롭힘 / 사기·사칭 / 기타) + 내용 200자. 같은 대상은 24시간에 1번, 하루 10건
- 이름·프로필만 보여 주고 상대의 전화·이메일·회원번호는 보여 주지 않습니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_FRD_LST_030000` | `Web/Dawon/src/pages/user/mbr/W_Dawon_MBR_FRD_LST_030000.jsx` |
| BE | `W_Dawon_MBR_FRD_LST_030000` | – |
| Route | `Route_W_Dawon_MBR_FRD_LST_030000` | `backend/src/routes/web/user/dawon/mbr/Route_W_Dawon_MBR_FRD_LST_030000.js` |
| Service | `Service_W_Dawon_MBR_FRD_LST_030000` | `backend/src/services/web/user/dawon/mbr/Service_W_Dawon_MBR_FRD_LST_030000.js` |
| Query 파일 | `Query_W_Dawon_MBR_FRD_LST_030000` | `backend/src/queries/web/user/dawon/mbr/Query_W_Dawon_MBR_FRD_LST_030000.js` |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000001` | 관계 목록 (내 행 상태별, 상대 행 상태 포함) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000002` | (폐지 2027-01-01, D-64) 받은 요청 목록 (RECEIVED) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000003` | (폐지 2027-01-01, D-64) 보낸 요청 목록 (REQUESTED, 상대 거절도 요청됨 표시) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000004` | (폐지 2027-01-01, D-64) 차단 목록 (BLOCKED) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000005` | 받은 요청 건수 (친구 요청·그룹 가입 요청, 메뉴 배지) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000006` | 관계 두 행 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000007` | 두 행 수락 (ACCEPTED, 수락일시) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000008` | 내 행 상태 갱신 (거절·차단) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000009` | 한 행 논리 삭제 (요청 취소·친구 삭제·차단 해제) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000010` | 내 행 설정 갱신 (별명·즐겨찾기·숨김) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000011` | 신고 등록 |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000012` | 알림 등록 (친구 수락 안내) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000013` | 신고 중복·당일 건수 확인 (같은 대상 24시간) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000014` | 내 행 잠금과 표시 이름 (같은 회원의 신고·수락을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_FRD_LST_030000_000015` | 신고 접수 알림을 받을 직원 관리자 (신고한 사람과 신고당한 사람 제외) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: 로그인 후 API는 `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }` / `4000` 입력·한도 · `4010` 인증 · `4030` 권한·잠금·제한 · `4040` 없음 · `4090` 중복·상태 충돌 · `5000` 서버
- 이메일·휴대전화·비밀번호·인증번호·토큰은 **요청 본문으로만** 받고 URL·로그에 남기지 않습니다. 해시·암호화는 Service에서 `common/crypto.js`로만 합니다.

### 3.1 `GET /api/web/dawon/mbr/frd/lst/030000?tabCd=&keyword=&page=&size=` — 친구·요청·차단 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `tabCd` | string | Y | `FRIEND` / `RECEIVED` / `SENT` / `BLOCKED` |
|  | `keyword` | string | N | 이름·별명 |
| Response `data.list[]` | `friendUserId`, `userNm`, `friendNickNm`, `profileImgUrl`, `friendStsCd`, `friendSrcCd`, `reqMsg`, `reqDt`, `acceptDt`, `favoriteYn`, `hideYn` |  |  |  |
| `data` | `receivedCnt` | number |  | 배지 |

**처리 순서 (Service)**
1. 탭별 `_000001`~`_000004`, 배지 `_000005`. 프로필 이미지는 R2 Presigned GET(10분)

### 3.2 `GET /api/web/dawon/mbr/frd/lst/030000/count` — 받은 요청 수 (하단 탭 배지)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `receivedCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000005`

### 3.3 `PUT /api/web/dawon/mbr/frd/lst/030000` — 관계 변경·설정·신고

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

### 3.4 개발 반영 (D-64)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 규칙은 `docs/Design/11_FRIEND_CHAT.md` §11.

- **화면**: 위쪽 탭(친구 · 친구 찾기 · 그룹 · 받은 초대 · 초대하기)은 공통 `MemberTabs`. 받은 요청이 있으면 그 탭을 먼저 엽니다. 직원은 직원 레이아웃(회원 관리 > 내 친구·그룹)에서 같은 화면을 씁니다. 프로필 사진은 이름 첫 글자.
- 목록은 한 번에 모두 내려 주고(`keyword`·`page`·`size`는 쓰지 않음) 검색은 화면에서 합니다.

| Method | 경로 | 요청 | 응답 |
|---|---|---|---|
| GET | `/api/web/dawon/mbr/frd/lst/030000?tabCd=` | `FRIEND`·`RECEIVED`·`SENT`·`BLOCKED` | `receivedCnt`, `groupCnt`, `reasons[]`, `list[]{ friendUserId, dispNm, nickNm, friendNickNm, friendSrcNm, reqMsg, reqDt, acceptDt, favoriteYn, hideYn }` |
| GET | `/api/web/dawon/mbr/frd/lst/030000/count` | – | `receivedCnt`(친구 요청), `groupCnt`(그룹 가입 요청) — 메뉴 배지는 둘의 합 |
| PUT | `/api/web/dawon/mbr/frd/lst/030000` | `friendUserId`, `actionCd`(`ACCEPT`·`REJECT`·`CANCEL`·`DELETE`·`BLOCK`·`UNBLOCK`) | `actionCd` |
| PUT | `/api/web/dawon/mbr/frd/lst/030000/setting` | `friendUserId`, `friendNickNm`(20자), `favoriteYn`, `hideYn` | – |
| POST | `/api/web/dawon/mbr/frd/lst/030000/report` | `friendUserId`, `reportReasonCd`, `reportCn`(200자) | – |

- 설정과 신고는 관계 변경(`PUT`)에서 나누어 각각의 주소로 받습니다.
- **삭제·차단 해제는 상대의 차단을 지우지 않습니다.** 상대가 나를 차단했으면 내 행만 지웁니다(위의 "두 행 논리 삭제"를 바꿈).
- 거절하거나 차단당한 쪽에는 그 사실을 알리지 않습니다. 보낸 요청에는 "요청됨"으로 계속 보입니다.

### 3.5 신고 접수 알림 (D-68)

- 신고를 저장하면 직원 관리자에게 "새 회원 신고가 들어왔습니다"(`MBR_I_0012`)를 보냅니다. 이름과 내용은 넣지 않고 등록자는 `SYSTEM`입니다. 신고한 사람과 신고당한 사람이 직원 관리자이면 그 사람은 뺍니다.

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

- **소켓 (D-64)**: `friend:accepted { userId }`(양쪽), `friend:removed { userId }`(상대 — 삭제·요청 취소로 상대 목록에서도 사라질 때), `friend:changed { userId }`(내 다른 탭). 메뉴 배지는 이 이벤트와 `group:changed`·`notice:new`를 받으면 다시 셉니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_MBR_FRD_LST_030000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_FRD_LST_030000` → `W_MeerKat_MBR_FRD_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_FRD_LST_030000` → `W_Dawon_MBR_FRD_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-64: Frontend·Backend 개발 완료 (API 5개 — `/setting`·`/report` 신규, Query `_000014` 신규, `_000002`~`_000004` 폐지). 상대 차단 보존 | Claude Code |
| 2027-01-01 | 수정 | D-68: 신고 접수를 직원 관리자에게 알림 (Query `_000015` 신규) | Claude Code |
