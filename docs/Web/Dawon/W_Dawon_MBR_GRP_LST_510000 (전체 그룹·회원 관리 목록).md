# W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_MBR_GRP_LST_010000` · 대응 APP `A_Dawon_MBR_GRP_LST_010000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 그룹(`GRP`) > 목록(`LST`) |
| 일련번호 | `510000` (Root 51 = 일반 사용자 Root 01 + 50) |
| 대응 일반 사용자 | `W_Dawon_MBR_GRP_LST_010000` 회원 그룹 목록 |
| 하위 화면 | `W_Dawon_MBR_GRP_REG_510100` 회원·그룹 대리 및 일괄 등록 |
| 화면 경로 | `/web/admin/dawon/mbr/grp/lst/510000` |
| 접근 권한 | `TB_USER.USER_ROLE_CD = 'ADMIN'` (`requireAdmin` 미들웨어) |
| 목적 | 서비스 전체의 그룹과 회원을 검색·조회하고, 등록·상태 변경 화면으로 이동 |

**화면 구성 (관리자 공통 레이아웃, 1440×900 기준)**

| 영역 | 구성 |
|---|---|
| 관리자 사이드바 (240px) | **회원 관리** · 대화방 관리 · 업무 관리 · 현황. 현재 메뉴는 `#D99B52` 배경 10% + 글자 `#D99B52` |
| 상단 바 | 화면 제목, 우측 "관리자" 배지(`#3D2B1F`), 관리자 이름, 로그아웃 |
| 상단 탭 | **그룹 보기** / **회원 보기** |
| 그룹 보기 — 검색 바 | 그룹 유형(전체/회사/친구/동호회), 키워드(그룹명), "검색" / "초기화" |
| 그룹 보기 — 그룹 표 | 열: 그룹ID · 그룹명 · 유형 · 그룹장 · 회원 수 · 등록일. 행 클릭 → 우측 상세 패널 |
| 그룹 보기 — 상세 패널 (480px) | 그룹 정보 + 회원 표(이름, 표시명, 그룹 역할, 상태, 권한). 버튼 "그룹 수정"·"회원 추가" → `W_Dawon_MBR_GRP_REG_510100` |
| 회원 보기 — 검색 바 | 상태(전체/초대됨/활성/비활성), 권한(전체/일반/관리자), 키워드(이름·휴대전화·이메일) |
| 회원 보기 — 회원 표 | 열: 회원ID · 이름 · 휴대전화(마스킹) · 이메일(마스킹) · 상태 · 권한 · 소속 그룹 수 · 최종 로그인 · 가입일. 행 체크박스 → "상태 변경"·"권한 변경" → `W_Dawon_MBR_GRP_REG_510100` |
| 페이지네이션 | 20 / 50 / 100건, 총 건수 표시 |
| 우측 상단 버튼 | "회원·그룹 등록" (기본) → `W_Dawon_MBR_GRP_REG_510100` |

**동작 규칙**
- 개인정보는 표에서 마스킹합니다. 휴대전화는 `010-****-1234`, 이메일은 `ab***@domain.com` 형식이며, 상세 패널에서도 원문을 표시하지 않습니다.
- 검색 조건은 URL 쿼리스트링에 반영해 새로고침·뒤로 가기에서도 유지합니다.
- 삭제된 회원·그룹(`DEL_YN='Y'`)은 기본적으로 제외하고, "삭제 포함" 체크 시 회색으로 표시합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_GRP_LST_510000` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_GRP_LST_510000.jsx` |
| BE | `W_Dawon_MBR_GRP_LST_510000` | – |
| Route | `Route_W_Dawon_MBR_GRP_LST_510000` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_GRP_LST_510000.js` |
| Service | `Service_W_Dawon_MBR_GRP_LST_510000` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_GRP_LST_510000.js` |
| Query | `Query_W_Dawon_MBR_GRP_LST_510000_000001` | 전체 그룹 목록 (유형·키워드, 페이징, 회원 수) |
| Query | `Query_W_Dawon_MBR_GRP_LST_510000_000002` | 전체 그룹 건수 |
| Query | `Query_W_Dawon_MBR_GRP_LST_510000_000003` | 그룹별 회원 목록 (권한·상태·가입 수락 상태) |
| Query | `Query_W_Dawon_MBR_GRP_LST_510000_000004` | 전체 회원 목록 (상태·권한·회원 구분·이름 키워드, 페이징, 소속 그룹 수, MOBILE_ENC·EMAIL_ENC) |
| Query | `Query_W_Dawon_MBR_GRP_LST_510000_000005` | 전체 회원 건수 (회원 구분 조건 포함) |
| Query | `Query_W_Dawon_MBR_GRP_LST_510000_000006` | 회원 검색 (EMAIL_HASH·MOBILE_HASH 일치) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/mbr/grp/lst/510000` — 전체 그룹 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `grpTypeCd` | string | N | `COMPANY` / `FRIEND` / `CLUB` |
| | `keyword` | string | N | 그룹명 부분 일치 (2자 이상) |
| | `includeDeleted` | `Y`/`N` | N | 기본 `N` |
| | `page` / `size` | number | N | 기본 1 / 20, `size` 최대 100 |
| Response `data` | `totalCnt` | number | | `_000002` |
| `data.groups[]` | `grpId`, `grpNm`, `grpTypeCd`, `grpDesc` | string | | |
| | `ownerUserId`, `ownerUserNm` | string | | `GRP_ROLE_CD='OWNER'` 행 |
| | `mbrCnt` | number | | 삭제 제외 회원 수 |
| | `regDt` | string | | 그룹 최초 행 등록일 (`MIN(REG_DT)`) |

### 3.2 `GET /api/web/admin/dawon/mbr/grp/lst/510000/members?grpId=` — 그룹별 회원

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Query | `grpId` | string (필수) | |
| Response `data.members[]` | `userId`, `userNm`, `mbrAliasNm` | string | |
| | `grpRoleCd` | string | `OWNER` / `ADMIN` / `MEMBER` |
| | `userStsCd`, `userRoleCd` | string | 사용자 상태·권한 |
| | `mobileNoMasked`, `emailMasked` | string | 마스킹 값 (Service에서 처리) |
| | `joinDt` | string | 그룹 등록일 |

### 3.3 `GET /api/web/admin/dawon/mbr/grp/lst/510000/users` — 전체 회원 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `userStsCd` | string | N | `INVITED` / `ACTIVE` / `INACTIVE` |
| | `userRoleCd` | string | N | `USER` / `ADMIN` |
| | `keyword` | string | N | 이름 부분 일치, 또는 휴대전화·이메일 **완전 일치** |
| | `page` / `size` | number | N | 기본 1 / 20 |
| Response `data` | `totalCnt` | number | | `_000005` |
| `data.users[]` | `userId`, `userNm`, `nickNm` | string | | |
| | `mobileNoMasked`, `emailMasked` | string | | |
| | `userStsCd`, `userRoleCd` | string | | |
| | `grpCnt` | number | | 소속 그룹 수 |
| | `lastLoginDt`, `regDt` | string | | |

### 3.4 후속 수정 반영 (F-07·F-09, 2026-12-20)

**이 절이 3.3의 이전 내용보다 우선합니다.**

| API | 바뀐 점 |
|---|---|
| `GET .../users` | `keyword`는 **이름 부분 일치만**. `userStsCd`에서 `INVITED` 제거(`ACTIVE`/`INACTIVE`) |
| `POST /api/web/admin/dawon/mbr/grp/lst/510000/users/search` (신규) | 본문 `{ email }` 또는 `{ mobileNo }` → Service가 `blindHash` → `_000006` 완전 일치 1명. 개인정보를 URL에 넣지 않기 위한 분리 |
| `GET .../members` | `joinStsCd` 추가. 그룹 회원 수는 `ACCEPTED`만, 수락 대기 수는 별도 열 |

- 휴대전화·이메일은 Query가 `*_ENC`만 읽고 Service가 복호화 → 마스킹합니다(F-09). `*_HASH`는 응답하지 않습니다.
- 회원 상태 필터·칩의 "초대됨"을 없앱니다.

### 3.5 후속 수정 반영 (F-15, 2026-12-21)

근거: `docs/Design/13_SYS_AUTH_SITE.md` §2 (결정 D-24).

- 회원 목록 검색 바에 "회원 구분"(전체 / 일반 회원 / 공간다원 직원 / 플랫폼 거래처) 필터, 표에 "회원 구분" 열을 추가합니다. 요청 파라미터 `userTypeCd`, 응답 `list[].userTypeCd`.
- 구분 변경은 `W_Dawon_MBR_GRP_REG_510100`의 회원 구분 변경 API로 이동합니다.

### 3.6 개발 반영 (2026-12-25)

**이 절이 화면 구성 표와 3.1~3.5의 이전 내용보다 우선합니다.**

| 항목 | 내용 |
|---|---|
| 접근 | `requireAuth` + `requireAdmin`(DB `USER_ROLE_CD='ADMIN'` 그리고 `USER_TYPE_CD='STAFF'`) + `requirePgmAuth` + Service 직원 재확인. 조회 전용(트랜잭션·알림 없음) |
| 회원번호 | **회원ID(`USER_ID`)는 화면·주소에 표시하지 않습니다**(`PROJECT_GUIDE.md` §8.3). 회원 표 "회원ID" 열 삭제, 행 식별에만 사용. 그룹ID는 개인정보가 아니어서 표·상세 패널에 표시 |
| 그룹 보기 | 열: 그룹ID · 그룹명 · 유형 · 그룹장(수락 대기면 "그룹장 수락 대기" 칩) · 수락 회원 수 · 수락 대기 · 등록일. 삭제 포함 시 삭제 그룹은 40% 글자 + "삭제" 칩. 그룹명 클릭 → 우측 480px 패널(그룹 정보 + 회원 표: 이름·표시명·역할·가입 수락 상태·계정 상태, 연락처 미표시) |
| 패널 버튼 | "그룹 정보 수정"·"가입 요청 보내기" → `W_Dawon_MBR_GRP_REG_510100`의 해당 탭으로 이동(화면 내부 상태로 `{ tab, grpId }` 전달). 그 탭은 다음 단계 개발 전까지 "준비 중" |
| 회원 보기 | 검색 바(상태 활성/비활성 · 권한 · 회원 구분 · 이름 2자 이상 · 삭제 포함) + "연락처로 찾기" 카드(이메일/휴대전화 전체 값, POST 본문). 열: 이름(별명) · 휴대전화 · 이메일(마스킹) · 회원 구분 · 권한 · 상태 · 소속 그룹(수락) · 최근 로그인 · 가입일 |
| 하위 화면 이동 | 행 체크 → "구분·권한·상태 변경" → `W_Dawon_MBR_GRP_REG_510100`으로 **화면 내부 상태**(`{ users }`, router state)로 선택 회원을 넘기고 그 화면이 미리 선택합니다(주소에 회원번호 없음, `?userIds=` 폐지) |
| 검색 조건 | 탭·필터·페이지는 URL 쿼리스트링(`tab`·`grpTypeCd`·`keyword`·`includeDeleted`·`page`·`size` 등)에 두어 새로고침·뒤로 가기에서 유지. 연락처 검색은 URL에 넣지 않음 |
| 입력 검증 | 키워드 2자 이상(`4000`), size 20·50·100, `grpId` 형식 `G` + 9자리, 회원 상태 `INVITED` 폐지(`4000`), 연락처 검색은 이메일·휴대전화 중 하나만 |
| 응답 | 그룹 목록 `groups[]`에 `reqCnt`(수락 대기)·`ownerJoinStsCd`·`delYn` 추가(그룹장 ID는 응답하지 않음). 그룹 회원 `members[]`에 `joinStsCd`·`delYn`·`userTypeCd`·`acceptDt` 추가. 회원 목록·연락처 검색 `users[]`에 `userTypeCd`·`delYn` 추가. 암호문·해시 없음 |
| 갱신 | 화면이 보일 때 60초 폴링 + 새로고침 버튼 |
| 파일 | FE `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_GRP_LST_510000.jsx`(+ `.module.css`), API `Web/Dawon/src/api/W_Dawon_MBR_GRP_LST_510000.api.js`, BE `backend/src/{routes,services,queries}/web/admin/dawon/mbr/*_W_Dawon_MBR_GRP_LST_510000.js` |

## 4. 연관 테이블

| 테이블 | 사용 | 조건·비고 |
|---|---|---|
| `TB_MEMBER_GROUP` | SELECT | 그룹 단위 `GROUP BY GRP_ID`, `DEL_YN` 필터 |
| `TB_USER` | SELECT | 상태·권한 필터, `IX_USER_03 (USER_ROLE_CD, USER_STS_CD)` 활용 |

## 5. 소켓 이벤트 / R2 처리

| 구분 | 내용 |
|---|---|
| 소켓 | 없음 (관리자 화면은 조회 시점 데이터 기준, "새로고침" 버튼 제공) |
| R2 | 없음 (관리자 목록은 프로필 이미지를 표시하지 않음) |

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50) | Claude Code |
| 2026-12-20 | 수정 | F-07·F-09 반영: 연락처 검색 POST 분리(해시 일치), 이름 키워드만, 가입 수락 상태, `INVITED` 폐지 | Claude Code |
| 2026-12-21 | 수정 | F-15 반영: 회원 구분 필터·열 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_GRP_LST_510000` → `W_MeerKat_MBR_GRP_LST_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_GRP_LST_510000` → `W_Dawon_MBR_GRP_LST_510000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-25 | 수정 | FE·BE 개발 완료 (API 4개, Query `_000001`~`_000006` 구현, 신규 채번 없음). 회원ID 화면 미표시, 하위 화면 이동은 화면 내부 상태로(§3.6) | Claude Code |
