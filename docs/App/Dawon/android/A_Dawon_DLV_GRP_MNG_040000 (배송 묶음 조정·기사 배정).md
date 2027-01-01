# A_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | APP |
| 분류 | 배송(`DLV`) > 묶음(`GRP`) > 관리(`MNG`) |
| 일련번호 | `040000` (Root 04 — 대분류 `DLV` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_DLV_GRP_MNG_040000` · WEB 관리자 `W_Dawon_DLV_GRP_MNG_540000` |
| 상위 화면 | – |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | 요청 목록 "묶음·배차", 업체 메뉴 |
| 이동 화면 | `A_Dawon_DLV_REQ_DTL_030200` 상세 |
| 화면 경로 | `/app/dawon/dlv/grp/mng/040000` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `04_DLV_GROUP_DISPATCH.md` 전체 |
| 목적 | 당일(또는 선택 일자) 요청을 소매점 권역별로 자동 묶고, 관리자가 끌어서 조정한 뒤 묶음마다 기사를 배정 |

**화면 구성 (모바일 390×844)**
- 상단: 일자, "자동 묶음" 버튼, 미배정 n건 배지
- 묶음 카드(세로 목록): 묶음명, 기사(미지정이면 `#D99B52` "기사 선택"), 거래처 수·요청 수, 봉투 [대][중][소], 배송/반품 건수, 상태(편성 중/배차 완료/마감)
- 카드 펼치기: 거래처 머리글 → 요청 행. 길게 눌러 끌기 → 다른 묶음 카드에 놓기(모바일은 "이동" 시트로도 가능)
- 미배정 영역(하단 시트): 추천 묶음 배지와 함께 요청 목록, "추천 묶음에 넣기"
- 묶음 메뉴: 이름 변경, 합치기, 나누기(선택 요청으로 새 묶음), 삭제(빈 묶음만), 배차 확정, 배차 해제

**동작 규칙**
- 자동 묶음은 `DRAFT` 묶음과 미배정 요청만 다시 편성하고, `DISPATCHED` 묶음은 건드리지 않습니다
- 모든 변경 API는 묶음·요청 `versionNo`를 받아 다르면 `4090` + 최신 묶음
- 배차 확정: 묶음 `DISPATCHED` + 묶음 안 `REQUESTED`·`ACCEPTED` 요청을 모두 `ASSIGNED`
- 배차 해제는 수거 전 요청만. 요청은 `ACCEPTED`로, 묶음에서 빠짐
- "기본 권역 반영" 체크 시 거래처의 기본 권역을 대상 묶음 권역으로 변경
- 합치기 = 요청 이동 + 빈 묶음 삭제, 나누기 = 새 묶음 + 요청 이동 (FE가 API를 조합)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_DLV_GRP_MNG_040000` | `App/Dawon/src/pages/dlv/A_Dawon_DLV_GRP_MNG_040000.jsx` |
| BE | `A_Dawon_DLV_GRP_MNG_040000` | – |
| Route | `Route_A_Dawon_DLV_GRP_MNG_040000` | `backend/src/routes/app/dawon/dlv/Route_A_Dawon_DLV_GRP_MNG_040000.js` |
| Service | `Service_A_Dawon_DLV_GRP_MNG_040000` | `backend/src/services/app/dawon/dlv/Service_A_Dawon_DLV_GRP_MNG_040000.js` |
| Query 파일 | `Query_A_Dawon_DLV_GRP_MNG_040000` | `backend/src/queries/app/dawon/dlv/Query_A_Dawon_DLV_GRP_MNG_040000.js` |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000001` | 묶음 목록 (일자, 기사·봉투 합계·건수) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000002` | 묶음별 요청 목록 (거래처 순, 전표번호) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000003` | 미배정 요청 목록 (추천 권역 포함, 전표번호) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000004` | 활동 기사 목록 (당일 배정 수, 활동·수락 기사만) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000005` | 업체 설정 조회 (묶음 반경·상한) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000006` | 자동 묶음 대상 요청 (묶음 기준 거래처 좌표·권역) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000007` | 묶음 등록 |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000008` | 묶음 잠금 조회 (FOR UPDATE) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000009` | 묶음 정보 수정 (이름·순서·중심, 버전 증가) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000010` | 묶음 삭제 (논리 삭제, 빈 묶음) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000011` | 요청 잠금 조회 (FOR UPDATE) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000012` | 요청 묶음 변경 (버전 증가) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000013` | 배차 확정 (묶음 DISPATCHED·기사) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000014` | 묶음 요청 일괄 배정 (ASSIGNED·기사) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000015` | 배차 해제 (ACCEPTED·묶음·기사 해제) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000016` | 상태 이력 등록 |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000017` | 거래처 기본 권역 변경 |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000018` | 기사 알림 등록 |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000019` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) |
| Query | `Query_A_Dawon_DLV_GRP_MNG_040000_000020` | 요청 단위 종류 목록 (요청ID 목록) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/app/dawon/dlv/grp/mng/040000?dlvDt=` — 묶음 보드 조회

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.groups[]` | `dlvGroupId`, `groupNm`, `zoneId`, `driverUserId`, `driverUserNm`, `groupStsCd`, `versionNo`, `sortOrd` |  |  |  |
|  | `partnerCnt`, `reqCnt`, `bagL`, `bagM`, `bagS`, `deliveryCnt`, `returnCnt` | number |  |  |
| `data.groups[].requests[]` | `dlvReqId`, `dlvTypeCd`, `dlvStsCd`, `groupBasePartnerId`, `groupBasePartnerNm`, `fromPartnerNm`, `toPartnerNm`, `totalBagQty`, `versionNo` |  |  |  |
| `data.unassigned[]` | (요청 항목) + recommendGroupId |  |  | 같은 권역 묶음 추천 |
| `data.drivers[]` | `userId`, `userNm`, `vehicleNo`, `assignedCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` 묶음 → `_000002` 묶음별 요청 → `_000003` 미배정 → `_000004` 기사

### 3.2 `POST /api/app/dawon/dlv/grp/mng/040000/auto` — 자동 묶음

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvDt` | string | Y |  |
| Response `data` | `createdCnt`, `assignedReqCnt` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000005` 업체 설정(반경·상한) → `_000006` 대상 요청과 묶음 기준 거래처 좌표·권역
2. `04_DLV_GROUP_DISPATCH.md` §3 ①~⑥ 순서로 Service 안에서 편성(권역 → 반경 합류 → 권역 외 → 위치 미확인 → 상한 분할)
3. 기존 `DRAFT` 묶음 재사용, 부족하면 `DLV_GROUP_ID` 채번 → `_000007` 등록
4. 요청마다 `_000011` 잠금 → `_000012` 묶음 지정 / 묶음마다 `_000009` 중심·버전 갱신
5. 커밋 후 `dlv:group-updated`(묶음별)

### 3.3 `POST /api/app/dawon/dlv/grp/mng/040000/group` — 새 묶음

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvDt` | string | Y |  |
|  | `groupNm` | string(100) | Y |  |
|  | `zoneId` | string | N |  |
| Response `data` | `dlvGroupId`, `versionNo` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000007` 등록

### 3.4 `PUT /api/app/dawon/dlv/grp/mng/040000/group` — 묶음 이름·순서 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvGroupId` | string | Y |  |
|  | `versionNo` | number | Y |  |
|  | `groupNm` | string | N |  |
|  | `sortOrd` | number | N |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000008` 잠금 → 버전 확인 → `_000009`

### 3.5 `PUT /api/app/dawon/dlv/grp/mng/040000/group/delete` — 빈 묶음 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvGroupId`, `versionNo` |  | Y |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000008` 잠금 → 요청이 남아 있으면 `4090` → `_000010`

### 3.6 `PUT /api/app/dawon/dlv/grp/mng/040000/move` — 요청 이동

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `items[]` | array | Y | `{ dlvReqId, versionNo }` |
|  | `toGroupId` | string | N | NULL이면 미배정으로 |
|  | `toGroupVersionNo` | number | toGroupId Y |  |
|  | `applyZoneYn` | string | N | `Y`면 기본 권역 반영 |

**처리 순서 (Service, 단일 트랜잭션)**
1. 대상 묶음 `_000008` 잠금·버전 확인
2. 요청마다 `_000011` 잠금·버전 확인 → `_000012` 묶음 변경(대상 묶음이 `DISPATCHED`면 같은 기사로 `ASSIGNED`, `_000016` 이력, `_000018` 기사 알림)
3. `applyZoneYn='Y'`면 `_000017` 거래처 기본 권역 변경
4. 원래 묶음·대상 묶음 `_000009` 버전 증가 → 커밋 후 `dlv:group-updated`, 상태가 바뀌었으면 `dlv:status`·`dlv:assigned`, `_000019` → `dlv:stats`

### 3.7 `PUT /api/app/dawon/dlv/grp/mng/040000/dispatch` — 배차 확정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvGroupId` | string | Y |  |
|  | `versionNo` | number | Y |  |
|  | `driverUserId` | string | Y | 활동 기사 |
| Response `data` | `assignedCnt`, `versionNo` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000008` 잠금 → `_000004` 결과에서 기사 활동 여부 확인
2. `_000013` 묶음 `DISPATCHED`·기사·`DISPATCH_DT` → `_000014` 요청 일괄 `ASSIGNED`·기사·`ASSIGN_DT` → 건마다 `_000016` 이력
3. `_000018` 기사 알림("{묶음} {n}건이 배정되었습니다")
4. 커밋 후 `dlv:assigned`(company·기사 user), `dlv:group-updated`, `_000019` → `dlv:stats`

### 3.8 `PUT /api/app/dawon/dlv/grp/mng/040000/release` — 배차 해제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `items[]` | array | Y | `{ dlvReqId, versionNo }` |

**처리 순서 (Service, 단일 트랜잭션)**
1. 건마다 `_000011` 잠금 → `ASSIGNED`만 허용 → `_000015` `ACCEPTED`·묶음·기사 해제 → `_000016` 이력
2. 기사 `_000018` 알림 → 커밋 후 `dlv:status`, `dlv:group-updated`, `dlv:stats`

### 3.9 후속 수정 반영 (F-13, 2026-12-20)

근거: `05_DLV_PARSER.md` §3.

- 묶음 보드의 요청 카드에 전표번호 `slipNo`(4자리)·`slipDispNo`(`MMDD-0000`), 요청 단위 종류 `products[]`(`TB_DLV_REQ_PRODUCT`)를 추가합니다(`_000020`). 기사 알림(`_000018`) 문구는 "전표 N건"으로 바꿉니다.

### 3.10 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- 배정 후보 기사(`_000004`)는 활동·수락한 기사만입니다. 배차 확정 시 서비스는 기사 행을 다시 확인하고, 수락 전이거나 활동 해제면 `4090`.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_GROUP` | SELECT, INSERT, UPDATE | `VERSION_NO` |
| `TB_DLV_REQ` | SELECT, UPDATE | `VERSION_NO` |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_PARTNER` | SELECT, UPDATE | 기본 권역 |
| `TB_DLV_ZONE` | SELECT |  |
| `TB_DLV_COMPANY` | SELECT | 설정 |
| `TB_DLV_COMPANY_MBR` | SELECT |  |
| `TB_DLV_STATUS_LOG` | INSERT |  |
| `TB_USER` | SELECT |  |
| `TB_NOTICE_MSG` | INSERT |  |
| `TB_DLV_REQ_PRODUCT` | SELECT | 요청 단위 종류 (F-13) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 수신(FE→BE) | `company:join` / `company:leave` | – | `{ companyId }` | 화면 진입·이탈 시. 서버가 사장·관리자 여부 확인 후 입장 |
| 발신(BE) | `dlv:group-updated` | `company:{COMPANY_ID}` | `{ groupId, versionNo }` | 묶음 변경 커밋 후 |
| 발신(BE) | `dlv:assigned` | `company:{COMPANY_ID}`, 기사 `user:{USER_ID}` | `{ groupId, driverUserId, dlvReqIds[] }` | 배차 커밋 후 |
| 발신(BE) | `dlv:status` | `company:{COMPANY_ID}`, 요청자·기사 `user:{USER_ID}` |  | 배차 해제·이동으로 상태가 바뀐 경우 |
| 발신(BE) | `dlv:stats` | `company:{COMPANY_ID}` | 당일 현황 집계 객체 (`06_REALTIME_DASHBOARD.md` §3) | 커밋 후, 업체별 1초 디바운스 |
| 수신(BE→FE) | `dlv:requested` / `dlv:canceled` / `dlv:group-updated` / `dlv:status` | `company:{COMPANY_ID}` |  | 미배정 영역·묶음 카드 갱신 |

### 5.2 R2

- R2 처리 없음.

- (F-13) `dlv:assigned`·`dlv:group-updated` payload의 요청 항목에 `slipDispNo` 추가

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 요청 카드 전표번호·종류 표시 | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 배정 후보 기사에 소속 수락 조건 명시 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_DLV_GRP_MNG_040000` → `A_MeerKat_DLV_GRP_MNG_040000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_DLV_GRP_MNG_040000` → `A_Dawon_DLV_GRP_MNG_040000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-41 결정 기록: APP 코드 개발 때 `W_Dawon_DLV_GRP_MNG_040000` §3.11의 확정 사항을 같게 적용 (문서만) | Claude Code |
| 2026-12-27 | 수정 | D-46·D-48·D-49 결정 기록: APP 코드 개발 때 `W_Dawon_DLV_GRP_MNG_040000` §3.12의 확정 사항을 같게 적용 (문서만) | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
