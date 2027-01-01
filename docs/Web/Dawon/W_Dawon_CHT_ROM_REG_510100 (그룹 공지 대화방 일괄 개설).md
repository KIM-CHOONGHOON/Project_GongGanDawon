# W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_CHT_ROM_REG_010100` · 대응 APP `A_Dawon_CHT_ROM_REG_010100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 등록(`REG`) |
| 일련번호 | `510100` (Root 51 / Child 01) |
| 대응 일반 사용자 | `W_Dawon_CHT_ROM_REG_010100` 1대1 및 N대N 대화방 개설 |
| 상위 화면 | `W_Dawon_CHT_ROM_LST_510000` 전체 대화방 목록 |
| 화면 경로 | `/web/admin/dawon/cht/rom/reg/510100` |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` |
| 목적 | 관리자가 여러 그룹을 골라 **그룹별 N:N 공지 대화방을 한 번에 개설**. 1:1 대화방은 관리자가 대신 만들 수 없음 |

**화면 구성 (관리자 공통 레이아웃)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 그룹 유형(전체/회사/친구/동호회), 키워드(그룹명) |
| 그룹 선택 표 | 체크박스 · 그룹명 · 유형 · 회원 수 · 기존 그룹 대화방 수(1개 이상이면 `#D99B52` 경고 아이콘) |
| 개설 옵션 | 방 이름 규칙: "{그룹명} 공지방"(기본) 또는 직접 입력한 접두어 + 그룹명 / 첫 시스템 메시지 내용(최대 500자, 기본 "관리자가 공지 대화방을 열었습니다") / 관리자 참여 여부(기본 **참여 안 함**) |
| 미리보기 | 선택한 그룹별 "방 이름 · 참여 인원" 목록 |
| 하단 버튼 | "취소" / "일괄 개설" (기본, 확인 대화상자: "n개 대화방, 총 m명") |
| 결과 | 그룹별 성공·실패 표(실패 사유), 생성된 방은 `W_Dawon_CHT_ROM_DTL_520000` 링크 |

**동작 규칙**
- 한 번에 최대 50개 그룹까지 개설합니다.
- 방장(`OWNER`)은 각 그룹의 그룹장(`GRP_ROLE_CD='OWNER'`)입니다. 관리자 참여를 켜면 관리자는 `MEMBER`로 들어갑니다.
- 같은 그룹에 이미 대화방이 있어도 개설은 가능하지만, 확인 대화상자에서 다시 한 번 알립니다.
- 그룹 회원이 2명 미만이면 그 그룹은 건너뜁니다(결과 표에 "회원 부족").

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_CHT_ROM_REG_510100` | `Web/Dawon/src/pages/admin/cht/W_Dawon_CHT_ROM_REG_510100.jsx` |
| BE | `W_Dawon_CHT_ROM_REG_510100` | – |
| Route | `Route_W_Dawon_CHT_ROM_REG_510100` | `backend/src/routes/web/admin/dawon/cht/Route_W_Dawon_CHT_ROM_REG_510100.js` |
| Service | `Service_W_Dawon_CHT_ROM_REG_510100` | `backend/src/services/web/admin/dawon/cht/Service_W_Dawon_CHT_ROM_REG_510100.js` |
| Query | `Query_W_Dawon_CHT_ROM_REG_510100_000001` | 개설 대상 그룹 목록 (대화할 수 있는 수락 회원 수·그룹장·지금 있는 그룹 대화방 수, 전체 건수, 페이징) |
| Query | `Query_W_Dawon_CHT_ROM_REG_510100_000002` | 그룹 회원 조회 (가입을 수락한 활동 회원만) |
| Query | `Query_W_Dawon_CHT_ROM_REG_510100_000003` | (폐지 2027-01-01, D-67 — `_000001`에 합침) 그룹 기존 대화방 조회 (중복 개설 경고) |
| Query | `Query_W_Dawon_CHT_ROM_REG_510100_000004` | 대화방 등록 |
| Query | `Query_W_Dawon_CHT_ROM_REG_510100_000005` | 참여자 등록 |
| Query | `Query_W_Dawon_CHT_ROM_REG_510100_000006` | 개설 시스템 메시지 등록 |
| Query | `Query_W_Dawon_CHT_ROM_REG_510100_000007` | 대화방 최근 메시지 갱신 |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/cht/rom/reg/510100/groups` — 개설 대상 그룹 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `grpTypeCd`, `keyword` | string | N | |
| | `page` / `size` | number | N | 기본 1 / 50 |
| Response `data.groups[]` | `grpId`, `grpNm`, `grpTypeCd` | string | | |
| | `ownerUserId`, `ownerUserNm` | string | | 그룹장 |
| | `mbrCnt` | number | | |
| | `existingRoomCnt` | number | | `TB_CHAT_ROOM.GRP_ID` 기준, 종료 제외 |

### 3.2 `POST /api/web/admin/dawon/cht/rom/reg/510100` — 일괄 개설

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `grpIds[]` | array | Y | 1~50개 |
| | `roomNmPrefix` | string(50) | N | 없으면 "{그룹명} 공지방" |
| | `firstMsgCn` | string(500) | N | 첫 시스템 메시지 |
| | `includeAdminYn` | `Y`/`N` | N | 기본 `N` |
| Response `data.results[]` | `grpId` | string | | |
| | `result` | string | | `CREATED` / `SKIPPED` / `FAILED` |
| | `roomId` | string | | `CREATED`일 때 |
| | `mbrCnt` | number | | 등록된 참여자 수 |
| | `message` | string | | `SKIPPED`·`FAILED` 사유 |

처리 순서 (**그룹별 개별 트랜잭션**: 한 그룹이 실패해도 나머지는 진행)
1. `_000002`로 그룹 회원을 조회하고, 2명 미만이면 `SKIPPED`로 처리합니다.
2. `ROOM_ID`를 채번해 `_000004`로 등록합니다(`ROOM_TYPE_CD='GROUP'`, `GRP_ID` 연결, `REG_USER_ID` = 관리자).
3. `_000005`로 참여자를 등록합니다(그룹장 `OWNER`, 나머지 `MEMBER`, 관리자 참여 시 관리자는 `MEMBER`).
4. `MSG_ID`를 채번해 `_000006` 시스템 메시지를 등록합니다. `SEND_USER_ID`는 관리자, `MSG_TYPE_CD`는 `SYSTEM`입니다. 이어서 `_000007`을 실행합니다.
5. 커밋 후 소켓 이벤트를 보냅니다.

- `_000003`은 화면의 중복 경고 확인 대화상자에 쓰이며, 개설 자체를 막지 않습니다.

### 3.3 후속 수정 반영 (F-14, 2026-12-20)

- 소속 판정(결정 D-21): 업체·거래처 구성원은 `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`, 그룹 회원은 `JOIN_STS_CD='ACCEPTED'`·`DEL_YN='N'`인 행만 소속으로 봅니다. 수락 대기(`REQUESTED`)·거절·취소 행은 권한·목록·알림·대화방 참여 어디에도 쓰지 않습니다.
- `_000001`의 `mbrCnt`는 수락 회원만 세고, `ownerAcceptYn`(그룹장 수락 여부)을 함께 응답합니다. 그룹 선택 표에 "그룹장 수락 대기" 캡션(`#D99B52`)을 표시합니다.
- 일괄 개설 1단계: `_000002`는 수락 회원만 돌려줍니다. **그룹장이 수락하지 않은 그룹은 `SKIPPED`("그룹장 수락 대기")**, 수락 회원이 2명 미만이면 `SKIPPED`("회원 부족").

### 3.4 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- 한 번에 1~50개 그룹(`CHT_E_0005`). 그룹마다 따로 저장해 한 그룹이 실패해도 나머지는 만듭니다. 결과는 `results[]{ result: CREATED|SKIPPED|FAILED, reason, roomId, roomNm, mbrCnt }`.
- 수락한 그룹장이 없거나 수락한 회원이 2명보다 적으면 건너뜁니다. 이미 방이 있는 그룹은 확인 창에서 알리고 만들 수 있습니다.
- 방 이름은 비우면 "그룹 이름 공지방", 앞 글자를 넣으면 "앞 글자 그룹 이름". 첫 안내 글을 비우면 `CHT_I_0008`.
- 관리자는 "나도 참여하기"를 고른 때만 참여자가 됩니다. 콘텐츠 등록이라 사유는 받지 않습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_MEMBER_GROUP` | SELECT | 그룹·회원·그룹장 |
| `TB_USER` | SELECT | 회원 이름 |
| `TB_CHAT_ROOM` | SELECT, INSERT, UPDATE | `GRP_ID` 저장, `DIRECT_KEY`는 NULL |
| `TB_CHAT_ROOM_MBR` | INSERT | |
| `TB_CHAT_MSG` | INSERT | 시스템 메시지 |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `room:created` | 참여자 각각의 `user:{USER_ID}` | `{ roomId, roomTypeCd:'GROUP', roomNm }` | 그룹별 커밋 후 |

- `room:created`는 기존 이벤트이므로 APP·WEB 일반 사용자 대화방 목록에 바로 나타납니다(해당 화면 수정 불필요).
- R2: 없음

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50, 그룹 공지방 일괄 개설로 한정) | Claude Code |
| 2026-12-20 | 수정 | F-14 반영: 공지방 참여자·그룹장을 수락 회원으로 한정 (D-21) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_CHT_ROM_REG_510100` → `W_MeerKat_CHT_ROM_REG_510100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_CHT_ROM_REG_510100` → `W_Dawon_CHT_ROM_REG_510100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 2개). Query `_000003`은 `_000001`에 합쳐 폐지 | Claude Code |
