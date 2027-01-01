# W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_CHT_ROM_REG_010100` · 대응 관리자 `W_Dawon_CHT_ROM_REG_510100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 등록(`REG`) |
| 일련번호 | `010100` (Root 01 / Child 01) |
| 대응 APP | `A_Dawon_CHT_ROM_REG_010100` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_CHT_ROM_REG_510100` |
| 상위 화면 | `W_Dawon_CHT_ROM_LST_010000` 대화방 목록 |
| 화면 경로 | `/web/dawon/cht/rom/reg/010100` |
| 접근 권한 | 로그인 사용자 — 자신이 속한 그룹의 회원만 선택 가능 |
| 목적 | 그룹 회원 중 대화 상대를 골라 1:1 또는 N:N 대화방을 개설 |

**화면 구성 (중앙 모달 720×640)**

| 영역 | 구성 |
|---|---|
| 상단 탭 | 회원 선택 / 그룹 전체 선택 |
| 좌측 (회원 선택) | 그룹별 접이식 회원 트리 + 검색. 체크박스로 다중 선택 |
| 우측 선택 목록 | 선택된 회원 칩 목록(× 로 제거), 인원 수 |
| 방 이름 | 2명 이상 선택 시에만 표시(기본값: 참여자 이름 나열, 최대 100자) |
| 그룹 전체 선택 탭 | 그룹 라디오 목록(회원 수 표시). 선택 시 해당 그룹 회원 전체가 참여자 |
| 하단 버튼 | "취소" (보조) / "대화 시작" (기본) |

**동작 규칙**
- 1명 선택 → 1:1(`DIRECT`), 2명 이상 또는 그룹 선택 → N:N(`GROUP`)으로 자동 판정합니다.
- 1:1 방이 이미 있으면 새로 만들지 않고 기존 방을 엽니다(토스트: "기존 대화방으로 이동합니다").
- 개설 후 모달을 닫고 `W_Dawon_CHT_ROM_LST_010000/:roomId`로 이동합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_CHT_ROM_REG_010100` | `Web/Dawon/src/pages/user/cht/W_Dawon_CHT_ROM_REG_010100.jsx` |
| BE | `W_Dawon_CHT_ROM_REG_010100` | – |
| Route | `Route_W_Dawon_CHT_ROM_REG_010100` | `backend/src/routes/web/user/dawon/cht/Route_W_Dawon_CHT_ROM_REG_010100.js` |
| Service | `Service_W_Dawon_CHT_ROM_REG_010100` | `backend/src/services/web/user/dawon/cht/Service_W_Dawon_CHT_ROM_REG_010100.js` |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000001` | 1:1 기존 방 조회 (DIRECT_KEY) |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000002` | 대화방 등록 |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000003` | 참여자 등록 |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000004` | 그룹 회원 조회 (가입 수락 회원만, 내 행 ACCEPTED 확인) |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000005` | 개설 시스템 메시지 등록 |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000006` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000007` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 제외) |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000008` | 직원 회원 검색 (D-32) |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000009` | 대화 상대 후보 — 내 친구 (D-32) |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000010` | 기존 직원 상담 1:1 방 조회 (D-32) |
| Query | `Query_W_Dawon_CHT_ROM_REG_010100_000011` | 대상·본인 회원 확인 (D-32) |

> 회원 선택 목록 데이터는 이 화면의 BE에서 직접 제공하지 않고, FE가 `W_Dawon_MBR_GRP_LST_010000`의 API를 **호출만** 합니다(코드 import 금지). 이 의존은 삭제·수정 영향도 분석 대상입니다.

## 3. 입출력 스펙

### `POST /api/web/dawon/cht/rom/reg/010100`

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomTypeCd` | string | Y | `DIRECT` / `GROUP` |
| | `userIds[]` | array | 택1 | 상대 회원ID (DIRECT는 정확히 1명, 본인 제외) |
| | `grpId` | string | 택1 | 그룹 전체 선택 시 (GROUP만) |
| | `roomNm` | string(100) | N | GROUP 방 이름 |
| Response `data` | `roomId` | string | | 대화방ID |
| | `isExisting` | boolean | | 1:1 기존 방으로 연결되었는지 |

**처리 순서 (Service, 단일 트랜잭션)**
1. DIRECT: `DIRECT_KEY = min(내ID, 상대ID) + '_' + max(내ID, 상대ID)` → `_000001` 조회, 있으면 `isExisting=true`로 반환
2. GROUP + `grpId`: `_000004`로 그룹 회원 조회(내가 그룹 회원이어야 함)
3. `ROOM_ID` 채번 → `_000002` 등록 → `_000003` 참여자 등록(개설자 `OWNER`, 나머지 `MEMBER`)
4. `MSG_ID` 채번 → `_000005` 시스템 메시지("{개설자}님이 대화방을 열었습니다") → `_000006` 최근 메시지 갱신
5. 커밋 후 소켓 emit

### 후속 수정 반영 (F-11, 2026-12-20)

**이 절이 이전 처리 순서보다 우선합니다.** 근거: `11_FRIEND_CHAT.md` §4·§7-1 (결정 D-16).

| 필드 | 바뀐 점 |
|---|---|
| `roomTypeCd` | 선택값으로 바꿉니다. 서버가 자동 결정: `userIds[]`가 1명이면 `DIRECT`, 2명 이상이면 `GROUP`. 보내도 무시합니다 |
| `userIds[]` | **나와 친구인 회원만** 허용. `_000007`로 확인해 아닌 회원이 있으면 `4030` + `data.notFriendUserIds[]` |
| `grpId` | 회원 그룹방. 내 행과 참여자 모두 `JOIN_STS_CD='ACCEPTED'`인 회원만(`_000004`). 친구 조건은 보지 않습니다 |

**처리 순서 (Service, 단일 트랜잭션)**
1. `userIds[]` 경로: `_000007` 친구 확인(차단 포함 시 실패) → 1명이면 `DIRECT_KEY`로 `_000001` 기존 방 조회
2. `grpId` 경로: `_000004` 수락 회원 조회(내가 수락 회원이 아니면 `4030`)
3. 이후 `_000002`·`_000003`·`_000005`·`_000006` 그대로
- 방 종류 `PARTNER`·`COMPANY`는 이 화면에서 만들 수 없습니다(거래처·업체 등록 시 자동).

**화면 변경**: 대상 선택 목록은 친구 목록(즐겨찾기 먼저)만 보여 주고, "그룹 전체" 탭은 수락한 그룹만 보여 줍니다. 방 이름 입력은 2명 이상 선택 시에만 표시합니다.

### 후속 수정 반영 (F-16, 2026-12-25) — 직원 상담방(D-32)·개발 완료

**이 절이 앞의 내용보다 우선합니다.** 근거: `docs/Design/README.md` D-32.

**방 종류 (서버가 정함)**

| 요청한 사람 | 대상 | 방 종류 | 친구 확인 |
|---|---|---|---|
| 공간다원 직원 | `userIds[]` 1명 | `STAFF` 1:1 (방 이름 없음). 같은 두 사람의 상담방이 있으면 그 방(`_000010`, `isExisting=true`), 나간 참여자는 다시 입장 | 안 함 |
| 공간다원 직원 | `userIds[]` 2명 이상 | `STAFF` 그룹 (방 이름이 없으면 참여자 표시 이름, 100자) | 안 함 |
| 그 밖의 회원 | `userIds[]` 1명 | `DIRECT` (`DIRECT_KEY`로 기존 방) | `_000007` |
| 그 밖의 회원 | `userIds[]` 2명 이상 | `GROUP` | `_000007` |
| 누구나 | `grpId` | `GROUP` + `GRP_ID` (수락 회원) | 안 함 |

- 요청 추가: `myRoomNickNm` string(1~20자, 제어 문자 금지) — 이 방에서 쓸 내 대화명(`TB_CHAT_ROOM_MBR.ROOM_NICK_NM`). `userIds[]`는 1~50명, 회원번호 형식 확인.
- 응답: `{ roomId, roomTypeCd, isExisting }`. 종료된 1:1 방이 있으면 `4090` `ROOM_CLOSED`, 없는·ACTIVE 아닌 회원은 `4040` `USER_NOT_FOUND`(`_000011`).
- 시스템 메시지: 상담방은 "OO님이 공간다원 상담 대화방을 열었습니다.", 그 밖에는 "OO님이 대화방을 열었습니다."(OO = 내 표시 이름).

**신규 API ① `GET /api/web/dawon/cht/rom/reg/010100/candidates`** — 대화 상대 후보 `{ staffYn, friends[]{ userId, dispNm, favoriteYn } }`(`_000009`, 내가 붙인 친구 별명 → 대화명 → 실명). 회원 선택 목록을 `W_Dawon_MBR_GRP_LST_010000` API에서 받던 방식은 이 API로 바꿉니다(다른 화면 API 의존 제거).

**신규 API ② `POST /api/web/dawon/cht/rom/reg/010100/users/search`** — 직원 회원 검색 (직원이 아니면 `4030` `STAFF_ONLY`)

| 구분 | 필드 | 설명 |
|---|---|---|
| Request | `keyword` | 이름·대화명 2자 이상 부분 일치, 또는 이메일 전체(해시 일치), 휴대전화 전체(`01`로 시작 10~11자리, 해시 일치). 요청 본문으로만 |
| Response `users[]` | `userId`, `userNm`, `nickNm`, `userTypeCd`, `emailMasked` | 최대 30명, ACTIVE, 나 제외(`_000008`). 회원ID는 개설 요청에만 쓰고 화면에 표시하지 않음 |

**화면 (모달 720px)**: 직원이면 "회원 찾기"(직원 배지, 안내 "직원이 여는 방은 상담방으로 열리며 친구가 아니어도 대화할 수 있습니다") + 친구 목록, 그 밖에는 친구 목록만(친구 0명은 무언 심볼). 오른쪽에 선택 칩·방 종류(1:1 상담 / 상담 그룹 / 1:1 대화 / 그룹 대화)·방 이름(2명 이상)·내 대화명. 공통 라우터가 대화방 목록을 배경으로 띄우고, 열린 뒤 `/web/dawon/cht/rom/lst/010000/{roomId}`로 이동합니다.

**연관 테이블 추가**: `TB_USER`(SELECT — 대상 확인·직원 회원 검색), `TB_CHAT_ROOM_MBR.ROOM_NICK_NM`(INSERT).

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM` | SELECT, INSERT, UPDATE | `DIRECT_KEY` 유니크로 1:1 중복 방지 |
| `TB_CHAT_ROOM_MBR` | INSERT | |
| `TB_MEMBER_GROUP` | SELECT | 그룹 전체 선택 시 |
| `TB_CHAT_MSG` | INSERT | 개설 시스템 메시지 (`MSG_TYPE_CD='SYSTEM'`) |
| `TB_USER_FRIEND` | SELECT | 친구 여부 (F-11) |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `room:created` | 참여자 각각의 `user:{USER_ID}` | `{ roomId, roomTypeCd, roomNm }` | 커밋 후 (`isExisting=false`일 때만) |

- R2: 없음

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_CHT_ROM_REG_010100` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 친구만 개설, 방 종류 자동 결정, 그룹방은 수락 회원만 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_CHT_ROM_REG_010100` → `W_MeerKat_CHT_ROM_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_CHT_ROM_REG_010100` → `W_Dawon_CHT_ROM_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-25 | 수정 | F-16(D-32) 반영·FE·BE 개발 완료: 직원 상담방(`STAFF`), 후보·직원 회원 검색 API 2개, 내 대화명, Query `_000008`~`_000011` 신규, `_000003` 재입장·대화명 | Claude Code |
| 2027-01-01 | 수정 | D-64: 친구·그룹 화면에서 고른 상대로 바로 열기, 그룹 전체 대화는 그룹장·관리자만(`MBR_E_0016`). 그룹 대화 창 추가 | Claude Code |
