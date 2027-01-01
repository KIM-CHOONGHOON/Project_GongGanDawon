# A_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> APP 화면 · 대응 WEB 일반 사용자 `W_Dawon_MBR_INV_LST_020100` · 대응 관리자 `W_Dawon_MBR_INV_LST_520100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 초대(`INV`) > 목록(`LST`) |
| 일련번호 | `020100` (Root 02 / Child 01) |
| 상위 화면 | `A_Dawon_MBR_INV_REG_020000` 회원 초대 |
| 진입 | APP 하단 탭 "친구" 상단 종 아이콘 → "받은 초대", 알림(`notice:new`) 탭 |
| 화면 경로 | `/android/dawon/mbr/inv/lst/020100` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`). 본인에게 온 요청만 |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §8, `11_FRIEND_CHAT.md` §4·§7 (후속 수정 F-07·F-10) |
| 목적 | 그룹 가입·업체 구성원(관리자·기사)·거래처 직원으로 추가해 달라는 요청을 모아 보고 **본인이 수락·거절**. 수락하면 소속이 생기고 업무 방(거래처 방·업체 공지방)에 자동으로 들어감 |

**화면 구성**
- 상단 탭: 수락 대기 / 처리 완료(최근 30일)
- 요청 카드(카드 규격): 유형 배지(그룹 / 업체 / 거래처), 이름(그룹명·업체명·거래처명), 역할(그룹 회원·관리자·기사·대표·직원), 요청한 사람 이름, 요청 일시. 버튼 "수락"(기본) / "거절"(보조)
- 수락 직후 축하 토스트(공간톡 심볼) "OO 업체 기사로 등록되었어요. 업체 공지방에 들어갔어요"
- 빈 목록: 공간톡 심볼 + "받은 초대가 없어요"
- 수락 대기 건수는 친구 탭 배지(`#FF5A5F`)에 합산합니다(`/count`)

**동작 규칙**
- 수락 전에는 소속이 없는 상태입니다: 그룹 목록·그룹방, `requireCompanyRole`·`requirePartnerMember` 모두 통과하지 않습니다(`ACTIVE_YN='N'`).
- 업체가 `SUSPENDED`이면 수락할 수 없습니다(`4090`). `PENDING`이면 수락은 가능하고 업체 승인 후 배송 화면을 쓸 수 있습니다.
- 거절한 요청은 요청한 사람이 다시 보낼 수 있습니다(같은 행을 `REQUESTED`로 재요청). 거절 사실은 요청자 알림으로만 전합니다.
- 초대 코드로 가입한 경우(유형 `GROUP`·`PARTNER`·`COMPANY`)에는 가입 화면이 초대자에게 "가입했어요" 알림만 보냅니다. 초대자가 그룹·거래처·기사 화면에서 다시 추가하면 이 화면에 요청이 옵니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_MBR_INV_LST_020100` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_INV_LST_020100.tsx` |
| BE | `A_Dawon_MBR_INV_LST_020100` | – |
| Route | `Route_A_Dawon_MBR_INV_LST_020100` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_INV_LST_020100.js` |
| REST API | `RestApi_A_Dawon_MBR_INV_LST_020100` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_INV_LST_020100.js` |
| Service | `Service_A_Dawon_MBR_INV_LST_020100` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_INV_LST_020100.js` |
| Query 파일 | `Query_A_Dawon_MBR_INV_LST_020100` | `App/Dawon/android/Query/mbr/Query_A_Dawon_MBR_INV_LST_020100.js` |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000001` | 받은 그룹 가입 요청 목록 (REQUESTED, 그룹명·요청자 이름) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000002` | (폐지 2027-01-02, D-72 — 만들지 않음) 받은 업체 구성원 요청 목록 (REQUESTED, 업체명·역할) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000003` | (폐지 2027-01-02, D-72 — 만들지 않음) 받은 거래처 소속 요청 목록 (REQUESTED, 거래처명·업체명·역할) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000004` | 수락 대기 건수 (그룹 가입 요청) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000005` | 그룹 요청 잠금 조회 (본인 행, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000006` | 그룹 가입 수락·거절 (ACCEPTED·REJECTED, 수락일시) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000007` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 요청 잠금 조회 (본인 행, 업체 상태·공지방ID, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000008` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 구성원 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000009` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 요청 잠금 조회 (본인 행, 거래처 방ID, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000010` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 소속 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000011` | (폐지 2027-01-02, D-72 — 만들지 않음) 업무 방 참여자 등록 (퇴장 회원은 재입장) |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000012` | (폐지 2027-01-02, D-72 — 만들지 않음) 입장 시스템 메시지 등록 |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000013` | (폐지 2027-01-02, D-72 — 만들지 않음) 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_MBR_INV_LST_020100_000014` | 요청자 알림 등록 (수락·거절 결과) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`. 다른 회원의 요청 `4030`, 이미 처리된 요청 `4090`

### 3.1 `GET /api/android/dawon/mbr/inv/lst/020100?tabCd=` — 받은 요청 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `tabCd` | string | N | `PENDING`(기본, `REQUESTED`) / `DONE`(최근 30일 `ACCEPTED`·`REJECTED`) |
| Response `data.list[]` | `refTypeCd` | string |  | `GROUP` / `COMPANY` / `PARTNER` |
|  | `refId`, `refNm` | string |  | 그룹·업체·거래처 ID와 이름 |
|  | `companyNm` | string |  | 거래처일 때 업체명 |
|  | `roleCd` | string |  | `GRP_ROLE`·`COMPANY_ROLE`·`PARTNER_ROLE` 값 |
|  | `reqUserNm` | string |  | 요청한 사람 이름(`REG_USER_ID` 기준) |
|  | `joinStsCd`, `reqDt`, `acceptDt` | string |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`·`_000003`을 각각 조회해 요청 일시 내림차순으로 합칩니다(최대 100건).

### 3.2 `GET /api/android/dawon/mbr/inv/lst/020100/count` — 수락 대기 건수

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `pendingCnt` | number |  | `_000004` |

### 3.3 `PUT /api/android/dawon/mbr/inv/lst/020100` — 수락·거절

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `refTypeCd` | string | Y | `GROUP` / `COMPANY` / `PARTNER` |
|  | `refId` | string | Y | 그룹·업체·거래처ID |
|  | `actionCd` | string | Y | `ACCEPT` / `REJECT` |
| Response `data` | `joinStsCd`, `roomId` | string |  | 수락으로 들어간 업무 방 (없으면 NULL) |

**처리 순서 (Service, 단일 트랜잭션)**
1. 유형별 잠금 조회: `GROUP` `_000005` / `COMPANY` `_000007` / `PARTNER` `_000009` — 본인 행이 아니거나 없으면 `4040`, `REQUESTED`가 아니면 `4090`, 업체 `SUSPENDED`면 `4090`
2. 유형별 갱신: `_000006` / `_000008` / `_000010` (수락 = `ACCEPTED` + `ACCEPT_DT`, 업체·거래처는 `ACTIVE_YN='Y'`. 거절 = `REJECTED`)
3. 수락이고 업무 방이 있으면(`TB_DLV_COMPANY.ROOM_ID`·`TB_DLV_PARTNER.ROOM_ID`) `_000011` 참여자 등록 → `_000012` "OO님이 들어왔습니다" → `_000013`. 그룹은 자동 입장하지 않습니다(그룹방은 대화방 개설 화면에서)
4. `_000014` 요청자 알림("OO님이 수락했어요" / "거절했어요")
5. 커밋 후 소켓 발신

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 그룹 가입 요청만 다룹니다(업체·거래처는 D-53으로 제외). 탭은 수락 대기 · 최근 30일입니다. 들어가는 길은 친구 탭 → 내 그룹 → 받은 그룹 초대입니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_INV_LST_020100`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 3개: `GET /` · `GET /count` · `PUT /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_MEMBER_GROUP` | SELECT, UPDATE | `JOIN_STS_CD`·`ACCEPT_DT` |
| `TB_DLV_COMPANY_MBR` | SELECT, UPDATE | `JOIN_STS_CD`·`ACCEPT_DT`·`ACTIVE_YN` |
| `TB_DLV_PARTNER_MBR` | SELECT, UPDATE | `JOIN_STS_CD`·`ACCEPT_DT`·`ACTIVE_YN` |
| `TB_DLV_COMPANY` | SELECT | 업체명·상태·공지방ID |
| `TB_DLV_PARTNER` | SELECT | 거래처명·거래처 방ID |
| `TB_USER` | SELECT | 요청자 이름 |
| `TB_CHAT_ROOM_MBR` | INSERT | 업무 방 자동 참여 |
| `TB_CHAT_MSG` | INSERT | 입장 시스템 메시지 (`MSG_TYPE_CD='SYSTEM'`) |
| `TB_CHAT_ROOM` | UPDATE | 최근 메시지 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='SYSTEM'` (업체·거래처는 `DLV`) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 수신 | `notice:new` | `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 새 소속 요청이 오면 목록·배지 갱신 (발신: `A_Dawon_MBR_GRP_REG_010100`, `A_Dawon_DLV_PRT_REG_010100`, `A_Dawon_DLV_DRV_REG_020100`, `A_Dawon_DLV_CMP_REG_070000`) |
| 발신(BE) | `room:created` | 수락한 회원 `user:{USER_ID}` | `{ roomId, roomTypeCd, roomNm }` | 업무 방 참여 커밋 후 |
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 입장 시스템 메시지 | 커밋 후 |
| 발신(BE) | `notice:new` | 요청자 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 커밋 후 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 (후속 수정 F-07·F-10 — 소속 본인 수락 화면 신규 채번) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_MBR_INV_LST_020100` → `A_MeerKat_MBR_INV_LST_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_MBR_INV_LST_020100` → `A_Dawon_MBR_INV_LST_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_INV_LST_020100` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
