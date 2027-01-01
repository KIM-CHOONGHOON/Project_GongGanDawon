# W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리)

> WEB 관리자 전용 화면 · APP·WEB 일반 사용자 대응 화면 없음(관리자 전용 운영 화면, `SYS` 대분류) · 설계서 `docs/Design/13_SYS_AUTH_SITE.md`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 시스템(`SYS`) > 프로그램 권한(`PGM`) > 관리(`MNG`) |
| 일련번호 | `510000` (Root 51 / Child 00 — 대분류 `SYS` 단위 채번, 관리자 전용이라 Root 51부터) |
| 상위 화면 | – |
| 진입 | 사이드바 "시스템 관리 > 화면 권한" |
| 화면 경로 | `/web/admin/dawon/sys/pgm/mng/510000` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (`USER_ROLE_CD = 'ADMIN'` 그리고 `USER_TYPE_CD = 'STAFF'`, 공간다원 직원 관리자) |
| 근거 설계서 | `docs/Design/13_SYS_AUTH_SITE.md`, `PROJECT_GUIDE.md` §8.1·§8.4 |
| 목적 | 회원 구분(일반 회원 / 공간다원 직원 / 플랫폼 거래처)마다 사용할 수 있는 거래 화면(FE ID)을 허용·차단으로 지정 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 채널(APP/WEB), 영역(일반 사용자/관리자), 대분류, 화면 ID·이름 키워드, "권한 미지정만" |
| 표 | 화면 ID · 화면명 · 채널 · 영역 · 상태(ACTIVE/PLANNED) · 일반 회원 · 공간다원 직원 · 플랫폼 거래처 (각 칸: 허용 / 차단 / 미지정 칩) |
| 일괄 변경 바 | 선택한 화면 × 구분 → "허용"(기본 버튼) / "차단"(위험 버튼 `#FF5A5F`) + 사유 모달 |
| 안내 카드 | 판정 규칙: 회원별 예외 → 구분 권한 순, 차단 우선, 행이 없으면 차단 |

**동작 규칙**
- 권한 판정(공통 인프라 `common/auth.js` `requirePgmAuth`): ① 회원별 예외(`TB_USER_PGM_AUTH`, 유효기간 안)와 구분 권한(`TB_PGM_AUTH`, `USE_YN='Y'`) 중 **DENY가 하나라도 있으면 차단** ② 아니면 ALLOW가 있으면 허용 ③ 아무 행도 없으면 차단
- 공간다원 직원(`STAFF`)의 시스템 관리 화면(`W_Dawon_SYS_*`) 권한은 차단할 수 없습니다(자기 잠금 방지, `4090`).
- 변경이 커밋되면 공통 인프라가 권한 캐시 버전을 올리고(`bumpPgmAuthVersion`) `auth:pgm-changed`를 보냅니다. 클라이언트는 토큰 갱신 API로 허용 화면 목록을 다시 받습니다.
- 변경 사유는 다른 직원 관리자에게 알림(`TB_NOTICE_MSG`, `NOTICE_TYPE_CD='SYSTEM'`)으로 남깁니다(전용 감사 테이블 미정 — `PROJECT_GUIDE.md` §10).
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다(사이트·키 관리의 본인 비밀번호 재확인만 예외).
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남깁니다.
- 사이드바 "시스템 관리" 메뉴(화면 권한 / 회원별 권한 / 사이트·키)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_SYS_PGM_MNG_510000` | `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_PGM_MNG_510000.jsx` |
| BE | `W_Dawon_SYS_PGM_MNG_510000` | – |
| Route | `Route_W_Dawon_SYS_PGM_MNG_510000` | `backend/src/routes/web/admin/dawon/sys/Route_W_Dawon_SYS_PGM_MNG_510000.js` |
| Service | `Service_W_Dawon_SYS_PGM_MNG_510000` | `backend/src/services/web/admin/dawon/sys/Service_W_Dawon_SYS_PGM_MNG_510000.js` |
| Query 파일 | `Query_W_Dawon_SYS_PGM_MNG_510000` | `backend/src/queries/web/admin/dawon/sys/Query_W_Dawon_SYS_PGM_MNG_510000.js` |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510000_000001` | 화면 목록과 구분별 권한 (채널·영역·대분류·키워드·미지정, 페이징) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510000_000002` | 화면 건수 |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510000_000003` | 구분별 권한 잠금 조회 (대상 화면 목록, FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510000_000004` | 구분별 권한 등록·변경 (허용·차단·사용 여부, 없으면 등록) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510000_000005` | 권한 미지정 화면 건수 (FE인데 구분 권한 행이 없는 화면) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510000_000006` | 직원 관리자 목록 (ADMIN·STAFF·ACTIVE, 변경 알림 대상) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510000_000007` | 직원 관리자 알림 등록 (변경 내용·사유) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin` + `requirePgmAuth`, Service에서 `USER_TYPE_CD = 'STAFF'` 재확인(아니면 `4030`). 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/sys/pgm/mng/510000?channelCd=&areaCd=&lrgCd=&keyword=&unassignedYn=&page=&size=` — 화면 권한 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `channelCd`·`areaCd`·`lrgCd`·`keyword` | string | N | 필터 |
|  | `unassignedYn` | string | N | `Y`면 권한 미지정 화면만 |
| Response `data.list[]` | `pgmId`, `pgmNm`, `channelCd`, `pgmAreaCd`, `pgmStsCd`, `auth{ GENERAL, STAFF, PLATFORM_PARTNER }` |  |  | 각 값 `ALLOW` / `DENY` / `NONE` |
| `data` | `totalCnt`, `unassignedCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`·`_000005`

### 3.2 `PUT /api/web/admin/dawon/sys/pgm/mng/510000` — 구분별 권한 일괄 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userTypeCd` | string | Y | `USER_TYPE` |
|  | `items[]` | array | Y | `{ pgmId, authEffectCd: ALLOW / DENY, useYn }`, 최대 500건 |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | `changedCnt` | number |  |  |

**처리 순서 (Service)**
1. 입력 검증: `pgmId`는 `TB_PGM_MGMT`의 FE여야 함(`4000`), `STAFF` × `W_Dawon_SYS_*` 차단 요청이면 `4090`
2. `_000003` 대상 권한 잠금
3. `_000004` 화면마다 등록·변경(`ON DUPLICATE KEY UPDATE`)
4. `_000006` → `_000007` 다른 직원 관리자 알림(변경 건수·구분·사유)
5. 커밋 후 권한 캐시 버전 증가, `auth:pgm-changed` 발신

### 3.3 개발 반영 (2026-12-25)

| 항목 | 내용 |
|---|---|
| 접근 | `requireAuth` + `requireAdmin`(ADMIN·STAFF, 아니면 `4030 ADMIN_ONLY`) + `requirePgmAuth` + Service 직원 재확인 |
| 목록 | 검색 바(채널·영역·대분류·화면 ID·이름·권한 미지정만) + 표(체크 선택, 구분 3개 칸 권한 칩) + 페이지네이션(20/50/100). `DELETED` 화면은 제외 |
| 일괄 변경 | 선택한 화면 × 대상 구분 → "허용"/"차단" + 사유 모달. 값이 같은 행은 건너뛰고 실제로 바뀐 건수(`changedCnt`)를 돌려줌. 직원 × `W_Dawon_SYS_*` 차단·사용 중지는 `4090 SYS_SELF_LOCK`(화면에서도 버튼 비활성), 등록되지 않은 화면은 `4000 PGM_NOT_FOUND` |
| 알림 | 실제 변경이 있을 때 요청자를 뺀 직원 관리자에게 `_000007`(`LINK_PGM_ID` = 이 화면) |
| 반영 시점 | `requirePgmAuth`가 요청마다 DB를 읽으므로 다음 API 요청부터 즉시. 메뉴는 `auth:pgm-changed`를 받은 화면이 2초 안에 토큰을 갱신해 바로 바뀜(D-60). 권한 캐시는 두지 않음 |
| 갱신 | 화면이 보일 때 60초 폴링 |
| 파일 | FE `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_PGM_MNG_510000.jsx`(+ `.module.css`), API `Web/Dawon/src/api/W_Dawon_SYS_PGM_MNG_510000.api.js`, BE `backend/src/{routes,services,queries}/web/admin/dawon/sys/*_W_Dawon_SYS_PGM_MNG_510000.js` |

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_PGM_MGMT` | SELECT | FE 화면 목록 |
| `TB_PGM_AUTH` | SELECT, INSERT | 구분별 권한 (`ON DUPLICATE KEY UPDATE`) |
| `TB_USER` | SELECT | 직원 관리자 목록 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='SYSTEM'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `auth:pgm-changed` | `usertype:{USER_TYPE_CD}` | `{ scope: 'TYPE', userTypeCd, pgmAuthVer }` | 변경 커밋 후 |
| 발신(BE) | `notice:new` | 직원 관리자 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 변경 커밋 후 |

- 관리자 화면 자신은 소켓 채널에 입장하지 않습니다. 위 이벤트는 BE가 대상에게 보냅니다.
- `auth:pgm-changed`를 받는 쪽은 공통 레이아웃(`AppLayout`·`WebUserLayout`·`WebAdminLayout`)이며, 토큰 갱신 API(`*_AUT_LGN_DTL_020000` `/refresh`)로 허용 화면 목록을 다시 받습니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 관리자 전용 화면 최초 작성 (회원 구분·화면 권한·사이트 관리, 결정 D-24) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_SYS_PGM_MNG_510000` → `W_Dawon_SYS_PGM_MNG_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2026-12-25 | 수정 | FE·BE 개발 완료 (API 2개, Query `_000001`~`_000007` 구현, 공통 인프라 `requireAdmin`·사유 모달·권한 칩·페이지네이션, 신규 채번 없음, §3.3) | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 커밋 뒤 대상 구분 전체에 `auth:pgm-changed`, 다른 직원 관리자에게 `notice:new` 발신. 권한은 계속 요청마다 DB로 판정(캐시 없음). API·Query 변경 없음 | Claude Code |
