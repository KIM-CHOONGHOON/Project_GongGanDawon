# A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 일정·업무(`TSK`) > 상태(`STS`) > 등록(`REG`) |
| 일련번호 | `010200` (Root 01 / Child 02 — 대분류 `TSK` 단위 채번, 상위는 `SHR` 중분류) |
| 상위 화면 | `A_Dawon_TSK_SHR_REG_010000` 일정·약속·업무 공유 등록 |
| 진입 | 대화방 업무 카드 탭, 알림, 대시보드 목록 |
| 목적 | 업무 상태를 완료·지연·미완료로 바꾸고 사유와 사진·파일 증빙을 실시간 공유 |

**화면 구성**
- 상단 업무 요약 카드: 유형, 제목, 마감, 담당자, 현재 상태 칩
- 상태 선택: 완료(`#10B981`) / 지연(`#D99B52`) / 미완료(`#FF5A5F`) — 선택 시 상태 색 변경
- 지연: 사유 코드(필수) + 상세 사유 + **변경 예정일(필수)**
- 미완료: 사유 코드(필수) + 상세 사유(필수)
- 완료: 메모(선택)
- 증빙 첨부: 사진 촬영·앨범·파일 선택, 최대 10개, 업로드 진행률 표시
- 하단: 상태 이력 타임라인(이전 사유·증빙 썸네일)
- 하단 기본 버튼 "상태 공유"

**권한**: 담당자 또는 업무 등록자만 상태를 바꿀 수 있음. 그 외 참여자는 조회만 가능

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_TSK_STS_REG_010200` | `App/Dawon/android/frontend/src/pages/tsk/A_Dawon_TSK_STS_REG_010200.tsx` |
| BE | `A_Dawon_TSK_STS_REG_010200` | – |
| Route | `Route_A_Dawon_TSK_STS_REG_010200` | `App/Dawon/android/router/tsk/Route_A_Dawon_TSK_STS_REG_010200.js` |
| REST API | `RestApi_A_Dawon_TSK_STS_REG_010200` | `App/Dawon/android/restAPI/tsk/RestApi_A_Dawon_TSK_STS_REG_010200.js` |
| Service | `Service_A_Dawon_TSK_STS_REG_010200` | `App/Dawon/android/service/tsk/Service_A_Dawon_TSK_STS_REG_010200.js` |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000001` | 업무와 대화방, 내 참여 여부 조회 |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000002` | 상태 이력 등록 |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000003` | 업무 전체 상태 갱신 (참석자 개인 상태로 재계산, 지연이 아니면 변경 예정일을 지움) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000004` | 증빙 파일 등록 (REF_TYPE=TASK, STS_LOG_ID, 15일 만료) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000005` | 상태 변경 시스템 메시지 등록 |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000006` | 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000007` | 증빙 파일·상태 이력 목록 (파일 상태·만료일시) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000008` | 내 참석자 행 잠금 조회 (FOR UPDATE) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000009` | 내 확인·개인 상태 갱신 (확인·완료일시·사유) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000010` | 참석자·담당자별 상태 목록 (전체 상태 재계산) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000011` | 증빙 파일 조회 (다운로드 권한·만료 확인) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000012` | 친구 여부 확인 (1:1 대화방, 상대는 그 방의 다른 회원) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000013` | 참여자별 안 읽은 수 (실시간 발신용) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000014` | 대화방 현황 집계 (실시간 발신용) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000015` | 등록자 알림 등록 (참석이 어렵다는 응답) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000016` | 업무 잠금 (상태 변경을 한 줄로 세움, FOR UPDATE) |
| Query | `Query_A_Dawon_TSK_STS_REG_010200_000017` | 내 참석 확인만 갱신 (개인 상태·사유는 그대로) |

## 3. 입출력 스펙

### 3.1 `GET /api/android/dawon/tsk/sts/reg/010200?taskId=` — 업무 정보·이력

| 구분 | 필드 | 설명 |
|---|---|---|
| Response `data.task` | `taskId`, `roomId`, `taskTypeCd`, `taskTitle`, `dueDt`, `changedDueDt`, `assigneeUserId`, `assigneeUserNm`, `taskStsCd` | 업무 정보 |
| `data.canEdit` | boolean | 담당자·등록자 여부 |
| `data.logs[]` | `stsLogId`, `beforeStsCd`, `afterStsCd`, `reasonCd`, `reasonCn`, `changedDueDt`, `regUserNm`, `regDt`, `files[]` | 상태 이력 |
| `data.logs[].files[]` | `fileId`, `fileTypeCd`, `orgFileNm`, `fileSize`, `viewUrl` | `viewUrl` = Presigned GET (10분) |

### 3.2 `POST /api/android/dawon/tsk/sts/reg/010200/presign` — R2 업로드 URL 발급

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

### 3.3 `POST /api/android/dawon/tsk/sts/reg/010200` — 상태·사유·증빙 등록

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
- 신규 API `PUT /api/android/dawon/tsk/sts/reg/010200/confirm` `{ taskId, confirmStsCd: ACCEPT / DECLINE }` → `_000008` → `_000009`(`CONFIRM_DT`) → 커밋 후 `task:member-status`.
- 3.1 응답에 `members[]{ userId, userNm, taskMbrRoleCd, confirmStsCd, taskStsCd, doneDt }`, `myRow` 추가. `canEdit` = 내 참석자 행이 있음.

**F-05 공통 파일 전환 (`TB_TASK_FILE` 삭제)**
- presign의 `objectKey`는 `comm/TASK/{TASK_ID}/{FILE_ID}.{ext}`, `FILE_ID`는 `C` + 11자리. 등록은 `_000004`(`TB_COMM_FILE`, `REF_TYPE_CD='TASK'`, `REF_ID=TASK_ID`, `ROOM_ID`, `STS_LOG_ID`, `EXPIRE_DT = 등록 + 15일`).
- `logs[].files[]`에 `fileStsCd`, `expireDt` 추가. `viewUrl`은 `ACTIVE`이고 만료 전일 때만 발급, 아니면 NULL.
- 신규 API `GET /api/android/dawon/tsk/sts/reg/010200/file-url?fileId=` → `_000011` 확인 → Presigned GET 10분. 만료·삭제면 `4040` + `FILE_EXPIRED`/`FILE_DELETED`.
- 표시: 만료 2일 전 "n일 후 만료"(`#D99B52`), 만료 후 회색 자리표시자 + 원본 파일명.

### 3.99 개발 결과 (2027-01-02, 9-3단계) — 위 내용과 다르면 이것이 기준

- **화면**: 상세와 "내 상태 알리기"를 둘로 나눴습니다. 상세 아래 고정 버튼이 내 상태 알리기이고, 고른 상태에 필요한 칸(이유·예정일)만 보입니다. 사진은 찍거나 고르고 문서는 파일에서 고릅니다. **카메라 권한만, 사진 찍기를 누를 때 묻습니다**(사진 전체를 읽는 권한은 묻지 않고, 마이크는 막음). 올린 사진은 눌러 크게 보고, 문서는 임시 폴더에 받아 휴대전화의 열기 창으로 넘깁니다(다음에 열 때 지움). 토큰은 주소에 넣지 않고 머리글로만 보냅니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_TSK_STS_REG_010200`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 4개: `GET /` · `POST /` · `PUT /confirm` · `GET /file`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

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

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `task:status` | `room:{ROOM_ID}` | `{ taskId, taskStsCd, reasonCd, changedDueDt, fileCnt, summary }` | 커밋 후 |
| 발신(BE) | `message:new` | `room:{ROOM_ID}` | 시스템 메시지 객체 | 커밋 후 |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn, lastMsgDt }` | 커밋 후 |

### 5.2 R2 업로드 흐름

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

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 | Claude Code |
| 2026-12-20 | 수정 | F-03·F-05 반영: 참석자 개인 상태·확인 API, 전체 상태 재계산, 증빙 `TB_COMM_FILE` 전환·만료 표시·다운로드 차단 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_TSK_STS_REG_010200` → `A_MeerKat_TSK_STS_REG_010200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_TSK_STS_REG_010200` → `A_Dawon_TSK_STS_REG_010200` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-63: 대응 WEB 화면 개발에서 정한 규칙을 APP 개발 때 똑같이 적용 (수정·취소·다시 진행, 증빙 PC 저장소 저장, `task:changed` 이벤트, 나간 사람 제외). 상세는 WEB 명세의 "개발 반영 (D-63)" | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_TSK_STS_REG_010200` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-3단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
