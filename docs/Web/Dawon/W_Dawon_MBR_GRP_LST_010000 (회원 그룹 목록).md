# W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_MBR_GRP_LST_010000` · 대응 관리자 `W_Dawon_MBR_GRP_LST_510000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 그룹(`GRP`) > 목록(`LST`) |
| 일련번호 | `010000` (Root 01) |
| 대응 APP | `A_Dawon_MBR_GRP_LST_010000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_MBR_GRP_LST_510000` |
| 하위 화면 | `W_Dawon_MBR_GRP_REG_010100` 회원 및 그룹 등록 |
| 화면 경로 | `/web/dawon/mbr/grp/lst/010000` |
| 접근 권한 | 로그인 사용자 — 자신이 속한 그룹만 조회 |
| 목적 | 내가 속한 그룹(회사 / 친구 / 동호회)과 그룹별 회원을 PC 화면에서 조회하고 등록·대화로 이동 |

**화면 구성 (1440×900 기준, 최소 너비 1024px)**

| 영역 | 구성 |
|---|---|
| 공통 헤더 | 로고(공간다원 로고 전체), 글로벌 메뉴(멤버 / 대화 / 업무), 알림 벨(배지 `#FF5A5F`), 프로필 메뉴 |
| 좌측 그룹 패널 (320px) | 유형 탭(전체 / 회사 / 친구 / 동호회), 그룹 카드(그룹명, 유형 칩, 회원 수, 내 역할). 선택된 그룹은 좌측 4px `#D99B52` 바 |
| 우측 회원 표 | 열: 이름 · 그룹 내 표시명 · 역할 · 상태 칩(초대됨 / 활성 / 비활성) · 동작(1:1 대화). 이름 검색, 이름·역할 정렬 |
| 상단 우측 버튼 | "회원·그룹 등록" (기본 버튼) → `W_Dawon_MBR_GRP_REG_010100` |
| 그룹 카드 더보기(⋯) | "그룹 대화 시작" → `W_Dawon_CHT_ROM_REG_010100` (그룹 전체 선택 상태) |
| 빈 상태 | 공간톡 심볼 + "첫 그룹을 만들어 보세요" + 등록 버튼 |

**동작 규칙**
- 첫 진입 시 첫 번째 그룹을 자동 선택하고 회원 목록을 조회합니다.
- 회원 행의 "1:1 대화" → `W_Dawon_CHT_ROM_REG_010100`을 대상 회원 지정 상태로 호출합니다(기존 1:1 방이 있으면 바로 이동).
- 본인 행에는 1:1 대화 버튼을 표시하지 않습니다.
- 표 상단 우측에 "새로고침" 버튼을 둡니다(실시간 이벤트 없음).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_GRP_LST_010000` | `Web/Dawon/src/pages/user/mbr/W_Dawon_MBR_GRP_LST_010000.jsx` |
| BE | `W_Dawon_MBR_GRP_LST_010000` | – |
| Route | `Route_W_Dawon_MBR_GRP_LST_010000` | `backend/src/routes/web/user/dawon/mbr/Route_W_Dawon_MBR_GRP_LST_010000.js` |
| Service | `Service_W_Dawon_MBR_GRP_LST_010000` | `backend/src/services/web/user/dawon/mbr/Service_W_Dawon_MBR_GRP_LST_010000.js` |
| Query | `Query_W_Dawon_MBR_GRP_LST_010000_000001` | 내 그룹 목록 (내 행 ACCEPTED, 수락 회원 수·수락 대기 수) |
| Query | `Query_W_Dawon_MBR_GRP_LST_010000_000002` | 그룹 회원 목록 (가입 수락 상태, 나와의 친구 관계) |
| Query | `Query_W_Dawon_MBR_GRP_LST_010000_000003` | 그룹 전체 행 잠금 (권한·상태 확인, FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_GRP_LST_010000_000004` | 그룹에서 빠짐 (나가기·제외·요청 취소, 논리 삭제) (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_GRP_LST_010000_000005` | 역할 변경 (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_GRP_LST_010000_000006` | 그룹 삭제 (전체 행 논리 삭제, 수락 대기는 취소) (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_GRP_LST_010000_000007` | 알림 등록 (제외·역할 변경·삭제·나감) (2027-01-01 추가) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/dawon/mbr/grp/lst/010000` — 내 그룹 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `grpTypeCd` | string | N | `COMPANY` / `FRIEND` / `CLUB`, 없으면 전체 |
| Response `data.groups[]` | `grpId` | string | | 그룹ID |
| | `grpNm` | string | | 그룹명 |
| | `grpTypeCd` | string | | 그룹 유형 |
| | `myRoleCd` | string | | 내 역할 (`OWNER`/`ADMIN`/`MEMBER`) |
| | `mbrCnt` | number | | 회원 수 (`DEL_YN='N'`) |

### 3.2 `GET /api/web/dawon/mbr/grp/lst/010000/members?grpId=` — 그룹별 회원 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `grpId` | string | Y | 그룹ID (내가 속한 그룹만 허용, 아니면 `4030`) |
| Response `data.members[]` | `userId` | string | | 회원ID |
| | `userNm` / `nickNm` | string | | 이름 / 닉네임 |
| | `mbrAliasNm` | string | | 그룹 내 표시명 |
| | `grpRoleCd` | string | | 그룹 역할 |
| | `userStsCd` | string | | `INVITED` / `ACTIVE` / `INACTIVE` |

### 3.3 후속 수정 반영 (F-07, 2026-12-20)

- 그룹 목록은 **내 행이 `JOIN_STS_CD='ACCEPTED'`인 그룹만** 보여 줍니다. 수락 대기 중인 그룹 초대는 `W_Dawon_MBR_INV_LST_020100`(받은 초대·소속 수락)에 나옵니다.
- 회원 수 `mbrCnt`는 `ACCEPTED` 회원만 셉니다. 내 역할이 `OWNER`·`ADMIN`이면 `pendingCnt`(수락 대기 수)를 함께 받습니다.
- 회원 목록 응답에 `joinStsCd`(`ACCEPTED`/`REQUESTED`)와 `friendYn`을 추가합니다. `REQUESTED` 행은 그룹장·관리자에게만 "수락 대기" 칩(`#3D2B1F` 10% 배경)으로 보이고, 일반 회원에게는 보이지 않습니다.
- 회원 상태 칩의 "초대됨"(`INVITED`)은 없앱니다. 가입하지 않은 사람은 그룹에 들어올 수 없습니다(`10_AUTH_MEMBER.md` §8).
- 회원 행의 "1:1 대화"는 `friendYn='Y'`일 때만 보입니다. 친구가 아니면 "친구 요청"(→ `W_Dawon_MBR_FRD_REG_030100`, 대상 지정)을 보여 줍니다(`11_FRIEND_CHAT.md` §4).
- 그룹 카드 길게 누름 → 그룹 대화방 개설은 그대로이며, 수락한 회원만 참여자가 됩니다(`W_Dawon_CHT_ROM_REG_010100`).

| 응답 추가 필드 | 타입 | 설명 |
|---|---|---|
| `groups[].pendingCnt` | number | 수락 대기 회원 수 (내 역할 `OWNER`·`ADMIN`일 때만, 아니면 0) |
| `members[].joinStsCd` | string | `ACCEPTED` / `REQUESTED` |
| `members[].friendYn` | string | 나와 친구(두 행 `ACCEPTED`)인지 |

### 3.4 개발 반영 (D-64)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 규칙은 `docs/Design/11_FRIEND_CHAT.md` §11.

| Method | 경로 | 누가 | 요청 |
|---|---|---|---|
| GET | `/api/web/dawon/mbr/grp/lst/010000` | 회원 | – → `types[]`, `groups[]{ grpId, grpNm, grpTypeCd·Nm, grpDesc, myRoleCd·Nm, mbrCnt, pendingCnt }` |
| GET | `/api/web/dawon/mbr/grp/lst/010000/members?grpId=` | 그 그룹 회원 | → `myRoleCd`, `members[]{ userId, dispNm, mbrAliasNm, grpRoleCd·Nm, joinStsCd, relationCd }` |
| PUT | `/api/web/dawon/mbr/grp/lst/010000/leave` | 그룹장이 아닌 회원 | `grpId` |
| PUT | `/api/web/dawon/mbr/grp/lst/010000/member/remove` | 그룹장, 관리자(일반 회원만) | `grpId`, `userId` — 수락 대기면 요청 취소 |
| PUT | `/api/web/dawon/mbr/grp/lst/010000/role` | 그룹장 | `grpId`, `userId`, `grpRoleCd` — `OWNER`면 그룹장을 넘기고 나는 관리자가 됨 |
| PUT | `/api/web/dawon/mbr/grp/lst/010000/delete` | 그룹장 | `grpId` |

- 수락 대기인 회원은 그룹장·관리자에게만 보입니다.
- 나가기·제외·삭제는 그룹만 바꿉니다. **이미 열린 대화방과 대화 내용은 그대로** 남고, 대화방은 대화방에서 따로 나갑니다.
- 그룹 대화는 그룹장·관리자만 엽니다. 친구인 회원은 "대화", 친구가 아닌 회원은 "친구 요청"을 표시합니다.

## 4. 연관 테이블

| 테이블 | 사용 | 조건 |
|---|---|---|
| `TB_MEMBER_GROUP` | SELECT | `USER_ID = 로그인 사용자`인 그룹, `DEL_YN = 'N'` |
| `TB_USER` | SELECT | 그룹 회원 정보, `DEL_YN = 'N'` |
| `TB_USER_FRIEND` | SELECT | 친구 여부 (F-07·F-11) |

## 5. 소켓 이벤트 / R2 처리

| 구분 | 내용 |
|---|---|
| 소켓 | 없음 (화면 진입·새로고침 버튼 클릭 시 재조회) |
| R2 | 프로필 이미지 표시 시 `PROFILE_IMG_KEY`로 Presigned GET (공통 R2 클라이언트) |

- `friend:accepted`·`friend:removed` 수신(`user:{USER_ID}`) 시 회원 행의 1:1 대화 버튼을 다시 계산합니다.

- **소켓 (D-64)**: 회원이 바뀌거나 그룹 정보가 바뀌면 그 그룹 회원마다 `user:{USER_ID}` 채널로 `group:changed { grpId }`.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_MBR_GRP_LST_010000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-07 반영: 수락 회원만 표시, 수락 대기 수·친구 여부, `INVITED` 칩 폐지 (`10_AUTH_MEMBER.md` §8, `11_FRIEND_CHAT.md` §4) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_GRP_LST_010000` → `W_MeerKat_MBR_GRP_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_GRP_LST_010000` → `W_Dawon_MBR_GRP_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-64: Frontend·Backend 개발 완료 (API 6개 — 나가기·제외·역할·삭제 신규, Query `_000003`~`_000007` 신규) | Claude Code |
