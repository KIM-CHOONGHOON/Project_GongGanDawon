# docs/Design — 공간다원(공간톡) 확장 설계서 (배송 · 팀 일정 · 파일 보관)

> 설계 버전 v1.0 · 작성 2026-12-20 · 상태: **설계 확정(거래별 MD 작성 전)**
> 이 폴더는 2026-12-20에 요청된 기능 확장(배송 요청·배차, 문구 분석, 실시간 배송 현황, 팀 일정, 파일 15일 보관)의 **원본 설계서**입니다.
> 화면 단위 명세(거래별 MD)는 다음 단계에서 `docs/App`, `docs/Web`에 작성합니다.

## 1. 문서 목록과 읽는 순서

| 순서 | 문서 | 내용 | 대상 요구사항 |
|---|---|---|---|
| 1 | [01_OVERVIEW.md](01_OVERVIEW.md) | 개발 개요: 배경, 요구사항 정리, 사용자 유형, 업무 흐름, 범위, 용어 | 전체 |
| 2 | [02_DOMAIN_ROLE.md](02_DOMAIN_ROLE.md) | 도메인 모델, 데이터 관계도, 역할·권한, 업체 단위 분리 | 1, 3 |
| 3 | [03_DLV_FLOW.md](03_DLV_FLOW.md) | 배송·반품 요청 상태 흐름, 예약·실시간, 취소, 자동 분기 | 1.3, 1.4, 2 |
| 4 | [04_DLV_GROUP_DISPATCH.md](04_DLV_GROUP_DISPATCH.md) | 권역, 자동 묶음, 묶음 조정, 기사 배정 | 1.1, 1.2 |
| 5 | [05_DLV_PARSER.md](05_DLV_PARSER.md) | 약속어 문법, 키워드 사전, AI 문구 분석, 확인 카드 | 2 |
| 6 | [06_REALTIME_DASHBOARD.md](06_REALTIME_DASHBOARD.md) | 실시간 채널·이벤트, 당일 배송 현황 집계, 기사 확인 | 2.1, 3, 3.1 |
| 7 | [07_FILE_RETENTION.md](07_FILE_RETENTION.md) | 공통 파일(`TB_COMM_FILE`)·배송 파일(`TB_DLV_FILE`), 15일 보관 | 4.2 |
| 8 | [08_TEAM_SCHEDULE.md](08_TEAM_SCHEDULE.md) | 대화방 팀, 팀별·일자별·시간대별 일정, 참석자 확인 | 4.1 |
| 9 | [09_EXTENSION_ROADMAP.md](09_EXTENSION_ROADMAP.md) | 확장성 원칙, 단계별 개발 계획, 기존 ID 후속 수정 목록, 미결 사항 | 전체 |
| 10 | [10_AUTH_MEMBER.md](10_AUTH_MEMBER.md) | 회원 가입·SMS 인증, 회원번호 15자리, 개인정보 암호화, 비밀번호 이력, 로그인 기기 한도, 초대 | A-1~A-9 |
| 11 | [11_FRIEND_CHAT.md](11_FRIEND_CHAT.md) | 친구 관계·허락 규칙, 대화방 종류별 개설 조건, 대화방 단순화 | C-1~C-3 |
| 12 | [12_GONGGAN_HOMEPAGE.md](12_GONGGAN_HOMEPAGE.md) | 공간다원 회사·플랫폼 5종 개요, 홈페이지(홍보·유튜브 영상·앱 링크 문자), `HOM` 12개 채번, 도메인 연결 | 홈페이지 (2026-12-21) |
| 13 | [13_SYS_AUTH_SITE.md](13_SYS_AUTH_SITE.md) | 회원 구분(`USER_TYPE_CD`), 회원별 화면 권한, 사이트·계정·API Key 암호화 관리·만료 알림 | 권한·사이트 (2026-12-21) |

연관 관리 문서: `PROJECT_GUIDE.md` §1.2, `docs/Table/TABLE_LIST.md`, `docs/Table/CREATE_TABLES.sql`, `docs/Program/PROGRAM_LIST.md` §3·§4.4~4.6

## 2. 결정 사항 (2026-12-20 확정)

| ID | 결정 | 근거·영향 |
|---|---|---|
| D-01 | 배송 대분류 **`DLV`** 신설. 모든 배송 데이터는 배송업체 단위(`COMPANY_ID`)로 분리 | 여러 배송업체가 같은 서비스를 쓰는 구조. 모든 배송 Query에 `COMPANY_ID` 조건 필수 |
| D-02 | **배송업체 관리자(사장·관리자) 화면은 APP + WEB 일반 사용자 영역**에 두고, 업체 역할(`TB_DLV_COMPANY_MBR.COMPANY_ROLE_CD`)로 권한을 확인 | WEB 관리자 영역(Root 51~99)은 **서비스 운영자 전용**으로 유지. 신규 미들웨어 `requireCompanyRole` |
| D-03 | 공통 파일 테이블 **`TB_COMM_FILE`로 전환**(대화·업무 파일), **배송 파일은 `TB_DLV_FILE`로 따로 관리** | `TB_TASK_FILE`은 F-05 반영과 함께 2026-12-20 삭제(개발 DB 생성 전이라 이관 없음) → `07_FILE_RETENTION.md` §6 |
| D-04 | 이번 단계 범위: 개발 개요 + 설계서 + DDL + ID 채번. **거래별 MD는 다음 단계** | `PROGRAM_LIST.md` 신규 ID 상태 = `채번(MD 대기)` |
| D-05 | **화면 3벌 규칙 유지**: APP 14개 × (APP / WEB 일반 사용자 / WEB 관리자) = **42개** | 1단계 보고의 "39개"는 APP 화면 수를 13개로 잘못 센 값이며, 정확한 값은 14개(배송 12 + 일정 2)입니다 |
| D-06 | 문구 분석은 **약속어 규칙 우선 → Claude API 보조**, 사용자가 확인 카드에서 확정해야 등록 | 자동 등록 없음. 분석 이력은 `TB_DLV_PARSE_LOG`에 보관 |
| D-07 | 대화방 파일·사진은 **15일 보관** 후 다운로드 불가. 배송 증빙 파일은 업체 설정(기본 15일, 1~90일) | 메시지 본문은 삭제하지 않음 |
| D-08 | **회원번호 `USER_ID` = 숫자 15자리, 왼쪽 0 패딩, `000000000000001`부터** (접두사 없음). 회원 참조 컬럼 전체 `CHAR(15)` | 다른 PK 규칙은 유지. 운영 DB는 이관 스크립트로 전환 |
| D-09 | 로그인 기기 한도 **휴대전화 2 + 태블릿 1 + PC 1**, 초과 시 사용자가 로그아웃할 기기를 고름(자동 강제 종료 없음). Refresh 90일 교체·연장으로 항상 로그인 | `TB_USER_SESSION` |
| D-10 | 이메일 = 로그인 ID, **휴대전화 SMS 인증 필수**, 이메일 인증 메일 없음, 소셜 로그인 없음. 미가입자 사전 등록(`INVITED`) 폐지 | 이메일 찾기·비밀번호 재설정은 휴대전화 인증 |
| D-11 | **이메일·휴대전화 AES-256-GCM + HMAC 검색 해시, 비밀번호 Argon2id**, 비밀번호 변경 이력(일시·유형·기기·IP), 최근 3개 재사용 금지 | `common/crypto.js`, 키는 `.env`(운영 KMS) |
| D-12 | 매장 대표번호(`TB_DLV_PARTNER.TEL_NO`, `TB_DLV_COMPANY.TEL_NO`)는 암호화 제외 | 사업장 정보, 기사 화면 표시 필요 |
| D-13 | 초대 = **초대한 회원 휴대폰 문자앱으로 코드 공유**, 서버 발송·받는 사람 번호 저장 없음. 친구 초대 가입 시 친구 자동 성립 | 정보통신망법 제50조·앱 마켓 정책 대응 |
| D-14 | **개인 대화방(1:1·회원이 만드는 그룹방)은 서로 친구(`ACCEPTED`)일 때만** 개설·초대·1:1 발신. 그룹방 참여자끼리는 친구가 아니어도 됨 | `TB_USER_FRIEND` 두 행 모델 |
| D-15 | **업무 방(거래처 방·업체 공지방·회원 그룹 방)은 친구 조건 없이 본인이 수락한 소속**이 근거 | 소속 본인 수락 전환(F-07, F-10) |
| D-16 | 대화방 단순화 12개 규칙(방 종류 자동 결정, 업무 방 자동 개설, 탭 4개·`+` 메뉴 3개, 지난 요청 다시 보내기 등) | `11_FRIEND_CHAT.md` §7 |
| D-17 | 약속어 v1.1: `[번호.] 출발>도착>수량>종류 [@일시] [#메모]`, 1 배송·2 취소·3 반품, 구분 기호 `>` `/` `-`, **전표번호(`SLIP_NO`)로 취소**, 종류는 요청 단위 여러 개(`TB_DLV_REQ_PRODUCT`) | v1.0 공백 형식도 계속 인정 |
| D-18 | 회원·인증·친구 화면 7개 × 3벌 = **21개** — 거래별 MD 작성 완료(Query 214개). 기존 ID 수정(F-07~F-13)은 다음 요청 | `PROGRAM_LIST.md` §4.7~4.9·§5.8~5.10·§6.8~6.10 |
| D-19 | 인증 문자 발송 업체 = **알리고**. 공통 어댑터 `common/sms/smsSender.js`로만 호출, 발신번호 사전 등록·발송 서버 IP 등록, 개인정보 처리 위탁 고지 | `10_AUTH_MEMBER.md` §3.1 |
| D-20 | 연락처 친구 찾기는 기기 해시 대신 **정규화 번호를 TLS로 보내 서버 메모리에서 해시 비교**(저장·로그 금지). 신고 `TB_USER_REPORT`, 요청 제한 `TB_USER.FRIEND_REQ_LIMIT_DT`, 번호 해제 `TB_USER.MOBILE_RELEASE_DT` 추가. 로그인 실패 기록 테이블은 두지 않음 | `11_FRIEND_CHAT.md` §3·§5 |
| D-21 | **소속 본인 수락**: 그룹 가입·업체 구성원(관리자·기사)·거래처 직원은 추가하는 사람이 `REQUESTED`로 등록하고 대상 회원이 받은 초대·소속 수락 화면(`*_MBR_INV_LST_020100`, 신규 3개)에서 수락해야 확정. 업체·거래처는 수락 전 `ACTIVE_YN='N'`. 관리자는 대신 수락·회원 생성 불가(일괄 가입 요청만, 미가입은 표시만). 방별 알림은 `NOTI_LEVEL_CD` | F-07~F-13·F-14 거래별 MD 반영 |
| D-22 | 후속 수정 F-01~F-06: 대화방 메인 탭 4개(거래처 방은 배송 탭), 대화 자동 감지 확인 카드는 **대화방 메인 BE가 직접 등록**(격리 원칙상 등록 Query 별도 보유), 할 일·배송·파일 탭은 대화방 BE 조회·일정 탭은 `*_TSK_CAL_LST_040000`으로 이동, 참석자 개인 상태(`TB_TASK_MBR`)로 업무 상태 재계산, 관리자 배정은 담당자마다 1건, `TB_TASK_FILE` 삭제·관리자 삭제 30일 보관 폐지, `room:closed`·`room:member-left`·`task:file-deleted` 수신 | 거래별 MD 13개 |
| D-23 | **공간다원 홈페이지**를 이 프로젝트의 대분류 `HOM`으로 개발(APP 4 × 3벌 = 12개 채번, 거래별 MD는 D-25에서 작성). 도메인 `gonggandawon.kr` 본 주소, `meerkat.kr`·`www.*`는 301로 `gonggandawon.kr` 연결, 미어캣 서비스는 `app.meerkat.kr`·`api.meerkat.kr`. 앱 링크 문자는 본인 번호 1건·번호 미저장, 문구는 법무 확인 후 확정 | `12_GONGGAN_HOMEPAGE.md` |
| D-24 | **회원 구분·화면 권한·사이트 관리**: `TB_USER.USER_TYPE_CD`(GENERAL/STAFF/PLATFORM_PARTNER), 화면 권한 = 구분별(`TB_PGM_AUTH`) + 회원별 예외(`TB_USER_PGM_AUTH`), DENY 우선·행 없으면 차단, 공통 `requirePgmAuth`. 관리자 화면·사이트 관리는 `ADMIN` + `STAFF`. 사이트·키는 사이트 전용 키로 암호문만 저장, 원문 보기는 사유 + 비밀번호 재확인 + 이력, 서버 실행용 비밀값은 저장 금지(`.env` 유지), 만료 알림 배치. `SYS` 관리자 전용 3개 화면, 후속 수정 F-15 | `13_SYS_AUTH_SITE.md` |
| D-25 | **홈페이지 거래별 MD·데이터**: 테이블 `TB_HOM_PLATFORM`·`TB_HOM_VIDEO`·`TB_HOM_NOTICE`·`TB_HOM_SMS_LOG`(번호 미저장), 회원 홈은 미어캣 요약 + 플랫폼 바로가기 + 공지, 아이콘은 Tabler 이름·QR은 화면 생성(R2 없음), 유튜브는 관리자 등록 영상 ID + `youtube-nocookie.com`, 앱 링크 문자는 `HOM_SMS_ENABLED=false`로 시작(법무 확인 후)·`010`만·한도·Turnstile 봇 확인, 콘텐츠 편집은 사유 면제, APP 직원 홈은 지표만 | `12_GONGGAN_HOMEPAGE.md` |

| D-26 | **기술 구성·ID 채번 체계·관리 폴더 변경 (2026-12-21)**: FE는 **React Web / React App**, BE는 **Node.js 서버 1개**(Express Router → Service → Query, REST API + Socket.IO). FE ID를 `{W\|A}_{Dawon\|MeerKat}_대_중_소_일련번호`로 바꾸고 기존 105개를 다시 채번(일련번호 유지, 대응표 `PROGRAM_LIST.md` §9). 제품은 대분류로 정함: `Dawon` = `HOM`·`AUT`·`SYS`, `MeerKat` = `CHT`·`TSK`·`DLV`·`MBR`. 화면 폴더 `Web/Dawon`·`Web/MeerKat`·`App/Dawon`·`App/MeerKat`(FE만), 서버 `backend/` 하나(`{dawon\|meerkat}` 하위 폴더), URL에 제품(`/api/web/meerkat/...`), 거래별 MD `docs/{App\|Web}/{Dawon\|MeerKat}/`, `TB_PGM_MGMT.SVC_CD` 추가. 저장소 밖 자료 `C:\GongGanDaWon_Storage`(공간다원 로고 `gonggandawon\Article\Logo`, 미어캣 로고 `meerkat\Article\Logo` — 미어캣 전용 로고 미정) | `PROJECT_GUIDE.md` §2·§3·§5.1.1·§7·§8.6 |
| D-27 | **플랫폼 QR 저장 파일 (2026-12-21)**: `TB_HOM_PLATFORM`에 QR 파일 컬럼 4개(`QR_SAVE_PATH` 저장 폴더 위치 · `QR_ORG_FILE_NM` 원본 파일명 · `QR_FILE_EXT` 원본 확장자 · `QR_SAVE_FILE_NM` 저장 파일명 `{PLATFORM_ID}_QR.{확장자}`) 추가. 저장 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`(`PROJECT_GUIDE.md` §8.6). 화면은 저장 파일을 우선 쓰고(서버가 읽어 전달), 없으면 `PLAY_STORE_URL`로 생성. 관리자 QR 업로드·이미지 전달 API는 미채번(`12_GONGGAN_HOMEPAGE.md` §8) |
| D-28 | **플랫폼 로고 저장 파일 (2026-12-21)**: `TB_HOM_PLATFORM`에 로고 파일 컬럼 4개(`LOGO_SAVE_PATH`(저장 폴더 위치)·`LOGO_ORG_FILE_NM`(원본 파일명, 확장자 제외)·`LOGO_FILE_EXT`(원본 확장자)·`LOGO_SAVE_FILE_NM`(저장 파일명 `{PLATFORM_ID}_LOGO.{확장자}`)) 추가. 저장 폴더는 플랫폼별 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}`(`PROJECT_GUIDE.md` §8.6) — 플랫폼 등록 시 서버가 폴더 생성, 로고 갱신 시 같은 폴더·파일명으로 교체. 화면은 로고 파일을 우선 쓰고 없으면 `ICON_NM`(Tabler 아이콘). 플랫폼 로고 이미지 고유 색은 이미지 안에서만 허용(`DESIGN_SYSTEM.md` §1). 로고 업로드·이미지 전달 API는 미채번 |
| D-29 | **공간다원 단일 제품·공간톡 통합 (2026-12-21)**: 제품 `MeerKat`(미어캣)을 없애고 공간다원(`Dawon`) 하나로 통합. 미어캣 서비스는 **공간톡**(GongganTalk) 기능으로 이름 변경(일반 회원·직원 누구나 쓰는 대화·일정·배송·회원 기능). ID 78개 `_MeerKat_` → `_Dawon_` 재채번(대분류·일련번호 유지, 대응표 `PROGRAM_LIST.md` §10), 앱 `Web/MeerKat`·`App/MeerKat` 폐지, URL `/meerkat/` → `/dawon/`, `SVC_CD`는 `DAWON`만. 도메인은 `gonggandawon.kr`·`app.gonggandawon.kr`·`api.gonggandawon.kr`만(`meerkat.kr` 미사용). 관리자·직원 전용 화면은 공간다원 직원만 — 영역 `PGM_AREA_CD`에 `STAFF`(일반 영역의 직원 전용) 추가, 목록 `PROGRAM_LIST.md` §4.14. 마스코트·앱 아이콘은 **공간톡 심볼**(言 말풍선, 이미지 안 색상 예외, 표정 없음)로 교체. 플랫폼 `HP00000005` 이름 "공간톡" | `PROJECT_GUIDE.md` §0·§1·§5.1.1·§5.3·§8.5·§8.6, `DESIGN_SYSTEM.md` §1·§5 |
| D-30 | **공간톡 상황 심볼 3종 (2026-12-25)**: 대표 심볼(言)과 같은 그림체의 **무언**(無言, 대화가 없다 — 대화·관계 데이터 0건 빈 목록) · **무화면**(無畫面, 거래 화면이 없다 — 준비 중·404·허용 화면 없음) · **안돼**(안돼 + 번개, 경고 — 권한 없음 `4030`·차단·정지·위험 작업 확인)을 WEB·APP 공통으로 상황에 따라 사용. 원본 `C:\GongGanDaWon_Storage\gonggandawon\Article\Logo\`(`무언.png`·`무화면.png`·`않돼.png`, 2048×2048), 웹용 가공본 `gonggantalk-no-talk.png`·`gonggantalk-no-screen.png`·`gonggantalk-no-way.png`(투명 배경·256px). 이미지 고유 색은 이미지 안에서만, 업무·배송 상태는 계속 색·아이콘으로만 구분. 구현은 공통 `EmptyState`에서 심볼 선택 | `DESIGN_SYSTEM.md` §1·§5.2, `PROJECT_GUIDE.md` §1.1·§8.6 |
| D-31 | **공간톡 심볼 관리 (2026-12-25)**: 테이블 `TB_SYMBOL`(46종째, PK `SY`+8, 코드 유니크·재사용 금지, 원본·웹용 저장 파일·이미지 버전) + 관리자 전용 화면 `W_Dawon_SYS_SYM_MNG_530000`(`SYS` Root 53, 중분류 `SYM`). 이미지는 저장소 밖 `Article\Symbol\{SYMBOL_ID}\`에 두고 공통 인프라 `common/symbol.js`의 공개 경로 `/api/common/dawon/symbol/{SYMBOL_CD}`로 전달(중지·삭제·없는 코드는 `DEFAULT`), 업로드는 `multer`(10MB, 실제 내용으로 PNG·WEBP 확인), 가공은 `sharp`(바깥 흰 배경 투명·256px). `DEFAULT`는 삭제·중지 불가, 변경은 사유 + 다른 직원 관리자 알림 | `DESIGN_SYSTEM.md` §5.2, `PROJECT_GUIDE.md` §3·§5.4·§8.6 |
| D-32 | **직원 상담방·대화명·대화 1단계 (2026-12-25)**: 공간다원 직원(`USER_TYPE_CD='STAFF'`)이 회원을 검색해 1:1·1:N **직원 상담방**(`ROOM_TYPE_CD='STAFF'`, 공통 코드 `CD00000207`)을 열 수 있고 친구 조건(D-14)을 면제합니다. 1:1 상담방은 방 이름 없이 상대 표시 이름을 쓰고, 같은 두 사람의 상담방이 있으면 그 방을 다시 씁니다. 회원은 상담방·회원 그룹방에서 나갈 수 있습니다. **대화명**: 회원 기본 대화명 `TB_USER.NICK_NM` + 대화방별 대화명 `TB_CHAT_ROOM_MBR.ROOM_NICK_NM`(신규), 표시 순서 방 대화명 → 기본 대화명 → 실명, 실명은 직원에게만 보임. 화면은 새 ID 없이 일반 영역 대화 화면 3개(`W_Dawon_CHT_ROM_LST_010000`·`REG_010100`·`DTL_020000`)를 직원 레이아웃(사이드바 대화방 관리 > 직원 대화)에서 함께 씁니다 — 관리자 영역 원칙(본문 비조회·대화방 채널 미입장)은 그대로. 공통 인프라 소켓 서버 `backend/src/socket/socketServer.js`(경로 `/api/socket.io`, 접속 때 JWT·세션 확인, 화면 BE가 채널(WEB·APP)+이벤트로 처리기 등록)와 클라이언트 `Web/Dawon/src/socket/socketClient.js` 구현. 배송 약속어·자동 분기·3개월 취소 조회는 2단계. 후속 수정 F-16 | `11_FRIEND_CHAT.md` §4, 거래별 MD 3개 |
| D-33 | **대화방 배송 처리 2단계 (2026-12-25)**: 배송 약속어 등록·취소를 대화방 메인(`W_Dawon_CHT_ROM_DTL_020000`) BE가 직접 처리합니다(D-22와 같은 방식, Query는 이 BE가 따로 보유) — 취소도 화면 이동 없이 대화방에서. **직원 상담방은 `TB_CHAT_ROOM.DLV_COMPANY_ID`로 배송업체에 연결**(그 업체의 사장·관리자인 직원만), 거래처 방은 그 거래처의 업체. 규칙 분석기는 DB를 쓰지 않는 공통 인프라 `backend/src/common/dlv/promiseParser.js`(`rule-1.1`, 다른 화면도 같은 규칙), AI 보조는 `ANTHROPIC_API_KEY` 준비 후. 취소 조회는 **배송일자 오늘부터 3개월 전까지(예약분 30일 뒤까지)**, 배송 완료 건은 취소 대신 반품(`TB_DLV_REQ.ORG_DLV_REQ_ID`). 요약어(업체 키워드)·거래처 별칭은 업체 사장·관리자가 대화방에서 관리하고, 확인 카드의 "다음부터 이렇게 인식"으로 별칭을 학습. 후속 수정 F-17 | `05_DLV_PARSER.md`, 거래별 MD `W_Dawon_CHT_ROM_DTL_020000` §3.6 |
| D-34 | **당일 배송·중복 요청·사업자 회원 (2026-12-25)**: ① 대화방 배송(주문)일자는 **오늘만**, 시간은 받지 않음(약속어 `@일시` 무시, 예약·다음 날 처리 폐지, 마감 시각 뒤 요청은 오늘로 받고 "마감 후 요청" 표시). ② 요청한 쪽 `TB_DLV_REQ.REQ_SIDE_CD`(소매점·도매점·배송업체)를 남기고, 같은 날·같은 구간 요청이 있으면 경고 후 **같은 건 확인**(새로 등록하지 않고 `CONFIRM_SIDE_DT`) 또는 **추가 요청**(사유)을 고름 — 등록은 전표 잠금으로 한 줄로 세우고 교착·동시 변경은 짧게 다시 실행. ③ **배송 취소는 배송일자 당일 이후 요청만**(지난 날짜는 취소 불가 — 배송 완료된 건은 반품으로), 반품 대상 조회는 오늘부터 3개월 전까지의 배송 완료 건, 취소된 건 기본 제외·상세 확인 후 취소, 이미 취소된 건은 누가·사유 안내. ④ **회원상세구분** `TB_USER.USER_BIZ_TYPE_CD`(없음 / 판매점=도매점 / 구매점=소매점 / 배송사)과 사업자 정보(사업자등록번호·대표자·업장 주소·업태·업종 — 없음 외 필수), 사업자등록증을 올리면 회원 동의 시 Claude API로 항목 추출(`common/ai/bizDocParser.js`, 저장 전 회원 확인). **공간다원 직원이 확인(`VERIFIED`)해야** 같은 사업자등록번호의 거래처(판매점=도매점, 구매점=소매점)로 주문하거나, 배송사는 같은 번호 배송업체의 사장·관리자 권한. 새 화면 `MBR_PRF` 3벌(APP MD만). ⑤ 대화방 입력 **대화 / 주문** 구분(대화는 번호 붙은 줄만 주문), 방장이 방 이름 변경. 컬럼이 없던 테이블은 백업 → DROP → CREATE → 원복. 업체 관리자의 사업자 확인은 미구현. ⑥ (보완 2) 대화방 배송 등록은 **방장·구성원 모두** 사업자등록증·사업자 정보·직원 확인(`VERIFIED`)이어야 하고(`MEMBER_BIZ_MISSING`), 약속어 출발·도착은 **참여자의 대화방 별명**(방 대화명 → 대화명 → 실명)으로 찾아 같은 사업자등록번호의 거래처로 잇되, 등록은 출발·도착 **회원ID**(`TB_DLV_REQ.FROM_USER_ID`·`TO_USER_ID`)로 남깁니다 — 거래처의 참여자가 없으면 등록 불가(`PARTY_NOT_MEMBER`) | 거래별 MD `W_Dawon_CHT_ROM_DTL_020000` §3.7, `W_Dawon_MBR_PRF_UPD_040000`·`540000`, F-18 |
| D-35 | **배송업체 개설·설정 (2026-12-26)**: 업체 개설은 **공간다원 직원이 확인(`VERIFIED`)한 배송사(`CARRIER`) 회원만** 할 수 있고, 사업자등록번호는 입력받지 않고 회원 정보 값을 씁니다(남의 번호로 개설 방지, 번호당 업체 1개). 구성원 활동을 해제하면 업체 공지방에서도 퇴장시키고, 다시 함께하려면 재초대·본인 수락. 이 화면의 구성원 변경은 사장·관리자만(기사는 기사 메뉴). 권역 중심 주소는 `TB_DLV_ZONE.CENTER_ADDR`에 저장하고 좌표는 지오코딩 어댑터가 생기면 채움. 공지방이 없는 기존 업체는 "공지방 만들기". 공통 `requireCompanyRole(roles, { allowSts })` — 기본 `ACTIVE`만, 업체 설정 화면만 승인 대기 허용. APP(`A_Dawon_DLV_CMP_REG_070000`)도 개발 때 같은 규칙 적용. 구성원 전체·일부 지시 메시지는 별도 화면으로 추후 설계 | 거래별 MD `W_Dawon_DLV_CMP_REG_070000` §3.13 |
| D-36 | **배송업체 승인·정지 (2026-12-26)**: 관리자 작업은 승인·**보완 요청**(승인 대기 유지)·정지·재개 4가지이고 사유 필수. 사유·일시·처리자를 `TB_DLV_COMPANY`에 저장해 사장의 업체 설정 화면에 보임(알림 화면이 아직 없고, 사장이 설정을 저장하면 `MOD_USER_ID`가 바뀌기 때문). 승인·재개는 같은 사업자등록번호로 확인 완료된 배송사 회원이 활동 중인 사장일 때만. **본인이 소속된 업체는 처리 불가**(다른 직원 관리자 필요). 정지 전 진행 중 배송 건수 경고 | 거래별 MD `W_Dawon_DLV_CMP_REG_570000` §3.6 |

## 3. 변경 이력

| 일자 | 버전 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | v1.0 | 최초 작성 (결정 D-01 ~ D-07) | Claude Code |
| 2026-12-20 | v1.1 | D-04 후속: 거래별 MD 42개 작성 완료(`docs/App` 14, `docs/Web` 28), 상태 `설계` / DB `ACTIVE` | Claude Code |
| 2026-12-20 | v1.2 | 회원·인증·친구 확장: `10_AUTH_MEMBER.md`·`11_FRIEND_CHAT.md` 신규, `05_DLV_PARSER.md` 약속어 v1.1, `03`·`09` 갱신, 결정 D-08 ~ D-18 | Claude Code |
| 2026-12-20 | v1.3 | 회원·인증·친구 거래별 MD 21개 작성, 문자 발송 알리고 확정(D-19), 연락처 찾기·신고·요청 제한(D-20), `10`·`11`·`09` 갱신 | Claude Code |
| 2026-12-20 | v1.4 | 후속 수정 F-07~F-13 거래별 MD 반영(기존 44개), 받은 초대·소속 수락 3개 신규(D-21), 후속 F-14 등록 | Claude Code |
| 2026-12-20 | v1.5 | 후속 수정 F-14(18개)·F-01~F-06(13개) 반영, `TB_TASK_FILE` 삭제(36종), 결정 D-22 | Claude Code |
| 2026-12-21 | v1.6 | `12_GONGGAN_HOMEPAGE.md`·`13_SYS_AUTH_SITE.md` 신설, 결정 D-23·D-24, 테이블 41종, `SYS` 3개(MD)·`HOM` 12개(채번), 후속 수정 F-15 | Claude Code |
| 2026-12-21 | v1.7 | 결정 D-25: `HOM` 거래별 MD 12개(Query 74개), 테이블 4종 → 45종 | Claude Code |
| 2026-12-21 | v1.8 | 결정 D-26: React Web/App + Node.js(Router·Service·REST API) 구성, FE ID `{W\|A}_{Dawon\|MeerKat}_…` 재채번(105개), 관리 폴더·URL·거래별 MD 폴더·로고 원본 경로 변경. 설계서 본문의 ID·URL·경로도 새 체계로 갱신 | Claude Code |
| 2026-12-21 | v1.9 | 결정 D-27: 플랫폼 QR 저장 파일 컬럼 4개·저장 폴더 `QR_Code` | Claude Code |
| 2026-12-21 | v2.0 | 결정 D-28: 플랫폼 로고 저장 파일 컬럼 4개·플랫폼별 폴더 `Platform\Logo\{PLATFORM_ID}` | Claude Code |
| 2026-12-21 | v2.1 | 결정 D-29: 공간다원 단일 제품·공간톡 통합, 도메인 정리, 직원 전용 영역 `STAFF`, 공간톡 심볼 마스코트 | Claude Code |
| 2026-12-25 | v2.2 | 결정 D-30: 공간톡 상황 심볼 3종(무언·무화면·안돼) | Claude Code |
| 2026-12-25 | v2.3 | 결정 D-31: 공간톡 심볼 관리 테이블·화면, 테이블 46종 | Claude Code |
| 2026-12-25 | v2.4 | 결정 D-32: 직원 상담방·대화명, 소켓 서버·클라이언트, 대화 화면 3개 1단계 개발 (F-16) | Claude Code |
| 2026-12-25 | v2.5 | 결정 D-33: 대화방 배송 처리 2단계(약속어 확인 카드·등록·3개월 취소·요약어 관리·직원 상담방 업체 연결, F-17) | Claude Code |
| 2026-12-25 | v2.6 | 결정 D-34: 당일 배송·중복 요청·사업자 회원(회원상세구분)·방 이름 변경, 회원 정보 화면 `MBR_PRF` 3개 (F-18) | Claude Code |
| 2026-12-26 | v2.7 | 결정 D-35: 배송업체 개설·설정 개발, 개설 자격·공지방 퇴장·권역 주소 | Claude Code |
| 2026-12-26 | v2.8 | 결정 D-36: 배송업체 승인·보완 요청·정지·재개 | Claude Code |
