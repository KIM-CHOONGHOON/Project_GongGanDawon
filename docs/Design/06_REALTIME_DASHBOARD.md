# 06. 실시간 배송 현황 · 기사 확인

> **기록용 (2027-01-01, D-53)**: 배송 기능은 다른 프로젝트로 분리했습니다. 이 문서의 배송 내용은 이 저장소에 더 이상 구현되어 있지 않습니다(마지막 코드: git 태그 `delivery-split-base`).

> 설계서 v1.0 · 2026-12-20 · 목차: [README.md](README.md) · 요구사항 R-2.1, R-3, R-3.1
>
> **2026-12-27 변경(D-45·D-47)**: 요청 건수는 배송·매입·반품으로 나누고 판매점 확인 대기는 따로 셉니다. 수거·배송 확인 사진은 R2가 아니라 로컬 저장소에 두며(`07_FILE_RETENTION.md`), 위치(`LAT`·`LNG`)는 받지 않습니다.

## 1. 실시간 채널

| 채널 | 입장 대상 | 용도 |
|---|---|---|
| `company:{COMPANY_ID}` | 업체 사장·관리자 (`requireCompanyRole(OWNER, MANAGER)`로 검증 후 입장) | 요청 등록·취소·상태 변경, 묶음 변경, 현황 집계 |
| `user:{USER_ID}` (기존) | 본인 | 기사 배차 알림, 거래처 소속의 요청 상태 알림 |
| `room:{ROOM_ID}` (기존) | 대화방 참여자 | 거래 대화방 확인 카드·상태 안내 메시지 |

- WEB 관리자 영역(서비스 운영자)은 업체 채널에 입장하지 않고 **60초 폴링**합니다(기존 원칙).

## 2. 이벤트

| 이벤트 | 채널 | Payload | 발생 시점 |
|---|---|---|---|
| `dlv:requested` | company, 요청자 user | `{ dlvReqId, dlvTypeCd, dlvModeCd, dlvDt, fromPartnerNm, toPartnerNm, items[], dlvStsCd }` | 요청 등록 커밋 후 |
| `dlv:status` | company, 요청자 user, 배정 기사 user | `{ dlvReqId, beforeStsCd, afterStsCd, driverUserId, groupId, versionNo }` | 접수·수거·배송·배차 해제 커밋 후 |
| `dlv:canceled` | company, 요청자 user, 배정 기사 user | `{ dlvReqId, dlvTypeCd, cancelReason }` | 취소 커밋 후 |
| `dlv:assigned` | company, 기사 user | `{ groupId, driverUserId, dlvReqIds[] }` | 배차 확정 커밋 후 |
| `dlv:group-updated` | company | `{ groupId, versionNo }` | 묶음 편집 커밋 후 |
| `dlv:stats` | company | §3 집계 객체 | 위 이벤트가 발생할 때마다 (업체별 1초 디바운스) |
| `dlv:parse-card` | room (보낸 사람·관리자만 표시) | `{ parseLogId, requests[] }` | 대화방 메시지 분석 완료 후 |

- 모든 이벤트는 **DB 커밋 후**에 보냅니다(기존 규칙).
- 새 이벤트를 받는 화면은 모두 신규 배송 화면이며, 기존 대화방 화면의 `dlv:parse-card` 처리는 후속 수정 F-01로 `*_CHT_ROM_DTL_020000`에 반영했습니다(2026-12-20, `09_EXTENSION_ROADMAP.md` §4).

## 3. 당일 현황 집계 (요구사항 R-3.1)

| 지표 | 정의 | 단위 |
|---|---|---|
| 전체 요청 건수 | `DLV_DT = 오늘`이고 취소가 아닌 요청 수 (배송·반품 각각과 합계) | 건 |
| 취소 건수 | `DLV_DT = 오늘`, `CANCELED` | 건 |
| 수거 (대·중·소) | 상태가 `PICKED_UP` 또는 `DELIVERED`인 요청의 품목 수량 합계, 크기별 | 봉투 개수 (+ 건수) |
| 배송 완료 (대·중·소) | 상태가 `DELIVERED`인 요청의 품목 수량 합계, 크기별 | 봉투 개수 (+ 건수) |
| 미배차 | `REQUESTED`·`ACCEPTED` 건수 | 건 |
| 기사별 진행 | 기사별 배정·수거·완료 건수 | 건 |

```json
{
  "dlvDt": "2026-12-20",
  "requestCnt": { "total": 128, "delivery": 110, "return": 18, "canceled": 4 },
  "unassignedCnt": 12,
  "pickup":    { "reqCnt": 80, "bag": { "L": 40, "M": 55, "S": 31 } },
  "delivered": { "reqCnt": 61, "bag": { "L": 30, "M": 41, "S": 22 } },
  "byDriver": [ { "driverUserId": "U000000021", "driverNm": "김기사", "assigned": 22, "pickedUp": 18, "delivered": 15 } ],
  "refreshedDt": "2026-12-20 14:03:11"
}
```

**집계 방법**
- 상태 변경 Service가 커밋 후 업체·일자 단위로 집계 쿼리 1회를 실행합니다(`TB_DLV_REQ` ⨝ `TB_DLV_REQ_ITEM`, 인덱스 `IX_DLV_REQ_01`).
- 같은 업체에서 1초 안에 여러 변경이 생기면 마지막 1회만 집계·전송합니다(디바운스).
- 요청이 하루 수천 건을 넘으면 일자별 집계 테이블(확장, 신규 채번)로 바꿉니다.

**화면 표시 (`*_DLV_STS_DSH_050000`)**

```
┌ 오늘 요청 128건 (배송 110 · 반품 18) ─ 취소 4 ─ 미배차 12 ┐
│ 수거      대 40   중 55   소 31   (80건)                    │
│ 배송완료  대 30   중 41   소 22   (61건)                    │
│ 기사별 진행 막대 …                                           │
└──────────────────────────────────────────────────────────┘
```

## 4. 기사 수거·배송 확인 (요구사항 R-2.1)

| 항목 | 설계 |
|---|---|
| 화면 | `*_DLV_WRK_LST_060000` 배차 목록(묶음 → 거래처 → 요청) / `*_DLV_WRK_REG_060100` 확인 등록 |
| 단위 | 요청 1건 또는 같은 거래처 요청 여러 건 일괄 |
| 입력 | 확인 버튼(수거 / 배송 완료), 사진(선택, 최대 5장), 메모(선택), 위치(기기 허용 시 위경도) |
| 기록 | `TB_DLV_STATUS_LOG` 1건/요청 (`AFTER_STS_CD`, `LAT`, `LNG`, `MEMO`), 사진은 `TB_DLV_FILE` (`DLV_FILE_TYPE = PICKUP_PROOF / DELIVERY_PROOF`) |
| 되돌리기 | 확인 후 5분 이내에 기사 본인이 취소 가능(이력은 남김). 이후는 관리자 정정 |
| 오프라인 | 전파가 약하면 확인을 기기에 임시 저장 후 재전송 (확인 시각은 기기 시각을 함께 기록) |
