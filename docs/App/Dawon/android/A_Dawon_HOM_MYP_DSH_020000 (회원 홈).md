# A_Dawon_HOM_MYP_DSH_020000 (회원 홈)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> APP 화면 · 대응 WEB 일반 사용자 `W_Dawon_HOM_MYP_DSH_020000` · 대응 관리자 `W_Dawon_HOM_MYP_DSH_520000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 홈페이지(`HOM`) > 회원 홈(`MYP`) > 대시보드(`DSH`) |
| 일련번호 | `020000` (Root 02 / Child 00) |
| 상위 화면 | – |
| 진입 | 공간다원 앱 메뉴 "공간다원" → "내 홈" (로그인 후) |
| 화면 경로 | `/android/dawon/hom/myp/dsh/020000` |
| 접근 권한 | `requireAuth` + `requirePgmAuth` (일반 회원·직원·플랫폼 거래처 모두 기본 허용) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §3·§4·§6 (결정 D-23·D-25), `13_SYS_AUTH_SITE.md` §3 |
| 목적 | 로그인한 회원에게 공간톡 요약(오늘 일정·안 읽은 대화·받은 요청), 공간다원 플랫폼 바로가기, 대상별 공지를 보여 줌 |

**화면 구성**
- 인사 카드 "OOO님, 반가워요" + 회원 구분 칩(직원이면 "직원 전용 홈" 바로가기, 배지 `#3D2B1F`)
- 공간톡 요약 카드 3장: 오늘 내 일정(→ `*_TSK_CAL_LST_040000`) · 안 읽은 대화방(→ `*_CHT_ROM_LST_010000`) · 받은 요청(친구 요청 + 수락 대기 소속, → `*_MBR_FRD_LST_030000`·`*_MBR_INV_LST_020100`)
- 공간다원 플랫폼 바로가기(카드 그리드, "앱 열기" / "앱 링크 받기" → 공간다원 홈)
- 공지 목록(고정 우선, 직원이면 직원 공지 포함)

**동작 규칙**
- 다른 플랫폼 4종은 별도 시스템이라 이용 여부를 조회하지 않습니다. 공간톡 데이터만 요약합니다.
- 요약 숫자는 각 화면의 규칙과 같은 조건(운영 중 방, 퇴장하지 않은 방, `ACCEPTED`·`REQUESTED` 기준)으로 셉니다.
- 회원 구분이 `STAFF`면 직원 공지까지 보여 주고, 아니면 전체·회원 공지만 보여 줍니다.
- 색상·폰트는 고정 7색과 Pretendard만 씁니다(`DESIGN_SYSTEM.md` §8).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_HOM_MYP_DSH_020000` | `App/Dawon/android/frontend/src/pages/hom/A_Dawon_HOM_MYP_DSH_020000.tsx` |
| BE | `A_Dawon_HOM_MYP_DSH_020000` | – |
| Route | `Route_A_Dawon_HOM_MYP_DSH_020000` | `App/Dawon/android/router/hom/Route_A_Dawon_HOM_MYP_DSH_020000.js` |
| REST API | `RestApi_A_Dawon_HOM_MYP_DSH_020000` | `App/Dawon/android/restAPI/hom/RestApi_A_Dawon_HOM_MYP_DSH_020000.js` |
| Service | `Service_A_Dawon_HOM_MYP_DSH_020000` | `App/Dawon/android/service/hom/Service_A_Dawon_HOM_MYP_DSH_020000.js` |
| Query 파일 | `Query_A_Dawon_HOM_MYP_DSH_020000` | `App/Dawon/android/Query/hom/Query_A_Dawon_HOM_MYP_DSH_020000.js` |
| Query | `Query_A_Dawon_HOM_MYP_DSH_020000_000001` | 내 정보 (이름·대화명·회원 구분) |
| Query | `Query_A_Dawon_HOM_MYP_DSH_020000_000002` | 대상별 공지 (게시 중, 고정 우선 최근 20건) |
| Query | `Query_A_Dawon_HOM_MYP_DSH_020000_000003` | 플랫폼 바로가기 (노출, 순서) |
| Query | `Query_A_Dawon_HOM_MYP_DSH_020000_000004` | 오늘 내 일정 수와 내가 완료한 수 (달력의 "내 일정"과 같은 조건) |
| Query | `Query_A_Dawon_HOM_MYP_DSH_020000_000005` | 안 읽은 대화방 수 (대화방 목록과 같은 조건, 내가 차단한 1:1 방 제외) |
| Query | `Query_A_Dawon_HOM_MYP_DSH_020000_000006` | 받은 요청 수 (친구 요청·그룹 가입 요청, 친구 메뉴 배지와 같은 조건) |

## 3. 입출력 스펙

- 공통 응답 `{ success, code, message, data }`. 입력 오류 `4000`, 권한 `4030`, 없음 `4040`, 상태 충돌·한도 `4090`(상세 코드 포함)

### 3.1 `GET /api/android/dawon/hom/myp/dsh/020000` — 회원 홈

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.user` | `userNm`, `userTypeCd` |  |  |  |
| `data.summary` | `todayTaskCnt`, `todayDoneCnt`, `unreadRoomCnt`, `friendReqCnt`, `joinReqCnt` | number |  |  |
| `data.platforms[]` | `platformId`, `platformNm`, `iconNm`, `summaryCn`, `playStoreUrl`, `webUrl` |  |  |  |
| `data.notices[]` | `homNoticeId`, `noticeTargetCd`, `noticeTitle`, `noticeCn`, `pinYn`, `postStartDt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` → `_000002`(회원 구분으로 대상 결정) → `_000003`~`_000006` (트랜잭션 없음)

### 3.99 개발 결과 (2027-01-02, 9-4단계) — 위 내용과 다르면 이것이 기준

- **화면**: 화면 이름은 "내 홈"이고 내 정보 탭에서 엽니다. 오늘 내 일정 · 안 읽은 대화방 · 받은 요청을 한 줄씩 보이고, 누르면 그 탭으로 돌아갑니다. 공지는 제목을 누르면 펼쳐집니다. 새 소식이 오면 1초 모아 다시 읽습니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_HOM_MYP_DSH_020000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 1개: `GET /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT | 이름·구분 |
| `TB_HOM_NOTICE` | SELECT |  |
| `TB_HOM_PLATFORM` | SELECT |  |
| `TB_TASK_MBR`, `TB_TASK_ITEM` | SELECT | 오늘 일정 |
| `TB_CHAT_ROOM_MBR`, `TB_CHAT_ROOM` | SELECT | 안 읽은 방 |
| `TB_USER_FRIEND`, `TB_MEMBER_GROUP`, `TB_DLV_COMPANY_MBR`, `TB_DLV_PARTNER_MBR` | SELECT | 받은 요청 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 수신 `notice:new`·`friend:requested`·`message:new`(공통 소켓 연결) → 요약 카드 재조회(1초 디바운스). 이 화면이 직접 채널에 입장하지는 않습니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | APP 화면 최초 작성 (공간다원 홈페이지, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_HOM_MYP_DSH_020000` → `A_Dawon_HOM_MYP_DSH_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `App/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/App/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | D-65: 앱을 개발할 때 `W_Dawon_HOM_MYP_DSH_020000`의 D-65 내용과 `12_GONGGAN_HOMEPAGE.md` §10을 따름 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_HOM_MYP_DSH_020000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-4단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
