# A_Dawon_DLV_PRT_REG_010100 (거래처 등록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | APP |
| 분류 | 배송(`DLV`) > 거래처(`PRT`) > 등록(`REG`) |
| 일련번호 | `010100` (Root 01 / Child 01 — 대분류 `DLV` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_DLV_PRT_REG_010100` · WEB 관리자 `W_Dawon_DLV_PRT_REG_510100` |
| 상위 화면 | `A_Dawon_DLV_PRT_LST_010000` 거래처 목록 |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | `A_Dawon_DLV_PRT_LST_010000` `+` 버튼(등록) / 카드 탭(수정) |
| 이동 화면 | 저장 후 목록으로 복귀 |
| 화면 경로 | `/app/dawon/dlv/prt/reg/010100` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §3·§7, `04_DLV_GROUP_DISPATCH.md` §2, `05_DLV_PARSER.md` §2③ |
| 목적 | 거래처(소매점·도매점)를 등록·수정하고, 문구 분석에 쓰는 별칭, 거래처 소속 사용자, 거래 대화방을 관리 |

**화면 구성 (모바일 390×844)**
- 기본 정보: 유형(소매점/도매점)*, 거래처명*, 사업자등록번호, 전화번호, 도로명 주소*(주소 검색), 상세 주소(상가·호수), 메모(출입 방법)
- 위치: 주소 저장 시 좌표 자동 변환. 실패하면 "위치 미확인" 안내 + 권역 직접 선택
- 권역: 가까운 권역 자동 제안(업체 반경 이내), 드롭다운으로 변경
- 별칭: 칩 입력(예: 동대문A, 강남슈즈). 거래처명은 자동으로 별칭 취급
- 소속 사용자(수정 모드): 휴대전화로 회원 찾기 → 대표/직원 역할 선택 → 추가. 목록에서 해제
- 거래 대화방(수정 모드): 없으면 "거래 대화방 만들기" 버튼, 있으면 "대화방 열기"
- 하단 기본 버튼 "저장"

**동작 규칙**
- 같은 업체 안에서 사업자등록번호 또는 (유형 + 거래처명)이 같으면 `4090` 중복
- 주소가 바뀌면 좌표를 다시 계산하고, 권역을 사용자가 지정하지 않았으면 다시 제안
- 소속 사용자는 가입한 회원만 추가(미가입이면 `4040` + "가입 안내" 문구). 한 사용자가 여러 거래처에 속할 수 있음
- 거래 대화방은 N:N(업체 사장·관리자 + 거래처 소속 사용자)으로 개설하고, 이후 추가되는 소속 사용자는 자동 참여

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_DLV_PRT_REG_010100` | `App/Dawon/src/pages/dlv/A_Dawon_DLV_PRT_REG_010100.jsx` |
| BE | `A_Dawon_DLV_PRT_REG_010100` | – |
| Route | `Route_A_Dawon_DLV_PRT_REG_010100` | `backend/src/routes/app/dawon/dlv/Route_A_Dawon_DLV_PRT_REG_010100.js` |
| Service | `Service_A_Dawon_DLV_PRT_REG_010100` | `backend/src/services/app/dawon/dlv/Service_A_Dawon_DLV_PRT_REG_010100.js` |
| Query 파일 | `Query_A_Dawon_DLV_PRT_REG_010100` | `backend/src/queries/app/dawon/dlv/Query_A_Dawon_DLV_PRT_REG_010100.js` |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000001` | 거래처 중복 확인 (같은 업체 내 사업자번호·유형+거래처명) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000002` | 거래처 상세 (별칭·소속 사용자 포함, 소속 수락 상태·MOBILE_ENC) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000003` | 권역 목록 (중심 좌표·반경, 권역 자동 제안용) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000004` | 거래처 등록 |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000005` | 거래처 수정 |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000006` | 별칭 등록 |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000007` | 별칭 삭제 (논리 삭제) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000008` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000009` | 소속 요청 등록 (REQUESTED·ACTIVE_YN=N, 해제·거절 행은 재요청) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000010` | 소속 사용자 해제·요청 취소 (ACTIVE_YN=N, 수락 대기는 CANCELED) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000011` | 거래처 방 등록 (ROOM_TYPE_CD='PARTNER') |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000012` | 대화방 참여자 등록 |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000013` | 개설·입장 시스템 메시지 등록 |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000014` | 거래처 대화방ID 갱신 |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000015` | 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000016` | 업체 사장·관리자 목록 (대화방 참여자 구성, 활동·수락 구성원만) |
| Query | `Query_A_Dawon_DLV_PRT_REG_010100_000017` | 대상 회원 알림 등록 (소속 요청) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `POST /api/app/dawon/dlv/prt/reg/010100/check` — 중복 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `partnerId` | string | N | 수정 시 자기 자신 제외 |
|  | `partnerTypeCd`, `partnerNm` | string | Y |  |
|  | `bizRegNo` | string | N |  |
| Response `data` | `dupYn`, `dupPartnerId` |  |  |  |

### 3.2 `GET /api/app/dawon/dlv/prt/reg/010100?partnerId=` — 거래처 상세 (수정 모드)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.partner` | `partnerId`, `partnerTypeCd`, `partnerNm`, `bizRegNo`, `telNo`, `addr`, `addrDtl`, `lat`, `lng`, `zoneId`, `roomId`, `partnerMemo`, `useYn` |  |  |  |
| `data.aliases[]` | `aliasId`, `aliasNm` |  |  |  |
| `data.members[]` | `userId`, `userNm`, `phoneMasked`, `partnerRoleCd`, `activeYn` |  |  |  |

### 3.3 `GET /api/app/dawon/dlv/prt/reg/010100/zones` — 권역 목록 (좌표 포함)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `zoneId`, `zoneNm`, `centerLat`, `centerLng`, `radiusM` |  |  |  |

### 3.4 `POST /api/app/dawon/dlv/prt/reg/010100` — 거래처 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `partnerTypeCd` | string | Y | `RETAIL` / `WHOLESALE` |
|  | `partnerNm` | string(100) | Y |  |
|  | `bizRegNo`, `telNo` | string | N |  |
|  | `addr` | string(300) | Y | 도로명 주소 |
|  | `addrDtl`, `partnerMemo` | string | N |  |
|  | `zoneId` | string | N | 없으면 서버 제안값 |
|  | `aliases[]` | string[] | N | 최대 20개 |
| Response `data` | `partnerId`, `lat`, `lng`, `zoneId`, `geoYn` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000001` 중복 확인 → 중복이면 `4090`
2. 공통 어댑터 `common/geo/geocoder`로 좌표 변환(실패 시 NULL, 트랜잭션 밖에서 먼저 호출)
3. `zoneId`가 없고 좌표가 있으면 `_000003` 권역 중 반경 이내 가장 가까운 권역 지정
4. `PARTNER_ID` 채번 → `_000004` 등록 → 별칭마다 `ALIAS_ID` 채번 → `_000006` (정규화 별칭 = 공백 제거·소문자)

### 3.5 `PUT /api/app/dawon/dlv/prt/reg/010100` — 거래처 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `partnerId` | string | Y |  |
|  | (등록 항목) |  | Y/N | 등록과 동일 |
|  | `addAliases[]` | string[] | N |  |
|  | `removeAliasIds[]` | string[] | N |  |
|  | `useYn` | string | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000001` 중복 확인 → 주소 변경 시 좌표 재계산 → `_000005` 수정
2. `_000006` 별칭 추가 / `_000007` 별칭 논리 삭제

### 3.6 `POST /api/app/dawon/dlv/prt/reg/010100/members` — 소속 사용자 추가

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `partnerId` | string | Y |  |
|  | `phoneNo` | string | Y | 회원 휴대전화 |
|  | `partnerRoleCd` | string | Y | `OWNER` / `STAFF` |
| Response `data` | `userId`, `userNm`, `roomJoinedYn` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000008` 회원 조회(`ACTIVE`) → 없으면 `4040`
2. `_000009` 소속 등록(이미 있으면 `ACTIVE_YN='Y'`로 복원)
3. 거래처에 거래 대화방이 있으면 `_000012` 참여자 등록 → `_000013` 입장 시스템 메시지 → `_000015` 최근 메시지 갱신

### 3.7 `PUT /api/app/dawon/dlv/prt/reg/010100/members/remove` — 소속 사용자 해제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `partnerId`, `userId` | string | Y |  |

**처리 순서 (Service)**
1. `_000010` `ACTIVE_YN='N'` (대화방 참여는 유지, 퇴장은 대화방 화면에서 처리)

### 3.8 `POST /api/app/dawon/dlv/prt/reg/010100/room` — 거래 대화방 개설

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `partnerId` | string | Y |  |
| Response `data` | `roomId` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. 이미 `ROOM_ID`가 있으면 `4090`
2. `_000016` 업체 사장·관리자 + `_000002`의 소속 사용자 목록으로 참여자 구성
3. `ROOM_ID` 채번 → `_000011` 대화방 등록(`GROUP`, 방 이름 = 거래처명) → `_000012` 참여자 등록(개설자 `OWNER`)
4. `_000013` 개설 시스템 메시지 → `_000015` 최근 메시지 갱신 → `_000014` 거래처 `ROOM_ID` 갱신
5. 커밋 후 참여자마다 `room:created` 발신

**외부 연동**: 주소 → 좌표 변환은 공통 어댑터 `common/geo/geocoder.js`만 사용합니다(키 `GEO_API_KEY`는 `.env`). 변환 실패는 오류가 아니며 `LAT`·`LNG`를 NULL로 저장합니다.

### 3.9 후속 수정 반영 (F-08·F-09·F-10, 2026-12-20)

**이 절이 3.2·3.4·3.6·3.7·3.8의 이전 내용보다 우선합니다.** 근거: `11_FRIEND_CHAT.md` §4·§7, `10_AUTH_MEMBER.md` §8.

| API | 바뀐 점 |
|---|---|
| `GET ...?partnerId=` | 소속 사용자에 `joinStsCd`, `mobileNoMasked`(Service가 `MOBILE_ENC` 복호화 → `mask('MOBILE')`) 추가. 원문 번호는 응답하지 않습니다 (F-09) |
| `POST .../` (거래처 등록) | 등록 트랜잭션에서 **거래처 방을 자동 개설**합니다: `_000016` 업체 사장·관리자 → `_000011`(`PARTNER`, 방 이름 = 거래처명) → `_000012` 참여자 → `_000013` 개설 메시지 → `_000015` → `_000014`. 응답에 `roomId` 추가 |
| `POST .../members` | `phoneNo`는 Service가 `blindHash`로 바꿔 `_000008` 조회. 미가입이면 `4040` 대신 `0000` + `joinedYn='N'` → 화면은 "초대" 버튼(→ `A_Dawon_MBR_INV_REG_020000`, `inviteTypeCd='PARTNER'`, `refId=partnerId`). 가입 회원이면 `_000009`로 **`REQUESTED`·`ACTIVE_YN='N'`** 등록 → `_000017` 알림 → 커밋 후 `notice:new`. 이 단계에서는 대화방에 넣지 않습니다 |
| `PUT .../members/remove` | 수락 대기 행은 `CANCELED`, 수락된 행은 `ACTIVE_YN='N'` (`_000010`) |
| `POST .../room` | 거래처 방이 없는 기존 거래처용으로만 남깁니다. 방 종류는 `PARTNER`, 참여자는 사장·관리자 + **수락(`ACCEPTED`)·활동 중인 소속 사용자** |

- 소속 사용자가 `A_Dawon_MBR_INV_LST_020100`에서 수락하면 그 화면 BE가 `ACTIVE_YN='Y'`로 바꾸고 거래처 방에 넣습니다.
- 응답 추가: `members[].joinStsCd`, `members[].mobileNoMasked`, 추가 결과 `joinedYn`·`userNmMasked`·`joinStsCd`.
- 화면: 소속 사용자 행에 "수락 대기" 칩, 대기 행의 "해제"는 "요청 취소"로 표시.

### 3.10 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- 거래처 방 참여자 구성(`_000016`)은 활동·수락한 사장·관리자만 넣습니다. 나중에 수락한 관리자는 `*_MBR_INV_LST_020100`에서 업체 공지방에만 들어가며, 거래처 방에는 업체 사장이 이 화면의 방 참여 기능으로 추가합니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_PARTNER` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_PARTNER_ALIAS` | INSERT, UPDATE | 정규화 별칭 유니크 |
| `TB_DLV_PARTNER_MBR` | SELECT, INSERT, UPDATE |  |
| `TB_DLV_ZONE` | SELECT |  |
| `TB_DLV_COMPANY_MBR` | SELECT |  |
| `TB_USER` | SELECT | 휴대전화는 응답 시 마스킹 |
| `TB_CHAT_ROOM` | INSERT, UPDATE | 거래 대화방 |
| `TB_CHAT_ROOM_MBR` | INSERT |  |
| `TB_CHAT_MSG` | INSERT | 시스템 메시지 |
| `TB_NOTICE_MSG` | INSERT | 소속 요청 알림 (F-10) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `room:created` | 참여자 `user:{USER_ID}` | `{ roomId, roomNm, roomTypeCd }` | 거래 대화방 개설 커밋 후 |
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 입장 시스템 메시지 | 소속 사용자 추가 커밋 후 |

### 5.2 R2

- R2 처리 없음.

- 발신(BE) `notice:new` → 대상 `user:{USER_ID}`, 소속 요청 커밋 후 (F-10)
- 거래처 등록 시 자동 개설한 방은 참여자마다 `room:created` 발신 (F-10)

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-08·F-09·F-10 반영: 휴대전화 해시 조회·미가입 초대, 소속 본인 수락(`REQUESTED`), 거래처 방(`PARTNER`) 자동 개설, 연락처 마스킹 | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 거래처 방 참여자 구성에 소속 수락 조건 명시 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_DLV_PRT_REG_010100` → `A_MeerKat_DLV_PRT_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_DLV_PRT_REG_010100` → `A_Dawon_DLV_PRT_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-27 | 수정 | D-48 결정 기록: 좌표는 공통 배치가 채움 (문서만) | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
