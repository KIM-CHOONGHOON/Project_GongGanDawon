# W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리)

> WEB 관리자 전용 화면 · 대응 APP·WEB 일반 사용자 없음 (관리자 전용 운영 화면, `PROJECT_GUIDE.md` §5.3)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 관리자 (`PGM_AREA_CD = ADMIN`) |
| 분류 | 시스템(`SYS`) > 심볼(`SYM`) > 관리(`MNG`) |
| 일련번호 | `530000` (Root 53) |
| 상위 화면 | 없음 |
| 진입 | 직원 메뉴 `WebAdminLayout` 사이드바 "시스템 관리 → 디자인 → 공간톡 심볼 관리" (`layouts/staffMenu.js`) |
| 화면 경로 | `/web/admin/dawon/sys/sym/mng/530000` |
| 접근 권한 | `requireAuth` + `requireAdmin`(`USER_ROLE_CD='ADMIN'` + `USER_TYPE_CD='STAFF'`) + `requirePgmAuth` (화면 권한 `TB_PGM_AUTH`는 `STAFF`만) + Service 직원 재확인 |
| 근거 | `DESIGN_SYSTEM.md` §5·§5.2, 결정 D-30(상황 심볼 3종)·D-31(심볼 관리 테이블·화면) |
| 목적 | 빈 목록·준비 중·권한 없음 화면에 보이는 **공간톡 심볼**(대표 言·무언·무화면·안돼, 이후 추가분)을 DB(`TB_SYMBOL`)에 등록하고, 이름·의미·쓰는 상황·대체 문구·문구 색·사용 여부를 고치거나 이미지를 교체 |

**화면 구성**
- 상단: 제목, 설명, "새 심볼" 기본 버튼
- 왼쪽(300px): 심볼 카드 목록 — 썸네일 56px, 이름, 코드, 사용·중지 칩. 선택 카드는 왼쪽 4px `#D99B52` 바 + `#FFF8EE` 배경
- 오른쪽 카드: 이미지 미리보기 160px(크림 배경), 파일 선택(PNG·WEBP, 10MB 이하), 편집 항목(코드·이름·그림 글자·대체 문구·의미·쓰는 상황·안내 문구 색·정렬·사용 여부), "등록" / "정보 저장" / "이미지 교체"
- 하단 위험 영역(대표 심볼 제외): "삭제" 위험 버튼
- 모든 변경은 사유 입력 모달(`ReasonModal`, 10~500자)

**동작 규칙**
- 심볼 코드는 영문 대문자로 시작하는 대문자·숫자·밑줄 2~30자이며 등록 후 바꿀 수 없습니다(화면이 코드로 부르기 때문). 삭제된 심볼의 코드도 다시 쓰지 않습니다.
- **대표 심볼 `DEFAULT`는 삭제·사용 중지할 수 없습니다**(공개 경로의 대체 이미지).
- 사용 중지·삭제한 심볼 코드를 화면이 부르면 공개 경로가 대표 심볼을 대신 전달합니다.
- 이미지는 서버가 실제 내용으로 형식을 확인(PNG·WEBP, 가로·세로 64~8000px)하고, 원본은 그대로 보관, 웹용은 **가장자리와 이어진 바깥 흰 배경만 투명 + 256×256 PNG**로 만듭니다(공통 `common/symbol.js`). 교체하면 `IMG_VER` +1.
- 화면 반영: 공통 `EmptyState`가 `/api/common/dawon/symbol/{SYMBOL_CD}`(버전 없이 5분 캐시)를 부르므로 교체 후 최대 5분 안에 반영. 서버를 못 쓰면 `public/brand/` 고정 파일로 대신 표시.
- 심볼 이미지는 다시 칠하지 않습니다(고유 색은 이미지 안에서만, `DESIGN_SYSTEM.md` §1).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_SYS_SYM_MNG_530000` | `Web/Dawon/src/pages/admin/sys/W_Dawon_SYS_SYM_MNG_530000.jsx` (+ `.module.css`), `Web/Dawon/src/api/W_Dawon_SYS_SYM_MNG_530000.api.js` |
| BE | `W_Dawon_SYS_SYM_MNG_530000` | – |
| Route | `Route_W_Dawon_SYS_SYM_MNG_530000` | `backend/src/routes/web/admin/dawon/sys/Route_W_Dawon_SYS_SYM_MNG_530000.js` |
| Service | `Service_W_Dawon_SYS_SYM_MNG_530000` | `backend/src/services/web/admin/dawon/sys/Service_W_Dawon_SYS_SYM_MNG_530000.js` |
| Query 파일 | `Query_W_Dawon_SYS_SYM_MNG_530000` | `backend/src/queries/web/admin/dawon/sys/Query_W_Dawon_SYS_SYM_MNG_530000.js` |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000001` | 심볼 목록 (삭제 제외, 사용 중지 포함, 순서) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000002` | 심볼 코드 중복 확인 (삭제 행 포함) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000003` | 심볼 등록 |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000004` | 심볼 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000005` | 심볼 정보 수정 (코드 제외) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000006` | 이미지 정보 갱신 (갱신 번호 +1) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000007` | 심볼 삭제 (논리 삭제·사용 중지) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000008` | 직원 관리자 목록 (변경 알림 대상, 본인 제외) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000009` | 직원 관리자 알림 등록 (변경 내용·사유) |
| Query | `Query_W_Dawon_SYS_SYM_MNG_530000_000010` | 미리보기 이미지 파일 조회 |
| 공통 인프라 | `common/symbol.js` | 공개 이미지 경로 `GET /api/common/dawon/symbol/:symbolCd`, 이미지 형식 확인·가공·저장 (특정 화면 ID 가 아님) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`. 직원 관리자가 아니면 `4030`(`ADMIN_ONLY`·`STAFF_ONLY`), 비로그인 `4010`
- 변경 API는 `reasonCn` 10~500자 필수(`4000`)

### 3.1 `GET /api/web/admin/dawon/sys/sym/mng/530000` — 심볼 목록

| 구분 | 필드 | 설명 |
|---|---|---|
| Response `data.list[]` | `symbolId`, `symbolCd`, `symbolNm`, `symbolTxt` | ID·코드·이름·그림 글자 |
|  | `meaningCn`, `useSituCn`, `altTxt`, `toneCd` | 의미·쓰는 상황·대체 문구·문구 색(`NORMAL`/`ALERT`) |
|  | `orgFileNm`, `hasImage`, `imgVer` | 원본 파일명(확장자 포함)·이미지 유무·이미지 버전. **저장 폴더 경로는 응답하지 않음** |
|  | `sortOrd`, `useYn`, `protectedYn`, `modUserNm`, `modDt` | 정렬·사용·대표 보호 여부·최종 수정자 이름·일시 |

### 3.2 `GET …/image?symbolId=&v=` — 미리보기 이미지

- 웹용 가공본 PNG(사용 중지 포함, 삭제 제외), `Cache-Control: private, max-age=60`. 없으면 `4040`
- 화면은 로그인이 필요해 공통 `http.blob()`으로 받아 Blob URL 로 표시

### 3.3 `POST …` — 심볼 등록 (`multipart/form-data`)

| 구분 | 필드 | 필수 | 설명 |
|---|---|---|---|
| Request | `symbolCd` | Y | `^[A-Z][A-Z0-9_]{1,29}$` (소문자는 대문자로 바꿈) |
|  | `symbolNm` (50) · `meaningCn` (200) · `useSituCn` (500) · `altTxt` (50) | Y |  |
|  | `symbolTxt` (20) | N |  |
|  | `toneCd` · `sortOrd` (0~9999) · `useYn` | N | 기본 `NORMAL` · 0 · `Y` |
|  | `image` (파일 1개, 10MB) | Y | PNG·WEBP, 실제 내용으로 확인 — 아니면 `4000` `BAD_IMAGE`, 크기 초과 `4000` `BAD_UPLOAD` |
|  | `reasonCn` | Y |  |
| Response | `symbolId`, `symbolCd` |  |  |

**처리 순서 (Service, 단일 트랜잭션)**: ① `_000002` 중복(`4090` `DUP_CODE`) ② 채번(`TB_SYMBOL`, `SY`+8) → `_000003` ③ `common/symbol.js` 로 원본·웹용 파일 저장(`{SYMBOL_ID}_ORG.{확장자}`, `{SYMBOL_ID}_WEB.png`) → `_000006` ④ `_000008`·`_000009` 다른 직원 관리자 알림(사유)

### 3.4 `PUT …` — 심볼 정보 수정 (JSON)

- Request: `symbolId` + 3.3의 편집 항목(코드 제외) + `reasonCn`. 처리: `_000004` 잠금(`4040`) → 대표 심볼 사용 중지 `4090` `PROTECTED` → `_000005` → 알림

### 3.5 `PUT …/image` — 이미지 교체 (`multipart/form-data`)

- Request: `symbolId`, `reasonCn`, `image`. 처리: `_000004` → 파일 저장(같은 이름 교체, 다른 확장자 원본은 지움) → `_000006`(버전 +1) → 알림. Response `{ symbolId, symbolCd, imgVer }`

### 3.6 `PUT …/delete` — 심볼 삭제 (JSON)

- Request: `symbolId`, `reasonCn`. 처리: `_000004` → 대표 심볼 `4090` `PROTECTED` → `_000007`(논리 삭제·사용 중지, 파일은 보관) → 알림

### 3.7 공통 공개 경로 `GET /api/common/dawon/symbol/{SYMBOL_CD}` (공통 인프라, 참고)

- 공개(로그인 불필요). 사용 중이고 삭제되지 않은 심볼의 웹용 PNG, 없거나 중지·삭제면 `DEFAULT`, 그것도 없으면 404. `?v=` 가 있으면 하루, 없으면 5분 캐시. `X-Content-Type-Options: nosniff`

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_SYMBOL` | SELECT, INSERT, UPDATE | 46종째 테이블(2026-12-25). PK `SY`+8, 코드 유니크 |
| `TB_USER` | SELECT | 직원 관리자 목록, 수정자 이름 |
| `TB_NOTICE_MSG` | INSERT | 다른 직원 관리자 알림 (`NOTICE_TYPE_CD='SYSTEM'`, `LINK_PGM_ID` = 이 화면) |
| `TB_COMM_CODE_DTL` | – | `SYMBOL_TONE`(`CG000059`: `NORMAL`·`ALERT`) |

## 5. 소켓 이벤트 / R2 처리

- 소켓 없음(관리자 화면). 변경 알림은 커밋 뒤 다른 직원 관리자에게 `notice:new`로 보냅니다(2027-01-01, D-60).
- R2 사용 안 함. 이미지는 저장소 밖 `C:\GongGanDaWon_Storage\gonggandawon\Article\Symbol\{SYMBOL_ID}\`(`STORAGE_ROOT` 안)에 두고 서버가 읽어 전달합니다(`PROJECT_GUIDE.md` §8.6).

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-25 | 신규 | 신규 채번·최초 작성·Frontend·Backend 개발 완료 (결정 D-31): 테이블 `TB_SYMBOL`, API 6개, Query `_000001`~`_000010`, 공통 인프라 `common/symbol.js`(공개 이미지 경로·이미지 가공)·`api/http.js` 파일 업로드·Blob 지원, 초기 심볼 4종 | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 등록·수정·교체·삭제 알림을 다른 직원 관리자에게 커밋 뒤 `notice:new`로 발신. API·Query 변경 없음 | Claude Code |
| 2027-01-02 | 수정 | 올린 이미지의 한글 파일 이름(`ORG_FILE_NM`)이 깨져 저장되던 문제 수정 (등록·이미지 교체, Service만). 시험 `test-int/07_admin_auth.test.mjs` | Claude Code |
