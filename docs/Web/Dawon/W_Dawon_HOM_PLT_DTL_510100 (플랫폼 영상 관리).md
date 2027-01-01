# W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_HOM_PLT_DTL_010100` · 대응 APP `A_Dawon_HOM_PLT_DTL_010100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 홈페이지(`HOM`) > 플랫폼 소개(`PLT`) > 상세(`DTL`) |
| 일련번호 | `510100` (Root 51 / Child 01 — 일반 사용자 Root + 50) |
| 대응 일반 사용자 | `W_Dawon_HOM_PLT_DTL_010100` |
| 상위 화면 | `W_Dawon_HOM_PLT_LST_510000` |
| 진입 | 사이드바 "홈페이지 관리 > 영상" |
| 화면 경로 | `/web/admin/dawon/hom/plt/dtl/510100` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (`USER_ROLE_CD = 'ADMIN'` 그리고 `USER_TYPE_CD = 'STAFF'`) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §6 (결정 D-25), `PROJECT_GUIDE.md` §8.1 |
| 목적 | 플랫폼별 유튜브 영상(영상 ID·제목·길이)을 등록·수정·숨김·삭제하고 순서를 정함 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 상단 | 플랫폼 선택(칩) + 플랫폼 정보 |
| 표 | 순서 · 썸네일 · 제목 · 유튜브 영상 ID · 길이 · 노출 |
| 등록·수정 모달 | 유튜브 주소 또는 영상 ID 입력(화면에서 11자 ID 추출) · 제목(100자) · 길이(분:초) · 노출 + 미리보기 플레이어 |

**동작 규칙**
- 영상 ID는 영문·숫자·`_`·`-` 11자만 허용합니다(DB `CK_HOM_VIDEO_01`). 유튜브 API는 호출하지 않으므로 제목·길이는 관리자가 입력합니다.
- 같은 플랫폼에 같은 영상 ID는 한 번만 등록합니다. 삭제한 영상을 다시 등록하면 삭제 행을 복원합니다(`UK_HOM_VIDEO_01`).
- 콘텐츠 편집이므로 사유를 받지 않습니다. 공개 화면 반영은 최대 5분 뒤입니다.
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않습니다. 수정자는 이름만 표시합니다.
- 사이드바 "홈페이지 관리"(플랫폼 / 영상 / 공지 / 문자 발송) 메뉴는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_HOM_PLT_DTL_510100` | `Web/Dawon/src/pages/admin/hom/W_Dawon_HOM_PLT_DTL_510100.jsx` |
| BE | `W_Dawon_HOM_PLT_DTL_510100` | – |
| Route | `Route_W_Dawon_HOM_PLT_DTL_510100` | `backend/src/routes/web/admin/dawon/hom/Route_W_Dawon_HOM_PLT_DTL_510100.js` |
| Service | `Service_W_Dawon_HOM_PLT_DTL_510100` | `backend/src/services/web/admin/dawon/hom/Service_W_Dawon_HOM_PLT_DTL_510100.js` |
| Query 파일 | `Query_W_Dawon_HOM_PLT_DTL_510100` | `backend/src/queries/web/admin/dawon/hom/Query_W_Dawon_HOM_PLT_DTL_510100.js` |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000001` | 플랫폼 목록 (고르기용, 삭제 제외, 영상 수) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000002` | 영상 목록 (숨김 포함, 순서) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000003` | 영상 중복 확인 (같은 플랫폼·영상 ID, 삭제 행 포함, FOR UPDATE) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000004` | 영상 등록 |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000005` | 영상 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000006` | 영상 수정 (제목·길이·노출) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000007` | 노출 순서 변경 (수정 일시는 그대로) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000008` | 영상 삭제 (논리 삭제) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000009` | 삭제한 영상 복원 (같은 영상 다시 등록) (2027-01-01 추가) |
| Query | `Query_W_Dawon_HOM_PLT_DTL_510100_000010` | 플랫폼 잠금 조회 (영상 등록·순서 변경을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin` + `requirePgmAuth`, Service에서 `USER_TYPE_CD = 'STAFF'` 재확인(`4030`). 응답 `{ success, code, message, data }`, 입력 오류 `4000`, 중복·상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/hom/plt/dtl/510100?platformId=` — 영상 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.platform` | `platformId`, `platformNm`, `iconNm` |  |  |  |
| `data.videos[]` | `videoId`, `sortOrd`, `youtubeVideoId`, `videoTitle`, `durationSec`, `dispYn` |  |  |  |

**처리 순서 (Service)**
1. `_000001`(없으면 `4040`) → `_000002`

### 3.2 `POST /api/web/admin/dawon/hom/plt/dtl/510100` — 영상 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformId`·`youtubeVideoId`·`videoTitle` | string | Y |  |
|  | `durationSec`·`dispYn` |  | N |  |
| Response `data` | `videoId` | string |  |  |

**처리 순서 (Service)**
1. 형식 검증(`4000`) → `_000003`(사용 중이면 `4090`, 삭제 행이면 복원) → `VIDEO_ID` 채번 → `_000004`

### 3.3 `PUT /api/web/admin/dawon/hom/plt/dtl/510100` — 영상 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `videoId`·`videoTitle`·`durationSec`·`dispYn` |  | Y |  |

**처리 순서 (Service)**
1. `_000005` → `_000006`

### 3.4 `PUT /api/web/admin/dawon/hom/plt/dtl/510100/sort` — 순서 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformId`·`videoIds[]` |  | Y |  |

**처리 순서 (Service)**
1. `_000005` → `_000007`

### 3.5 `PUT /api/web/admin/dawon/hom/plt/dtl/510100/delete` — 영상 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `videoId` | string | Y |  |

**처리 순서 (Service)**
1. `_000005` → `_000008`

### 3.6 개발 반영 (D-65)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/12_GONGGAN_HOMEPAGE.md` §10.

- 조회 응답: `platforms[]{ platformId, platformNm, dispYn, videoCnt }`, `platformId`(고른 플랫폼, 없으면 첫 번째), `videos[]`(`modDt`·`modUserNm` 포함).
- 등록은 `youtubeVideoId` 대신 `youtube`(주소 또는 영상 ID)를 받고 서버가 ID를 찾습니다(`common/hom/youtube.js`: watch·youtu.be·shorts·embed·live). 유튜브가 아닌 주소는 `HOM_E_0010`.
- 수정·삭제는 `modDt` 필수(`COM_E_0005`). 영상 ID는 바꿀 수 없어 삭제 뒤 새로 등록합니다.
- 순서는 위·아래 버튼 뒤 "순서 저장". 60초 자동 갱신은 두지 않았습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_HOM_PLATFORM` | SELECT |  |
| `TB_HOM_VIDEO` | SELECT, INSERT, UPDATE |  |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓 이벤트를 보내거나 받지 않습니다(관리자 화면, 폴링). 공개 화면은 5분 캐시로 반영됩니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_Dawon_HOM_PLT_DTL_010100` 기준, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_HOM_PLT_DTL_510100` → `W_Dawon_HOM_PLT_DTL_510100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-65: Frontend·Backend 개발 완료 (API 5개, Query `_000009`·`_000010` 신규) | Claude Code |
