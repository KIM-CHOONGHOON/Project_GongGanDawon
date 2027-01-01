# W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_MBR_FRD_LST_030000` · 대응 APP `A_Dawon_MBR_FRD_LST_030000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 친구(`FRD`) > 목록(`LST`) |
| 일련번호 | `530000` (Root 53 — 대분류 `MBR` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_MBR_FRD_LST_030000` 친구 목록 |
| 상위 화면 | – |
| 진입 | 사이드바 "회원 관리 > 친구·신고" |
| 화면 경로 | `/web/admin/dawon/mbr/frd/lst/530000` |
| 접근 권한 | `requireAuth` + `requireAdmin` (`USER_ROLE_CD = 'ADMIN'`, 서비스 운영자) |
| 근거 설계서 | `docs/Design/` `11_FRIEND_CHAT.md` §5, `PROJECT_GUIDE.md` §8.1·§8.3 |
| 목적 | 친구 요청·수락·거절·차단 건수 통계와 요청 과다 회원을 보고, 회원 신고를 접수·처리(친구 목록은 조회하지 않음) |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 기간, 신고 상태, 신고 사유 |
| KPI 카드 | 요청(`#3D2B1F`) · 수락(`#10B981`) · 거절(`#D99B52`) · 차단(`#FF5A5F`) |
| 표 1 | 요청 과다 회원 상위 20 (이름, 7일 요청 수, 거절 비율) → `W_Dawon_MBR_FRD_REG_530100` 제한 |
| 표 2 | 신고 목록 (신고일, 신고자, 대상, 사유, 내용, 상태) |
| 처리 모달 | 처리 완료 / 기각 + 사유 |

**동작 규칙**
- **누가 누구와 친구인지 목록은 조회하지 않습니다**(건수·통계만)
- 신고 내용(`REPORT_CN`)은 신고자가 쓴 글이므로 조회합니다. 대화 메시지 본문은 조회하지 않습니다
- 신고 처리 결과는 신고자에게만 알립니다(대상에게 신고자를 알리지 않음)
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남기고 사유는 대상자 알림(`TB_NOTICE_MSG`)으로 기록합니다.
- 사이드바 "회원 관리" 하위 메뉴(가입·인증 / 로그인 / 비밀번호 이력 / 로그인 기기 / 초대 / 친구·신고)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_FRD_LST_530000` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_FRD_LST_530000.jsx` |
| BE | `W_Dawon_MBR_FRD_LST_530000` | – |
| Route | `Route_W_Dawon_MBR_FRD_LST_530000` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_FRD_LST_530000.js` |
| Service | `Service_W_Dawon_MBR_FRD_LST_530000` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_FRD_LST_530000.js` |
| Query 파일 | `Query_W_Dawon_MBR_FRD_LST_530000` | `backend/src/queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_FRD_LST_530000.js` |
| Query | `Query_W_Dawon_MBR_FRD_LST_530000_000001` | 일자별 요청·수락·거절·차단 건수 (기간, 집계만) |
| Query | `Query_W_Dawon_MBR_FRD_LST_530000_000002` | 요청이 많은 회원 상위 20 (최근 7일에 보낸 요청, 거절·차단당한 수, 제한 여부) |
| Query | `Query_W_Dawon_MBR_FRD_LST_530000_000003` | 신고 목록 (상태·사유, 접수한 것 먼저, 대상이 받은 신고 수, 페이징) |
| Query | `Query_W_Dawon_MBR_FRD_LST_530000_000004` | 신고 건수와 접수 상태 건수 |
| Query | `Query_W_Dawon_MBR_FRD_LST_530000_000005` | 신고 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_FRD_LST_530000_000006` | 신고 처리 (상태·처리일시·처리 사유) |
| Query | `Query_W_Dawon_MBR_FRD_LST_530000_000007` | 신고자 알림 등록 (처리 결과) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/mbr/frd/lst/530000/stats?fromDt=&toDt=` — 친구 요청 통계

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `daily[]{ dt, requestCnt, acceptCnt, rejectCnt, blockCnt }`, `topRequesters[]{ userId, userNm, reqCnt7d, rejectRate }` |  |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002` (행 단위가 아닌 집계)

### 3.2 `GET /api/web/admin/dawon/mbr/frd/lst/530000/reports?reportStsCd=&reportReasonCd=&fromDt=&toDt=&page=&size=` — 신고 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `reportId`, `regDt`, `reporterNm`, `targetUserId`, `targetNm`, `reportReasonCd`, `reportCn`, `reportStsCd`, `procDt` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000003`·`_000004`

### 3.3 `PUT /api/web/admin/dawon/mbr/frd/lst/530000/report` — 신고 처리

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `reportId` | string | Y |  |
|  | `reportStsCd` | string | Y | `REVIEWED` / `DISMISSED` |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | – |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000005` 신고 잠금 조회 → 이미 처리 `4090`
2. `_000006` 상태·처리일시 갱신
3. `_000007` 신고자 알림(처리 결과)
4. 커밋 후 `notice:new`

### 3.4 개발 반영 (D-68)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/11_FRIEND_CHAT.md` §12.

- 관계는 마지막 상태만 저장되므로 통계는 근삿값입니다. 취소하고 다시 보낸 요청은 한 번으로 셉니다. 초대로 자동 연결된 친구(`INVITE`)는 뺍니다.
- `topRequesters[]{ reqCnt7d, rejectCnt, blockCnt, friendReqLimitDt }`: 최근 7일에 보낸 요청과 거절·차단당한 수.
- 신고 목록은 기간 조건 없이 상태·사유로 찾고, 처음에는 접수된 것만 보입니다. `waitCnt`(처리할 신고), `targetReportCnt`(기각 제외), `targetLimitDt`, `procCn`·`procUserNm`, `procAbleYn`.
- **처리 사유는 `TB_USER_REPORT.PROC_CN`에 남기고 관리자만 봅니다.** 신고한 회원에게는 결과만(`MBR_I_0019`·`0020`) 알리고, 신고당한 회원에게는 알리지 않습니다.
- **본인이 신고했거나 신고당한 건은 처리할 수 없습니다**(`MBR_E_0028`). 이미 처리한 신고는 `MBR_E_0027`이고 되돌릴 수 없습니다.
- 처리 완료로 바꿔도 회원에게 자동으로 적용되는 조치는 없습니다. 친구 요청 제한은 `W_Dawon_MBR_FRD_REG_530100`에서 따로 합니다(회원번호는 주소가 아니라 화면 내부 상태로 넘김).

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER_FRIEND` | SELECT | 집계만 |
| `TB_USER` | SELECT | 이름만 |
| `TB_USER_REPORT` | SELECT, UPDATE |  |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='FRIEND'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 신고자 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 처리 커밋 후 |

- 관리자 화면 자신은 소켓 채널에 입장하지 않습니다. 위 이벤트는 BE가 대상 회원에게 보냅니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_MBR_FRD_LST_030000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_FRD_LST_530000` → `W_MeerKat_MBR_FRD_LST_530000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_FRD_LST_530000` → `W_Dawon_MBR_FRD_LST_530000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-68: Frontend·Backend 개발 완료 (API 3개, Query `_000001`~`_000007`). 처리 사유 `PROC_CN`, 본인 관련 신고 처리 불가 | Claude Code |
