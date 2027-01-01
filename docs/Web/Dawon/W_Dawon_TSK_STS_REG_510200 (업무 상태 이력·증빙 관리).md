# W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_TSK_STS_REG_010200` · 대응 APP `A_Dawon_TSK_STS_REG_010200`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 일정·업무(`TSK`) > 상태(`STS`) > 등록(`REG`) |
| 일련번호 | `510200` (Root 51 / Child 02 — 대분류 `TSK` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_TSK_STS_REG_010200` 완료·지연·미완료 사유 및 증빙 등록 |
| 상위 화면 | `W_Dawon_TSK_SHR_REG_510000` 관리자 업무 배정 등록 |
| 진입 | 사이드바 "업무 관리", `W_Dawon_CHT_ROM_DTL_520000` 업무 현황 카드, `W_Dawon_TSK_STS_DSH_520000` 목록 |
| 화면 경로 | `/web/admin/dawon/tsk/sts/reg/510200` (쿼리 `?roomId=&taskStsCd=&taskId=`) |
| 접근 권한 | `USER_ROLE_CD = 'ADMIN'` |
| 목적 | 전체 업무와 상태 이력·증빙을 조회하고, **부적절한 증빙 파일을 사유와 함께 삭제**. 관리자는 업무 상태를 대신 바꾸지 않음 |

**화면 구성 (관리자 공통 레이아웃, 목록 + 우측 상세 패널)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 상태(전체/대기/완료/지연/미완료), 유형, 마감 기간, 대화방(검색 선택), 담당자(이름), 키워드(제목) |
| 업무 표 | 열: 업무ID · 상태 칩 · 유형 · 제목 · 대화방 · 담당자 · 마감 · 변경 예정일 · 증빙 수 · 최근 변경 일시 |
| 상세 패널 (560px) | 업무 정보 카드 + 상태 이력 타임라인(변경 전→후, 사유 코드·상세, 작성자, 일시) + 이력별 증빙 파일 그리드 |
| 증빙 파일 카드 | 이미지 썸네일 / 문서 아이콘, 파일명, 크기, 업로더, "원본 보기"(Presigned GET), "삭제"(위험) |
| 삭제 모달 | 삭제 사유(필수, 10~500자), 대화방 안내 메시지 여부(기본 표시), 업로더 알림(항상 발송) |

**동작 규칙**
- 삭제된 파일은 그리드에서 "관리자 삭제됨" 회색 카드로 남기고, 원본 보기는 비활성화합니다.
- 관리자는 상태 변경 입력 영역을 볼 수 없습니다(상태 변경은 담당자·등록자만, 일반 사용자 화면에서).
- 원본 보기 URL은 클릭할 때마다 새로 발급합니다(유효 10분).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_STS_REG_510200` | `Web/Dawon/src/pages/admin/tsk/W_Dawon_TSK_STS_REG_510200.jsx` |
| BE | `W_Dawon_TSK_STS_REG_510200` | – |
| Route | `Route_W_Dawon_TSK_STS_REG_510200` | `backend/src/routes/web/admin/dawon/tsk/Route_W_Dawon_TSK_STS_REG_510200.js` |
| Service | `Service_W_Dawon_TSK_STS_REG_510200` | `backend/src/services/web/admin/dawon/tsk/Service_W_Dawon_TSK_STS_REG_510200.js` |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000001` | 전체 업무 목록 (상태·유형·마감 기간·대화방·담당자·제목, 증빙 수, 페이징) |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000002` | 전체 업무 건수 |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000003` | 업무 상세 |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000004` | 상태 이력·증빙 파일 목록 (파일 상태·만료일시, 삭제한 파일 포함) |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000005` | 삭제할 증빙 파일 잠금 조회 (보관 중인 것만, FOR UPDATE) |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000006` | 증빙 파일 삭제 (FILE_STS_CD=DELETED, 저장 파일은 만료 배치가 지움) |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000007` | 삭제 안내 시스템 메시지 등록 |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000008` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000009` | 업로더 알림 등록 (삭제 사유) |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000010` | 참석자·담당자별 상태 목록 |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000011` | 증빙 파일 열기 (보관 기간 확인) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000012` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_STS_REG_510200_000013` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/admin/dawon/tsk/sts/reg/510200` — 전체 업무 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `taskStsCd`, `taskTypeCd` | string | N | |
| | `dueFromDt`, `dueToDt` | string | N | 최대 1년 |
| | `roomId`, `assigneeKeyword`, `keyword` | string | N | |
| | `page` / `size` | number | N | 기본 1 / 20 |
| Response `data` | `totalCnt` | number | | `_000002` |
| `data.tasks[]` | `taskId`, `taskStsCd`, `taskTypeCd`, `taskTitle` | string | | |
| | `roomId`, `roomNm` | string | | |
| | `assigneeUserId`, `assigneeUserNm` | string | | |
| | `dueDt`, `changedDueDt`, `lastStsDt` | string | | |
| | `fileCnt` | number | | 삭제 제외 증빙 수 |

### 3.2 `GET /api/web/admin/dawon/tsk/sts/reg/510200/detail?taskId=` — 상세

| 구분 | 필드 | 설명 |
|---|---|---|
| Response `data.task` | `_000003` 결과 + `regUserNm` | 업무 정보 |
| `data.logs[]` | `stsLogId`, `beforeStsCd`, `afterStsCd`, `reasonCd`, `reasonNm`, `reasonCn`, `changedDueDt`, `regUserNm`, `regDt` | `_000004` |
| `data.logs[].files[]` | `fileId`, `fileTypeCd`, `orgFileNm`, `mimeType`, `fileSize`, `uploaderUserNm`, `delYn`, `viewUrl` | 삭제된 파일은 `viewUrl` 없음 |

### 3.3 `PUT /api/web/admin/dawon/tsk/sts/reg/510200/file-delete` — 증빙 파일 삭제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `fileIds[]` | array | Y | 1~10개, 같은 업무의 파일 |
| | `reasonCn` | string | Y | 10~500자 |
| | `noticeInRoomYn` | `Y`/`N` | N | 기본 `Y` |
| Response `data` | `deletedCnt` | number | | |

처리 순서 (단일 트랜잭션)
1. `_000005`로 파일과 업무를 잠급니다(FOR UPDATE). 이미 삭제된 파일은 건너뜁니다.
2. `_000006`으로 `DEL_YN='Y'`, `MOD_USER_ID` = 관리자를 설정합니다.
3. `noticeInRoomYn='Y'`이면 `MSG_ID`를 채번해 `_000007`로 시스템 메시지를 등록합니다. 메시지는 "관리자가 '{업무 제목}'의 증빙 파일 n개를 삭제했습니다"이며, 이어서 `_000008`을 실행합니다.
4. 업로더(`TB_COMM_FILE.REG_USER_ID`)마다 `_000009` 알림을 등록합니다. 내용은 사유입니다.
5. 커밋 후 소켓 이벤트를 보냅니다. R2 객체는 즉시 지우지 않고 삭제 배치 대상이 됩니다.

### 3.4 후속 수정 반영 (F-03·F-05, 2026-12-20)

근거: `07_FILE_RETENTION.md` §4~§6, `08_TEAM_SCHEDULE.md` §2.

- 상세에 `members[]{ userNm, taskMbrRoleCd, confirmStsCd, taskStsCd, doneDt }`(`_000010`)를 추가합니다. 관리자는 개인 상태를 대신 바꾸지 않습니다.
- 증빙 파일은 `TB_COMM_FILE`(`REF_TYPE_CD='TASK'`)입니다. 파일 표에 상태(사용 / 만료 / 삭제)와 만료일시를 표시합니다.
- **삭제 규칙 변경**: 기존 "R2 객체 30일 보관 후 배치 삭제"를 폐지합니다. 삭제는 `FILE_STS_CD='DELETED'`·`DEL_YN='Y'`로 바꾸고, R2 객체는 매시 만료 배치(`batch/fileExpireBatch.js`)가 지웁니다(`PURGE_DT` 기록). 만료된 파일은 이미 다운로드할 수 없으므로 삭제 대상에서 제외합니다(`4090`).
- 삭제 커밋 후 `task:file-deleted`를 `room:{ROOM_ID}`로 발신합니다(관리자 화면은 채널에 입장하지 않고 서버가 발신만 함).

### 3.5 개발 반영 (D-67)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/08_TEAM_SCHEDULE.md` §7.

- **`GET …/file?fileId=`(신규)**: 증빙 파일을 엽니다. 화면에는 파일 이름만 보이고 관리자가 누를 때만 부릅니다. 만료 `COM_E_0013`, 삭제 `COM_E_0014`.
- 삭제는 같은 업무의 파일 1~10개. 이미 지웠거나 만료된 파일은 건너뛰고, 하나도 없으면 `TSK_E_0022`. 저장 파일은 `batch/fileExpireBatch.js`가 한 시간 안에 영구 삭제합니다.
- `task:file-deleted`는 만들지 않고 `task:changed`(`action: FILE`)로 통일했습니다. 종료된 방이면 방 안내 글을 생략합니다.
- 목록의 "담당자·참석자" 조건은 그 업무에 속한 모든 사람의 이름에서 찾습니다. `?roomId=`로 한 대화방만, `?taskId=`로 상세를 바로 열 수 있습니다.
- 관리자는 업무 상태를 대신 바꾸지 않습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_TASK_ITEM` | SELECT | 상태는 변경하지 않음 |
| `TB_TASK_STATUS_LOG` | SELECT | |
| `TB_CHAT_ROOM` | SELECT, UPDATE | |
| `TB_CHAT_MSG` | INSERT | 삭제 안내 |
| `TB_USER` | SELECT | |
| `TB_NOTICE_MSG` | INSERT | 업로더에게 사유 안내 |
| `TB_COMM_CODE_DTL` | SELECT | 사유 코드명 |
| `TB_COMM_FILE` | SELECT, UPDATE | 증빙 파일 (F-05). `TB_TASK_FILE`은 2026-12-20 삭제 |
| `TB_TASK_MBR` | SELECT | 참석자별 상태 (F-03) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 삭제 안내 시스템 메시지 | 커밋 후 (`noticeInRoomYn='Y'`) |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn, lastMsgDt }` | 커밋 후 |
| 발신(BE) | `notice:new` | 업로더 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 커밋 후 |

- (F-05) 삭제 후 `task:file-deleted`를 발신해 일반 사용자 화면의 썸네일을 즉시 바꿉니다(아래 F-05 항목).

### 5.2 R2

| 항목 | 규칙 |
|---|---|
| 조회 | 비공개 버킷 Presigned GET (10분), 관리자 화면에서도 동일 |
| 삭제 | `FILE_STS_CD='DELETED'`·`DEL_YN='Y'`. R2 객체는 매시 만료 배치가 삭제(F-05, 30일 보관 폐지) |
| 업로드 | 관리자 화면에서는 업로드하지 않음 |

- (F-05) 발신(BE) `task:file-deleted` → `room:{ROOM_ID}` `{ taskId, fileId }`, 삭제 커밋 후 (수신: `APP/W_Dawon_TSK_STS_REG_010200`, `APP/W_Dawon_CHT_ROM_DTL_020000`)

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (A안: Root +50) | Claude Code |
| 2026-12-20 | 수정 | F-03·F-05 반영: 참석자별 상태 표시, `TB_COMM_FILE` 전환, 30일 보관 폐지 → 만료 배치, `task:file-deleted` 발신 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_STS_REG_510200` → `W_MeerKat_TSK_STS_REG_510200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_STS_REG_510200` → `W_Dawon_TSK_STS_REG_510200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-67: Frontend·Backend 개발 완료 (API 4개 — 파일 열기 신규, Query `_000011`~`_000013` 신규). `task:file-deleted` 대신 `task:changed` | Claude Code |
