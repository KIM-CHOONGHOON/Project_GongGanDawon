# A_Dawon_DLV_WRK_LST_060000 (기사 배차 목록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | APP |
| 분류 | 배송(`DLV`) > 기사 업무(`WRK`) > 목록(`LST`) |
| 일련번호 | `060000` (Root 06 — 대분류 `DLV` 단위 채번) |
| 대응 화면 | WEB 일반 사용자 `W_Dawon_DLV_WRK_LST_060000` · WEB 관리자 `W_Dawon_DLV_WRK_LST_560000` |
| 상위 화면 | – |
| 주 사용자 | 기사 |
| 진입 | 기사 홈(기본 화면), 배차 알림 |
| 이동 화면 | `A_Dawon_DLV_WRK_REG_060100` 수거·배송 확인 |
| 화면 경로 | `/app/dawon/dlv/wrk/lst/060000` |
| 접근 권한 | `requireAuth` + `requireCompanyRole(DRIVER)` (사장·관리자는 `driverUserId` 지정 조회) |
| 근거 설계서 | `docs/Design/` `06_REALTIME_DASHBOARD.md` §4 |
| 목적 | 기사가 오늘 배정받은 묶음 → 거래처 → 요청 순서로 할 일을 보고, 수거·배송 확인 화면으로 이동 |

**화면 구성 (모바일 390×844)**
- 상단: 일자, 진행 요약(수거 n/N · 완료 n/N)
- 단계 탭: 수거할 곳(출발지 기준) / 배송할 곳(도착지 기준)
- 묶음 → 거래처 카드: 거래처명, 주소·상세 주소, 전화 걸기 버튼, 출입 메모, 요청 수, 봉투 합계, "확인" 버튼(→ 확인 화면, 해당 거래처 요청 일괄)
- 취소된 요청은 줄 긋기 + `#FF5A5F` "취소됨"
- 새 배정 시 상단 토스트(공간톡 심볼) + 진동

**동작 규칙**
- 기사 본인 배정 건(`DRIVER_USER_ID`)만 조회. 사장·관리자는 조회만 가능하고 확인 버튼은 숨김
- 수거할 곳은 `ASSIGNED`, 배송할 곳은 `PICKED_UP` 요청 기준으로 거래처를 묶음
- 기사 화면은 업무 수행을 위해 거래처 전화번호·상세 주소를 표시합니다(본인 배정 건에 한함).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_DLV_WRK_LST_060000` | `App/Dawon/src/pages/dlv/A_Dawon_DLV_WRK_LST_060000.jsx` |
| BE | `A_Dawon_DLV_WRK_LST_060000` | – |
| Route | `Route_A_Dawon_DLV_WRK_LST_060000` | `backend/src/routes/app/dawon/dlv/Route_A_Dawon_DLV_WRK_LST_060000.js` |
| Service | `Service_A_Dawon_DLV_WRK_LST_060000` | `backend/src/services/app/dawon/dlv/Service_A_Dawon_DLV_WRK_LST_060000.js` |
| Query 파일 | `Query_A_Dawon_DLV_WRK_LST_060000` | `backend/src/queries/app/dawon/dlv/Query_A_Dawon_DLV_WRK_LST_060000.js` |
| Query | `Query_A_Dawon_DLV_WRK_LST_060000_000001` | 내 배차 묶음 목록 (일자) |
| Query | `Query_A_Dawon_DLV_WRK_LST_060000_000002` | 묶음별 요청·거래처 (단계 기준, 주소·전화·메모·전표번호) |
| Query | `Query_A_Dawon_DLV_WRK_LST_060000_000003` | 품목 목록 (요청ID 목록) |
| Query | `Query_A_Dawon_DLV_WRK_LST_060000_000004` | 묶음 없는 개별 배정 요청 (전표번호) |
| Query | `Query_A_Dawon_DLV_WRK_LST_060000_000005` | 요청 단위 종류 목록 (요청ID 목록) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/app/dawon/dlv/wrk/lst/060000?dlvDt=&stepCd=&driverUserId=` — 배차 목록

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

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_GROUP` | SELECT |  |
| `TB_DLV_REQ` | SELECT | `IX_DLV_REQ_06` |
| `TB_DLV_REQ_ITEM` | SELECT |  |
| `TB_DLV_PARTNER` | SELECT | 기사에게 전화번호 노출 |
| `TB_DLV_REQ_PRODUCT` | SELECT | 요청 단위 종류 (F-13) |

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
| 2026-12-20 | 신규 | APP 화면 최초 작성 (채번 2026-12-20, 설계서 `docs/Design/` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 배차 카드 전표번호·종류 표시 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_DLV_WRK_LST_060000` → `A_MeerKat_DLV_WRK_LST_060000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_DLV_WRK_LST_060000` → `A_Dawon_DLV_WRK_LST_060000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-42 결정 기록: APP 코드 개발 때 `W_Dawon_DLV_WRK_LST_060000` §3.3의 확정 사항을 같게 적용 (문서만) | Claude Code |
| 2026-12-27 | 수정 | D-46·D-47·D-49 결정 기록: APP 코드 개발 때 `W_Dawon_DLV_WRK_LST_060000` §3.4의 확정 사항을 같게 적용 (문서만) | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
