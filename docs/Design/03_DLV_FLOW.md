# 03. 배송·반품 요청 상태 흐름

> **기록용 (2027-01-01, D-53)**: 배송 기능은 다른 프로젝트로 분리했습니다. 이 문서의 배송 내용은 이 저장소에 더 이상 구현되어 있지 않습니다(마지막 코드: git 태그 `delivery-split-base`).

> 설계서 v1.0 · 2026-12-20 · 목차: [README.md](README.md) · 요구사항 R-1.3, R-1.4, R-2(자동 분기)

## 1. 요청 유형

| 구분 | 코드 | 출발지 (`FROM_PARTNER_ID`) | 도착지 (`TO_PARTNER_ID`) | 묶음 기준 거래처 (`GROUP_BASE_PARTNER_ID`) |
|---|---|---|---|---|
| 배송 | `DLV_TYPE = DELIVERY` | 도매점 | 소매점 | 도착지(소매점) |
| 매입 (2026-12-27, D-45) | `DLV_TYPE = PURCHASE` | 도매점 | 소매점 | 도착지(소매점) — 구매점이 요청, 판매점 확인 뒤 접수 |
| 반품 | `DLV_TYPE = RETURN` | 소매점 | 도매점 | 출발지(소매점) |

| 요청 방식 | 코드 | 배송 일자 (`DLV_DT`) | 희망 일시 (`HOPE_DT`) |
|---|---|---|---|
| 실시간 | `DLV_MODE = IMMEDIATE` | 등록일. 단, 업체 **당일 마감 시각**(`TB_DLV_COMPANY.CUTOFF_TM`, 기본 18:00) 이후면 다음 날로 제안 | NULL |
| 예약 | `DLV_MODE = RESERVED` | 희망 일시의 날짜 | 필수, 현재 이후 |

- 묶음 기준 거래처는 항상 **소매점**입니다(요구사항 R-1.1 "소매점 주소 기준"). 매장 간 이동처럼 둘 다 소매점인 요청이 생기면 도착지를 기준으로 합니다. 이 경우는 확장 유형 `TRANSFER`로 추가할 수 있습니다.
- **2026-12-27 변경(D-48)**: 배차 화면의 분배 기준은 물건을 최종으로 받는 **도착 거래처**입니다(반품은 판매점). `GROUP_BASE_PARTNER_ID`(소매점)는 소매점별 집계에만 씁니다.
- 요청 1건에 품목(`TB_DLV_REQ_ITEM`)이 여러 줄 들어갈 수 있습니다. 예: 대 2 + 중 1, 신발.

## 2. 상태 흐름

```mermaid
stateDiagram-v2
    [*] --> REQUESTED : 요청 등록 (거래처/관리자 대리)
    [*] --> WAIT_SELLER : 구매점의 매입 요청 (D-45)
    WAIT_SELLER --> REQUESTED : 판매점 확인
    WAIT_SELLER --> CANCELED : 판매점 거절·요청자 취소
    REQUESTED --> ACCEPTED : 관리자 접수
    REQUESTED --> ASSIGNED : 관리자 바로 배차
    ACCEPTED --> ASSIGNED : 묶음 배차 / 개별 배차
    ASSIGNED --> ACCEPTED : 배차 해제
    ASSIGNED --> PICKED_UP : 기사 수거 확인
    PICKED_UP --> DELIVERED : 기사 배송 확인
    REQUESTED --> CANCELED : 요청자·관리자 취소
    ACCEPTED --> CANCELED : 요청자·관리자 취소
    ASSIGNED --> CANCELED : 요청자·관리자 취소 (기사에게 알림)
    PICKED_UP --> CANCELED : 관리자만 (회수 처리 메모 필수)
    DELIVERED --> [*]
    CANCELED --> [*]
```

| 상태 | 코드 | 색상 | 의미 |
|---|---|---|---|
| 판매점 확인 대기 | `WAIT_SELLER` | `#3D2B1F` (점선 테두리) | 매입만. 판매점이 확인하기 전 (D-45) |
| 요청 | `REQUESTED` | `#3D2B1F` | 등록됨, 관리자 확인 전 |
| 접수 | `ACCEPTED` | `#3D2B1F` (테두리) | 관리자가 접수, 배차 대기 |
| 배차 | `ASSIGNED` | `#D99B52` (테두리) | 기사 배정됨 |
| 수거 | `PICKED_UP` | `#D99B52` | 기사가 출발지에서 수거 |
| 배송 완료 | `DELIVERED` | `#10B981` | 도착지 전달 완료 |
| 취소 | `CANCELED` | `#FF5A5F` | 배송 취소 또는 반품 취소 (`DLV_TYPE`으로 구분해 "반품 취소"로 표시) |

## 3. 전이 규칙

| 전이 | 수행자 | 조건 | 기록 |
|---|---|---|---|
| 등록 → `REQUESTED` | 거래처 소속, 사장·관리자(대리) | 출발지·도착지·품목 1개 이상, 같은 업체 거래처 | 상태 이력, 분석 이력 연결 |
| → `ACCEPTED` | 사장·관리자 | 업체 설정 "자동 접수"가 켜져 있으면 등록과 동시에 접수 | |
| → `ASSIGNED` | 사장·관리자 | 기사가 `ACTIVE`. 묶음 배차 시 묶음 안 요청 전체 | `DRIVER_USER_ID`, `DLV_GROUP_ID` |
| `ASSIGNED` → `ACCEPTED` | 사장·관리자 | 수거 전 | 기사에게 알림 |
| → `PICKED_UP` | 배정 기사 | 본인 배정 건 | 확인 일시, 위치(선택), 사진(선택) |
| → `DELIVERED` | 배정 기사 | `PICKED_UP` 상태 | 확인 일시, 위치(선택), 사진(선택) |
| → `CANCELED` | 요청자(거래처 소속) | 수거 전(`REQUESTED`·`ACCEPTED`·`ASSIGNED`) | 취소 사유 필수 |
| → `CANCELED` | 사장·관리자 | 배송 완료 전 모든 상태. `PICKED_UP`이면 회수 메모 필수 | 취소 사유 필수 |

- 상태가 바뀔 때마다 `TB_DLV_STATUS_LOG`에 변경 전·후 상태, 수행자(`REG_USER_ID`), 묶음, 위치, 메모를 남깁니다.
- 기사 확인은 **묶음 단위 일괄 확인**도 지원합니다. 예를 들어 같은 도매점에서 수거한 5건을 한 번에 확인할 수 있으며, 이력은 요청마다 1건씩 남깁니다.
- 동시 변경 방지: `TB_DLV_REQ.VERSION_NO`를 비교해 갱신하고, 다르면 `4090`과 함께 최신 상태를 반환합니다.

## 4. 취소·반품 취소

| 경우 | 처리 |
|---|---|
| 배송 요청 취소 | `CANCELED` + 취소 사유(`CANCEL_REASON`) + 취소 일시. 배정된 기사·관리자에게 실시간 알림 |
| 반품 요청 취소 | 같은 처리. 화면 표시는 "반품 취소" |
| 묶음 안의 요청이 취소됨 | 묶음에서 자동으로 빠지며(`DLV_GROUP_ID` 유지, 상태로 제외), 묶음 봉투 합계를 다시 계산 |
| 대화로 취소 | "취소 D00000000123" 같은 약속어 또는 "아까 강남슈즈 거 취소해 주세요" → 분석 후 대상 후보 확인 카드 → 확정 (`05_DLV_PARSER.md`) |

## 5. 자동 분기 (요구사항 R-2)

요청을 등록하면 별도 작업 없이 아래 기준으로 목록이 자동 분류됩니다. 모두 인덱스로 조회합니다.

| 분기 | 기준 컬럼 | 인덱스 | 화면 |
|---|---|---|---|
| 일자별 | `COMPANY_ID`, `DLV_DT` | `IX_DLV_REQ_01 (COMPANY_ID, DLV_DT, DLV_STS_CD)` | 요청 통합 목록 기본 탭 |
| 소매점별 | `GROUP_BASE_PARTNER_ID` (+ 거래처 유형 `RETAIL`) | `IX_DLV_REQ_02 (COMPANY_ID, GROUP_BASE_PARTNER_ID, DLV_DT)` | "소매점별" 탭 |
| 도매점별 | 배송은 `FROM_PARTNER_ID`, 반품은 `TO_PARTNER_ID` (거래처 유형 `WHOLESALE`) | `IX_DLV_REQ_03 (COMPANY_ID, FROM_PARTNER_ID, DLV_DT)`, `IX_DLV_REQ_04 (COMPANY_ID, TO_PARTNER_ID, DLV_DT)` | "도매점별" 탭 |
| 묶음별 | `DLV_GROUP_ID` | `IX_DLV_REQ_05 (DLV_GROUP_ID)` | 묶음·배차 화면 |

## 6. 주요 컬럼 (`TB_DLV_REQ`)

| 컬럼 | 설명 |
|---|---|
| `DLV_REQ_ID` | `D` + 11자리 (내부 ID) |
| `SLIP_NO` | 전표번호 — 업체·배송일자별 4자리, 표시 `MMDD-0000`. 약속어 취소·현장 확인용 (v1.1) |
| `COMPANY_ID` | 배송업체 |
| `DLV_TYPE_CD` / `DLV_MODE_CD` / `DLV_STS_CD` | 유형 / 방식 / 상태 |
| `FROM_PARTNER_ID` / `TO_PARTNER_ID` / `GROUP_BASE_PARTNER_ID` | 출발지 / 도착지 / 묶음 기준(소매점) |
| `DLV_DT` / `HOPE_DT` | 배송 일자 / 예약 희망 일시 |
| `DLV_GROUP_ID` / `DRIVER_USER_ID` | 묶음 / 배정 기사 |
| `REQ_USER_ID` | 실제 요청자 (관리자 대리 등록 시 거래처 소속 사용자 또는 NULL) |
| `ROOM_ID` / `SRC_MSG_ID` / `PARSE_LOG_ID` | 대화방 원문·분석 이력 연결 |
| `TOTAL_BAG_QTY` | 품목 수량 합계 (묶음 합계 계산용 비정규화) |
| (종류) | 요청 단위 종류 목록은 `TB_DLV_REQ_PRODUCT`. `TB_DLV_REQ_ITEM.PRODUCT_TYPE_CD`는 봉투별 종류가 필요할 때만 쓰는 선택 값 (v1.1) |
| `PICKUP_DT` / `DELIVERED_DT` / `CANCEL_DT` / `CANCEL_REASON` | 처리 일시·사유 |
| `VERSION_NO` | 동시 변경 방지 |
