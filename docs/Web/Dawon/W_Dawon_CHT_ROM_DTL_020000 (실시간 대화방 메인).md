# W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_CHT_ROM_DTL_020000` · 대응 관리자 `W_Dawon_CHT_ROM_DTL_520000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 대화(`CHT`) > 대화방(`ROM`) > 상세(`DTL`) |
| 일련번호 | `020000` (Root 02) |
| 대응 APP | `A_Dawon_CHT_ROM_DTL_020000` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_CHT_ROM_DTL_520000` |
| 화면 경로 | `/web/dawon/cht/rom/dtl/020000` |
| 접근 권한 | 해당 대화방 참여자(`LEAVE_YN = 'N'`) |
| 목적 | 실시간 대화와 업무 카드 공유, 상단 현황 요약 바와 우측 업무 패널로 진행 상황을 함께 확인 |

**화면 구성 (대화방 목록 우측 영역, 2분할)**

| 영역 | 구성 |
|---|---|
| 대화 헤더 | 방 이름, 참여자 수(클릭 시 참여자 팝오버), 우측 "현황 대시보드" 버튼 → `W_Dawon_TSK_STS_DSH_020000` |
| **현황 요약 바 (고정)** | 완료 / 지연 / 미완료 / 대기 칩. 미완료가 있으면 맨 앞 + 공간톡 "시무룩" 아이콘. 칩 클릭 → 우측 업무 패널을 해당 상태로 필터 |
| 중앙 메시지 영역 | 내 말풍선(`#D99B52`), 상대 말풍선(흰색 + `#F0E4D4`), 시스템 메시지(가운데 캡션), 업무 카드(클릭 → `W_Dawon_TSK_STS_REG_010200` 모달). 날짜 구분선 |
| 입력창 | 여러 줄 입력(최대 2,000자), **Enter 전송 / Shift+Enter 줄바꿈**, 좌측 `+` 메뉴 "일정·약속·업무 공유" → `W_Dawon_TSK_SHR_REG_010000` |
| 우측 업무 패널 (320px, 접기 가능) | 상태 탭(전체 / 대기 / 지연 / 미완료 / 완료), 업무 카드 목록(마감 빠른 순) |

**동작 규칙**
- 위로 스크롤하면 이전 메시지를 30건씩 불러오고 스크롤 위치를 유지합니다.
- 창이 활성 상태이고 최하단을 보고 있을 때만 `message:read`를 보냅니다.
- 소켓이 끊기면 상단에 "다시 연결 중…" 띠를 표시하고, 다시 연결되면 마지막 `msgId` 이후 메시지를 재조회합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_CHT_ROM_DTL_020000` | `Web/Dawon/src/pages/user/cht/W_Dawon_CHT_ROM_DTL_020000.jsx` |
| BE | `W_Dawon_CHT_ROM_DTL_020000` | – |
| Route | `Route_W_Dawon_CHT_ROM_DTL_020000` | `backend/src/routes/web/user/dawon/cht/Route_W_Dawon_CHT_ROM_DTL_020000.js` |
| Service | `Service_W_Dawon_CHT_ROM_DTL_020000` | `backend/src/services/web/user/dawon/cht/Service_W_Dawon_CHT_ROM_DTL_020000.js` (소켓 핸들러 포함) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000001` | 참여자 여부 확인 (방 운영 중 DEL_YN='N', 내 행 LEAVE_YN='N') |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000002` | 대화방 정보·참여자 조회 (방 종류·내 알림 단계·종료 여부) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000003` | 메시지 목록 (beforeMsgId 기준 30건, 파일 상태·만료일시) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000004` | 메시지 등록 (TEXT·FILE·SYSTEM) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000005` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000006` | 읽음 위치 갱신 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000007` | 현황 요약 바 집계 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000008` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 여부) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000009` | 내 방별 알림 단계 갱신 (NOTI_LEVEL_CD·NOTI_YN) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000010` | 초대 참여자 등록 (퇴장 회원은 재입장) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000011` | 초대 시스템 메시지 등록 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000012` | (폐지 2027-01-01, D-53) 방의 배송업체·업체 설정 (거래처 방은 그 거래처의 업체, 직원 상담방은 `TB_CHAT_ROOM.DLV_COMPANY_ID`, D-33) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000013` | (폐지 2027-01-01, D-53) 내 거래처 소속 (업체 기준, 활동·수락) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000014` | (폐지 2027-01-01, D-53) 업체 사장·관리자 목록 (활동·수락, 확인 카드 대상) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000015` | (폐지 2027-01-01, D-53) 거래처·별칭 사전 (업체 단위, 사용 중 거래처, 요약어 관리 별칭 목록 겸용) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000016` | (폐지 2027-01-01, D-53) 약속어 키워드 (시스템 기본 + 업체, 업체 우선, 요약어 목록 겸용) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000017` | (폐지 2027-01-01, D-53) 분석 이력 등록 (RULE, 메시지ID·보낸 사람 거래처, 확인 카드 RESULT_JSON) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000018` | (폐지 2027-01-01, D-53) 분석 이력 잠금 조회 (같은 업체·방, FOR UPDATE) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000019` | (폐지 2027-01-01, D-53) 분석 이력 확정·거절 갱신 (PARSED 일 때만) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000020` | (폐지 2027-01-01, D-53) 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000021` | (폐지 2027-01-01, D-53) 배송 요청 등록 (전표번호·묶음 기준 소매점·원 요청·자동 접수·출발·도착 회원ID) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000022` | (폐지 2027-01-01, D-53) 요청 품목 등록 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000023` | (폐지 2027-01-01, D-53) 요청 단위 종류 등록 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000024` | (폐지 2027-01-01, D-53) 배송 상태 이력 등록 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000025` | (폐지 2027-01-01, D-53) 배송 카드 메시지 등록 (MSG_TYPE=DLV) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000026` | (폐지 2027-01-01, D-53) 당일 현황 집계 (요청·취소·미배차·수거·배송 완료 건수) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000027` | 할 일 탭 목록 (팀·참석자 확인 현황) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000028` | (폐지 2027-01-01, D-53) 배송 탭 목록 (이 방에서 등록한 요청, 일자, 전표·품목·종류·상태·소매점) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000029` | 파일 탭 목록 (대화·업무 파일, 만료 상태) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000030` | 대화 첨부 파일 등록 (REF_TYPE=CHAT, 15일 만료) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000031` | 파일 조회 (다운로드 권한·만료 확인) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000032` | 내 방 대화명 갱신 (D-32) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000033` | 내 기본 대화명 갱신 (D-32) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000034` | 이후 메시지 (재연결 보충) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000035` | 참여자별 안 읽은 수 (room:updated 발신용) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000036` | 대화방 나가기 (D-32) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000037` | (폐지 2027-01-01, D-53) 내가 사장·관리자인 업체 목록 (직원 상담방 업체 연결용, D-33) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000038` | (폐지 2027-01-01, D-53) 직원 상담방 배송업체 연결·해제 (D-33) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000039` | (폐지 2027-01-01, D-53) 업체 요약어 중복 확인 (유형·입력어, 사용 중) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000040` | (폐지 2027-01-01, D-53) 업체 요약어 등록 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000041` | (폐지 2027-01-01, D-53) 업체 요약어 사용 중지 (시스템 기본 제외) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000042` | (폐지 2027-01-01, D-53) 거래처 별칭 등록 (지운 같은 별칭은 복원, 학습 겸용) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000043` | (폐지 2027-01-01, D-53) 거래처 별칭 삭제 (논리 삭제) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000044` | (폐지 2027-01-01, D-53) 취소 대상 조회 (배송일자 오늘~3개월 전·예약분, 거래처·전표·상태, 페이징) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000045` | (폐지 2027-01-01, D-53) 취소 대상 건수 |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000046` | (폐지 2027-01-01, D-53) 요청 잠금 조회 (업체 조건, FOR UPDATE — 취소·반품 원 요청) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000047` | (폐지 2027-01-01, D-53) 전표번호로 요청 조회 (약속어 취소, 같은 업체·배송일자) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000048` | (폐지 2027-01-01, D-53) 요청 취소 (CANCELED, 버전 비교·증가) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000049` | (폐지 2027-01-01, D-53) 배송 취소 알림 등록 (요청자·배정 기사) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000050` | (폐지 2027-01-01, D-53) 확정 전 확인 카드 (최근 24시간, 이 방) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000051` | (폐지 2027-01-01, D-53) 내 사업자 정보 (회원상세구분·사업자등록번호·확인 상태, D-34) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000052` | (폐지 2027-01-01, D-53) 같은 사업자등록번호의 거래처 (업체·번호·거래처 유형, D-34) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000053` | (폐지 2027-01-01, D-53) 요청 상세 (거래처·요청자·기사 이름, 품목·종류, 요청한 쪽·상대 확인 일시, D-34) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000054` | (폐지 2027-01-01, D-53) 요청 상태 이력 (메모·등록자 대화명, D-34) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000055` | (폐지 2027-01-01, D-53) 같은 날·같은 구간 요청 (취소 제외, FOR UPDATE — 중복 경고, D-34) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000056` | (폐지 2027-01-01, D-53) 상대 쪽 같은 건 확인 (`CONFIRM_SIDE_DT`, 버전 +1, 아직 확인 전일 때만, D-34) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000057` | 방 이름 변경 (D-34) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000058` | (폐지 2027-01-01, D-53) 대화방 참여자 사업자 정보 (나가지 않은 참여자, 회원상세구분·사업자등록번호·확인 상태·등록증 있음 여부, D-34 보완) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000059` | (폐지 2027-01-01, D-53) 매입 요청 판매점 확인 (요청 또는 자동 접수로, 버전 증가) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000060` | (폐지 2027-01-01, D-53) 조회 — 그날 등록한 요청 (유형·내 거래처) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000061` | (폐지 2027-01-01, D-53) 매입 확인 요청 알림 등록 (판매점 참여자) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000062` | 나간 회원이 맡은 업무의 참석자 상태 (전체 상태 다시 계산용, FOR UPDATE, 2027-01-01 추가) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000063` | 업무 전체 상태 갱신 (대화방 나가기 뒤, 2027-01-01 추가) |
| Query | `Query_W_Dawon_CHT_ROM_DTL_020000_000064` | 참여자와 나의 친구 관계 (2027-01-01, D-64) (2027-01-01 추가) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/dawon/cht/rom/dtl/020000?roomId=` — 초기 정보

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| Query | `roomId` | string (필수) | 참여자가 아니면 `4030` |
| Response `data.room` | `roomId`, `roomTypeCd`, `roomNm` | string | 방 정보 |
| `data.members[]` | `userId`, `userNm`, `roomRoleCd` | string | 참여자 |
| `data.summary` | `doneCnt`, `delayedCnt`, `incompleteCnt`, `pendingCnt` | number | 요약 바 (`_000007`) |
| `data.messages[]` | (3.2와 동일) | | 최근 30건 |

### 3.2 `GET /api/web/dawon/cht/rom/dtl/020000/messages?roomId=&beforeMsgId=` — 이전 메시지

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

**신규 API ① `PUT /api/web/dawon/cht/rom/dtl/020000/noti` — 방별 알림 (신규 API)**

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | 참여자만 (`_000001`) |
| | `notiLevelCd` | string | Y | `ALL` / `IMPORTANT`(배송·멘션만) / `OFF` |
| Response `data` | `notiLevelCd` | string | | |

- `_000009`로 `NOTI_LEVEL_CD`를 바꾸고 `NOTI_YN`은 `OFF`일 때만 `N`으로 맞춥니다.

**신규 API ② `POST /api/web/dawon/cht/rom/dtl/020000/invite` — 그룹방에 친구 초대 (신규 API)**

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `roomId` | string | Y | `GROUP` + `GRP_ID` 없음 + 내가 참여자. 아니면 `4030` |
| | `userIds[]` | array | Y | 1~50명, **초대하는 나와 친구**여야 함 (참여자끼리는 친구가 아니어도 됨) |
| Response `data` | `addedUserIds[]`, `notFriendUserIds[]` | array | | |

**처리 순서 (단일 트랜잭션)**: `_000001` 참여 확인 → `_000008` 친구 확인 → `_000010` 참여자 등록(이미 퇴장했으면 `LEAVE_YN='N'` 복원) → `_000011` "OO님이 OO님을 초대했습니다" → `_000005` 최근 메시지 갱신 → 커밋 후 emit.

**발신 검사 (`message:send`)**: 방이 `DIRECT`면 `_000008`로 친구 여부를 확인합니다(서버 메모리 1분 캐시, `friend:removed`·`friend:accepted` 수신 시 캐시 삭제). 친구가 아니거나 차단이면 저장하지 않고 ack `{ error:'4030', reason:'NOT_FRIEND' | 'BLOCKED' }`.

**화면 변경**: `canSendYn='N'`이면 입력창 대신 `#3D2B1F` 10% 안내 바 "친구가 아니어서 메시지를 보낼 수 없습니다" + "친구 요청" 텍스트 버튼(→ `W_Dawon_MBR_FRD_REG_030100`). 상단 메뉴에 "알림 설정"(모두 / 배송·멘션만 / 끔), 회원 그룹방에는 "친구 초대".

### 3.4 후속 수정 반영 (F-01·F-05·F-06, 2026-12-20)

근거: `05_DLV_PARSER.md` §3·§8, `06_REALTIME_DASHBOARD.md`, `07_FILE_RETENTION.md` §4~§6, `08_TEAM_SCHEDULE.md` §4, `11_FRIEND_CHAT.md` §7, `docs/Web/README.md` §7 (결정 D-22).

**화면 구조 (D-16 #5·#6)**
- 상단 탭 4개 고정: **대화 / 할 일 / 일정 / 파일**. 방 종류가 `PARTNER`(거래처 방)이면 "할 일" 자리에 **배송**. 선택 탭 하단 2px `#D99B52`.
- 할 일·배송·파일 탭은 이 화면 BE가 조회하고, **일정 탭은 `W_Dawon_TSK_CAL_LST_040000`(roomId 지정)으로 화면 이동**합니다.
- 입력창 `+` 메뉴: 할 일(→ `W_Dawon_TSK_SHR_REG_010000`) · 일정(→ `W_Dawon_TSK_SHR_REG_010000`, `taskTypeCd='SCHEDULE'`) · 사진/파일(이 화면 업로드). 거래처 방은 "배송 요청"(→ `W_Dawon_DLV_REQ_REG_030100`) 추가.
- 배송 카드의 "취소"는 `W_Dawon_DLV_REQ_DTL_030200`, 기사의 "수거 완료"·"배송 완료"는 `W_Dawon_DLV_WRK_REG_060100`으로 화면 이동합니다(다른 화면 API 직접 호출 금지).

**F-01 대화로 배송 요청 — 자동 감지 (`message:send` 후속 처리)**
1. 메시지 커밋 후 비동기로: `_000012` 거래처 방이 아니면 종료 → `_000013` 보낸 사람이 활동·수락한 거래처 소속이 아니면 종료.
2. `_000015` 별칭 사전·`_000016` 키워드로 약속어 v1.1 규칙 분석. 키워드·별칭이 하나도 없으면 일반 대화로 보고 종료. 규칙으로 부족하고 업체 설정 `PARSE_LLM_YN='Y'`면 `common/ai/dlvParser.js` 보조(전화번호·상세 주소 전송 금지).
3. `_000017` 분석 이력(`PARSED`, `MSG_ID`) → 보낸 사람과 `_000014` 사장·관리자의 `user:{USER_ID}`에 `dlv:parse-card` 발신. 카드는 이들에게만 보이고 다른 참여자에게는 보이지 않습니다.
4. 취소 약속어(`2.0015`)는 카드에 "취소하기" → `W_Dawon_DLV_REQ_DTL_030200`으로 이동합니다(이 화면은 취소하지 않음).

**신규 API (경로 접두 `/api/web/dawon/cht/rom/dtl/020000`)**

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

### 3.5 후속 수정 반영 (F-16, 2026-12-25) — 대화명(D-32)·1단계 개발

근거: `docs/Design/README.md` D-32. 1단계로 대화(초기 정보·메시지·발신·읽음·대화명·나가기)를 개발했습니다. 알림 단계(`/noti`)·초대(`/invite`)·배송(F-01)·할 일·파일(F-05) API와 Query `_000009`~`_000031`은 다음 단계에서 구현합니다. 화면 상단 탭(대화 / 할 일 / 일정 / 파일)도 그때 붙입니다.

**초기 정보 응답 변경**

| 필드 | 설명 |
|---|---|
| `room.roomNm` | 1:1 방(`DIRECT`, 방 이름 없는 `STAFF`)은 상대 표시 이름 |
| `room.oneToOneYn`·`canLeaveYn`·`myRoomRoleCd`·`lockReasonCd` | `canLeaveYn`은 회원 그룹방·직원 상담방이고 운영 중이면 `Y`. `lockReasonCd` = `NOT_FRIEND` / `BLOCKED` / `ROOM_CLOSED` |
| `me` | `{ userId, roomNickNm, nickNm, userNm, staffYn }` — 내 대화명 편집용 |
| `members[]` | `{ userId, dispNm, roomNickNm, staffYn, roomRoleCd, lastReadMsgId, meYn }` (참여 중인 회원만). **실명 `userNm`은 보는 사람이 공간다원 직원일 때(와 본인 행)만** |
| `messages[].sendDispNm` | 보낸 사람 표시 이름(방 대화명 → 기본 대화명 → 실명) |
| `myLastReadMsgId` | 내 읽음 위치 |

- 종료된 방도 조회는 됩니다(`closedYn='Y'`, 발신 불가). 나간 방·참여하지 않은 방은 `4030`(`LEFT`·`NOT_MEMBER`), 없는 방은 `4040`.
- 이전·이후 메시지: `GET /messages?roomId=&beforeMsgId=`(30건) 또는 `afterMsgId=`(재연결 보충, 최대 200건, `_000034`). 함께 보내면 `4000`.

**신규 API (경로 접두 `/api/web/dawon/cht/rom/dtl/020000`)**

| Method | 경로 | 기능 | 입력 → 출력 |
|---|---|---|---|
| PUT | `/read` | 읽음 위치 (소켓이 끊겼을 때) | `{ roomId, lastReadMsgId }` → `{ updatedYn }` |
| PUT | `/nick` | 내 대화명 (D-32) | `{ roomId, roomNickNm(빈 값이면 지움), nickNm(보내지 않으면 그대로, 빈 값이면 지움) }` → `{ dispNm, roomNickNm, nickNm }`. 1~20자, 제어 문자 금지. `_000032`·`_000033` 한 트랜잭션, 커밋 뒤 `member:updated` |
| PUT | `/leave` | 대화방 나가기 (회원 그룹방·직원 상담방만, 아니면 `4030` `CANNOT_LEAVE`) | `{ roomId }` → 한 트랜잭션: `_000036` → 시스템 메시지 `_000004`("OO님이 대화방을 나갔습니다.") → `_000005`. 커밋 뒤 `message:new`·`room:member-left`, 소켓 방에서 내보냄 |

**발신 (`message:send`)**: 한 트랜잭션으로 `_000001`(운영·참여) → `DIRECT`면 `_000008` 친구 확인(차단 `BLOCKED`) → `_000004` → `_000005` → `_000006`(내 읽음 = 보낸 메시지). 커밋 뒤 `message:new`(`room:{ROOM_ID}`, `clientMsgKey` 포함)·`message:read`(보낸 사람)·참여자마다 `room:updated`(`_000035` 안 읽은 수). ack `{ ok:true, data:{ msgId, clientMsgKey, regDt } }` / `{ ok:false, error, reason, message }`. 메시지 1~2,000자, 이벤트마다 이 화면 권한(`requirePgmAuth`) 재확인, 요청 한도 10초 30건(공통 소켓 서버).

**읽음 (`message:read`)**: 지금보다 크고 방의 최근 메시지를 넘지 않을 때만 `_000006` 갱신, 갱신되면 `message:read`(방) + 내 `room:updated`. 화면은 창이 보이고 맨 아래를 볼 때만 보냅니다.

**화면**: 머리(방 이름·상담 배지·종료됨·참여자 수·패널 접기) / 현황 요약 바 / 메시지(날짜 구분선, 내 말풍선 오른쪽 `#D99B52`, 상대 말풍선 + 대화명, 시스템 캡션, 말풍선 옆 안 읽은 사람 수 `#D99B52`) / 입력창(Enter 보내기·Shift+Enter 줄바꿈, 한글 조합 중 Enter는 보내지 않음, 2,000자 글자 수, 보내는 중·실패 시 다시 보내기·지우기) / 잠금 안내 바 / 오른쪽 참여자 패널 320px(내 대화명 카드 + 수정 모달, 참여자 대화명·방장·직원 칩, 직원에게만 "실명 OOO", 나가기 확인 모달). 위로 스크롤하면 이전 30건, 맨 아래가 아닐 때 새 메시지는 "새 메시지 n" 버튼. 소켓이 연결될 때마다(처음·다시 연결) `room:join` 후 `afterMsgId`로 보충, 끊기면 "다시 연결 중…" 띠.

**연관 테이블 추가**: `TB_CHAT_ROOM_MBR.ROOM_NICK_NM`(SELECT·UPDATE), `TB_USER.NICK_NM`(SELECT·UPDATE).

### 3.6 후속 수정 반영 (F-17, 2026-12-25) — 2단계 배송 (D-33)

근거: `docs/Design/README.md` D-33, `05_DLV_PARSER.md` §3·§6·§8, `03_DLV_FLOW.md` §3·§4. 3.4의 F-01 설계를 이 단계에서 구현하면서 아래와 같이 넓혔습니다. 이 화면 BE가 직접 등록·취소하고(격리 원칙상 Query는 이 BE가 따로 보유), 별도 화면(`W_Dawon_DLV_REQ_DTL_030200`)으로 이동하지 않습니다. AI 분석(`common/ai/dlvParser.js`)은 아직 쓰지 않고 **규칙 분석만** 합니다(공통 인프라 `backend/src/common/dlv/promiseParser.js`, `rule-1.1`).

**방의 배송업체** — 거래처 방(`PARTNER`)은 그 거래처의 업체, **직원 상담방(`STAFF`)은 새 컬럼 `TB_CHAT_ROOM.DLV_COMPANY_ID`로 연결한 업체**(`_000012`). 배송을 쓸 수 있는 사람 = 그 업체의 활동·수락한 사장·관리자(`_000014`) 또는 거래처 소속(`_000013`). 아니면 `4030` `NOT_DLV_MEMBER`, 업체가 없으면 `4030` `NO_COMPANY`.

**자동 감지** (`message:send` 커밋 뒤 비동기, 실패해도 메시지는 성공): 업체 `ACTIVE` + 보낸 사람 자격 → `_000015`·`_000016` 사전 → 규칙 분석(한 줄 = 1건, 최대 10줄, 번호 `1.` 배송·`2.` 취소·`3.` 반품, 구분 `>`·`/`·`-`, 거래처 정확 일치 → 앞부분 일치 → 편집 거리 2 이하, 보낸 사람 거래처로 빈 쪽 채움, 일반 대화·"1 시간 뒤" 같은 문장은 무시) → 줄마다 `_000017` 분석 이력(`PARSED`) → 취소 줄은 `_000047`로 전표 찾기(남의 거래처 전표는 대상 없음) → 보낸 사람 + 방에 있는 사장·관리자에게만 `dlv:parse-card`.

| Method | 경로 (`/api/web/dawon/cht/rom/dtl/020000` 아래) | 기능 | 처리 |
|---|---|---|---|
| GET | `/dlv/info?roomId=` | 배송 탭 초기 정보 | `_000012`·`_000013`·`_000014` → `{ company, usableYn, managerYn, myPartners[], partners[], stats, canLinkYn, linkableCompanies[], today }`. 자격이 없으면 거래처 목록·현황을 주지 않음 |
| PUT | `/dlv/company` | 직원 상담방 업체 연결·해제 | `{ roomId, companyId \| null }`. 직원 상담방 + 공간다원 직원 + 그 업체의 사장·관리자(`_000037`)만. `_000038` → 시스템 메시지 → 커밋 뒤 `message:new`·`dlv:changed`(`reasonCd:'COMPANY'`) |
| GET | `/dlv/cards?roomId=` | 확정 전 확인 카드 (다시 열 때) | `_000050` 최근 24시간 `PARSED` 중 내가 만든 카드(관리자는 전부) |
| GET | `/dlv?roomId=&dlvDt=` | 배송 탭 목록 | `_000028` (기본 오늘). 화면에서 오늘 / 소매점별 / 도매점별로 묶음 |
| POST | `/dlv` | 확인 카드 확정·직접 등록·반품 | `{ roomId, parseLogId?, orgDlvReqId?, learnYn, final:{ dlvTypeCd, dlvModeCd, hopeDt, fromPartnerId, toPartnerId, items[{bagSizeCd,qty}], products[], memo } }`. 한 트랜잭션: 업체 `ACTIVE`(아니면 `4030`) → `_000018` 카드 잠금(처리됨 `4090` `CARD_DONE`, 남의 카드 `4030`) → 값 검사(배송 도매→소매·반품 소매→도매, 같은 거래처 금지, 거래처 소속은 내 거래처가 출발·도착 중 하나, 봉투 1~999·크기 중복 금지, 종류 5개까지, 예약은 지금 이후 30일 안) → 반품 원 요청(`_000046`, 배송 완료된 배송만, 출발·도착 반대) → 배송일자(예약=희망일, 즉시=오늘, 업체 마감 시각 `CUTOFF_TM` 이후면 다음 날 `nextDayYn='Y'`) → `_000020` 전표번호(9999 초과 `4090`) → `_000021`(자동 분기: `GROUP_BASE_PARTNER_ID` = 소매점, 업체 자동 접수면 `ACCEPTED`) → `_000022` → `_000023` → `_000024` → `_000019` `CONFIRMED` → (관리자 + `learnYn='Y'`) 카드에 적힌 거래처 글자를 `_000042` 별칭으로 학습 → `_000025` 배송 카드 메시지 → `_000005`·`_000006`. 커밋 뒤 `message:new`·`dlv:changed`·`dlv:card-closed`. 응답 `{ dlvReqId, slipNo, slipDispNo(MMDD-0000), dlvDt, dlvStsCd, nextDayYn, retailPartnerNm }` |
| PUT | `/dlv/reject` | 확인 카드 무시 | `_000018` → `_000019` `REJECTED` → `dlv:card-closed` |
| GET | `/dlv/cancel-search?roomId=&fromDt=&toDt=&partnerId=&slipNo=&dlvStsCd=&page=&size=` | 취소 대상 조회 | **배송일자 오늘부터 3개월 전까지(예약분은 30일 뒤까지)**, 기본 최근 7일 + 예약분, 벗어나면 `4000` `RANGE`. 거래처 소속은 내 거래처 요청만. `_000044`·`_000045` → 행마다 `cancelableYn`·`notCancelableCd`(`DELIVERED`·`CANCELED`·`PICKED_UP`)·`returnableYn`·`needRecoverMemoYn` |
| PUT | `/dlv/cancel` | 요청 취소 | `{ roomId, dlvReqId, versionNo, cancelReason(10~500자), recoverMemo?, parseLogId? }`. 한 트랜잭션: `_000046` 잠금 → 내 거래처 확인 → 3개월 지난 요청 `4030` → 버전 불일치 `4090`(최신 상태 반환) → 거래처 소속은 요청·접수·배차만, 관리자는 배송 완료·취소 제외 전부(수거된 건은 회수 메모 필수, 배송 완료는 `4030` `DELIVERED` — 반품으로 안내) → `_000048` → `_000024`(회수 메모) → `_000049` 요청자·기사 알림(본인 제외) → 카드가 있으면 `_000019` → `_000025` 취소 안내 메시지. 커밋 뒤 `message:new`·`dlv:changed`·`dlv:canceled` |
| GET·POST·PUT | `/dlv/keywords`, `/dlv/keywords/delete` | 요약어 관리 (사장·관리자만, 아니면 `4030` `MANAGER_ONLY`) | 목록 `_000016`(시스템 기본은 읽기 전용) / 추가 `{ keywordTypeCd(SIZE·PRODUCT·ACTION·TIME), keyword(공백·> / @ # , 없이 1~20자), mapValue }` → `_000039` 중복 `4090` → `_000040` / 삭제 `_000041`(시스템 기본은 `4040`) |
| GET·POST·PUT | `/dlv/aliases`, `/dlv/aliases/delete` | 거래처 별칭 (사장·관리자만) | 목록 `_000015` / 추가 `{ partnerId, aliasNm(1~30자) }` → 다른 거래처 이름·별칭과 같으면 `4090` → `_000042` / 삭제 `_000043` |

**화면** (하위 모듈 `Web/Dawon/src/pages/user/cht/W_Dawon_CHT_ROM_DTL_020000.Dlv.jsx` — 같은 화면 ID 안에서만 씀): 오른쪽 패널 탭 **참여자 / 배송**(업체가 있거나 연결할 수 있을 때), 배송 탭(업체 카드·연결, 약속어 도움말, 요약어 관리·취소 등록 버튼, 오늘 현황, 오늘 / 소매점별 / 도매점별 목록), 입력창 위 **확인 카드 자리**(상단 `#D99B52` 바·공간톡 심볼 20px·유형 배지, 부족한 값은 `#D99B52` 밑줄 + "확인 필요", 거래처 후보 칩, "다음부터 이렇게 인식", 버튼 요청 등록·수정·무시), 요약어 관리 슬라이드 패널(요약어 / 거래처 별칭), 취소 등록 모달(880px, 기간·거래처·전표·상태, 표, 사유 10~500자, 수거 건 회수 메모, 배송 완료 건은 "반품 요청" → 반품 확인 카드). 배송 메시지(`MSG_TYPE_CD='DLV'`)는 흰 말풍선 + 상단 `#D99B52` 선 + 상자 아이콘.

**아직 하지 않은 것**: 업체 채널 `company:{COMPANY_ID}`의 `dlv:requested`·`dlv:stats`(현황 화면 개발 때), AI 보조 분석, 알림 단계·초대·할 일·파일 탭.

### 3.7 후속 수정 반영 (F-18, 2026-12-25) — 당일 배송·중복 요청·사업자 회원·방 이름 (D-34)

근거: `docs/Design/README.md` D-34. 3.6의 규칙 가운데 아래를 바꿉니다.

| 항목 | 내용 |
|---|---|
| 당일만 등록 | 배송(주문)일자는 **오늘만**, 시간은 받지 않습니다. 약속어의 `@일시`는 무시하고 카드에 `warnings: ['TIME_IGNORED']`. `POST /dlv`에 `dlvModeCd='RESERVED'`나 `hopeDt`가 오면 `4000` `TODAY_ONLY`. 업체 마감 시각(`CUTOFF_TM`) 뒤 요청도 오늘로 받고 응답 `lateYn='Y'`("마감 후 요청" 표시) — 3.6의 "다음 날" 처리는 없앱니다(`nextDayYn` 폐지) |
| 요청한 쪽 | `TB_DLV_REQ.REQ_SIDE_CD`(`RETAIL` 소매점·`WHOLESALE` 도매점·`COMPANY` 배송업체, 공통 코드 `DLV_REQ_SIDE`). 등록자가 업체 사장·관리자(배송사 회원 포함)면 `COMPANY`, 아니면 내 거래처가 있는 쪽. 카드·응답·상태 이력 메모에 표시 |
| 중복 요청 | 카드와 등록 때 같은 업체·같은 날·같은 출발→도착의 취소되지 않은 요청을 `_000055`로 찾아 `duplicates[]`로 보여 줍니다. 등록 트랜잭션은 `_000020` 전표 잠금을 먼저 잡아 동시 등록을 한 줄로 세웁니다. 중복이 있는데 선택이 없으면 `4090` `DUPLICATE` + `{ duplicates, reqSideCd }`. **같은 건**(`dupActionCd='SAME'`, `dupDlvReqId`): 새로 등록하지 않고 상대 쪽 요청이면 `_000056`으로 `CONFIRM_SIDE_DT` 기록 + 이력, 카드는 확정, "[같은 건 확인]" 메시지, 응답 `sameYn='Y'`. **추가 요청**(`dupActionCd='ADD'`, `dupReason` 2~100자): 새로 등록하고 사유를 상태 이력 메모에 남김 |
| 동시 처리 | 같은 순간의 등록·취소가 DB 교착(1213)·"읽은 뒤 바뀜"(1020)으로 되돌려지면 그 트랜잭션만 짧게 기다려 최대 2번 다시 실행합니다. 늦은 쪽은 중복 선택 안내나 `ALREADY_CANCELED`를 받습니다 |
| 취소 조회·상세 | `/dlv/cancel-search` 날짜가 없으면 **당일**, 가장 늦은 날은 오늘(미래 `4000`). 상태를 고르지 않으면 취소된 건은 빼고 보여 줌. 새 API `GET /dlv/detail?roomId=&dlvReqId=`(`_000053`·`_000054`, 내 거래처 요청만, 3개월 지난 요청은 `cancelableYn='N'` `TOO_OLD`) — 취소 모달은 상세를 보여 준 뒤 사유를 받습니다. 이미 취소된 건 다시 취소하면 `4090` `ALREADY_CANCELED` + `{ cancelDt, cancelReason, canceledByNm }` |
| 사업자 회원 | 회원상세구분(`TB_USER.USER_BIZ_TYPE_CD`, `W_Dawon_MBR_PRF_UPD_040000`)이 공간다원 직원 **확인 완료**(`BIZ_VERIFY_STS_CD='VERIFIED'`)일 때만: 판매점(SELLER) = 같은 사업자등록번호의 **도매점** 거래처, 구매점(BUYER) = 같은 번호의 **소매점** 거래처를 내 거래처로 봄(`_000051`·`_000052`, `myPartners[].viaBizYn='Y'`) / 배송사(CARRIER) = 방 업체의 사업자등록번호(`_000012` `companyBizRegNo`)와 같으면 업체 사장·관리자와 같은 권한(`managerYn='Y'`, `carrierYn='Y'`). 확인 대기·반려면 권한 없음. `/dlv/info`에 `todayOnlyYn`·`carrierYn`·`myBiz`·`myPartners[].partnerTypeCd` 추가 |
| 입력 구분 | 입력창 왼쪽 **대화 / 주문** 전환(배송을 쓸 수 있을 때만). `message:send`에 `inputModeCd`: `TALK`(기본)은 줄 앞에 번호(`1.`·`2.`·`3.`)가 붙은 줄만 주문으로 보고, `ORDER`는 모든 줄을 주문으로 읽어 못 읽으면 보낸 사람에게 `dlv:parse-failed`. 메시지는 어느 쪽이든 그대로 저장 |
| 방 이름 변경 | 새 API `PUT /room-name { roomId, roomNm(1~100자) }` — 나갈 수 있는 방(회원 그룹방·직원 상담방) 중 1:1이 아닌 방의 **방장**만(아니면 `4030` `OWNER_ONLY`·`NOT_RENAMABLE`). `_000057` → 시스템 메시지 → 커밋 뒤 `room:renamed`·`message:new`, 참여자 `room:updated`에 `roomNm`. 화면은 방 이름 옆 연필 버튼 |
| 취소는 당일 이후만 (D-34 보완) | 배송일자가 **오늘 이후**인 요청만 취소합니다(당일 배송만 등록되므로 실제로는 오늘 요청). 지난 날짜 요청 취소는 `4030` `PAST_DATE`, 조회·상세의 `notCancelableCd='PAST_DATE'`. 3.6의 3개월 취소 규칙(`TOO_OLD`)은 없앱니다. `/dlv/cancel-search`에 `modeCd` — `CANCEL`(기본): 배송일자 오늘 이후(지난 날짜 `4000` `RANGE`, `minDt`=오늘) / `RETURN`: 오늘부터 3개월 전까지의 **배송 완료(`DELIVERED`)** 요청만(반품 대상). 반품 등록(`orgDlvReqId`)은 원 배송이 3개월 안일 때만(`4000` `ORG_TOO_OLD`), 반품 요청 자체는 오늘 날짜. 약속어 `2.MMDD-전표`가 지난 날짜면 카드 `cancelTarget: null` + `warnings: ['PAST_DATE']`. 화면 모달은 **취소(당일) / 반품(3개월)** 탭, 배송 탭 버튼 "취소·반품 등록" |
| 참여자 모두 사업자 회원 (D-34 보완) | 배송 등록(`POST /dlv`, 같은 건 확인 포함)은 방장·구성원(나가지 않은 참여자) **모두** 회원상세구분이 없음이 아니고 사업자 정보(사업자등록번호·대표자·업장 주소·업태·업종)·사업자등록증 파일이 있으며 공간다원 직원 확인(`VERIFIED`)일 때만 됩니다. 아니면 `4030` `MEMBER_BIZ_MISSING` + `data.missingMembers[{ dispNm, roomRoleCd, missingCd(NO_BIZ·NO_FILE·NOT_VERIFIED), missingNm }]`(회원ID·파일 경로는 보내지 않음). 확인 카드는 `warnings`에 `MEMBER_BIZ_MISSING`·`missingMembers`, `/dlv/info`는 `missingMembers`로 배송 탭 위에 빨간 안내. `_000058` |
| 대화방 별명으로 출발·도착, 저장은 회원ID (D-34 보완) | 판매점·구매점 참여자는 같은 사업자등록번호의 이 업체 거래처(`_000052`, 판매점=도매점·구매점=소매점)와 잇고, 그 참여자의 **표시 이름**(방 대화명 → 대화명 → 실명)을 거래처 별칭으로 사전에 더합니다(메모리에서만, DB 별칭은 늘지 않음). 카드 `fromPartner`·`toPartner`에 `userId`·`userDispNm`, 참여자가 없는 거래처면 `FROM_NOT_MEMBER`·`TO_NOT_MEMBER` 경고. 등록은 출발·도착 회원을 정합니다 — `final.fromUserId`·`toUserId`(선택, 그 거래처 참여자여야 함) → 카드 입력 글자와 같은 별명의 참여자 → 그 거래처 참여자가 한 명이면 그 회원. 못 정하면 `4000` `PARTY_NOT_MEMBER`. `TB_DLV_REQ.FROM_USER_ID`·`TO_USER_ID`에 회원ID, `REQ_USER_ID`는 등록한 회원. 거래처ID 컬럼은 묶음·배차용으로 그대로. 화면: 카드 "회원" 줄, 거래처 고르기에 참여자 별명, 약속어 안내 예시를 별명으로 |
| 카드 표시 | 확인 카드 머리에 요청한 쪽 칩(소매점 주문·도매점 요청·배송업체 등록), "오늘 MM-DD (당일 배송)", 중복 상자(같은 건 고르기 / 추가 요청 + 사유) |

### 3.8 개발 확정 사항 (D-45·D-49, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

- **요청 종류**: 배송(판매점이 보냄)·매입(구매점이 판매점에 요청)·반품(구매점 → 판매점)·조회. 번호는 `1.` 배송 · `2.` 취소 · `3.` 반품 · `4.` 매입 · `5.` 조회. 대화 입력에서도 `1.`~`5.`로 시작하는 줄은 약속어로 봄
- **유형 바로잡기**: 구매점이 쓴 배송은 매입으로, 판매점이 쓴 매입은 배송으로 등록. 출발·도착을 거꾸로 써도 거래처 유형으로 자리를 바꾸고 카드에 안내
- **매입은 판매점 확인 뒤 접수**: 상태 `WAIT_SELLER`(판매점 확인 대기)로 등록하고 판매점 참여자에게 알림. 업체 관리자가 대신 올리면 바로 요청 상태. 확인은 요청 상세(`W_Dawon_DLV_REQ_DTL_030200`)에서 하거나, 판매점이 같은 구간을 올릴 때 "같은 건"을 고르면 확인한 것으로 봄
- **조회**: `5.` 또는 `조회 12/26`·`조회 매입`·`조회 어제`. 그날 **등록한** 내 거래처의 요청을 물어본 사람에게만 카드로 보여 줌(소켓 `dlv:inquiry`, 최근 3개월). 거래처 방의 업체 관리자는 그 거래처 요청만
- **배차 뒤 취소**: 맡은 직원에게 푸시(못 받으면 문자)로 바로 전달(D-49)

### 3.9 할 일·일정 연결 (D-63)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.**

- **탭**: 대화 / 할 일 / 일정. 일정은 `W_Dawon_TSK_CAL_LST_040000?roomId=`로 이동합니다. 파일 탭은 아직 없습니다. 같은 줄 오른쪽에 현황(`W_Dawon_TSK_STS_DSH_020000`), 팀(1:1 방 제외), "+ 일정"(글을 쓸 수 있는 방만)이 있습니다.
- **할 일 탭**: `GET /tasks?roomId=&myYn=&taskStsCd=` → `tasks[]{ taskId, taskTypeCd, taskTitle, startDt, dueDt, allDayYn, changedDueDt, taskStsCd, teamNm, myConfirmStsCd, soonYn, assigneeNms }`. 대화 위에 덮어 그려 읽던 위치를 유지하고, 그동안은 새 메시지를 읽음으로 처리하지 않습니다. 위쪽 현황 칩을 누르면 그 상태의 할 일이 열립니다.
- **업무 카드**: 유형·상태·제목·기간을 보이고 누르면 상세 창이 열립니다. 취소된 일정은 "취소된 일정"으로 바뀝니다. 메시지의 `task`에 `startDt`·`allDayYn`·`cancelYn`을 더했습니다.
- **실시간**: `task:changed`를 받아 현황 칩·업무 카드·할 일을 바로 맞춥니다(`task:created`·`task:status`·`task:member-status`는 쓰지 않음).
- **나가기**: 나간 사람을 빼고 그 대화방 일정의 전체 상태를 다시 계산합니다.
- 화면 너비가 1280px(직원 화면은 1440px)보다 좁으면 참여자 패널을 접고 시작합니다.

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
| `TB_CHAT_ROOM` | UPDATE | 직원 상담방 배송업체 `DLV_COMPANY_ID` 연결 (F-17, D-33) |
| `TB_DLV_KEYWORD` | INSERT, UPDATE | 업체 요약어 추가·사용 중지 (F-17) |
| `TB_DLV_PARTNER_ALIAS` | INSERT, UPDATE | 별칭 추가·삭제·학습 (F-17) |
| `TB_DLV_REQ` | UPDATE | 취소 (F-17), `ORG_DLV_REQ_ID` 반품 원 요청 |
| `TB_NOTICE_MSG` | INSERT | 배송 취소 알림 (F-17) |
| `TB_TASK_MBR` | SELECT | 할 일 탭 확인 현황 (F-01·F-02) |
| `TB_CHAT_ROOM_TEAM` | SELECT | 할 일 탭 팀 (F-01) |
| `TB_COMM_FILE` | SELECT, INSERT | 대화 첨부·파일 탭, 15일 보관 (F-05) |
| `TB_USER` | SELECT | 회원상세구분·사업자등록번호·확인 상태 (F-18, D-34) |
| `TB_DLV_REQ` | UPDATE | 요청한 쪽 `REQ_SIDE_CD`·상대 확인 `CONFIRM_SIDE_DT` (F-18) |
| `TB_CHAT_ROOM` | UPDATE | 방 이름 `ROOM_NM` (F-18) |
| `TB_USER`·`TB_CHAT_ROOM_MBR` | SELECT | 참여자 사업자 정보·대화방 별명 (`_000058`, D-34 보완) |
| `TB_DLV_REQ` | INSERT | 출발·도착 회원 `FROM_USER_ID`·`TO_USER_ID` (D-34 보완) |
| `TB_DLV_NOTI_LOG` | INSERT | 배차 뒤 취소 전달 이력 — 공통 `common/dlv/dlvNotifier.js` (D-49) |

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
| 수신 | `task:created` | `room:{ROOM_ID}` | 업무 카드 메시지 | `W_Dawon_TSK_SHR_REG_010000`이 발신 |
| 수신 | `task:status` | `room:{ROOM_ID}` | `{ taskId, taskStsCd, summary }` | 업무 카드 상태 칩과 요약 바 갱신. `W_Dawon_TSK_STS_REG_010200`이 발신 |

- `msgCn` 최대 2,000자, 빈 문자열 거부. 전송 실패 시 말풍선에 재전송 버튼 표시
- R2: 이 화면에서 직접 업로드하지 않음 (증빙 업로드는 `W_Dawon_TSK_STS_REG_010200`)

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

- (F-16) 소켓 경로 `/api/socket.io`, 접속 인증 `auth: { token, channel: 'WEB' }`(공통 `socket/socketServer.js`). 발신(BE) `member:updated` → `room:{ROOM_ID}` `{ roomId, userId, dispNm, roomNickNm }`(대화명 커밋 뒤), `room:member-left` → `room:{ROOM_ID}`·나간 회원 `user:{USER_ID}` `{ roomId, userIds[], newOwnerUserId:null }`(나가기 커밋 뒤). `room:join` 실패 ack `{ error:'4030', reason:'NOT_MEMBER' | 'LEFT' | 'ROOM_CLOSED' }`

- (F-17) 발신(BE) `dlv:parse-card` → 보낸 사람·방에 있는 사장·관리자 `user:{USER_ID}` — 카드 1장(`{ parseLogId, roomId, msgId, regUserId, senderDispNm, action:'CREATE'|'CANCEL', dlvTypeCd, dlvModeCd, hopeDt, fromPartner, toPartner, items, products, memo, missingFields, warnings, confidence, cancelTarget }`), 분석 이력 커밋 뒤 / `dlv:card-closed` → 같은 대상 `{ roomId, parseLogId, parseStsCd, slipDispNo }` / `dlv:changed` → `room:{ROOM_ID}` `{ roomId, reasonCd:'REQUESTED'|'CANCELED'|'COMPANY', dlvReqId, slipDispNo }` / `dlv:canceled` → 요청자·기사 `user:{USER_ID}` `{ dlvReqId, slipDispNo, dlvTypeCd, cancelReason }`. 모두 커밋 뒤. 업체 채널 발신은 다음 단계

- (F-18) 발신(FE) `message:send`에 `inputModeCd: 'TALK' | 'ORDER'`. 발신(BE) `dlv:parse-failed` → 보낸 사람 `user:{USER_ID}` `{ roomId, msgId }`(주문 모드에서 못 읽음) / `room:renamed` → `room:{ROOM_ID}` `{ roomId, roomNm }` / `room:updated`에 `roomNm` / `dlv:parse-card`에 `dlvDt`·`reqSideCd`·`duplicates[]`. 모두 커밋 뒤

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_CHT_ROM_DTL_020000` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-11 반영: 1:1 발신 친구 확인, 방별 알림 3단계 API, 그룹방 친구 초대 API, 방 종류·잠금 응답 | Claude Code |
| 2026-12-20 | 수정 | F-01·F-05·F-06 반영: 탭 4개·`+` 메뉴, 대화 자동 감지·확인 카드 등록, 할 일·배송·파일 탭, 대화 첨부(`TB_COMM_FILE`)·만료 표시·다운로드 차단, 종료·퇴장 이벤트 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_CHT_ROM_DTL_020000` → `W_MeerKat_CHT_ROM_DTL_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_CHT_ROM_DTL_020000` → `W_Dawon_CHT_ROM_DTL_020000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-25 | 수정 | F-16(D-32) 반영·1단계 개발 완료: 대화명·나가기·재연결 보충(`/read`·`/nick`·`/leave`·`afterMsgId`), 소켓 `room:join`·`room:leave`·`message:send`·`message:read`(공통 소켓 서버), Query `_000001`~`_000008` 구현·`_000032`~`_000036` 신규, `_000004` SYSTEM 포함. `_000009`~`_000031`은 다음 단계 | Claude Code |
| 2026-12-25 | 수정 | F-17(D-33) 2단계 배송 개발: 약속어 자동 감지·확인 카드·확정 등록(자동 분기·전표·자동 접수·마감 후 다음 날)·반품(원 요청)·3개월 취소 조회·취소·요약어/별칭 관리·직원 상담방 업체 연결, API 11개, Query `_000012`~`_000026`·`_000028` 구현·`_000037`~`_000050` 신규(14개), 공통 인프라 `common/dlv/promiseParser.js`, 하위 모듈 `.Dlv.jsx` | Claude Code |
| 2026-12-25 | 수정 | F-18(D-34): 당일만 배송(예약·시간 입력·다음 날 처리 폐지, 마감 후 표시), 요청한 쪽·중복 요청(같은 건/추가)·동시 등록·취소 재시도, 취소 조회 당일 기본·취소 건 제외·상세 조회, 사업자 회원(판매점·구매점·배송사, 직원 확인 완료) 권한, 대화/주문 입력 구분, 방 이름 변경. API 2개(`PUT /room-name`·`GET /dlv/detail`), Query `_000051`~`_000057` 신규(7개), `_000012`·`_000021`·`_000044`~`_000046` 변경 | Claude Code |
| 2026-12-25 | 수정 | F-18(D-34 보완): 배송 취소는 배송일자 당일 이후 요청만(`PAST_DATE`, 3개월 취소 규칙 폐지), 취소·반품 조회 구분 `modeCd`(반품은 오늘~3개월 전 배송 완료 건), 반품 원 배송 3개월 제한(`ORG_TOO_OLD`), 지난 날짜 전표 약속어 취소 대상 없음, 모달 취소/반품 탭. 신규 Query 없음 | Claude Code |
| 2026-12-25 | 수정 | F-18(D-34 보완 2): 배송 등록은 대화방 참여자 모두 사업자등록증·사업자 정보·직원 확인일 때만(`MEMBER_BIZ_MISSING`), 약속어 출발·도착을 참여자 대화방 별명으로 찾고 `TB_DLV_REQ.FROM_USER_ID`·`TO_USER_ID`에 회원ID 저장(`PARTY_NOT_MEMBER`), 카드·배송 탭 안내. Query `_000058` 신규, `_000021` 변경, `POST /dlv` `final.fromUserId`·`toUserId` 추가 | Claude Code |
| 2026-12-27 | 수정 | D-45·D-49 확정·FE·BE 개발 완료: 매입(판매점 확인 대기)·조회 약속어, 유형·방향 바로잡기, 배차 뒤 취소 알림 전달. Query `_000059`~`_000061` 신규 | Claude Code |
| 2027-01-01 | 수정 | 직원 화면 색 도입(D-51): 요약 바 "지연" 칩 색을 `--color-primary` → `--color-warn`(회원 화면은 같은 색) — Frontend만 | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 약속어 감지·확인 카드·배송 탭·대화/주문 구분·요약어 관리·취소 조회와 `/dlv*` API 15개·`dlv:*` 이벤트·배송 Query 40개 삭제. 메시지·읽음·대화명·방 이름·나가기는 그대로 | Claude Code |
| 2027-01-01 | 수정 | D-63: 할 일 탭, 일정 탭(달력 이동), 업무 카드, 일정 등록·현황·팀 버튼 개발. `/tasks` 구현, Query `_000027` 구현·`_000062`·`_000063` 신규, 나가기 때 일정 상태 다시 계산 | Claude Code |
| 2027-01-01 | 수정 | D-64: 참여자에 `relationCd` 추가(Query `_000064` 신규)와 "친구 요청" 버튼, 친구 상태가 바뀌면 입력창 잠금을 바로 맞춤. 상대가 나를 차단한 경우 차단이라고 밝히지 않음(`lockReasonCd`는 내가 차단했을 때만 `BLOCKED`, 그 밖은 `NOT_FRIEND`) | Claude Code |
| 2027-01-01 | 수정 | D-67: 대화방에 없는 관리자가 배정한 업무 카드의 보낸 사람을 "공간다원 관리자"로 보이고 "관리자" 칩 표시(메시지 `adminYn`, Query `_000003`·`_000034` 변경). 관리자가 방장을 내보내면 새 방장 권한을 바로 반영(`room:member-left.newOwnerUserId`) | Claude Code |
