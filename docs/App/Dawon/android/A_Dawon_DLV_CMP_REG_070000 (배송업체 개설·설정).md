# A_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | APP |
| 분류 | 배송(`DLV`) > 업체(`CMP`) > 등록(`REG`) |
| 일련번호 | `070000` (Root 07 — 대분류 `DLV` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_DLV_CMP_REG_070000` · WEB 관리자 `W_Dawon_DLV_CMP_REG_570000` |
| 상위 화면 | – |
| 주 사용자 | 업체 사장 |
| 진입 | 내 정보 "배송업체", 업체 선택 드롭다운 "업체 개설" |
| 이동 화면 | 개설 후 `A_Dawon_DLV_PRT_LST_010000` |
| 화면 경로 | `/app/dawon/dlv/cmp/reg/070000` |
| 접근 권한 | 개설·내 업체 조회: `requireAuth` / 설정·구성원·권역: `requireCompanyRole(OWNER)` (관리자는 조회만) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §3~§5, `04_DLV_GROUP_DISPATCH.md` §1 |
| 목적 | 배송업체를 개설(서비스 운영자 승인 대기)하고, 업체 설정·관리자 구성원·배송 권역을 관리 |

**화면 구성 (모바일 390×844)**
- 탭 4개: 기본 정보 / 설정 / 구성원 / 권역
- 기본 정보: 업체명*, 사업자등록번호, 대표 전화, 주소, 상태 배지(승인 대기·운영·정지)
- 설정: 당일 마감 시각, 자동 접수, 묶음 반경(m)·최대 봉투 수, 배송 파일 보관 일수(1~90), AI 문구 분석 사용
- 구성원: 사장·관리자 목록(역할 변경·활동 해제), "관리자 초대"(휴대전화). 기사는 기사 메뉴에서 관리
- 권역: 권역 목록(거래처 수), 추가·수정(이름·중심 주소·반경)·사용 중지

**동작 규칙**
- 개설 직후 `COMPANY_STS_CD='PENDING'`. 서비스 운영자가 승인(`W_Dawon_DLV_CMP_REG_570000`)해야 요청 등록 등 업무 API 사용 가능
- 사장은 자기 역할을 내릴 수 없고, 업체에 사장이 최소 1명 남아야 함
- 권역 중심 좌표는 입력 주소를 공통 지오코딩 어댑터로 변환
- 사용 중지한 권역의 거래처는 기본 권역이 NULL로 바뀌지 않고 유지(자동 묶음에서만 제외)
- 승인 대기(`PENDING`) 업체의 사장도 이 화면의 기본 정보·설정·구성원·권역 API는 사용해야 하므로, `requireCompanyRole`에 업체 상태 예외 옵션(예: `{ allowPending: true }`)이 필요합니다(공통 인프라 `common/auth.js` 변경 — 구현 착수 시 별도 승인)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_DLV_CMP_REG_070000` | `App/Dawon/src/pages/dlv/A_Dawon_DLV_CMP_REG_070000.jsx` |
| BE | `A_Dawon_DLV_CMP_REG_070000` | – |
| Route | `Route_A_Dawon_DLV_CMP_REG_070000` | `backend/src/routes/app/dawon/dlv/Route_A_Dawon_DLV_CMP_REG_070000.js` |
| Service | `Service_A_Dawon_DLV_CMP_REG_070000` | `backend/src/services/app/dawon/dlv/Service_A_Dawon_DLV_CMP_REG_070000.js` |
| Query 파일 | `Query_A_Dawon_DLV_CMP_REG_070000` | `backend/src/queries/app/dawon/dlv/Query_A_Dawon_DLV_CMP_REG_070000.js` |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000001` | 내 업체 목록 (역할·상태) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000002` | 업체 상세·설정 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000003` | 사업자등록번호 중복 확인 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000004` | 업체 등록 (승인 대기) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000005` | 개설자 사장 등록 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000006` | 업체 정보·설정 수정 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000007` | 구성원 목록 (사장·관리자, 소속 수락 상태·MOBILE_ENC) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000008` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000009` | 관리자 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000010` | 구성원 역할·활동 변경 (ACCEPTED 행만, 수락 대기는 CANCELED) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000011` | 권역 목록 (거래처 수) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000012` | 권역 등록 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000013` | 권역 수정 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000014` | 권역 사용 중지 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000015` | 대상 회원 알림 등록 (초대·역할 변경·승인 요청) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000016` | 서비스 운영자 목록 (승인 요청 알림 대상) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000017` | 업체 공지방 등록 (ROOM_TYPE_CD='COMPANY') |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000018` | 공지방 참여자 등록 (개설자 OWNER) |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000019` | 공지방 개설 시스템 메시지 등록 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000020` | 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_DLV_CMP_REG_070000_000021` | 업체 공지방ID 갱신 |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/app/dawon/dlv/cmp/reg/070000?companyId=` — 내 업체 목록·상세

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.myCompanies[]` | `companyId`, `companyNm`, `companyRoleCd`, `companyStsCd` |  |  |  |
| `data.company` | (기본 정보·설정 전체) |  |  | `companyId` 지정 시 |

**처리 순서 (Service)**
1. `_000001` 내 업체 → `_000002` 상세

### 3.2 `POST /api/app/dawon/dlv/cmp/reg/070000/check` — 사업자번호 중복 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `bizRegNo` | string | Y |  |
| Response `data` | `dupYn` |  |  |  |

### 3.3 `POST /api/app/dawon/dlv/cmp/reg/070000` — 업체 개설

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `companyNm` | string(100) | Y |  |
|  | `bizRegNo`, `telNo`, `addr` | string | N |  |
| Response `data` | `companyId`, `companyStsCd` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000003` 중복 → `COMPANY_ID` 채번 → `_000004` 등록(`PENDING`) → `_000005` 개설자 `OWNER` 등록
2. `_000016` 서비스 운영자 목록 → `_000015` 승인 요청 알림 → 커밋 후 `notice:new`

### 3.4 `PUT /api/app/dawon/dlv/cmp/reg/070000/setting` — 업체 정보·설정 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `companyNm`, `telNo`, `addr` | string | N |  |
|  | `cutoffTm` | string | N | `HH:mm` |
|  | `autoAcceptYn`, `parseLlmYn` | string | N |  |
|  | `groupRadiusM` | number | N | 100~20000 |
|  | `groupMaxBag` | number | N | 1~999 |
|  | `fileRetentionDays` | number | N | 1~90 |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 수정 (보관 일수 변경은 이후 업로드부터 적용)

### 3.5 `GET /api/app/dawon/dlv/cmp/reg/070000/members` — 구성원 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `userId`, `userNm`, `phoneMasked`, `companyRoleCd`, `activeYn`, `joinDt` |  |  | 사장·관리자 |

### 3.6 `POST /api/app/dawon/dlv/cmp/reg/070000/members` — 관리자 초대

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `phoneNo` | string | Y |  |
|  | `companyRoleCd` | string | Y | `MANAGER` / `OWNER` |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000008` 회원 조회 → 없으면 `4040` → `_000009` 등록(이미 기사면 `4090`) → `_000015` 알림

### 3.7 `PUT /api/app/dawon/dlv/cmp/reg/070000/members` — 역할·활동 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `companyRoleCd` | string | N |  |
|  | `activeYn` | string | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. 본인 강등·마지막 사장 해제 금지(`4030`) → `_000010` 변경 → `_000015` 알림

### 3.8 `GET /api/app/dawon/dlv/cmp/reg/070000/zones` — 권역 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `zoneId`, `zoneNm`, `centerLat`, `centerLng`, `radiusM`, `sortOrd`, `useYn`, `partnerCnt` |  |  |  |

### 3.9 `POST /api/app/dawon/dlv/cmp/reg/070000/zones` — 권역 추가

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `zoneNm` | string(100) | Y |  |
|  | `centerAddr` | string | N | 좌표 변환용 |
|  | `radiusM` | number | N |  |
|  | `sortOrd` | number | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. 지오코딩 → `ZONE_ID` 채번 → `_000012`

### 3.10 `PUT /api/app/dawon/dlv/cmp/reg/070000/zones` — 권역 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `zoneId` | string | Y |  |
|  | (추가 항목) |  | N |  |

**처리 순서 (Service)**
1. `_000013`

### 3.11 `PUT /api/app/dawon/dlv/cmp/reg/070000/zones/disable` — 권역 사용 중지

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `zoneId` | string | Y |  |

**처리 순서 (Service)**
1. `_000014` `USE_YN='N'`

### 3.12 후속 수정 반영 (F-08·F-09·F-10, 2026-12-20)

**이 절이 3.3·3.5~3.7의 이전 내용보다 우선합니다.** 근거: `11_FRIEND_CHAT.md` §7-3, `10_AUTH_MEMBER.md` §8.

| API | 바뀐 점 |
|---|---|
| `POST .../` (업체 개설) | 1단계 뒤에 **업체 공지방 자동 개설**: `ROOM_ID` 채번 → `_000017`(`COMPANY`, 방 이름 = 업체명) → `_000018` 개설자 `OWNER` → `_000019` 개설 메시지 → `_000020` → `_000021` `TB_DLV_COMPANY.ROOM_ID`. 응답에 `roomId` 추가. 커밋 후 개설자에게 `room:created` |
| `GET .../members` | `joinStsCd`, `mobileNoMasked`(복호화 → 마스킹) 응답 (F-09) |
| `POST .../members` (관리자 초대) | `phoneNo` → `blindHash` → `_000008`. 미가입이면 `joinedYn='N'` → 화면 "초대" 버튼(`A_Dawon_MBR_INV_REG_020000`, `COMPANY`). 가입 회원이면 `_000009` **`REQUESTED`·`ACTIVE_YN='N'`** → `_000015` 알림. 수락은 `A_Dawon_MBR_INV_LST_020100`(수락 시 공지방 참여) |
| `PUT .../members` | 역할·활동 변경은 `ACCEPTED` 행만. 수락 대기 행에 `activeYn='N'`을 보내면 요청 취소(`CANCELED`) |

- 업체가 `PENDING`(승인 대기)이어도 공지방은 개설합니다. 기사·관리자는 수락 시점에 공지방에 들어갑니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_COMPANY` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_COMPANY_MBR` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_ZONE` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_PARTNER` | SELECT | 권역별 거래처 수 |
| `TB_USER` | SELECT | `USER_ROLE_CD='ADMIN'` 조회 포함 |
| `TB_NOTICE_MSG` | INSERT |  |
| `TB_CHAT_ROOM` | INSERT, UPDATE | 업체 공지방 (F-10) |
| `TB_CHAT_ROOM_MBR` | INSERT | 공지방 개설자 (F-10) |
| `TB_CHAT_MSG` | INSERT | 공지방 개설 메시지 (F-10) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 초대·역할 변경·승인 요청 커밋 후 |

### 5.2 R2

- R2 처리 없음.

- 발신(BE) `room:created` → 개설자 `user:{USER_ID}` `{ roomId, roomTypeCd:'COMPANY', roomNm }`, 업체 개설 커밋 후 (F-10)

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-08·F-09·F-10 반영: 업체 공지방(`COMPANY`) 자동 개설, 해시 조회·미가입 초대, 구성원 본인 수락, 연락처 마스킹 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_DLV_CMP_REG_070000` → `A_MeerKat_DLV_CMP_REG_070000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_DLV_CMP_REG_070000` → `A_Dawon_DLV_CMP_REG_070000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-27 | 수정 | D-46·D-48·D-49 결정 기록: APP 코드 개발 때 `W_Dawon_DLV_CMP_REG_070000` §3.14의 확정 사항을 같게 적용 (문서만) | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
