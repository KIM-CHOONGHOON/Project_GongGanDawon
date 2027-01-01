# A_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 회원(`MBR`) > 그룹(`GRP`) > 등록(`REG`) |
| 일련번호 | `010100` (Root 01 / Child 01) |
| 상위 화면 | `A_Dawon_MBR_GRP_LST_010000` 회원 그룹 목록 |
| 목적 | 회사 직원·친구·동호회 회원을 등록하고 새 그룹을 만들거나 기존 그룹에 추가 |

**화면 구성**
- 1단계 그룹 선택: "새 그룹 만들기"(그룹명, 유형 회사/친구/동호회, 설명) 또는 "기존 그룹에 추가"(내가 `OWNER`/`ADMIN`인 그룹)
- 2단계 회원 입력(여러 명): 이름(필수), 휴대전화 또는 이메일(하나 이상 필수), 그룹 내 표시명
- 입력마다 중복 확인 → 이미 가입한 사용자는 "기존 회원" 칩 표시 후 그 USER_ID로 연결
- 하단 기본 버튼 "등록" → 완료 후 목록으로 복귀, 축하 토스트(공간톡 심볼)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_MBR_GRP_REG_010100` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_GRP_REG_010100.tsx` |
| BE | `A_Dawon_MBR_GRP_REG_010100` | – |
| Route | `Route_A_Dawon_MBR_GRP_REG_010100` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_GRP_REG_010100.js` |
| REST API | `RestApi_A_Dawon_MBR_GRP_REG_010100` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_GRP_REG_010100.js` |
| Service | `Service_A_Dawon_MBR_GRP_REG_010100` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_GRP_REG_010100.js` |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000001` | 회원 조회 (번호 찾기를 허용한 MOBILE_HASH·EMAIL_HASH·FRIEND_CD 일치, ACTIVE) |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000002` | (폐지 2026-12-20) 회원 등록 |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000003` | 그룹-회원 등록 (거절·취소·나간 행은 다시 씀) |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000004` | 그룹 전체 행 잠금 조회 (권한·기존 회원·거절 30일 확인, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000005` | 대상 회원 알림 등록 (그룹 가입 요청) |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000006` | 추가할 수 있는 내 친구 |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000007` | 그룹 정보 수정 (같은 GRP_ID 전체 행) |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000008` | 추가할 회원의 상태와 나와의 관계 |
| Query | `Query_A_Dawon_MBR_GRP_REG_010100_000009` | 내 표시 이름과 친구 요청 제한 (알림 글, 친구가 아닌 회원 초대 확인) |

## 3. 입출력 스펙

### 3.1 `POST /api/android/dawon/mbr/grp/reg/010100/check` — 회원 중복 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `mobileNo` | string | 택1 | 숫자만 (하이픈 제거) |
| | `email` | string | 택1 | 이메일 형식 |
| Response `data` | `exists` | boolean | | 기존 회원 여부 |
| | `userId` / `userNm` | string | | 기존 회원일 때만 |

### 3.2 `POST /api/android/dawon/mbr/grp/reg/010100` — 회원·그룹 등록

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
4. 대상 회원이 `A_Dawon_MBR_INV_LST_020100`에서 수락하면 그룹 회원이 됩니다.

**화면 변경**
- 회원 입력 행: 휴대전화 또는 이메일 입력 → "찾기" → 가입 회원이면 마스킹 이름 칩, 미가입이면 "초대" 버튼(→ `A_Dawon_MBR_INV_REG_020000`, `inviteTypeCd='GROUP'`, `refId=grpId`). 이름 직접 입력 칸은 없앱니다.
- 등록 완료 토스트: "N명에게 그룹 가입 요청을 보냈어요. 수락하면 그룹에 들어와요."

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 새 그룹은 2단계(그룹 정보 → 함께할 회원)입니다. 회원 추가(`mode=add`)와 정보 수정(`mode=edit`)은 그 단계만 보입니다. 친구는 목록에서 고르고, 번호·이메일·코드를 전체 입력하면 친구가 아닌 회원도 찾아 더합니다. 2단계에서 기기의 뒤로 버튼을 누르면 1단계로 돌아가고 입력한 내용은 남습니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_GRP_REG_010100`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 5개: `GET /` · `POST /search` · `POST /` · `POST /members` · `PUT /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 | Claude Code |
| 2026-12-20 | 수정 | F-07 반영: 미가입자 사전 등록 폐지(`_000002` 폐지), 해시 조회·가입 요청(`REQUESTED`)·알림 추가 | Claude Code |
| 2026-12-21 | 수정 | `_000004` Query 설명을 등록부(`PROGRAM_LIST.md` §6.1)와 일치시킴: "기존 그룹 정보 조회 (기존 그룹에 추가 시)" — 문서 정정, 동작 변경 없음 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_MBR_GRP_REG_010100` → `A_MeerKat_MBR_GRP_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_MBR_GRP_REG_010100` → `A_Dawon_MBR_GRP_REG_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-64: WEB 개발 기준을 앱에도 적용 — 개발할 때 `W_Dawon_MBR_GRP_REG_010100`의 "개발 반영 (D-64)"과 `11_FRIEND_CHAT.md` §11을 따름 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_GRP_REG_010100` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
