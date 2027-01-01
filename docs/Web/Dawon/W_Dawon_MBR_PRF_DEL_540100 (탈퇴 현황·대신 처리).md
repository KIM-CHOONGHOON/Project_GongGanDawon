# W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_MBR_PRF_DEL_040100` · 대응 APP `A_Dawon_MBR_PRF_DEL_040100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 회원 정보(`PRF`) > 삭제(`DEL`) |
| 일련번호 | `540100` (Root 54 / Child 01) |
| 상위 화면 | `W_Dawon_MBR_PRF_UPD_540000` 사업자 정보 확인 |
| 진입 | 사이드바 "회원 관리 > 그룹·회원 > 탈퇴 현황·대신 처리" |
| 화면 경로 | `/web/admin/dawon/mbr/prf/del/540100` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (공간다원 직원 관리자) |
| 목적 | 탈퇴 추이를 보고, 로그인할 수 없는 회원이 전화로 요청한 탈퇴를 대신 처리 |
| 근거 | 결정 D-70, `docs/Design/10_AUTH_MEMBER.md` §12 |

**화면 구성**
- 기간 조건 → 지표 카드 4개(탈퇴·본인·관리자·가입) → 일자별 막대 → 탈퇴 기록 표(누구인지 알 수 없음)
- "탈퇴 대신 처리": 공통 `UserFinder`로 회원을 고르면 아래에 위험 상자가 나옴 → 처리 창(내 비밀번호, 본인 요청 확인, 사유 10~500자)

**동작 규칙**
- 로그인할 수 있는 회원은 내 정보에서 직접 탈퇴하도록 안내합니다.
- 직원(본인 포함)은 처리할 수 없습니다. 먼저 회원 구분을 일반 회원으로 바꿔야 합니다.
- 그룹장이면 그룹을 자동으로 넘깁니다: 그룹 관리자 먼저, 그다음 먼저 들어온 회원. 새 그룹장에게 알립니다.
- 사유는 회원에게 전달할 곳이 없으므로 `WITHDRAW_PROC_CN`에 남기고 관리자만 봅니다. 이름·전화번호를 쓰지 않도록 안내합니다.

**지우는 것과 남기는 것**은 `docs/Design/10_AUTH_MEMBER.md` §12가 기준입니다.


## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_PRF_DEL_540100` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_PRF_DEL_540100.jsx`, `Web/Dawon/src/api/W_Dawon_MBR_PRF_DEL_540100.api.js` |
| BE | `W_Dawon_MBR_PRF_DEL_540100` | – |
| Route | `Route_W_Dawon_MBR_PRF_DEL_540100` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_PRF_DEL_540100.js` |
| Service | `Service_W_Dawon_MBR_PRF_DEL_540100` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_PRF_DEL_540100.js` |
| Query 파일 | `Query_W_Dawon_MBR_PRF_DEL_540100` | `backend/src/queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_PRF_DEL_540100.js` |
| Query | `Query_W_Dawon_MBR_PRF_DEL_540100_000001` | 일자별 가입·본인 탈퇴·관리자 처리 수 |
| Query | `Query_W_Dawon_MBR_PRF_DEL_540100_000002` | 탈퇴 이유별 수 (본인 탈퇴) |
| Query | `Query_W_Dawon_MBR_PRF_DEL_540100_000003` | 탈퇴 기록 (기간, 회원을 알아볼 정보 제외, 전체 건수, 페이징) |
| Query | `Query_W_Dawon_MBR_PRF_DEL_540100_000004` | 탈퇴를 대신 처리할 회원 찾기 (이름 부분·이메일/휴대전화 해시 일치, 전체 건수, 페이징) |
| Query | `Query_W_Dawon_MBR_PRF_DEL_540100_000005` | 관리자 본인 잠금 조회 (비밀번호 확인용, 응답에 넣지 않음, FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_PRF_DEL_540100_000006` | 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) |

- 실제로 지우는 SQL은 공통 `backend/src/common/mbr/withdraw.js`에만 있습니다(본인 탈퇴와 관리자 처리가 똑같이 지우게 하기 위해). Query 번호를 따로 두지 않습니다.

## 3. 입출력 스펙

- 공통: `requireAdmin` + 직원 확인. 응답에 이메일·휴대전화 원문과 암호문을 넣지 않습니다.

### 3.1 `GET /api/web/admin/dawon/mbr/prf/del/540100/stats?fromDt=&toDt=` — 현황 (최대 90일)

- Response `kpi{ joinCnt, selfCnt, adminCnt }`, `days[]{ dt, joinCnt, selfCnt, adminCnt }`, `reasons[]{ reasonNm, cnt }`(본인 탈퇴만, "고르지 않음" 포함)

### 3.2 `GET /api/web/admin/dawon/mbr/prf/del/540100?fromDt=&toDt=&page=&size=` — 탈퇴 기록

- Response `totalCnt`, `list[]{ withdrawDt, joinDt, useDays, adminYn, reasonNm, procCn, procUserNm }`. 회원번호는 넣지 않습니다.

### 3.3 `POST /api/web/admin/dawon/mbr/prf/del/540100/users/search` — 회원 찾기

- Request `{ keyword, email, mobileNo, page, size }`(이메일·휴대전화는 전체 값, 본문으로만). Response `list[]{ userId, userNm, userTypeNm, emailMasked, mobileMasked, joinDt, lastLoginDt }`. 탈퇴한 회원은 나오지 않습니다.

### 3.4 `GET /api/web/admin/dawon/mbr/prf/del/540100/check?userId=` — 탈퇴 전 확인

| 구분 | 필드 | 설명 |
|---|---|---|
| Response | `staffYn` | 직원이면 `Y` (탈퇴 불가) |
|  | `groups[]`: `grpNm`, `otherCnt` | 다른 회원이 있는, 내가 그룹장인 그룹 |
|  | `roomCnt`, `friendCnt` | 나갈 대화방 수, 끊길 친구 수 |

- 이미 탈퇴했거나 없는 회원은 `4040` `COM_E_0015`

### 3.5 `PUT /api/web/admin/dawon/mbr/prf/del/540100` — 대신 처리

| 구분 | 필드 | 필수 | 설명 |
|---|---|---|---|
| Request | `userId`, `reasonCn`(10~500자) | Y | 대상, 본인 확인 방법과 요청 경위 |
|  | `password` | Y | **관리자 본인**의 비밀번호 (틀린 횟수는 로그인과 함께 셈) |
|  | `confirmYn` | Y | `Y` — 본인이 요청한 것을 확인 |
| Response | `withdrawnYn` |  |  |

- 직원은 `4030` `MBR_E_0031`. 처리 순서는 `W_Dawon_MBR_PRF_DEL_040100` §3.2의 2~6과 같습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, UPDATE | 개인정보를 지우고 이름을 "탈퇴한 회원"으로. `WITHDRAW_DT`·`WITHDRAW_REASON_CD`·`WITHDRAW_PROC_CN` |
| `TB_CHAT_ROOM`·`TB_CHAT_ROOM_MBR`·`TB_CHAT_ROOM_TEAM_MBR`·`TB_CHAT_MSG` | SELECT, INSERT, UPDATE | 퇴장, 방장 승계, 안내 글, 안내 글 속 이름 |
| `TB_TASK_ITEM`·`TB_TASK_MBR` | SELECT, UPDATE | 남은 담당자로 전체 상태 다시 계산 |
| `TB_MEMBER_GROUP` | SELECT, UPDATE | 탈퇴, 그룹장 승계, 혼자인 그룹 삭제 |
| `TB_USER_FRIEND`·`TB_NOTICE_MSG`·`TB_USER_PGM_AUTH` | DELETE (알림은 UPDATE·INSERT도) | 친구 두 행, 받은 알림, 개인 권한을 영구 삭제. 내가 보낸 알림은 이름만 바꿈 |
| `TB_USER_INVITE`·`TB_USER_SESSION`·`TB_USER_PWD_HIST` | UPDATE | 남은 초대 취소, 로그인 종료, 암호값 삭제 |
| `TB_COMM_CODE_DTL` | SELECT | `WITHDRAW_REASON` |

## 5. 소켓 이벤트 / R2 처리

모두 커밋한 뒤 공통 `emitWithdrawn()`이 보냅니다.

| 이벤트 | 채널 | 시점 |
|---|---|---|
| `message:new` · `room:member-left` | `room:{ROOM_ID}` | 참여하던 대화방마다. 방장이 바뀌면 `newOwnerUserId` |
| `room:updated` · `task:changed` | 남은 참여자 `user:{USER_ID}` | 목록과 업무 상태 갱신 |
| `friend:removed` · `group:changed` | 친구·그룹 회원 `user:{USER_ID}` | 목록과 배지 갱신 |
| `notice:new` | 새 그룹장 `user:{USER_ID}` | 그룹장을 이어받은 경우(관리자 처리) |
| `auth:logout` | 탈퇴한 회원의 모든 `session:{SESSION_ID}` | 화면이 바로 로그인 전 상태로 |

- 저장 파일: 사업자등록증(`Member\Biz\{USER_ID}`)을 커밋 직전에 지웁니다. 지우지 못하면 탈퇴도 되돌립니다. 업무 증빙은 15일 뒤 기존 배치가 지웁니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2027-01-01 | 신규 | D-70: 신규 채번, Frontend·Backend 개발 완료 (API 5개, Query 6개) | Claude Code |
