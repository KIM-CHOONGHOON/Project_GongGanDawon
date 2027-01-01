# W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_WRK_LST_060000` · 대응 관리자 `W_Dawon_DLV_WRK_LST_560000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 기사 업무(`WRK`) > 목록(`LST`) |
| 일련번호 | `060000` (Root 06 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_WRK_LST_060000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_WRK_LST_560000` 기사 처리 이력 조회 |
| 상위 화면 | – |
| 주 사용자 | 기사 |
| 진입 | 기사 홈(기본 화면), 배차 알림 |
| 이동 화면 | `W_Dawon_DLV_WRK_REG_060100` 수거·배송 확인 |
| 화면 경로 | `/web/dawon/dlv/wrk/lst/060000` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(DRIVER)` (사장·관리자는 `driverUserId` 지정 조회) |
| 근거 설계서 | `docs/Design/` `06_REALTIME_DASHBOARD.md` §4 |
| 목적 | 기사가 오늘 배정받은 묶음 → 거래처 → 요청 순서로 할 일을 보고, 수거·배송 확인 화면으로 이동 |

**화면 구성 (WEB 일반 사용자 레이아웃, 목록 표 (사무실 PC에서 기사 일정 확인용))**

| 영역 | 구성 |
|---|---|
| 상단 바 | 일자, 기사 선택(사장·관리자만), 단계 탭 |
| 표 | 묶음 · 거래처 · 주소 · 요청 수 · 봉투 · 상태 · 확인 버튼 |

**동작 규칙**
- 기사 본인 배정 건(`DRIVER_USER_ID`)만 조회. 사장·관리자는 조회만 가능하고 확인 버튼은 숨김
- 수거할 곳은 `ASSIGNED`, 배송할 곳은 `PICKED_UP` 요청 기준으로 거래처를 묶음
- 기사 화면은 업무 수행을 위해 거래처 전화번호·상세 주소를 표시합니다(본인 배정 건에 한함).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_WRK_LST_060000` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_WRK_LST_060000.jsx` |
| BE | `W_Dawon_DLV_WRK_LST_060000` | – |
| Route | `Route_W_Dawon_DLV_WRK_LST_060000` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_WRK_LST_060000.js` |
| Service | `Service_W_Dawon_DLV_WRK_LST_060000` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_WRK_LST_060000.js` |
| Query 파일 | `Query_W_Dawon_DLV_WRK_LST_060000` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_WRK_LST_060000.js` |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000001` | (폐지 2026-12-26, `_000002`에 합침) 내 배차 묶음 목록 |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000002` | 기사가 그날 맡은 요청 (묶음, 출발·도착 주소·전화·메모, 품목·종류, 사진 수, 되돌릴 이력) |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000003` | (폐지 2026-12-26, `_000002`에 합침) 품목 목록 |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000004` | (폐지 2026-12-26, `_000002`에 합침) 묶음 없는 개별 배정 요청 |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000005` | (폐지 2026-12-26, `_000002`에 합침) 요청 단위 종류 목록 |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000006` | 배송 담당 직원 목록 (사장·관리자의 직원 선택용) |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000007` | 내가 속한 업체 (사장·관리자·기사) |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000008` | 끝나지 않은 지난 날짜 (날짜별 건수, 최근 5일치) |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000009` | 이 기기의 배송 알림(푸시) 구독 여부 |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000010` | 이 기기의 푸시 구독 저장·해제 |
| Query | `Query_W_Dawon_DLV_WRK_LST_060000_000011` | 같은 브라우저를 쓰던 다른 로그인의 구독 해제 |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/web/dawon/dlv/wrk/lst/060000?dlvDt=&stepCd=&driverUserId=` — 배차 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvDt` | string | N | 기본 오늘 |
|  | `stepCd` | string | N | `PICKUP`(기본) / `DELIVER` |
|  | `driverUserId` | string | N | 사장·관리자만 |
| Response `data.groups[]` | `dlvGroupId`, `groupNm`, `groupStsCd` |  |  |  |
| `data.groups[].partners[]` | `partnerId`, `partnerNm`, `addr`, `addrDtl`, `telNo`, `partnerMemo`, `reqCnt`, `bagL`, `bagM`, `bagS` |  |  |  |
| `data.groups[].partners[].requests[]` | `dlvReqId`, `dlvTypeCd`, `dlvStsCd`, `versionNo`, `items[]` |  |  |  |
| `data.etc[]` | (묶음 없는 개별 배정) |  |  |  |
| `data.progress` | `pickedUp`, `delivered`, `total` |  |  |  |

**처리 순서 (Service)**
1. `_000001` 묶음 → `_000002` 묶음별 요청·거래처 → `_000004` 개별 배정 → `_000003` 품목 병합

### 3.2 후속 수정 반영 (F-13, 2026-12-20)

근거: `05_DLV_PARSER.md` §3.

- 배차 카드에 전표번호 `slipNo`(4자리)·`slipDispNo`(`MMDD-0000`), 요청 단위 종류 `products[]`(`TB_DLV_REQ_PRODUCT`)를 추가합니다(`_000005`). 카드 좌측 상단 "1220-0015", 봉투 배지 아래 종류 칩.
- 기사가 전화로 문의받을 때 전표번호로 찾을 수 있도록 상단 검색에 4자리 입력을 둡니다(FE 필터, 서버 조건 없음).

### 3.3 개발 확정 사항 (D-42, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 확정 내용 |
|---|---|
| `GET /companies` | 신규. 내가 속한 업체와 역할(기사·사장·관리자) |
| `GET /?dlvDt=&driverUserId=` | `stepCd`는 없앰 — 그날 맡은 요청을 한 번에 주고 화면이 단계별로 나눔. `canConfirmYn`·`requests[]`·`past[]`·`drivers[]`. 기사는 본인 것만(`driverUserId`를 다르게 주면 `4030`), 사장·관리자는 기사를 골라 **보기만** |

- **화면**: 수거할 곳 / 배송할 곳 / 완료 3단계. 수거는 출발지, 배송은 도착지별로 모으고 전화 걸기·주소·거래처 메모를 표시. 한 곳 전체 또는 고른 요청만 확인
- 확인·되돌리기는 `W_Dawon_DLV_WRK_REG_060100` 모달(라우터 state로 전달). 되돌리기 버튼은 5분 안에만 보임
- 끝나지 않은 지난 날짜 배송이 있으면 위쪽에 안내. 30초마다 다시 조회
- 진입: 헤더 "기사 배차", 배송 현황의 "기사별 목록"

### 3.4 개발 확정 사항 (D-46·D-47·D-49, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 내용 |
|---|---|
| `GET /push` | 신규. 이 기기의 배송 알림 상태(`pushYn`)와 공개 키(`publicKey`, 서버에 키가 없으면 null) |
| `PUT /push` | 신규. `subscription`(브라우저 구독 정보) 저장, null이면 끄기. 알려진 푸시 서비스 주소만 받음(`BAD_SUBSCRIPTION`) |

- **배송 알림 받기**: 직원이 기기마다 한 번 켜야 함. HTTPS(또는 localhost) 주소에서만 되고, 로그인 세션이 끝나면 알림도 끝남. 알림을 누르면 이 화면이 열림(`public/sw.js`)
- **배송 담당인 사장·관리자**는 본인이 맡은 요청을 직접 확인할 수 있음. 다른 직원의 요청은 보기만

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_GROUP` | SELECT |  |
| `TB_DLV_REQ` | SELECT | `IX_DLV_REQ_06` |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_PARTNER` | SELECT | 기사에게 전화번호 노출 |
| `TB_DLV_REQ_PRODUCT` | SELECT | 요청 단위 종류 (F-13) |
| `TB_DLV_COMPANY_MBR`·`TB_DLV_COMPANY`·`TB_DLV_STATUS_LOG` | SELECT | 업체·기사 선택, 되돌릴 이력 (D-42) |
| `TB_USER_SESSION`·`TB_DLV_FILE` | SELECT, UPDATE | 푸시 구독(D-49), 사진 수(D-47) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 수신(BE→FE) | `dlv:assigned` | `user:{USER_ID}` | `{ groupId, dlvReqIds[] }` | 목록 재조회 + 토스트 |
| 수신(BE→FE) | `dlv:canceled` / `dlv:status` | `user:{USER_ID}` |  | 해당 행 갱신 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_WRK_LST_060000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 배차 카드 전표번호·종류 표시 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_WRK_LST_060000` → `W_MeerKat_DLV_WRK_LST_060000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_WRK_LST_060000` → `W_Dawon_DLV_WRK_LST_060000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-42 확정·FE·BE 개발 완료: 단계별·갈 곳별 목록, 사장·관리자 조회, 지난 날짜 안내, `GET /companies` 신규, Query `_000006`~`_000008` 신규(`_000001`·`_000003`~`_000005`는 `_000002`에 합침) | Claude Code |
| 2026-12-27 | 수정 | D-46·D-47·D-49 확정·FE·BE 개발 완료: 배송 알림 받기·끄기(`GET·PUT /push`), 배송 담당인 사장·관리자의 본인 배송 확인, 사진 수 표시. Query `_000009`~`_000011` 신규 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
