# W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록)

> WEB 직원 전용 화면 · 프로젝트 관리(`PRJ`) · APP·회원 화면 대응 없음

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **직원 전용** (`PGM_AREA_CD = STAFF`) |
| 분류 | 프로젝트(`PRJ`) > 기본정보(`INF`) > 목록(`LST`) |
| 일련번호 | `010000` |
| 상위 화면 | – |
| 진입 | 사이드바 "프로젝트 관리" |
| 화면 경로 | `/web/dawon/prj/inf/lst/010000` |
| 접근 권한 | 공간다원 직원(`USER_TYPE_CD = 'STAFF'`) |
| 근거 설계서 | `docs/Design/14_PRJ_MANAGEMENT.md` (D-50~D-52) |
| 목적 | 공간다원이 기획·개발·유지보수하는 플랫폼을 한 표로 보고 마법사와 기본정보로 이동 |

**화면 구성**

| 영역 | 구성 |
|---|---|
| 검색 바 | 이름·Git 스코프, 유형, 진행 상태, 프롬프트 상태 |
| 표 | 프로젝트(마법사 링크) · Git 스코프 · 유형 · 진행 상태 · 담당자 · 프롬프트 버전과 상태 · 시험 통과(통과/전체, 실패 건수) · 마지막 수정 · 기본정보 링크 |
| 빈 목록 | 공간톡 대표 심볼 + "프로젝트 등록" (예시 데이터를 넣지 않음) |

**동작 규칙**
- 진행 → 보류 → 종료 순, 마지막 수정이 최근인 것 먼저
- 프로젝트는 삭제하지 않고 진행 상태 "종료"로 바꿈

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_PRJ_INF_LST_010000` | `Web/Dawon/src/pages/user/prj/W_Dawon_PRJ_INF_LST_010000.jsx` |
| API 호출 | – | `Web/Dawon/src/api/W_Dawon_PRJ_INF_LST_010000.api.js` |
| BE | `W_Dawon_PRJ_INF_LST_010000` | – |
| Route | `Route_W_Dawon_PRJ_INF_LST_010000` | `backend/src/routes/web/user/dawon/prj/Route_W_Dawon_PRJ_INF_LST_010000.js` |
| Service | `Service_W_Dawon_PRJ_INF_LST_010000` | `backend/src/services/web/user/dawon/prj/Service_W_Dawon_PRJ_INF_LST_010000.js` |
| Query 파일 | `Query_W_Dawon_PRJ_INF_LST_010000` | `backend/src/queries/web/user/dawon/prj/Query_W_Dawon_PRJ_INF_LST_010000.js` |
| Query | `Query_W_Dawon_PRJ_INF_LST_010000_000001` | 프로젝트 목록 (최신 프롬프트 버전·상태, 시험 통과 수) |
| Query | `Query_W_Dawon_PRJ_INF_LST_010000_000002` | 프로젝트 건수 |
| Query | `Query_W_Dawon_PRJ_INF_LST_010000_000003` | 공통 코드 (이 화면이 쓰는 그룹) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`. 응답 `{ success, code, message, data }`. 오류 문구는 `TB_MESSAGE_MASTER`에서 읽고 메시지 코드를 `data.detailCd`로 내려 줍니다.

### 3.1 `GET /api/web/dawon/prj/inf/lst/010000` — 프로젝트 목록 (검색·페이징)

| 구분 | 내용 |
|---|---|
| 요청 | `keyword`, `prjTypeCd`, `prjStsCd`, `promptStsCd`, `page`, `size`(20/50/100) |
| 응답 `data` | `list[]`(`prjId`, `prjCd`, `prjNm`, `prjTypeCd`, `prjStsCd`, `pmUserNm`, `verNo`, `promptStsCd`, `gateCnt`, `passedCnt`, `critCnt`, `modDt`), `totalCnt`, `codes[]` |
| 처리 순서 | `_000001`·`_000002`·`_000003` |

## 4. 연관 테이블

| 테이블 | 사용 |
|---|---|
| `TB_PRJ` | SELECT |
| `TB_PRJ_PROMPT` | SELECT (최신 버전) |
| `TB_PRJ_GATE` | SELECT (통과·실패 수) |
| `TB_USER` | SELECT (담당자 이름) |
| `TB_COMM_CODE_GRP`·`TB_COMM_CODE_DTL` | SELECT |

## 5. 소켓 이벤트 / R2 처리

- 소켓을 쓰지 않습니다.
- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | 화면·API 개발 완료 (D-50~D-52) | Claude Code |
