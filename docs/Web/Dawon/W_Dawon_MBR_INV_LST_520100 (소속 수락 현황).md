# W_Dawon_MBR_INV_LST_520100 (소속 수락 현황)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_MBR_INV_LST_020100` · 대응 APP `A_Dawon_MBR_INV_LST_020100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 초대(`INV`) > 목록(`LST`) |
| 일련번호 | `520100` (Root 52 / Child 01) |
| 대응 일반 사용자 | `W_Dawon_MBR_INV_LST_020100` 받은 초대·소속 수락 |
| 상위 화면 | `W_Dawon_MBR_INV_REG_520000` 초대 현황 |
| 진입 | 사이드바 "회원 관리 > 소속 수락" |
| 화면 경로 | `/web/admin/dawon/mbr/inv/lst/520100` |
| 접근 권한 | `requireAuth` + `requireAdmin` (`USER_ROLE_CD = 'ADMIN'`, 서비스 운영자) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §8, `11_FRIEND_CHAT.md` §4, `PROJECT_GUIDE.md` §8.1 |
| 목적 | 그룹·업체·거래처 소속 요청의 수락·거절 현황을 보고, 30일 넘게 대기 중인 요청을 사유와 함께 일괄 취소 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 유형(전체 / 그룹 / 업체 / 거래처), 경과일(7일 / 30일 이상), 기간 |
| KPI 카드 | 요청(`#3D2B1F`) · 수락(`#10B981`) · 대기(`#D99B52`) · 거절·취소(`#FF5A5F`) |
| 표 | 유형 · 대상(그룹·업체·거래처명) · 역할 · 대상 회원 이름 · 요청 일시 · 경과일 |
| 위험 영역 | "30일 넘은 대기 요청 일괄 취소" 위험 버튼 + 사유 모달 |

**동작 규칙**
- 관리자는 소속을 **대신 수락하거나 추가하지 않습니다**. 할 수 있는 변경은 장기 대기 요청 취소뿐입니다.
- 회원 이름만 표시하고 이메일·휴대전화는 조회하지 않습니다. 회원번호(`USER_ID`)는 화면에 표시하지 않습니다.
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID, 사유는 대상자 알림(`TB_NOTICE_MSG`)으로 기록합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_INV_LST_520100` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_INV_LST_520100.jsx` |
| BE | `W_Dawon_MBR_INV_LST_520100` | – |
| Route | `Route_W_Dawon_MBR_INV_LST_520100` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_INV_LST_520100.js` |
| Service | `Service_W_Dawon_MBR_INV_LST_520100` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_INV_LST_520100.js` |
| Query 파일 | `Query_W_Dawon_MBR_INV_LST_520100` | `backend/src/queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_INV_LST_520100.js` |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000001` | 상태별 가입 요청 건수 (처음 요청한 날 기준 기간, 그룹을 만든 사람 제외) |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000002` | 수락 대기 목록 (기다린 일수·그룹 이름, 오래된 순, 페이징, 이름만) |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000003` | 수락 대기 건수 |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000004` | 오래 기다린 가입 요청 취소 (CANCELED, 논리 삭제) |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000005` | (폐지 2027-01-01, D-53) 장기 대기 업체 구성원 요청 일괄 취소 (CANCELED) |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000006` | (폐지 2027-01-01, D-53) 장기 대기 거래처 소속 요청 일괄 취소 (CANCELED) |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000007` | 대상 회원·요청자 알림 등록 (사유) |
| Query | `Query_W_Dawon_MBR_INV_LST_520100_000008` | 취소할 가입 요청 잠금 조회 (오래된 순 500건, FOR UPDATE) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`

### 3.1 `GET /api/web/admin/dawon/mbr/inv/lst/520100/stats?fromDt=&toDt=` — 소속 요청 통계

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.stats[]` | `refTypeCd`, `joinStsCd`, `cnt` |  |  | `_000001` |

### 3.2 `GET /api/web/admin/dawon/mbr/inv/lst/520100?refTypeCd=&overDays=&fromDt=&toDt=&page=&size=` — 수락 대기 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `refTypeCd`, `refNm`, `roleCd`, `userNm`, `reqDt`, `waitDays` |  |  | `_000002` |
| `data` | `totalCnt` | number |  | `_000003` |

### 3.3 `PUT /api/web/admin/dawon/mbr/inv/lst/520100/cancel` — 장기 대기 일괄 취소

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `refTypeCd` | string | N | 없으면 세 유형 모두 |
|  | `overDays` | number | Y | 30 이상 |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | `canceledCnt` | number |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. 유형별 `_000004`·`_000005`·`_000006`으로 `REQUESTED`이고 `REG_DT`가 `overDays`일 지난 행을 `CANCELED` (`MOD_USER_ID` = 관리자)
2. `_000007` 대상 회원·요청자 알림(사유)
3. 커밋 후 `notice:new`

### 3.4 개발 반영 (D-68)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/11_FRIEND_CHAT.md` §12.

- **그룹 가입 요청만** 다룹니다. 업체·거래처(`refTypeCd`, Query `_000005`·`_000006`)는 만들지 않았습니다(D-53).
- 통계 기간은 **처음 요청한 날**(`REG_DT`) 기준이고 그룹을 만든 사람은 뺍니다. `kpi{ requestCnt, acceptCnt, waitCnt, rejectCnt, cancelCnt }`.
- 기다린 날은 **마지막으로 요청한 때**(`MOD_DT`)부터 셉니다. 다시 보낸 요청이 바로 취소되지 않게 하기 위해서입니다. 목록 조건은 기다린 기간(0·7·30·60·90일 이상)과 그룹 이름입니다.
- 일괄 취소는 30·60·90일 이상, 오래된 순으로 한 번에 500건(`moreYn`). 없으면 `MBR_E_0026`. 취소한 행은 `CANCELED` + `DEL_YN='Y'`(그룹장이 취소할 때와 같음).
- 요청받은 회원에게 그룹마다, 요청한 회원에게는 하나로 묶어 알립니다. 커밋 뒤 요청받은 회원에게 `group:changed`를 보내 "친구" 배지를 다시 셉니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_MEMBER_GROUP` | SELECT, UPDATE | 집계·취소 |
| `TB_DLV_COMPANY_MBR` | SELECT, UPDATE | 집계·취소 |
| `TB_DLV_PARTNER_MBR` | SELECT, UPDATE | 집계·취소 |
| `TB_USER` | SELECT | 이름만 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='SYSTEM'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 일괄 취소 커밋 후 |

- 관리자 화면은 소켓 채널에 입장하지 않습니다(60초 폴링).

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 (후속 수정 F-07·F-10 — 소속 수락 현황 신규 채번) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_INV_LST_520100` → `W_MeerKat_MBR_INV_LST_520100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_INV_LST_520100` → `W_Dawon_MBR_INV_LST_520100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | D-68: Frontend·Backend 개발 완료 (API 3개, Query `_000008` 신규, `_000005`·`_000006` 폐지). 기다린 기간은 마지막 요청부터 | Claude Code |
