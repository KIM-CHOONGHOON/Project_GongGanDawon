# W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_HOM_STF_DSH_030000` · 대응 관리자 `W_Dawon_HOM_STF_DSH_530000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 직원 전용 (`PGM_AREA_CD = STAFF`, D-29 — 공간다원 직원만, `PROGRAM_LIST.md` §4.14) |
| 분류 | 홈페이지(`HOM`) > 직원 전용(`STF`) > 대시보드(`DSH`) |
| 일련번호 | `030000` (Root 03 / Child 00) |
| 상위 화면 | – |
| 진입 | 헤더 "직원 전용" 배지 메뉴 (공간다원 직원만 보임), 직원 사이드바 "현황 > 홈", 왼쪽 위 로고 |
| 화면 경로 | `/web/dawon/hom/stf/dsh/030000` |
| 접근 권한 | `requireAuth` + `requirePgmAuth` (초기 권한 `STAFF`만 허용) + Service에서 `USER_TYPE_CD='STAFF'` 재확인(`4030`) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §3·§4·§6 (결정 D-23·D-25), `13_SYS_AUTH_SITE.md` §3 |
| 목적 | 공간다원 직원에게 운영 지표(회원·가입, 앱 링크 문자, 키 만료, 권한 미지정 화면)와 직원 공지, 관리 메뉴 바로가기를 제공 |

**화면 구성** (2026-12-25 사이드바형으로 변경 — Stitch 시안, 공통 레이아웃 `WebAdminLayout`)
- 레이아웃(공통 인프라): 왼쪽 사이드바 240px(왼쪽 위 공간다원 로고 전체 32px + "직원 전용" 배지, 배경 `#3D2B1F`·흰 글자·11px 600·pill) + 상단 바 64px(화면 제목 · "관리자"/"직원" 배지 · 이름 · 로그아웃)
- 사이드바 메뉴: 대분류 → 중분류 → 화면 3단계(현황 / 회원 / 인증·로그인 / 대화방 / 업무·일정 / 배송 / 홈페이지 / 시스템, 화면 37개 + 홈). 데이터는 공통 `layouts/staffMenu.js` 하나. 지금 화면의 대분류만 펼침, 대분류 옆 화면 수 배지
- KPI 카드 4장(상단 4px 바 + 28px 숫자): 회원 현황(구분별·오늘 가입, `#3D2B1F`) · 앱 링크 문자 최근 7일(발송 `#10B981`·실패 `#D99B52`·차단 `#FF5A5F` 막대, `#D99B52`) · 만료 임박 키(30일 이내 `#D99B52` / 7일 이내·만료 `#FF5A5F`, `#FF5A5F`) · 권한 미지정 화면(관리자면 "화면 권한 관리로 이동" 링크, `#3D2B1F`). 1280px 미만은 한 줄에 2장
- 바로가기: 같은 메뉴 데이터로 대분류 카드(아이콘·이름·중분류 칩·"n개 화면", `repeat(auto-fill, minmax(240px, 1fr))`). 칩은 그 중분류 첫 화면으로 이동. 관리자 권한이 없으면 "관리 메뉴는 관리자 권한이 있는 직원만 볼 수 있습니다" 카드
- 직원 공지 목록(제목·게시일, 고정 공지는 핀 아이콘 `#D99B52`). 없으면 공간톡 심볼 96px + "등록된 직원 공지가 없습니다"
- 오른쪽 아래 "60초마다 자동 갱신 · 마지막 갱신 hh:mm"(`serverDt`)
- APP은 관리 메뉴 대신 "PC에서 열기" 안내

**동작 규칙**
- 키 값·암호문은 조회하지 않고 건수만 셉니다.
- 화면이 보일 때 60초 폴링으로 갱신합니다(탭이 숨으면 쉬고, 다시 보이면 바로 갱신).
- 사이드바·바로가기는 로그인 응답 `pgmAuth[]`에 있는 화면만 보여 줍니다. 관리자 영역 화면은 `USER_ROLE_CD='ADMIN'`도 필요합니다(STAFF 구분 권한에는 관리자 화면도 ALLOW라 역할로 한 번 더 거릅니다).
- 화면 가드(`router/StaffGuard.jsx`): 로그인 전이면 "로그인이 필요합니다" + 로그인 버튼(돌아올 곳 = 이 화면), 직원이 아니면 안내만. 안내도 로고가 있는 헤더 안에 보입니다. 실제 차단은 BE가 합니다.
- 응답 `4030`이면 "공간다원 직원만 볼 수 있는 화면입니다", 그 밖의 오류는 이전 값을 두고 오류 문구만 보입니다.
- 색상·폰트는 고정 7색과 Pretendard만 씁니다(`DESIGN_SYSTEM.md` §8).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_HOM_STF_DSH_030000` | `Web/Dawon/src/pages/user/hom/W_Dawon_HOM_STF_DSH_030000.jsx` |
| BE | `W_Dawon_HOM_STF_DSH_030000` | – |
| API 호출 | – | `Web/Dawon/src/api/W_Dawon_HOM_STF_DSH_030000.api.js` |
| Route | `Route_W_Dawon_HOM_STF_DSH_030000` | `backend/src/routes/web/user/dawon/hom/Route_W_Dawon_HOM_STF_DSH_030000.js` |
| Service | `Service_W_Dawon_HOM_STF_DSH_030000` | `backend/src/services/web/user/dawon/hom/Service_W_Dawon_HOM_STF_DSH_030000.js` |
| Query 파일 | `Query_W_Dawon_HOM_STF_DSH_030000` | `backend/src/queries/web/user/dawon/hom/Query_W_Dawon_HOM_STF_DSH_030000.js` |
| Query | `Query_W_Dawon_HOM_STF_DSH_030000_000001` | 회원 구분별 회원 수·오늘 가입 수 (ACTIVE) |
| Query | `Query_W_Dawon_HOM_STF_DSH_030000_000002` | 최근 7일 앱 링크 문자 집계 (일자·결과) |
| Query | `Query_W_Dawon_HOM_STF_DSH_030000_000003` | 만료 임박·만료 키 건수 (30·7일, 값 미조회) |
| Query | `Query_W_Dawon_HOM_STF_DSH_030000_000004` | 직원 공지 (게시 중) |
| Query | `Query_W_Dawon_HOM_STF_DSH_030000_000005` | 권한 미지정 화면 수 (ACTIVE FE) |

## 3. 입출력 스펙

- 공통 응답 `{ success, code, message, data }`. 입력 오류 `4000`, 권한 `4030`, 없음 `4040`, 상태 충돌·한도 `4090`(상세 코드 포함)

### 3.1 `GET /api/web/dawon/hom/stf/dsh/030000?baseDt=` — 직원 전용 홈

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `baseDt` | string | N | 기본 오늘 (KST) |
| Response `data.members` | `byType[]{ userTypeCd, cnt }`, `todayJoinCnt` |  |  |  |
| `data.sms` | `days[]{ dt, sentCnt, failedCnt, blockedCnt }` |  |  |  |
| `data.keys` | `expire30Cnt`, `expire7Cnt`, `expiredCnt` | number |  | 지금 시각 기준. 30일 이내 건수는 7일 이내를 포함. 만료 = `EXPIRED` 또는 `ACTIVE`인데 만료일이 지남. `REVOKED`·삭제 제외 |
| `data` | `unassignedPgmCnt`, `notices[]{ homNoticeId, noticeTitle, postStartDt, pinYn }` |  |  | 공지는 `STAFF` 대상·게시 중, 고정 우선 최근 10건, 본문 제외 |
| `data` | `baseDt`, `serverDt` | string |  | 기준일, 응답 시각(KST) — 2026-12-25 추가 |

- `members.byType`은 `GENERAL`·`STAFF`·`PLATFORM_PARTNER` 3종을 항상 돌려줍니다(없으면 0). `sms.days`는 기준일까지 7일을 오래된 날부터 0을 채워 돌려줍니다.
- `baseDt` 형식 오류·없는 날짜·미래면 `4000`. 응답은 `Cache-Control: no-store`.
- 오류: 비로그인 `4010`, 화면 권한 없음 `4030`(`PGM_FORBIDDEN`), 직원 아님 `4030`(`STAFF_ONLY`)

**처리 순서 (Service)**
1. Route: `requireAuth` → `requirePgmAuth('W_Dawon_HOM_STF_DSH_030000')`(공통 인프라, DENY 우선·행 없으면 `4030`) → `baseDt` 확인
2. Service: `USER_TYPE_CD='STAFF'` 확인 → `_000001`~`_000005` 동시 조회(조회만이라 트랜잭션 없음) → 빈 날짜·구분 채움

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
| 2026-12-21 | 신규 | WEB 일반 사용자 화면 최초 작성 (공간다원 홈페이지, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_HOM_STF_DSH_030000` → `W_Dawon_HOM_STF_DSH_030000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품(D-29): 영역 `PGM_AREA_CD` USER → STAFF(직원 전용), 직원 전용 목록 `PROGRAM_LIST.md` §4.14 등록 | Claude Code |
| 2026-12-25 | 개발 | Frontend·Backend 개발(Stitch 시안 반영): 화면 구성을 사이드바형(대분류·중분류·화면 3단계 메뉴)으로 변경, 바로가기를 메뉴 데이터로 생성, 응답 `baseDt`·`serverDt` 추가, 키 건수 정의 명시. 공통 인프라 `requirePgmAuth`(backend `common/auth.js`), `layouts/staffMenu.js`, `router/StaffGuard.jsx` 신규, `WebAdminLayout` 3단계 메뉴·로그아웃, 관리자 미개발 경로 "준비 중". Query `_000001`~`_000005` 구현(신규 채번 없음) | Claude Code |
| 2026-12-25 | 수정 | 공간톡 상황 심볼 적용(D-30, `DESIGN_SYSTEM.md` §5.2): 권한 없음(`4030`) 화면을 안돼 심볼(`symbol="noWay"`)로 — Frontend만, 신규 채번 없음 | Claude Code |
| 2027-01-01 | 수정 | 메뉴 데이터에 "프로젝트 관리"가 추가되어 바로가기에 표시, 직원 화면 색 적용(D-50·D-51) — 화면 파일 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | D-65: 직원 공지 제목을 누르면 내용이 펼쳐짐(`notices[].noticeCn` 추가) | Claude Code |
