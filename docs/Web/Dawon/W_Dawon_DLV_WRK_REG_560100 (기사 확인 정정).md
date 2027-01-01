# W_Dawon_DLV_WRK_REG_560100 (기사 확인 정정)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_DLV_WRK_REG_060100` · 대응 APP `A_Dawon_DLV_WRK_REG_060100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 배송(`DLV`) > 기사 업무(`WRK`) > 등록(`REG`) |
| 일련번호 | `560100` (Root 56 / Child 01 — 대분류 `DLV` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_DLV_WRK_REG_060100` 수거·배송 확인 등록 |
| 상위 화면 | `W_Dawon_DLV_WRK_LST_560000` 기사 처리 이력 조회 |
| 진입 | 사이드바 "배송 관리 > 기사 처리 이력" |
| 화면 경로 | `/web/admin/dawon/dlv/wrk/reg/560100` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` (서비스 운영자) |
| 근거 설계서 | `docs/Design/` `03_DLV_FLOW.md` §3, `06_REALTIME_DASHBOARD.md` §4, `07_FILE_RETENTION.md`, `02_DOMAIN_ROLE.md` §6 |
| 목적 | 기사의 잘못된 확인(오확인)을 업체 요청에 따라 이전 상태로 정정 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 정정 패널 | 요청 요약, 최근 이력 3건, 정정 후 상태 선택(직전 상태만) |
| 하단 | 사유 모달 → "정정" |

**동작 규칙**
- 정정은 직전 상태로만 되돌림(`DELIVERED`→`PICKED_UP`, `PICKED_UP`→`ASSIGNED`)
- 기사·업체 사장에게 사유 알림
- 업체 채널(`company:*`)·대화방 채널에 입장하지 않고 60초 폴링으로 갱신합니다(화면이 보일 때만).
- 휴대전화·이메일은 마스킹(`#3D2B1F` 60%)하고, 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)과 `TB_DLV_PARSE_LOG.RAW_TEXT`(분석 원문)를 조회하지 않습니다.
- **업체 조건**: 운영자 조회 Query는 업체 검색 조건이 선택입니다(`COMPANY_ID = ?` 또는 전체). 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 반드시 조건에 포함합니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남기고 사유는 대상자 알림(`TB_NOTICE_MSG`, `NOTICE_TYPE_CD='DLV'` 또는 `TASK`)으로 기록합니다.
- 사이드바 "배송 관리" 메뉴 그룹은 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다(`DESIGN_SYSTEM.md` §7.2 메뉴 목록 확장).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_WRK_REG_560100` | `Web/Dawon/src/pages/admin/dlv/W_Dawon_DLV_WRK_REG_560100.jsx` |
| BE | `W_Dawon_DLV_WRK_REG_560100` | – |
| Route | `Route_W_Dawon_DLV_WRK_REG_560100` | `backend/src/routes/web/admin/dawon/dlv/Route_W_Dawon_DLV_WRK_REG_560100.js` |
| Service | `Service_W_Dawon_DLV_WRK_REG_560100` | `backend/src/services/web/admin/dawon/dlv/Service_W_Dawon_DLV_WRK_REG_560100.js` |
| Query 파일 | `Query_W_Dawon_DLV_WRK_REG_560100` | `backend/src/queries/web/admin/dawon/dlv/Query_W_Dawon_DLV_WRK_REG_560100.js` |
| Query | `Query_W_Dawon_DLV_WRK_REG_560100_000001` | 요청 잠금 조회 (전표번호, FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_WRK_REG_560100_000002` | 최근 상태 이력 조회 |
| Query | `Query_W_Dawon_DLV_WRK_REG_560100_000003` | 요청 상태 정정 (버전 증가) |
| Query | `Query_W_Dawon_DLV_WRK_REG_560100_000004` | 정정 이력 등록 |
| Query | `Query_W_Dawon_DLV_WRK_REG_560100_000005` | 업체 사장 목록 (활동·수락 구성원만) |
| Query | `Query_W_Dawon_DLV_WRK_REG_560100_000006` | 기사·사장 알림 등록 (사유) |
| Query | `Query_W_Dawon_DLV_WRK_REG_560100_000007` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태·버전 충돌 `4090`

### 3.1 `PUT /api/web/admin/dawon/dlv/wrk/reg/560100` — 확인 정정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `dlvReqId` | string | Y |  |
|  | `versionNo` | number | Y |  |
|  | `afterStsCd` | string | Y | 직전 상태 |
|  | `reasonCn` | string(10~500) | Y | 변경 사유 (대상자 알림에 기록) |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000001` 잠금 → `_000002` 최근 이력으로 직전 상태 검증 → `_000003` 정정 → `_000004` 이력(메모 = 사유)
2. `_000005` 사장 → `_000006` 기사·사장 알림 → 커밋 후 `dlv:status`, `_000007` → `dlv:stats`

### 3.2 후속 수정 반영 (F-13, 2026-12-20)

- 정정 대상 표시와 기사·사장 알림 문구에 전표번호를 넣습니다.

### 3.3 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- 정정 알림 대상 사장(`_000005`)은 활동·수락 구성원만입니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_REQ` | SELECT, UPDATE |  |
| `TB_DLV_STATUS_LOG` | SELECT, INSERT |  |
| `TB_DLV_COMPANY_MBR` | SELECT |  |
| `TB_NOTICE_MSG` | INSERT |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `dlv:status` | `company:{COMPANY_ID}`, 기사 `user:{USER_ID}` |  | 커밋 후 |
| 발신(BE) | `dlv:stats` | `company:{COMPANY_ID}` |  | 커밋 후 |
| – | (소켓 미사용) | – | – | 관리자 화면은 업체·대화방 채널에 입장하지 않고 60초 폴링 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_DLV_WRK_REG_060100` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-13 반영: 전표번호 표시 | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 알림 대상에 소속 수락 조건 명시 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_WRK_REG_560100` → `W_MeerKat_DLV_WRK_REG_560100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_WRK_REG_560100` → `W_Dawon_DLV_WRK_REG_560100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): 개발하지 않고 삭제 상태로 둠(코드 없음). ID는 다시 쓰지 않음 | Claude Code |
