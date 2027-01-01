# A_Dawon_DLV_DRV_REG_020100 (기사 등록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | APP |
| 분류 | 배송(`DLV`) > 기사(`DRV`) > 등록(`REG`) |
| 일련번호 | `020100` (Root 02 / Child 01 — 대분류 `DLV` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_DLV_DRV_REG_020100` · WEB 관리자 `W_Dawon_DLV_DRV_REG_520100` |
| 상위 화면 | `A_Dawon_DLV_DRV_LST_020000` 기사 목록 |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | `A_Dawon_DLV_DRV_LST_020000` `+` / 정보 수정 |
| 이동 화면 | 저장 후 목록 복귀 |
| 화면 경로 | `/app/dawon/dlv/drv/reg/020100` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §4 |
| 목적 | 가입한 회원을 휴대전화로 찾아 업체 기사로 등록하고, 차량번호·활동 여부를 관리 |

**화면 구성 (모바일 390×844)**
- 등록 모드: 휴대전화 입력 → "찾기" → 회원 이름 확인 카드 → 차량번호 입력 → "기사 등록"
- 수정 모드: 이름·휴대전화(읽기 전용), 차량번호, 활동 여부 스위치
- 비활동 전환 시 남은 배정 건이 있으면 경고 다이얼로그("배정 n건을 먼저 해제하세요")

**동작 규칙**
- 관리자·사장도 기사 역할을 겸할 수 없습니다(한 업체에서 역할 1개). 겸업이 필요하면 별도 업체 역할 확장 검토
- 남은 배정(`ASSIGNED`·`PICKED_UP`)이 있으면 비활동 전환 불가 `4090`

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_DLV_DRV_REG_020100` | `App/Dawon/src/pages/dlv/A_Dawon_DLV_DRV_REG_020100.jsx` |
| BE | `A_Dawon_DLV_DRV_REG_020100` | – |
| Route | `Route_A_Dawon_DLV_DRV_REG_020100` | `backend/src/routes/app/dawon/dlv/Route_A_Dawon_DLV_DRV_REG_020100.js` |
| Service | `Service_A_Dawon_DLV_DRV_REG_020100` | `backend/src/services/app/dawon/dlv/Service_A_Dawon_DLV_DRV_REG_020100.js` |
| Query 파일 | `Query_A_Dawon_DLV_DRV_REG_020100` | `backend/src/queries/app/dawon/dlv/Query_A_Dawon_DLV_DRV_REG_020100.js` |
| Query | `Query_A_Dawon_DLV_DRV_REG_020100_000001` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) |
| Query | `Query_A_Dawon_DLV_DRV_REG_020100_000002` | 업체 구성원 여부 확인 (역할·소속 수락 상태) |
| Query | `Query_A_Dawon_DLV_DRV_REG_020100_000003` | 기사 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) |
| Query | `Query_A_Dawon_DLV_DRV_REG_020100_000004` | 기사 정보 수정 (차량번호·활동 여부) |
| Query | `Query_A_Dawon_DLV_DRV_REG_020100_000005` | 대상 회원 알림 등록 |
| Query | `Query_A_Dawon_DLV_DRV_REG_020100_000006` | 기사 상세 (소속 수락 상태·MOBILE_ENC) |
| Query | `Query_A_Dawon_DLV_DRV_REG_020100_000007` | 남은 배정 건수 (배차·수거 상태) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `POST /api/app/dawon/dlv/drv/reg/020100/lookup` — 회원 찾기 (휴대전화)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `phoneNo` | string | Y |  |
| Response `data` | `userId`, `userNm`, `alreadyMbrYn`, `companyRoleCd` |  |  | 이미 구성원이면 역할 표시 |

**처리 순서 (Service)**
1. `_000001` 회원 조회 → 없으면 `4040`
2. `_000002` 구성원 여부 확인

### 3.2 `GET /api/app/dawon/dlv/drv/reg/020100?userId=` — 기사 상세

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `userId`, `userNm`, `phoneMasked`, `vehicleNo`, `activeYn`, `joinDt`, `openAssignCnt` |  |  |  |

### 3.3 `POST /api/app/dawon/dlv/drv/reg/020100` — 기사 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `vehicleNo` | string(20) | N |  |
| Response `data` | `userId` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000002` 구성원 중복 → `4090`
2. `_000003` 등록(`DRIVER`) → `_000005` 대상 회원 알림("{업체}의 기사로 등록되었습니다")
3. 커밋 후 `notice:new` 발신

### 3.4 `PUT /api/app/dawon/dlv/drv/reg/020100` — 기사 정보 수정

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
| `POST .../lookup` | `phoneNo`는 Service가 정규화 → `blindHash` → `_000001`(MOBILE_HASH). 응답 `joinedYn`, `userId`, `userNmMasked`. 미가입이면 `joinedYn='N'` → 화면 "초대" 버튼(→ `A_Dawon_MBR_INV_REG_020000`, `inviteTypeCd='COMPANY'`, `refId=companyId`) |
| `POST .../` (기사 등록) | `_000003`으로 **`JOIN_STS_CD='REQUESTED'`·`ACTIVE_YN='N'`** 등록 → `_000005` 알림("OO 업체가 기사로 초대했어요"). 기사가 `A_Dawon_MBR_INV_LST_020100`에서 수락해야 활동 기사가 되고 업체 공지방(`COMPANY`)에 들어갑니다 |
| `GET ...?userId=` | `joinStsCd`, `mobileNoMasked`(복호화 → 마스킹) 응답. 원문 번호 미응답 (F-09) |
| `PUT .../` (수정) | `activeYn` 변경은 `ACCEPTED` 행만 가능(아니면 `4090`). 수락 대기 행은 차량번호만 수정 |

- `requireCompanyRole(DRIVER)`는 `ACTIVE_YN='Y'`만 통과하므로 수락 전 기사는 배차·기사 업무 화면에 접근할 수 없습니다.

### 3.6 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- `_000002` 결과 처리: 이미 `ACCEPTED`이면 `4090`("이미 업체 구성원입니다"), `REQUESTED`이면 `4090`("수락 대기 중입니다"), `REJECTED`·`CANCELED`이면 `_000003`으로 다시 요청(`REQUESTED`, `ACTIVE_YN='N'`). 다른 역할(사장·관리자)로 수락된 회원은 기사로 등록하지 않습니다(`4090`).

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_COMPANY_MBR` | SELECT, INSERT, UPDATE |  |
| `TB_USER` | SELECT |  |
| `TB_DLV_REQ` | SELECT |  |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='DLV'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 기사 등록 커밋 후 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-08·F-09·F-10 반영: 해시 조회·미가입 초대, 기사 본인 수락(`REQUESTED`), 연락처 마스킹 | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 구성원 여부 확인의 수락 상태별 처리 명시 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_DLV_DRV_REG_020100` → `A_MeerKat_DLV_DRV_REG_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_DLV_DRV_REG_020100` → `A_Dawon_DLV_DRV_REG_020100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-27 | 수정 | D-46 결정 기록: APP 코드 개발 때 `W_Dawon_DLV_DRV_REG_020100` §3.8의 확정 사항을 같게 적용 (문서만) | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
