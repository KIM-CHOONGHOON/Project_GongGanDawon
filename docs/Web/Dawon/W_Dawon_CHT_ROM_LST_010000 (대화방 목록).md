# W_Dawon_CHT_ROM_LST_010000 (대화방 목록)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_CHT_ROM_LST_010000` · 대응 관리자 `W_Dawon_CHT_ROM_LST_510000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 목록(`LST`) |
| 일련번호 | `010000` (Root 01) |
| 대응 APP | `A_Dawon_CHT_ROM_LST_010000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_CHT_ROM_LST_510000` |
| 하위 화면 | `W_Dawon_CHT_ROM_REG_010100` 대화방 개설 |
| 화면 경로 | `/web/dawon/cht/rom/lst/010000` |
| 접근 권한 | 로그인 사용자 — 자신이 참여 중인 대화방만 |
| 목적 | 참여 중인 1:1·N:N 대화방을 최근 메시지 순으로 보여 주고, 선택한 대화방을 같은 화면 우측에 표시 |

**화면 구성 (2단 레이아웃)**

| 영역 | 구성 |
|---|---|
| 공통 헤더 | 로고, 글로벌 메뉴(멤버 / **대화** / 업무), 알림 벨, 프로필 |
| 좌측 대화방 목록 패널 (360px) | 검색창(방 이름·참여자 이름), "새 대화" 버튼 → `W_Dawon_CHT_ROM_REG_010100` 모달 |
| 대화방 행 | 방 이름(1:1은 상대 이름), 최근 메시지 미리보기 1줄, 시간, 안 읽은 수 배지(`#FF5A5F`), 지연·미완료 업무가 있으면 상태 점(`#D99B52`/`#FF5A5F`). 선택된 행은 배경 `#FFF8EE` + 좌측 `#D99B52` 바 |
| 우측 영역 | 선택한 대화방을 `W_Dawon_CHT_ROM_DTL_020000`으로 표시. 선택 전에는 공간톡 심볼 + "대화방을 선택하세요" |

**동작 규칙**
- 우측 대화방은 라우터의 중첩 경로(`/web/dawon/cht/rom/lst/010000/:roomId`)로 `W_Dawon_CHT_ROM_DTL_020000` 페이지를 렌더링합니다. 라우터 설정은 공통 인프라이며, 이 화면 코드가 DTL 화면 코드를 import하지 않습니다(격리 원칙).
- 키보드 ↑/↓로 대화방 이동, Enter로 열기
- 브라우저 탭 제목에 전체 안 읽은 수를 표시합니다. 예: `(3) 공간톡`

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_CHT_ROM_LST_010000` | `Web/Dawon/src/pages/user/cht/W_Dawon_CHT_ROM_LST_010000.jsx` |
| BE | `W_Dawon_CHT_ROM_LST_010000` | – |
| Route | `Route_W_Dawon_CHT_ROM_LST_010000` | `backend/src/routes/web/user/dawon/cht/Route_W_Dawon_CHT_ROM_LST_010000.js` |
| Service | `Service_W_Dawon_CHT_ROM_LST_010000` | `backend/src/services/web/user/dawon/cht/Service_W_Dawon_CHT_ROM_LST_010000.js` |
| Query | `Query_W_Dawon_CHT_ROM_LST_010000_000001` | 내 대화방 목록 (탭·방 종류, 최근 메시지, 안 읽은 수, 알림 단계, 차단한 1:1·종료 방·퇴장 방 제외) |
| Query | `Query_W_Dawon_CHT_ROM_LST_010000_000002` | 탭별 안 읽은 방 수 |

## 3. 입출력 스펙

### `GET /api/web/dawon/cht/rom/lst/010000`

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `keyword` | string | N | 방 이름·참여자 이름 검색 |
| Response `data.rooms[]` | `roomId` | string | | 대화방ID |
| | `roomTypeCd` | string | | `DIRECT` / `GROUP` |
| | `roomNm` | string | | 방 이름 (DIRECT는 상대 이름으로 치환) |
| | `mbrCnt` | number | | 참여자 수 (`LEAVE_YN='N'`) |
| | `lastMsgCn` | string | | 최근 메시지 미리보기 (최대 50자, FILE/TASK는 "[사진]", "[업무]") |
| | `lastMsgDt` | string | | 최근 메시지 일시 |
| | `unreadCnt` | number | | `MSG_ID > LAST_READ_MSG_ID` 건수 |
| | `alertTaskCnt` | number | | `DELAYED` + `INCOMPLETE` 업무 수 |

- 정렬: `LAST_MSG_DT DESC`, 없으면 `REG_DT DESC`

### 후속 수정 반영 (F-11, 2026-12-20)

근거: `11_FRIEND_CHAT.md` §7-10·§7-11.

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Request 추가 | `tabCd` | string | `ALL`(기본) / `WORK`(거래처·업체: `PARTNER`·`COMPANY`) / `PERSONAL`(친구·그룹: `DIRECT`·`GROUP`) |
| Response 추가 | `rooms[].roomTypeCd` | string | `DIRECT` / `GROUP` / `PARTNER` / `COMPANY` |
| | `rooms[].notiLevelCd` | string | 내 알림 단계. `OFF`면 안 읽은 배지를 회색(`#3D2B1F` 40%)으로 |
| | `tabUnread` | object | `{ ALL, WORK, PERSONAL }` 안 읽은 방 수 (`_000002`) |

- 내가 차단한(`BLOCKED`) 상대와의 1:1 방은 목록에서 숨깁니다(`11_FRIEND_CHAT.md` §4.1).
- 화면: 상단 탭 3개 "전체 / 거래처·업체 / 친구·그룹" + 탭별 안 읽은 배지(`#FF5A5F`). 방 행에 거래처 방은 "거래처", 업체 방은 "업체" 글자 배지.

### 후속 수정 반영 (F-06, 2026-12-20)

근거: `docs/Web/README.md` §7.

- 목록은 운영 중(`TB_CHAT_ROOM.DEL_YN='N'`)이고 내 행이 `LEAVE_YN='N'`인 방만 보여 줍니다.
- `room:closed`를 받으면 해당 행을 회색(`#3D2B1F` 40%) "종료됨"으로 바꾸고, 다음 조회부터 목록에서 빠집니다.
- `room:member-left`의 `userIds[]`에 내가 있으면 해당 행을 바로 제거하고 탭별 안 읽은 수를 다시 계산합니다.

### 후속 수정 반영 (F-16, 2026-12-25) — 직원 상담방(D-32)·개발 완료

**이 절이 앞의 내용보다 우선합니다.** 근거: `docs/Design/README.md` D-32.

| 구분 | 바뀐 점 |
|---|---|
| 탭 | `tabCd`에 `STAFF`(상담: 직원 상담방) 추가. 화면 탭 순서 전체 / 상담 / 친구·그룹 / 거래처·업체 |
| 방 이름 | 1:1 방(`DIRECT`, 방 이름 없는 `STAFF`)은 상대 표시 이름(방 대화명 → 기본 대화명 → 실명). 방 종류 배지 "상담"·"거래처"·"업체" |
| 응답 추가 | `rooms[].oneToOneYn`, `rooms[].peerLeftYn`(1:1 상대가 나감), `tabUnread.STAFF`, `totalUnreadMsgCnt`(브라우저 탭 제목 `(n) 공간톡`) |
| 검색 | 방 이름·참여자 대화명. 실명 검색은 공간다원 직원만(`_000001` 매개변수 `isStaffYn`). 50자 이하, 0.3초 뒤 적용 |
| 안 읽은 수 | 내가 보낸 메시지는 세지 않습니다. 방을 열 때의 "대화방을 열었습니다" 시스템 메시지는 안 읽은 수에 포함(새 방 알림) |
| 레이아웃 | 공간다원 직원은 직원 레이아웃(사이드바 대화방 관리 > 직원 대화 > 직원 대화방), 그 밖의 회원은 일반 레이아웃(헤더 "대화"). 공통 라우터가 정합니다. 높이는 화면에 맞춤(최소 560px) |
| 로그인 전 | 안돼 심볼 + "로그인이 필요합니다" + 로그인 버튼 |
| 빈 목록 | 무언 심볼 "아직 대화가 없어요" / 검색이면 "검색 결과가 없어요". 방을 고르기 전 오른쪽은 대표 심볼 "대화방을 선택하세요" |
| 소켓 | 공통 `socket/socketClient.js` 연결 하나. `room:updated`는 화면에서 바로 반영(최근 메시지가 바뀌면 맨 위로)하고 0.6초 뒤 목록을 다시 받아 탭별 건수를 맞춥니다. `room:created`·다시 연결 → 목록 재조회 |
| 새 대화 | "새 대화" 버튼 → `/web/dawon/cht/rom/reg/010100`(공통 라우터가 이 목록을 배경으로 개설 모달을 띄움) |

## 4. 연관 테이블

| 테이블 | 사용 | 조건 |
|---|---|---|
| `TB_CHAT_ROOM_MBR` | SELECT | `USER_ID = 로그인 사용자`, `LEAVE_YN = 'N'` |
| `TB_CHAT_ROOM` | SELECT | `DEL_YN = 'N'` |
| `TB_CHAT_MSG` | SELECT | 최근 메시지, 안 읽은 수 |
| `TB_USER` | SELECT | DIRECT 방 상대 이름 |
| `TB_TASK_ITEM` | SELECT | 지연·미완료 업무 수 |
| `TB_USER_FRIEND` | SELECT | 차단한 1:1 방 숨김 (F-11) |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 처리 |
|---|---|---|---|---|
| 수신 | `room:updated` | `user:{USER_ID}` | `{ roomId, lastMsgCn, lastMsgDt, unreadCnt }` | 해당 행 갱신 후 맨 위로 이동 |
| 수신 | `room:created` | `user:{USER_ID}` | `{ roomId, roomTypeCd, roomNm }` | 목록 맨 위에 추가 |

- 이 화면은 이벤트를 **수신만** 합니다. 발신은 `W_Dawon_CHT_ROM_DTL_020000`, `W_Dawon_CHT_ROM_REG_010100`의 Service가 담당합니다.
- R2: 없음

- (F-11) `room:created` payload의 `roomTypeCd`로 현재 탭에 넣을지 판단합니다.

- (F-06) 수신 `room:closed` → `user:{USER_ID}` `{ roomId, closedDt }`, 수신 `room:member-left` → `user:{USER_ID}` `{ roomId, userIds[], newOwnerUserId }` (발신: `W_Dawon_CHT_ROM_DTL_520000`)

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_CHT_ROM_LST_010000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 방 목록 탭(전체/거래처·업체/친구·그룹), 방 종류·알림 단계, 차단 방 숨김 | Claude Code |
| 2026-12-20 | 수정 | F-06 반영: 종료·퇴장 방 제외, `room:closed`·`room:member-left` 수신 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_CHT_ROM_LST_010000` → `W_MeerKat_CHT_ROM_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_CHT_ROM_LST_010000` → `W_Dawon_CHT_ROM_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-25 | 수정 | F-16(D-32) 반영·FE·BE 개발 완료: 탭 `STAFF`(상담), 1:1 상대 표시 이름(대화명), 전체 안 읽은 수, 직원 레이아웃 공유, Query `_000001`·`_000002` 구현 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): "거래처·업체" 탭(`tabCd=WORK`)과 해당 배지 삭제. 탭은 전체·상담·친구·그룹 | Claude Code |
