# W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사)

> WEB 직원 전용 화면 · 프로젝트 관리(`PRJ`) · APP·회원 화면 대응 없음

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **직원 전용** (`PGM_AREA_CD = STAFF`) |
| 분류 | 프로젝트(`PRJ`) > AI 프롬프트(`AIP`) > 마법사(`WIZ`) |
| 일련번호 | `010100` |
| 상위 화면 | `W_Dawon_PRJ_INF_LST_010000` |
| 진입 | 사이드바 "프로젝트 관리" |
| 화면 경로 | `/web/dawon/prj/aip/wiz/010100` |
| 접근 권한 | 공간다원 직원(`USER_TYPE_CD = 'STAFF'`) |
| 근거 설계서 | `docs/Design/14_PRJ_MANAGEMENT.md` (D-50~D-52·D-54), 요청서 원문 `docs/PROMPT_TEMPLATES.md` §4.5 |
| 목적 | 플랫폼 개념과 업무 분류별 개발 방향을 입력하면 AI 개발 도구에 줄 프롬프트를 만들고 승인을 요청 |

**화면 구성**

| 영역 | 구성 |
|---|---|
| 왼쪽 메뉴 (`StaffRail`) | 작업할 프로젝트 선택 · 단계 바로가기(현재 단계의 카드 목록, 누르면 그 카드로 이동). 아래에 일반 직원 메뉴 |
| 상단 바 (`StaffTools`) | `DB: … 단일`(고른 뒤) · 초안 저장 · 승인 요청(ADM)(요청 중에는 요청 취소). 1280px 미만에서는 받은 초대·내 정보 링크를 접음 |
| 본문 위 | 프롬프트 상태 칩(DRAFT/READY/LOCKED/REJECTED + 버전) · 저장 안 됨 표시 · 기본정보 링크 · 3단계 순서 표시 |
| 1단계 | 기본 개념(플랫폼명·Git 스코프·유형·경로·핵심 개념) · 기술·DB·주소·환경 변수 이름 · 업무 분류 표(대분류·중분류·개발 방향·중점 관리·반영 스위치·순서·삭제, 빠른 추가 4종, 최대 30행) |
| 2단계 | 개발 채널(web/app/ios) · 폴더 구조 미리보기 · 인증(공통·웹 / 앱 전용) · 개발 순서 5단계와 시험 결과 |
| 3단계 | 승인 요청 전 확인(빠진 내용 · 비밀값 · 승인할 수 있는 관리자 수) |
| 오른쪽 | 생성 프롬프트 미리보기(입력이 멈추고 0.5초 뒤 갱신) · 비밀값 안내 띠 · 프롬프트 복사(3단계에서는 초안 저장·승인 요청(ADM)도) · 버전 목록. 1280px 미만에서는 아래로 내려감 |

**동작 규칙**
- 미리보기·저장·승인 요청이 같은 조립기 `common/prj/promptBuilder.js`를 씀
- 승인된(`LOCKED`) 버전은 바꾸지 않음. 고쳐 저장하면 다음 버전 초안, 반려(`REJECTED`)된 버전은 같은 버전에서 다시 초안
- 승인 뒤 기본정보나 코드 이름이 바뀌어 지금 내용과 승인본이 다르면 안내(`changedYn`)
- 승인 요청 중에는 입력 잠금. 요청 취소는 요청한 직원이나 직원 관리자만(`PRJ_E_0014`)
- 시험 통과는 앞 순위가 모두 통과해야 하고 증빙 10자 이상. 앞 순위가 통과가 아니게 되거나 통과 기준이 바뀌면 그 순위부터 다시 대기. 시험 결과는 승인 상태와 관계없이 기록
- 비밀값·개인정보로 보이는 내용(`common/prj/secretGuard.js`)은 미리보기에서 가리고 복사·저장·승인 요청을 막음. 모양으로 찾는 방식이라 모두 잡지는 못한다고 화면에 안내
- 환경 변수는 이름만(`PRJ_E_0013`)
- 저장하지 않은 내용이 있으면 이동 전에 확인

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_PRJ_AIP_WIZ_010100` | `Web/Dawon/src/pages/user/prj/W_Dawon_PRJ_AIP_WIZ_010100.jsx` |
| API 호출 | – | `Web/Dawon/src/api/W_Dawon_PRJ_AIP_WIZ_010100.api.js` |
| BE | `W_Dawon_PRJ_AIP_WIZ_010100` | – |
| Route | `Route_W_Dawon_PRJ_AIP_WIZ_010100` | `backend/src/routes/web/user/dawon/prj/Route_W_Dawon_PRJ_AIP_WIZ_010100.js` |
| Service | `Service_W_Dawon_PRJ_AIP_WIZ_010100` | `backend/src/services/web/user/dawon/prj/Service_W_Dawon_PRJ_AIP_WIZ_010100.js` |
| Query 파일 | `Query_W_Dawon_PRJ_AIP_WIZ_010100` | `backend/src/queries/web/user/dawon/prj/Query_W_Dawon_PRJ_AIP_WIZ_010100.js` |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000001` | 프로젝트 선택 목록 (종료 제외) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000002` | 공통 코드 (이 화면이 쓰는 그룹) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000003` | 프로젝트 상세 (발주처는 있는지만) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000004` | 업무 분류 목록 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000005` | 우선순위·시험 상태 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000006` | 프롬프트 버전 목록 (본문 제외, 마지막 처리 사유) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000007` | 프로젝트 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000008` | 개념·기술·인증 저장 (버전 +1) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000009` | 업무 분류 비우기 (논리 삭제, 이어서 _000010 으로 다시 채움) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000010` | 업무 분류 저장 (같은 순서의 행은 다시 씀) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000011` | 우선순위 이름·통과 기준 저장 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000012` | 최신 프롬프트 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000013` | 새 버전 초안 등록 (승인된 버전 다음) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000014` | 초안 본문 갱신 (반려된 건은 다시 초안) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000015` | 승인 요청 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000016` | 승인 요청 취소 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000017` | 승인 이력 등록 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000018` | 승인할 수 있는 직원 관리자 (본인 제외) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000019` | 승인 요청 알림 등록 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000020` | 시험 결과 저장 |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000021` | 통과 표시 되돌리기 (통과 기준이 바뀌었거나 앞 순위가 통과가 아닐 때, 증빙은 남김) |
| Query | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000022` | 버전 본문 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`. 오류 문구는 `TB_MESSAGE_MASTER`에서 읽고 메시지 코드를 `data.detailCd`로 내려 줍니다.

### 3.1 `GET /api/web/dawon/prj/aip/wiz/010100/init` — 프로젝트 선택 목록·코드·승인할 관리자 수

| 구분 | 내용 |
|---|---|
| 요청 | – |
| 응답 `data` | `projects[]`, `codes[]`, `approverCnt` |
| 처리 순서 | `_000001`·`_000002`·`_000018` |

### 3.2 `GET /api/web/dawon/prj/aip/wiz/010100?prjId=` — 프로젝트 한 건

| 구분 | 내용 |
|---|---|
| 요청 | `prjId` |
| 응답 `data` | `project`, `domains[]`, `gates[]`, `versions[]`, `changedYn`, `promptCn`, `folder`, `missing[]` |
| 처리 순서 | `_000003`~`_000006`, 승인본이면 `_000022` |

### 3.3 `POST /api/web/dawon/prj/aip/wiz/010100/preview` — 미리보기 (저장하지 않음)

| 구분 | 내용 |
|---|---|
| 요청 | `prj{}`, `domains[]`, `gates[5]` |
| 응답 `data` | `promptCn`, `folder`, `missing[]`, `findings[]`(입력 칸 이름과 종류만, 찾은 값은 돌려주지 않음) |
| 처리 순서 | `_000002` |

### 3.4 `PUT /api/web/dawon/prj/aip/wiz/010100` — 초안 저장

| 구분 | 내용 |
|---|---|
| 요청 | 위 항목 + `prjId`, `versionNo` |
| 응답 `data` | `versionNo`, `verNo` |
| 처리 순서 | `_000007` 잠금 → `_000012` → `_000008` → `_000009` → `_000010`×n → `_000011`·`_000021`(바뀐 순위) → `_000013` 또는 `_000014` |

### 3.5 `PUT /api/web/dawon/prj/aip/wiz/010100/request` — 승인 요청

| 구분 | 내용 |
|---|---|
| 요청 | `prjId`, `versionNo` |
| 응답 `data` | `verNo`, `approverCnt` |
| 처리 순서 | 잠금 → 빠진 내용·비밀값 확인 → `_000015` → `_000017` → `_000018`·`_000019` |

### 3.6 `PUT /api/web/dawon/prj/aip/wiz/010100/request/cancel` — 승인 요청 취소

| 구분 | 내용 |
|---|---|
| 요청 | `prjId`, `versionNo` |
| 응답 `data` | `prjId` |
| 처리 순서 | 잠금 → `_000016` → `_000017` |

### 3.7 `PUT /api/web/dawon/prj/aip/wiz/010100/gate` — 시험 결과 기록

| 구분 | 내용 |
|---|---|
| 요청 | `prjId`, `gateSeq`, `utStsCd`, `evidenceCn` |
| 응답 `data` | `gates[]` |
| 처리 순서 | `_000007` 잠금 → `_000005` → `_000020` → `_000021` |

### 3.8 `GET /api/web/dawon/prj/aip/wiz/010100/version?promptId=` — 저장된 버전 본문

| 구분 | 내용 |
|---|---|
| 요청 | `promptId` |
| 응답 `data` | `verNo`, `promptStsCd`, `promptCn` |
| 처리 순서 | `_000022` |

## 4. 연관 테이블

| 테이블 | 사용 |
|---|---|
| `TB_PRJ` | SELECT, UPDATE |
| `TB_PRJ_DOMAIN` | SELECT, INSERT, UPDATE |
| `TB_PRJ_GATE` | SELECT, UPDATE |
| `TB_PRJ_PROMPT` | SELECT, INSERT, UPDATE |
| `TB_PRJ_APPR` | SELECT, INSERT |
| `TB_NOTICE_MSG` | INSERT |
| `TB_USER` | SELECT |
| `TB_COMM_CODE_GRP`·`TB_COMM_CODE_DTL` | SELECT |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | 시점 |
|---|---|---|---|
| 발신(BE) | `notice:new` | 다른 직원 관리자 `user:{USER_ID}` | 승인 요청 커밋 후 |
- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | 화면·API 개발 완료 (D-50~D-52) | Claude Code |
| 2027-01-01 | 수정 | 요청서에 맞춤(D-54): 프로젝트 선택·단계 바로가기를 왼쪽 메뉴로, DB 표시·초안 저장·승인 요청(ADM)을 상단 바로 옮김. 3단계에 버튼 3개, 안내 띠 문구와 Antigravity AI 안내, 표 제목 "프롬프트 반영" — Frontend만, 신규 채번 없음 | Claude Code |
