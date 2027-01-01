# W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_AUT_DEV_LST_030000` · 대응 APP `A_Dawon_AUT_DEV_LST_030000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 인증(`AUT`) > 로그인 기기(`DEV`) > 목록(`LST`) |
| 일련번호 | `530000` (Root 53 — 대분류 `AUT` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_AUT_DEV_LST_030000` 로그인 기기 관리 |
| 상위 화면 | – |
| 진입 | 사이드바 "회원 관리 > 로그인 기기" |
| 화면 경로 | `/web/admin/dawon/aut/dev/lst/530000` |
| 접근 권한 | `requireAuth` + `requireAdmin` (`USER_ROLE_CD = 'ADMIN'`, 서비스 운영자) |
| 근거 설계서 | `docs/Design/` `10_AUTH_MEMBER.md` §7, `PROJECT_GUIDE.md` §8.1·§8.3 |
| 목적 | 회원의 로그인 기기를 조회하고, 분실·탈취 신고 등으로 기기를 사유와 함께 강제 로그아웃 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 이름(부분), 이메일·휴대전화(전체 일치) |
| 회원 표 | 이름 · 이메일(마스킹) · 활성 기기 수 |
| 기기 패널 | 세션 표(기기·유형·최근 사용·IP 마스킹) + 체크 선택 |
| 위험 영역 | "선택 기기 강제 로그아웃" 위험 버튼 + 사유 모달 |

**동작 규칙**
- 이메일·휴대전화 검색어는 POST 본문으로만 받습니다
- 강제 로그아웃은 세션 `REVOKED` + `auth:logout` + 대상 알림
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남기고 사유는 대상자 알림(`TB_NOTICE_MSG`)으로 기록합니다.
- 사이드바 "회원 관리" 하위 메뉴(가입·인증 / 로그인 / 비밀번호 이력 / 로그인 기기 / 초대 / 친구·신고)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_AUT_DEV_LST_530000` | `Web/Dawon/src/pages/admin/aut/W_Dawon_AUT_DEV_LST_530000.jsx` |
| BE | `W_Dawon_AUT_DEV_LST_530000` | – |
| Route | `Route_W_Dawon_AUT_DEV_LST_530000` | `backend/src/routes/web/admin/dawon/aut/Route_W_Dawon_AUT_DEV_LST_530000.js` |
| Service | `Service_W_Dawon_AUT_DEV_LST_530000` | `backend/src/services/web/admin/dawon/aut/Service_W_Dawon_AUT_DEV_LST_530000.js` |
| Query 파일 | `Query_W_Dawon_AUT_DEV_LST_530000` | `backend/src/queries/web/admin/dawon/aut/Query_W_Dawon_AUT_DEV_LST_530000.js` |
| Query | `Query_W_Dawon_AUT_DEV_LST_530000_000001` | 회원 검색 (이름 부분·해시 일치, 로그인 중인 기기 수, 페이징) |
| Query | `Query_W_Dawon_AUT_DEV_LST_530000_000002` | 회원 건수 |
| Query | `Query_W_Dawon_AUT_DEV_LST_530000_000003` | 회원 기기 목록 (로그인 중 + 최근 30일 안에 끝난 것) |
| Query | `Query_W_Dawon_AUT_DEV_LST_530000_000004` | 대상 기기 잠금 조회 (그 회원의 것만, FOR UPDATE) |
| Query | `Query_W_Dawon_AUT_DEV_LST_530000_000005` | 강제 로그아웃 (REVOKED, 푸시 토큰 삭제) |
| Query | `Query_W_Dawon_AUT_DEV_LST_530000_000006` | 대상 알림 등록 (사유) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `POST /api/web/admin/dawon/aut/dev/lst/530000/users/search` — 회원 검색

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `keyword`, `email`, `mobileNo` | string | N |  |
|  | `page`, `size` | number | N |  |
| Response `data.list[]` | `userId`, `userNm`, `emailMasked`, `activeSessionCnt` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001` 목록·`_000002` 건수

### 3.2 `GET /api/web/admin/dawon/aut/dev/lst/530000/sessions?userId=` — 회원 기기 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `sessionId`, `deviceTypeCd`, `deviceNm`, `osNm`, `appVer`, `loginDt`, `lastUseDt`, `ipMasked`, `sessionStsCd` |  |  |  |

**처리 순서 (Service)**
1. `_000003`

### 3.3 `PUT /api/web/admin/dawon/aut/dev/lst/530000/logout` — 강제 로그아웃

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `sessionIds[]` | string[] | Y |  |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | `revokedCnt` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000004` 해당 회원 활성 세션 잠금 조회(다른 회원 세션 포함 시 `4000`)
2. `_000005` `REVOKED`(종료 사유 = 관리자 사유 요약) → `_000006` 대상 알림
3. 커밋 후 `auth:logout`, `notice:new`

### 3.4 개발 반영 (D-66)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/13_SYS_AUTH_SITE.md` §8.

- **관리자가 지금 쓰는 자기 기기는 로그아웃할 수 없습니다**(`currentYn`, `AUT_E_0026`).
- 다른 회원의 기기가 섞이거나 모두 이미 끝난 기기면 `AUT_E_0025`. 한 번에 20대까지.
- 세션의 종료 사유에는 "관리자가 로그아웃"만 남기고, 입력한 사유는 회원 알림(`AUT_I_0010`)으로 전합니다. 커밋 뒤 `emitSessionLogout(ids, 'ADMIN_LOGOUT')`을 불러 그 화면이 바로 로그인 전 상태가 됩니다.
- 60초 자동 갱신은 두지 않았습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT | 마스킹 |
| `TB_USER_SESSION` | SELECT, UPDATE | `REFRESH_HASH`·`PUSH_TOKEN` 미조회 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='AUTH'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `auth:logout` | `session:{SESSION_ID}` | `{ reasonCd: 'ADMIN_REVOKED' }` | 강제 종료 커밋 후 |
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 알림 커밋 후 |

- 관리자 화면 자신은 소켓 채널에 입장하지 않습니다. 위 이벤트는 BE가 대상 회원에게 보냅니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_Dawon_AUT_DEV_LST_030000` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_AUT_DEV_LST_530000` → `W_Dawon_AUT_DEV_LST_530000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-66: Frontend·Backend 개발 완료 (API 3개, Query `_000001`~`_000006`). 본인 현재 기기 제외 | Claude Code |
