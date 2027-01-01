# A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈)

> APP 화면 · 대응 WEB 일반 사용자 `W_Dawon_HOM_STF_DSH_030000` · 대응 관리자 `W_Dawon_HOM_STF_DSH_530000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP / 직원 전용 (`PGM_AREA_CD = STAFF`, D-29 — 공간다원 직원만, `PROGRAM_LIST.md` §4.14) |
| 분류 | 홈페이지(`HOM`) > 직원 전용(`STF`) > 대시보드(`DSH`) |
| 일련번호 | `030000` (Root 03 / Child 00) |
| 상위 화면 | – |
| 진입 | 회원 홈의 "직원 전용 홈" (공간다원 직원만 보임) |
| 화면 경로 | `/android/dawon/hom/stf/dsh/030000` |
| 접근 권한 | `requireAuth` + `requirePgmAuth` (초기 권한 `STAFF`만 허용) + Service에서 `USER_TYPE_CD='STAFF'` 재확인(`4030`) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §3·§4·§6 (결정 D-23·D-25), `13_SYS_AUTH_SITE.md` §3 |
| 목적 | 공간다원 직원에게 운영 지표(회원·가입, 앱 링크 문자, 키 만료, 권한 미지정 화면)와 직원 공지, 관리 메뉴 바로가기를 제공 |

**화면 구성**
- 상단 "직원 전용" 배지(배경 `#3D2B1F`, 흰 글자, 11px 600, pill)
- KPI 카드 4장: 회원 구분별 회원 수·오늘 가입 · 최근 7일 앱 링크 발송(실패·차단 포함) · 만료 임박 키(30일 `#D99B52` / 7일·만료 `#FF5A5F`) · 권한 미지정 화면
- 관리 메뉴 카드: 화면 권한(`W_Dawon_SYS_PGM_MNG_510000`) · 회원별 권한(`W_Dawon_SYS_PGM_MNG_510100`) · 사이트·키(`W_Dawon_SYS_SIT_MNG_520000`) · 문자 발송 현황(`W_Dawon_HOM_STF_DSH_530000`) — APP은 "PC에서 열기" 안내
- 직원 공지 목록

**동작 규칙**
- 키 값·암호문은 조회하지 않고 건수만 셉니다.
- 화면이 보일 때 60초 폴링으로 갱신합니다.
- 관리 메뉴 카드는 로그인 응답 `pgmAuth[]`에 있는 화면만 보여 줍니다(관리자 화면은 `USER_ROLE_CD='ADMIN'`도 필요).
- 색상·폰트는 고정 7색과 Pretendard만 씁니다(`DESIGN_SYSTEM.md` §8).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_HOM_STF_DSH_030000` | `App/Dawon/android/frontend/src/pages/hom/A_Dawon_HOM_STF_DSH_030000.tsx` |
| BE | `A_Dawon_HOM_STF_DSH_030000` | – |
| Route | `Route_A_Dawon_HOM_STF_DSH_030000` | `App/Dawon/android/router/hom/Route_A_Dawon_HOM_STF_DSH_030000.js` |
| REST API | `RestApi_A_Dawon_HOM_STF_DSH_030000` | `App/Dawon/android/restAPI/hom/RestApi_A_Dawon_HOM_STF_DSH_030000.js` |
| Service | `Service_A_Dawon_HOM_STF_DSH_030000` | `App/Dawon/android/service/hom/Service_A_Dawon_HOM_STF_DSH_030000.js` |
| Query 파일 | `Query_A_Dawon_HOM_STF_DSH_030000` | `App/Dawon/android/Query/hom/Query_A_Dawon_HOM_STF_DSH_030000.js` |
| Query | `Query_A_Dawon_HOM_STF_DSH_030000_000001` | 회원 구분별 회원 수·오늘 가입 수 (ACTIVE) |
| Query | `Query_A_Dawon_HOM_STF_DSH_030000_000002` | 최근 7일 앱 링크 문자 집계 (일자·결과) |
| Query | `Query_A_Dawon_HOM_STF_DSH_030000_000003` | 만료 임박·만료 키 건수 (30·7일, 값 미조회) |
| Query | `Query_A_Dawon_HOM_STF_DSH_030000_000004` | 직원 공지 (게시 중) |
| Query | `Query_A_Dawon_HOM_STF_DSH_030000_000005` | 권한 미지정 화면 수 (ACTIVE FE) |

## 3. 입출력 스펙

- 공통 응답 `{ success, code, message, data }`. 입력 오류 `4000`, 권한 `4030`, 없음 `4040`, 상태 충돌·한도 `4090`(상세 코드 포함)

### 3.1 `GET /api/android/dawon/hom/stf/dsh/030000?baseDt=` — 직원 전용 홈

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `baseDt` | string | N | 기본 오늘 (KST) |
| Response `data.members` | `byType[]{ userTypeCd, cnt }`, `todayJoinCnt` |  |  |  |
| `data.sms` | `days[]{ dt, sentCnt, failedCnt, blockedCnt }` |  |  |  |
| `data.keys` | `expire30Cnt`, `expire7Cnt`, `expiredCnt` | number |  |  |
| `data` | `unassignedPgmCnt`, `notices[]` |  |  |  |

**처리 순서 (Service)**
1. `USER_TYPE_CD='STAFF'` 확인 → `_000001`~`_000005`

### 3.99 개발 결과 (2027-01-02, 9-4단계) — 위 내용과 다르면 이것이 기준

- **화면**: 직원에게만 메뉴가 보입니다. 회원 수, 최근 7일 앱 링크 문자, 키 만료, 권한을 정하지 않은 화면 수와 직원 공지를 카드로 보입니다. 관리 작업은 PC에서 합니다. 화면을 보는 동안 60초마다 다시 읽습니다. 회원 구분 이름은 공통 코드에서 읽어 `userTypeNm`으로 내려 줍니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_HOM_STF_DSH_030000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 1개: `GET /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT | 구분별 건수 |
| `TB_HOM_SMS_LOG` | SELECT | 집계만 |
| `TB_SITE_KEY` | SELECT | 건수만, 암호문 미조회 |
| `TB_HOM_NOTICE` | SELECT | `STAFF` 대상 |
| `TB_PGM_MGMT`, `TB_PGM_AUTH` | SELECT | 미지정 화면 수 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓을 쓰지 않습니다(60초 폴링).

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | APP 화면 최초 작성 (공간다원 홈페이지, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_HOM_STF_DSH_030000` → `A_Dawon_HOM_STF_DSH_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `App/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/App/Dawon/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품(D-29): 영역 `PGM_AREA_CD` USER → STAFF(직원 전용), 직원 전용 목록 `PROGRAM_LIST.md` §4.14 등록 | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_HOM_STF_DSH_030000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-4단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
