# A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 등록(`REG`) |
| 일련번호 | `010100` (Root 01 / Child 01) |
| 상위 화면 | `A_Dawon_CHT_ROM_LST_010000` 대화방 목록 |
| 이동 화면 | 개설 후 `A_Dawon_CHT_ROM_DTL_020000` |
| 목적 | 그룹 회원 중 대화 상대를 골라 1:1 또는 N:N 대화방을 개설 |

**화면 구성**
- 상단 탭: 회원 선택 / 그룹 전체 선택
- 회원 선택: 그룹별 회원 목록 + 검색, 체크박스 다중 선택, 선택된 회원은 상단 칩으로 표시
- 1명 선택 → 1:1 (방 이름 입력 숨김), 2명 이상 → N:N (방 이름 입력, 기본값 "참여자 이름 나열")
- 그룹 전체 선택: 그룹 하나를 고르면 해당 그룹 회원 전체가 참여자로 지정
- 하단 기본 버튼 "대화 시작"
- 1:1 방이 이미 있으면 새로 만들지 않고 기존 방으로 이동

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_CHT_ROM_REG_010100` | `App/Dawon/android/frontend/src/pages/cht/A_Dawon_CHT_ROM_REG_010100.tsx` |
| BE | `A_Dawon_CHT_ROM_REG_010100` | – |
| Route | `Route_A_Dawon_CHT_ROM_REG_010100` | `App/Dawon/android/router/cht/Route_A_Dawon_CHT_ROM_REG_010100.js` |
| REST API | `RestApi_A_Dawon_CHT_ROM_REG_010100` | `App/Dawon/android/restAPI/cht/RestApi_A_Dawon_CHT_ROM_REG_010100.js` |
| Service | `Service_A_Dawon_CHT_ROM_REG_010100` | `App/Dawon/android/service/cht/Service_A_Dawon_CHT_ROM_REG_010100.js` |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000001` | 1:1 기존 방 조회 (DIRECT_KEY) |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000002` | 대화방 등록 |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000003` | 참여자 등록 (퇴장 회원 재입장, 방 대화명, F-16) |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000004` | 그룹 회원 조회 (가입 수락 회원만, 내 행 ACCEPTED 확인) |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000005` | 개설 시스템 메시지 등록 |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000006` | 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000007` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 제외) |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000008` | 직원 회원 검색 (이름·대화명 부분 일치, 이메일·휴대전화 해시 일치, ACTIVE·나 제외, 최대 30, D-32) |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000009` | 대화 상대 후보 — 내 친구 (두 행 ACCEPTED, 즐겨찾기 먼저, D-32) |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000010` | 기존 직원 상담 1:1 방 조회 (참여 행이 두 사람뿐인 STAFF 방, FOR UPDATE, D-32) |
| Query | `Query_A_Dawon_CHT_ROM_REG_010100_000011` | 대상·본인 회원 확인 (ACTIVE, 표시 이름·구분, D-32) |

> 회원 선택 목록 데이터는 이 화면의 BE에서 직접 제공하지 않고, FE가 `A_Dawon_MBR_GRP_LST_010000`의 API를 **호출만** 합니다(코드 import 금지). 이 의존은 삭제·수정 영향도 분석 대상입니다.

## 3. 입출력 스펙

### `POST /api/android/dawon/cht/rom/reg/010100`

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

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 친구나 그룹 화면에서 들어오면 고르는 단계 없이 바로 엽니다. 한 명을 고르면 바로 열고, 여러 명이면 방 이름을 정할 수 있는 창이 나옵니다. 직원은 이름·대화명·이메일·번호로 회원을 찾아 상담방을 엽니다. 방을 열 때 내 대화명은 묻지 않고 대화방 정보에서 정합니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_CHT_ROM_REG_010100`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 3개: `GET /candidates` · `POST /users/search` · `POST /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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
| 2026-12-20 | 신규 | 최초 작성 | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 친구만 개설, 방 종류 자동 결정, 그룹방은 수락 회원만 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_CHT_ROM_REG_010100` → `A_MeerKat_CHT_ROM_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_CHT_ROM_REG_010100` → `A_Dawon_CHT_ROM_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_CHT_ROM_REG_010100` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
