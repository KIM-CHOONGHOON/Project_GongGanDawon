# CLAUDE.md — 공간다원(GongganDawon) 프로젝트 마스터 지침

> 공간다원(GongganDawon) 프로젝트 — 공간다원 홈페이지 + 공간톡(GongganTalk, 대화·일정 공유 기능). 2026-12-21 미어캣에서 이름 변경(D-29)
> 이 파일은 Claude Code 세션 시작 시 **가장 먼저 자동으로 읽히는** 최상위 지침입니다.
> 아래 규칙은 모든 작업(분석·설계·코딩·문서화)에 예외 없이 적용됩니다.

---

## 0. 세션 부트스트랩 — 읽기 순서 (필수)

작업을 시작하기 전에 아래 순서로 문서를 읽고 숙지합니다. 아래 `@` 표기 문서는 자동으로 함께 로드됩니다.

1. `CLAUDE.md` (이 파일)
2. `.claude/rules/01-governance-and-id.md` — 거버넌스, ID 채번, 격리 원칙
3. `.claude/rules/02-react-node-db.md` — React / Node.js / DB / R2 규칙
4. `.claude/rules/03-design-and-stitch.md` — 디자인 토큰, Stitch AI, UX 규칙
5. `PROJECT_GUIDE.md` — 서비스 개념, 아키텍처, 폴더 구조 **(원본 문서)**
6. `DESIGN_SYSTEM.md` — 디자인 시스템 **(원본 문서)**
7. `docs/Table/TABLE_LIST.md` — 테이블 목록
8. `docs/Program/PROGRAM_LIST.md` — 프로그램 ID 목록
9. `docs/Web/README.md` — WEB 목록·일반 사용자/관리자 영역 규칙
10. `docs/Design/README.md` — 확장 설계서 목차·결정 사항(D-01~)
11. `docs/PROMPT_TEMPLATES.md` — 요청 템플릿·Stitch 프롬프트

@.claude/rules/01-governance-and-id.md
@.claude/rules/02-react-node-db.md
@.claude/rules/03-design-and-stitch.md
@PROJECT_GUIDE.md
@DESIGN_SYSTEM.md
@docs/Table/TABLE_LIST.md
@docs/Program/PROGRAM_LIST.md
@docs/Web/README.md
@docs/Design/README.md
@docs/PROMPT_TEMPLATES.md

**필요 시에만 읽는 문서** (해당 거래를 작업할 때 반드시 먼저 읽음 — 분량이 커서 자동으로 읽지 않음, 2026-12-23)
- 거래별 명세: `docs/App/Dawon/android/*.md`, `docs/App/Dawon/ios/*.md`, `docs/Web/Dawon/*.md`
- DDL 원본: `docs/Table/CREATE_TABLES.sql`
- 확장 설계서 각 장 `docs/Design/01~18_*.md`(프로젝트 관리 `PRJ`·팀 일정·파일 보관·회원 인증·친구·홈페이지·권한·사이트): 목차 `docs/Design/README.md` → 해당 장. **팀 일정·파일·회원·인증·친구·대화방·홈페이지·권한·사이트 관련 작업 전 반드시 읽음**

---

## 1. 핵심 요약 (한눈에 보기)

| 항목 | 규칙 |
|---|---|
| 작업 방식 | **선(先) 분석 → 사용자 승인 → 실행**. 승인 문구 전에는 파일 생성·수정·삭제 금지 |
| FE/BE ID | `{W\|A\|I}_Dawon_{대3}_{중3}_{소3}_{일련번호6}` — Web `W_Dawon_…`, 안드로이드 `A_Dawon_…`, iOS `I_Dawon_…` (일련번호 = Root2 + Child2 + 분기Seq2). **제품은 공간다원(`Dawon`) 하나**(D-29): 대분류 `PRJ`·`HOM`·`AUT`·`SYS`(프로젝트·홈페이지·인증·시스템)과 공간톡 기능 `CHT`·`TSK`·`MBR`(배송 `DLV`는 D-53으로 삭제). 옛 `APP_`·`WEB_`(D-26)·`_MeerKat_`(D-29) 대응표 `PROGRAM_LIST.md` §9·§10 |
| WEB 영역 | **모든 APP(안드로이드·iOS) 거래 = WEB 일반 사용자 + WEB 관리자 화면 동시 보유.** 일반 사용자 Root `01~50`(APP과 같은 번호), 관리자 Root `51~99`(일반 사용자 Root + 50). 관리자 API `/api/web/admin/dawon/...` + `requireAdmin`. **관리자·직원 전용 화면은 공간다원 직원(`STAFF`)만** — 영역 `PGM_AREA_CD` `ADMIN`(관리자)·`STAFF`(일반 영역의 직원 전용), 목록 `PROGRAM_LIST.md` §4.14 |
| Route / Service / Query | `Route_{BE_ID}` / `Service_{BE_ID}` / `Query_{BE_ID}_{000001~}` |
| 격리 원칙 | 다른 ID 영역의 코드를 공유하거나 임의로 수정하지 않음 |
| 신규 | 신규 ID 채번 → `PROGRAM_LIST.md` 등록 → 거래별 MD 작성 → 코드 작성 |
| 수정 | 연관 FE/BE/Route/Service/Query 소스를 먼저 읽고 분석 → 갱신 → MD 이력 기록 |
| 삭제 | 연관 ID 전수 조사 + 영향도 분석 보고 → 승인 → 삭제 → 목록·MD 갱신 |
| 스택 | **React Web**(`Web/Dawon`)·**React Native + Expo 앱**(`App/Dawon/android`·`App/Dawon/ios`, D-72) / **Node.js 서버 1개**(Express: Router → Service → Query, REST API + Socket.IO) / MySQL·MariaDB(InnoDB, utf8mb4) / Cloudflare R2 |
| 폴더 | 웹 화면 `Web/Dawon`(FE만), 웹 서버 `backend/`(`routes·services·queries/{web/user\|web/admin}/dawon/{대}/`), 앱 `App/Dawon/{android\|ios}/{frontend\|backend\|router\|restAPI\|service\|Query}`, 거래별 MD `docs/Web/Dawon/`·`docs/App/Dawon/{android\|ios}/`. URL `/api/{android\|ios\|web\|web/admin}/dawon/{대}/{중}/{소}/{일련번호}`. 저장소 밖 자료 `C:\GongGanDaWon_Storage` (`PROJECT_GUIDE.md` §8.6) |
| 중심 방향 (2027-01-01, D-50~D-54) | 공간다원 플랫폼의 중심은 **프로젝트 관리**(대분류 `PRJ`, 직원 전용): 플랫폼 등록 → AI 프롬프트 마법사 → 승인. 공간톡·홈페이지는 유지, 배송은 분리(D-53). 화면 `W_Dawon_PRJ_INF_LST_010000`·`INF_REG_010150`·`AIP_WIZ_010100`·`AIP_APR_510100`. 승인본은 변경 금지(새 버전), 요청 본인 승인 불가, 프롬프트·입력의 비밀값은 `common/prj/secretGuard.js`로 차단. 새 BE 문구는 `common/message.js`(`TB_MESSAGE_MASTER`), 새 기능은 `backend/test`에 시험 작성. 설계 `docs/Design/14`, 요청서 원문 `docs/PROMPT_TEMPLATES.md` §4.5 |
| DB | 55종 테이블(`TB_TASK_FILE`은 2026-12-20 삭제, `TB_DLV_ZONE_MBR`·`TB_DLV_NOTI_LOG` 2026-12-27 추가), 제로패딩 문자열 PK(**회원번호 `USER_ID`만 숫자 15자리 `000000000000001`~**), 감사 컬럼 `REG_USER_ID`·`REG_DT`·`MOD_USER_ID`·`MOD_DT` 필수. 권한 `TB_USER.USER_ROLE_CD`, 영역 `TB_PGM_MGMT.PGM_AREA_CD` |
| 관리자 원칙 | 메시지 본문 비노출, 개인정보 마스킹, 변경 사유 필수, 관리자 화면은 소켓 대신 폴링 |
| 배송 분리 (2027-01-01, D-53) | 배송(`DLV`) 기능은 **다른 프로젝트에서 개발**. 이 저장소의 배송 화면·서버·대화방 배송·공통 기능은 모두 삭제했고, 마지막 코드는 git 태그 `delivery-split-base`. `TB_DLV_*` 16종과 데이터는 남기되 코드에서 쓰지 않음. `DLV` ID 36개는 다시 쓰지 않음 |
| 파일 (D-55) | **PC 저장소로 시작, 나중에 R2**: `C:\GongGanDaWon_Storage\gonggandawon\{대분류}\{중분류}`(영문), 같은 상대 경로를 R2 키로 사용, 저장은 `common/storage.js`만. 대화·업무 파일 `TB_COMM_FILE`(15일 보관). `TB_TASK_FILE`은 삭제됨(2026-12-20) — 사용 금지 |
| 회원·개인정보 | 이메일 = ID, 휴대전화 SMS 인증(알리고, `common/sms/smsSender.js`), 이메일·휴대전화 AES-256-GCM + 검색 해시(`common/crypto.js`), 비밀번호 Argon2id + 변경 이력, 1인 최대 4대. **개인 대화방은 서로 친구(`TB_USER_FRIEND` ACCEPTED)일 때만**, 업무 방은 본인이 수락한 소속(`JOIN_STS_CD='ACCEPTED'`) 근거, 직원 상담방(`STAFF`)은 공간다원 직원이 열고 친구 조건 면제(D-32). 대화명 = 방 대화명 → `NICK_NM` → 실명(실명은 직원에게만). 소켓 `backend/src/socket/socketServer.js`(`/api/socket.io`). 설계 `docs/Design/10·11` |
| 사업자 회원 (D-34) | 회원상세구분 `TB_USER.USER_BIZ_TYPE_CD`(없음/판매점/구매점/배송사) + 사업자 정보(없음 외 필수, 화면 `*_MBR_PRF_UPD_040000`), 공간다원 직원 확인(`*_MBR_PRF_UPD_540000`). 사업자등록증 AI 추출은 `common/ai/bizDocParser.js`(동의 시만) |
| 공통 운영 기준 (D-55~D-58) | 파일 저장소·약관·키·운영 서버 기준은 `docs/Design/15_COMMON_POLICY.md`. 키와 비밀번호는 `.env`에만(git 제외, 값은 문서·대화에 적지 않음). 약관 원본 `Provision\{종류}`, 푸터 "약관 조회". 운영 도메인 `gonggandawon.kr` |
| 공통 코드·메시지·알림 (D-60) | 코드 이름 `W_Dawon_SYS_COD_MNG_540000`, 문구 `W_Dawon_SYS_MSG_MNG_550000`, 알림함 `W_Dawon_MBR_NTC_LST_050000`(최근 90일, 종 모양 알림). 새 화면은 코드 이름을 `common/code.js`, 문구를 `common/message.js`로 읽음. 알림을 저장한 BE는 커밋 뒤 `emitNotices()`, 권한·구분을 바꾼 BE는 `emitPgmChanged()` |
| 약관 (D-61) | 조회 `W_Dawon_HOM_TRM_LST_040000`(공개), 버전 `TB_TERMS`, 판정·변환은 `common/terms.js`만. 초안은 `TERMS_DRAFT_VISIBLE=true`(개발 PC)에서만 보이고, **필수 약관을 게시하기 전에는 운영에서 가입 불가**. 게시한 버전과 원본 파일은 바꾸지 않고 새 버전을 추가 |
| 비밀번호·기기·기록 삭제 (D-62) | 화면 `W_Dawon_AUT_LGN_UPD_020100`·`W_Dawon_AUT_DEV_LST_030000`. 세션을 끝낸 BE는 커밋 뒤 `emitSessionLogout()` 호출. 찾기·재설정은 가입 여부를 알리지 않음. 보관 기간이 지난 기록은 `batch/authCleanupBatch.js`가 매일 영구 삭제 — 기간을 바꾸면 개인정보처리방침과 `10_AUTH_MEMBER.md` §7.3도 함께 변경 |
| 일정·업무 (D-63) | 화면 `W_Dawon_TSK_SHR_REG_010000`·`STS_REG_010200`·`TEM_REG_030000`·`CAL_LST_040000`·`STS_DSH_020000`. 상세·등록·팀은 `useTaskOverlay()`로 지금 화면 위에 창으로 엶. 전체 상태 계산은 `common/tsk/taskRule.js`만(대화방을 나간 사람 제외), 바뀌면 커밋 뒤 참여자마다 `task:changed`. 수정·취소는 등록자만. 증빙 파일은 `common/storage.js`로 `Task\Evidence`에 저장하고 `batch/fileExpireBatch.js`가 15일 뒤 영구 삭제 |
| 친구·그룹 (D-64) | 화면 `W_Dawon_MBR_FRD_LST_030000`·`FRD_REG_030100`·`GRP_LST_010000`·`GRP_REG_010100`·`INV_REG_020000`. 관계 판정은 `common/mbr/friendRule.js`만, 찾은 회원은 회원번호 대신 `common/mbr/findToken.js` 토큰(10분). 상대의 차단은 지우지 않고 차단당한 사실을 알리지 않음. 그룹 대화는 그룹장·관리자만. 친구·그룹을 바꾼 BE는 커밋 뒤 `friend:*`·`group:changed`. 기준 `docs/Design/11_FRIEND_CHAT.md` §11 |
| 홈페이지 (D-65) | 화면 `W_Dawon_HOM_MYP_DSH_020000`·`PLT_DTL_010100`, 관리 `PLT_LST_510000`·`PLT_DTL_510100`·`MYP_DSH_520000`·`STF_DSH_530000`. 로고·QR은 관리 화면에서 올리고 화면은 공통 `PlatformMark`(공개 경로 `/api/common/dawon/platform/…`)로만 표시, 영상 `VideoBox`, 공지 `HomeNotices`. 문자 받기는 공간다원 홈에만. 프로젝트가 쓰는 플랫폼은 삭제 대신 숨김. 기준 `docs/Design/12_GONGGAN_HOMEPAGE.md` §10 |
| 관리자 운영 7-1 (D-66) | 화면 `AUT_SGN_REG_510000`·`AUT_LGN_DTL_520000`·`AUT_LGN_UPD_520100`·`AUT_DEV_LST_530000`·`MBR_NTC_LST_550000`·`SYS_SIT_MNG_520000`·`HOM_TRM_LST_540000`(앞에 `W_Dawon_`). 관리자 Route의 입력 확인은 `common/adminInput.js`, 화면은 `DayChart`·`UserFinder`. 사이트 비밀값은 `encryptSiteSecret`만, 만료 알림 `batch/siteKeyExpireBatch.js`. 약관은 초안만 파일 교체, 게시본 변경 금지. 기준 `docs/Design/13_SYS_AUTH_SITE.md` §8 |
| 관리자 운영 7-2 (D-67) | 화면 `CHT_ROM_LST_510000`·`CHT_ROM_REG_510100`·`CHT_ROM_DTL_520000`·`TSK_SHR_REG_510000`·`TSK_STS_REG_510200`·`TSK_STS_DSH_520000`·`TSK_TEM_REG_530000`·`TSK_CAL_LST_540000`(앞에 `W_Dawon_`). 강제 퇴장은 1:1 방 제외, 업무 배정은 회원끼리의 1:1 방 제외. 대화방에 없는 보낸 사람은 회원 화면에 "공간다원 관리자"(`adminYn`). 사유는 알림으로만, 대화방 안내 글에는 넣지 않음. 조회 화면은 공통 `useFetch`. 기준 `docs/Design/08_TEAM_SCHEDULE.md` §7 |
| 관리자 운영 7-3 (D-68) | 화면 `MBR_INV_REG_520000`·`MBR_INV_LST_520100`·`MBR_FRD_LST_530000`·`MBR_FRD_REG_530100`(앞에 `W_Dawon_`) — WEB 관리자 화면 모두 완료. 초대 코드와 친구 관계는 관리자에게도 내려 주지 않음. 친구 요청 제한(`FRIEND_REQ_LIMIT_DT`)은 친구가 아닌 회원의 그룹 초대에도 적용. 신고 처리 사유 `PROC_CN`은 관리자만, 신고한 회원에게는 결과만 알림. 기준 `docs/Design/11_FRIEND_CHAT.md` §12 |
| 시험·서버 보안 (D-69) | 통합 시험 `npm run test:int`(`backend/test-int`, 시험 DB `gdw_int_test_*`를 만들었다 지움, 개발 DB·문자 발송 안 씀). **기능을 바꾸면 `npm test`와 함께 실행**, 로그인 없이 쓰는 API는 `01_access.test.mjs`의 `PUBLIC`에 등록. 보안 머리글·운영 설정 점검 `common/security.js`, 상태 확인 `/api/health`. 새 화면은 `router/index.jsx`에 `lazy()`로 등록. 기준 `docs/Design/15_COMMON_POLICY.md` §6 |
| 회원 탈퇴 (D-70) | 화면 `W_Dawon_MBR_PRF_DEL_040100`(본인)·`540100`(관리자 대신 처리). 회원 행은 남기고 개인정보를 영구 삭제, 이름은 "탈퇴한 회원"(`WITHDRAWN_NM`). 지우는 코드는 `common/mbr/withdraw.js`에만 — **회원 개인정보를 담는 칸·표를 새로 만들면 여기와 `test-int/11_withdraw.test.mjs`에 함께 추가**. 직원과 그룹장은 먼저 정리해야 탈퇴. 기준 `docs/Design/10_AUTH_MEMBER.md` §12 |
| 운영 (D-71) | 사무실 윈도우 PC. 도구 `backend/ops`(`npm run ops:init`·`deploy`·`backup`·`restore`·`check`), 설정 `deploy/windows`. 화면과 API는 `gonggandawon.kr` 한 주소. **DB를 바꾸면 `CREATE_TABLES.sql`의 CREATE 문과 아래쪽 변경 안내를 함께 고침**(배포 도구가 DB와 비교해 없는 것이 있으면 멈춤). 감시 프로그램 `ops/supervisor.mjs`는 Node.js 기본 기능만 사용. 안내서 `docs/Design/17_OPERATION.md` |
| 앱 (D-72) | **안드로이드와 iOS를 따로 개발**: `App/Dawon/android`(`A_`)·`App/Dawon/ios`(`I_`, 같은 번호) 아래에 `frontend`(React Native + Expo)·`backend`·`router`·`restAPI`·`service`·`Query`. 실행 서버는 1개(`backend/`가 함께 읽음), 공통 규칙은 `backend/src/common`을 `backend/kit.js`로만 받음. 서버 네 층은 두 앱이 같아야 하고 `backend/test/app.test.js`가 비교. 문서의 "APP"은 두 앱을 함께 뜻함. **작은 화면 설계 기준 `docs/Design/18_APP.md`를 먼저 읽음** |
| 개발 순서 (D-59) | 공통정보 → 회원가입 → 로그인 → 일정등록 → 친구·그룹 → 홈페이지 → 관리자 → 통합 시험 → APP. 일정과 진행 상태 `docs/Design/16_DEV_SCHEDULE.md` (단계를 마치면 갱신) |
| 회원 구분·권한 | `TB_USER.USER_TYPE_CD`(GENERAL 일반 / STAFF 공간다원 직원 / PLATFORM_PARTNER 플랫폼 거래처). 화면 권한 `TB_PGM_AUTH` + `TB_USER_PGM_AUTH`, 모든 Route `requirePgmAuth`(DENY 우선, 없으면 차단). 관리자 화면 = `ADMIN` + `STAFF`. 설계 `docs/Design/13` |
| 사이트·키 | `TB_SITE`·`TB_SITE_KEY`(암호문만, `SITE_SECRET_ENC_KEY`)·`TB_SITE_KEY_LOG`. 원문 보기는 사유 + 비밀번호 재확인 + 이력. 서버 실행용 비밀값은 저장 금지(`.env`) |
| 회사·홈페이지 | 공간다원 플랫폼 5종(하늘꽃송이·쓸고딱고·버스탐스·온암공간갤러리·공간톡). 홈페이지 대분류 `HOM`(12개, 거래별 MD 작성 완료, 앱 링크 문자는 `HOM_SMS_ENABLED`로 기본 중지), 도메인은 `gonggandawon.kr`(홈페이지)·`app.gonggandawon.kr`(→ 본 주소로 보냄, D-71)·`api.gonggandawon.kr`(API)만 사용(`meerkat.kr` 미사용, D-29). 설계 `docs/Design/12` |
| 디자인 | Primary `#D99B52` · Text `#3D2B1F` · Alert `#FF5A5F` · Success `#10B981` · BG `#FFF8EE` · Card `#FFFFFF`/`#F0E4D4` · 폰트 `Pretendard`. **직원·관리자 화면만** Primary `#2563EB` · Text `#1E293B` · BG `#F8FAFC` · Border `#E2E8F0`(`data-theme="staff"`, D-51), 지연·주의는 `--color-warn` `#D99B52` |
| 로고 (2026-12-21) | 공간다원 로고 2종: **로고 전체**(가로형)는 **모든 WEB 페이지·모달·슬라이드 패널 왼쪽 위에 상시 고정**(헤더·사이드바 32px, 모달 24px, 공통 레이아웃·모달에서만 구현), **로고만**(정사각 인장)은 파비콘·정사각 자리. 로고 고유 색은 이미지 안에서만 예외 허용(다시 칠하기 금지). 원본 경로·가공본 규칙 `DESIGN_SYSTEM.md` §5.1. APP 아이콘·마스코트는 **공간톡 심볼**(言 말풍선 이미지, 원본 `Article\Logo\공간톡_심볼.webp`, 이미지 안 색상 예외, 표정 없음 — 상태는 색·아이콘으로 구분, D-29). **상황 심볼 3종**(D-30): 무언(無言, 빈 목록)·무화면(無畫面, 준비 중·404)·안돼(경고, 권한 없음·차단) — 원본 같은 폴더 `무언.png`·`무화면.png`·`않돼.png`, 사용 규칙 `DESIGN_SYSTEM.md` §5.2. 감정·행동 심볼 4종 이봐요들·모여봐·출발·싫어싫어(2026-12-25). 심볼은 `TB_SYMBOL` + 관리 화면 `W_Dawon_SYS_SYM_MNG_530000`에서 관리(D-31) |
| 문서 동기화 | 코드가 바뀌면 같은 작업 안에서 거래별 MD·`PROGRAM_LIST.md`·`TABLE_LIST.md`를 함께 갱신 |

---

## 2. 원본(Single Source of Truth) 원칙

- 서비스·아키텍처의 원본은 `PROJECT_GUIDE.md`, 디자인의 원본은 `DESIGN_SYSTEM.md`, DB의 원본은 `docs/Table/CREATE_TABLES.sql`, 확장 기능(배송·팀 일정·파일 보관) 설계의 원본은 `docs/Design/`입니다.
- `CLAUDE.md`, `.claude/rules/*.md`, `.cursor/rules/*.mdc`는 **요약본**입니다. 원본과 요약본이 다르면 원본을 따르고, 요약본을 원본에 맞춰 갱신합니다.
- 원본을 바꿀 때는 요약본(`.claude/rules`, `.cursor/rules`)도 같은 작업에서 함께 갱신합니다.

---

## 3. 응답 형식

- 분석 보고는 표 형식으로 작성하고, 마지막 줄에 승인 대기 문구(예: `프롬프트를 실행해줘`)를 둡니다.
- 실행 결과 보고에는 생성·수정·삭제한 **파일 경로 전체 목록**과 갱신한 ID를 포함합니다.
- 모든 문서와 주석은 한국어로 작성합니다. 코드 식별자는 영문을 사용합니다.

---

## 4. 금지 사항

- 승인 없이 파일 생성·수정·삭제
- 다른 ID 영역(FE/BE/Route/Service/Query) 파일의 임의 수정 또는 공통화 목적의 코드 이동
- 채번 규칙을 따르지 않는 ID 사용, 기존 ID 재사용
- 감사 컬럼이 없는 테이블 생성
- 고정 컬러 외의 임의 색상, `Pretendard` 외의 폰트 사용 (예외: 공간다원 로고·플랫폼 로고 이미지 고유 색, `DESIGN_SYSTEM.md` §1·§5.1)
- 비밀 값(DB 비밀번호, R2 키, JWT 시크릿, 개인정보·사이트 암호화 키, SMS 키)을 코드·문서에 기재 (`.env`로만 관리). 외부 사이트 계정·키는 `TB_SITE_KEY` 암호문으로만 저장
- 이메일·휴대전화·비밀번호 원문을 DB·로그에 저장하거나, `common/crypto.js` 밖에서 암호화·복호화
