# W_Dawon_MBR_NTC_LST_050000 (알림함)

> 대응 APP: `A_Dawon_MBR_NTC_LST_050000` · 대응 WEB 관리자: `W_Dawon_MBR_NTC_LST_550000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 알림(`NTC`) > 목록(`LST`) |
| 일련번호 | `050000` (Root 05) |
| 상위 화면 | 없음 |
| 진입 | 헤더·직원 상단 바의 종 모양 알림(`components/common/NoticeBell.jsx`), 직원 메뉴 "현황 → 알림 → 알림함" |
| 접근 권한 | 로그인한 모든 회원·직원 |
| 목적 | 다른 기능이 남긴 알림을 모아 보고, 읽음으로 표시하거나 관련 화면으로 이동 |
| 화면 경로 | `/web/dawon/mbr/ntc/lst/050000` |
| 근거 | 결정 D-60 (`docs/Design/README.md`), 일정 `docs/Design/16_DEV_SCHEDULE.md` 1단계 |

**화면 구성**
- 폭 720px. 제목, 안내("최근 90일 동안 받은 알림입니다"), 탭(전체 / 안 읽음 n), 유형 선택, "모두 읽음"
- 카드: 유형 칩, 제목, 내용, 일시, "읽음"(안 읽은 알림만), "바로 가기". 안 읽은 알림은 왼쪽 4px `--color-primary` 바 + "안 읽음" 글자
- 공간다원 직원은 직원 레이아웃, 그 밖의 회원은 일반 레이아웃에서 같은 화면을 씁니다(대화 화면과 같은 방식)

**동작 규칙**
- "바로 가기"는 알림에 이동 화면(`LINK_PGM_ID`)이 있고 **그 화면을 쓸 권한이 있을 때만** 보입니다. 누르면 읽음으로 바꾸고 이동합니다.
- 새 알림이 오면 목록을 바로 다시 받습니다. 알림함 밖에서는 종 모양 알림 아래에 제목을 6초 동안 보여 줍니다.
- 90일이 지난 알림은 보이지 않습니다. 실제 삭제는 3단계의 기록 삭제 배치에서 합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_NTC_LST_050000` | `Web/Dawon/src/pages/user/mbr/W_Dawon_MBR_NTC_LST_050000.jsx`, `Web/Dawon/src/api/W_Dawon_MBR_NTC_LST_050000.api.js` |
| BE | `W_Dawon_MBR_NTC_LST_050000` | – |
| Route | `Route_W_Dawon_MBR_NTC_LST_050000` | `backend/src/routes/web/user/dawon/mbr/Route_W_Dawon_MBR_NTC_LST_050000.js` |
| Service | `Service_W_Dawon_MBR_NTC_LST_050000` | `backend/src/services/web/user/dawon/mbr/Service_W_Dawon_MBR_NTC_LST_050000.js` |
| Query 파일 | `Query_W_Dawon_MBR_NTC_LST_050000` | `backend/src/queries/web/user/dawon/mbr/Query_W_Dawon_MBR_NTC_LST_050000.js` |
| Query | `Query_W_Dawon_MBR_NTC_LST_050000_000001` | 알림 목록 (본인, 최근 90일, 안 읽음·유형, 최신순, 페이징) |
| Query | `Query_W_Dawon_MBR_NTC_LST_050000_000002` | 알림 건수 |
| Query | `Query_W_Dawon_MBR_NTC_LST_050000_000003` | 안 읽은 알림 수 (종 모양 배지) |
| Query | `Query_W_Dawon_MBR_NTC_LST_050000_000004` | 한 건 읽음 (본인) |
| Query | `Query_W_Dawon_MBR_NTC_LST_050000_000005` | 모두 읽음 (본인) |
| Query | `Query_W_Dawon_MBR_NTC_LST_050000_000006` | 내 알림인지 확인 |
| 공통 인프라 | `components/common/NoticeBell.jsx`, `components/common/noticeStore.js` | 종 모양 알림과 안 읽은 수(화면과 함께 씀). `/count`를 공통 인프라가 부름 |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}`, `requireAuth` + `requirePgmAuth`. 본인(`RCV_USER_ID`) 알림만, **최근 90일**만 다룹니다. 응답은 저장하지 않습니다(`no-store`).
- `REF_ID`에는 회원번호나 세션 번호가 들어 있을 수 있어 응답에 넣지 않습니다. 일정 알림만 예외로 업무ID를 `taskId`로 내려 주고, "바로 가기"가 그 일정을 바로 엽니다(2027-01-01, D-63).

### 3.1 `GET /api/web/dawon/mbr/ntc/lst/050000` — 알림 목록

| 구분 | 필드 | 설명 |
|---|---|---|
| Request | `unreadOnlyYn`, `noticeTypeCd`, `page`, `size`(20·50·100) | 안 읽음만, 유형, 쪽 |
| Response | `totalCnt`, `unreadCnt`, `types[]` | 조건 건수, 안 읽은 수, 유형 목록(`NOTICE_TYPE`, 배송 제외) |
|  | `list[]`: `noticeId`, `noticeTypeCd`, `noticeTypeNm`, `noticeTitle`, `noticeCn`, `linkPgmId`, `taskId`(일정 알림만), `readYn`, `regDt` | 유형 이름은 공통 `common/code.js`에서 읽음 |

### 3.2 `GET …/count` — 안 읽은 수

- Response `{ unreadCnt }`. 종 모양 알림 배지가 씁니다.

### 3.3 `PUT …/read` — 한 건 읽음

- Request `{ noticeId }`. 내 알림이 아니면 `4040` `MBR_E_0001`. 이미 읽은 알림도 성공합니다. Response `{ unreadCnt }`

### 3.4 `PUT …/read-all` — 모두 읽음

- Response `{ unreadCnt }`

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
| 2027-01-01 | 신규 | D-60: 신규 채번·Frontend·Backend 개발 완료 (API 4개, Query 6개), 종 모양 알림과 실시간 알림 연결 | Claude Code |
| 2027-01-01 | 수정 | D-63: 일정 알림의 "바로 가기"가 해당 일정을 바로 엶 (`taskId` 추가) | Claude Code |
