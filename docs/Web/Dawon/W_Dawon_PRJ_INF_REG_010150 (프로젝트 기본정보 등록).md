# W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록)

> WEB 직원 전용 화면 · 프로젝트 관리(`PRJ`) · APP·회원 화면 대응 없음

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **직원 전용** (`PGM_AREA_CD = STAFF`) |
| 분류 | 프로젝트(`PRJ`) > 기본정보(`INF`) > 등록(`REG`) |
| 일련번호 | `010150` |
| 상위 화면 | `W_Dawon_PRJ_INF_LST_010000` |
| 진입 | 사이드바 "프로젝트 관리" |
| 화면 경로 | `/web/dawon/prj/inf/reg/010150` |
| 접근 권한 | 공간다원 직원(`USER_TYPE_CD = 'STAFF'`) |
| 근거 설계서 | `docs/Design/14_PRJ_MANAGEMENT.md` (D-50~D-52) |
| 목적 | 프로젝트 이름, Git 스코프, 유형, 발주처, 담당자, 경로와 주소를 등록·수정 |

**화면 구성**

| 영역 | 구성 |
|---|---|
| 기본 정보 | 프로젝트 이름* · Git 스코프* · 유형 · 발주처(외주일 때만 필수) · 진행 상태 · 담당자(직원) · 홈페이지 플랫폼 연결 |
| 경로와 주소 | 프로젝트 루트 · 자료 저장소 · 화면 주소 · API 주소 |
| 버튼 | 목록 · 마법사 열기(수정일 때) · 등록하고 마법사로 / 저장 |

**동작 규칙**
- 주소에 `?prjId=`가 있으면 수정, 없으면 등록
- Git 스코프는 영문 소문자로 시작하는 소문자·숫자·하이픈 2~30자, 등록 뒤 변경 불가, 삭제된 것도 다시 쓰지 않음
- 등록하면 기본 우선순위 5단계와 프롬프트 버전 1 초안을 함께 만듦
- 승인 요청 중(`READY`)에는 수정 불가(`PRJ_E_0004`)
- 발주처는 생성 프롬프트에 넣지 않음
- 비밀값·개인정보로 보이는 내용은 저장 거부(`PRJ_E_0005`)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_PRJ_INF_REG_010150` | `Web/Dawon/src/pages/user/prj/W_Dawon_PRJ_INF_REG_010150.jsx` |
| API 호출 | – | `Web/Dawon/src/api/W_Dawon_PRJ_INF_REG_010150.api.js` |
| BE | `W_Dawon_PRJ_INF_REG_010150` | – |
| Route | `Route_W_Dawon_PRJ_INF_REG_010150` | `backend/src/routes/web/user/dawon/prj/Route_W_Dawon_PRJ_INF_REG_010150.js` |
| Service | `Service_W_Dawon_PRJ_INF_REG_010150` | `backend/src/services/web/user/dawon/prj/Service_W_Dawon_PRJ_INF_REG_010150.js` |
| Query 파일 | `Query_W_Dawon_PRJ_INF_REG_010150` | `backend/src/queries/web/user/dawon/prj/Query_W_Dawon_PRJ_INF_REG_010150.js` |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000001` | 공통 코드 (이 화면이 쓰는 그룹) |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000002` | 연결할 홈페이지 플랫폼 목록 |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000003` | 담당자로 고를 직원 목록 |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000004` | 프로젝트 기본정보 (최신 프롬프트 상태) |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000005` | Git 스코프 중복 확인 (삭제 포함) |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000006` | 프로젝트 등록 |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000007` | 기본 우선순위 등록 |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000008` | 프롬프트 버전 1 초안 등록 |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000009` | 프로젝트 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000010` | 최신 프롬프트 상태 |
| Query | `Query_W_Dawon_PRJ_INF_REG_010150_000011` | 기본정보 수정 (Git 스코프 제외, 버전 +1) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`. 오류 문구는 `TB_MESSAGE_MASTER`에서 읽고 메시지 코드를 `data.detailCd`로 내려 줍니다.

### 3.1 `GET /api/web/dawon/prj/inf/reg/010150/init?prjId=` — 코드·플랫폼·직원 목록과 수정 대상

| 구분 | 내용 |
|---|---|
| 요청 | `prjId`(선택) |
| 응답 `data` | `codes[]`, `platforms[]`, `staffs[]`, `project` |
| 처리 순서 | `_000001`~`_000004` |

### 3.2 `POST /api/web/dawon/prj/inf/reg/010150` — 프로젝트 등록

| 구분 | 내용 |
|---|---|
| 요청 | `prjCd`, `prjNm`, `prjTypeCd`, `prjStsCd`, `platformId`, `clientNm`, `pmUserId`, `rootPath`, `storagePath`, `webUrl`, `apiUrl` |
| 응답 `data` | `prjId` |
| 처리 순서 | `_000005` → 채번 → `_000006` → `_000007`×5 → `_000008` (한 트랜잭션) |

### 3.3 `PUT /api/web/dawon/prj/inf/reg/010150` — 기본정보 수정

| 구분 | 내용 |
|---|---|
| 요청 | 위 항목(`prjCd` 제외) + `prjId`, `versionNo` |
| 응답 `data` | `versionNo` |
| 처리 순서 | `_000009` 잠금·버전 비교 → `_000010` 상태 → `_000011` |

## 4. 연관 테이블

| 테이블 | 사용 |
|---|---|
| `TB_PRJ` | SELECT, INSERT, UPDATE |
| `TB_PRJ_GATE` | INSERT |
| `TB_PRJ_PROMPT` | SELECT, INSERT |
| `TB_HOM_PLATFORM` | SELECT |
| `TB_USER` | SELECT (직원 이름) |
| `TB_COMM_CODE_GRP`·`TB_COMM_CODE_DTL` | SELECT |

## 5. 소켓 이벤트 / R2 처리

- 소켓을 쓰지 않습니다.
- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | 화면·API 개발 완료 (D-50~D-52) | Claude Code |
