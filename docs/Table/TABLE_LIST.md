# TABLE_LIST — 공간다원(GongganDawon) 테이블 목록

> DDL 원본: `docs/Table/CREATE_TABLES.sql` / DBMS: MySQL 8.0, MariaDB 10.6+ / InnoDB, utf8mb4_unicode_ci
> 최초 작성: 2026-12-20 · 테이블 **55종** (2027-01-01 약관 `TB_TERMS` 1종 추가, 2027-01-01 공통 메시지·프로젝트 관리 6종 추가, 2026-12-27 배송 `TB_DLV_ZONE_MBR`·`TB_DLV_NOTI_LOG` 2종 추가, 2026-12-25 공간톡 심볼 `TB_SYMBOL` 1종 추가, 기본 11종 + 2026-12-20 확장 17종 + 회원·인증·친구 확장 8종 + 2026-12-21 권한·사이트 5종 + 홈페이지 4종, `TB_TASK_FILE`은 2026-12-20 삭제) · 확장 설계서: `docs/Design/`
> **2027-01-01 배송 분리(D-53)**: `TB_DLV_*` 16종과 `TB_CHAT_ROOM.DLV_COMPANY_ID`, 배송 공통 코드는 구조와 데이터를 그대로 남겨 두지만 이 프로젝트의 코드는 더 이상 쓰지 않습니다(다른 프로젝트로 이관할 때까지 보관, 물리 삭제는 별도 승인).

## 1. 테이블 목록

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 |
|---|---|---|---|---|---|
| 01 | `TB_COMM_CODE_GRP` | 공통 코드 그룹 | `CODE_GRP_ID` | `CG` + 6자리 (`CG000001`) | – |
| 02 | `TB_COMM_CODE_DTL` | 공통 코드 상세 | `CODE_DTL_ID` | `CD` + 8자리 (`CD00000001`) | CODE_GRP |
| 03 | `TB_USER` | 사용자(회원) · 권한(`USER_ROLE_CD`) · 회원 구분(`USER_TYPE_CD`) · 이메일·휴대전화 암호화 | `USER_ID` | **숫자 15자리, 접두사 없음** (`000000000000001`) | – |
| 04 | `TB_PGM_MGMT` | 프로그램 관리 · 제품 구분(`SVC_CD`) | `PGM_ID` + `PGM_TYPE_CD` | ID 채번 규칙 (`{A\|I\|W}_Dawon_…`, 예 `A_Dawon_CHT_ROM_LST_010000`) | – |
| 05 | `TB_NOTICE_MSG` | 알림 메시지 | `NOTICE_ID` | `N` + 11자리 (`N00000000001`) | USER |
| 06 | `TB_MEMBER_GROUP` | 회원 그룹 | `GRP_ID` + `USER_ID` | `G` + 9자리 (`G000000001`) | USER |
| 07 | `TB_CHAT_ROOM` | 대화방 | `ROOM_ID` | `R` + 9자리 (`R000000001`) | – |
| 08 | `TB_CHAT_ROOM_MBR` | 대화방 참여자 | `ROOM_ID` + `USER_ID` | – | CHAT_ROOM, USER |
| 09 | `TB_TASK_ITEM` | 일정·약속·업무 | `TASK_ID` | `T` + 9자리 (`T000000001`) | CHAT_ROOM, USER |
| 10 | `TB_TASK_STATUS_LOG` | 업무 상태 변경 이력 | `STS_LOG_ID` | `S` + 11자리 (`S00000000001`) | TASK_ITEM |
| 11 | ~~`TB_TASK_FILE`~~ | **삭제 (2026-12-20)** — `TB_COMM_FILE`(13)로 전환 | – | – | – |
| 12 | `TB_CHAT_MSG` | 대화 메시지 **(추가)** | `MSG_ID` | `M` + 12자리 (`M000000000001`) | CHAT_ROOM, USER, TASK_ITEM, COMM_FILE |

### 1.1 2026-12-20 확장 (설계서 `docs/Design/`)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 13 | `TB_COMM_FILE` | 공통 파일 (15일 보관, `TB_TASK_FILE` 대체) | `FILE_ID` | `C` + 11자리 (`C00000000001`) | CHAT_ROOM, TASK_STATUS_LOG | 07 |
| 14 | `TB_CHAT_ROOM_TEAM` | 대화방 팀 | `TEAM_ID` | `TM` + 8자리 (`TM00000001`) | CHAT_ROOM | 08 |
| 15 | `TB_CHAT_ROOM_TEAM_MBR` | 대화방 팀원 | `TEAM_ID` + `USER_ID` | – | CHAT_ROOM_TEAM, USER | 08 |
| 16 | `TB_TASK_MBR` | 일정 참석자·담당자 확인·완료 | `TASK_ID` + `USER_ID` | – | TASK_ITEM, USER | 08 |
| 17 | `TB_DLV_COMPANY` | 배송업체 (업체 설정 포함) | `COMPANY_ID` | `B` + 9자리 (`B000000001`) | – | 02 |
| 18 | `TB_DLV_COMPANY_MBR` | 배송업체 구성원 (사장·관리자·기사) | `COMPANY_ID` + `USER_ID` | – | DLV_COMPANY, USER | 02 |
| 19 | `TB_DLV_ZONE` | 배송 권역 | `ZONE_ID` | `Z` + 9자리 (`Z000000001`) | DLV_COMPANY | 04 |
| 20 | `TB_DLV_PARTNER` | 거래처 (소매점·도매점) | `PARTNER_ID` | `P` + 9자리 (`P000000001`) | DLV_COMPANY, DLV_ZONE, CHAT_ROOM | 02 |
| 21 | `TB_DLV_PARTNER_ALIAS` | 거래처 별칭 | `ALIAS_ID` | `A` + 11자리 (`A00000000001`) | DLV_COMPANY, DLV_PARTNER | 05 |
| 22 | `TB_DLV_PARTNER_MBR` | 거래처 소속 사용자 | `PARTNER_ID` + `USER_ID` | – | DLV_PARTNER, USER, DLV_COMPANY | 02 |
| 23 | `TB_DLV_GROUP` | 일자별 배송 묶음·기사 배정 | `DLV_GROUP_ID` | `K` + 11자리 (`K00000000001`) | DLV_COMPANY, DLV_ZONE, USER | 04 |
| 24 | `TB_DLV_PARSE_LOG` | 문구 분석 이력 | `PARSE_LOG_ID` | `X` + 11자리 (`X00000000001`) | DLV_COMPANY, CHAT_MSG | 05 |
| 25 | `TB_DLV_REQ` | 배송·반품 요청 | `DLV_REQ_ID` | `D` + 11자리 (`D00000000001`) | DLV_COMPANY, DLV_PARTNER(×3), DLV_GROUP, USER, DLV_PARSE_LOG | 03 |
| 26 | `TB_DLV_REQ_ITEM` | 요청 품목 (봉투 크기·수량·종류) | `DLV_REQ_ID` + `ITEM_SEQ` | – | DLV_REQ | 03 |
| 27 | `TB_DLV_STATUS_LOG` | 배송 상태·기사 확인 이력 | `DLV_STS_LOG_ID` | `L` + 11자리 (`L00000000001`) | DLV_REQ, DLV_COMPANY | 03, 06 |
| 28 | `TB_DLV_FILE` | 배송 증빙 파일 (업체 설정 보관) | `DLV_FILE_ID` | `E` + 11자리 (`E00000000001`) | DLV_COMPANY, DLV_REQ, DLV_STATUS_LOG | 07 |
| 29 | `TB_DLV_KEYWORD` | 약속어 키워드 사전 | `KEYWORD_ID` | `W` + 9자리 (`W000000001`) | DLV_COMPANY (NULL = 시스템 기본) | 05 |

### 1.3 2026-12-20 회원·인증·친구 확장 (설계서 `docs/Design/10_AUTH_MEMBER.md`, `11_FRIEND_CHAT.md`)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 30 | `TB_AUTH_SMS` | 휴대전화 인증번호 (번호는 해시만) | `SMS_AUTH_ID` | `SA` + 10자리 (`SA0000000001`) | – | 10 |
| 31 | `TB_USER_AGREE` | 약관 동의 이력 | `AGREE_ID` | `AG` + 10자리 (`AG0000000001`) | USER | 10 |
| 32 | `TB_USER_SESSION` | 로그인 세션·기기 (1인 최대 4대) | `SESSION_ID` | `SS` + 12자리 (`SS000000000001`) | USER | 10 |
| 33 | `TB_USER_PWD_HIST` | 비밀번호 변경 이력 (일시·기기) | `PWD_HIST_ID` | `PH` + 10자리 (`PH0000000001`) | USER, USER_SESSION | 10 |
| 34 | `TB_USER_INVITE` | 회원 초대 코드 (받는 사람 번호 미저장) | `INVITE_ID` | `IV` + 10자리 (`IV0000000001`) | USER(×2) | 10 |
| 35 | `TB_USER_FRIEND` | 친구 관계 (한 관계 = 두 행) | `USER_ID` + `FRIEND_USER_ID` | – | USER(×2) | 11 |
| 36 | `TB_DLV_REQ_PRODUCT` | 배송 요청 단위 제품 종류 | `DLV_REQ_ID` + `PRODUCT_TYPE_CD` | – | DLV_REQ, DLV_COMPANY | 05 |
| 37 | `TB_USER_REPORT` | 회원 신고 (친구 목록에서 등록, 관리자 처리) | `REPORT_ID` | `RP` + 10자리 (`RP0000000001`) | USER(×2), CHAT_ROOM | 11 |

### 1.4 2026-12-21 회원 구분·화면 권한·사이트 관리 (설계서 `docs/Design/13_SYS_AUTH_SITE.md`, 결정 D-24)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 38 | `TB_PGM_AUTH` | 회원 구분별 화면 권한 | `USER_TYPE_CD` + `PGM_ID` | – | PGM_MGMT (FE) | 13 |
| 39 | `TB_USER_PGM_AUTH` | 회원별 화면 권한 예외 (허용·차단, 기간) | `USER_ID` + `PGM_ID` | – | USER, PGM_MGMT (FE) | 13 |
| 40 | `TB_SITE` | 사이트 (공간다원·플랫폼별 가입 웹사이트·외부 서비스) | `SITE_ID` | `ST` + 8자리 (`ST00000001`) | USER (담당 직원) | 13 |
| 41 | `TB_SITE_KEY` | 사이트 계정·키 (ID·비밀번호·API Key·토큰·인증서, **암호문만**) | `SITE_KEY_ID` | `SK` + 10자리 (`SK0000000001`) | SITE | 13 |
| 42 | `TB_SITE_KEY_LOG` | 사이트 키 열람·변경 이력 (삭제 없음) | `SITE_LOG_ID` | `SL` + 12자리 (`SL000000000001`) | SITE, SITE_KEY | 13 |

### 1.5 2026-12-21 공간다원 홈페이지 (설계서 `docs/Design/12_GONGGAN_HOMEPAGE.md`, 결정 D-25)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 43 | `TB_HOM_PLATFORM` | 공간다원 플랫폼 (홈페이지 노출, 플랫폼명 유니크, 로고·QR 저장 파일 정보) | `PLATFORM_ID` | `HP` + 8자리 (`HP00000001`) | – | 12 |
| 44 | `TB_HOM_VIDEO` | 플랫폼별 유튜브 영상 (플랫폼·영상 ID 유니크) | `VIDEO_ID` | `HV` + 10자리 (`HV0000000001`) | HOM_PLATFORM | 12 |
| 45 | `TB_HOM_NOTICE` | 홈페이지 공지 (전체 / 회원 / 직원) | `HOM_NOTICE_ID` | `HN` + 10자리 (`HN0000000001`) | – | 12 |
| 46 | `TB_HOM_SMS_LOG` | 앱 링크 문자 발송 이력 (**번호 미저장**, 해시만) | `HOM_SMS_LOG_ID` | `HS` + 12자리 (`HS000000000001`) | HOM_PLATFORM | 12 |

### 1.6 2026-12-25 공간톡 심볼 (`DESIGN_SYSTEM.md` §5.2, 결정 D-31)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 47 | `TB_SYMBOL` | 공간톡 심볼 (대표·상황 심볼, 코드 유니크, 원본·웹용 저장 파일 정보·이미지 버전) | `SYMBOL_ID` | `SY` + 8자리 (`SY00000001`) | – | `DESIGN_SYSTEM.md` §5.2 |

### 1.7 2026-12-27 배송 담당 권역·알림 전달 (설계서 `docs/Design/04_DLV_GROUP_DISPATCH.md`, 결정 D-46·D-49)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 48 | `TB_DLV_ZONE_MBR` | 배송 권역 담당 직원 | `ZONE_ID` + `USER_ID` | – | DLV_ZONE, DLV_COMPANY_MBR | 04 |
| 49 | `TB_DLV_NOTI_LOG` | 배송 알림 전달 이력 (푸시·문자, 번호 미저장) | `NOTI_LOG_ID` | `NL` + 12자리 (`NL000000000001`) | DLV_COMPANY, USER | 04 |

### 1.8 2027-01-01 공통 메시지·프로젝트 관리 (설계서 `docs/Design/14_PRJ_MANAGEMENT.md`, 결정 D-50~D-52)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 50 | `TB_MESSAGE_MASTER` | 공통 메시지 (오류·안내 문구) | `MSG_CD` | `{대분류}_{E\|W\|I}_{4자리}` (`PRJ_E_0001`) | – | 14 |
| 51 | `TB_PRJ` | 프로젝트 (개념·기술·경로, 환경 변수는 이름만) | `PRJ_ID` | `PJ` + 8자리 (`PJ00000001`) | HOM_PLATFORM, USER | 14 |
| 52 | `TB_PRJ_DOMAIN` | 업무 분류별 개발 방향·중점 관리 | `PRJ_ID` + `DOMAIN_SEQ` | – | PRJ | 14 |
| 53 | `TB_PRJ_GATE` | 개발 순서·시험 통과 상태 | `PRJ_ID` + `GATE_SEQ` | – | PRJ, USER | 14 |
| 54 | `TB_PRJ_PROMPT` | 생성 프롬프트 버전 (승인본은 변경 안 함) | `PROMPT_ID` | `PP` + 10자리 (`PP0000000001`) | PRJ, USER | 14 |
| 55 | `TB_PRJ_APPR` | 프롬프트 승인 이력 (삭제 없음) | `APPR_ID` | `PA` + 10자리 (`PA0000000001`) | PRJ_PROMPT | 14 |

### 1.9 2027-01-01 약관 (설계서 `docs/Design/15_COMMON_POLICY.md` §2, 결정 D-61)

| No | 테이블 | 한글명 | PK | PK 형식 (제로패딩) | 주요 참조 | 설계 문서 |
|---|---|---|---|---|---|---|
| 56 | `TB_TERMS` | 약관 버전 (종류·버전 유니크, 시행일, 원본 파일·게시 해시) | `TERMS_ID` | `TR` + 8자리 (`TR00000001`) | – | 15 |

### 1.2 기존 테이블 변경 (2026-12-20)

| 테이블 | 변경 |
|---|---|
| `TB_COMM_CODE_GRP` (D-60, 2027-01-01) | `EXT_YN`(화면에서 항목 추가·사용 중지 허용, 기본 `N`). `Y` 8개: `STS_REASON`·`REPORT_REASON`·`SITE_TYPE`·`PRJ_LRG`·`STACK_WEB`·`STACK_APP`·`STACK_BACK`·`STACK_DB`. 서버가 값을 직접 비교하는 그룹은 `Y`로 바꾸지 않음 |
| `TB_COMM_FILE` (D-63, 2027-01-01) | `R2_OBJECT_KEY` → `SAVE_KEY`(저장소 기본 폴더 아래 상대 경로, 유니크, 나중에 R2 객체 키로 그대로 사용), `FILE_STORE_CD`(기본 `LOCAL`) 추가. 개발 DB는 행 0건에서 변경 |
| `TB_USER_REPORT` (D-68, 2027-01-01) | `PROC_CN`(처리 사유, 관리자만 봄) 추가. 개발 DB는 행 0건에서 `ALTER … AFTER PROC_DT` |
| `TB_USER` (D-70, 2027-01-01) | `WITHDRAW_DT`(탈퇴일시)·`WITHDRAW_REASON_CD`(본인이 고른 이유)·`WITHDRAW_PROC_CN`(관리자가 대신 처리한 사유), `IX_USER_09`. NULL 허용 칸이라 개발 DB는 `ALTER … AFTER LAST_LOGIN_DT`로 추가(행 12건 유지) |
| `TB_TASK_ITEM` | `TEAM_ID`(팀 일정, FK → `TB_CHAT_ROOM_TEAM`), `ALL_DAY_YN`(종일) 추가, `IX_TASK_ITEM_04` 추가. `ASSIGNEE_USER_ID`는 대표 담당자로 유지 |
| `TB_TASK_FILE` | **삭제 (2026-12-20, F-05)** — 업무 증빙·대화 첨부는 모두 `TB_COMM_FILE` (`docs/Design/07_FILE_RETENTION.md` §6) |
| `TB_CHAT_MSG` | `FILE_ID` FK → `TB_COMM_FILE` (F-05, `FK_CHAT_MSG_04`는 `TB_COMM_FILE` 생성 뒤 ALTER로 추가) |
| `TB_PGM_MGMT` | `PGM_STS_CD`에 `PLANNED`(채번, MD 대기) 값 사용 |
| `TB_USER` (회원·인증 확장) | `USER_ID` `CHAR(15)` 숫자(CHECK). `LOGIN_ID`·`EMAIL`·`MOBILE_NO` 폐지 → `EMAIL_ENC`·`EMAIL_HASH`(UK)·`MOBILE_ENC`·`MOBILE_HASH`(UK)·`MOBILE_VERIFY_DT`·`ENC_KEY_VER`, 비밀번호 `PWD_HASH`(Argon2id)·`PWD_CHG_DT`·`LOGIN_FAIL_CNT`·`LOCK_UNTIL_DT`, 친구 `FRIEND_CD`(UK)·`PHONE_SEARCH_YN`·`FRIEND_REQ_LIMIT_DT`, 번호 해제 `MOBILE_RELEASE_DT`, `INVITE_ID`. 기본 상태 `ACTIVE` |
| 회원 참조 컬럼 13개 | `TB_NOTICE_MSG.RCV_USER_ID`, `TB_MEMBER_GROUP`·`TB_CHAT_ROOM_MBR`·`TB_CHAT_ROOM_TEAM_MBR`·`TB_TASK_MBR`·`TB_DLV_COMPANY_MBR`·`TB_DLV_PARTNER_MBR`의 `USER_ID`, `TB_TASK_ITEM.ASSIGNEE_USER_ID`, `TB_CHAT_MSG.SEND_USER_ID`, `TB_DLV_GROUP`·`TB_DLV_REQ`·`TB_DLV_STATUS_LOG`의 `DRIVER_USER_ID`, `TB_DLV_REQ.REQ_USER_ID` → `CHAR(15)` |
| `TB_CHAT_ROOM` | `DIRECT_KEY` `VARCHAR(31)`, `ROOM_TYPE_CD`에 `PARTNER`(거래처 방)·`COMPANY`(업체 공지방) |
| `TB_DLV_COMPANY` | `ROOM_ID`(업체 공지방) 추가 |
| `TB_DLV_REQ` | `SLIP_NO`(전표번호, 업체·배송일자별 4자리) + `UK_DLV_REQ_01 (COMPANY_ID, DLV_DT, SLIP_NO)` |
| `TB_DLV_REQ_ITEM` | `PRODUCT_TYPE_CD` NULL 허용(봉투별 선택값). 요청 단위 종류는 `TB_DLV_REQ_PRODUCT` |
| `TB_MEMBER_GROUP` (F-07) | `JOIN_STS_CD`(기본 `ACCEPTED`)·`ACCEPT_DT`, `IX_MEMBER_GROUP_02`. 그룹장이 추가한 회원은 `REQUESTED`로 들어가고 본인이 수락해야 그룹 회원 |
| `TB_PGM_MGMT` (D-29, 2026-12-21) | 제품을 공간다원 하나로 통합: `SVC_CD` 기본값 `DAWON`, `CK_PGM_MGMT_01` = `DAWON`만. 프로그램ID `_MeerKat_` 156행을 `_Dawon_`으로(URL `/dawon/`, `DOC_PATH` `docs/{App\|Web}/Dawon/`), `TB_PGM_AUTH`·`TB_USER_PGM_AUTH` 같게 변경. `PGM_AREA_CD`에 `STAFF`(직원 전용) — 직원 전용 홈 4행 |
| `TB_HOM_PLATFORM` (D-29, 2026-12-21) | `HP00000005` 미어캣 → **공간톡**(아이콘 `ti-message-circle`, 웹 주소 `https://app.gonggandawon.kr`, 로고 저장 파일 `HP00000005_LOGO.webp` = 공간톡 심볼) |
| `TB_PGM_MGMT` (D-26, 2026-12-21) | `SVC_CD`(제품: `DAWON` 공간다원 / `MEERKAT` 미어캣, 기본 `MEERKAT`), `IX_PGM_MGMT_03`, `CK_PGM_MGMT_01`. 프로그램ID 210행을 새 채번 체계로 다시 등록(일련번호 유지), `URL_PATH`에 제품, `DOC_PATH`는 `docs/{App\|Web}/Dawon/` |
| `TB_DLV_COMPANY_MBR`·`TB_DLV_PARTNER_MBR` (F-10) | `JOIN_STS_CD`·`ACCEPT_DT`, `IX_*_03`. `REQUESTED` 동안 `ACTIVE_YN='N'` → 수락 시 `ACCEPTED` + `ACTIVE_YN='Y'` |
| `TB_CHAT_ROOM_MBR` (F-11) | `NOTI_LEVEL_CD`(방별 알림 `ALL`/`IMPORTANT`/`OFF`). `NOTI_YN`은 호환용(`OFF`이면 `N`) |
| `TB_CHAT_ROOM` (D-33, 2026-12-25) | `DLV_COMPANY_ID`(직원 상담방의 배송 처리 업체, FK → `TB_DLV_COMPANY`, `IX_CHAT_ROOM_02`). 거래처 방은 `TB_DLV_PARTNER.ROOM_ID`로 업체를 찾음 |
| `TB_DLV_ZONE` (D-35, 2026-12-26) | `CENTER_ADDR`(중심 주소 — 좌표 변환 원본, 수정 화면에 다시 표시). 개발 DB는 행 0건에서 `ALTER … AFTER ZONE_NM` |
| `TB_DLV_COMPANY` (D-36, 2026-12-26) | `STS_REASON_CN`(상태 변경·보완 요청 사유)·`STS_CHG_DT`·`STS_CHG_USER_ID`(처리 관리자) — 최근 1건. 개발 DB는 `ALTER … AFTER COMPANY_STS_CD` |
| `TB_DLV_COMPANY` (D-49, 2026-12-27) | `SMS_NOTI_YN`(푸시를 못 받는 직원에게 문자, 기본 `N`)·`SMS_DAY_LIMIT`(하루 한도, 기본 100) |
| `TB_DLV_COMPANY_MBR` (D-46, 2026-12-27) | `DRIVE_YN`(사장·관리자도 배송을 맡는지, 기본 `N`. 기사는 항상 맡음) |
| `TB_DLV_PARTNER`·`TB_DLV_ZONE` (D-48, 2026-12-27) | `GEO_TRY_DT`(좌표 변환을 마지막으로 시도한 일시 — 못 찾은 주소는 하루 뒤 다시 시도) |
| `TB_DLV_FILE` (D-47, 2026-12-27) | `R2_OBJECT_KEY`와 유니크 키 삭제 → `SAVE_PATH`(저장 폴더)·`SAVE_FILE_NM`(저장 파일명)·`IX_DLV_FILE_04`. 개발 DB는 행 0건에서 변경 |
| `TB_USER_SESSION` (D-49, 2026-12-27) | `PUSH_TOKEN` 512자 → 1,000자(WEB 푸시 구독 정보 JSON) |
| `TB_DLV_REQ` (D-45, 2026-12-27) | 컬럼 변경 없음. `DLV_TYPE_CD`에 `PURCHASE`(매입), `DLV_STS_CD`에 `WAIT_SELLER`(판매점 확인 대기) |
| `TB_USER` (D-34, 2026-12-25) | 회원상세구분·사업자 정보 12개: `USER_BIZ_TYPE_CD`(기본 `NONE`, `USER_BIZ_TYPE`: NONE 없음 / SELLER 판매점=도매점 / BUYER 구매점=소매점 / CARRIER 배송사)·`BIZ_REG_NO`(숫자 10자리)·`CEO_NM`·`BIZ_ADDR`·`BIZ_ADDR_DTL`·`BIZ_COND_NM`(업태)·`BIZ_ITEM_NM`(업종)·`BIZ_VERIFY_STS_CD`(`BIZ_VERIFY_STS`: WAIT/VERIFIED/REJECTED)·`BIZ_VERIFY_DT`·`BIZ_FILE_SAVE_PATH`·`BIZ_FILE_ORG_NM`·`BIZ_FILE_EXT`(사업자등록증, 저장소 밖 `Member\Biz\{USER_ID}`), `IX_USER_07`·`IX_USER_08`, `CK_USER_02`~`04`. 개발 DB는 백업 → DROP → CREATE → 원복(참조 FK 23개 유지) |
| `TB_DLV_REQ` (D-34 보완, 2026-12-25) | `FROM_USER_ID`·`TO_USER_ID`(출발·도착 회원 — 대화방 참여자 중 그 거래처의 사업자 회원, FK → `TB_USER` `FK_DLV_REQ_10`·`11`, `IX_DLV_REQ_10`·`11`). 대화방 약속어는 참여자 별명으로 쓰고 저장은 회원ID. 개발 DB는 행 0건에서 `ALTER … AFTER REQ_USER_ID`(컬럼 순서 DDL과 같음) |
| `TB_DLV_REQ` (D-34, 2026-12-25) | `REQ_SIDE_CD`(요청한 쪽 `DLV_REQ_SIDE`: RETAIL/WHOLESALE/COMPANY)·`CONFIRM_SIDE_DT`(상대 쪽 같은 건 확인 일시), `IX_DLV_REQ_09`(업체·일자·출발·도착 — 중복 요청 확인). 같은 방식으로 재생성 |
| `TB_DLV_REQ` (D-33, 2026-12-25) | `ORG_DLV_REQ_ID`(반품의 원 배송 요청, 자기 참조 FK `FK_DLV_REQ_09`, `IX_DLV_REQ_08`). 배송 완료된 배송은 취소 대신 반품으로 요청 |
| `TB_CHAT_ROOM_MBR`·`TB_CHAT_ROOM` (D-32, 2026-12-25) | `ROOM_NICK_NM`(대화방별 대화명, 비우면 회원 대화명 `TB_USER.NICK_NM` → 실명). `ROOM_TYPE_CD`에 `STAFF`(직원 상담방, 공간다원 직원이 열고 친구 조건 면제) |
| `TB_HOM_PLATFORM` (D-28, 2026-12-21) | 로고 저장 파일 컬럼 `LOGO_SAVE_PATH`(저장 폴더 위치)·`LOGO_ORG_FILE_NM`(원본 파일명, 확장자 제외)·`LOGO_FILE_EXT`(원본 확장자)·`LOGO_SAVE_FILE_NM`(저장 파일명 `{PLATFORM_ID}_LOGO.{확장자}`), `CK_HOM_PLATFORM_02`(확장자). 저장 폴더는 플랫폼별 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}` — 플랫폼 등록 시 폴더 생성, 로고 갱신 시 같은 폴더·파일명으로 교체. 초기 5행은 `LOGO_SAVE_PATH`만 입력(폴더 생성 완료). 개발 DB는 DROP 후 CREATE |
| `TB_HOM_PLATFORM` (D-27, 2026-12-21) | QR 저장 파일 컬럼 `QR_SAVE_PATH`(저장 폴더 위치)·`QR_ORG_FILE_NM`(원본 파일명, 확장자 제외)·`QR_FILE_EXT`(원본 확장자)·`QR_SAVE_FILE_NM`(저장 파일명 `{PLATFORM_ID}_QR.{확장자}`), `CK_HOM_PLATFORM_01`(확장자 png·jpg·jpeg·webp·svg). 저장 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`. 개발 DB는 DROP 후 CREATE, 플랫폼 5행 재등록 |
| `TB_USER` (D-24, 2026-12-21) | `USER_TYPE_CD`(기본 `GENERAL`, `USER_TYPE`: GENERAL 일반 회원 / STAFF 공간다원 직원 / PLATFORM_PARTNER 플랫폼 거래처), `IX_USER_06`. 화면 권한(`TB_PGM_AUTH`) 판정 기준, 관리자 화면은 `ADMIN` + `STAFF` |

## 2. 공통 컬럼 규칙

| 컬럼 | 타입 | 설명 |
|---|---|---|
| `REG_USER_ID` | VARCHAR(20) NOT NULL | 등록자ID (JWT의 USER_ID, 시스템 처리 시 `SYSTEM`) |
| `REG_DT` | DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP | 등록일시 |
| `MOD_USER_ID` | VARCHAR(20) NOT NULL | 수정자ID |
| `MOD_DT` | DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 수정일시 |
| `DEL_YN` / `USE_YN` | CHAR(1) | 논리 삭제 / 사용 여부 |
| `*_CD` | VARCHAR(30) | 공통 코드 참조 (`TB_COMM_CODE_DTL.DTL_CD`) |

- **채번**: 등록 트랜잭션 안에서 `SELECT MAX(PK) FROM 테이블 FOR UPDATE` → 숫자부 +1 → 제로패딩.
- 제로패딩 ID는 문자열 정렬 = 생성 순서이므로 `MSG_ID > LAST_READ_MSG_ID` 비교로 안 읽은 수를 계산합니다.

## 3. 관계 요약

```
TB_COMM_CODE_GRP 1─N TB_COMM_CODE_DTL

TB_USER 1─N TB_MEMBER_GROUP (그룹 마스터 겸 매핑, GRP_ID+USER_ID)
TB_USER 1─N TB_NOTICE_MSG

TB_CHAT_ROOM 1─N TB_CHAT_ROOM_MBR N─1 TB_USER
TB_CHAT_ROOM 1─N TB_CHAT_MSG
TB_CHAT_ROOM 1─N TB_TASK_ITEM 1─N TB_TASK_STATUS_LOG
TB_CHAT_MSG ─ TB_TASK_ITEM / TB_COMM_FILE (업무 카드·파일 메시지)

[2026-12-20 확장]
TB_CHAT_ROOM 1─N TB_CHAT_ROOM_TEAM 1─N TB_CHAT_ROOM_TEAM_MBR N─1 TB_USER
TB_CHAT_ROOM_TEAM 1─N TB_TASK_ITEM 1─N TB_TASK_MBR N─1 TB_USER
TB_COMM_FILE ─ (REF_TYPE, REF_ID) ─ TB_CHAT_ROOM / TB_TASK_ITEM

TB_DLV_COMPANY 1─N TB_DLV_COMPANY_MBR N─1 TB_USER
TB_DLV_COMPANY 1─N TB_DLV_ZONE 1─N TB_DLV_PARTNER 1─N TB_DLV_PARTNER_ALIAS
                                   TB_DLV_PARTNER 1─N TB_DLV_PARTNER_MBR N─1 TB_USER
TB_DLV_COMPANY 1─N TB_DLV_GROUP 1─N TB_DLV_REQ 1─N TB_DLV_REQ_ITEM
                                    TB_DLV_REQ 1─N TB_DLV_STATUS_LOG 1─N TB_DLV_FILE
TB_DLV_PARTNER 1─N TB_DLV_REQ (출발지 / 도착지 / 묶음 기준)
TB_CHAT_MSG 1─N TB_DLV_PARSE_LOG 1─N TB_DLV_REQ
TB_DLV_COMPANY 1─N TB_DLV_KEYWORD (COMPANY_ID NULL = 시스템 기본)
TB_DLV_REQ 1─N TB_DLV_REQ_PRODUCT

[2026-12-20 회원·인증·친구 확장]
TB_USER 1─N TB_USER_AGREE / TB_USER_SESSION 1─N TB_USER_PWD_HIST
TB_USER 1─N TB_USER_INVITE (초대자·가입자)
TB_USER 1─N TB_USER_FRIEND N─1 TB_USER (두 행 모델)
TB_USER 1─N TB_USER_REPORT (신고자·대상)
TB_AUTH_SMS (MOBILE_HASH로만 식별, FK 없음)

[2026-12-21 회원 구분·화면 권한·사이트 관리]
TB_PGM_MGMT (FE) 1─N TB_PGM_AUTH (USER_TYPE_CD별)
TB_USER 1─N TB_USER_PGM_AUTH N─1 TB_PGM_MGMT (FE)
TB_SITE 1─N TB_SITE_KEY 1─N TB_SITE_KEY_LOG
TB_USER 1─N TB_SITE (담당 직원)

[2026-12-21 공간다원 홈페이지]
TB_HOM_PLATFORM 1─N TB_HOM_VIDEO
TB_HOM_PLATFORM 1─N TB_HOM_SMS_LOG (MOBILE_HASH·REQ_IP_HASH만)
TB_HOM_NOTICE (대상 코드 NOTICE_TARGET, FK 없음)
```

[2027-01-01 프로젝트 관리] TB_HOM_PLATFORM 1─N TB_PRJ 1─N TB_PRJ_DOMAIN / TB_PRJ_GATE / TB_PRJ_PROMPT 1─N TB_PRJ_APPR

전체 관계도(Mermaid): `docs/Design/02_DOMAIN_ROLE.md` §2

## 4. 공통 코드 그룹 (초기 데이터)

| 그룹ID | GRP_CD | 상세 코드 |
|---|---|---|
| CG000001 | `USER_STS` | INVITED, ACTIVE, INACTIVE |
| CG000002 | `GRP_TYPE` | COMPANY(회사), FRIEND(친구), CLUB(동호회) |
| CG000003 | `GRP_ROLE` | OWNER, ADMIN, MEMBER |
| CG000004 | `ROOM_TYPE` | DIRECT(1:1), GROUP(N:N), STAFF(직원 상담방, 2026-12-25 D-32) |
| CG000005 | `ROOM_ROLE` | OWNER, MEMBER |
| CG000006 | `MSG_TYPE` | TEXT, FILE, TASK, SYSTEM |
| CG000007 | `TASK_TYPE` | SCHEDULE(일정), APPOINTMENT(약속), WORK(업무) |
| CG000008 | `TASK_STS` | PENDING `#3D2B1F`, DONE `#10B981`, DELAYED `#D99B52`, INCOMPLETE `#FF5A5F` |
| CG000009 | `STS_REASON` | SCHEDULE_CONFLICT, RESOURCE_LACK, EXTERNAL, PERSONAL, ETC |
| CG000010 | `NOTICE_TYPE` | CHAT, TASK, SYSTEM |
| CG000011 | `FILE_TYPE` | IMAGE, DOC |
| CG000012 | `CHANNEL` | WEB, ANDROID(안드로이드 앱), IOS(iOS 앱) — APP은 D-72로 사용 중지 |
| CG000013 | `PGM_TYPE` | FE, BE |
| CG000014 | `PGM_STS` | ACTIVE, DELETED |
| CG000015 | `USER_ROLE` | USER(일반 사용자), ADMIN(관리자) |
| CG000016 | `PGM_AREA` | USER(일반 사용자 영역, Root 01~50), ADMIN(관리자 영역, Root 51~99), STAFF(직원 전용 영역, Root 01~50, D-29) |
| CG000017 | `COMPANY_ROLE` | OWNER(사장), MANAGER(관리자), DRIVER(기사) |
| CG000018 | `COMPANY_STS` | PENDING(승인 대기), ACTIVE(운영), SUSPENDED(정지) |
| CG000019 | `PARTNER_TYPE` | RETAIL(소매점), WHOLESALE(도매점) |
| CG000020 | `PARTNER_ROLE` | OWNER(대표), STAFF(직원) |
| CG000021 | `DLV_TYPE` | DELIVERY(배송), PURCHASE(매입, 2026-12-27 D-45), RETURN(반품) |
| CG000022 | `DLV_MODE` | IMMEDIATE(실시간), RESERVED(예약) |
| CG000023 | `DLV_STS` | WAIT_SELLER(판매점 확인 대기, 매입만, 2026-12-27 D-45) `#3D2B1F`, REQUESTED `#3D2B1F`, ACCEPTED `#3D2B1F`, ASSIGNED `#D99B52`, PICKED_UP `#D99B52`, DELIVERED `#10B981`, CANCELED `#FF5A5F` |
| CG000024 | `BAG_SIZE` | L(대), M(중), S(소) |
| CG000025 | `PRODUCT_TYPE` | CLOTHES(의류), SHOES(신발), BAG(가방), ACC(잡화), ETC(기타) |
| CG000026 | `DLV_GROUP_STS` | DRAFT(편성 중), DISPATCHED(배차 완료), CLOSED(마감) |
| CG000027 | `PARSE_METHOD` | RULE(약속어 규칙), LLM(AI 분석), MANUAL(직접 입력) |
| CG000028 | `PARSE_STS` | PARSED, CONFIRMED, REJECTED, FAILED |
| CG000029 | `KEYWORD_TYPE` | SIZE, PRODUCT, ACTION, TIME |
| CG000030 | `DLV_FILE_TYPE` | PICKUP_PROOF(수거 증빙), DELIVERY_PROOF(배송 증빙), RETURN_PHOTO(반품 사진), ETC |
| CG000031 | `FILE_STS` | ACTIVE(다운로드 가능), EXPIRED(보관 기간 만료), DELETED(삭제) |
| CG000032 | `FILE_REF_TYPE` | CHAT(대화방 첨부), TASK(업무 증빙) |
| CG000033 | `TEAM_ROLE` | LEADER(팀장), MEMBER(팀원) |
| CG000034 | `TASK_MBR_ROLE` | ATTENDEE(참석자), ASSIGNEE(담당자) |
| CG000035 | `CONFIRM_STS` | WAIT(미확인), ACCEPT(참석·수락), DECLINE(불참) |
| CG000036 | `DEVICE_TYPE` | PHONE(휴대전화, 최대 2), TABLET(태블릿, 1), PC(1) |
| CG000037 | `PWD_CHG_TYPE` | JOIN, CHANGE, RESET, REHASH |
| CG000038 | `AGREE_TYPE` | TERMS, PRIVACY, AGE14(필수), MARKETING(선택) |
| CG000039 | `SMS_PURPOSE` | JOIN, FIND_EMAIL, RESET_PWD, CHANGE_MOBILE |
| CG000040 | `SESSION_STS` | ACTIVE, LOGOUT, REVOKED, EXPIRED |
| CG000041 | `INVITE_TYPE` | FRIEND, GROUP, PARTNER, COMPANY |
| CG000042 | `INVITE_STS` | ISSUED, JOINED, EXPIRED, CANCELED |
| CG000043 | `FRIEND_STS` | REQUESTED, RECEIVED, ACCEPTED, REJECTED, BLOCKED |
| CG000044 | `FRIEND_SRC` | PHONE, EMAIL, INVITE, ROOM, CODE, GROUP(같은 그룹, 2027-01-01 D-64) |
| CG000045 | `REPORT_REASON` | SPAM(스팸·광고), ABUSE(욕설·괴롭힘), FRAUD(사기·사칭), ETC |
| CG000046 | `REPORT_STS` | RECEIVED(접수), REVIEWED(처리 완료), DISMISSED(기각) |
| CG000047 | `JOIN_STS` | REQUESTED(수락 대기), ACCEPTED(수락), REJECTED(거절), CANCELED(요청 취소) |
| CG000048 | `ROOM_NOTI` | ALL(모두), IMPORTANT(배송·멘션만), OFF(끔) |
| CG000049 | `USER_TYPE` | GENERAL(일반 회원), STAFF(공간다원 직원), PLATFORM_PARTNER(플랫폼 거래처) |
| CG000050 | `SITE_OWNER` | GONGGAN(공간다원), PLATFORM(서비스 플랫폼) |
| CG000051 | `SITE_TYPE` | DEV_PLATFORM, CLOUD, DOMAIN, PAYMENT, MESSAGE, AI, APP_STORE, SAAS, ETC |
| CG000052 | `SITE_KEY_TYPE` | LOGIN_ACCOUNT, API_KEY, API_SECRET, ACCESS_TOKEN, CERT, SSH_KEY, ETC |
| CG000053 | `SITE_KEY_STS` | ACTIVE(사용), EXPIRED(만료), REVOKED(폐기) |
| CG000054 | `SITE_LOG_TYPE` | CREATE, UPDATE, VIEW(원문 보기), COPY, ROTATE(교체), DELETE |
| CG000055 | `AUTH_EFFECT` | ALLOW(허용), DENY(차단) |
| CG000056 | `NOTICE_TARGET` | ALL(전체), MEMBER(회원), STAFF(공간다원 직원) |
| CG000057 | `HOM_SMS_STS` | SENT(발송), FAILED(실패), BLOCKED(차단: 한도·봇·발송 중지) |
| CG000058 | `SVC` | DAWON(공간다원: HOM·AUT·SYS + 공간톡 CHT·TSK·DLV·MBR). MEERKAT은 D-29로 사용 중지(`USE_YN=N`) — `ATTR1`에 ID 표기(`Dawon`) |
| CG000059 | `SYMBOL_TONE` | NORMAL(기본 `#3D2B1F`), ALERT(경고 `#FF5A5F`) — 심볼 안내 문구 색 (2026-12-25) |
| CG000060 | `USER_BIZ_TYPE` | NONE(없음), SELLER(판매점 — `ATTR1` WHOLESALE), BUYER(구매점 — `ATTR1` RETAIL), CARRIER(배송사) (2026-12-25, D-34) |
| CG000061 | `BIZ_VERIFY_STS` | WAIT(확인 대기), VERIFIED(확인 완료), REJECTED(반려) (D-34) |
| CG000062 | `DLV_REQ_SIDE` | RETAIL(소매점), WHOLESALE(도매점), COMPANY(배송업체) — 배송 요청한 쪽 (D-34) |
| CG000063 | `MSG_LVL` | ERROR(오류), WARN(경고), INFO(안내) (D-50) |
| CG000064 | `PRJ_TYPE` | OWN(자체 플랫폼), ORDER(외주 개발), PLAN(기획) (D-50) |
| CG000065 | `PRJ_STS` | ACTIVE(진행), HOLD(보류), CLOSED(종료) (D-50) |
| CG000066 | `PRJ_LRG` | COM(공통·인증), MBR(회원), ADM(관리자·시스템), PRJ(프로젝트), SCH(일정), CHT(대화), DLV(배송), HOM(홈페이지), DEV(개발), MNT(유지보수) (D-50) |
| CG000067 | `STACK_WEB` | NEXT_TS(React + Next.js + TypeScript), VITE_JS(React + Vite + JavaScript) (D-50) |
| CG000068 | `STACK_APP` | RN_EXPO_TS(React Native / Expo + TypeScript) (D-50) |
| CG000069 | `STACK_BACK` | NODE(Node.js), JAVA_SPRING(Java · Spring) (D-50) |
| CG000070 | `STACK_DB` | MYSQL(MySQL), MARIADB(MariaDB) (D-50) |
| CG000071 | `AUTH_WEB` | EMAIL(이메일), SNS(SNS 로그인), TERMS(약관 동의) (D-50) |
| CG000072 | `AUTH_APP` | BIO_IOS(iOS 생체 인증), BIO_AOS(Android 생체 인증), PIN6(6자리 인증) (D-50) |
| CG000073 | `UT_STS` | WAIT(대기), PASSED(통과), CRIT(실패) (D-50) |
| CG000074 | `PROMPT_STS` | DRAFT(초안), READY(승인 요청), LOCKED(승인·잠금), REJECTED(반려) (D-50) |
| CG000075 | `APPR_ACT` | REQUEST(승인 요청), CANCEL(요청 취소), APPROVE(승인), REJECT(반려) (D-50) |
| CG000076 | `TERMS_TYPE` | TERMS(서비스 이용약관), PRIVACY_POLICY(개인정보처리방침), PRIVACY(개인정보 수집·이용 동의서), MARKETING(마케팅 정보 수신 동의서) — `ATTR1` 동의 코드(`AGREE_TYPE`) (D-61) |
| CG000077 | `TERMS_STS` | DRAFT(초안), PUBLISHED(게시) (D-61) |
| CG000078 | `FILE_STORE` | LOCAL(PC 저장소), R2(Cloudflare R2) — 파일이 있는 곳 (D-63) |
| CG000079 | `WITHDRAW_REASON` | LOW_USE(자주 쓰지 않음), HARD_USE(쓰기 불편함), PRIVACY(개인정보가 걱정됨), OTHER_SVC(다른 서비스를 씀), ETC(기타) (D-70) |

- 기존 그룹 추가 값: `NOTICE_TYPE`에 `DLV`(배송), `MSG_TYPE`에 `DLV`(배송 카드), `PGM_STS`에 `PLANNED`(채번, MD 대기). 상세 코드는 `CD00000105`까지 사용.
- 회원·인증·친구 확장(2026-12-20): `ROOM_TYPE`에 `PARTNER`·`COMPANY`, `NOTICE_TYPE`에 `FRIEND`·`AUTH`, `PRODUCT_TYPE`에 `WOMEN`(여성의류)·`MEN`(남성의류)·`KIDS`(아동복) 추가, `USER_STS.INVITED`는 사용 중지(`USE_YN = 'N'`). 상세 코드는 `CD00000149`까지 사용.
- 거래별 MD 작성(2026-12-20): `REPORT_REASON`·`REPORT_STS` 추가, 상세 코드는 `CD00000156`까지 사용.
- 후속 수정 F-07~F-13(2026-12-20): `JOIN_STS`·`ROOM_NOTI` 추가, 상세 코드는 `CD00000163`까지 사용.
- 회원 구분·화면 권한·사이트 관리(2026-12-21, D-24): 7그룹·32건 추가, 상세 코드는 `CD00000195`까지 사용. 회원 구분별 초기 화면 권한은 `TB_PGM_AUTH`에 INSERT … SELECT로 등록(일반 사용자 영역 화면은 3개 구분 모두, 관리자·직원 전용 화면은 `STAFF`만).
- 공간다원 홈페이지(2026-12-21, D-25): `NOTICE_TARGET`·`HOM_SMS_STS` 2그룹·6건, 상세 코드는 `CD00000201`까지 사용. 플랫폼 5종 초기 데이터(`HP00000001`~`HP00000005`, Google Play 주소는 운영자가 입력).
- ID 채번 체계 변경(2026-12-21, D-26): `SVC` 1그룹·2건, 상세 코드는 `CD00000203`까지 사용. D-29로 모든 프로그램이 `SVC_CD = 'DAWON'`(기본값).
- 공간다원 단일 제품(2026-12-21, D-29): `PGM_AREA`에 `STAFF` 1건(`CD00000204`), 상세 코드는 `CD00000204`까지 사용. `SVC.MEERKAT`(`CD00000203`) 사용 중지.
- 직원 상담방(2026-12-25, D-32): `ROOM_TYPE`에 `STAFF` 1건(`CD00000207`). `SYMBOL_TONE`(`CD00000205`~`206`)에 이어 상세 코드는 `CD00000207`까지 사용.
- 회원상세구분·당일 배송(2026-12-25, D-34): `USER_BIZ_TYPE`·`BIZ_VERIFY_STS`·`DLV_REQ_SIDE` 3그룹·10건(`CD00000208`~`217`), 상세 코드는 `CD00000217`까지 사용. 프로그램 `MBR_PRF` 6행·화면 권한 7행.
- 매입·판매점 확인(2026-12-27, D-45): `DLV_TYPE.PURCHASE`(`CD00000218`)·`DLV_STS.WAIT_SELLER`(`CD00000219`) 2건, 상세 코드는 `CD00000219`까지 사용. 시스템 기본 키워드 매입·사입·조회 3건(`W000000035`~`037`).
- 프로젝트 관리(2027-01-01, D-50): 13그룹·43건(`CG000063`~`075`, `CD00000220`~`262`), 상세 코드는 `CD00000262`까지 사용. 메시지 28건(`COM_E_0001`~`0006`, `PRJ_E_0001`~`0014`, `PRJ_I_0001`~`0008`). 프로그램 `PRJ` 8행·화면 권한 4행(`STAFF`).
- 공통 기준 관리(2027-01-01, D-60): 메시지 14건 추가(`COM_E_0007`, `SYS_E_0001`~`0008`, `SYS_I_0001`~`0003`, `MBR_E_0001`, `MBR_I_0001`) → 42건. 프로그램 10행·화면 권한 9행. 공통 코드 이름과 항목은 `W_Dawon_SYS_COD_MNG_540000`, 문구는 `W_Dawon_SYS_MSG_MNG_550000`에서 고치므로 이 문서의 이름은 초기값입니다.
- 약관(2027-01-01, D-61): 2그룹·6건(`CG000076`~`077`, `CD00000263`~`268`), 상세 코드는 `CD00000268`까지 사용. 메시지 22건(`AUT_E_0001`~`0020`, `HOM_E_0001`, `COM_E_0008`) → 64건. 약관 초안 4행(`TR00000001`~`004`), 프로그램 6행·화면 권한 7행.
- 로그인·비밀번호·기기 관리(2027-01-01, D-62): 메시지 20건(`AUT_E_0021`~`0034`, `AUT_I_0001`~`0006`) → 84건. 테이블·공통 코드 변경 없음.
- 일정등록(2027-01-01, D-63): 1그룹·2건(`CG000078`, `CD00000269`~`270`), 상세 코드는 `CD00000270`까지 사용. 메시지 35건(`COM_E_0009`~`0014`, `TSK_E_0001`~`0018`, `TSK_I_0001`~`0011`) → 119건.
- 친구·그룹(2027-01-01, D-64): `FRIEND_SRC.GROUP` 1건(`CD00000271`), 상세 코드는 `CD00000271`까지 사용. 메시지 32건(`MBR_E_0002`~`0023`, `MBR_I_0002`~`0011`) → 151건.
- 홈페이지(2027-01-01, D-65): 메시지 17건(`HOM_E_0002`~`0015`, `HOM_I_0001`~`0003`) → 168건. 테이블·공통 코드 변경 없음.
- 관리자 운영 7-1(2027-01-01, D-66): 메시지 33건(`COM_E_0015`~`0016`, `AUT_E_0035`, `AUT_I_0007`~`0012`, `HOM_E_0016`~`0023`, `HOM_I_0004`~`0007`, `SYS_E_0009`~`0014`(0012 제외), `SYS_I_0004`~`0010`) → 201건. 테이블·공통 코드 변경 없음.
- 관리자 운영 7-2(2027-01-01, D-67): 메시지 29건(`CHT_E_0001`~`0005`, `CHT_I_0001`~`0010`, `TSK_E_0019`~`0022`, `TSK_I_0012`~`0021`) → 230건. 테이블·공통 코드 변경 없음.
- 관리자 운영 7-3(2027-01-01, D-68): 메시지 25건(`MBR_E_0024`~`0030`, `MBR_I_0012`~`0029`) → 255건. 공통 코드 변경 없음.
- 회원 탈퇴(2027-01-01, D-70): 1그룹·5건(`CG000079`, `CD00000272`~`276`), 상세 코드는 `CD00000276`까지 사용. 메시지 8건(`MBR_E_0031`~`0033`, `MBR_I_0030`~`0034`) → 263건. 프로그램 6행·화면 권한 7행.
- 운영 도구(2027-01-01, D-71): 메시지 2건(`SYS_I_0011`~`0012`) → 265건. 테이블·공통 코드 변경 없음.
- 앱 분리(2027-01-01, D-72): `CHANNEL`에 `ANDROID`·`IOS` 2건(`CD00000277`~`278`), `APP` 사용 중지. 상세 코드는 `CD00000278`까지 사용. iOS 프로그램 52행·화면 권한 76행. 테이블 변경 없음.
- 앱 회원 정보(2027-01-02, D-72): 메시지 4건(`MBR_E_0034`~`0035`, `MBR_I_0035`~`0036`) → 269건. 테이블·공통 코드 변경 없음.
- 약속어 시스템 기본 키워드 34건을 `TB_DLV_KEYWORD`(`W000000001`~`W000000034`)에 초기 등록 (`W000000027`~`034`: 여성·남성·아동 종류, `배송` 동작 — 약속어 v1.1).

## 5. 설계 메모

| 항목 | 내용 |
|---|---|
| `TB_CHAT_MSG` 추가 | 요청 11종에는 메시지 저장 테이블이 없어 실시간 대화 이력 보관용으로 추가 (2026-12-20 승인) |
| `TB_MEMBER_GROUP` | 그룹 마스터 + 회원 매핑 겸용. `GRP_NM`·`GRP_TYPE_CD`가 행마다 반복되므로 그룹명 변경 시 같은 `GRP_ID` 전체 행을 수정 |
| `TB_CHAT_ROOM.DIRECT_KEY` | 1:1 방 중복 개설 방지 (`작은 USER_ID` + `_` + `큰 USER_ID`), N:N 방은 NULL |
| `TB_CHAT_ROOM.LAST_MSG_ID` | `TB_CHAT_MSG`와 순환 참조를 피하려고 FK를 두지 않음 |
| `TB_TASK_ITEM` 담당자 | 현재 1명(`ASSIGNEE_USER_ID`). 복수 담당자가 필요하면 매핑 테이블 신규 채번 필요. 관리자 일괄 배정은 담당자마다 업무 1건 생성 |
| `TB_USER.USER_ROLE_CD` | WEB 관리자 화면 접근 기준 (`USER` / `ADMIN`). 최초 관리자는 DDL 하단 주석의 UPDATE로 직접 지정 |
| `TB_PGM_MGMT.PGM_AREA_CD` | 영역 구분 (`USER` / `ADMIN` / `STAFF` 직원 전용, D-29). APP 프로그램은 `USER`(직원 전용 홈은 `STAFF`). 관리자·직원 전용 목록 `PROGRAM_LIST.md` §4.14 |
| `TB_PGM_MGMT.SVC_CD` | 제품 구분. D-29로 `DAWON` 하나(프로그램ID 두 번째 마디 `Dawon`). 제품이 다시 늘면 코드·CHECK를 함께 추가 |
| 관리자 작업 이력 | 전용 감사 테이블이 없어 `MOD_USER_ID` + `TB_NOTICE_MSG`(사유)로 기록. 전용 테이블(예: 관리자 작업 로그)이 필요하면 신규 채번 |
| 관리자 개인정보 보호 | 관리자 Query는 `TB_CHAT_MSG.MSG_CN`을 조회하지 않음 |
| 배송 업체 단위 분리 | 배송 테이블은 모두 `COMPANY_ID`를 가지며, 배송 Query는 권한 미들웨어가 확인한 업체ID로 반드시 조건을 겁니다 |
| 거래처 레코드 | 업체별 레코드. 같은 매장이 여러 업체와 거래하면 행이 여러 개이고 `BIZ_REG_NO`로 식별 |
| 동시 편집 | `TB_DLV_REQ.VERSION_NO`, `TB_DLV_GROUP.VERSION_NO`로 낙관적 잠금 |
| `TB_DLV_REQ.TOTAL_BAG_QTY` | 품목 수량 합계 비정규화 (묶음 합계·현황 집계 성능용). 품목 변경 시 같은 트랜잭션에서 갱신 |
| 파일 보관 | `TB_COMM_FILE` 15일, `TB_DLV_FILE` 업체 설정(기본 15일). `EXPIRE_DT`는 서버 계산, 배송 사진은 로컬 저장소(`shipping\{COMPANY_ID}\{배송일자}`, D-47), 대화·업무 파일은 PC 저장소(`Task\Evidence`, 나중에 R2, D-63). 만료 배치가 처리 |
| 공통 파일 전환 | `TB_TASK_FILE` → `TB_COMM_FILE` 전환 완료(F-05). 개발 DB 생성 전이라 이관 없이 삭제 (2026-12-20). 업무 증빙 `REF_TYPE_CD='TASK'`(+`STS_LOG_ID`), 대화 첨부 `CHAT` |
| 분석 이력 | `TB_DLV_PARSE_LOG` 원문 1년 보관 후 마스킹 배치. AI에는 전화번호·상세 주소를 보내지 않음 |
| 회원번호 | `TB_USER.USER_ID`만 접두사 없는 숫자 15자리(`000000000000001`~). 다른 PK는 접두사 + 제로패딩 유지. 감사 컬럼은 `VARCHAR(20)`(`SYSTEM`) 유지 |
| 개인정보 암호화 | 이메일·휴대전화·IP는 `common/crypto.js`로 AES-256-GCM(`*_ENC`) + HMAC-SHA256 검색 해시(`*_HASH`). 비밀번호 Argon2id. 키는 `.env`(`USER_DATA_ENC_KEY`·`USER_DATA_HASH_KEY`·`PWD_PEPPER`). 전화·이메일 검색은 전체 값 일치만 가능 |
| 친구 관계 | `TB_USER_FRIEND` 한 관계 = 두 행. 두 행 모두 `ACCEPTED`일 때만 친구. 개인 대화방(1:1·회원이 만드는 그룹방) 개설·초대·1:1 발신의 조건 |
| 번호 재사용 | 다른 회원이 같은 번호로 인증하면 기존 계정 `MOBILE_ENC`·`MOBILE_HASH` NULL + `TB_USER.MOBILE_RELEASE_DT` 기록(관리자 현황·재인증 근거) |
| 친구 요청 제한·신고 | 관리자 제한은 `TB_USER.FRIEND_REQ_LIMIT_DT`(최대 90일), 신고는 `TB_USER_REPORT`. 관리자는 친구 목록을 조회하지 않음 |
| 소속 본인 수락 | 그룹·업체 구성원·거래처 직원은 추가하는 사람이 `REQUESTED`로 등록하고, 대상 회원이 `*_MBR_INV_LST_020100`(받은 초대·소속 수락)에서 수락해야 소속이 됩니다. 업무 권한 판정 = `JOIN_STS_CD='ACCEPTED'` AND `ACTIVE_YN='Y'`(그룹은 `DEL_YN='N'`) |
| 전표번호·요청 종류 | 요청 단위 종류는 `TB_DLV_REQ_PRODUCT`, 봉투별 `TB_DLV_REQ_ITEM.PRODUCT_TYPE_CD`는 선택값. 전표번호는 요청 등록 BE가 같은 트랜잭션에서 채번 |
| 로그인 실패 기록 | 별도 테이블 없음 — `LOGIN_FAIL_CNT`·`LOCK_UNTIL_DT`만 유지(필요 시 신규 채번) |
| 전표번호 | `TB_DLV_REQ.SLIP_NO` 업체·배송일자별 `MAX + 1`(FOR UPDATE). 표시 `MMDD-0000`, 약속어 취소 `2.0015` |
| 운영 DB 전환 | 회원번호·개인정보 컬럼 변경은 이관 스크립트로 진행 (`CREATE_TABLES.sql` 하단 주석, 별도 승인) |
| 회원 구분·화면 권한 | `TB_USER.USER_TYPE_CD`로 회원을 나누고, 화면 권한은 `TB_PGM_AUTH`(구분별) + `TB_USER_PGM_AUTH`(회원별 예외, 기간). 판정: DENY가 하나라도 있으면 차단 → ALLOW가 있으면 허용 → 행이 없으면 차단. 판정은 공통 인프라 `requirePgmAuth`(캐시 + 버전) |
| 사이트·키 보호 | `TB_SITE_KEY`는 `LOGIN_ID_ENC`·`SECRET_ENC` 암호문만 저장(AES-256-GCM, 사이트 전용 키 `SITE_SECRET_ENC_KEY`). 목록은 `SECRET_TAIL` 마스킹, 원문 보기는 사유 + 비밀번호 재확인 + `TB_SITE_KEY_LOG`. 서버 실행용 비밀값은 저장하지 않고 `ENV_VAR_NM`(변수 이름)만 기록 |
| 홈페이지 데이터 | 플랫폼·영상·공지는 행만 추가하면 화면이 늘어나는 구조. 로고는 플랫폼별 폴더의 저장 파일을 우선 쓰고 없으면 Tabler 아이콘(`ICON_NM`, D-28), QR은 저장 파일(`QR_SAVE_PATH` + `QR_SAVE_FILE_NM`, 서버가 읽어 전달)을 우선 쓰고 없으면 `PLAY_STORE_URL`로 화면에서 생성(D-27), 영상은 유튜브 영상 ID(11자, CHECK). 앱 링크 문자 이력은 번호 원문·암호문 없이 `MOBILE_HASH`·`REQ_IP_HASH`만(요청 한도 확인용) |
| 회원 사업자 정보 (D-34) | 회원상세구분이 `NONE`이 아니면 사업자등록번호·대표자·업장 주소·업태·업종 필수(번호는 체크 숫자 검증, 하이픈 없이 저장). 공간다원 직원이 확인(`VERIFIED`)해야 대화방 배송 권한(판매점=같은 번호 도매점 거래처, 구매점=소매점 거래처, 배송사=같은 번호 배송업체의 사장·관리자 권한). 확인 항목이 바뀌면 다시 `WAIT` |
| 대화방 배송 참여자 (D-34 보완) | 대화방 배송 등록은 방장·구성원 모두 사업자등록증·사업자 정보·직원 확인(`VERIFIED`)이어야 하고, 출발·도착은 참여자 대화방 별명으로 찾아 `FROM_USER_ID`·`TO_USER_ID`에 회원ID로 남깁니다 |
| 당일 배송 (D-34) | 대화방 배송은 배송일자 = 오늘만, 시간 미입력(`HOPE_DT` NULL, `IMMEDIATE`). 같은 날·같은 구간 요청은 경고 후 같은 건 확인(`CONFIRM_SIDE_DT`) 또는 추가 요청 |
| 공간톡 심볼 | `TB_SYMBOL`의 이미지는 저장소 밖 `Article\Symbol\{SYMBOL_ID}\`(원본 `{ID}_ORG.{확장자}`, 웹용 `{ID}_WEB.png`)에 두고 서버가 읽어 전달. 화면은 `SYMBOL_CD`로 공개 경로를 부르고 중지·삭제·없는 코드는 `DEFAULT`. 코드는 다시 쓰지 않음, `DEFAULT`는 삭제·중지 불가 |
| 약관 | `TB_TERMS`에서 게시(`PUBLISHED`)한 행은 시행일과 파일 해시가 필수이고 바꾸지 않습니다. 시행 중·예정·지난 버전은 시행일로 계산하며(`common/terms.js`), 회원이 동의한 버전은 `TB_USER_AGREE.AGREE_VER`에 같은 값으로 남습니다 |
| 기록 보관 기간 (D-62) | 매일 새벽 배치가 영구 삭제: 로그인 기록 `TB_USER_SESSION` 끝난 뒤 1년, 비밀번호 이력 `TB_USER_PWD_HIST` 3년(암호값은 1년 뒤 NULL), 인증번호 `TB_AUTH_SMS` 90일, 앱 링크 문자 `TB_HOM_SMS_LOG` 1년, 알림 `TB_NOTICE_MSG` 1년(관리자 변경 사유가 알림에 남으므로). 기한이 지난 로그인은 `EXPIRED`로 바꿈. 기준 `docs/Design/10_AUTH_MEMBER.md` §7.3 |
| 회원 탈퇴 (D-70) | 회원 행은 대화·일정이 가리키므로 남기고(`DEL_YN='Y'`) 개인정보를 바로 지움: `EMAIL_ENC`·`PWD_HASH`는 빈 값, `EMAIL_HASH`는 임의 값, 이름은 "탈퇴한 회원". 지우는 SQL은 `common/mbr/withdraw.js`에만. **회원 개인정보를 담는 칸이나 표를 새로 만들면 여기에도 추가** |

## 6. 변경 이력

| 일자 | 변경 | 작성 |
|---|---|---|
| 2026-12-20 | 최초 작성 (12종) | Claude Code |
| 2026-12-20 | `TB_USER.USER_ROLE_CD`, `TB_PGM_MGMT.PGM_AREA_CD` 추가, 공통 코드 `USER_ROLE`·`PGM_AREA` 추가, WEB 프로그램 32행 등록 | Claude Code |
| 2026-12-20 | 회원·인증·친구 확장 7종 추가(36종), `TB_USER` 회원번호 15자리·암호화 컬럼, 회원 참조 컬럼 13개 `CHAR(15)`, `TB_DLV_REQ.SLIP_NO`, 공통 코드 9그룹·44건, 키워드 8건, 신규 프로그램 42행(PLANNED) | Claude Code |
| 2026-12-20 | 회원·인증·친구 거래별 MD 21개 작성: `TB_USER.MOBILE_RELEASE_DT`·`FRIEND_REQ_LIMIT_DT`, `TB_USER_REPORT` 추가(37종), 공통 코드 2그룹·7건, 프로그램 42행 ACTIVE | Claude Code |
| 2026-12-20 | 후속 수정 F-07~F-13: 소속 수락 컬럼(`TB_MEMBER_GROUP`·`TB_DLV_COMPANY_MBR`·`TB_DLV_PARTNER_MBR`), `TB_CHAT_ROOM_MBR.NOTI_LEVEL_CD`, 공통 코드 2그룹·7건, 프로그램 6행 | Claude Code |
| 2026-12-20 | 후속 수정 F-01~F-06: `TB_TASK_FILE` 삭제(36종), `TB_CHAT_MSG.FILE_ID` FK → `TB_COMM_FILE` | Claude Code |
| 2026-12-21 | 회원 구분·화면 권한·사이트 관리(D-24): `TB_USER.USER_TYPE_CD`, 신규 5종(38~42) → 41종, 공통 코드 7그룹·32건, 프로그램 SYS 6행(ACTIVE)·HOM 24행(PLANNED), 초기 화면 권한 | Claude Code |
| 2026-12-21 | 공간다원 홈페이지(D-25): 신규 4종(43~46) → 45종, 공통 코드 2그룹·6건, 플랫폼 5종 초기 데이터, `HOM` 프로그램 24행 PLANNED → ACTIVE | Claude Code |
| 2026-12-21 | 플랫폼 로고 저장 파일(D-28): `TB_HOM_PLATFORM` 로고 컬럼 4개·`CK_HOM_PLATFORM_02` 추가, 플랫폼별 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}` (45종 유지) | Claude Code |
| 2026-12-21 | 플랫폼 QR 저장 파일(D-27): `TB_HOM_PLATFORM` QR 컬럼 4개·`CK_HOM_PLATFORM_01` 추가, 저장 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code` (45종 유지) | Claude Code |
| 2026-12-21 | ID 채번 체계 변경(D-26): `TB_PGM_MGMT.SVC_CD`·`IX_PGM_MGMT_03`·`CK_PGM_MGMT_01` 추가, 공통 코드 `SVC` 1그룹·2건, 프로그램 210행 새 ID·URL·문서 경로로 변경 (45종 유지) | Claude Code |
| 2026-12-21 | 공간다원 단일 제품·공간톡 통합(D-29): `SVC_CD` 기본값·CHECK `DAWON`, `PGM_AREA` `STAFF`(CD00000204), `SVC.MEERKAT` 사용 중지, 프로그램ID `_MeerKat_` → `_Dawon_`, 플랫폼 `HP00000005` 공간톡 (45종 유지) | Claude Code |
| 2026-12-25 | 공간톡 심볼(D-31): `TB_SYMBOL` 신규(47번) → 46종, 공통 코드 `SYMBOL_TONE`(CG000059·CD00000205~206), 초기 심볼 4행(`SY00000001`~`004`), 프로그램 `W_Dawon_SYS_SYM_MNG_530000` 2행 + 화면 권한 STAFF | Claude Code |
| 2026-12-25 | 공간톡 심볼 데이터: 감정·행동 심볼 4행 추가(`SY00000005` 이봐요들 `HEY_ALL` · `SY00000006` 모여봐 `GATHER` · `SY00000007` 출발 `DEPART` · `SY00000008` 싫어싫어 `HATE_IT`, 46종 유지) | Claude Code |
| 2026-12-20 | 배송·팀 일정·공통 파일 확장 17종 추가(29종), `TB_TASK_ITEM` 컬럼 2개 추가, `TB_TASK_FILE` DEPRECATED, 공통 코드 19그룹·61건 추가, 키워드 26건, 신규 프로그램 84행(PLANNED) 등록 | Claude Code |
| 2026-12-25 | 직원 상담방·대화명(D-32): `TB_CHAT_ROOM_MBR.ROOM_NICK_NM` 추가, 공통 코드 `ROOM_TYPE.STAFF`(CD00000207) (46종 유지) | Claude Code |
| 2026-12-25 | 대화방 배송 처리(D-33): `TB_CHAT_ROOM.DLV_COMPANY_ID`, `TB_DLV_REQ.ORG_DLV_REQ_ID` 추가 (46종 유지) | Claude Code |
| 2026-12-25 | 회원상세구분·당일 배송(D-34): `TB_USER` 사업자 컬럼 12개·인덱스 2·CHECK 3, `TB_DLV_REQ.REQ_SIDE_CD`·`CONFIRM_SIDE_DT`·`IX_DLV_REQ_09`, 공통 코드 3그룹·10건(`CG000060`~`062`, `CD00000208`~`217`), 프로그램 `MBR_PRF` 6행 (46종 유지) | Claude Code |
| 2026-12-25 | 대화방 배송 회원 기준(D-34 보완): `TB_DLV_REQ.FROM_USER_ID`·`TO_USER_ID`·FK 2·인덱스 2 (46종 유지) | Claude Code |
| 2026-12-26 | 배송업체 개설·설정(D-35): `TB_DLV_ZONE.CENTER_ADDR` 추가 (46종 유지) | Claude Code |
| 2026-12-26 | 배송업체 승인·정지(D-36): `TB_DLV_COMPANY` 상태 사유 컬럼 3개 추가 (46종 유지) | Claude Code |
| 2026-12-27 | 매입·담당 권역·증빙 사진·좌표·알림 전달(D-45~D-49): `TB_DLV_ZONE_MBR`(48)·`TB_DLV_NOTI_LOG`(49) 신규 → 48종, `TB_DLV_FILE` 저장 방식 변경, 컬럼 6개 추가, 공통 코드 2건·키워드 3건 | Claude Code |
| 2027-01-01 | 공통 메시지·프로젝트 관리(D-50~D-52): `TB_MESSAGE_MASTER`·`TB_PRJ`·`TB_PRJ_DOMAIN`·`TB_PRJ_GATE`·`TB_PRJ_PROMPT`·`TB_PRJ_APPR` 신규(50~55) → 54종, 공통 코드 13그룹·43건, 메시지 28건 | Claude Code |
| 2027-01-01 | 배송 분리(D-53): 테이블·데이터 변경 없음(54종 유지). `TB_PGM_MGMT`의 `DLV` 프로그램 72행 `PGM_STS_CD` = `DELETED` | Claude Code |
| 2027-01-01 | 공통 코드·메시지 관리, 알림함(D-60): `TB_COMM_CODE_GRP.EXT_YN` 추가, 메시지 14건 (54종 유지) | Claude Code |
| 2027-01-01 | 약관(D-61): `TB_TERMS` 신규(56) → 55종, 공통 코드 2그룹·6건, 메시지 22건 | Claude Code |
| 2027-01-01 | 로그인 단계(D-62): 메시지 20건 추가, 기록 보관 기간 확정 (55종 유지) | Claude Code |
| 2027-01-01 | 일정등록 단계(D-63): `TB_COMM_FILE` 저장 키·저장 위치 컬럼 변경, 공통 코드 1그룹·2건, 메시지 35건 (55종 유지) | Claude Code |
| 2027-01-01 | 친구·그룹 단계(D-64): 공통 코드 1건, 메시지 32건 (테이블 변경 없음, 55종 유지) | Claude Code |
| 2027-01-01 | 홈페이지 단계(D-65): 메시지 17건 (55종 유지). `TB_HOM_PLATFORM` 로고·QR 저장 파일은 관리 화면에서 등록 | Claude Code |
| 2027-01-01 | 관리자 운영 7-1(D-66): 메시지 33건 (55종 유지) | Claude Code |
| 2027-01-01 | 관리자 운영 7-2(D-67): 메시지 29건 (55종 유지) | Claude Code |
| 2027-01-01 | 관리자 운영 7-3(D-68): `TB_USER_REPORT.PROC_CN` 추가, 메시지 25건 (55종 유지) | Claude Code |
| 2027-01-01 | 회원 탈퇴(D-70): `TB_USER` 칸 3개·인덱스 1개, 공통 코드 1그룹·5건, 메시지 8건 (55종 유지) | Claude Code |
| 2027-01-01 | 운영 준비(D-71): 메시지 2건 (55종 유지). `*_SAVE_PATH`에 전체 경로가 적혀 있어도 서버는 `gonggandawon` 아래 부분만 떼어 `STORAGE_ROOT`에 붙여 읽음 | Claude Code |
| 2027-01-01 | 앱 분리(D-72): 공통 코드 2건, iOS 프로그램 52행, 기존 앱 프로그램 76행의 채널·주소·문서 경로 변경 (55종 유지) | Claude Code |
| 2027-01-02 | 앱 회원 정보(D-72): 메시지 4건 (55종 유지) | Claude Code |
