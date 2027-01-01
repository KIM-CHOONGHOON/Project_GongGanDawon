# W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_MBR_INV_LST_020100` · 대응 관리자 `W_Dawon_MBR_INV_LST_520100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 초대(`INV`) > 목록(`LST`) |
| 일련번호 | `020100` (Root 02 / Child 01) |
| 상위 화면 | `W_Dawon_MBR_INV_REG_020000` 회원 초대 |
| 진입 | 헤더 알림 메뉴 → "받은 초대" (`WebUserLayout`), 알림(`notice:new`) 탭. **현재 구현(2026-12-25)**: 알림 화면이 없어 `WebUserLayout` 헤더(로그인 시 이름 왼쪽)와 `WebAdminLayout` 상단 바(직원도 그룹 요청을 받음)에 "받은 초대" 링크만 둠. 건수 배지는 알림 기능이 생길 때 추가 |
| 화면 경로 | `/web/dawon/mbr/inv/lst/020100` |
| 접근 권한 | `requireAuth` (JWT + 세션 `ACTIVE` + 회원 `ACTIVE`) + `requirePgmAuth` (일반 회원·직원·플랫폼 거래처 모두 기본 허용). 본인에게 온 요청만 |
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
| FE | `W_Dawon_MBR_INV_LST_020100` | `Web/Dawon/src/pages/user/mbr/W_Dawon_MBR_INV_LST_020100.jsx` |
| BE | `W_Dawon_MBR_INV_LST_020100` | – |
| Route | `Route_W_Dawon_MBR_INV_LST_020100` | `backend/src/routes/web/user/dawon/mbr/Route_W_Dawon_MBR_INV_LST_020100.js` |
| Service | `Service_W_Dawon_MBR_INV_LST_020100` | `backend/src/services/web/user/dawon/mbr/Service_W_Dawon_MBR_INV_LST_020100.js` |
| Query 파일 | `Query_W_Dawon_MBR_INV_LST_020100` | `backend/src/queries/web/user/dawon/mbr/Query_W_Dawon_MBR_INV_LST_020100.js` |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000001` | 받은 그룹 가입 요청 목록 (REQUESTED, 그룹명·요청자 이름) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000002` | (폐지 2027-01-01, D-53) 받은 업체 구성원 요청 목록 (REQUESTED, 업체명·역할) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000003` | (폐지 2027-01-01, D-53) 받은 거래처 소속 요청 목록 (REQUESTED, 거래처명·업체명·역할) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000004` | 수락 대기 건수 (그룹 가입 요청) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000005` | 그룹 요청 잠금 조회 (본인 행, FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000006` | 그룹 가입 수락·거절 (ACCEPTED·REJECTED, 수락일시) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000007` | (폐지 2027-01-01, D-53) 업체 요청 잠금 조회 (본인 행, 업체 상태·공지방ID, FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000008` | (폐지 2027-01-01, D-53) 업체 구성원 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000009` | (폐지 2027-01-01, D-53) 거래처 요청 잠금 조회 (본인 행, 거래처 방ID, FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000010` | (폐지 2027-01-01, D-53) 거래처 소속 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000011` | (폐지 2027-01-01, D-53) 업무 방 참여자 등록 (퇴장 회원은 재입장) |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000012` | (폐지 2027-01-01, D-53) 입장 시스템 메시지 등록 |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000013` | (폐지 2027-01-01, D-53) 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_MBR_INV_LST_020100_000014` | 요청자 알림 등록 (수락·거절 결과) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`. 다른 회원의 요청 `4030`, 이미 처리된 요청 `4090`

### 3.1 `GET /api/web/dawon/mbr/inv/lst/020100?tabCd=` — 받은 요청 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `tabCd` | string | N | `PENDING`(기본, `REQUESTED`) / `DONE`(최근 30일 `ACCEPTED`·`REJECTED`) |
| Response `data.list[]` | `refTypeCd` | string |  | `GROUP` / `COMPANY` / `PARTNER` |
|  | `refId`, `refNm` | string |  | 그룹·업체·거래처 ID와 이름 |
|  | `companyNm` | string |  | 거래처일 때 업체명 |
|  | `roleCd` | string |  | `GRP_ROLE`·`COMPANY_ROLE`·`PARTNER_ROLE` 값 |
|  | `reqUserNm` | string |  | 요청한 사람 이름. 수락 대기 중이면 마지막으로 요청을 보낸 사람(`MOD_USER_ID`, 거절 후 재요청 시 갱신), 처리 후에는 처음 등록한 사람(`REG_USER_ID`). 시스템 등록이면 NULL(화면 `-`) |
|  | `companyStsCd` | string |  | 업체·거래처 요청의 업체 상태. `SUSPENDED`이면 화면이 수락 버튼을 막고 안내 (2026-12-25) |
|  | `joinStsCd`, `reqDt`, `acceptDt` | string |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`·`_000003`을 각각 조회해 요청 일시 내림차순으로 합칩니다(최대 100건).

### 3.2 `GET /api/web/dawon/mbr/inv/lst/020100/count` — 수락 대기 건수

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `pendingCnt` | number |  | `_000004` |

### 3.3 `PUT /api/web/dawon/mbr/inv/lst/020100` — 수락·거절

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
5. 커밋 후 소켓 발신 — **소켓 서버 구현 전이라 아직 발신하지 않음(2026-12-25)**. 화면은 처리 후 목록을 다시 받고, 보이는 동안 60초마다 다시 받음

- 응답 코드: 다른 회원의 요청은 본인 행 조회로 찾을 수 없으므로 `4040`(MD 공통 문구의 `4030` 대신), 이미 처리 `4090` `ALREADY_DONE`, 정지 업체 수락 `4090` `COMPANY_SUSPENDED`, 형식 오류 `4000`(그룹 `G`+9, 업체 `B`+9, 거래처 `P`+9)
- 입장 시스템 메시지 ID는 공통 `idGenerator`(`TB_CHAT_MSG` `M`+12자리, 2026-12-25 규칙 추가)로 채번하고, 보낸 사람은 수락한 회원, 문구 "OO님이 들어왔습니다."
- 요청자 알림: 요청자가 회원번호(15자리)이고 본인이 아닐 때만. 유형 `SYSTEM`(그룹)·`DLV`(업체·거래처), 제목 "OO님이 소속 요청을 수락했어요 / 거절했어요"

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
| 수신 | `notice:new` | `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 새 소속 요청이 오면 목록·배지 갱신 (발신: `W_Dawon_MBR_GRP_REG_010100`, `W_Dawon_DLV_PRT_REG_010100`, `W_Dawon_DLV_DRV_REG_020100`, `W_Dawon_DLV_CMP_REG_070000`) |
| 발신(BE) | `room:created` | 수락한 회원 `user:{USER_ID}` | `{ roomId, roomTypeCd, roomNm }` | 업무 방 참여 커밋 후 |
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 입장 시스템 메시지 | 커밋 후 |
| 발신(BE) | `notice:new` | 요청자 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 커밋 후 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 (후속 수정 F-07·F-10 — 소속 본인 수락 화면 신규 채번) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_INV_LST_020100` → `W_MeerKat_MBR_INV_LST_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_INV_LST_020100` → `W_Dawon_MBR_INV_LST_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-25 | 개발 | Frontend·Backend 개발 완료: API 3개, Query `_000001`~`_000014` 구현(잠금 조회에 본인 이름 추가), 공통 `idGenerator` 메시지ID 규칙, 헤더·상단 바 "받은 초대" 링크, `requirePgmAuth` 적용, 요청자 표시 기준·응답 코드 보완. 소켓 발신은 소켓 서버 구현 때. 신규 채번 없음 | Claude Code |
| 2026-12-25 | 수정 | 공간톡 상황 심볼 적용(D-30, `DESIGN_SYSTEM.md` §5.2): 빈 목록을 무언 심볼(`symbol="noTalk"`)로 — Frontend만, 신규 채번 없음 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 업체 구성원·거래처 직원 요청과 업무 방 자동 참여 삭제, 그룹 가입 요청만(`refTypeCd=GROUP`). 응답에서 `companyNm`·`companyStsCd`·`roomId` 제외, Query 9개 폐지·`_000004` 변경 | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 수락·거절 결과를 요청한 사람에게 커밋 뒤 `notice:new`로 발신. 알림함의 "바로 가기"로도 들어옴. API·Query 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | D-64: 친구·그룹 화면의 위쪽 탭(`MemberTabs`) 안으로 옮기고 메뉴 이름을 "친구"로 통합, 새 요청을 실시간으로 반영. 직원은 직원 레이아웃에서 봄. API 변경 없음 | Claude Code |
