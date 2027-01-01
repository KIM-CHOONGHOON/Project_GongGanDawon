# 02. React / Node.js / DB / R2 규칙

> 요약본입니다. 원본: `PROJECT_GUIDE.md` §3, `docs/Table/CREATE_TABLES.sql`

## 1. Frontend (React Web / React App)

- 웹 `Web/Dawon`(React Web — 홈페이지·공간톡·관리자)과 앱 `App/Dawon/android`·`App/Dawon/ios`(React Native + Expo + TypeScript, D-72)를 따로 빌드합니다.
- 화면 1개 = FE ID 1개 = 페이지 컴포넌트 파일 1개
  - 안드로이드·iOS: `App/Dawon/{android|ios}/frontend/src/pages/{대}/{FE_ID}.tsx`
  - WEB 일반 사용자: `Web/Dawon/src/pages/user/{대}/{FE_ID}.jsx`
  - WEB 관리자: `Web/Dawon/src/pages/admin/{대}/{FE_ID}.jsx` (`WebAdminLayout` + 라우터 관리자 가드)
- 공통 인프라(`router/`, `layouts/`, `components/common/`, `socket/`, `styles/`, `api/http.js`, `public/brand/`)는 앱마다 자기 `src/`(로고는 `public/`)에 두고 그 앱 안에서만 공유합니다.
- 컴포넌트 이름과 파일명은 FE ID를 그대로 사용합니다.
- API 호출은 해당 화면 파일 또는 같은 ID의 `api/{FE_ID}.api.js`에서만 합니다(다른 화면의 api 파일 import 금지). 공통 요청 처리(응답 형식·오류 코드·토큰 첨부)는 공통 인프라 `api/http.js`만 씁니다.
- 색상·폰트는 각 앱 `src/styles/tokens.css`의 CSS 변수만 사용합니다(하드코딩 금지, 값의 원본은 `DESIGN_SYSTEM.md` §1).
- 소켓 연결은 공통 `socketClient` 하나를 사용하고, 이벤트 구독·해제는 화면의 `useEffect` 안에서 처리합니다.

## 2. Backend (Node.js 서버 1개 — Express Router·Service·REST API + Socket.IO)

| 계층 | 파일 | 책임 |
|---|---|---|
| Router | `backend/src/routes/{web/user|web/admin}/dawon/{대}/Route_{BE_ID}.js` | URL 매핑, 입력 검증, 인증·권한 미들웨어 적용, Service 호출 |
| Service | `backend/src/services/{web/user|web/admin}/dawon/{대}/Service_{BE_ID}.js` | 업무 로직, 트랜잭션, 소켓 emit, R2 처리, 자기 Query만 호출 |
| Query | `backend/src/queries/{web/user|web/admin}/dawon/{대}/Query_{BE_ID}.js` | `Query_{BE_ID}_000001` 형식의 이름 있는 SQL 상수 모음 (Query ID 1개 = SQL 1개) |
| 앱 네 층 (D-72) | `App/Dawon/{android|ios}/{router|restAPI|service|Query}/{대}/{Route|RestApi|Service|Query}_{BE_ID}.js` | Router(주소·로그인·권한·한도) → RestApi(입력 확인·응답) → Service → Query |

- REST API URL 규칙 (소문자, 제품 = `dawon` 하나)
  - 안드로이드: `/api/android/{제품}/{대}/{중}/{소}/{일련번호}`, iOS: `/api/ios/…` 예: `GET /api/android/dawon/cht/rom/lst/010000`
  - WEB 일반 사용자: `/api/web/{제품}/{대}/{중}/{소}/{일련번호}` 예: `GET /api/web/dawon/cht/rom/lst/010000`
  - WEB 관리자: `/api/web/admin/{제품}/{대}/{중}/{소}/{일련번호}` 예: `GET /api/web/admin/dawon/cht/rom/lst/510000`
  - 화면 URL은 API 경로에서 `/api`를 뺀 값 (예: `/web/dawon/hom/plt/lst/010000`)
- 관리자 Route는 반드시 `requireAdmin`을 적용합니다(JWT 권한 + DB `USER_ROLE_CD='ADMIN'`, `USER_STS_CD='ACTIVE'` 재확인). 관리자 화면은 공간다원 직원(`USER_TYPE_CD='STAFF'`)만 씁니다.
- 화면 권한(D-24): 모든 Route에 자기 FE ID로 `requirePgmAuth(pgmId)` 적용(공개 `AUT`·`HOM` 홈·상세 제외). `TB_USER_PGM_AUTH`(회원 예외) + `TB_PGM_AUTH`(구분) 중 DENY 우선, 행 없으면 `4030`. 권한·구분 변경 BE는 커밋 후 `bumpPgmAuthVersion()` + `auth:pgm-changed`.
- 사이트·키(`TB_SITE_KEY`): 비밀값은 `common/crypto.js` 사이트 전용 함수(`SITE_SECRET_ENC_KEY`)로 암호문만 저장, 목록은 뒤 4자리 마스킹, 원문은 사유 + 비밀번호 재확인 + `TB_SITE_KEY_LOG`. 로그·알림·소켓·URL에 비밀값 금지, 서버 실행용 비밀값은 저장 금지.
- 관리자 변경 API는 `reasonCn`(10~500자)을 필수로 받고, 대상자 알림(`TB_NOTICE_MSG`)으로 사유를 기록합니다.
- 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)을 SELECT하지 않습니다.
- **배송 분리(D-53, 2027-01-01)**: 배송(`DLV`) 기능은 다른 프로젝트에서 개발합니다. 이 저장소에는 배송 코드·API·소켓 이벤트를 만들지 않습니다. `TB_DLV_*` 16종과 데이터는 남겨 두되 읽거나 쓰지 않습니다. 마지막 코드는 git 태그 `delivery-split-base`
- 프로젝트 관리(D-50·D-52): 글 조립 `common/prj/promptBuilder.js`, 비밀값 검사 `common/prj/secretGuard.js`만 사용(찾은 값은 응답·로그에 남기지 않음). `LOCKED` 버전은 UPDATE 금지 → 새 버전 INSERT, 요청한 본인은 승인·반려 불가, 시험 통과는 앞 순위부터
- 공통 메시지(D-51): 새 BE의 오류·안내 문구는 `common/message.js`로 `TB_MESSAGE_MASTER`에서 읽음(코드에 직접 쓰지 않음). 단위 시험 `backend/test/*.test.js`, `npm test`
- 공통 코드·알림(D-60): 새 화면의 코드 이름은 서버가 `common/code.js`로 읽어 내려 줌(직접 적지 않음, 코드값은 변경 금지). `TB_NOTICE_MSG`를 저장한 BE는 커밋 뒤 `emitNotices()`, 권한·회원 구분을 바꾼 BE는 `emitPgmChanged()` 호출(`socket/socketServer.js`)
- 약관(D-61): 버전 판정과 워드 변환은 `common/terms.js`만 사용. 동의 버전은 화면 값을 믿지 않고 시행 중인 `TB_TERMS` 버전과 비교. 운영 서버는 `TERMS_DRAFT_VISIBLE=false`
- 세션 종료·기록 삭제(D-62): 세션을 끝낸 BE는 커밋 뒤 `emitSessionLogout()`(`socket/socketServer.js`) 호출. 로그인한 API에서 비밀번호가 틀리면 `4010`이 아니라 `4000`. 기록 삭제는 `batch/authCleanupBatch.js`에만 추가
- 일정·업무(D-63): 전체 상태 계산은 `common/tsk/taskRule.js`만 사용(대화방을 나간 사람 제외). 일정을 바꾼 BE는 커밋 뒤 참여자마다 `user:` 채널로 `task:changed`, 팀은 `team:updated`. 상세·등록·팀 창은 공통 `useTaskOverlay()`로 엶. 만료 파일 삭제는 `batch/fileExpireBatch.js`
- 친구·그룹(D-64): 관계 판정은 `common/mbr/friendRule.js`, 찾은 회원은 회원번호 대신 `common/mbr/findToken.js` 토큰으로만 주고받음. 대화방·그룹 회원에게 하는 요청은 함께 있는지 확인. 상대의 차단 행은 지우지 않고 차단 사실을 응답에 드러내지 않음. 커밋 뒤 `friend:*`·`group:changed`(`user:` 채널)
- 홈페이지(D-65): 플랫폼 로고·QR은 `common/hom/platformImage.js`로만 저장·전달(SVG 금지, PNG로 다시 만듦). 관리 수정·삭제는 `modDt` 비교, 프로젝트가 쓰는 플랫폼은 삭제 금지. 문자 받기 API는 공간다원 홈에만
- 관리자 화면(D-66): Route의 페이지·기간·사유·회원 검색 확인은 `common/adminInput.js`만 사용. 사이트 비밀값은 `encryptSiteSecret`·`decryptSiteSecret`(키ID에 묶음)만, 본인 비밀번호 확인은 로그인과 함께 횟수를 셈. 약관 게시본은 파일도 행도 변경 금지. 알림 제목 속 회원 이름은 가려서 응답
- 관리자 대화방·일정(D-67): 대화방을 나가게 하거나 종료한 BE는 커밋 뒤 `room:member-left`·`room:closed`, 업무는 `task:changed`(`task:file-deleted`는 쓰지 않음). 대화방에 없는 관리자가 쓴 글은 `adminYn='Y'`로 내려 회원에게 이름을 보이지 않음. 사유는 대상 회원 알림으로만. 관리자 화면 조회는 공통 `components/common/useFetch.js`
- 관리자 초대·친구(D-68): 관리자 Query는 초대 코드·친구 관계 목록을 조회하지 않음(건수만). 회원에게 친구가 아닌 상대를 연결하는 BE는 `FRIEND_REQ_LIMIT_DT`를 확인. 신고 처리 사유는 `TB_USER_REPORT.PROC_CN`에만 남기고 회원 알림에 넣지 않음. 본인 관련 신고·제한은 처리 불가
- 시험·서버 보안(D-69): 기능을 바꾸면 `npm test`와 `npm run test:int`(시험 DB를 따로 만들어 씀)를 실행하고, 업무 규칙 시험을 `backend/test-int`에 더함. 로그인 없이 쓰는 API는 `01_access.test.mjs`의 `PUBLIC`에 이유와 함께 등록. 보안 머리글·운영 설정 점검은 `common/security.js`만. 화면은 `router/index.jsx`에 `lazy()`로 등록
- 회원 탈퇴(D-70): 개인정보 삭제는 `common/mbr/withdraw.js`에서만(본인·관리자 공통, 커밋 뒤 `emitWithdrawn()`). 회원 개인정보를 담는 칸·표를 새로 만들면 여기와 `test-int/11_withdraw.test.mjs`에 함께 추가. 회원 목록·검색 Query는 `DEL_YN = 'N'`, 지난 기록은 조건 없이 이어 "탈퇴한 회원"으로 보이게 함
- 운영(D-71): 운영 도구는 `backend/ops`, 안내서는 `docs/Design/17_OPERATION.md`. DB를 바꾸면 `CREATE_TABLES.sql`의 CREATE 문과 변경 안내를 함께 고침(배포가 DB와 비교). 앱 DB 계정은 읽기·쓰기만 되므로 서버 코드에서 표를 만들거나 바꾸지 않음. 저장 위치는 `common/storage.js`의 `localDir()`로만 풂
- 앱(D-72): 실행 서버는 1개이고 `backend/src/app.js`가 두 앱의 `router`를 함께 읽음. 앱 파일은 자기 앱의 `backend/kit.js`와 바로 아래 층만 부르고, 공통 기능은 `backend/src/common/appKit.js`에 더해 받음. 두 앱의 서버 네 층은 앞글자와 주소 말고 같아야 함(`backend/test/app.test.js`). 갱신 토큰은 본문으로 주고받고 기기 보안 저장소에만 둠, 기기 유형은 `PHONE`·`TABLET`만. 소켓 채널 `ANDROID`·`IOS`. 화면 기준 `docs/Design/18_APP.md`
- 동시 변경이 잦은 트랜잭션은 공통 `withTransactionRetry`(교착 1213·1020만 재시도, 소켓 발신은 커밋 뒤)
- Claude API는 공통 어댑터(`common/ai`)로만 호출하고 FE에서 직접 호출하지 않습니다. AI에는 전화번호·상세 주소를 보내지 않습니다(예외: 회원이 동의한 사업자등록증).
- 회원상세구분(D-34): `TB_USER.USER_BIZ_TYPE_CD`(NONE/SELLER 판매점/BUYER 구매점/CARRIER 배송사) + 사업자 정보(없음 외 필수), 공간다원 직원이 확인(`BIZ_VERIFY_STS_CD`). 사업자등록증 AI 추출은 공통 어댑터 `common/ai/bizDocParser.js`로만, 회원 동의 시만, 요청·응답 로그 금지
- 응답 형식(공통): `{ "success": true, "code": "0000", "message": "", "data": { } }`
- SQL은 **Placeholder(`?`) 바인딩만** 사용합니다. 문자열 결합으로 SQL을 만들지 않습니다.
- 변경 계열(등록·수정·삭제)은 Service에서 트랜잭션으로 묶고, 실패 시 롤백합니다.
- 인증: JWT Bearer. 감사 컬럼의 사용자 ID는 **토큰의 `USER_ID`**에서 가져오고, 클라이언트 입력을 믿지 않습니다.
- 세션: Access 30분, Refresh 90일(교체·연장), `TB_USER_SESSION`으로 1인 최대 4대(휴대전화 2·태블릿 1·PC 1). 가입·로그인·찾기(`AUT`) API는 공개 + 요청 한도(`common/rateLimit.js`). 인증 문자는 공통 어댑터 `common/sms/smsSender.js`(알리고)로만 발송합니다.
- 개인정보: 이메일·휴대전화·IP는 `*_ENC`(AES-256-GCM) + `*_HASH`(HMAC-SHA256)로만 저장, 비밀번호 Argon2id. 암호화·복호화·마스킹은 공통 인프라 `common/crypto.js`만 사용하고 Query는 해시로 조회합니다. 로그에 원문 금지.
- 친구 규칙: 1:1·회원 그룹방 개설·초대, 1:1 발신은 `TB_USER_FRIEND` 두 행 모두 `ACCEPTED`일 때만 허용 (업무 방은 소속 근거). 직원 상담방(`ROOM_TYPE_CD='STAFF'`)은 공간다원 직원만 열고 친구 조건 면제, 대화명 = `ROOM_NICK_NM` → `NICK_NM` → 실명(실명은 직원에게만, D-32). 설계 `docs/Design/11_FRIEND_CHAT.md`
- 소속 본인 수락(D-21): 그룹·업체 구성원·거래처 직원 추가는 `JOIN_STS_CD='REQUESTED'`(업체·거래처는 `ACTIVE_YN='N'`)로 등록하고, 대상 회원이 `*_MBR_INV_LST_020100`에서 수락해야 확정. 권한 판정은 `ACCEPTED` + `ACTIVE_YN='Y'`. 관리자는 대신 수락·회원 생성 불가

## 3. Socket.IO

- 이벤트 이름: `{도메인}:{동작}` (예: `message:send`, `task:status`)
- 소켓 서버(2026-12-25): `backend/src/socket/socketServer.js`, 경로 `/api/socket.io`, 접속 `auth: { token, channel }`. 화면 BE는 `registerSocketHandler({ channel(WEB·ANDROID·IOS), event, handler })`로 처리기를 등록하고(같은 이벤트도 채널별로 다른 BE), 커밋 뒤 `emitToUser`·`emitToRoom`. 클라이언트는 `Web/Dawon/src/socket/socketClient.js`(`getSocket`·`emitWithAck`·`useSocketStatus`)
- 방(room) 이름: `room:{ROOM_ID}`, 개인 채널 `user:{USER_ID}`, 세션 채널 `session:{SESSION_ID}`(`auth:logout`). 친구 이벤트 `friend:*`, 권한 이벤트 `auth:pgm-changed`(채널 `usertype:{USER_TYPE_CD}`)
- 소켓 연결 시 JWT를 검증하고, `room:join` 시 `TB_CHAT_ROOM_MBR` 참여 여부를 확인합니다.
- DB 저장이 성공한 뒤에 emit합니다(저장 전 emit 금지).
- 각 거래별 MD의 "소켓 이벤트" 섹션에 송수신 이벤트와 payload를 기록합니다.
- APP과 WEB 일반 사용자는 같은 채널을 쓰므로 한쪽에서 보낸 이벤트가 다른 쪽에 바로 반영됩니다.
- WEB 관리자 화면은 대화방 채널에 입장하지 않고, 필요한 경우 폴링으로 갱신합니다.
- 신규 이벤트를 추가하면 그 이벤트를 받아야 하는 다른 ID를 영향도 보고에 포함합니다(직접 수정 금지).

## 4. DB (MySQL 8 / MariaDB 10.6+)

- 엔진 `InnoDB`, 문자셋 `utf8mb4`, 콜레이션 `utf8mb4_unicode_ci`
- 테이블 접두사 `TB_`, 컬럼명은 대문자 스네이크 케이스
- **제로패딩 문자열 PK**: 접두사 + 숫자 제로패딩 (예: `R000000001`, `M000000000001`). 형식은 `TABLE_LIST.md` 참조
- **회원번호 예외**: `TB_USER.USER_ID`는 접두사 없는 숫자 15자리 `CHAR(15)` (`000000000000001`부터). 회원 참조 컬럼(`*_USER_ID` FK)도 모두 `CHAR(15)`, 감사 컬럼은 `VARCHAR(20)` 유지
- 채번: 공통 인프라 `backend/src/common/idGenerator.js`가 등록 트랜잭션 안에서 `SELECT MAX(PK) ... FOR UPDATE` 후 +1 하여 동시 등록 충돌을 막습니다. 각 Query 파일에는 채번 SQL을 두지 않습니다.
- **감사 컬럼 4종 필수**

| 컬럼 | 타입 | 규칙 |
|---|---|---|
| `REG_USER_ID` | `VARCHAR(20) NOT NULL` | 등록자 (시스템 처리 시 `SYSTEM`) |
| `REG_DT` | `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP` | 등록일시 |
| `MOD_USER_ID` | `VARCHAR(20) NOT NULL` | 수정자 (등록 시 등록자와 동일) |
| `MOD_DT` | `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 수정일시 |

- 삭제는 기본적으로 **논리 삭제**(`DEL_YN = 'Y'`)입니다. 물리 삭제는 별도 승인이 필요합니다.
- 코드성 값은 `TB_COMM_CODE_GRP` / `TB_COMM_CODE_DTL`에 등록하고 `_CD` 접미사 컬럼으로 참조합니다.
- 테이블·컬럼 변경 시 `CREATE_TABLES.sql`, `TABLE_LIST.md`, 영향받는 거래별 MD를 함께 갱신합니다.

## 5. Cloudflare R2 업로드

> **D-55**: R2 키 등록 전까지 파일은 PC 저장소 `STORAGE_ROOT\gonggandawon\{대분류}\{중분류}`(영문)에 저장하고 서버가 권한을 확인해 읽어 줍니다. 같은 상대 경로를 나중에 R2 키로 씁니다. 저장·조회는 `common/storage.js`만. 아래 표는 R2로 옮긴 뒤의 규칙입니다(`docs/Design/15_COMMON_POLICY.md` §1). 배송 파일은 쓰지 않습니다(D-53).

| 항목 | 규칙 |
|---|---|
| 방식 | BE가 **Presigned PUT URL**(유효 10분)을 발급 → FE가 R2에 직접 업로드 → FE가 완료 결과를 BE에 전달 → BE가 `TB_COMM_FILE`(대화·업무) 등록 |
| 객체 키 | 공통 `comm/{REF_TYPE}/{REF_ID}/{FILE_ID}.{ext}`. 원본 파일명은 `ORG_FILE_NM`에만 저장 |
| 보관 기간 | `TB_COMM_FILE` 15일. `EXPIRE_DT`는 서버 계산, 만료 후 다운로드 차단(`FILE_EXPIRED`) |
| 테이블 | 대화·업무 `TB_COMM_FILE`. `TB_TASK_FILE`은 2026-12-20 삭제 |
| 허용 형식 | 이미지(`jpg`, `jpeg`, `png`, `webp`, `heic`), 문서(`pdf`, `xlsx`, `docx`, `pptx`, `hwp`, `txt`) |
| 크기 제한 | 파일당 20MB, 1회 최대 10개 |
| 조회 | 비공개 버킷 + Presigned GET URL(유효 10분) |
| 삭제 | `DEL_YN = 'Y'` 처리. R2 객체 삭제는 만료 배치(매시) + R2 수명 주기 규칙으로 처리 |
| 비밀 값 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `ANTHROPIC_API_KEY`, `USER_DATA_ENC_KEY`, `USER_DATA_HASH_KEY`, `PWD_PEPPER`, `SITE_SECRET_ENC_KEY`, `TURNSTILE_SECRET_KEY`, `SMS_API_KEY`, `SMS_USER_ID` — `.env`에만 저장하고 커밋 금지 |

## 6. 공간다원 홈페이지 (`HOM`, 2026-12-21)

- 홈·상세 API는 공개(`requirePgmAuth` 제외), 응답 5분 캐시. 앱 링크 문자 `POST /sms`는 `HOM_SMS_ENABLED`·`010`만·번호당 하루 3회·IP당 하루 20회·1분 5회·`common/botGuard.js`(Turnstile) 확인 후 `common/sms/smsSender.js`로 1건 발송.
- 휴대전화 번호는 요청 본문으로만 받고 `TB_HOM_SMS_LOG`에는 `MOBILE_HASH`·`REQ_IP_HASH`만 저장(원문·암호문 금지).
