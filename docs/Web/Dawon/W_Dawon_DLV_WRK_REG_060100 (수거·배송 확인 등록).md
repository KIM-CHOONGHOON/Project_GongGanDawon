# W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_WRK_REG_060100` · 대응 관리자 `W_Dawon_DLV_WRK_REG_560100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 기사 업무(`WRK`) > 등록(`REG`) |
| 일련번호 | `060100` (Root 06 / Child 01 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_WRK_REG_060100` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_WRK_REG_560100` 기사 확인 정정 |
| 상위 화면 | `W_Dawon_DLV_WRK_LST_060000` 기사 배차 목록 |
| 주 사용자 | 기사 |
| 진입 | `W_Dawon_DLV_WRK_LST_060000` 거래처 "확인" |
| 이동 화면 | 확인 후 목록 복귀 |
| 화면 경로 | `/web/dawon/dlv/wrk/reg/060100` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(DRIVER)` (본인 배정 건만) |
| 근거 설계서 | `docs/Design/` `03_DLV_FLOW.md` §3, `06_REALTIME_DASHBOARD.md` §4, `07_FILE_RETENTION.md` |
| 목적 | 기사가 거래처 단위로 수거·배송 완료를 확인하고, 선택적으로 사진·위치·메모를 남김 |

**화면 구성 (WEB 일반 사용자 레이아웃, 중앙 모달 720×640)**

| 영역 | 구성 |
|---|---|
| 본문 | APP과 같은 항목, 사진은 드래그앤드롭 |
| 하단 | "취소" / "확인" |

**동작 규칙**
- 수거 확인은 `ASSIGNED` → `PICKED_UP`, 배송 완료는 `PICKED_UP` → `DELIVERED`만 허용
- 되돌리기는 기사 본인이 5분 안에만 가능(이력은 남기고 이전 상태로 복원)
- 전파가 약하면 기기에 임시 저장 후 재전송, `deviceDt`(기기 시각)를 함께 저장
- 묶음 안 요청이 모두 완료·취소되면 묶음 `CLOSED`
- 기사 화면은 업무 수행을 위해 거래처 전화번호·상세 주소를 표시합니다(본인 배정 건에 한함).
- 연관 후속 수정(이 문서 범위 밖, 별도 요청): F-05 공통 파일 전환은 대화·업무 파일만 해당. 이 화면은 처음부터 `TB_DLV_FILE` 사용

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_WRK_REG_060100` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_WRK_REG_060100.jsx` |
| BE | `W_Dawon_DLV_WRK_REG_060100` | – |
| Route | `Route_W_Dawon_DLV_WRK_REG_060100` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_WRK_REG_060100.js` |
| Service | `Service_W_Dawon_DLV_WRK_REG_060100` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_WRK_REG_060100.js` |
| Query 파일 | `Query_W_Dawon_DLV_WRK_REG_060100` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_WRK_REG_060100.js` |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000001` | 업체 설정 조회 (배송 사진 보관 일수) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000002` | 요청 잠금 조회 (본인 배정, 거래처 방, FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000003` | 요청 상태 갱신 (수거·배송 완료, 버전 증가) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000004` | 상태 이력 등록 (메모) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000005` | 배송 증빙 사진 등록 (저장 폴더·파일명·만료일시) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000006` | 되돌리기 대상 이력 조회 (본인, 5분 이내) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000007` | 요청 상태 되돌리기 |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000008` | 묶음 안 요청 상태 (취소 제외, FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000009` | 묶음 상태 갱신 (마감·복원) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000010` | 요청자 알림 등록 |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000011` | (보류 2026-12-26, 소켓 현황을 만들 때) 당일 현황 집계 |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000012` | 거래 대화방 안내 메시지 등록 |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000013` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000014` | 묶음 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000015` | 거래처 방 참여자별 안 읽은 수 (room:updated 발신용) |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000016` | 거래처 방에서 보일 내 이름 |
| Query | `Query_W_Dawon_DLV_WRK_REG_060100_000017` | 되돌린 확인의 사진 삭제 표시 |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `POST /api/web/dawon/dlv/wrk/reg/060100/presign` — 사진 업로드 URL 발급

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvReqId` | string | Y | 대표 요청 |
|  | `files[]` | array | Y | 1~5개 `{ orgFileNm, mimeType, fileSize }` (이미지, 10MB 이하) |
| Response `data.uploads[]` | `dlvFileId`, `objectKey`, `uploadUrl` |  |  | `dlv/{COMPANY_ID}/{YYYYMMDD}/{DLV_FILE_ID}.{ext}`, PUT 10분 |

### 3.2 `POST /api/web/dawon/dlv/wrk/reg/060100/confirm` — 수거·배송 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `actionCd` | string | Y | `PICKUP` / `DELIVER` |
|  | `items[]` | array | Y | `{ dlvReqId, versionNo }`, 같은 거래처 |
|  | `lat`, `lng` | number | N |  |
|  | `deviceDt` | string | N | 오프라인 재전송 시 |
|  | `memo` | string(500) | N |  |
|  | `files[]` | array | N | `{ dlvFileId, objectKey, orgFileNm, mimeType, fileSize }` |
| Response `data.results[]` | `dlvReqId`, `resultCd`, `dlvStsCd`, `dlvStsLogId` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000001` 업체 보관 일수 조회
2. 건마다 `_000002` 잠금(본인 배정·상태·버전) → `_000003` 상태 갱신(`PICKUP_DT`/`DELIVERED_DT`) → `_000004` 이력(위치·기기 시각·메모)
3. 첫 이력에 파일 연결: R2 `HeadObject` 검증 → `_000005` 등록(`EXPIRE_DT` = 지금 + 보관 일수, 용도 `PICKUP_PROOF`/`DELIVERY_PROOF`)
4. 배송 완료면 묶음마다 `_000008` 잔여 건수 → 0이면 `_000009` `CLOSED`
5. `_000010` 요청자 알림, 거래 대화방이 있으면 `_000012` 안내 메시지 → `_000013` 최근 메시지 갱신
6. 커밋 후 `dlv:status`(건별), `_000011` → `dlv:stats`

### 3.3 `PUT /api/web/dawon/dlv/wrk/reg/060100/undo` — 확인 되돌리기 (5분 이내)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvStsLogId` | string | Y |  |
| Response `data` | `dlvStsCd` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000006` 이력 조회(본인·5분 이내·최신 이력) → 아니면 `4030`
2. `_000002` 잠금 → `_000007` 이전 상태 복원 → `_000004` 되돌림 이력
3. 닫힌 묶음이면 `_000009`로 `DISPATCHED` 복원 → 커밋 후 `dlv:status`, `dlv:stats`

### 3.4 후속 수정 반영 (F-13, 2026-12-20)

근거: `05_DLV_PARSER.md` §3.

- 확인 응답에 `slipDispNo`를 추가하고, 요청자 알림(`_000010`)·거래 대화방 안내(`_000012`) 문구에 전표번호를 넣습니다("전표 1220-0015 배송 완료").

### 3.5 개발 확정 사항 (D-42, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 확정 내용 |
|---|---|
| `POST /presign` | **보류**. Cloudflare R2가 연결되지 않아 증빙 사진은 이번에 넣지 않음 |
| `POST /confirm` | `actionCd` `PICKUP`(배차 → 수거)·`DELIVER`(수거 → 배송 완료), 1~100건, 메모 0~200자. 건별 `OK`·`CONFLICT`·`INVALID_STATUS`·`NOT_FOUND`와 `okCnt`. 위치·기기 시각·파일은 받지 않음 |
| `PUT /undo` | `dlvStsLogId`. 본인이 남긴 그 요청의 마지막 처리만, 5분 이내(`UNDO_EXPIRED`·`CHANGED`). 되돌린 기록도 이력에 남김 |

- 기사 본인 배정 건만. 사장·관리자는 대신 확인할 수 없음
- 묶음이 모두 배송 완료되면 마감, 되돌리면 다시 배차 상태
- 한 번 확인할 때 요청자 알림은 사람마다 하나, 출발·도착 **거래처 방 메시지도 방마다 하나**로 묶음

### 3.6 개발 확정 사항 (D-46·D-47, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

- **증빙 사진**: `POST /confirm`에 사진을 함께 보냄(`multipart/form-data` — `photos` 최대 5장·장당 10MB, 나머지 값은 `data` JSON). 사진은 선택 항목. ~~`POST /presign`~~은 폐지
- **저장 위치**: `C:\GongGanDaWon_Storage\shipping\{COMPANY_ID}\{배송일자 YYYYMMDD}\`. 배송 사진은 Cloudflare R2를 쓰지 않음
- **가공**: 방향을 바로잡아 긴 변 1,600px JPEG로 저장하고 촬영 위치 등 사진 정보(EXIF)는 지움. JPG·PNG·WEBP만, HEIC는 안내 후 거절(`HEIC`)
- 여러 건을 함께 확인하면 사진 파일은 한 번만 저장하고 요청마다 행을 남김. 저장에 실패하면 파일도 지움
- 5분 안에 되돌리면 그 확인의 사진도 삭제 표시. 보관 기간(업체 설정, 기본 15일)이 지나면 매시 배치가 만료 처리하고 파일을 지움
- 저장 디스크의 남은 공간이 1GB 미만이면 사진을 받지 않음(`DISK_FULL`)
- **확인할 수 있는 사람**: 기사와 "배송 담당"을 켠 사장·관리자 — 본인이 맡은 요청만(D-46). 남의 요청은 `NOT_FOUND`

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_REQ` | SELECT, UPDATE |  |
| `TB_DLV_STATUS_LOG` | SELECT, INSERT |  |
| `TB_DLV_FILE` | INSERT | `EXPIRE_DT` 서버 계산 |
| `TB_DLV_GROUP` | UPDATE |  |
| `TB_DLV_COMPANY` | SELECT | 보관 일수 |
| `TB_DLV_REQ_ITEM` | SELECT | 집계 |
| `TB_NOTICE_MSG` | INSERT |  |
| `TB_CHAT_MSG` | INSERT |  |
| `TB_CHAT_ROOM` | UPDATE |  |
| `TB_CHAT_ROOM_MBR`·`TB_USER` | SELECT | 거래처 방 알림용 (D-42) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `dlv:status` | `company:{COMPANY_ID}`, 요청자 `user:{USER_ID}` | `{ dlvReqId, beforeStsCd, afterStsCd, driverUserId, groupId, versionNo }` | 확인·되돌리기 커밋 후 |
| 발신(BE) | `dlv:stats` | `company:{COMPANY_ID}` | 당일 현황 집계 객체 (`06_REALTIME_DASHBOARD.md` §3) | 커밋 후, 업체별 1초 디바운스 |
| 발신(BE) | `message:new`, `room:updated` | `room:{ROOM_ID}` | 안내 메시지 | 거래 대화방이 있을 때 |

### 5.2 R2

> 2026-12-27(D-47) 배송 사진은 R2 대신 로컬 저장소에 둡니다 — §3.6. 아래 표는 이전 설계 기록입니다.

| 항목 | 규칙 |
|---|---|
| 객체 키 | `dlv/{COMPANY_ID}/{YYYYMMDD}/{DLV_FILE_ID}.{ext}` |
| 허용 | 이미지만 `jpg·jpeg·png·webp·heic`, 파일당 10MB, 1회 5개 (FE에서 긴 변 1,600px 압축, HEIC → JPEG) |
| 보관 | 업체 `FILE_RETENTION_DAYS`(기본 15일) 후 만료 배치가 `EXPIRED` 처리, R2 `dlv/` 수명 주기 91일 |
| 검증 | 등록 전 `HeadObject`로 존재·크기·키 경로(`COMPANY_ID`) 확인 |
| 고아 객체 | DB에 없는 `dlv/` 객체는 24시간 뒤 배치 삭제 |

- (F-13) `dlv:status` payload에 `slipDispNo` 추가

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_WRK_REG_060100` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 확인 결과·안내 문구 전표번호 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_WRK_REG_060100` → `W_MeerKat_DLV_WRK_REG_060100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_WRK_REG_060100` → `W_Dawon_DLV_WRK_REG_060100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-42 확정·FE·BE 개발 완료: 수거·배송 완료 확인, 5분 되돌리기. 증빙 사진(`/presign`, `_000001`·`_000005`)은 R2 연결 뒤로 보류, Query `_000014`~`_000016` 신규 | Claude Code |
| 2026-12-27 | 수정 | D-46·D-47 확정·FE·BE 개발 완료: 증빙 사진(로컬 저장소, 최대 5장)·배송 담당인 사장·관리자 확인. `/presign` 폐지, Query `_000001`·`_000005` 구현, `_000017` 신규 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
