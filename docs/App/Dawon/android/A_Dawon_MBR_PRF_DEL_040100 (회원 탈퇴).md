# A_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴)

> 대응 WEB 일반 사용자: `W_Dawon_MBR_PRF_DEL_040100` · 대응 WEB 관리자: `W_Dawon_MBR_PRF_DEL_540100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 회원 정보(`PRF`) > 삭제(`DEL`) |
| 일련번호 | `040100` (Root 04 / Child 01) |
| 상위 화면 | `A_Dawon_MBR_PRF_UPD_040000` 회원 정보·사업자 정보 |
| 진입 | 내 정보 맨 아래 "회원 탈퇴" |
| 화면 경로 | `/android/dawon/mbr/prf/del/040100` |
| 접근 권한 | 로그인한 회원 본인 |
| 목적 | 본인이 앱 안에서 직접 탈퇴 (앱 마켓은 앱 안의 계정 삭제 기능을 요구함) |
| 근거 | 결정 D-70, `docs/Design/10_AUTH_MEMBER.md` §12 |

**개발 상태**: 2027-01-02 개발 완료(§3.99).

**화면 구성 (390×844)**: WEB과 같은 내용을 1열로 보입니다. 끝나면 로그인 화면으로 돌아가고 기기에 저장한 로그인 정보와 푸시 토큰을 지웁니다.

**지우는 것과 남기는 것**은 `docs/Design/10_AUTH_MEMBER.md` §12가 기준입니다.


## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_MBR_PRF_DEL_040100` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_PRF_DEL_040100.tsx`, `App/Dawon/android/frontend/src/api/A_Dawon_MBR_PRF_DEL_040100.api.ts` |
| BE | `A_Dawon_MBR_PRF_DEL_040100` | – |
| Route | `Route_A_Dawon_MBR_PRF_DEL_040100` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_PRF_DEL_040100.js` |
| REST API | `RestApi_A_Dawon_MBR_PRF_DEL_040100` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_PRF_DEL_040100.js` |
| Service | `Service_A_Dawon_MBR_PRF_DEL_040100` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_PRF_DEL_040100.js` |
| Query 파일 | `Query_A_Dawon_MBR_PRF_DEL_040100` | `App/Dawon/android/Query/mbr/Query_A_Dawon_MBR_PRF_DEL_040100.js` |
| Query | `Query_A_Dawon_MBR_PRF_DEL_040100_000001` | 본인 잠금 조회 (비밀번호 확인용, 응답에 넣지 않음, FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_PRF_DEL_040100_000002` | 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) |

- 실제로 지우는 SQL은 공통 `backend/src/common/mbr/withdraw.js`에만 있습니다(본인 탈퇴와 관리자 처리가 똑같이 지우게 하기 위해). Query 번호를 따로 두지 않습니다.

## 3. 입출력 스펙

- 공통: `requireAuth` + `requirePgmAuth`. 회원번호는 토큰에서만 가져옵니다. 응답은 저장하지 않습니다(`no-store`).

### 3.1 `GET /api/android/dawon/mbr/prf/del/040100` — 탈퇴 전 확인

| 구분 | 필드 | 설명 |
|---|---|---|
| Response | `staffYn` | 직원이면 `Y` (탈퇴 불가) |
|  | `groups[]`: `grpNm`, `otherCnt` | 다른 회원이 있는, 내가 그룹장인 그룹 |
|  | `roomCnt`, `friendCnt` | 나갈 대화방 수, 끊길 친구 수 |
|  | `canYn`, `reasons[]` | 지금 탈퇴할 수 있는지, 탈퇴 이유 목록(`WITHDRAW_REASON`) |

### 3.2 `POST /api/android/dawon/mbr/prf/del/040100` — 탈퇴

| 구분 | 필드 | 필수 | 설명 |
|---|---|---|---|
| Request | `password` | Y | 현재 비밀번호 (본문으로만) |
|  | `confirmYn` | Y | `Y` — 되돌릴 수 없다는 안내 확인. 아니면 `MBR_E_0033` |
|  | `reasonCd` | N | 탈퇴 이유 |
| Response | `withdrawnYn` |  | 로그인 쿠키도 지움 |

| 오류 | 경우 |
|---|---|
| `4000` `AUT_E_0021` / `4030` `AUT_E_0022` | 비밀번호가 틀림(남은 횟수) / 5번 틀려 10분 잠김 — 로그인과 함께 셈 |
| `4030` `MBR_E_0031` | 공간다원 직원 |
| `4090` `MBR_E_0032` | 다른 회원이 있는 그룹의 그룹장 |

**처리 순서 (한 트랜잭션, 공통 `withdrawMember`)**
1. 회원 잠금 → 비밀번호 확인 → 막히는 조건 확인
2. 참여 중인 대화방마다 퇴장: 방장이면 가장 먼저 들어온 회원이 이어받고, 아무도 없으면 종료. 맡았던 업무의 전체 상태를 다시 계산
3. 팀·그룹에서 나감. 혼자인 그룹은 삭제하고 보낸 가입 요청은 취소
4. 안내 글과 내가 보낸 알림 속 "{이름}님"을 "탈퇴한 회원님"으로 바꿈
5. 친구·받은 알림·개인 권한 삭제, 남은 초대 취소, 모든 로그인 종료, 비밀번호 암호값 삭제
6. 회원 정보 삭제(이메일 해시는 임의 값으로) → 사업자등록증 파일 삭제 → 커밋

### 3.99 개발 결과 (2027-01-02, 9-4단계) — 위 내용과 다르면 이것이 기준

- **화면**: 내 정보 화면 맨 아래에서 엽니다. 2단계(지워지는 것 → 이유·비밀번호·확인)입니다. 그룹장이거나 직원이면 첫 단계에서 막고 그룹으로 보냅니다. 끝나면 기기에 저장한 로그인을 지우고 로그인 화면으로 돌아갑니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_PRF_DEL_040100`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 2개: `GET /` · `POST /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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
| 2027-01-01 | 신규 | D-70: 신규 채번·명세 작성 (코드는 APP 단계) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_PRF_DEL_040100` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-4단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
