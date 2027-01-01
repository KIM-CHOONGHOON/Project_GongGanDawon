# W_Dawon_DLV_DRV_REG_020100 (기사 등록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_DRV_REG_020100` · 대응 관리자 `W_Dawon_DLV_DRV_REG_520100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 기사(`DRV`) > 등록(`REG`) |
| 일련번호 | `020100` (Root 02 / Child 01 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_DRV_REG_020100` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_DRV_REG_520100` 기사 소속·상태 정정 |
| 상위 화면 | `W_Dawon_DLV_DRV_LST_020000` 기사 목록 |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | `W_Dawon_DLV_DRV_LST_020000` `+` / 정보 수정 |
| 이동 화면 | 저장 후 목록 복귀 |
| 화면 경로 | `/web/dawon/dlv/drv/reg/020100` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §4 |
| 목적 | 가입한 회원을 휴대전화로 찾아 업체 기사로 등록하고, 차량번호·활동 여부를 관리 |

**화면 구성 (WEB 일반 사용자 레이아웃, 슬라이드 패널 480px)**

| 영역 | 구성 |
|---|---|
| 본문 | APP과 같은 항목, 1열 배치 |
| 하단 바 | "취소" / "저장" |

**동작 규칙**
- 관리자·사장도 기사 역할을 겸할 수 없습니다(한 업체에서 역할 1개). 겸업이 필요하면 별도 업체 역할 확장 검토
- 남은 배정(`ASSIGNED`·`PICKED_UP`)이 있으면 비활동 전환 불가 `4090`

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_DRV_REG_020100` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_DRV_REG_020100.jsx` |
| BE | `W_Dawon_DLV_DRV_REG_020100` | – |
| Route | `Route_W_Dawon_DLV_DRV_REG_020100` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_DRV_REG_020100.js` |
| Service | `Service_W_Dawon_DLV_DRV_REG_020100` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_DRV_REG_020100.js` |
| Query 파일 | `Query_W_Dawon_DLV_DRV_REG_020100` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_DRV_REG_020100.js` |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000001` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000002` | 업체 구성원 여부 확인 (역할·소속 수락 상태) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000003` | 기사 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000004` | 기사 정보 수정 (차량번호·활동 여부) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000005` | 대상 회원 알림 등록 |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000006` | 기사 상세 (소속 수락 상태·MOBILE_ENC) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000007` | 남은 배정 건수 (배차·수거 상태) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000008` | 공지방 퇴장 (해제된 기사) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000009` | 공지방 퇴장 시스템 메시지 등록 |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000010` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000011` | 차량번호·배송 담당 저장 (사장·관리자 포함) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000012` | 기사를 관리자로 지정 (배송 담당 유지) |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000013` | 사용 중인 권역과 이 직원의 담당 여부 |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000014` | 담당 권역 모두 비우기 |
| Query | `Query_W_Dawon_DLV_DRV_REG_020100_000015` | 담당 권역 등록 |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `POST /api/web/dawon/dlv/drv/reg/020100/lookup` — 회원 찾기 (휴대전화)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `phoneNo` | string | Y |  |
| Response `data` | `userId`, `userNm`, `alreadyMbrYn`, `companyRoleCd` |  |  | 이미 구성원이면 역할 표시 |

**처리 순서 (Service)**
1. `_000001` 회원 조회 → 없으면 `4040`
2. `_000002` 구성원 여부 확인

### 3.2 `GET /api/web/dawon/dlv/drv/reg/020100?userId=` — 기사 상세

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `userId`, `userNm`, `phoneMasked`, `vehicleNo`, `activeYn`, `joinDt`, `openAssignCnt` |  |  |  |

### 3.3 `POST /api/web/dawon/dlv/drv/reg/020100` — 기사 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `vehicleNo` | string(20) | N |  |
| Response `data` | `userId` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000002` 구성원 중복 → `4090`
2. `_000003` 등록(`DRIVER`) → `_000005` 대상 회원 알림("{업체}의 기사로 등록되었습니다")
3. 커밋 후 `notice:new` 발신

### 3.4 `PUT /api/web/dawon/dlv/drv/reg/020100` — 기사 정보 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `vehicleNo` | string | N |  |
|  | `activeYn` | string | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `activeYn='N'`이면 `_000007` 남은 배정 건수 확인 → 1건 이상 `4090`
2. `_000004` 수정

### 3.5 후속 수정 반영 (F-08·F-09·F-10, 2026-12-20)

**이 절이 3.1~3.4의 이전 내용보다 우선합니다.** 근거: `10_AUTH_MEMBER.md` §8, `11_FRIEND_CHAT.md` §7-3.

| API | 바뀐 점 |
|---|---|
| `POST .../lookup` | `phoneNo`는 Service가 정규화 → `blindHash` → `_000001`(MOBILE_HASH). 응답 `joinedYn`, `userId`, `userNmMasked`. 미가입이면 `joinedYn='N'` → 화면 "초대" 버튼(→ `W_Dawon_MBR_INV_REG_020000`, `inviteTypeCd='COMPANY'`, `refId=companyId`) |
| `POST .../` (기사 등록) | `_000003`으로 **`JOIN_STS_CD='REQUESTED'`·`ACTIVE_YN='N'`** 등록 → `_000005` 알림("OO 업체가 기사로 초대했어요"). 기사가 `W_Dawon_MBR_INV_LST_020100`에서 수락해야 활동 기사가 되고 업체 공지방(`COMPANY`)에 들어갑니다 |
| `GET ...?userId=` | `joinStsCd`, `mobileNoMasked`(복호화 → 마스킹) 응답. 원문 번호 미응답 (F-09) |
| `PUT .../` (수정) | `activeYn` 변경은 `ACCEPTED` 행만 가능(아니면 `4090`). 수락 대기 행은 차량번호만 수정 |

- `requireCompanyRole(DRIVER)`는 `ACTIVE_YN='Y'`만 통과하므로 수락 전 기사는 배차·기사 업무 화면에 접근할 수 없습니다.

### 3.6 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- `_000002` 결과 처리: 이미 `ACCEPTED`이면 `4090`("이미 업체 구성원입니다"), `REQUESTED`이면 `4090`("수락 대기 중입니다"), `REJECTED`·`CANCELED`이면 `_000003`으로 다시 요청(`REQUESTED`, `ACTIVE_YN='N'`). 다른 역할(사장·관리자)로 수락된 회원은 기사로 등록하지 않습니다(`4090`).

### 3.7 개발 확정 사항 (D-37, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.** 모든 API는 운영(`ACTIVE`) 업체의 사장·관리자만 씁니다.

| API | 확정 내용 |
|---|---|
| `POST /lookup` | 요청 `mobileNo`. 응답 `joinedYn`, `userNmMasked`, `canInviteYn`, `reasonCd`(`SELF`·`ALREADY_MEMBER`·`ALREADY_REQUESTED`), `companyRoleCd`. **`userId`는 내려 주지 않음.** 10분 30회 |
| `GET ?userId=` | 이 업체의 기사만(사장·관리자·취소한 초대는 `4040`). `openAssignCnt` = 날짜와 관계없이 배차·수거 상태 건수 |
| `POST /` | `mobileNo`(새 초대) **또는** `userId`(해제·거절한 기사 다시 초대) 중 하나 + `vehicleNo`(다시 초대 때 안 보내면 유지). 10분 20회. 미가입은 `joinedYn='N'` |
| `PUT /` | `vehicleNo` 수정 **또는** `activeYn='N'` 중 하나. `activeYn='N'`은 활동 기사면 해제(`DEACTIVATED`), 수락 대기면 초대 취소(`CANCELED`). `activeYn='Y'`는 받지 않음(`4000`) |

- **해제**: 업체 공지방에서도 퇴장(시스템 메시지·`room:member-left`)하고 기사에게 알림. 다시 함께하려면 재초대와 본인 수락(사장·관리자와 같은 D-35 규칙)
- 배차·수거 상태 배송이 남으면 해제 불가 `4090` `OPEN_ASSIGN`
- 사장·관리자는 같은 업체의 기사를 겸할 수 없음 `4090` `ALREADY_MEMBER`
- 변경은 업체 행부터 잠가 한 줄로 처리(동시 초대 1건만 성공). **배차 화면(`W_Dawon_DLV_GRP_MNG_040000`)도 배정 전에 기사의 활동 여부를 잠금 조회로 확인해야** 해제와 배정이 겹치지 않음
- 미가입 번호는 안내만 표시. "초대" 버튼은 `W_Dawon_MBR_INV_REG_020000` 개발 때 연결
- 화면은 `W_Dawon_DLV_DRV_LST_020000` 위의 슬라이드 패널이고, 고른 기사는 라우터 state로 넘김(주소에 회원번호 없음). 새 탭에서 주소로 바로 열면 새 기사 등록

### 3.8 개발 확정 사항 (D-46, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 내용 |
|---|---|
| `PUT /` | `vehicleNo`·`driveYn`·`zoneIds[]`(최대 50개) 저장. 보내지 않은 값은 그대로. `activeYn = N`(해제)과 함께 보낼 수 없음 |
| `PUT /promote` | 신규. 대표(사장)가 활동 중인 기사를 관리자로 지정(`OWNER_ONLY`·`NOT_ACTIVE`). 다시 초대하지 않고, 맡은 배송은 그대로 |
| `GET /` | `companyRoleCd`·`driveYn`·`zones[]`·`canPromoteYn`·`meYn` 추가 |

- **배송관리자** = 배송사로 등록한 대표, 또는 대표가 지정한 직원(관리자). D-37의 "사장·관리자는 기사를 겸할 수 없음"은 **배송 담당**(`DRIVE_YN`)으로 바뀜 — 사장·관리자도 켜면 배차를 받음
- 배송 담당을 끄려면 맡은 배송이 없어야 함(`OPEN_ASSIGN`). 끄거나 해제하면 담당 권역도 비움
- 관리자를 다시 기사로 바꾸려면 업체 설정에서 활동을 해제한 뒤 기사로 다시 초대

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_COMPANY_MBR` | SELECT, INSERT, UPDATE |  |
| `TB_USER` | SELECT |  |
| `TB_DLV_REQ` | SELECT |  |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='DLV'` |
| `TB_DLV_COMPANY` | SELECT | 업체명·공지방ID (잠금) |
| `TB_CHAT_ROOM_MBR`·`TB_CHAT_MSG`·`TB_CHAT_ROOM` | UPDATE, INSERT | 해제한 기사 공지방 퇴장 |
| `TB_DLV_ZONE_MBR`·`TB_DLV_ZONE` | SELECT, INSERT, DELETE | 담당 권역 (D-46) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 기사 초대·해제 커밋 후 |
| 발신(BE) | `message:new`, `room:member-left` | 업체 공지방 `room:{ROOM_ID}`(퇴장자는 `user:{USER_ID}`에도) | 시스템 메시지 / `{ roomId, userIds, newOwnerUserId }` | 기사 해제 커밋 후 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_DRV_REG_020100` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-08·F-09·F-10 반영: 해시 조회·미가입 초대, 기사 본인 수락(`REQUESTED`), 연락처 마스킹 | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 구성원 여부 확인의 수락 상태별 처리 명시 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_DRV_REG_020100` → `W_MeerKat_DLV_DRV_REG_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_DRV_REG_020100` → `W_Dawon_DLV_DRV_REG_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-37 확정·FE·BE 개발 완료: 회원번호 미응답, 다시 초대·초대 취소, 해제 시 공지방 퇴장. Query `_000001`~`_000007` 구현·`_000008`~`_000010` 신규 | Claude Code |
| 2026-12-26 | 수정 | D-38: 공통 `withTransactionRetry` 사용(동시 변경으로 되돌려진 트랜잭션만 다시 실행, 동작 변화 없음) | Claude Code |
| 2026-12-27 | 수정 | D-46 확정·FE·BE 개발 완료: 배송 담당·담당 권역 저장, 관리자 지정(`PUT /promote`). Query `_000011`~`_000015` 신규 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
