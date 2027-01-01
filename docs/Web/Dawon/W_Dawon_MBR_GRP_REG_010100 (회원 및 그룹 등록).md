# W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_MBR_GRP_REG_010100` · 대응 관리자 `W_Dawon_MBR_GRP_REG_510100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 그룹(`GRP`) > 등록(`REG`) |
| 일련번호 | `010100` (Root 01 / Child 01) |
| 대응 APP | `A_Dawon_MBR_GRP_REG_010100` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_MBR_GRP_REG_510100` |
| 상위 화면 | `W_Dawon_MBR_GRP_LST_010000` 회원 그룹 목록 |
| 화면 경로 | `/web/dawon/mbr/grp/reg/010100` |
| 접근 권한 | 로그인 사용자 — 기존 그룹 추가는 그 그룹의 `OWNER`·`ADMIN`만 |
| 목적 | 회사 직원·친구·동호회 회원을 등록하고 새 그룹을 만들거나 기존 그룹에 추가 |

**화면 구성 (전체 페이지, 본문 최대 너비 960px)**

| 영역 | 구성 |
|---|---|
| 단계 표시 | ① 그룹 선택 → ② 회원 입력 → ③ 확인 (상단 스텝 바, 현재 단계 `#D99B52`) |
| ① 그룹 선택 | 라디오: "새 그룹 만들기"(그룹명, 유형 세그먼트 회사/친구/동호회, 설명) / "기존 그룹에 추가"(내가 `OWNER`·`ADMIN`인 그룹 드롭다운) |
| ② 회원 입력 표 | 열: 이름* · 휴대전화 · 이메일 · 그룹 내 표시명 · 중복 확인 결과 · 삭제. "행 추가" 버튼, **엑셀에서 복사한 여러 줄 붙여넣기** 지원(탭 구분 → 행 자동 생성) |
| 중복 확인 | 휴대전화·이메일 입력 후 포커스가 빠지면 자동 확인. 기존 회원은 "기존 회원" 칩(`#10B981`)과 이름 표시, 형식 오류는 `#FF5A5F` 안내 |
| ③ 확인 | 그룹 요약 + 신규 회원 n명 / 기존 회원 n명 / 이미 소속 n명 |
| 하단 버튼 | "이전" (보조) / "등록" (기본). 완료 시 축하 토스트(공간톡 심볼) 후 `W_Dawon_MBR_GRP_LST_010000`으로 이동 |

**동작 규칙**
- 회원은 최소 1명, 최대 100명까지 입력합니다(100명 초과·엑셀 업로드는 관리자 화면 `W_Dawon_MBR_GRP_REG_510100`).
- 휴대전화·이메일 중 하나는 반드시 입력해야 합니다.
- 페이지를 벗어나려 할 때 입력 내용이 있으면 확인 대화상자를 띄웁니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_GRP_REG_010100` | `Web/Dawon/src/pages/user/mbr/W_Dawon_MBR_GRP_REG_010100.jsx` |
| BE | `W_Dawon_MBR_GRP_REG_010100` | – |
| Route | `Route_W_Dawon_MBR_GRP_REG_010100` | `backend/src/routes/web/user/dawon/mbr/Route_W_Dawon_MBR_GRP_REG_010100.js` |
| Service | `Service_W_Dawon_MBR_GRP_REG_010100` | `backend/src/services/web/user/dawon/mbr/Service_W_Dawon_MBR_GRP_REG_010100.js` |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000001` | 회원 조회 (번호 찾기를 허용한 MOBILE_HASH·EMAIL_HASH·FRIEND_CD 일치, ACTIVE) |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000002` | (폐지 2026-12-20) 회원 등록 |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000003` | 그룹-회원 등록 (거절·취소·나간 행은 다시 씀) |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000004` | 그룹 전체 행 잠금 조회 (권한·기존 회원·거절 30일 확인, FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000005` | 대상 회원 알림 등록 (그룹 가입 요청) |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000006` | 추가할 수 있는 내 친구 (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000007` | 그룹 정보 수정 (같은 GRP_ID 전체 행) (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000008` | 추가할 회원의 상태와 나와의 관계 (2027-01-01 추가) |
| Query | `Query_W_Dawon_MBR_GRP_REG_010100_000009` | 내 표시 이름과 친구 요청 제한 (알림 글, 친구가 아닌 회원 초대 확인) |

## 3. 입출력 스펙

### 3.1 `POST /api/web/dawon/mbr/grp/reg/010100/check` — 회원 중복 확인 (폐지 2027-01-01, D-64 — `/search`로 바꿈)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `mobileNo` | string | 택1 | 숫자만 (하이픈 제거) |
| | `email` | string | 택1 | 이메일 형식 |
| Response `data` | `exists` | boolean | | 기존 회원 여부 |
| | `userId` / `userNm` | string | | 기존 회원일 때만 |

### 3.2 `POST /api/web/dawon/mbr/grp/reg/010100` — 회원·그룹 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `grpMode` | string | Y | `NEW` / `EXISTING` |
| | `grpId` | string | EXISTING 시 Y | 기존 그룹ID (내 역할이 OWNER/ADMIN이어야 함) |
| | `grpNm` | string(100) | NEW 시 Y | 그룹명 |
| | `grpTypeCd` | string | NEW 시 Y | `COMPANY` / `FRIEND` / `CLUB` |
| | `grpDesc` | string(500) | N | 설명 |
| | `members[]` | array | Y | 1~100명 |
| | `members[].userId` | string | N | 기존 회원이면 지정 |
| | `members[].userNm` | string(50) | 신규 시 Y | 이름 |
| | `members[].mobileNo` / `email` | string | 신규 시 택1 | 연락처 |
| | `members[].mbrAliasNm` | string(50) | N | 그룹 내 표시명 |
| Response `data` | `grpId` | string | | 그룹ID |
| | `addedCnt` | number | | 추가된 회원 수 |
| | `skippedUserIds[]` | array | | 이미 그룹에 있던 회원 |

**처리 순서 (Service, 단일 트랜잭션)**
1. EXISTING이면 `_000004`로 그룹 확인·권한 검사, NEW면 `idGenerator`로 `GRP_ID` 채번 후 등록자를 `OWNER`로 `_000003` 등록
2. 회원마다 `_000001` 중복 확인 → 없으면 `USER_ID` 채번 후 `_000002` 등록(`USER_STS_CD='INVITED'`)
3. `_000003`으로 그룹-회원 등록(`GRP_ROLE_CD='MEMBER'`), 이미 있으면 건너뜀

### 3.3 후속 수정 반영 (F-07, 2026-12-20)

**이 절이 3.1·3.2의 이전 내용보다 우선합니다.** 가입하지 않은 사람을 미리 회원으로 만드는 방식(`USER_STS_CD='INVITED'`)을 없앴습니다(`10_AUTH_MEMBER.md` §8).

| API | 바뀐 점 |
|---|---|
| `POST .../check` | 입력 `mobileNo` 또는 `email`을 Service가 정규화한 뒤 `common/crypto.js`의 `blindHash`로 바꿔 `_000001`로 찾습니다(원문 저장·로그 금지). 응답은 `joinedYn`, `userId`, `userNmMasked`(예: `홍*동`). 미가입이면 `joinedYn='N'`만 돌려줍니다. 요청 한도 `common/rateLimit.js` 분당 20회 |
| `POST .../` (등록) | `members[]`는 **`userId` 필수**(check로 확인한 가입 회원만). `userNm`·`mobileNo`·`email` 입력은 폐지. 본인·이미 `ACCEPTED`/`REQUESTED`인 회원은 `skippedUserIds[]` |

**처리 순서 (Service, 단일 트랜잭션 — 3.2 대체)**
1. EXISTING이면 `_000004`로 그룹 확인·권한(`OWNER`/`ADMIN`, 내 행 `ACCEPTED`), NEW면 `GRP_ID` 채번 후 등록자를 `OWNER`·`ACCEPTED`로 `_000003` 등록
2. 회원마다 `_000003`으로 `GRP_ROLE_CD='MEMBER'`, **`JOIN_STS_CD='REQUESTED'`** 등록 (`_000002` 회원 등록은 폐지)
3. `_000005` 대상 회원 알림(`NOTICE_TYPE_CD='SYSTEM'`, "OO님이 'OO' 그룹에 초대했어요") → 커밋 후 `notice:new`
4. 대상 회원이 `W_Dawon_MBR_INV_LST_020100`에서 수락하면 그룹 회원이 됩니다.

**화면 변경**
- 회원 입력 행: 휴대전화 또는 이메일 입력 → "찾기" → 가입 회원이면 마스킹 이름 칩, 미가입이면 "초대" 버튼(→ `W_Dawon_MBR_INV_REG_020000`, `inviteTypeCd='GROUP'`, `refId=grpId`). 이름 직접 입력 칸은 없앱니다.
- 등록 완료 토스트: "N명에게 그룹 가입 요청을 보냈어요. 수락하면 그룹에 들어와요."

### 3.4 개발 반영 (D-64)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 규칙은 `docs/Design/11_FRIEND_CHAT.md` §11.

- **화면**: 새 그룹, `?grpId=` 회원 추가, `?grpId=&edit=Y` 정보 수정. 친구 목록에서 고르거나 휴대전화 번호·이메일·친구 코드로 찾습니다. 여러 줄 입력과 엑셀 등록은 만들지 않았습니다.

| Method | 경로 | 요청 | 응답 |
|---|---|---|---|
| GET | `/api/web/dawon/mbr/grp/reg/010100?grpId=` | – | `types[]`, `friends[]{ userId, dispNm, inGroupYn }`, `group`(있으면) |
| POST | `/api/web/dawon/mbr/grp/reg/010100/search` | `keyword` | `user{ dispNm, findToken }` |
| POST | `/api/web/dawon/mbr/grp/reg/010100` | `grpNm`, `grpTypeCd`, `grpDesc`, `members[]{ userId \| findToken, mbrAliasNm }`(0~100명) | `grpId`, `addedCnt`, `skippedCnt` |
| POST | `/api/web/dawon/mbr/grp/reg/010100/members` | `grpId`, `members[]`(1~100명) | 위와 같음 |
| PUT | `/api/web/dawon/mbr/grp/reg/010100` | `grpId`, `grpNm`, `grpTypeCd`, `grpDesc` | – |

- `userId`는 **내 친구만** 받습니다. 친구가 아닌 회원은 찾아서 받은 `findToken`으로만 추가합니다.
- 회원 추가와 수정은 그룹장·관리자만 합니다. 이미 있는 회원과 나를 차단한 회원은 이유를 밝히지 않고 건너뛴 수에 넣습니다.

### 3.5 친구 요청 제한 반영 (D-68)

- 관리자가 친구 요청을 제한한 회원(`FRIEND_REQ_LIMIT_DT`)은 그 기간 동안 **친구가 아닌 회원**을 그룹에 초대할 수 없습니다(`4030` `MBR_E_0024`). 한 명이라도 섞여 있으면 저장하지 않습니다. 그룹 만들기와 친구 추가는 그대로 됩니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, INSERT | 신규 회원은 `INVITED` 상태 |
| `TB_MEMBER_GROUP` | SELECT, INSERT | 같은 `GRP_ID` 행마다 `GRP_NM`·`GRP_TYPE_CD` 동일하게 저장 |
| `TB_NOTICE_MSG` | INSERT | 그룹 가입 요청 알림 (F-07) |
| `TB_USER` | SELECT | (F-07) 해시 조회만. INSERT 폐지 — 위 `INVITED` 등록 설명은 무효 |

## 5. 소켓 이벤트 / R2 처리

| 구분 | 내용 |
|---|---|
| 소켓 | 없음 |
| R2 | 없음 (프로필 이미지는 범위 외) |

- 발신(BE) `notice:new` → 대상 `user:{USER_ID}` `{ noticeId, noticeTitle }`, 등록 커밋 후 (F-07)

- **소켓 (D-64)**: 회원을 추가하거나 정보를 고치면 그룹 회원마다 `group:changed { grpId }`, 가입 요청을 받은 회원에게는 `notice:new`.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_MBR_GRP_REG_010100` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-07 반영: 미가입자 사전 등록 폐지(`_000002` 폐지), 해시 조회·가입 요청(`REQUESTED`)·알림 추가 | Claude Code |
| 2026-12-21 | 수정 | `_000004` Query 설명을 등록부(`PROGRAM_LIST.md` §6.2)와 일치시킴: "기존 그룹 정보 조회 (기존 그룹에 추가 시)" — 문서 정정, 동작 변경 없음 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_GRP_REG_010100` → `W_MeerKat_MBR_GRP_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_GRP_REG_010100` → `W_Dawon_MBR_GRP_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-64: Frontend·Backend 개발 완료 (API 5개 — `/search`·`/members`·GET·PUT 신규, `/check` 폐지, Query `_000006`~`_000009` 신규) | Claude Code |
| 2027-01-01 | 수정 | D-68: 친구 요청이 제한된 동안 친구가 아닌 회원의 그룹 초대를 막음 (Query `_000009` 변경) | Claude Code |
