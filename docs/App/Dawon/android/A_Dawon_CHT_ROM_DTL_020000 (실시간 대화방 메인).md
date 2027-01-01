# A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 | 안드로이드 (iOS는 `I_` 같은 번호, D-72) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 상세(`DTL`) |
| 일련번호 | `020000` (Root 02) |
| 진입 | `A_Dawon_CHT_ROM_LST_010000`, `A_Dawon_CHT_ROM_REG_010100`, 알림 |
| 이동 화면 | `A_Dawon_TSK_SHR_REG_010000` 업무 공유 등록, `A_Dawon_TSK_STS_REG_010200` 사유·증빙 등록, `A_Dawon_TSK_STS_DSH_020000` 현황 대시보드 |
| 목적 | 실시간 대화와 업무 카드 공유, 상단 현황 요약 바로 진행 상황을 함께 확인 |

**화면 구성**
- 헤더: 방 이름, 참여자 수, 우측 대시보드 아이콘 → `A_Dawon_TSK_STS_DSH_020000`
- **현황 요약 바(고정)**: 완료 / 지연 / 미완료 / 대기 건수 칩. 미완료가 있으면 맨 앞 + 공간톡 "시무룩" 아이콘. 칩 탭 → 대시보드(해당 상태 필터)
- 메시지 영역: 내 말풍선(`#D99B52`), 상대 말풍선(흰색 + `#F0E4D4` 테두리), 시스템 메시지(가운데 캡션), **업무 카드**(유형·제목·마감·담당자·상태 칩, 탭 시 `A_Dawon_TSK_STS_REG_010200`)
- 위로 스크롤 시 이전 메시지 30건씩 로드
- 입력창: 텍스트 입력, `+` 메뉴(일정·약속·업무 공유 → `A_Dawon_TSK_SHR_REG_010000`)

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/android/frontend/src/pages/cht/A_Dawon_CHT_ROM_DTL_020000.tsx` |
| BE | `A_Dawon_CHT_ROM_DTL_020000` | – |
| Route | `Route_A_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/android/router/cht/Route_A_Dawon_CHT_ROM_DTL_020000.js` |
| REST API | `RestApi_A_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/android/restAPI/cht/RestApi_A_Dawon_CHT_ROM_DTL_020000.js` |
| Service | `Service_A_Dawon_CHT_ROM_DTL_020000` | `App/Dawon/android/service/cht/Service_A_Dawon_CHT_ROM_DTL_020000.js` (소켓 핸들러 포함) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000001` | 참여자 여부 확인 (방 운영 중 DEL_YN='N', 내 행 LEAVE_YN='N') |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000002` | 대화방 정보·참여자 조회 (방 종류·내 알림 단계·종료 여부) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000003` | 메시지 목록 (beforeMsgId 기준 30건, 파일 상태·만료일시) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000004` | 메시지 등록 (TEXT·FILE·SYSTEM) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000005` | 대화방 최근 메시지 갱신 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000006` | 읽음 위치 갱신 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000007` | 현황 요약 바 집계 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000008` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 여부) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000009` | (폐지 2027-01-02, D-72 — 만들지 않음) 내 방별 알림 단계 갱신 (NOTI_LEVEL_CD·NOTI_YN) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000010` | (폐지 2027-01-02, D-72 — 만들지 않음) 초대 참여자 등록 (퇴장 회원은 재입장) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000011` | (폐지 2027-01-02, D-72 — 만들지 않음) 초대 시스템 메시지 등록 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000012` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 방 정보 조회 (ROOM_ID 기준 거래처·업체·업체 설정) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000013` | (폐지 2027-01-02, D-72 — 만들지 않음) 보낸 사람 거래처 소속 확인 (활동·수락) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000014` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 사장·관리자 목록 (활동·수락, 확인 카드 대상) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000015` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처·별칭 사전 조회 (업체 단위, 사용 중) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000016` | (폐지 2027-01-02, D-72 — 만들지 않음) 약속어 키워드 조회 (시스템 기본 + 업체) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000017` | (폐지 2027-01-02, D-72 — 만들지 않음) 분석 이력 등록 (메시지ID 연결) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000018` | (폐지 2027-01-02, D-72 — 만들지 않음) 분석 이력 잠금 조회 (FOR UPDATE) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000019` | (폐지 2027-01-02, D-72 — 만들지 않음) 분석 이력 확정·거절 갱신 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000020` | (폐지 2027-01-02, D-72 — 만들지 않음) 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000021` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 요청 등록 (전표번호 포함) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000022` | (폐지 2027-01-02, D-72 — 만들지 않음) 요청 품목 등록 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000023` | (폐지 2027-01-02, D-72 — 만들지 않음) 요청 단위 종류 등록 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000024` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 상태 이력 등록 |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000025` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 카드 메시지 등록 (MSG_TYPE=DLV) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000026` | (폐지 2027-01-02, D-72 — 만들지 않음) 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000027` | 할 일 탭 목록 (팀·참석자 확인 현황) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000028` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 탭 목록 (이 거래처 방의 요청, 전표·품목·종류·상태) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000029` | (폐지 2027-01-02, D-72 — 만들지 않음) 파일 탭 목록 (대화·업무 파일, 만료 상태) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000030` | (폐지 2027-01-02, D-72 — 만들지 않음) 대화 첨부 파일 등록 (REF_TYPE=CHAT, 15일 만료) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000031` | (폐지 2027-01-02, D-72 — 만들지 않음) 파일 조회 (다운로드 권한·만료 확인) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000032` | 내 방 대화명 갱신 (ROOM_NICK_NM, D-32) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000033` | 내 기본 대화명 갱신 (NICK_NM, D-32) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000034` | 이후 메시지 (재연결 보충, afterMsgId, 최대 200건) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000035` | 참여자별 안 읽은 수 (room:updated 발신용) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000036` | 대화방 나가기 (회원 그룹방·직원 상담방, D-32) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000057` | 방 이름 변경 (D-34) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000062` | 나간 회원이 맡은 업무의 참석자 상태 (전체 상태 다시 계산용, FOR UPDATE) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000063` | 업무 전체 상태 갱신 (대화방 나가기 뒤) |
| Query | `Query_A_Dawon_CHT_ROM_DTL_020000_000064` | 참여자와 나의 친구 관계 |

## 3. 입출력 스펙

### 3.1 `GET /api/android/dawon/cht/rom/dtl/020000?roomId=` — 초기 정보

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Query | `roomId` | string (필수) | 참여자가 아니면 `4030` |
| Response `data.room` | `roomId`, `roomTypeCd`, `roomNm` | string | 방 정보 |
| `data.members[]` | `userId`, `userNm`, `roomRoleCd` | string | 참여자 |
| `data.summary` | `doneCnt`, `delayedCnt`, `incompleteCnt`, `pendingCnt` | number | 요약 바 (`_000007`) |
| `data.messages[]` | (3.2와 동일) | | 최근 30건 |

### 3.2 `GET /api/android/dawon/cht/rom/dtl/020000/messages?roomId=&beforeMsgId=` — 이전 메시지

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Query | `roomId` | string (필수) | |
| | `beforeMsgId` | string | 이 ID보다 작은 메시지 30건, 없으면 최신부터 |
| Response `data.messages[]` | `msgId` | string | |
| | `sendUserId`, `sendUserNm` | string | |
| | `msgTypeCd` | string | `TEXT` / `FILE` / `TASK` / `SYSTEM` |
| | `msgCn` | string | |
| | `task` | object | TASK일 때 `{ taskId, taskTypeCd, taskTitle, dueDt, assigneeUserNm, taskStsCd }` |
| | `regDt` | string | |
| `data.hasMore` | boolean | | 이전 메시지 존재 여부 |

### 3.3 후속 수정 반영 (F-11, 2026-12-20)

근거: `11_FRIEND_CHAT.md` §4·§4.1·§7. 탭 4개·`+` 메뉴·배송 카드는 F-01·F-02에서, 파일 만료는 F-05에서, 종료·퇴장 이벤트는 F-06에서 따로 반영합니다.

**초기 정보 응답 추가 (`data.room`)**

| 필드 | 타입 | 설명 |
|---|---|---|
| `roomTypeCd` | string | `DIRECT` / `GROUP` / `PARTNER` / `COMPANY` |
| `canSendYn` | string | `DIRECT`에서 상대와 친구가 아니면 `N` (`_000008`) |
| `lockReasonCd` | string | `NOT_FRIEND` / `BLOCKED` / NULL |
| `notiLevelCd` | string | 내 알림 단계 `ALL` / `IMPORTANT` / `OFF` |
| `canInviteYn` | string | 회원 그룹방(`GROUP`, `GRP_ID` 없음)이고 내가 참여자일 때 `Y` |

**신규 API ① `PUT /api/android/dawon/cht/rom/dtl/020000/noti` — 방별 알림 (신규 API)**

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | 참여자만 (`_000001`) |
| | `notiLevelCd` | string | Y | `ALL` / `IMPORTANT`(배송·멘션만) / `OFF` |
| Response `data` | `notiLevelCd` | string | | |

- `_000009`로 `NOTI_LEVEL_CD`를 바꾸고 `NOTI_YN`은 `OFF`일 때만 `N`으로 맞춥니다.

**신규 API ② `POST /api/android/dawon/cht/rom/dtl/020000/invite` — 그룹방에 친구 초대 (신규 API)**

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | `GROUP` + `GRP_ID` 없음 + 내가 참여자. 아니면 `4030` |
| | `userIds[]` | array | Y | 1~50명, **초대하는 나와 친구**여야 함 (참여자끼리는 친구가 아니어도 됨) |
| Response `data` | `addedUserIds[]`, `notFriendUserIds[]` | array | | |

**처리 순서 (단일 트랜잭션)**: `_000001` 참여 확인 → `_000008` 친구 확인 → `_000010` 참여자 등록(이미 퇴장했으면 `LEAVE_YN='N'` 복원) → `_000011` "OO님이 OO님을 초대했습니다" → `_000005` 최근 메시지 갱신 → 커밋 후 emit.

**발신 검사 (`message:send`)**: 방이 `DIRECT`면 `_000008`로 친구 여부를 확인합니다(서버 메모리 1분 캐시, `friend:removed`·`friend:accepted` 수신 시 캐시 삭제). 친구가 아니거나 차단이면 저장하지 않고 ack `{ error:'4030', reason:'NOT_FRIEND' | 'BLOCKED' }`.

**화면 변경**: `canSendYn='N'`이면 입력창 대신 `#3D2B1F` 10% 안내 바 "친구가 아니어서 메시지를 보낼 수 없습니다" + "친구 요청" 텍스트 버튼(→ `A_Dawon_MBR_FRD_REG_030100`). 상단 메뉴에 "알림 설정"(모두 / 배송·멘션만 / 끔), 회원 그룹방에는 "친구 초대".

### 3.4 후속 수정 반영 (F-01·F-05·F-06, 2026-12-20)

근거: `05_DLV_PARSER.md` §3·§8, `06_REALTIME_DASHBOARD.md`, `07_FILE_RETENTION.md` §4~§6, `08_TEAM_SCHEDULE.md` §4, `11_FRIEND_CHAT.md` §7, `docs/Web/README.md` §7 (결정 D-22).

**화면 구조 (D-16 #5·#6)**
- 상단 탭 4개 고정: **대화 / 할 일 / 일정 / 파일**. 방 종류가 `PARTNER`(거래처 방)이면 "할 일" 자리에 **배송**. 선택 탭 하단 2px `#D99B52`.
- 할 일·배송·파일 탭은 이 화면 BE가 조회하고, **일정 탭은 `A_Dawon_TSK_CAL_LST_040000`(roomId 지정)으로 화면 이동**합니다.
- 입력창 `+` 메뉴: 할 일(→ `A_Dawon_TSK_SHR_REG_010000`) · 일정(→ `A_Dawon_TSK_SHR_REG_010000`, `taskTypeCd='SCHEDULE'`) · 사진/파일(이 화면 업로드). 거래처 방은 "배송 요청"(→ `A_Dawon_DLV_REQ_REG_030100`) 추가.
- 배송 카드의 "취소"는 `A_Dawon_DLV_REQ_DTL_030200`, 기사의 "수거 완료"·"배송 완료"는 `A_Dawon_DLV_WRK_REG_060100`으로 화면 이동합니다(다른 화면 API 직접 호출 금지).

**F-01 대화로 배송 요청 — 자동 감지 (`message:send` 후속 처리)**
1. 메시지 커밋 후 비동기로: `_000012` 거래처 방이 아니면 종료 → `_000013` 보낸 사람이 활동·수락한 거래처 소속이 아니면 종료.
2. `_000015` 별칭 사전·`_000016` 키워드로 약속어 v1.1 규칙 분석. 키워드·별칭이 하나도 없으면 일반 대화로 보고 종료. 규칙으로 부족하고 업체 설정 `PARSE_LLM_YN='Y'`면 `common/ai/dlvParser.js` 보조(전화번호·상세 주소 전송 금지).
3. `_000017` 분석 이력(`PARSED`, `MSG_ID`) → 보낸 사람과 `_000014` 사장·관리자의 `user:{USER_ID}`에 `dlv:parse-card` 발신. 카드는 이들에게만 보이고 다른 참여자에게는 보이지 않습니다.
4. 취소 약속어(`2.0015`)는 카드에 "취소하기" → `A_Dawon_DLV_REQ_DTL_030200`으로 이동합니다(이 화면은 취소하지 않음).

**신규 API (경로 접두 `/api/android/dawon/cht/rom/dtl/020000`)**

| Method | 경로 | 기능 | 주요 입력 → 출력 |
|---|---|---|---|
| POST | `/dlv` | 확인 카드 등록 (등록 한 번) | `{ roomId, parseLogId, requests[]{ dlvTypeCd, dlvModeCd, fromPartnerId, toPartnerId, dlvDt, reqDt, items[], products[], memoCn } }` → `{ requests[]{ dlvReqId, slipDispNo } }` |
| PUT | `/dlv/reject` | 확인 카드 무시 | `{ roomId, parseLogId }` |
| GET | `/tasks?roomId=&teamId=&myYn=&taskStsCd=` | 할 일 탭 | `tasks[]{ taskId, taskTitle, teamNm, dueDt, allDayYn, taskStsCd, confirmCnt, memberCnt, doneCnt }` |
| GET | `/dlv?roomId=&dlvDt=` | 배송 탭 (거래처 방만) | `requests[]{ dlvReqId, slipDispNo, dlvTypeCd, dlvStsCd, fromPartnerNm, toPartnerNm, items[], products[], regDt }` |
| GET | `/files?roomId=&fileTypeCd=&page=` | 파일 탭 | `files[]{ fileId, refTypeCd, fileTypeCd, orgFileNm, fileSize, fileStsCd, expireDt, regUserNm, regDt }` |
| POST | `/files/presign` | 사진·파일 업로드 URL | `{ roomId, files[]{ orgFileNm, mimeType, fileSize } }` → `uploads[]{ fileId, objectKey(comm/CHAT/{ROOM_ID}/{FILE_ID}.{ext}), uploadUrl(PUT 10분) }` |
| POST | `/files` | 파일 메시지 등록 | `{ roomId, files[]{ fileId, objectKey, orgFileNm, mimeType, fileSize } }` → `messages[]` |
| GET | `/files/url?fileId=` | 다운로드 URL | `{ viewUrl }` (Presigned GET 10분) |

**처리 순서**
- `/dlv` (단일 트랜잭션): `_000001` 참여 확인 → `_000013`(보낸 사람 본인) 또는 `_000014`(사장·관리자)만 허용 → `_000018` 분석 이력 잠금(`PARSED`가 아니면 `4090`) → 요청마다 `_000020` 전표번호(`9999` 초과 `4090`) → `_000021` → `_000022` → `_000023` → `_000024` → `_000019` `CONFIRMED` → `_000025` 배송 카드 메시지(`MSG_TYPE_CD='DLV'`, `MSG_CN`="전표 1220-0015 배송 요청이 등록되었습니다") → `_000005` → 커밋 후 `_000026`로 `dlv:stats`. 접수 방식(자동 접수 업체 설정)은 `*_DLV_REQ_REG_030100`과 같습니다.
- `/files/presign`: 참여 확인, 허용 형식·20MB·10개 검사, `FILE_ID` 미리 채번. `/files` (단일 트랜잭션): R2 `HeadObject`로 존재·크기·경로 확인 → 파일마다 `_000030`(`EXPIRE_DT = 등록 + 15일`, 서버 계산) → `_000004`(`MSG_TYPE_CD='FILE'`, `FILE_ID`) → `_000005` → 커밋 후 `message:new`.
- `/files/url`: `_000031`로 참여자 여부와 `FILE_STS_CD='ACTIVE' AND EXPIRE_DT > NOW()` 확인. 아니면 `4040` + 상세 `FILE_EXPIRED`(삭제는 `FILE_DELETED`).

**F-05 파일 표시**: 메시지·파일 탭의 파일은 만료 2일 전부터 "n일 후 만료"(`#D99B52` 11px), 만료 후 `#3D2B1F` 10% 자리표시자 + "보관 기간(15일)이 지나 다운로드할 수 없습니다" + 원본 파일명, 삭제는 "삭제된 파일입니다". 메시지 본문은 삭제하지 않습니다.

**F-06 종료·퇴장 (`docs/Web/README.md` §7)**
- 초기 정보에 `room.closedYn` 추가. 종료된 방은 입력창 대신 `#3D2B1F` 10% 안내 바 "운영이 종료된 대화방입니다" (조회는 가능).
- `room:join`·`message:send`·모든 신규 API는 `_000001`로 방 운영(`DEL_YN='N'`)·내 행(`LEAVE_YN='N'`)을 다시 확인합니다. 실패 시 `4030`, 소켓 ack `{ error:'4030', reason:'ROOM_CLOSED' | 'LEFT' }`.

### 3.99 개발 결과 (2027-01-02, 9-2단계) — 위 내용과 다르면 이것이 기준

- **화면**: 대화만 크게 보이고, 참여자·내 대화명·방 이름·할 일·나가기는 오른쪽 위 "대화방 정보"로 옮겼습니다. 같은 사람이 같은 분에 쓴 글은 이름과 시각을 한 번만 보입니다. 위로 밀면 지난 글을 30건씩 이어 읽고, 그동안 온 글은 "새 메시지 n" 단추로 알립니다.
- **보내기**: 8초 안에 답이 없으면 마지막으로 받은 글 뒤(`afterMsgId`)를 먼저 확인해, 이미 저장된 글이면 다시 보내지 않습니다. 실패한 글은 그 자리에서 다시 보내거나 지울 수 있습니다.
- **다시 연결**: 끊긴 동안의 글을 모두 받아 채웁니다. 화면이 보이고 맨 아래를 볼 때만 읽음으로 알립니다.
- 할 일은 보기만 되고, 일정 상세·등록은 9-3단계에서 연결합니다. 첨부·초대·알림 단계·파일 탭은 웹과 같이 만들지 않았습니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_CHT_ROM_DTL_020000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 7개: `GET /` · `GET /messages` · `GET /tasks` · `PUT /read` · `PUT /nick` · `PUT /room-name` · `PUT /leave`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_CHAT_ROOM_MBR` | SELECT, UPDATE | 참여 검증, `LAST_READ_MSG_ID` 갱신 |
| `TB_CHAT_ROOM` | SELECT, UPDATE | `LAST_MSG_ID`, `LAST_MSG_DT` |
| `TB_CHAT_MSG` | SELECT, INSERT | |
| `TB_USER` | SELECT | 발신자 이름 |
| `TB_TASK_ITEM` | SELECT | 업무 카드, 요약 바 집계 (`DEL_YN='N'`) |
| `TB_USER_FRIEND` | SELECT | 1:1 발신·초대 친구 확인 (F-11) |
| `TB_DLV_PARTNER` | SELECT | 거래처 방 판정 (F-01) |
| `TB_DLV_COMPANY` | SELECT | 업체 설정 (F-01) |
| `TB_DLV_PARTNER_MBR` | SELECT | 보낸 사람 소속 (F-01) |
| `TB_DLV_COMPANY_MBR` | SELECT | 확인 카드 대상 (F-01) |
| `TB_DLV_PARTNER_ALIAS` | SELECT | 별칭 사전 (F-01) |
| `TB_DLV_KEYWORD` | SELECT | 약속어 키워드 (F-01) |
| `TB_DLV_PARSE_LOG` | SELECT, INSERT, UPDATE | 분석 이력 (F-01) |
| `TB_DLV_REQ` | SELECT, INSERT | 요청 등록·배송 탭 (F-01) |
| `TB_DLV_REQ_ITEM` | SELECT, INSERT | 품목 (F-01) |
| `TB_DLV_REQ_PRODUCT` | SELECT, INSERT | 종류 (F-01) |
| `TB_DLV_STATUS_LOG` | INSERT | 요청 이력 (F-01) |
| `TB_TASK_MBR` | SELECT | 할 일 탭 확인 현황 (F-01·F-02) |
| `TB_CHAT_ROOM_TEAM` | SELECT | 할 일 탭 팀 (F-01) |
| `TB_COMM_FILE` | SELECT, INSERT | 대화 첨부·파일 탭, 15일 보관 (F-05) |

## 5. 소켓 이벤트 / R2 처리

| 방향 | 이벤트 | 채널 | Payload | 처리 |
|---|---|---|---|---|
| 발신(FE) | `room:join` | – | `{ roomId }` | BE가 `_000001`로 참여 검증 후 `room:{ROOM_ID}` 입장 |
| 발신(FE) | `room:leave` | – | `{ roomId }` | 화면 이탈 시 퇴장(소켓 방만, DB 퇴장 아님) |
| 발신(FE) | `message:send` | – | `{ roomId, msgCn, clientMsgKey }` | BE: 트랜잭션으로 `_000004` 등록 + `_000005` 갱신 → 커밋 후 emit. ack로 `{ msgId, clientMsgKey }` 반환 |
| 수신 | `message:new` | `room:{ROOM_ID}` | 3.2의 메시지 객체 | 목록 끝에 추가 |
| 발신(BE) | `room:updated` | 참여자 `user:{USER_ID}` | `{ roomId, lastMsgCn, lastMsgDt, unreadCnt }` | 목록 화면 갱신용 |
| 발신(FE) | `message:read` | – | `{ roomId, lastReadMsgId }` | BE: `_000006` 갱신 (현재 값보다 클 때만) |
| 수신 | `message:read` | `room:{ROOM_ID}` | `{ userId, lastReadMsgId }` | 읽음 표시 갱신 |
| 수신 | `task:created` | `room:{ROOM_ID}` | 업무 카드 메시지 | `A_Dawon_TSK_SHR_REG_010000`이 발신 |
| 수신 | `task:status` | `room:{ROOM_ID}` | `{ taskId, taskStsCd, summary }` | 업무 카드 상태 칩과 요약 바 갱신. `A_Dawon_TSK_STS_REG_010200`이 발신 |

- `msgCn` 최대 2,000자, 빈 문자열 거부. 전송 실패 시 말풍선에 재전송 버튼 표시
- R2: 이 화면에서 직접 업로드하지 않음 (증빙 업로드는 `A_Dawon_TSK_STS_REG_010200`)

- (F-11) 수신 `friend:removed`·`friend:accepted`(`user:{USER_ID}`) → 1:1 방이면 `canSendYn`·안내 바 갱신
- (F-11) 초대 시 발신(BE) `room:created` → 초대된 회원 `user:{USER_ID}`, `message:new`(초대 시스템 메시지) → `room:{ROOM_ID}`, 커밋 후
- (F-11) `message:send` 거부 ack `{ error:'4030', reason }` — 저장·emit하지 않음

- (F-01) 발신(BE) `dlv:parse-card` → 보낸 사람·사장·관리자 `user:{USER_ID}` `{ parseLogId, roomId, msgId, requests[] }`, 분석 이력 커밋 후
- (F-01) 카드 등록 후 발신(BE) `message:new`(DLV 카드) → `room:{ROOM_ID}`, `dlv:requested`·`dlv:stats` → `company:{COMPANY_ID}`, 커밋 후
- (F-01) 수신 `dlv:status`·`dlv:canceled`(`room:{ROOM_ID}`로도 발신되는 경우) → 배송 카드·배송 탭 상태 칩 갱신. 거래처 방 참여자는 업체 채널에 입장하지 않으므로 배송 탭은 화면이 보일 때 30초 폴링을 함께 씁니다
- (F-02·F-03) 수신 `task:member-status`(`room:{ROOM_ID}`) → 업무 카드 확인 현황·할 일 탭 갱신, `team:updated` → 할 일 탭 재조회
- (F-05) 수신 `task:file-deleted`(`room:{ROOM_ID}`) `{ taskId, fileId }` → 해당 썸네일을 "삭제된 파일입니다"로 교체
- (F-05) R2: `/files/presign` Presigned PUT 10분 → FE가 R2에 직접 업로드 → `/files`로 등록. 조회는 `/files/url` Presigned GET 10분. 위 "R2: 이 화면에서 직접 업로드하지 않음"은 무효
- (F-06) 수신 `room:closed`(`room:{ROOM_ID}`) → 입력창 잠금·안내 바, `room:member-left` → `userIds`에 내가 있으면 "대화방에서 내보내졌습니다" 토스트 후 목록으로, 아니면 참여자 목록 갱신 (발신: `W_Dawon_CHT_ROM_DTL_520000`)

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | 최초 작성 (`TB_CHAT_MSG` 추가에 따른 메시지 저장 포함) | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 1:1 발신 친구 확인, 방별 알림 3단계 API, 그룹방 친구 초대 API, 방 종류·잠금 응답 | Claude Code |
| 2026-12-20 | 수정 | F-01·F-05·F-06 반영: 탭 4개·`+` 메뉴, 대화 자동 감지·확인 카드 등록, 할 일·배송·파일 탭, 대화 첨부(`TB_COMM_FILE`)·만료 표시·다운로드 차단, 종료·퇴장 이벤트 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_CHT_ROM_DTL_020000` → `A_MeerKat_CHT_ROM_DTL_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `App/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/App/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `A_MeerKat_CHT_ROM_DTL_020000` → `A_Dawon_CHT_ROM_DTL_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/App/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-27 | 수정 | D-45·D-49 결정 기록: APP 코드 개발 때 `W_Dawon_CHT_ROM_DTL_020000` §3.8의 확정 사항을 같게 적용 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_CHT_ROM_DTL_020000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-2단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
