# W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_MBR_GRP_REG_010100` · 대응 APP `A_Dawon_MBR_GRP_REG_010100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 그룹(`GRP`) > 등록(`REG`) |
| 일련번호 | `510100` (Root 51 / Child 01) |
| 대응 일반 사용자 | `W_Dawon_MBR_GRP_REG_010100` 회원 및 그룹 등록 |
| 상위 화면 | `W_Dawon_MBR_GRP_LST_510000` 전체 그룹·회원 관리 목록 |
| 화면 경로 | `/web/admin/dawon/mbr/grp/reg/510100` (쿼리 `?mode=register|status|role|group&grpId=&userIds=`) |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` |
| 목적 | 관리자가 회원·그룹을 대신 등록하거나 엑셀로 일괄 등록하고, 회원 상태·권한과 그룹 정보를 변경 |

**화면 구성 (관리자 공통 레이아웃, 상단 탭 4개)**

| 탭 | 구성 |
|---|---|
| ① 대리·일괄 등록 | 그룹 선택(새 그룹: 그룹명·유형·설명·**그룹장 지정** / 기존 그룹 검색) → 회원 입력 표(행 추가, 붙여넣기) 또는 **엑셀 업로드**(양식 다운로드 링크, `.xlsx` 최대 500행) → 검증 결과 표(정상 / 기존 회원 / 이미 소속 / 오류 행 `#FF5A5F`) → "등록" |
| ② 회원 상태 변경 | 대상 회원 표(목록 화면에서 선택된 회원) + 변경할 상태(활성 / 비활성) + **변경 사유(필수)** → "상태 변경" |
| ③ 회원 권한 변경 | 대상 회원 표 + 변경할 권한(일반 사용자 / 관리자) + **변경 사유(필수)** → "권한 변경" (확인 대화상자 필수) |
| ④ 그룹 정보 수정 | 그룹명·유형·설명 수정, 그룹 회원 표에서 체크한 회원 "그룹에서 제외" + **사유(필수)** |

**엑셀 양식 (1행 머리글)**

| 열 | 머리글 | 필수 | 규칙 |
|---|---|---|---|
| A | 이름 | Y | 1~50자 |
| B | 휴대전화 | B·C 중 하나 | 숫자·하이픈, 저장 시 숫자만 |
| C | 이메일 | B·C 중 하나 | 이메일 형식 |
| D | 그룹 내 표시명 | N | 최대 50자 |
| E | 그룹 역할 | N | `회원`(기본) / `관리자` |

**동작 규칙**
- 엑셀은 FE에서 파싱(SheetJS)해 JSON으로 전송합니다. 파일 자체는 서버·R2에 저장하지 않습니다.
- 등록 전에 `check` API로 전체 행을 한 번에 검증하고, 오류 행이 있으면 "오류 행 제외하고 등록" 또는 "취소"를 선택하게 합니다.
- 관리자는 **자기 자신의 권한을 낮출 수 없습니다**(마지막 관리자 보호). 시스템에 관리자가 1명만 남으면 권한 해제를 거부합니다(`4090`).
- 모든 변경 작업은 사유를 필수로 받고, 대상 회원에게 알림(`TB_NOTICE_MSG`)으로 사유를 남깁니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_GRP_REG_510100` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_GRP_REG_510100.jsx` |
| BE | `W_Dawon_MBR_GRP_REG_510100` | – |
| Route | `Route_W_Dawon_MBR_GRP_REG_510100` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_GRP_REG_510100.js` |
| Service | `Service_W_Dawon_MBR_GRP_REG_510100` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_GRP_REG_510100.js` |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000001` | 가입 회원 일괄 조회 (EMAIL_HASH·MOBILE_HASH 목록 IN, ACTIVE) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000002` | (폐지 2026-12-20) 회원 등록 |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000003` | 그룹-회원 등록 (REQUESTED, 거절·취소 행은 재요청) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000004` | 그룹 정보 조회 |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000005` | 회원 상태 변경 |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000006` | 회원 권한 변경 |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000007` | 그룹명·유형·설명 수정 (같은 GRP_ID 전체 행) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000008` | 그룹 회원 제외 (논리 삭제) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000009` | 대상 회원 알림 등록 (변경 사유, 이동 화면) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000010` | 회원 구분 변경 (USER_TYPE_CD) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000011` | 직원 관리자 수 (ADMIN·STAFF·ACTIVE, 마지막 직원 관리자 보호) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000012` | (2026-12-25 신규) 회원 검색 (이름 부분·이메일/휴대전화 해시 일치, 구분·권한·상태, 페이징, 전체 건수 `COUNT(*) OVER()`) |
| Query | `Query_W_Dawon_MBR_GRP_REG_510100_000013` | (2026-12-25 신규) 대상 회원 잠금 조회 (구분·권한·상태, FOR UPDATE) |

## 3. 입출력 스펙

### 3.1 `POST /api/web/admin/dawon/mbr/grp/reg/510100/check` — 중복 일괄 확인

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `grpId` | string | N | 기존 그룹이면 "이미 소속" 판정에 사용 |
| | `rows[]` | array | Y | 1~500행: `{ rowNo, userNm, mobileNo, email }` |
| Response `data.rows[]` | `rowNo` | number | | |
| | `result` | string | | `NEW` / `EXISTS` / `ALREADY_MEMBER` / `ERROR` |
| | `userId`, `userNm` | string | | `EXISTS`·`ALREADY_MEMBER`일 때 |
| | `errorMsg` | string | | `ERROR`일 때 (형식 오류, 파일 내 중복 등) |

### 3.2 `POST /api/web/admin/dawon/mbr/grp/reg/510100` — 대리·일괄 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `grpMode` | string | Y | `NEW` / `EXISTING` |
| | `grpId` | string | EXISTING Y | |
| | `grpNm`, `grpTypeCd`, `grpDesc` | string | NEW Y(설명 제외) | |
| | `ownerUserId` | string | NEW Y | 그룹장 (기존 회원 또는 `members[]` 중 `isOwner=true`) |
| | `members[]` | array | Y | 1~500명: `{ userId?, userNm, mobileNo?, email?, mbrAliasNm?, grpRoleCd?('MEMBER'|'ADMIN'), isOwner? }` |
| Response `data` | `grpId` | string | | |
| | `newUserCnt`, `linkedUserCnt`, `skippedCnt` | number | | 신규 생성 / 기존 회원 연결 / 이미 소속 |

처리 순서 (단일 트랜잭션, 500명 기준 1회 커밋)
1. EXISTING이면 `_000004`로 그룹 확인. NEW면 `GRP_ID`를 채번합니다.
2. `_000001`로 전체 연락처를 IN 조회해 기존 회원을 맵으로 만듭니다.
3. 신규 회원은 `USER_ID`를 채번해 `_000002`로 등록합니다(`INVITED`, `REG_USER_ID` = 관리자).
4. `_000003`으로 그룹-회원을 등록합니다(그룹장 `OWNER`, 나머지는 입력한 역할). `REG_USER_ID` = 관리자ID입니다.

### 3.3 `PUT /api/web/admin/dawon/mbr/grp/reg/510100/user-status` — 회원 상태 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userIds[]` | array | Y | 1~100명 |
| | `userStsCd` | string | Y | `ACTIVE` / `INACTIVE` |
| | `reasonCn` | string | Y | 10~500자 |
| Response `data` | `updatedCnt` | number | | |

- `_000005` 갱신 → 대상마다 `_000009` 알림(`NOTICE_TYPE_CD='SYSTEM'`, 제목 "계정 상태가 변경되었습니다", 내용 = 사유)
- `INACTIVE` 처리된 회원은 다음 API 호출부터 `4010`(인증 미들웨어가 상태 확인)

### 3.4 `PUT /api/web/admin/dawon/mbr/grp/reg/510100/user-role` — 회원 권한 변경

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userIds[]` | array | Y | 1~20명 |
| | `userRoleCd` | string | Y | `USER` / `ADMIN` |
| | `reasonCn` | string | Y | 10~500자 |
| Response `data` | `updatedCnt` | number | | |

- 요청자 본인 포함 시 `4000`, 변경 후 `ADMIN`이 0명이 되면 `4090`
- `_000006` 갱신 → `_000009` 알림. 권한 변경은 대상자의 **다음 토큰 갱신 시** 반영됩니다(Access 토큰 만료 최대 30분).

### 3.5 `PUT /api/web/admin/dawon/mbr/grp/reg/510100/group` — 그룹 정보 수정

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `grpId` | string | Y | |
| | `grpNm`, `grpTypeCd`, `grpDesc` | string | 1개 이상 | |
| Response `data` | `updatedRowCnt` | number | | 같은 `GRP_ID`의 갱신 행 수 (`_000007`) |

### 3.6 `PUT /api/web/admin/dawon/mbr/grp/reg/510100/group-member/remove` — 그룹 회원 제외

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `grpId` | string | Y | |
| | `userIds[]` | array | Y | 그룹장(`OWNER`)은 제외 불가(`4000`) |
| | `reasonCn` | string | Y | 10~500자 |
| Response `data` | `removedCnt` | number | | `_000008` (`DEL_YN='Y'`) + `_000009` 알림 |

### 3.7 후속 수정 반영 (F-07, 2026-12-20)

**이 절이 탭 ① "대리·일괄 등록"과 3.1·3.2의 이전 내용보다 우선합니다.** 관리자는 회원을 대신 만들지 않습니다(`10_AUTH_MEMBER.md` §8).

- 탭 ①의 이름을 **"일괄 가입 요청"**으로 바꿉니다. 엑셀 양식은 그대로 받되, 서버는 휴대전화·이메일을 `blindHash`로 바꿔 `_000001`로 **가입 회원만** 찾습니다.
- 가입 회원 → `_000003`으로 `REQUESTED` 등록 → `_000009` 알림(사유 포함). 대상 회원이 `*_MBR_INV_LST_020100`에서 수락해야 그룹 회원이 됩니다.
- 미가입 행 → 결과 표에 "미가입"으로만 표시합니다. **문자를 보내거나 번호를 저장하지 않습니다**(서버 대량 발송 금지). 초대는 회원 본인이 `*_MBR_INV_REG_020000`에서 합니다.
- 새 그룹의 그룹장 지정도 가입 회원만 가능하며 `REQUESTED`로 들어갑니다. 그룹장이 수락하기 전까지 그룹은 "그룹장 수락 대기"로 표시됩니다.
- `check` 응답: 행마다 `joinedYn`, `userNmMasked`, 오류 사유. 원문 연락처는 응답·로그에 남기지 않습니다.
- 사유(10~500자)는 일괄 가입 요청에도 필수입니다.

### 3.8 후속 수정 반영 (F-15, 2026-12-21)

근거: `docs/Design/13_SYS_AUTH_SITE.md` §2 (결정 D-24).

**신규 API `PUT /api/web/admin/dawon/mbr/grp/reg/510100/user-type` — 회원 구분 변경**

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y | |
| | `userTypeCd` | string | Y | `GENERAL` / `STAFF` / `PLATFORM_PARTNER` |
| | `reasonCn` | string(10~500) | Y | |
| Response `data` | `userTypeCd` | string | 변경 후 |

**처리 순서 (단일 트랜잭션)**: 회원 상태 변경과 같은 잠금 조회 → 자기 자신이면 `4090` → `STAFF`에서 다른 구분으로 바꾸는 대상이 관리자이면 `_000011`로 남은 직원 관리자 수 확인(1명이면 `4090`) → `_000010` → `_000009` 대상 알림(사유) → 커밋 후 권한 캐시 버전 증가, `auth:pgm-changed`·`notice:new` 발신.
- 관리자 화면·사이트 관리는 `USER_ROLE_CD='ADMIN'` **그리고** `USER_TYPE_CD='STAFF'`인 회원만 쓸 수 있으므로, 직원이 아닌 회원에게 관리자 권한을 줄 때는 화면에 경고를 표시합니다.

### 3.9 개발 반영 (2026-12-25) — 회원 탭(직원 등록·관리자 지정·상태 변경)

**이 절이 화면 구성 표와 3.3·3.4·3.8의 이전 내용보다 우선합니다.**

| 항목 | 내용 |
|---|---|
| 구현 범위 | 탭 "회원 구분·권한·상태"(직원 등록 = 구분 변경, 관리자 지정·해제 = 권한 변경, 활성·비활성 = 상태 변경). 탭 "일괄 가입 요청"·"그룹 정보 수정"은 "준비 중" 표시만 하고, 상위 화면 `W_Dawon_MBR_GRP_LST_510000` 개발 때 함께 제공(API `/check`·`/`·`/group`·`/group-member/remove`, Query `_000001`·`_000003`·`_000004`·`_000007`·`_000008` 미작성) |
| 접근 | `requireAuth` + `requireAdmin`(DB `USER_ROLE_CD='ADMIN'` 그리고 `USER_TYPE_CD='STAFF'`, 아니면 `4030 ADMIN_ONLY`) + `requirePgmAuth` + Service 직원 재확인(`STAFF_ONLY`) |
| 회원 찾기 | 상위 목록 화면이 아직 없어 이 화면에 회원 검색 표를 둡니다(이름·이메일·휴대전화·구분·권한·상태, 행 체크 선택). 연락처는 마스킹 값만 표시, 회원번호는 행 식별에만 사용 |
| 자기 보호 | 자기 자신의 구분 변경 `4090 SELF_CHANGE`, 자기 권한·상태 변경 `4000 SELF_CHANGE`. 직원 관리자에서 빠지는 변경(구분 STAFF→다른 구분, 권한 ADMIN→USER, 상태 ACTIVE→INACTIVE) 후 직원 관리자가 0명이면 `4090 LAST_STAFF_ADMIN` |
| 변경 없음 | 같은 구분으로 바꾸면 `4090 NO_CHANGE`. 권한·상태는 이미 같은 값인 회원을 건너뛰고 `skippedCnt`로 알려 줌 |
| 경고 | 직원이 아닌 회원을 관리자로 지정하면 모달·결과에 "관리자 화면은 관리자이면서 직원인 회원만" 경고(`nonStaffAdminCnt`), 관리자 권한이 있는 직원을 다른 구분으로 바꾸면 `adminWithoutStaffYn='Y'` |
| 반영 시점 | 서버 권한 판정은 요청마다 DB를 읽으므로 대상 회원의 **다음 API 요청부터 즉시** 반영(비활성 회원은 `4010`). 메뉴(`pgmAuth[]`)는 `auth:pgm-changed`를 받은 화면이 2초 안에 토큰을 갱신해 바로 바뀜(D-60) |
| 갱신 | 화면이 보일 때 60초 폴링 |
| 상위 화면에서 진입 | `W_Dawon_MBR_GRP_LST_510000`에서 넘어오면 화면 내부 상태(router state)로 `{ users }`(미리 선택) 또는 `{ tab, grpId }`(그룹 탭 열기)를 받습니다. 화면 경로의 `?mode=&grpId=&userIds=`는 쓰지 않습니다(회원번호 주소 노출 방지, 2026-12-25) |

**신규 API `POST /api/web/admin/dawon/mbr/grp/reg/510100/users/search` — 회원 검색**

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `keyword` | string(50) | N | 이름 부분 일치 |
|  | `email` / `mobile` | string | N | 전체 값 일치(서버가 `common/crypto.js`로 해시). 요청 본문으로만 |
|  | `userTypeCd`·`userRoleCd`·`userStsCd` | string | N | 필터 |
|  | `page`·`size` | number | N | size 20·50·100 |
| Response `data` | `totalCnt`, `list[]` |  |  | `{ userId, userNm, emailMasked, mobileMasked, userTypeCd, userRoleCd, userStsCd, regDt, lastLoginDt }` |

- `_000012` 한 번으로 목록·전체 건수를 함께 받습니다. 응답에 암호문·해시는 없습니다.
- 3.3·3.4·3.8의 처리 순서: `_000013` 대상 잠금 → 자기·마지막 직원 관리자 확인(`_000011`) → `_000005`/`_000006`/`_000010` → 대상마다 `_000009` 알림(변경 전→후 + 사유) → 커밋. `user-role` 응답 `{ updatedCnt, skippedCnt, nonStaffAdminCnt }`, `user-status` 응답 `{ updatedCnt, skippedCnt }`, `user-type` 응답 `{ userTypeCd, adminWithoutStaffYn }`

| 파일 | 경로 |
|---|---|
| FE | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_GRP_REG_510100.jsx` (+ `.module.css`), API `Web/Dawon/src/api/W_Dawon_MBR_GRP_REG_510100.api.js` |
| BE | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_GRP_REG_510100.js`, `services/…/Service_W_Dawon_MBR_GRP_REG_510100.js`, `queries/…/Query_W_Dawon_MBR_GRP_REG_510100.js` |

### 3.10 개발 반영 (2026-12-25) — 그룹 탭(일괄 가입 요청·그룹 정보 수정)

**이 절이 화면 구성 표의 ①·④ 탭, 엑셀 처리, 3.1·3.2·3.5·3.6·3.7의 이전 내용보다 우선합니다.**

| 항목 | 내용 |
|---|---|
| 탭 | "회원 구분·권한·상태"(§3.9) · **"일괄 가입 요청"** · **"그룹 정보 수정"**. 그룹 탭은 같은 폴더의 이 화면 전용 하위 컴포넌트(`W_Dawon_MBR_GRP_REG_510100.InviteTab.jsx`·`.GroupTab.jsx`)이며 다른 화면과 공유하지 않습니다 |
| 진입 | 목록 화면(`W_Dawon_MBR_GRP_LST_510000`) 그룹 상세의 "가입 요청 보내기"·"그룹 정보 수정"에서 화면 내부 상태 `{ tab, grpId }`로 열리며 그룹을 자동으로 불러옵니다. 그룹ID를 직접 입력해 "불러오기"도 가능 |
| 엑셀 | SheetJS 대신 **`read-excel-file`(읽기)·`write-excel-file`(양식 내려받기)** 사용(npm `xlsx` 0.18.5의 알려진 취약점 회피, MIT). 브라우저에서만 처리하고 파일은 서버·R2에 올리지 않습니다. 첫 행이 "이름"이면 머리글로 보고 건너뜀, 숫자로 읽힌 휴대전화(앞의 0 누락)는 복원. 엑셀 붙여넣기(탭 구분)·행 직접 입력도 가능, 최대 500행 |
| 검증 결과 | 행마다 `OK`(요청 가능) / `NOT_JOINED`(미가입) / `ALREADY_MEMBER`(이미 소속) / `REQUESTED`(요청 중) / `ERROR`(이름 없음·형식 오류·파일 안 연락처 중복·같은 회원 중복·이메일과 휴대전화가 서로 다른 회원). 가입 회원은 `userNmMasked`(이름 마스킹)·`nameMatchYn`(입력 이름과 일치)만 응답하고 **회원번호·해시·연락처 원문은 응답하지 않습니다** |
| 가입 요청 | `grpMode` `NEW`(그룹ID 채번 `G`+9자리 — 공통 `idGenerator`에 `TB_MEMBER_GROUP` 규칙 추가, 그룹장은 가입 회원의 이메일·휴대전화로 지정하고 `OWNER`·`REQUESTED`, 회원 행 없이 그룹만 만들 수도 있음) / `EXISTING`. 서버가 검증을 다시 하고 `OK` 행만 `_000003`으로 `REQUESTED` 등록(거절·취소·제외 행은 재요청으로 갱신, 수락·요청 중은 건너뜀), 대상마다 `_000009` 알림(그룹명·역할·사유). 응답 `{ grpId, newGroupYn, ownerRequestedYn, requestedNewCnt, okCnt, notJoinedCnt, alreadyCnt, requestedCnt, errorCnt, rows[] }`. 그룹장 미가입은 `4000 OWNER_NOT_JOINED`, 삭제된 그룹은 `4090 GROUP_DELETED` |
| 그룹 정보 수정 | **사유 10~500자 필수**(관리자 변경 규칙), 바뀐 내용이 없으면 `4090 NO_CHANGE`, 같은 그룹ID 전체 행 수정(`_000007`) 후 그룹장에게 알림 |
| 회원 제외 | 1~100명, 그룹장 포함 시 `4000 OWNER_REMOVE`, 그룹에 없거나 이미 제외된 회원 `4040`. `_000008` 논리 삭제 후 제외 회원마다 알림 |
| 수락 | 대상 회원은 `W_Dawon_MBR_INV_LST_020100`(받은 초대·소속 수락)에서 수락해야 그룹 회원이 됩니다. **이 화면은 아직 개발 전**이라 그때까지 요청은 "수락 대기"로 남습니다 |

**신규 API `GET /api/web/admin/dawon/mbr/grp/reg/510100/group?grpId=` — 그룹 정보·회원**

| 구분 | 필드 | 설명 |
|---|---|---|
| Response `data.group` | `grpId`, `grpNm`, `grpTypeCd`, `grpDesc`, `delYn` | 모든 행이 삭제면 `delYn='Y'` |
| `data.members[]` | `userId`(행 식별용, 화면 미표시), `userNm`, `mbrAliasNm`, `grpRoleCd`, `joinStsCd`, `delYn`, `userStsCd`, `mobileNoMasked`, `emailMasked`, `joinDt` | 그룹장 → 관리자 → 회원 순 |

- `_000004`(그룹 행 잠금 조회)를 조회 API에서도 짧은 읽기 트랜잭션 안에서 씁니다. `_000001`은 연락처 해시 목록을 `JSON_TABLE`로 펼쳐 유니크 인덱스로 찾습니다(SQL 문자열 결합 없음).
- `PUT /group` 요청에 `reasonCn`(10~500) 추가.

| 파일 | 경로 |
|---|---|
| FE | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_GRP_REG_510100.jsx` + `.InviteTab.jsx` + `.GroupTab.jsx` + `.module.css`, API `Web/Dawon/src/api/W_Dawon_MBR_GRP_REG_510100.api.js` |
| BE | Route·Service·Query `*_W_Dawon_MBR_GRP_REG_510100.js`, 공통 `backend/src/common/idGenerator.js`(그룹ID)·`crypto.js`(`maskName`) |

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, INSERT, UPDATE | 상태(`USER_STS_CD`)·권한(`USER_ROLE_CD`) 변경 |
| `TB_MEMBER_GROUP` | SELECT, INSERT, UPDATE | 그룹 정보는 같은 `GRP_ID` 전체 행을 함께 수정 |
| `TB_NOTICE_MSG` | INSERT | 변경 사유 기록·안내 (`REG_USER_ID` = 관리자) |
| `TB_USER` | SELECT | (F-07) 해시 조회만, INSERT 폐지 |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 상태·권한 변경, 그룹 제외 커밋 후 |

- `notice:new`는 알림함 `W_Dawon_MBR_NTC_LST_050000`과 종 모양 알림이 받습니다(D-60).
- R2: 없음 (엑셀 파일은 브라우저에서만 처리)

- (F-15) 발신(BE) `auth:pgm-changed` → 대상 `user:{USER_ID}` `{ scope: 'USER', pgmAuthVer }`, 구분 변경 커밋 후

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50) | Claude Code |
| 2026-12-20 | 수정 | F-07 반영: 대리 회원 등록 폐지(`_000002` 폐지) → 가입 회원 일괄 가입 요청, 미가입은 표시만 | Claude Code |
| 2026-12-21 | 수정 | F-15 반영: 회원 구분 변경 API, 마지막 직원 관리자 보호 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_GRP_REG_510100` → `W_MeerKat_MBR_GRP_REG_510100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_GRP_REG_510100` → `W_Dawon_MBR_GRP_REG_510100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-25 | 수정 | 개발(회원 탭): 직원 등록(구분 변경)·관리자 지정(권한 변경)·상태 변경 FE·BE, 회원 검색 API·Query `_000012`·대상 잠금 Query `_000013` 신규 채번, 그룹 탭은 상위 목록 화면과 함께(§3.9) | Claude Code |
| 2026-12-25 | 수정 | 상위 목록 화면에서 넘긴 선택 회원 미리 선택·탭 열기(화면 내부 상태), 주소 파라미터 폐지 | Claude Code |
| 2026-12-25 | 수정 | 그룹 탭 개발: 일괄 가입 요청(검증·등록, 엑셀 읽기·양식, 새 그룹 채번)·그룹 정보 수정(사유 필수)·회원 제외, 그룹 조회 API 추가, Query `_000001`·`_000003`·`_000004`·`_000007`·`_000008` 구현(신규 채번 없음), 엑셀 라이브러리 `read-excel-file`·`write-excel-file`(§3.10) | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 모든 변경 알림을 커밋 뒤 `notice:new`로, 구분·권한 변경은 `auth:pgm-changed`로도 발신(대상 화면이 메뉴를 바로 새로 받음). `_000009`에 이동 화면(`LINK_PGM_ID`) 추가 — 그룹 가입 요청은 받은 초대 화면. 신규 채번 없음 | Claude Code |
