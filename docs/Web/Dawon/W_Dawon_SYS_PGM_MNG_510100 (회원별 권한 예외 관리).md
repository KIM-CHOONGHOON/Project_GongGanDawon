# W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리)

> WEB 관리자 전용 화면 · APP·WEB 일반 사용자 대응 화면 없음(관리자 전용 운영 화면, `SYS` 대분류) · 설계서 `docs/Design/13_SYS_AUTH_SITE.md`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 시스템(`SYS`) > 프로그램 권한(`PGM`) > 관리(`MNG`) |
| 일련번호 | `510100` (Root 51 / Child 01 — 대분류 `SYS` 단위 채번, 관리자 전용이라 Root 51부터) |
| 상위 화면 | `W_Dawon_SYS_PGM_MNG_510000` 회원 구분별 화면 권한 관리 |
| 진입 | 사이드바 "시스템 관리 > 회원별 권한" |
| 화면 경로 | `/web/admin/dawon/sys/pgm/mng/510100` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (`USER_ROLE_CD = 'ADMIN'` 그리고 `USER_TYPE_CD = 'STAFF'`, 공간다원 직원 관리자) |
| 근거 설계서 | `docs/Design/13_SYS_AUTH_SITE.md`, `PROJECT_GUIDE.md` §8.1·§8.4 |
| 목적 | 특정 회원에게만 화면을 추가로 허용하거나 차단하는 예외를 기간과 사유를 붙여 지정하고, 그 회원에게 실제 적용되는 권한을 확인 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 이름 부분 일치, 이메일·휴대전화(전체 값 일치, 해시 검색), 회원 구분, 상태 |
| 회원 표 | 이름 · 마스킹 이메일 · 마스킹 휴대전화 · 회원 구분 · 권한(USER/ADMIN) · 예외 수 |
| 우측 슬라이드 패널 480px | 선택 회원의 실제 적용 권한 표(화면 · 구분 권한 · 회원 예외 · 최종 결과) + 예외 목록(기간·사유·지정자) |
| 예외 지정 모달 | 화면 선택, 허용 / 차단, 시작·종료 일시(선택), 사유 10~500자 |

**동작 규칙**
- 판정 규칙은 `W_Dawon_SYS_PGM_MNG_510000`과 같습니다(차단 우선, 행이 없으면 차단). 종료 일시가 지난 예외는 판정에서 빠지고 목록에 "만료"로 표시합니다.
- 자기 자신의 시스템 관리 화면(`W_Dawon_SYS_*`)을 차단할 수 없습니다(`4090`).
- 예외 해제는 논리 삭제(`DEL_YN='Y'`)이며, 같은 화면에 다시 지정하면 해제 행을 재사용합니다.
- 회원 구분 자체의 변경은 `W_Dawon_MBR_GRP_REG_510100`(회원 구분 변경)에서 합니다. 이 화면은 화면 단위 예외만 다룹니다.
- 대상 회원에게 사유를 알림으로 남기고(`TB_NOTICE_MSG`), `auth:pgm-changed`로 메뉴를 즉시 다시 받게 합니다.
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다(사이트·키 관리의 본인 비밀번호 재확인만 예외).
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남깁니다.
- 사이드바 "시스템 관리" 메뉴(화면 권한 / 회원별 권한 / 사이트·키)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_SYS_PGM_MNG_510100` | `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_PGM_MNG_510100.jsx` |
| BE | `W_Dawon_SYS_PGM_MNG_510100` | – |
| Route | `Route_W_Dawon_SYS_PGM_MNG_510100` | `backend/src/routes/web/admin/dawon/sys/Route_W_Dawon_SYS_PGM_MNG_510100.js` |
| Service | `Service_W_Dawon_SYS_PGM_MNG_510100` | `backend/src/services/web/admin/dawon/sys/Service_W_Dawon_SYS_PGM_MNG_510100.js` |
| Query 파일 | `Query_W_Dawon_SYS_PGM_MNG_510100` | `backend/src/queries/web/admin/dawon/sys/Query_W_Dawon_SYS_PGM_MNG_510100.js` |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000001` | 회원 검색 (이름 부분·이메일/휴대전화 해시 일치, 구분·권한·상태, 예외 수, 페이징) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000002` | 회원 건수 |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000003` | 회원 조회 (구분·권한·상태, FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000004` | 구분 기본 권한 목록 (회원 구분 기준, ACTIVE 화면) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000005` | 회원별 예외 목록 (유효·만료·해제 포함) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000006` | 예외 등록·변경 (해제 행은 재사용) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000007` | 예외 해제 (논리 삭제) |
| Query | `Query_W_Dawon_SYS_PGM_MNG_510100_000008` | 대상 회원 알림 등록 (사유) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin` + `requirePgmAuth`, Service에서 `USER_TYPE_CD = 'STAFF'` 재확인(아니면 `4030`). 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `POST /api/web/admin/dawon/sys/pgm/mng/510100/users/search` — 회원 검색

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `keyword` | string | N | 이름 부분 일치 |
|  | `email` / `mobile` | string | N | 전체 값 일치, Service가 `common/crypto.js`로 해시 |
|  | `userTypeCd`·`userStsCd`·`page`·`size` |  | N |  |
| Response `data.list[]` | `userId`, `userNm`, `emailMasked`, `mobileMasked`, `userTypeCd`, `userRoleCd`, `exceptionCnt` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. 이메일·휴대전화는 요청 본문으로만 받습니다(URL 금지).
2. `_000001`·`_000002`

### 3.2 `GET /api/web/admin/dawon/sys/pgm/mng/510100?userId=` — 회원 실제 적용 권한

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.user` | `userNm`, `userTypeCd`, `userRoleCd` |  |  |  |
| `data.effective[]` | `pgmId`, `pgmNm`, `typeAuth`, `userAuth`, `result` |  |  | `result` = 최종 ALLOW / DENY |
| `data.exceptions[]` | `pgmId`, `authEffectCd`, `startDt`, `endDt`, `reasonCn`, `stsCd`(VALID/EXPIRED/REMOVED), `modUserNm`, `modDt` |  |  |  |

**처리 순서 (Service)**
1. `_000004`·`_000005` → Service에서 판정 규칙으로 `result` 계산

### 3.3 `PUT /api/web/admin/dawon/sys/pgm/mng/510100` — 예외 지정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId`·`pgmId` | string | Y |  |
|  | `authEffectCd` | string | Y | ALLOW / DENY |
|  | `startDt`·`endDt` | string | N | `endDt` > `startDt`, 최대 1년 |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | `effective` | object |  | 변경 후 해당 화면 판정 |

**처리 순서 (Service)**
1. `_000003` 회원 잠금
2. 자기 시스템 관리 화면 차단이면 `4090`
3. `_000006` 등록·변경
4. `_000008` 대상 알림
5. 커밋 후 권한 캐시 버전 증가, `auth:pgm-changed`·`notice:new`

### 3.4 `PUT /api/web/admin/dawon/sys/pgm/mng/510100/remove` — 예외 해제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `pgmIds[]` | array | Y | 최대 100 |
|  | `reasonCn` | string(10~500) | Y |  |

**처리 순서 (Service)**
1. `_000003` → `_000007` → `_000008` → 커밋 후 이벤트

### 3.5 개발 반영 (2026-12-25)

| 항목 | 내용 |
|---|---|
| 접근 | `requireAuth` + `requireAdmin` + `requirePgmAuth` + Service 직원 재확인 |
| 회원 검색 | 이메일·휴대전화는 전체 값만(형식이 아니면 `4000`), 연락처는 `common/crypto.js` `maskEncrypted`로 마스킹한 값만 응답. 예외 수는 해제·만료 제외 |
| 실제 적용 권한 | `ACTIVE` FE 화면 전체에 대해 구분 권한·회원 예외(유효한 것만)·최종 결과를 `requirePgmAuth`와 같은 규칙으로 계산. 우측 슬라이드 패널에서 화면 ID·이름 필터, "예외만" 보기 |
| 예외 상태 | `stsCd` = `VALID`(유효) / `SCHEDULED`(시작 일시 전, 판정에서 빠짐) / `EXPIRED`(종료 일시 지남) / `REMOVED`(해제) |
| 예외 지정 | 화면 선택·허용/차단·시작/종료 일시(선택, `YYYY-MM-DD HH:mm`, 종료는 시작(없으면 지금) 이후·최대 1년)·사유. 자기 자신의 `W_Dawon_SYS_*` 차단은 `4090 SYS_SELF_LOCK`. 회원 조회 Query `_000003`(잠금 조회)은 조회 API에서도 짧은 읽기 트랜잭션 안에서 씁니다 |
| 예외 해제 | 해제할 유효 예외가 없으면 `4090 NOTHING_TO_REMOVE` |
| 반영 시점 | 다음 API 요청부터 즉시(요청마다 DB 판정). 메뉴는 `auth:pgm-changed`로 2초 안에 바뀜(D-60) |
| 갱신 | 화면이 보일 때 60초 폴링 |
| 파일 | FE `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_PGM_MNG_510100.jsx`(+ `.module.css`), API `Web/Dawon/src/api/W_Dawon_SYS_PGM_MNG_510100.api.js`, BE `backend/src/{routes,services,queries}/web/admin/dawon/sys/*_W_Dawon_SYS_PGM_MNG_510100.js` |

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT | `USER_TYPE_CD`·`USER_ROLE_CD`, 연락처는 마스킹 |
| `TB_PGM_AUTH` | SELECT | 구분 기본 권한 |
| `TB_PGM_MGMT` | SELECT | 화면명 |
| `TB_USER_PGM_AUTH` | SELECT, INSERT, UPDATE | 회원별 예외 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='SYSTEM'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `auth:pgm-changed` | 대상 `user:{USER_ID}` | `{ scope: 'USER', pgmAuthVer }` | 지정·해제 커밋 후 |
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 지정·해제 커밋 후 |

- 관리자 화면 자신은 소켓 채널에 입장하지 않습니다. 위 이벤트는 BE가 대상에게 보냅니다.
- `auth:pgm-changed`를 받는 쪽은 공통 레이아웃(`AppLayout`·`WebUserLayout`·`WebAdminLayout`)이며, 토큰 갱신 API(`*_AUT_LGN_DTL_020000` `/refresh`)로 허용 화면 목록을 다시 받습니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 관리자 전용 화면 최초 작성 (회원 구분·화면 권한·사이트 관리, 결정 D-24) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_SYS_PGM_MNG_510100` → `W_Dawon_SYS_PGM_MNG_510100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2026-12-25 | 수정 | FE·BE 개발 완료 (API 4개, Query `_000001`~`_000008` 구현, 예외 상태 `SCHEDULED` 추가 표시, 신규 채번 없음, §3.5) | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 커밋 뒤 대상 회원에게 `auth:pgm-changed`·`notice:new` 발신. 권한은 계속 요청마다 DB로 판정(캐시 없음). API·Query 변경 없음 | Claude Code |
