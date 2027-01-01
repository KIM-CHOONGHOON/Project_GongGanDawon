# W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_TSK_STS_REG_010200` · 대응 관리자 `W_Dawon_TSK_STS_REG_510200`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 일정·업무(`TSK`) > 상태(`STS`) > 등록(`REG`) |
| 일련번호 | `010200` (Root 01 / Child 02 — 대분류 `TSK` 단위 채번) |
| 대응 APP | `A_Dawon_TSK_STS_REG_010200` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_TSK_STS_REG_510200` |
| 상위 화면 | `W_Dawon_TSK_SHR_REG_010000` 일정·약속·업무 공유 등록 |
| 화면 경로 | `/web/dawon/tsk/sts/reg/010200` |
| 접근 권한 | 조회: 대화방 참여자 / 상태 변경: 담당자 또는 업무 등록자 |
| 목적 | 업무 상태를 완료·지연·미완료로 바꾸고 사유와 사진·파일 증빙을 실시간 공유 |

**화면 구성 (중앙 모달 960×720, 좌우 2분할)**

| 영역 | 구성 |
|---|---|
| 좌측 (400px) | 업무 요약 카드(유형, 제목, 마감, 담당자, 현재 상태 칩) + **상태 이력 타임라인**(변경 전→후, 사유, 증빙 썸네일, 작성자, 일시) |
| 우측 상태 선택 | 완료(`#10B981`) / 지연(`#D99B52`) / 미완료(`#FF5A5F`) 카드형 라디오, 선택 시 상태 색 |
| 우측 입력 | 지연: 사유 코드* + 상세 사유 + 변경 예정일* / 미완료: 사유 코드* + 상세 사유* / 완료: 메모 |
| 증빙 첨부 | **드래그앤드롭 영역** + "파일 선택" 버튼, 최대 10개. 이미지 미리보기 그리드, 파일별 진행률·제거 버튼 |
| 하단 버튼 | "취소" (보조) / "상태 공유" (기본, 업로드 중에는 비활성) |

**동작 규칙**
- 담당자 또는 업무 등록자만 우측 입력 영역이 활성화됩니다. 그 외 참여자는 좌측 이력만 조회합니다.
- 이미지 썸네일을 클릭하면 라이트박스로 원본(Presigned GET)을 표시합니다.
- 업로드 중 모달을 닫으면 진행 중 업로드를 취소합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_TSK_STS_REG_010200` | `Web/Dawon/src/pages/user/tsk/W_Dawon_TSK_STS_REG_010200.jsx` |
| BE | `W_Dawon_TSK_STS_REG_010200` | – |
| Route | `Route_W_Dawon_TSK_STS_REG_010200` | `backend/src/routes/web/user/dawon/tsk/Route_W_Dawon_TSK_STS_REG_010200.js` |
| Service | `Service_W_Dawon_TSK_STS_REG_010200` | `backend/src/services/web/user/dawon/tsk/Service_W_Dawon_TSK_STS_REG_010200.js` |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000001` | 업무와 대화방, 내 참여 여부 조회 |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000002` | 상태 이력 등록 |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000003` | 업무 전체 상태 갱신 (참석자 개인 상태로 재계산, 지연이 아니면 변경 예정일을 지움) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000004` | 증빙 파일 등록 (REF_TYPE=TASK, STS_LOG_ID, 15일 만료) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000005` | 상태 변경 시스템 메시지 등록 |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000006` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000007` | 증빙 파일·상태 이력 목록 (파일 상태·만료일시) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000008` | 내 참석자 행 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000009` | 내 확인·개인 상태 갱신 (확인·완료일시·사유) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000010` | 참석자·담당자별 상태 목록 (전체 상태 재계산) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000011` | 증빙 파일 조회 (다운로드 권한·만료 확인) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000012` | 친구 여부 확인 (1:1 대화방, 상대는 그 방의 다른 회원) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000013` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000014` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000015` | 등록자 알림 등록 (참석이 어렵다는 응답) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000016` | 업무 잠금 (상태 변경을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) |
| Query | `Query_W_Dawon_TSK_STS_REG_010200_000017` | 내 참석 확인만 갱신 (개인 상태·사유는 그대로) (2027-01-01 추가) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/dawon/tsk/sts/reg/010200?taskId=` — 업무 정보·이력

| 구분 | 필드 | 설명 |
|---|---|---|
| Response `data.task` | `taskId`, `roomId`, `taskTypeCd`, `taskTitle`, `dueDt`, `changedDueDt`, `assigneeUserId`, `assigneeUserNm`, `taskStsCd` | 업무 정보 |
| `data.canEdit` | boolean | 담당자·등록자 여부 |
| `data.logs[]` | `stsLogId`, `beforeStsCd`, `afterStsCd`, `reasonCd`, `reasonCn`, `changedDueDt`, `regUserNm`, `regDt`, `files[]` | 상태 이력 |
| `data.logs[].files[]` | `fileId`, `fileTypeCd`, `orgFileNm`, `fileSize`, `viewUrl` | `viewUrl` = Presigned GET (10분) |

### 3.2 `POST /api/web/dawon/tsk/sts/reg/010200/presign` — R2 업로드 URL 발급 (폐지 2027-01-01, D-63)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `taskId` | string | Y | |
| | `files[]` | array | Y | 1~10개 |
| | `files[].orgFileNm` | string | Y | 원본 파일명 |
| | `files[].mimeType` | string | Y | 허용 형식만 |
| | `files[].fileSize` | number | Y | 20MB 이하 |
| Response `data.uploads[]` | `fileId` | string | | 미리 채번한 파일ID |
| | `objectKey` | string | | `comm/TASK/{TASK_ID}/{FILE_ID}.{ext}` (F-05) |
| | `uploadUrl` | string | | Presigned PUT (10분) |

### 3.3 `POST /api/web/dawon/tsk/sts/reg/010200` — 상태·사유·증빙 등록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `taskId` | string | Y | |
| | `afterStsCd` | string | Y | `DONE` / `DELAYED` / `INCOMPLETE` |
| | `reasonCd` | string | 지연·미완료 Y | `STS_REASON` 코드 |
| | `reasonCn` | string(1000) | 미완료 Y | 상세 사유 / 완료 메모 |
| | `changedDueDt` | string | 지연 Y | 현재 마감 이후 |
| | `files[]` | array | N | 업로드 완료한 파일: `{ fileId, objectKey, orgFileNm, mimeType, fileSize }` |
| Response `data` | `stsLogId` | string | | |
| | `taskStsCd` | string | | 변경 후 상태 |
| | `summary` | object | | `{ doneCnt, delayedCnt, incompleteCnt, pendingCnt }` |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000001`로 업무를 잠그고(FOR UPDATE) 권한·참여 여부 확인
2. 입력 검증(상태별 필수값), 업로드 파일은 R2 `HeadObject`로 존재·크기 확인 (`objectKey`가 해당 `TASK_ID` 경로인지 검사)
3. `STS_LOG_ID` 채번 → `_000002` 이력 등록
4. `_000003` 업무 상태 갱신 (`DONE`이면 `DONE_DT=NOW()`, `DELAYED`이면 `CHANGED_DUE_DT` 반영)
5. 파일마다 `_000004` 메타 등록 (`STS_LOG_ID` 연결)
6. `MSG_ID` 채번 → `_000005` 시스템 메시지("{이름}님이 '{제목}'을(를) 지연으로 변경했습니다") → `_000006` 최근 메시지 갱신
7. 커밋 후 요약 집계·소켓 emit. 실패 시 롤백(이미 R2에 올라간 객체는 고아 정리 배치 대상)

### 3.4 후속 수정 반영 (F-03·F-05, 2026-12-20)

근거: `08_TEAM_SCHEDULE.md` §2·§5, `07_FILE_RETENTION.md` §4~§6 (결정 D-22). **이 절이 3.1~3.3의 이전 내용보다 우선합니다.**

**F-03 개인별 상태**
- 상태 등록은 **내 참석자 행**(`_000008`)을 바꿉니다: `_000009`로 `TASK_STS_CD`·사유·완료일시. 참석자 행이 없는 등록자는 상태를 바꿀 수 없습니다(`4030`).
- 이어서 `_000010`로 모든 참석자·담당자 상태를 읽어 업무 전체 상태를 계산합니다: 담당자(없으면 참석자) 중 `INCOMPLETE`가 있으면 `INCOMPLETE`, 아니고 `DELAYED`가 있으면 `DELAYED`, 모두 `DONE`이면 `DONE`, 그 밖은 `PENDING`. 바뀌었을 때만 `_000003`.
- 신규 API `PUT /api/web/dawon/tsk/sts/reg/010200/confirm` `{ taskId, confirmStsCd: ACCEPT / DECLINE }` → `_000008` → `_000009`(`CONFIRM_DT`) → 커밋 후 `task:member-status`.
- 3.1 응답에 `members[]{ userId, userNm, taskMbrRoleCd, confirmStsCd, taskStsCd, doneDt }`, `myRow` 추가. `canEdit` = 내 참석자 행이 있음.

**F-05 공통 파일 전환 (`TB_TASK_FILE` 삭제)**
- presign의 `objectKey`는 `comm/TASK/{TASK_ID}/{FILE_ID}.{ext}`, `FILE_ID`는 `C` + 11자리. 등록은 `_000004`(`TB_COMM_FILE`, `REF_TYPE_CD='TASK'`, `REF_ID=TASK_ID`, `ROOM_ID`, `STS_LOG_ID`, `EXPIRE_DT = 등록 + 15일`).
- `logs[].files[]`에 `fileStsCd`, `expireDt` 추가. `viewUrl`은 `ACTIVE`이고 만료 전일 때만 발급, 아니면 NULL.
- 신규 API `GET /api/web/dawon/tsk/sts/reg/010200/file-url?fileId=` → `_000011` 확인 → Presigned GET 10분. 만료·삭제면 `4040` + `FILE_EXPIRED`/`FILE_DELETED`.
- 표시: 만료 2일 전 "n일 후 만료"(`#D99B52`), 만료 후 회색 자리표시자 + 원본 파일명.

### 3.5 개발 반영 (D-63)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.**

- **화면**: 지금 보던 화면 위에 가운데 창으로 엽니다(주소 `?task={업무ID}`). 화면 경로 `?taskId=`로 들어오면 달력 위에 열리며, 알림함의 "바로 가기"도 이 주소를 씁니다. 왼쪽은 일정·참석자·상태 이력, 오른쪽은 내 참석과 내 상태입니다.
- **누가**: 조회는 지금 대화방에 있는 사람, 참석 확인과 상태 변경은 그 일정의 참석자·담당자 본인. 종료된 방과 친구가 아닌 1:1 방은 조회만 됩니다(`lockText`).

| Method | 경로 | 요청 | 응답 |
|---|---|---|---|
| GET | `/api/web/dawon/tsk/sts/reg/010200?taskId=` | – | `task`, `members[]{ userId, dispNm, taskMbrRoleCd·Nm, confirmStsCd·Nm, taskStsCd·Nm, leftYn, meYn }`, `myRow`, `canEditYn`, `lockText`, `reasons[]`, `logs[]{ stsLogId, beforeStsNm, afterStsCd·Nm, reasonNm, reasonCn, changedDueDt, regDispNm, regDt, files[]{ fileId, fileTypeCd, orgFileNm, fileSize, fileStsCd, leftDays } }` |
| POST | `/api/web/dawon/tsk/sts/reg/010200?taskId=` | multipart: `afterStsCd`(`DONE`·`DELAYED`·`INCOMPLETE`·`PENDING`), `reasonCd`, `reasonCn`, `changedDueDt`, `files[]` | `stsLogId`, `taskStsCd` |
| PUT | `/api/web/dawon/tsk/sts/reg/010200/confirm` | `taskId`, `confirmStsCd`(`ACCEPT`·`DECLINE`) | `confirmStsCd` |
| GET | `/api/web/dawon/tsk/sts/reg/010200/file?fileId=&thumbYn=` | – | 파일(또는 미리보기 사진) |

- `/presign`과 `/file-url`은 폐지했습니다. 파일은 상태를 알릴 때 함께 올리고, 볼 때도 서버가 권한과 보관 기간을 확인해 읽어 줍니다.
- **다시 진행**(`PENDING`): 완료·지연·미완료로 알린 것을 되돌립니다. 이력은 남습니다.
- 상태를 알리면 참석으로 봅니다. 참석 확인만 바꿀 때는 상태와 사유를 건드리지 않습니다(`_000017`). "어려워요"는 등록자에게 알림을 보냅니다.
- 전체 상태는 `common/tsk/taskRule.js`의 `calcTaskSts`로 계산하고 **대화방을 나간 사람은 뺍니다**. 나가거나 내보내질 때도 다시 계산합니다.
- **증빙 파일**: `gonggandawon\Task\Evidence\{연월}\`에 임의 이름으로 저장합니다. 20MB·10개까지, 형식은 확장자가 아니라 내용으로 확인하고 HEIC는 받지 않습니다(`COM_E_0011`). 사진은 촬영 위치 정보를 지운 JPEG로 바꿉니다. 저장이 되돌려지면 방금 쓴 파일도 지웁니다.
- 보관 15일이 지나면 `batch/fileExpireBatch.js`가 매시간 파일을 영구 삭제하고 `EXPIRED`로 바꿉니다. 화면에는 파일 이름과 안내만 남습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_TASK_ITEM` | SELECT(FOR UPDATE), UPDATE | |
| `TB_CHAT_ROOM_MBR` | SELECT | 참여 검증 |
| `TB_TASK_STATUS_LOG` | SELECT, INSERT | |
| `TB_CHAT_MSG` | INSERT | 시스템 메시지 |
| `TB_CHAT_ROOM` | UPDATE | 최근 메시지 |
| `TB_TASK_MBR` | SELECT, UPDATE | 참석자 개인 상태·확인 (F-03) |
| `TB_COMM_FILE` | SELECT, INSERT | 증빙 파일 15일 보관 (F-05). `TB_TASK_FILE`은 2026-12-20 삭제 |
| `TB_USER_FRIEND` | SELECT | 1:1 방 친구 확인 (D-63) |
| `TB_NOTICE_MSG` | INSERT | 참석이 어렵다는 응답 (D-63) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `task:status` | `room:{ROOM_ID}` | `{ taskId, taskStsCd, reasonCd, changedDueDt, fileCnt, summary }` | 커밋 후 |
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 시스템 메시지 객체 | 커밋 후 |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn, lastMsgDt }` | 커밋 후 |

### 5.2 R2 업로드 흐름 (보류 — R2로 옮긴 뒤 다시 정함, D-55·D-63)

```
FE ──(1) presign 요청──▶ BE : FILE_ID 채번, objectKey·uploadUrl 발급
FE ──(2) PUT uploadUrl──▶ R2 : 파일 직접 업로드 (진행률 표시)
FE ──(3) 상태 등록 + files[]──▶ BE : HeadObject 검증 → TB_COMM_FILE 등록
FE ◀─(4) task:status / message:new── BE(Socket)
```

| 항목 | 규칙 |
|---|---|
| 허용 MIME | `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `application/pdf`, Office(xlsx/docx/pptx), `application/x-hwp`, `text/plain` |
| 크기 | 파일당 20MB, 1회 10개 |
| 이미지 | FE에서 긴 변 2,048px로 리사이즈 후 업로드 (HEIC는 JPEG 변환) |
| 조회 | 비공개 버킷, Presigned GET 10분 |
| 고아 객체 | DB에 없는 `task/` 객체는 24시간 뒤 배치 삭제 |

- (F-03) 발신(BE) `task:member-status` → `room:{ROOM_ID}` `{ taskId, userId, confirmStsCd, taskStsCd, taskSummaryStsCd }`, 커밋 후. 전체 상태가 바뀌면 기존 `task:status`도 발신
- (F-05) 수신 `task:file-deleted` → 이력의 썸네일을 "삭제된 파일입니다"로 교체 (발신: `W_Dawon_TSK_STS_REG_510200`)
- (F-05) R2 객체 키 `comm/TASK/{TASK_ID}/{FILE_ID}.{ext}` (기존 `task/...` 폐지)

- **소켓 (D-63)**: 일정이 등록·수정·취소되거나 상태·참석 확인이 바뀌면 그 대화방 참여자마다 `user:{USER_ID}` 채널로 **`task:changed`** 하나를 보냅니다: `{ roomId, action: CREATED | UPDATED | CANCELED | STATUS | CONFIRM, task: { taskId, taskTypeCd, taskTitle, startDt, dueDt, allDayYn, taskStsCd, cancelYn } | null, summary: { doneCnt, delayedCnt, incompleteCnt, pendingCnt } }`. 위의 `task:created`·`task:status`·`task:member-status`를 대신합니다(대화방을 열지 않은 달력·현황 화면도 받게 하기 위함). 커밋 뒤 발신.
- **파일 (D-63)**: R2를 쓰지 않습니다. PC 저장소에 두고 `common/storage.js`로만 읽고 씁니다. `TB_COMM_FILE.SAVE_KEY`는 나중에 R2 객체 키로 그대로 씁니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_TSK_STS_REG_010200` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-03·F-05 반영: 참석자 개인 상태·확인 API, 전체 상태 재계산, 증빙 `TB_COMM_FILE` 전환·만료 표시·다운로드 차단 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_TSK_STS_REG_010200` → `W_MeerKat_TSK_STS_REG_010200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_TSK_STS_REG_010200` → `W_Dawon_TSK_STS_REG_010200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: Frontend·Backend 개발 완료 (API 4개 — `/file` 신규, `/presign`·`/file-url` 폐지, Query `_000012`~`_000017` 신규). 다시 진행, 증빙 PC 저장소 저장·15일 자동 삭제, 나간 사람 제외 | Claude Code |
