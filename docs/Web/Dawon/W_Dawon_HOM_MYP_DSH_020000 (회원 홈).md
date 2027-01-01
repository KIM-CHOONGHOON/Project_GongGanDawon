# W_Dawon_HOM_MYP_DSH_020000 (회원 홈)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_HOM_MYP_DSH_020000` · 대응 관리자 `W_Dawon_HOM_MYP_DSH_520000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 홈페이지(`HOM`) > 회원 홈(`MYP`) > 대시보드(`DSH`) |
| 일련번호 | `020000` (Root 02 / Child 00) |
| 상위 화면 | – |
| 진입 | `gonggandawon.kr` 로그인 직후 첫 화면, 헤더 "내 홈" |
| 화면 경로 | `/web/dawon/hom/myp/dsh/020000` |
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
| FE | `W_Dawon_HOM_MYP_DSH_020000` | `Web/Dawon/src/pages/user/hom/W_Dawon_HOM_MYP_DSH_020000.jsx` |
| BE | `W_Dawon_HOM_MYP_DSH_020000` | – |
| Route | `Route_W_Dawon_HOM_MYP_DSH_020000` | `backend/src/routes/web/user/dawon/hom/Route_W_Dawon_HOM_MYP_DSH_020000.js` |
| Service | `Service_W_Dawon_HOM_MYP_DSH_020000` | `backend/src/services/web/user/dawon/hom/Service_W_Dawon_HOM_MYP_DSH_020000.js` |
| Query 파일 | `Query_W_Dawon_HOM_MYP_DSH_020000` | `backend/src/queries/web/user/dawon/hom/Query_W_Dawon_HOM_MYP_DSH_020000.js` |
| Query | `Query_W_Dawon_HOM_MYP_DSH_020000_000001` | 내 정보 (이름·대화명·회원 구분) |
| Query | `Query_W_Dawon_HOM_MYP_DSH_020000_000002` | 대상별 공지 (게시 중, 고정 우선 최근 20건) |
| Query | `Query_W_Dawon_HOM_MYP_DSH_020000_000003` | 플랫폼 바로가기 (노출, 순서) |
| Query | `Query_W_Dawon_HOM_MYP_DSH_020000_000004` | 오늘 내 일정 수와 내가 완료한 수 (달력의 "내 일정"과 같은 조건) |
| Query | `Query_W_Dawon_HOM_MYP_DSH_020000_000005` | 안 읽은 대화방 수 (대화방 목록과 같은 조건, 내가 차단한 1:1 방 제외) |
| Query | `Query_W_Dawon_HOM_MYP_DSH_020000_000006` | 받은 요청 수 (친구 요청·그룹 가입 요청, 친구 메뉴 배지와 같은 조건) |

## 3. 입출력 스펙

- 공통 응답 `{ success, code, message, data }`. 입력 오류 `4000`, 권한 `4030`, 없음 `4040`, 상태 충돌·한도 `4090`(상세 코드 포함)

### 3.1 `GET /api/web/dawon/hom/myp/dsh/020000` — 회원 홈

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.user` | `userNm`, `userTypeCd` |  |  |  |
| `data.summary` | `todayTaskCnt`, `todayDoneCnt`, `unreadRoomCnt`, `friendReqCnt`, `joinReqCnt` | number |  |  |
| `data.platforms[]` | `platformId`, `platformNm`, `iconNm`, `summaryCn`, `playStoreUrl`, `webUrl` |  |  |  |
| `data.notices[]` | `homNoticeId`, `noticeTargetCd`, `noticeTitle`, `noticeCn`, `pinYn`, `postStartDt` |  |  |  |

**처리 순서 (Service)**
1. `_000001` → `_000002`(회원 구분으로 대상 결정) → `_000003`~`_000006` (트랜잭션 없음)

### 3.2 개발 반영 (D-65)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/12_GONGGAN_HOMEPAGE.md` §10.

- **받은 요청**은 친구 요청과 그룹 가입 요청만 셉니다(업체·거래처는 배송 분리 D-53으로 제외). 세 숫자는 달력의 "내 일정", 대화방 목록, 친구 메뉴 배지와 같은 조건을 씁니다.
- `data.user`에 `nickNm`·`userTypeNm`, `data.platforms[]`에 `logoYn`·`qrYn`·`imgVer`, `data.notices[]`에 `noticeTargetNm`을 더했습니다. 공지는 제목을 누르면 내용이 펼쳐집니다.
- 직원도 회원 레이아웃으로 봅니다("직원 전용 홈으로" 링크 표시). 공간다원 홈에서 로그인한 회원은 이 화면으로 옵니다.
- 새 메시지·일정·친구·그룹 이벤트를 받으면 1초 모았다가 한 번 다시 읽습니다.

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
| 2026-12-21 | 신규 | WEB 일반 사용자 화면 최초 작성 (공간다원 홈페이지, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_HOM_MYP_DSH_020000` → `W_Dawon_HOM_MYP_DSH_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | D-65: Frontend·Backend 개발 완료 (API 1개, Query `_000001`~`_000006`). 업체·거래처 요청 제외, 공지 내용 펼침 | Claude Code |
