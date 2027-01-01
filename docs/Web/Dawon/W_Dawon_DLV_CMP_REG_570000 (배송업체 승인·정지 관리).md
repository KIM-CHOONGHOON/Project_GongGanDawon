# W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_DLV_CMP_REG_070000` · 대응 APP `A_Dawon_DLV_CMP_REG_070000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 배송(`DLV`) > 업체(`CMP`) > 등록(`REG`) |
| 일련번호 | `570000` (Root 57 — 대분류 `DLV` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_DLV_CMP_REG_070000` 배송업체 개설·설정 |
| 상위 화면 | – |
| 진입 | 사이드바 "배송 관리 > 배송업체" |
| 화면 경로 | `/web/admin/dawon/dlv/cmp/reg/570000` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` (서비스 운영자) |
| 근거 설계서 | `docs/Design/` `02_DOMAIN_ROLE.md` §3~§5, `04_DLV_GROUP_DISPATCH.md` §1, `02_DOMAIN_ROLE.md` §6 |
| 목적 | 개설 신청한 배송업체를 승인하고, 운영 중 문제가 있는 업체를 사유와 함께 정지·재개 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 상태(승인 대기/운영/정지), 키워드(업체명·사업자번호) |
| 표 | 열: 업체ID · 업체명 · 사업자번호 · 상태 · 사장 · 구성원 수 · 거래처 수 · 이번 달 요청 수 · 개설일 |
| 상세 패널 | 기본 정보, 설정값(읽기), 구성원 목록(마스킹) |
| 상태 변경 | "승인"(기본) / "정지"(위험) / "재개"(보조) + 사유 모달 |

**동작 규칙**
- `PENDING`→`ACTIVE`(승인), `ACTIVE`→`SUSPENDED`(정지), `SUSPENDED`→`ACTIVE`(재개)만 허용
- 정지된 업체는 `requireCompanyRole`에서 `4030`(업무 API 차단), 조회는 가능
- 업체 사장에게 사유 알림
- 업체 채널(`company:*`)·대화방 채널에 입장하지 않고 60초 폴링으로 갱신합니다(화면이 보일 때만).
- 휴대전화·이메일은 마스킹(`#3D2B1F` 60%)하고, 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)과 `TB_DLV_PARSE_LOG.RAW_TEXT`(분석 원문)를 조회하지 않습니다.
- **업체 조건**: 운영자 조회 Query는 업체 검색 조건이 선택입니다(`COMPANY_ID = ?` 또는 전체). 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 반드시 조건에 포함합니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남기고 사유는 대상자 알림(`TB_NOTICE_MSG`, `NOTICE_TYPE_CD='DLV'` 또는 `TASK`)으로 기록합니다.
- 사이드바 "배송 관리" 메뉴 그룹은 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다(`DESIGN_SYSTEM.md` §7.2 메뉴 목록 확장).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_CMP_REG_570000` | `Web/Dawon/src/pages/admin/dlv/W_Dawon_DLV_CMP_REG_570000.jsx` |
| BE | `W_Dawon_DLV_CMP_REG_570000` | – |
| Route | `Route_W_Dawon_DLV_CMP_REG_570000` | `backend/src/routes/web/admin/dawon/dlv/Route_W_Dawon_DLV_CMP_REG_570000.js` |
| Service | `Service_W_Dawon_DLV_CMP_REG_570000` | `backend/src/services/web/admin/dawon/dlv/Service_W_Dawon_DLV_CMP_REG_570000.js` |
| Query 파일 | `Query_W_Dawon_DLV_CMP_REG_570000` | `backend/src/queries/web/admin/dawon/dlv/Query_W_Dawon_DLV_CMP_REG_570000.js` |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000001` | 업체 목록 (상태·키워드, 구성원·거래처·이번 달 요청 수, 페이징) |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000002` | 업체 건수 |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000003` | 업체 상세·구성원 (소속 수락 상태, MOBILE_ENC) |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000004` | 업체 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000005` | 업체 상태 변경 |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000006` | 업체 사장 목록 (활동·수락 구성원만) |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000007` | 사장 알림 등록 (사유) |
| Query | `Query_W_Dawon_DLV_CMP_REG_570000_000008` | 진행 중 배송 건수·내 소속 여부 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태·버전 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/dlv/cmp/reg/570000?companyStsCd=&keyword=&page=&size=` — 업체 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `companyId`, `companyNm`, `bizRegNo`, `companyStsCd`, `ownerNm`, `mbrCnt`, `partnerCnt`, `monthReqCnt`, `regDt` |  |  |  |
| `data` | `totalCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` + `_000002`

### 3.2 `GET /api/web/admin/dawon/dlv/cmp/reg/570000/detail?companyId=` — 업체 상세

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.company`, `data.members[]` | (마스킹) |  |  |  |

**처리 순서 (Service)**
1. `_000003`

### 3.3 `PUT /api/web/admin/dawon/dlv/cmp/reg/570000/status` — 업체 상태 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `companyId` | string | Y |  |
|  | `companyStsCd` | string | Y | `ACTIVE` / `SUSPENDED` |
|  | `reasonCn` | string(10~500) | Y | 변경 사유 (대상자 알림에 기록) |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000004` 잠금 → 허용 전이 확인 → `_000005` 변경 → `_000006` 사장 → `_000007` 알림 → 커밋 후 `notice:new`

### 3.4 후속 수정 반영 (F-09·F-10, 2026-12-20)

- 구성원 표에 `joinStsCd`(수락 / 수락 대기) 열을 추가합니다. 휴대전화는 Service에서 복호화 → 마스킹합니다(F-09).
- 업체 공지방(`TB_DLV_COMPANY.ROOM_ID`) 유무를 상세에 표시합니다. 관리자는 공지방에 입장하지 않습니다.

### 3.5 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- 상태 변경 알림 대상 사장(`_000006`)은 활동·수락 구성원만입니다. 승인 대기 업체에 수락한 사장이 없으면 개설자(최초 `OWNER` 행)에게 보냅니다.

### 3.6 개발 확정 사항 (D-36, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 확정 내용 |
|---|---|
| `GET /` | 승인 대기 → 정지 → 운영 순, 개설일 최신순. `supplementYn`(보완 요청한 대기 업체), `pendingCnt`(검색과 관계없는 전체 대기 수). 키워드는 업체명 부분 일치 또는 사업자등록번호 앞자리 일치. 이번 달 요청 수는 배송일자 기준. 화면에 업체ID는 표시하지 않음 |
| `GET /detail` | `company`에 `stsReasonCn`·`stsChgDt`·`stsChgUserNm`·`roomYn`·`openReqCnt`(요청~수거 건수)·`selfYn`(내가 소속된 업체)·`ownerBizOkYn`. `members[]`는 마스킹한 휴대전화와 `bizOkYn`만, 회원번호는 내려 주지 않음 |
| `PUT /status` | 요청은 `companyStsCd` 대신 **`actionCd`**: `APPROVE` 승인(대기→운영) / `SUPPLEMENT` **보완 요청**(대기 유지, 사유만 전달) / `SUSPEND` 정지(운영→정지) / `RESUME` 재개(정지→운영). 상태가 다르면 `4090` `BAD_STATUS` |

- 승인·재개 조건: 활동 중인 사장 가운데 업체와 **같은 사업자등록번호로 확인 완료(`VERIFIED`)된 배송사 회원**이 있어야 함(`4090` `OWNER_BIZ_NOT_VERIFIED`)
- 본인이 소속된 업체는 처리 불가(`4030` `SELF`) — 다른 직원 관리자가 처리
- 사유·일시·처리자는 `TB_DLV_COMPANY.STS_REASON_CN`·`STS_CHG_DT`·`STS_CHG_USER_ID`에 저장(최근 1건)하고, 보완 요청·정지 사유는 사장 화면 `W_Dawon_DLV_CMP_REG_070000`에 표시. 지난 사유는 알림(`TB_NOTICE_MSG`)에 남음
- 진행 중인 배송이 있으면 정지 전에 건수를 경고하고 막지는 않음

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_COMPANY` | SELECT, UPDATE |  |
| `TB_DLV_COMPANY_MBR` | SELECT |  |
| `TB_DLV_PARTNER` | SELECT | 건수 |
| `TB_DLV_REQ` | SELECT | 건수 |
| `TB_USER` | SELECT | 마스킹 |
| `TB_NOTICE_MSG` | INSERT |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 사장 `user:{USER_ID}` |  | 커밋 후 |
| – | (소켓 미사용) | – | – | 관리자 화면은 업체·대화방 채널에 입장하지 않고 60초 폴링 |

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_DLV_CMP_REG_070000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-09·F-10 반영: 구성원 수락 상태, 연락처 마스킹, 공지방 유무 | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 알림 대상에 소속 수락 조건 명시 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_CMP_REG_570000` → `W_MeerKat_DLV_CMP_REG_570000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_CMP_REG_570000` → `W_Dawon_DLV_CMP_REG_570000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-36 확정·FE·BE 개발 완료: 보완 요청 추가(`actionCd`), 사유·일시·처리자 저장, 승인·재개 시 사장 사업자 확인, 본인 소속 업체 처리 차단, 진행 중 배송 경고. Query `_000001`~`_000007` 구현·`_000008` 신규 | Claude Code |
| 2026-12-27 | 수정 | D-45: 진행 중 배송 건수에 판매점 확인 대기 포함 (Query `_000008` 조건) | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
