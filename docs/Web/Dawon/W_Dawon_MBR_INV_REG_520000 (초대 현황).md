# W_Dawon_MBR_INV_REG_520000 (초대 현황)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_MBR_INV_REG_020000` · 대응 APP `A_Dawon_MBR_INV_REG_020000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 초대(`INV`) > 등록(`REG`) |
| 일련번호 | `520000` (Root 52 — 대분류 `MBR` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_MBR_INV_REG_020000` 회원 초대 |
| 상위 화면 | – |
| 진입 | 사이드바 "회원 관리 > 초대" |
| 화면 경로 | `/web/admin/dawon/mbr/inv/reg/520000` |
| 접근 권한 | `requireAuth` + `requireAdmin` (`USER_ROLE_CD = 'ADMIN'`, 서비스 운영자) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §8, `PROJECT_GUIDE.md` §8.1·§8.3 |
| 목적 | 초대 발급·가입 전환 현황과 초대자별 발급량을 조회하고, 남용이 의심되는 회원의 유효 초대를 사유와 함께 일괄 취소 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 유형, 상태, 기간 |
| KPI 카드 | 발급(`#3D2B1F`) · 가입 전환(`#10B981`) · 전환율(`#D99B52`) · 취소·만료(`#FF5A5F`) |
| 표 1 | 초대자 상위 20 (이름, 발급 수, 가입 수) |
| 표 2 | 초대 목록 (코드, 유형, 상태, 초대자, 가입자, 만료일) |
| 위험 영역 | "이 회원의 유효 초대 모두 취소" 위험 버튼 + 사유 모달 |

**동작 규칙**
- 받는 사람 번호는 저장하지 않으므로 조회할 수 없습니다
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남기고 사유는 대상자 알림(`TB_NOTICE_MSG`)으로 기록합니다.
- 사이드바 "회원 관리" 하위 메뉴(가입·인증 / 로그인 / 비밀번호 이력 / 로그인 기기 / 초대 / 친구·신고)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_INV_REG_520000` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_INV_REG_520000.jsx` |
| BE | `W_Dawon_MBR_INV_REG_520000` | – |
| Route | `Route_W_Dawon_MBR_INV_REG_520000` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_INV_REG_520000.js` |
| Service | `Service_W_Dawon_MBR_INV_REG_520000` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_INV_REG_520000.js` |
| Query 파일 | `Query_W_Dawon_MBR_INV_REG_520000` | `backend/src/queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_INV_REG_520000.js` |
| Query | `Query_W_Dawon_MBR_INV_REG_520000_000001` | 일자·유형별 발급·가입 전환 (기간) |
| Query | `Query_W_Dawon_MBR_INV_REG_520000_000002` | 초대자 상위 20 (발급 수·가입 수·지금 유효한 초대 수) |
| Query | `Query_W_Dawon_MBR_INV_REG_520000_000003` | 초대 목록 (유형·상태·기간·초대한 회원 이름, 페이징) |
| Query | `Query_W_Dawon_MBR_INV_REG_520000_000004` | 초대 건수 |
| Query | `Query_W_Dawon_MBR_INV_REG_520000_000005` | 초대자 유효 초대 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_INV_REG_520000_000006` | 초대 일괄 취소 (CANCELED) |
| Query | `Query_W_Dawon_MBR_INV_REG_520000_000007` | 초대자 알림 등록 (사유) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/mbr/inv/reg/520000/stats?fromDt=&toDt=` — 초대 통계

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `daily[]{ dt, inviteTypeCd, issueCnt, joinCnt }`, `topInviters[]{ inviterUserId, inviterNm, issueCnt, joinCnt }` |  |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`

### 3.2 `GET /api/web/admin/dawon/mbr/inv/reg/520000?inviteTypeCd=&inviteStsCd=&fromDt=&toDt=&page=&size=` — 초대 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `inviteId`, `inviteCd`, `inviteTypeCd`, `inviteStsCd`, `inviterNm`, `joinUserNm`, `expireDt`, `regDt` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000003`·`_000004`

### 3.3 `PUT /api/web/admin/dawon/mbr/inv/reg/520000/cancel` — 초대 일괄 취소

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `inviterUserId` | string | Y |  |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | `canceledCnt` |  |  |  |

**처리 순서 (Service)**
1. `_000005` 유효(`ISSUED`) 초대 잠금 조회 → 없으면 `4040`
2. `_000006` `CANCELED` → `_000007` 초대자 알림
3. 커밋 후 `notice:new`

### 3.4 개발 반영 (D-68)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/11_FRIEND_CHAT.md` §12.

- **초대 코드(`inviteCd`)는 조회하지도 내려 주지도 않습니다.** 유효한 코드는 누구나 가입에 쓸 수 있기 때문입니다.
- 친구·그룹 초대만 다룹니다(D-53). 기한이 지난 초대는 DB에 `ISSUED`로 남아 있어도 만료로 계산합니다.
- 통계: `kpi{ issueCnt, joinCnt, cancelCnt, expireCnt }`, `days[]{ dt, friendCnt, groupCnt, joinCnt }`(만든 날 기준), `topInviters[]{ …, validCnt }`. 기간 90일까지.
- 목록에 `keyword`(초대한 회원 이름) 조건과 `grpNm`, `types[]`·`statuses[]`(공통 코드)를 더했습니다.
- 취소할 유효한 초대가 없으면 `4090` `MBR_E_0025`. 취소해도 그 회원은 새 초대를 만들 수 있습니다(하루 30건).

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER_INVITE` | SELECT, UPDATE |  |
| `TB_USER` | SELECT | 이름만 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='SYSTEM'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 초대자 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 취소 커밋 후 |

- 관리자 화면 자신은 소켓 채널에 입장하지 않습니다. 위 이벤트는 BE가 대상 회원에게 보냅니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_MBR_INV_REG_020000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_INV_REG_520000` → `W_MeerKat_MBR_INV_REG_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_INV_REG_520000` → `W_Dawon_MBR_INV_REG_520000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-68: Frontend·Backend 개발 완료 (API 3개, Query `_000001`~`_000007`). 초대 코드 비노출, 초대한 회원 이름 조건 추가 | Claude Code |
