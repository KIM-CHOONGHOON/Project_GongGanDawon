# W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_REQ_DTL_030200` · 대응 관리자 `W_Dawon_DLV_REQ_DTL_530200`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 요청(`REQ`) > 상세(`DTL`) |
| 일련번호 | `030200` (Root 03 / Child 02 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_REQ_DTL_030200` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_REQ_DTL_530200` 배송 요청 이력·강제 취소 |
| 상위 화면 | `W_Dawon_DLV_REQ_LST_030000` 배송 요청 통합 목록 |
| 주 사용자 | 요청자·업체 관리자 |
| 진입 | 요청 목록·알림·거래 대화방 안내 메시지 |
| 이동 화면 | – |
| 화면 경로 | `/web/dawon/dlv/req/dtl/030200` |
| 접근 권한 | `requireAuth` + (요청 거래처 소속 **또는** `requireCompanyRole(OWNER, MANAGER, DRIVER)`, 기사는 본인 배정 건만) |
| 근거 설계서 | `docs/Design/` `03_DLV_FLOW.md` §2~§4, `07_FILE_RETENTION.md` §5 |
| 목적 | 요청의 품목·상태 이력·증빙 사진을 확인하고, 조건에 맞으면 배송 요청 또는 반품 요청을 취소 |

**화면 구성 (WEB 일반 사용자 레이아웃, 우측 슬라이드 패널 480px (목록 위))**

| 영역 | 구성 |
|---|---|
| 상단 | 요약 카드 + 상태 칩 |
| 본문 탭 | 품목 / 상태 이력 / 증빙 사진(그리드, 라이트박스) |
| 하단 위험 영역 | 취소 버튼 + 사유 모달 |

**동작 규칙**
- 요청자(거래처 소속)는 `REQUESTED`·`ACCEPTED`·`ASSIGNED`에서만 취소 가능
- 사장·관리자는 `DELIVERED`·`CANCELED`를 뺀 모든 상태에서 취소 가능, `PICKED_UP`이면 회수 메모 필수
- 기사는 조회만 가능
- 증빙 사진은 `FILE_STS_CD='ACTIVE'`이고 `EXPIRE_DT`가 지나지 않은 것만 Presigned GET 발급
- 연관 후속 수정(이 문서 범위 밖, 별도 요청): F-04 대화방 파일 만료 표시와 같은 자리표시자 규칙 사용

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_REQ_DTL_030200` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_REQ_DTL_030200.jsx` |
| BE | `W_Dawon_DLV_REQ_DTL_030200` | – |
| Route | `Route_W_Dawon_DLV_REQ_DTL_030200` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_REQ_DTL_030200.js` |
| Service | `Service_W_Dawon_DLV_REQ_DTL_030200` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_REQ_DTL_030200.js` |
| Query 파일 | `Query_W_Dawon_DLV_REQ_DTL_030200` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_REQ_DTL_030200.js` |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000001` | 요청 상세 (거래처·묶음·기사, 품목·종류, 원 배송 전표) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000002` | (폐지 2026-12-26, `_000001`에 합침) 품목 목록 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000003` | 상태 이력 목록 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000004` | 증빙 사진 목록 (만료 표시 포함) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000005` | 내 거래처 확인 (수락·활동 소속 또는 직원 확인된 사업자 회원) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000006` | 요청 잠금 조회 (거래처 방 포함, FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000007` | 요청 취소 (CANCELED, 버전 증가) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000008` | 상태 이력 등록 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000009` | 기사·요청자 알림 등록 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000010` | (보류 2026-12-26, 소켓 현황을 만들 때) 당일 현황 집계 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000011` | 거래 대화방 취소 안내 메시지 등록 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000012` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000013` | (폐지 2026-12-26, `_000001`에 합침) 요청 단위 종류 목록 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000014` | (폐지 2026-12-26) 전표번호로 요청ID 조회 (같은 업체·배송일자) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000015` | 이 업체에서 내 역할·업체 상태 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000016` | 묶음 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000017` | 묶음 안 요청 상태 (취소 제외, FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000018` | 묶음 상태 갱신 (취소 뒤 마감·편성 중) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000019` | 거래처 방 참여자별 안 읽은 수 (room:updated 발신용) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000020` | 거래처 방에서 보일 내 이름 |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000021` | 매입 요청 판매점 확인 (요청 또는 자동 접수로, 버전 증가) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000022` | 상태 이력 등록 (판매점 확인) |
| Query | `Query_W_Dawon_DLV_REQ_DTL_030200_000023` | 증빙 사진 한 장 (보관 기간 확인) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/web/dawon/dlv/req/dtl/030200?dlvReqId=` — 요청 상세

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.req` | `dlvReqId`, `dlvTypeCd`, `dlvModeCd`, `dlvStsCd`, `dlvDt`, `hopeDt`, `versionNo` |  |  |  |
|  | `fromPartner`, `toPartner` | object |  | `{ partnerId, partnerNm, addr, addrDtl, telNo }` — `telNo`는 관리자·기사에게만 |
|  | `dlvGroupId`, `groupNm`, `driverUserId`, `driverUserNm`, `vehicleNo`, `reqMemo`, `cancelReason` |  |  |  |
| `data.items[]` | `itemSeq`, `bagSizeCd`, `bagQty`, `productTypeCd` |  |  |  |
| `data.logs[]` | `dlvStsLogId`, `beforeStsCd`, `afterStsCd`, `regUserNm`, `regDt`, `stsMemo` |  |  |  |
| `data.files[]` | `dlvFileId`, `dlvStsLogId`, `dlvFileTypeCd`, `orgFileNm`, `fileStsCd`, `expireDt`, `viewUrl` |  |  | `viewUrl`은 ACTIVE일 때만 |
| `data.canCancel` | `boolean` |  |  |  |

**처리 순서 (Service)**
1. `_000001` 상세 → 권한 확인(`_000005` 거래처 소속 또는 업체 역할)
2. `_000002` 품목, `_000003` 이력, `_000004` 파일

### 3.2 `PUT /api/web/dawon/dlv/req/dtl/030200/cancel` — 요청 취소 / 반품 취소

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvReqId` | string | Y |  |
|  | `versionNo` | number | Y |  |
|  | `cancelReason` | string(500) | Y | 2자 이상 |
|  | `recoverMemo` | string(500) | 수거 후 Y | 회수 처리 메모 |
| Response `data` | `dlvStsCd`, `versionNo` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 잠금 조회 → 버전 불일치 `4090`, 역할별 취소 가능 상태 확인 → 불가 `4030`
2. `_000007` 취소(`CANCELED`, `CANCEL_DT`, 사유, `VERSION_NO+1`) → `_000008` 이력(메모에 회수 메모)
3. `_000009` 배정 기사·요청자(취소자 본인 제외) 알림
4. 거래 대화방이 있으면 `_000011` 안내 메시지 → `_000012` 최근 메시지 갱신
5. 커밋 후 `dlv:canceled`, `_000010` 집계 → `dlv:stats`

### 3.3 후속 수정 반영 (F-13, 2026-12-20)

근거: `05_DLV_PARSER.md` §3.

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| 조회 Request 추가 | `dlvDt` + `slipNo` | string | `dlvReqId` 대신 사용 가능 (`_000014`로 변환, 같은 업체만) |
| 조회 Response 추가 | `slipNo`, `slipDispNo` | string | 화면 제목 옆 "전표 1220-0015" |
| | `products[]` | array | 요청 단위 종류 (`_000013`) |

- 약속어 `2.0015`의 취소 확인 카드에서 이 화면으로 오면 "취소" 시트를 바로 엽니다(FE 화면 이동 파라미터 `openCancel=Y`).
- 취소 시 거래 대화방 안내 메시지(`_000011`)와 알림(`_000009`) 문구에 전표번호를 넣습니다.
- 조회 권한의 거래처 소속은 `ACCEPTED`·활동 중인 소속만 인정합니다(F-10).

### 3.4 개발 확정 사항 (D-43, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 확정 내용 |
|---|---|
| `GET /?dlvReqId=` | 전표번호 조회는 없앰. `req`·`logs[]`·`roleCd`(`MANAGER`·`PARTNER`·`DRIVER`)·`canCancelYn`·`cancelBlockNm`·`canReturnYn`. 볼 수 없는 사람에게는 `4040` |
| `PUT /cancel` | `dlvReqId`·`versionNo`·`cancelReason`(10~500자)·`recoverMemo`(수거 뒤 필수, 2~200자) |

- **볼 수 있는 사람**: 업체 사장·관리자, 출발·도착 거래처의 수락한 직원 또는 같은 번호로 확인된 사업자 회원, 배정 기사(보기만). 거래처의 주소·전화는 업체 사람에게만
- **취소**: 배송일자가 오늘 이후인 요청만(`PAST_DATE`). 거래처는 수거 전까지, 사장·관리자는 배송 완료 전까지. 기사와 요청자에게 알리고 출발·도착 거래처 방에 사유를 남김
- **반품**: 배송 완료 뒤 3개월 안이면 "반품 요청" → `W_Dawon_DLV_REQ_REG_030100`에 반대 방향 카드를 채워 열고 `ORG_DLV_REQ_ID`로 연결
- **화면**: 슬라이드 패널 대신 한 장짜리 화면(역할마다 들어오는 곳이 달라서). 주소 `?companyId=&dlvReqId=`, "돌아가기"는 보던 화면으로
- 증빙 사진 목록은 R2 연결 뒤. 대화방 배송 탭의 취소는 그대로 유지

### 3.5 개발 확정 사항 (D-45·D-47·D-49, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 내용 |
|---|---|
| `PUT /confirm` | 신규. 매입 요청 판매점 확인(`dlvReqId`·`versionNo`). 판매점 또는 업체 사장·관리자(대신 확인), 오늘 이후 요청만(`NOT_SELLER`). 이미 처리됐으면 `DONE`. 요청자 알림과 거래처 방 메시지를 남김 |
| `GET /file?dlvReqId=&dlvFileId=` | 신규. 증빙 사진. 이 요청을 볼 수 있는 사람만, 보관 기간이 지나면 `4040 FILE_EXPIRED` |
| `GET /` | `files[]`·`canConfirmYn`·`sellerYn` 추가 |

- **거절**은 취소(`/cancel`, 사유 필수)로 처리. 화면에는 "확인"·"거절" 버튼으로 표시
- 배차 뒤 취소하면 맡은 직원에게 푸시(못 받으면 문자)로 바로 전달
- 만료된 사진은 자리표시자로 보이고 열리지 않음

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_REQ` | SELECT, UPDATE |  |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_STATUS_LOG` | SELECT, INSERT |  |
| `TB_DLV_FILE` | SELECT | 만료 판정 |
| `TB_DLV_PARTNER` | SELECT |  |
| `TB_DLV_PARTNER_MBR` | SELECT | 권한 |
| `TB_DLV_GROUP` | SELECT |  |
| `TB_DLV_COMPANY_MBR` | SELECT | 차량번호 |
| `TB_USER` | SELECT |  |
| `TB_NOTICE_MSG` | INSERT |  |
| `TB_CHAT_MSG` | INSERT |  |
| `TB_CHAT_ROOM` | UPDATE |  |
| `TB_DLV_REQ_PRODUCT` | SELECT | 요청 단위 종류 (F-13) |
| `TB_DLV_COMPANY`·`TB_CHAT_ROOM_MBR` | SELECT | 업체 역할·상태, 거래처 방 알림용 (D-43) |
| `TB_DLV_FILE`·`TB_DLV_NOTI_LOG` | SELECT, INSERT | 증빙 사진(D-47), 취소 전달 이력 — 공통 `dlvNotifier.js` (D-49) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `dlv:canceled` | `company:{COMPANY_ID}`, 요청자·기사 `user:{USER_ID}` | `{ dlvReqId, dlvTypeCd, cancelReason }` | 취소 커밋 후 |
| 발신(BE) | `dlv:stats` | `company:{COMPANY_ID}` | 당일 현황 집계 객체 (`06_REALTIME_DASHBOARD.md` §3) | 커밋 후, 업체별 1초 디바운스 |
| 수신(BE→FE) | `dlv:status` / `dlv:canceled` | `user:{USER_ID}` |  | 보고 있는 요청이면 다시 조회 |

### 5.2 R2

| 항목 | 규칙 |
|---|---|
| 조회 | 비공개 버킷 Presigned GET 10분. `FILE_STS_CD='ACTIVE' AND EXPIRE_DT > NOW()`일 때만 발급 |
| 만료 | `EXPIRED`이면 `viewUrl` 없이 반환, FE는 "보관 기간이 지나 다운로드할 수 없습니다" 자리표시자 |
| 업로드 | 이 화면에서는 업로드하지 않음 (기사 확인 화면에서 업로드) |

- (F-13) `dlv:canceled`·`dlv:status` payload에 `slipDispNo` 추가

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_REQ_DTL_030200` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 전표번호 표시·전표번호 조회, 요청 단위 종류, 약속어 취소 카드 연결 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_REQ_DTL_030200` → `W_MeerKat_DLV_REQ_DTL_030200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_REQ_DTL_030200` → `W_Dawon_DLV_REQ_DTL_030200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-43 확정·FE·BE 개발 완료: 역할별 상세·취소·반품 연결, 한 장짜리 화면, Query `_000015`~`_000020` 신규. 증빙 사진은 R2 연결 뒤로 보류 | Claude Code |
| 2026-12-27 | 수정 | D-45·D-47·D-49 확정·FE·BE 개발 완료: 매입 판매점 확인·거절, 증빙 사진 보기, 배차 뒤 취소 알림 전달. Query `_000004` 구현, `_000021`~`_000023` 신규 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
