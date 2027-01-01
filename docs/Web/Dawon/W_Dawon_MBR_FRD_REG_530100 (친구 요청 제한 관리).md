# W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_MBR_FRD_REG_030100` · 대응 APP `A_Dawon_MBR_FRD_REG_030100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 친구(`FRD`) > 등록(`REG`) |
| 일련번호 | `530100` (Root 53 / Child 01 — 대분류 `MBR` 단위 채번) |
| 대응 일반 사용자 | `W_Dawon_MBR_FRD_REG_030100` 친구 찾기·요청 |
| 상위 화면 | `W_Dawon_MBR_FRD_LST_530000` 친구 요청·신고 현황 |
| 진입 | 사이드바 "회원 관리 > 친구·신고" |
| 화면 경로 | `/web/admin/dawon/mbr/frd/reg/530100` |
| 접근 권한 | `requireAuth` + `requireAdmin` (`USER_ROLE_CD = 'ADMIN'`, 서비스 운영자) |
| 근거 설계서 | `docs/Design/` `11_FRIEND_CHAT.md` §5, `PROJECT_GUIDE.md` §8.1·§8.3 |
| 목적 | 스팸·괴롭힘 회원의 친구 요청을 최대 90일까지 막거나 해제(사유 필수) |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 이름, 제한 중만 |
| 표 | 이름 · 7일 요청 수 · 받은 신고 수 · 제한 종료 일시 |
| 위험 영역 | 제한 기간(1·7·30·90일) + "요청 제한" 위험 버튼 / "제한 해제" 보조 버튼 + 사유 모달 |

**동작 규칙**
- 제한 중인 회원은 친구 요청만 막히고 기존 친구·대화는 유지됩니다
- 친구 목록은 조회하지 않습니다
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 이메일·휴대전화·IP는 Service에서 `decrypt` → `mask` 한 값만 응답합니다(`#3D2B1F` 60%). `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`·`TB_CHAT_MSG.MSG_CN`은 조회하지 않습니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않고 행 식별에만 씁니다.
- 변경 작업은 사유 10~500자 필수, 변경 행의 `MOD_USER_ID`에 관리자ID를 남기고 사유는 대상자 알림(`TB_NOTICE_MSG`)으로 기록합니다.
- 사이드바 "회원 관리" 하위 메뉴(가입·인증 / 로그인 / 비밀번호 이력 / 로그인 기기 / 초대 / 친구·신고)는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_FRD_REG_530100` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_FRD_REG_530100.jsx` |
| BE | `W_Dawon_MBR_FRD_REG_530100` | – |
| Route | `Route_W_Dawon_MBR_FRD_REG_530100` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_FRD_REG_530100.js` |
| Service | `Service_W_Dawon_MBR_FRD_REG_530100` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_FRD_REG_530100.js` |
| Query 파일 | `Query_W_Dawon_MBR_FRD_REG_530100` | `backend/src/queries/web/admin/dawon/mbr/Query_W_Dawon_MBR_FRD_REG_530100.js` |
| Query | `Query_W_Dawon_MBR_FRD_REG_530100_000001` | 제한 대상 목록 (이름 부분·이메일/휴대전화 해시 일치·제한 중, 7일 요청 수·받은 신고 수, 페이징) |
| Query | `Query_W_Dawon_MBR_FRD_REG_530100_000002` | 제한 대상 건수 |
| Query | `Query_W_Dawon_MBR_FRD_REG_530100_000003` | 회원 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_FRD_REG_530100_000004` | 친구 요청 제한 설정·해제 (FRIEND_REQ_LIMIT_DT) |
| Query | `Query_W_Dawon_MBR_FRD_REG_530100_000005` | 대상 알림 등록 (사유·기간) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin`. 응답 `{ success, code, message, data }`, 사유 길이 위반 `4000`, 상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/mbr/frd/reg/530100?keyword=&limitYn=&page=&size=` — 제한 대상 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `userId`, `userNm`, `reqCnt7d`, `reportCnt`, `friendReqLimitDt` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000001`·`_000002`

### 3.2 `PUT /api/web/admin/dawon/mbr/frd/reg/530100/limit` — 요청 제한 설정·해제

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `userId` | string | Y |  |
|  | `limitDays` | number | N | 1·7·30·90, 없으면 해제 |
|  | `reasonCn` | string(10~500) | Y |  |
| Response `data` | `friendReqLimitDt` |  |  |  |

**처리 순서 (Service)**
1. `_000003` 회원 잠금 조회
2. `_000004` `FRIEND_REQ_LIMIT_DT` 설정(현재 + 일수) 또는 NULL
3. `_000005` 대상 알림(사유·기간)
4. 커밋 후 `notice:new`

### 3.3 개발 반영 (D-68)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/11_FRIEND_CHAT.md` §12.

- 회원 찾기는 `GET` 대신 **`POST …/users/search`** `{ keyword, email, mobileNo, limitYn, page, size }`입니다(공통 `UserFinder`). 이메일·휴대전화는 전체 값만, 본문으로만 받습니다.
- 제한 중인 회원, 신고를 많이 받은 회원, 요청을 많이 보낸 회원 순서로 보입니다.
- `limitDays`는 1·7·30·90, 없으면 해제. 제한 중에 다시 정하면 지금부터 새로 셉니다. 본인은 `MBR_E_0029`, 제한 중이 아닌데 해제하면 `MBR_E_0030`.
- **제한 중에는 친구가 아닌 회원을 그룹에 초대하는 것도 막습니다**(`W_Dawon_MBR_GRP_REG_010100`, `MBR_E_0024`). 기존 친구와 대화, 친구를 그룹에 넣는 것은 그대로입니다.
- 사유는 대상 회원에게 전달되므로 화면에서 신고한 사람을 짐작할 내용을 쓰지 않도록 안내합니다. 60초 자동 갱신은 두지 않았습니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, UPDATE | `FRIEND_REQ_LIMIT_DT` |
| `TB_USER_FRIEND` | SELECT | 집계만 |
| `TB_USER_REPORT` | SELECT | 건수 |
| `TB_NOTICE_MSG` | INSERT | `NOTICE_TYPE_CD='FRIEND'` |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `notice:new` | 대상 `user:{USER_ID}` | `{ noticeId, noticeTitle }` | 제한 커밋 후 |

- 관리자 화면 자신은 소켓 채널에 입장하지 않습니다. 위 이벤트는 BE가 대상 회원에게 보냅니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_MeerKat_MBR_FRD_REG_030100` 기준) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_MBR_FRD_REG_530100` → `W_MeerKat_MBR_FRD_REG_530100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_MBR_FRD_REG_530100` → `W_Dawon_MBR_FRD_REG_530100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2027-01-01 | 수정 | D-68: Frontend·Backend 개발 완료 (API 2개, Query `_000001`~`_000005`). 회원 찾기를 `POST /users/search`로 변경 | Claude Code |
