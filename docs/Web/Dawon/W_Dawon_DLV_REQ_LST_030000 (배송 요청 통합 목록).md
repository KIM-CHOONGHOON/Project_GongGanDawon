# W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_REQ_LST_030000` · 대응 관리자 `W_Dawon_DLV_REQ_LST_530000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 요청(`REQ`) > 목록(`LST`) |
| 일련번호 | `030000` (Root 03 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_REQ_LST_030000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_REQ_LST_530000` 전체 배송 요청 조회 |
| 상위 화면 | – |
| 주 사용자 | 업체 사장·관리자 |
| 진입 | 업체 홈(기본 화면), 알림 |
| 이동 화면 | `W_Dawon_DLV_REQ_DTL_030200` 상세, `W_Dawon_DLV_REQ_REG_030100` 대리 등록, `W_Dawon_DLV_GRP_MNG_040000` 묶음·배차, `W_Dawon_DLV_STS_DSH_050000` 현황 |
| 화면 경로 | `/web/dawon/dlv/req/lst/030000` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| 근거 설계서 | `docs/Design/` `03_DLV_FLOW.md` §2·§5, `06_REALTIME_DASHBOARD.md` |
| 목적 | 업체로 모인 배송·반품 요청을 **일자별 / 소매점별 / 도매점별**로 자동 분류해 보고, 새 요청을 실시간으로 받아 접수 |

**화면 구성 (WEB 일반 사용자 레이아웃, 좌측 거래처 분류 + 중앙 요청 표 + 우측 상세 패널)**

| 영역 | 구성 |
|---|---|
| 상단 요약 바 | 오늘 요청 · 미배차 · 수거(대/중/소) · 완료(대/중/소) 칩 |
| 좌측 (300px) | 보기 기준 탭(일자/소매점/도매점) + 거래처 목록(건수·봉투 합계 배지). 거래처 클릭 시 중앙 표 필터 |
| 중앙 표 | 열: 선택 · 요청ID · 상태 칩 · 유형 · 방식 · 출발 · 도착 · 봉투(대/중/소) · 종류 · 희망 일시 · 등록 일시. 새 행은 3초간 `#FFF8EE` 강조 |
| 표 상단 동작 | "선택 접수"(기본), "대리 등록"(보조 → `W_Dawon_DLV_REQ_REG_030100` 모달), "묶음·배차"(보조) |
| 우측 상세 (360px) | 행 클릭 시 `W_Dawon_DLV_REQ_DTL_030200` 요약(품목·이력), "상세 열기" |

**동작 규칙**
- 업체 설정 `AUTO_ACCEPT_YN='Y'`면 등록 시점에 이미 `ACCEPTED`이므로 접수 버튼을 숨깁니다
- 접수는 `REQUESTED` 요청만 가능. 다른 관리자가 먼저 바꾼 건은 `4090` 응답의 최신 상태로 행을 갱신
- 소매점별 기준은 `GROUP_BASE_PARTNER_ID`, 도매점별 기준은 배송=출발지·반품=도착지

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_REQ_LST_030000` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_REQ_LST_030000.jsx` |
| BE | `W_Dawon_DLV_REQ_LST_030000` | – |
| Route | `Route_W_Dawon_DLV_REQ_LST_030000` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_REQ_LST_030000.js` |
| Service | `Service_W_Dawon_DLV_REQ_LST_030000` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_REQ_LST_030000.js` |
| Query 파일 | `Query_W_Dawon_DLV_REQ_LST_030000` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_REQ_LST_030000.js` |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000001` | 요청 목록 (일자·보기 기준·거래처·상태·유형·전표번호, 품목·종류·마감 후 여부, 페이징) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000002` | 요청 건수 (전표번호 조건 포함) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000003` | (폐지 2026-12-26, `_000001`에 합침) 품목 목록 (요청ID 목록) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000004` | 소매점별 집계 (묶음 기준 거래처, 건수·봉투 합계·미배차) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000005` | 도매점별 집계 (배송=출발지, 반품=도착지) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000006` | 접수 대상 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000007` | 요청 접수 (ACCEPTED, 버전 증가) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000008` | 상태 이력 등록 |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000009` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000010` | 요청자 알림 등록 (접수 안내) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000011` | (폐지 2026-12-26, `_000001`에 합침) 요청 단위 종류 목록 (요청ID 목록) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000012` | 요청 상세 (메모·취소 사유, 내가 참여 중인 관련 대화방) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000013` | 요청 상태 이력 (메모·처리자) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000014` | 접수하지 않은 지난 날짜 (날짜별 건수, 최근 5일치) |
| Query | `Query_W_Dawon_DLV_REQ_LST_030000_000015` | 내 업체 목록 (사장·관리자, 업체 선택용) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/web/dawon/dlv/req/lst/030000?dlvDt=&viewCd=&partnerId=&dlvStsCd=&dlvTypeCd=&dlvModeCd=&page=&size=` — 요청 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvDt` | string | N | 기본 오늘 |
|  | `viewCd` | string | N | `DATE`(기본) / `RETAIL` / `WHOLESALE` |
|  | `partnerId` | string | N | 좌측 거래처 선택 |
|  | `dlvStsCd`, `dlvTypeCd`, `dlvModeCd` | string | N | 콤마 구분 다중 |
|  | `page`, `size` | number | N | 기본 1, 50 |
| Response `data.list[]` | `dlvReqId`, `dlvTypeCd`, `dlvModeCd`, `dlvStsCd`, `dlvDt`, `hopeDt` |  |  |  |
|  | `fromPartnerId`, `fromPartnerNm`, `toPartnerId`, `toPartnerNm`, `groupBasePartnerId` |  |  |  |
|  | `dlvGroupId`, `driverUserNm`, `totalBagQty`, `versionNo`, `regDt` |  |  |  |
|  | `items[]` | array |  | `{ bagSizeCd, bagQty, productTypeCd }` |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001` 목록 + `_000002` 건수 → 요청ID 목록으로 `_000003` 품목 조회 후 병합

### 3.2 `GET /api/web/dawon/dlv/req/lst/030000/summary?dlvDt=&viewCd=` — 거래처별 집계 (좌측 목록)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `viewCd` | string | Y | `RETAIL` / `WHOLESALE` |
| Response `data.list[]` | `partnerId`, `partnerNm`, `reqCnt`, `bagL`, `bagM`, `bagS`, `unassignedCnt` |  |  |  |
| `data.stats` | (당일 현황) | object |  | `_000009` |

**처리 순서 (Service)**
1. `RETAIL`이면 `_000004`, `WHOLESALE`이면 `_000005`, 함께 `_000009`

### 3.3 `PUT /api/web/dawon/dlv/req/lst/030000/accept` — 선택 접수

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `items[]` | array | Y | `{ dlvReqId, versionNo }`, 최대 100건 |
| Response `data.results[]` | `dlvReqId`, `resultCd`, `dlvStsCd`, `versionNo` |  |  | `resultCd`: `OK` / `CONFLICT` / `INVALID_STATUS` |

**처리 순서 (Service, 단일 트랜잭션)**
1. 건마다 `_000006` 잠금 조회 → 상태 `REQUESTED`·버전 일치 확인
2. `_000007` 접수(`ACCEPTED`, `ACCEPT_DT`, `VERSION_NO+1`) → `_000008` 상태 이력
3. `REQ_USER_ID`가 있으면 `_000010` 요청자 알림("요청이 접수되었습니다")
4. 한 트랜잭션, 건별 결과 반환(실패 건은 건너뜀) → 커밋 후 `dlv:status`(건별), `_000009` 집계 후 `dlv:stats`

### 3.4 후속 수정 반영 (F-13, 2026-12-20)

근거: `05_DLV_PARSER.md` §3.

- 목록 Request에 `slipNo`(4자리, 완전 일치) 조건을 추가합니다.
- 응답 `requests[]`에 전표번호 `slipNo`(4자리)·`slipDispNo`(`MMDD-0000`), 요청 단위 종류 `products[]`(`TB_DLV_REQ_PRODUCT`)를 추가합니다(`_000011`). 행 첫 열에 `1220-0015`를 11px 600으로 표시합니다.
- 접수 안내 알림(`_000010`) 문구에 전표번호를 넣습니다.

### 3.5 개발 확정 사항 (D-40, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.** 업체 선택용 목록을 뺀 모든 API는 운영(`ACTIVE`) 업체의 사장·관리자만 씁니다.

| API | 확정 내용 |
|---|---|
| `GET /companies` | 신규. 내가 활동 중인 사장·관리자인 업체 `list[]`. 2곳 이상이면 화면에서 고르고 주소 `?companyId=`로 유지 |
| `GET /` | `dlvModeCd` 조건은 없앰(당일 배송만). `slipNo`는 1~4자리(앞자리 0 생략 가능), `dlvStsCd`는 콤마 구분. 새 전표부터, 20·50·100건(기본 50). 응답 행에 `slipDispNo`·`products[]`·`reqSideCd`·`reqUserDispNm`·`lateYn`(마감 후 요청)·`items[{ bagSizeCd, qty }]` |
| `GET /summary` | `viewCd` `DATE`(거래처 집계 없음)·`RETAIL`·`WHOLESALE`. `today`·`stats`(`reqCnt`·`cancelCnt`·`requestedCnt`·`unassignedCnt`·`pickup`·`delivered` 대·중·소)·`partners[]`(취소 제외, `bagQty` 합계)·`past[]`(접수하지 않은 지난 날짜와 건수, 최근 5일치) |
| `GET /detail?dlvReqId=` | 신규. `req`(메모·취소 사유·`cancelableYn`·`roomId`)와 상태 이력 `logs[]` |
| `PUT /accept` | 1~100건. 건별 `OK`·`CONFLICT`(버전 다름)·`INVALID_STATUS`·`NOT_FOUND`와 최신 상태, `okCnt`. 알림은 **요청자마다 1개**로 묶고 본인이 올린 요청은 알리지 않음 |

- **새 요청 반영**: 화면이 보이는 동안 **30초마다 다시 조회**하고, 새로 들어온 행은 다음 조회까지 강조. 업체 소켓 채널(`company:*`)과 `dlv:requested`·`dlv:status`·`dlv:stats`는 만들지 않고 폴링을 유지(D-44)
- **접수 버튼**은 자동 접수 설정과 관계없이 접수할 요청이 있으면 표시(설정을 켜기 전에 들어온 요청 대비)
- **지난 날짜**의 요청도 접수할 수 있고, 남아 있으면 위쪽에 날짜별로 안내
- 수거 수량에는 배송 완료 건도 포함(`06_REALTIME_DASHBOARD.md` §3)
- **화면**: 보기 기준(전체·소매점별·도매점별), 거래처 목록은 소매점별·도매점별에서만 왼쪽에 표시. 상세는 줄을 누르면 슬라이드 패널로 열고 그 안에서도 접수 가능
- **취소**: 상세 패널의 "전체 보기·취소"로 `W_Dawon_DLV_REQ_DTL_030200`을 엶 (D-43)
- 진입: `W_Dawon_DLV_CMP_REG_070000`의 "배송 요청 목록" 버튼, `W_Dawon_DLV_REQ_REG_030100`의 "요청 목록" 버튼(사장·관리자). 묶음·배차(D-41)·배송 현황(D-44)으로 이동하는 버튼

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_REQ` | SELECT, UPDATE | 인덱스 `IX_DLV_REQ_01~04` |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_PARTNER` | SELECT |  |
| `TB_DLV_STATUS_LOG` | SELECT, INSERT | 상태 이력, 마감 후 여부 (D-40) |
| `TB_USER` | SELECT | 기사명, 요청자·처리자 표시 이름 |
| `TB_DLV_COMPANY_MBR`·`TB_DLV_COMPANY` | SELECT | 업체 선택 목록 (D-40) |
| `TB_CHAT_ROOM_MBR`·`TB_CHAT_ROOM` | SELECT | 취소 안내용 대화방 (D-40) |
| `TB_NOTICE_MSG` | INSERT |  |
| `TB_DLV_REQ_PRODUCT` | SELECT | 요청 단위 종류 (F-13) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 수신(FE→BE) | `company:join` / `company:leave` | – | `{ companyId }` | 화면 진입·이탈 시. 서버가 사장·관리자 여부 확인 후 입장 |
| 수신(BE→FE) | `dlv:requested` / `dlv:status` / `dlv:canceled` / `dlv:assigned` | `company:{COMPANY_ID}` | `06_REALTIME_DASHBOARD.md` §2 | 목록 행 삽입·갱신 |
| 수신(BE→FE) | `dlv:stats` | `company:{COMPANY_ID}` | 집계 객체 | 상단 요약 갱신 |
| 발신(BE) | `dlv:status` | `company:{COMPANY_ID}`, 요청자 `user:{USER_ID}` | `{ dlvReqId, beforeStsCd, afterStsCd, versionNo }` | 접수 커밋 후 |
| 발신(BE) | `dlv:stats` | `company:{COMPANY_ID}` | 당일 현황 집계 객체 (`06_REALTIME_DASHBOARD.md` §3) | 커밋 후, 업체별 1초 디바운스 |
| 발신(BE) | `notice:new` | 요청자 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 커밋 후 |

- (D-40) 현재 발신: 접수 커밋 뒤 요청자 `user:{USER_ID}`에 `notice:new`, 대화방에서 올린 요청이면 그 방에 `dlv:changed`(`reasonCd='ACCEPTED'`). 위 표의 업체 채널 이벤트는 아직 없음

### 5.2 R2

- R2 처리 없음.

- (F-13) 수신 `dlv:requested`의 `slipDispNo`·`products[]`로 새 행을 그립니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_REQ_LST_030000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 전표번호 표시·검색, 요청 단위 종류 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_REQ_LST_030000` → `W_MeerKat_DLV_REQ_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_REQ_LST_030000` → `W_Dawon_DLV_REQ_LST_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-40 확정·FE·BE 개발 완료: 30초 조회, 요청자별 알림 묶음, 지난 날짜 미접수 안내, 상세 패널. `GET /companies`·`GET /detail` 신규. Query 9개 구현·`_000012`~`_000015` 신규, `_000003`·`_000011` 폐지 | Claude Code |
| 2026-12-26 | 수정 | D-41·D-43·D-44: 묶음·배차·배송 현황 이동 버튼, 상세 패널에서 상세·취소 화면으로 연결 (FE만) | Claude Code |
| 2026-12-27 | 수정 | D-45: 유형에 매입, 상태에 판매점 확인 대기(`WAIT_SELLER`) 추가. 확인 전 매입은 접수할 수 없음(`INVALID_STATUS`) | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
