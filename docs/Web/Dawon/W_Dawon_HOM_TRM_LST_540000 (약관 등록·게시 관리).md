# W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리)

> 대응 WEB 일반 사용자: `W_Dawon_HOM_TRM_LST_040000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 관리자 (`PGM_AREA_CD = ADMIN`) |
| 분류 | 홈페이지(`HOM`) > 약관(`TRM`) > 목록(`LST`) |
| 일련번호 | `540000` (Root 54) |
| 상위 화면 | 없음 |
| 진입 | 직원 메뉴 "홈페이지 관리 → 약관 → 약관 등록·게시 관리" |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (공간다원 직원 관리자) |
| 목적 | 새 약관 버전을 올리고 시행일을 정해 게시 |
| 화면 경로 | `/web/admin/dawon/hom/trm/lst/540000` |
| 근거 | 결정 D-56·D-61, `docs/Design/15_COMMON_POLICY.md` §2 |

**개발 상태**: 2027-01-01 개발 완료 (D-66).

**화면 구성**
- 종류별 버전 표(버전 / 상태 / 시행일 / 동의한 회원 수), "새 버전 올리기", 초안 미리보기, "게시"

**동작 규칙**
- 새 버전은 워드 파일(`docx`, 20MB 이하)로 올리고 초안으로 저장합니다. 파일명은 서버가 `공간다원_{종류}_v{버전}.docx`로 정하며 같은 버전은 다시 올릴 수 없습니다.
- 게시할 때 시행일과 파일 해시를 확정합니다. 시행일은 **게시한 날부터 7일 뒤 이후**(회원에게 불리하거나 중요한 변경은 30일 뒤 이후)여야 합니다. 처음 게시하는 버전은 당일도 됩니다.
- 본문에 "초안"이나 "게시할 때 정함"이 남아 있으면 게시할 수 없습니다.
- 게시한 버전은 고치거나 지울 수 없습니다. 바꾸려면 새 버전을 올립니다.
- 게시는 사유 10~500자가 필요하고 다른 직원 관리자에게 알립니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_HOM_TRM_LST_540000` | `Web/Dawon/src/pages/admin/hom/W_Dawon_HOM_TRM_LST_540000.jsx`, `Web/Dawon/src/api/W_Dawon_HOM_TRM_LST_540000.api.js` |
| BE | `W_Dawon_HOM_TRM_LST_540000` | – |
| Route | `Route_W_Dawon_HOM_TRM_LST_540000` | `backend/src/routes/web/admin/dawon/hom/Route_W_Dawon_HOM_TRM_LST_540000.js` |
| Service | `Service_W_Dawon_HOM_TRM_LST_540000` | `backend/src/services/web/admin/dawon/hom/Service_W_Dawon_HOM_TRM_LST_540000.js` |
| Query 파일 | `Query_W_Dawon_HOM_TRM_LST_540000` | `backend/src/queries/web/admin/dawon/hom/Query_W_Dawon_HOM_TRM_LST_540000.js` |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000001` | 약관 버전 전체 (그 버전에 동의한 회원 수) |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000002` | 같은 종류의 버전 잠금 조회 (올리기·게시를 한 줄로 세움, FOR UPDATE) |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000003` | 새 버전 초안 등록 |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000004` | 게시 (시행일·파일 해시 확정) |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000005` | 다른 직원 관리자 목록 (변경 알림 대상) |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000006` | 변경 알림 등록 |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000007` | 약관 한 건 (2027-01-01 추가) |
| Query | `Query_W_Dawon_HOM_TRM_LST_540000_000008` | 초안 파일을 바꾼 기록 (수정자·일시) (2027-01-01 추가) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/hom/trm/lst/540000` — 약관 버전 목록

- Response `list[]`: `termsId`, `termsTypeCd`, `termsVer`, `termsStsCd`, `effectDt`, `agreeCnt`, `modDt`

### 3.2 `POST …` — 새 버전 올리기 (`multipart/form-data`)

- Request `termsTypeCd`, `termsVer`, `file`, `reasonCn`. 처리: 내용으로 워드 형식 확인 → 중복 버전 확인 → 파일 저장 → `_000003` → 알림

### 3.3 `PUT …/publish` — 게시

- Request `termsId`, `effectDt`, `reasonCn`. 처리: `_000002` 잠금 → 게시 조건 확인 → `_000004`(해시 저장) → `_000005`·`_000006` 알림 → 커밋 → `notice:new`

### 3.4 개발 반영 (D-66)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/13_SYS_AUTH_SITE.md` §8.

| Method | 경로 | 요청 | 비고 |
|---|---|---|---|
| GET | `…/540000` | – | `types[]{ termsTypeNm, versions[]{ termsId, termsVer, statusCd, effectDt, agreeCnt, modDt, modUserNm } }` |
| GET | `…/540000/view?termsId=` | – | 본문 `html`, 초안이면 `todoWords[]`(남은 글자)·`firstYn`·`minEffectDt`·`minMajorEffectDt` |
| GET | `…/540000/file?termsId=` | – | 워드 원본 |
| PUT | `…/540000/file` | multipart `termsId`·`modDt`·`reasonCn`·`file` | **초안 파일 바꾸기** |
| PUT | `…/540000/publish` | `termsId`·`modDt`·`effectDt`·`majorYn`·`reasonCn` | 게시 |

- **초안은 파일을 바꿀 수 있습니다.** 이전 파일은 같은 폴더의 `Old`에 일시를 붙여 남깁니다. 게시한 버전은 파일도 행도 바꿀 수 없습니다(`HOM_E_0018`).
- 같은 버전(`HOM_E_0017`), 게시한 버전보다 낮은 버전(`HOM_E_0021`), 등록되지 않은 같은 이름의 파일이 폴더에 있는 경우(`HOM_E_0023`)는 올리지 못합니다.
- 시행일은 마지막 게시본의 시행일보다 뒤여야 합니다(`HOM_E_0020`). 화면은 "법무 확인을 마쳤고 본문의 시행일이 같다"는 확인을 받은 뒤 게시합니다.
- 초안에 이미 동의한 회원이 있으면 게시 창에 인원을 알립니다. 내용이 바뀌었으면 새 버전으로 올립니다.
- 초안을 지우는 기능은 없습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_TERMS` | SELECT, INSERT, UPDATE | 게시한 행은 바꾸지 않음 |
| `TB_USER_AGREE` | SELECT | 버전별 동의 회원 수 |
| `TB_USER` | SELECT | 알림 대상 |
| `TB_NOTICE_MSG` | INSERT | 다른 직원 관리자 알림 |

## 5. 소켓 이벤트 / R2 처리

- 발신(BE) `notice:new` → 다른 직원 관리자 `user:{USER_ID}`, 커밋 뒤.
- R2 사용 안 함. 워드 원본은 `C:\GongGanDaWon_Storage\gonggandawon\Provision\{종류}`에서 서버가 읽습니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | D-61: 신규 채번·명세 작성 (코드는 7단계) | Claude Code |
| 2027-01-01 | 수정 | D-66: Frontend·Backend 개발 완료 (API 6개 — 본문·원본·초안 파일 바꾸기 3개 신규, Query `_000007`·`_000008` 신규) | Claude Code |
