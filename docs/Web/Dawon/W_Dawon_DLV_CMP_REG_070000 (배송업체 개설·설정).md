# W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_CMP_REG_070000` · 대응 관리자 `W_Dawon_DLV_CMP_REG_570000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 업체(`CMP`) > 등록(`REG`) |
| 일련번호 | `070000` (Root 07 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_CMP_REG_070000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_CMP_REG_570000` 배송업체 승인·정지 관리 |
| 상위 화면 | – |
| 주 사용자 | 업체 사장 |
| 진입 | 헤더 "배송업체", 화면 오른쪽 위 "+ 업체 개설" |
| 이동 화면 | 개설 후 이 화면의 기본 정보 탭 (거래처 목록 `W_Dawon_DLV_PRT_LST_010000`은 개발 뒤 연결, D-35) |
| 화면 경로 | `/web/dawon/dlv/cmp/reg/070000` |
| 접근 권한 | 개설·내 업체 조회: `requireAuth` / 설정·구성원·권역: `requireCompanyRole(OWNER)` (관리자는 조회만) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §3~§5, `04_DLV_GROUP_DISPATCH.md` §1 |
| 목적 | 배송업체를 개설(서비스 운영자 승인 대기)하고, 업체 설정·관리자 구성원·배송 권역을 관리 |

**화면 구성 (WEB 일반 사용자 레이아웃, 탭 페이지 (본문 최대 960px))**

| 영역 | 구성 |
|---|---|
| 탭 | APP과 같은 4개 탭 |
| 권역 탭 | 표 + 우측 편집 패널 |

**동작 규칙**
- 개설 직후 `COMPANY_STS_CD='PENDING'`. 서비스 운영자가 승인(`W_Dawon_DLV_CMP_REG_570000`)해야 요청 등록 등 업무 API 사용 가능
- 사장은 자기 역할을 내릴 수 없고, 업체에 사장이 최소 1명 남아야 함
- 권역 중심 좌표는 입력 주소를 공통 지오코딩 어댑터로 변환
- 사용 중지한 권역의 거래처는 기본 권역이 NULL로 바뀌지 않고 유지(자동 묶음에서만 제외)
- 승인 대기(`PENDING`) 업체의 사장도 이 화면의 기본 정보·설정·구성원·권역 API는 사용해야 하므로, `requireCompanyRole`에 업체 상태 예외 옵션(예: `{ allowPending: true }`)이 필요합니다(공통 인프라 `common/auth.js` 변경 — 구현 착수 시 별도 승인)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_CMP_REG_070000` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_CMP_REG_070000.jsx` (하위 모듈 `.Tabs.jsx` 구성원·권역 탭, `.module.css`), `Web/Dawon/src/api/W_Dawon_DLV_CMP_REG_070000.api.js` |
| BE | `W_Dawon_DLV_CMP_REG_070000` | – |
| Route | `Route_W_Dawon_DLV_CMP_REG_070000` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_CMP_REG_070000.js` |
| Service | `Service_W_Dawon_DLV_CMP_REG_070000` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_CMP_REG_070000.js` |
| Query 파일 | `Query_W_Dawon_DLV_CMP_REG_070000` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_CMP_REG_070000.js` |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000001` | 내 업체 목록 (역할·상태) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000002` | 업체 상세·설정 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000003` | 사업자등록번호 중복 확인 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000004` | 업체 등록 (승인 대기) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000005` | 개설자 사장 등록 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000006` | 업체 정보·설정 수정 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000007` | 구성원 목록 (사장·관리자, 소속 수락 상태·MOBILE_ENC) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000008` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000009` | 관리자 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000010` | 구성원 역할·활동 변경 (ACCEPTED 행만, 수락 대기는 CANCELED) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000011` | 권역 목록 (거래처 수) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000012` | 권역 등록 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000013` | 권역 수정 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000014` | 권역 사용 중지 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000015` | 대상 회원 알림 등록 (초대·역할 변경·승인 요청) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000016` | 서비스 운영자 목록 (승인 요청 알림 대상) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000017` | 업체 공지방 등록 (ROOM_TYPE_CD='COMPANY') |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000018` | 공지방 참여자 등록 (개설자 OWNER) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000019` | 공지방 개설 시스템 메시지 등록 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000020` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000021` | 업체 공지방ID 갱신 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000022` | 내 사업자 정보 (개설 자격) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000023` | 구성원 잠금 조회 (역할·활동·수락 상태, FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000024` | 공지방 퇴장 (활동 해제된 구성원) |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000025` | 해제한 구성원이 나가야 할 거래처 방 목록 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000026` | 구성원이 맡은 남은 배송 건수 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000027` | 해제한 구성원의 담당 권역 비우기 |
| Query | `Query_W_Dawon_DLV_CMP_REG_070000_000028` | 해제한 구성원의 배송 담당 끄기 |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/web/dawon/dlv/cmp/reg/070000?companyId=` — 내 업체 목록·상세

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.myCompanies[]` | `companyId`, `companyNm`, `companyRoleCd`, `companyStsCd` |  |  |  |
| `data.company` | (기본 정보·설정 전체) |  |  | `companyId` 지정 시 |

**처리 순서 (Service)**
1. `_000001` 내 업체 → `_000002` 상세

### 3.2 `POST /api/web/dawon/dlv/cmp/reg/070000/check` — 사업자번호 중복 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `bizRegNo` | string | Y |  |
| Response `data` | `dupYn` |  |  |  |

### 3.3 `POST /api/web/dawon/dlv/cmp/reg/070000` — 업체 개설

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `companyNm` | string(100) | Y |  |
|  | `bizRegNo`, `telNo`, `addr` | string | N |  |
| Response `data` | `companyId`, `companyStsCd` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000003` 중복 → `COMPANY_ID` 채번 → `_000004` 등록(`PENDING`) → `_000005` 개설자 `OWNER` 등록
2. `_000016` 서비스 운영자 목록 → `_000015` 승인 요청 알림 → 커밋 후 `notice:new`

### 3.4 `PUT /api/web/dawon/dlv/cmp/reg/070000/setting` — 업체 정보·설정 수정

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

### 3.5 `GET /api/web/dawon/dlv/cmp/reg/070000/members` — 구성원 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `userId`, `userNm`, `phoneMasked`, `companyRoleCd`, `activeYn`, `joinDt` |  |  | 사장·관리자 |

### 3.6 `POST /api/web/dawon/dlv/cmp/reg/070000/members` — 관리자 초대

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `phoneNo` | string | Y |  |
|  | `companyRoleCd` | string | Y | `MANAGER` / `OWNER` |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000008` 회원 조회 → 없으면 `4040` → `_000009` 등록(이미 기사면 `4090`) → `_000015` 알림

### 3.7 `PUT /api/web/dawon/dlv/cmp/reg/070000/members` — 역할·활동 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `companyRoleCd` | string | N |  |
|  | `activeYn` | string | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. 본인 강등·마지막 사장 해제 금지(`4030`) → `_000010` 변경 → `_000015` 알림

### 3.8 `GET /api/web/dawon/dlv/cmp/reg/070000/zones` — 권역 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `zoneId`, `zoneNm`, `centerLat`, `centerLng`, `radiusM`, `sortOrd`, `useYn`, `partnerCnt` |  |  |  |

### 3.9 `POST /api/web/dawon/dlv/cmp/reg/070000/zones` — 권역 추가

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `zoneNm` | string(100) | Y |  |
|  | `centerAddr` | string | N | 좌표 변환용 |
|  | `radiusM` | number | N |  |
|  | `sortOrd` | number | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. 지오코딩 → `ZONE_ID` 채번 → `_000012`

### 3.10 `PUT /api/web/dawon/dlv/cmp/reg/070000/zones` — 권역 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `zoneId` | string | Y |  |
|  | (추가 항목) |  | N |  |

**처리 순서 (Service)**
1. `_000013`

### 3.11 `PUT /api/web/dawon/dlv/cmp/reg/070000/zones/disable` — 권역 사용 중지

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
| `POST .../members` (관리자 초대) | `phoneNo` → `blindHash` → `_000008`. 미가입이면 `joinedYn='N'` → 화면 "초대" 버튼(`W_Dawon_MBR_INV_REG_020000`, `COMPANY`). 가입 회원이면 `_000009` **`REQUESTED`·`ACTIVE_YN='N'`** → `_000015` 알림. 수락은 `W_Dawon_MBR_INV_LST_020100`(수락 시 공지방 참여) |
| `PUT .../members` | 역할·활동 변경은 `ACCEPTED` 행만. 수락 대기 행에 `activeYn='N'`을 보내면 요청 취소(`CANCELED`) |

- 업체가 `PENDING`(승인 대기)이어도 공지방은 개설합니다. 기사·관리자는 수락 시점에 공지방에 들어갑니다.

### 3.13 개발 확정 사항 (D-35, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 확정 내용 |
|---|---|
| `GET /` | `myCompanies[]`(내가 활동 중인 사장·관리자 업체) + `open` `{ canOpenYn, reasonCd, bizRegNo, addr }` + `company`(`companyId` 지정 시, `companyRoleCd` 포함). `reasonCd`: `NOT_CARRIER` 배송사 회원 아님 / `NOT_VERIFIED` 직원 확인 전 / `DUP_BIZ` 같은 번호 업체 있음. 내 업체가 아니면 `4030` |
| `POST /check` | **폐지** — 사업자등록번호를 입력받지 않아 `GET /`의 `open`으로 대신 |
| `POST /` (개설) | **공간다원 직원이 확인(`VERIFIED`)한 배송사(`CARRIER`) 회원만**(`_000022`). 사업자등록번호는 회원 정보 값을 저장하고 입력받지 않음. 요청은 `companyNm`(필수)·`telNo`·`addr`. 채번 잠금 뒤 `_000003` 중복 확인으로 동시 개설도 1건만 |
| `PUT /setting` | 보낸 항목만 수정. `telNo`·`addr`은 빈 값이면 지움. 사업자등록번호는 바꿀 수 없음 |
| `POST /room` (신규) | 공지방이 없는 업체에 공지방 만들기(활동 구성원 모두 참여). 이미 있으면 `4090` `ROOM_EXISTS` |
| `GET /members` | 사장·관리자만(취소한 요청 제외), `mobileNoMasked`·`meYn` |
| `POST /members` | 요청 `mobileNo`·`companyRoleCd`. 미가입이면 `joinedYn='N'` 안내만(회원 초대 화면은 개발 뒤 연결). `4090`: `SELF`·`ALREADY_REQUESTED`·`ALREADY_MEMBER`. 해제·거절·취소 회원은 다시 초대. IP당 10분 20회 한도 |
| `PUT /members` | 역할 변경(`companyRoleCd`) 또는 활동 해제·초대 취소(`activeYn='N'`) 중 하나. **기사 행은 대상 아님**(`4040`). 구성원을 `_000023`으로 잠그고 요청자가 아직 활동 중인 사장인지 다시 확인(두 사장이 서로 해제해도 1명은 남음). **활동 해제하면 업체 공지방에서도 퇴장**(`_000024`) |
| `GET·POST·PUT /zones` | 중심 주소를 `TB_DLV_ZONE.CENTER_ADDR`에 저장. 지오코딩 어댑터가 없어 좌표는 비우고 "위치 확인 필요"(`geoYn='N'`)로 표시, 주소를 바꾸면 기존 좌표를 지움. 수정·중지는 사용 중인 권역만 |

- 권한: 조회는 사장·관리자(`PENDING`·`ACTIVE`·`SUSPENDED`), 변경은 사장만(`PENDING`·`ACTIVE`). 공통 인프라 `requireCompanyRole(roles, { allowSts })`(`common/auth.js`).
- 공지방 이름은 만들 때의 업체명이며, 업체명을 바꿔도 따라 바뀌지 않습니다.
- 대화방 배송(D-34)은 같은 사업자등록번호의 확인된 배송사 회원을 업체 관리자로 인정하므로, 이 화면에서 활동을 해제해도 그 회원의 회원 정보가 같은 번호로 남아 있으면 참여 중인 다른 대화방의 배송 권한은 유지됩니다(후속 검토).
- (D-36) `GET /`의 `company`에 `stsReasonCn`·`stsChgDt` 추가. 승인 대기면 "보완 요청", 정지면 "정지 사유"로 화면 위쪽에 표시(처리자는 내려 주지 않음).
- (D-37) 화면 위쪽에 "기사 관리" 버튼(운영 업체만) → `W_Dawon_DLV_DRV_LST_020000`.
- (D-38) 구성원 활동을 해제하면 업체 공지방과 함께 **이 업체의 거래처 방에서도 퇴장**(`_000025`). 그 거래처의 활동 직원이면 그 방에는 남음. 화면 위쪽에 "거래처 관리" 버튼(운영 업체만) → `W_Dawon_DLV_PRT_LST_010000`.

### 3.14 개발 확정 사항 (D-46·D-48·D-49, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

- **직원 배송 알림 설정**(`PUT /setting`): `smsNotiYn`(푸시를 못 받으면 문자 보내기, 기본 끔 — 문자 요금 발생)·`smsDayLimit`(하루 문자 한도 1~1,000, 기본 100)
- **구성원 해제**: 맡은 배송이 남아 있으면 해제 불가(`OPEN_ASSIGN`). 해제하면 담당 권역과 배송 담당도 함께 정리
- **권역 좌표**: 중심 주소를 저장하면 공통 배치(`batch/geoFillBatch.js`)가 좌표를 채움. 못 찾으면 "위치 확인 필요"로 남고 하루 뒤 다시 시도
- **묶음 반경**: 권역에 반경이 없을 때의 기본값이자 권역 밖 배송지를 모으는 거리 기준

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_COMPANY` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_COMPANY_MBR` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_ZONE` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_PARTNER` | SELECT | 권역별 거래처 수 |
| `TB_USER` | SELECT | `USER_ROLE_CD='ADMIN'` 조회, 내 사업자 정보(D-35) 포함 |
| `TB_NOTICE_MSG` | INSERT |  |
| `TB_CHAT_ROOM` | INSERT, UPDATE | 업체 공지방 (F-10) |
| `TB_CHAT_ROOM_MBR` | INSERT, UPDATE | 공지방 개설자 (F-10), 활동 해제 시 퇴장 (D-35) |
| `TB_CHAT_MSG` | INSERT | 공지방 개설 메시지 (F-10) |
| `TB_DLV_ZONE_MBR`·`TB_DLV_REQ` | SELECT, DELETE | 해제할 때 담당 권역 정리·남은 배송 확인 (D-46) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 초대·역할 변경·승인 요청 커밋 후 |

### 5.2 R2

- R2 처리 없음.

- 발신(BE) `room:created` → 개설자 `user:{USER_ID}` `{ roomId, roomTypeCd:'COMPANY', roomNm }`, 업체 개설 커밋 후 (F-10)

- (D-35) 발신(BE) `message:new`·`room:member-left` → `room:{ROOM_ID}`, `room:member-left` → 해제된 회원 `user:{USER_ID}` `{ roomId, userIds[], newOwnerUserId:null }`, 활동 해제 커밋 후. `POST /room`은 참여자 모두에게 `room:created`

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_CMP_REG_070000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-08·F-09·F-10 반영: 업체 공지방(`COMPANY`) 자동 개설, 해시 조회·미가입 초대, 구성원 본인 수락, 연락처 마스킹 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_CMP_REG_070000` → `W_MeerKat_DLV_CMP_REG_070000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_CMP_REG_070000` → `W_Dawon_DLV_CMP_REG_070000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-35 확정·FE·BE 개발 완료: 직원 확인을 마친 배송사 회원만 개설(번호는 회원 정보), `/check` 폐지·`/room` 신규, 활동 해제 시 공지방 퇴장, 기사 행 제외, 권역 중심 주소 저장, 초대 한도. Query `_000001`~`_000021` 구현·`_000022`~`_000024` 신규 | Claude Code |
| 2026-12-26 | 수정 | D-36: 관리자가 남긴 보완 요청·정지 사유 표시(`_000002`에 사유·일시 추가) | Claude Code |
| 2026-12-26 | 수정 | D-37: 기사 관리 이동 버튼 추가 (FE만) | Claude Code |
| 2026-12-26 | 수정 | D-38: 구성원 해제 시 거래처 방 퇴장(Query `_000025` 신규), 동시 변경 재시도, 거래처 관리 이동 버튼 | Claude Code |
| 2026-12-26 | 수정 | D-39: 화면 위쪽에 배송 요청 이동 버튼(운영 업체) | Claude Code |
| 2026-12-26 | 수정 | D-40: 위쪽 배송 요청 버튼을 배송 요청 목록 이동으로 변경 | Claude Code |
| 2026-12-26 | 수정 | D-41·D-44: 묶음·배차, 배송 현황 이동 버튼 추가 (FE만) | Claude Code |
| 2026-12-27 | 수정 | D-46·D-48·D-49 확정·FE·BE 개발 완료: 직원 배송 알림(문자) 설정, 맡은 배송이 남은 구성원 해제 차단, 권역 좌표 채우기. Query `_000026`~`_000028` 신규 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
