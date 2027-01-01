# A_Dawon_HOM_TRM_LST_040000 (약관 조회)

> 대응 WEB 일반 사용자: `W_Dawon_HOM_TRM_LST_040000` · 대응 WEB 관리자: `W_Dawon_HOM_TRM_LST_540000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP (`PGM_AREA_CD = USER`) |
| 분류 | 홈페이지(`HOM`) > 약관(`TRM`) > 목록(`LST`) |
| 일련번호 | `040000` (Root 04) |
| 상위 화면 | 없음 |
| 진입 | 홈 아래쪽과 내 정보의 "약관 조회" |
| 접근 권한 | 누구나 (로그인 불필요) |
| 목적 | 약관 4종의 현재 본문과 지난 버전을 조회 |
| 화면 경로 | `/android/dawon/hom/trm/lst/040000` |
| 근거 | 결정 D-56·D-61, `docs/Design/15_COMMON_POLICY.md` §2 |

**개발 상태**: 명세만 작성했습니다. 코드는 APP 단계(9단계)에서 만듭니다.

**화면 구성 (390×844)**
- 약관 종류 목록 → 누르면 본문. 본문 위에 버전 선택, 표는 가로로 밀어서 봅니다.

**동작 규칙**
- 시행 중인 버전은 게시한 것 가운데 시행일이 된 가장 최근 버전입니다. 시행 예정과 지난 버전도 볼 수 있습니다.
- **초안은 `TERMS_DRAFT_VISIBLE=true`인 서버(개발 PC)에서만** "초안" 표시와 함께 보입니다. 운영에서는 "게시를 준비하고 있습니다"로 보입니다.
- 게시한 뒤 원본 파일이 바뀌면(해시 불일치) 그 버전을 보여 주지 않습니다. 회원이 동의한 내용과 달라질 수 있기 때문입니다.
- 서버는 제목·문단·목록·표 태그만 남기고 속성은 모두 지웁니다(칸 합치기 제외).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_HOM_TRM_LST_040000` | `App/Dawon/android/frontend/src/pages/hom/A_Dawon_HOM_TRM_LST_040000.tsx`, `App/Dawon/android/frontend/src/api/A_Dawon_HOM_TRM_LST_040000.api.ts` |
| BE | `A_Dawon_HOM_TRM_LST_040000` | – |
| Route | `Route_A_Dawon_HOM_TRM_LST_040000` | `App/Dawon/android/router/hom/Route_A_Dawon_HOM_TRM_LST_040000.js` |
| REST API | `RestApi_A_Dawon_HOM_TRM_LST_040000` | `App/Dawon/android/restAPI/hom/RestApi_A_Dawon_HOM_TRM_LST_040000.js` |
| Service | `Service_A_Dawon_HOM_TRM_LST_040000` | `App/Dawon/android/service/hom/Service_A_Dawon_HOM_TRM_LST_040000.js` |
| Query 파일 | `Query_A_Dawon_HOM_TRM_LST_040000` | `App/Dawon/android/Query/hom/Query_A_Dawon_HOM_TRM_LST_040000.js` |
| Query | `Query_A_Dawon_HOM_TRM_LST_040000_000001` | 약관 버전 전체 (종류·버전·상태·시행일·원본 파일) |

## 3. 입출력 스펙

- **공개 API**입니다. `requireAuth`·`requirePgmAuth`를 적용하지 않고, 요청 한도는 IP당 1분 120회입니다.
- 저장 폴더와 파일 해시는 응답에 넣지 않습니다.

### 3.1 `GET /api/android/dawon/hom/trm/lst/040000` — 약관 종류와 버전

- Response `types[]`: `termsTypeCd`, `termsTypeNm`, `versions[]`(`termsVer`, `statusCd`, `effectDt`)
- `statusCd`: `CURRENT` 시행 중 / `UPCOMING` 시행 예정 / `PAST` 지난 버전 / `DRAFT` 초안

### 3.2 `GET …/view?termsTypeCd=&termsVer=` — 본문

- Response `termsTypeCd`, `termsVer`, `statusCd`, `effectDt`, `html`. 없거나 볼 수 없는 버전은 `4040` `HOM_E_0001`

### 3.3 `GET …/file?termsTypeCd=&termsVer=` — 워드 원본

- 파일(`docx`)을 그대로 내려 줍니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_TERMS` | SELECT | 약관 버전 (56번) |
| `TB_COMM_CODE_DTL` | SELECT | `TERMS_TYPE` 이름 |
| `TB_MESSAGE_MASTER` | SELECT | `HOM_E_0001`·`COM_E_0003` |

## 5. 소켓 이벤트 / R2 처리

- 소켓 없음.
- R2 사용 안 함. 워드 원본은 `C:\GongGanDaWon_Storage\gonggandawon\Provision\{종류}`에서 서버가 읽습니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | D-61: 신규 채번·명세 작성 (코드는 APP 단계) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_HOM_TRM_LST_040000` | Claude Code |
| 2027-01-01 | 개발 | BE(API 3개)와 화면 개발 완료. 본문은 HTML을 실행하지 않고 글과 표로 바꿔 그림(`lib/htmlBlocks.ts`). 워드 원본 내려받기 버튼은 앱에 두지 않음 (D-72) | Claude Code |
