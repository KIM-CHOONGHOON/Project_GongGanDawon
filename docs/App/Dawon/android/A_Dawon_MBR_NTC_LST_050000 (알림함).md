# A_Dawon_MBR_NTC_LST_050000 (알림함)

> 대응 WEB 일반 사용자: `W_Dawon_MBR_NTC_LST_050000` · 대응 WEB 관리자: `W_Dawon_MBR_NTC_LST_550000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 알림(`NTC`) > 목록(`LST`) |
| 일련번호 | `050000` (Root 05) |
| 상위 화면 | 없음 |
| 진입 | 각 화면 상단의 종 모양 알림 |
| 접근 권한 | 로그인한 모든 회원·직원 |
| 목적 | 받은 알림을 모아 보고, 읽음으로 표시하거나 관련 화면으로 이동 |
| 화면 경로 | `/android/dawon/mbr/ntc/lst/050000` |
| 근거 | 결정 D-60 (`docs/Design/README.md`), 일정 `docs/Design/16_DEV_SCHEDULE.md` 1단계 |

**개발 상태**: 2027-01-02 개발 완료(§3.99).

**화면 구성 (390×844)**
- 상단: 제목 "알림함", "모두 읽음". 탭 전체 / 안 읽음, 유형 선택
- 카드 1열. 카드를 누르면 읽음으로 바꾸고 관련 화면으로 이동(이동 화면이 없거나 권한이 없으면 읽음만)
- 빈 목록은 무언 심볼

**동작 규칙**
- WEB 화면과 같습니다. 이동 화면은 WEB ID(`W_…`)로 저장되므로 같은 번호의 APP 화면(`A_…`)으로 바꿔 찾고, 없으면 "바로 가기"를 숨깁니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_MBR_NTC_LST_050000` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_NTC_LST_050000.tsx`, `App/Dawon/android/frontend/src/api/A_Dawon_MBR_NTC_LST_050000.api.ts` |
| BE | `A_Dawon_MBR_NTC_LST_050000` | – |
| Route | `Route_A_Dawon_MBR_NTC_LST_050000` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_NTC_LST_050000.js` |
| REST API | `RestApi_A_Dawon_MBR_NTC_LST_050000` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_NTC_LST_050000.js` |
| Service | `Service_A_Dawon_MBR_NTC_LST_050000` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_NTC_LST_050000.js` |
| Query 파일 | `Query_A_Dawon_MBR_NTC_LST_050000` | `App/Dawon/android/Query/mbr/Query_A_Dawon_MBR_NTC_LST_050000.js` |
| Query | `Query_A_Dawon_MBR_NTC_LST_050000_000001` | 알림 목록 (본인, 최근 90일, 안 읽음·유형, 최신순, 페이징) |
| Query | `Query_A_Dawon_MBR_NTC_LST_050000_000002` | 알림 건수 |
| Query | `Query_A_Dawon_MBR_NTC_LST_050000_000003` | 안 읽은 알림 수 (종 모양 배지) |
| Query | `Query_A_Dawon_MBR_NTC_LST_050000_000004` | 한 건 읽음 (본인) |
| Query | `Query_A_Dawon_MBR_NTC_LST_050000_000005` | 모두 읽음 (본인) |
| Query | `Query_A_Dawon_MBR_NTC_LST_050000_000006` | 내 알림인지 확인 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`, `requireAuth` + `requirePgmAuth`. 본인(`RCV_USER_ID`) 알림만, **최근 90일**만 다룹니다. 응답은 저장하지 않습니다(`no-store`).
- `REF_ID`에는 회원번호나 세션 번호가 들어 있을 수 있어 응답에 넣지 않습니다.

### 3.1 `GET /api/android/dawon/mbr/ntc/lst/050000` — 알림 목록

| 구분 | 필드 | 설명 |
|---|---|---|
| Request | `unreadOnlyYn`, `noticeTypeCd`, `page`, `size`(20·50·100) | 안 읽음만, 유형, 쪽 |
| Response | `totalCnt`, `unreadCnt`, `types[]` | 조건 건수, 안 읽은 수, 유형 목록(`NOTICE_TYPE`, 배송 제외) |
|  | `list[]`: `noticeId`, `noticeTypeCd`, `noticeTypeNm`, `noticeTitle`, `noticeCn`, `linkPgmId`, `readYn`, `regDt` | 유형 이름은 공통 `common/code.js`에서 읽음 |

### 3.2 `GET …/count` — 안 읽은 수

- Response `{ unreadCnt }`. 종 모양 알림 배지가 씁니다.

### 3.3 `PUT …/read` — 한 건 읽음

- Request `{ noticeId }`. 내 알림이 아니면 `4040` `MBR_E_0001`. 이미 읽은 알림도 성공합니다. Response `{ unreadCnt }`

### 3.4 `PUT …/read-all` — 모두 읽음

- Response `{ unreadCnt }`

### 3.99 개발 결과 (2027-01-02, 9-4단계) — 위 내용과 다르면 이것이 기준

- **화면**: 아래 탭 네 화면의 오른쪽 위 종에서 엽니다. 종에는 안 읽은 수가 보이고, 새 알림이 오면 제목을 잠깐 띄웁니다(알림함을 보고 있을 때는 목록만 바뀜). 전체 / 안 읽음으로 나누고 종류는 아래 창에서 고릅니다. 20건씩 이어 읽습니다. 누르면 읽음으로 바뀌고 관련 화면으로 가며, 관리자 화면 알림은 "PC의 관리자 화면에서 볼 수 있습니다"라고 안내합니다. 이동 규칙은 `lib/links.ts`에만 둡니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_NTC_LST_050000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 4개: `GET /` · `GET /count` · `PUT /read` · `PUT /read-all`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_NOTICE_MSG` | SELECT, UPDATE | 본인 행만, 최근 90일 |
| `TB_COMM_CODE_DTL` | SELECT | `NOTICE_TYPE` 이름 (공통 `common/code.js`) |
| `TB_MESSAGE_MASTER` | SELECT | `MBR_E_0001`·`MBR_I_0001`·`COM_E_0003` |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | payload | 시점 |
|---|---|---|---|---|
| 수신 | `notice:new` | `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 알림을 저장한 BE가 커밋 뒤 발신. 목록과 배지를 다시 읽음 |
| 발신(BE) | `notice:read` | `user:{USER_ID}` | `{ unreadCnt }` | 읽음 처리 커밋 뒤. 다른 탭·기기의 배지를 맞춤 |

- R2 사용 안 함.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | D-60: 신규 채번·명세 작성 (코드는 APP 단계) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_NTC_LST_050000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-4단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
| 2027-01-02 | 수정 | 종 모양 배지(공통 `NoticeBell`)를 오른쪽 기준으로 맞춤 — 두 자리 숫자부터 화면 밖으로 잘리던 것 | Claude Code |
