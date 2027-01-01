# 02. React / Node.js / DB / R2 규칙

> 요약본입니다. 원본: `PROJECT_GUIDE.md` §3, `docs/Table/CREATE_TABLES.sql`

## 1. Frontend (React Web / React App)

- 앱 2개를 따로 빌드합니다: `Web/Dawon`(공간다원 Web — 홈페이지·공간톡·관리자), `App/Dawon`(공간다원 App). 이 폴더에는 화면(FE)만 둡니다(D-29).
- 화면 1개 = FE ID 1개 = 페이지 컴포넌트 파일 1개
  - APP: `App/Dawon/src/pages/{대}/{FE_ID}.jsx`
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
| Router | `backend/src/routes/{app|web/user|web/admin}/dawon/{대}/Route_{BE_ID}.js` | URL 매핑, 입력 검증, 인증·권한 미들웨어 적용, Service 호출 |
| Service | `backend/src/services/{app|web/user|web/admin}/dawon/{대}/Service_{BE_ID}.js` | 업무 로직, 트랜잭션, 소켓 emit, R2 처리, 자기 Query만 호출 |
| Query | `backend/src/queries/{app|web/user|web/admin}/dawon/{대}/Query_{BE_ID}.js` | `Query_{BE_ID}_000001` 형식의 이름 있는 SQL 상수 모음 (Query ID 1개 = SQL 1개) |

- REST API URL 규칙 (소문자, 제품 = `dawon` 하나)
  - APP: `/api/app/{제품}/{대}/{중}/{소}/{일련번호}` 예: `GET /api/app/dawon/cht/rom/lst/010000`
  - WEB 일반 사용자: `/api/web/{제품}/{대}/{중}/{소}/{일련번호}` 예: `GET /api/web/dawon/cht/rom/lst/010000`
  - WEB 관리자: `/api/web/admin/{제품}/{대}/{중}/{소}/{일련번호}` 예: `GET /api/web/admin/dawon/cht/rom/lst/510000`
  - 화면 URL은 API 경로에서 `/api`를 뺀 값 (예: `/web/dawon/hom/plt/lst/010000`)
- 관리자 Route는 반드시 `requireAdmin`을 적용합니다(JWT 권한 + DB `USER_ROLE_CD='ADMIN'`, `USER_STS_CD='ACTIVE'` 재확인). 관리자 화면은 공간다원 직원(`USER_TYPE_CD='STAFF'`)만 씁니다.
- 화면 권한(D-24): 모든 Route에 자기 FE ID로 `requirePgmAuth(pgmId)` 적용(공개 `AUT`·`HOM` 홈·상세 제외). `TB_USER_PGM_AUTH`(회원 예외) + `TB_PGM_AUTH`(구분) 중 DENY 우선, 행 없으면 `4030`. 권한·구분 변경 BE는 커밋 후 `bumpPgmAuthVersion()` + `auth:pgm-changed`.
- 사이트·키(`TB_SITE_KEY`): 비밀값은 `common/crypto.js` 사이트 전용 함수(`SITE_SECRET_ENC_KEY`)로 암호문만 저장, 목록은 뒤 4자리 마스킹, 원문은 사유 + 비밀번호 재확인 + `TB_SITE_KEY_LOG`. 로그·알림·소켓·URL에 비밀값 금지, 서버 실행용 비밀값은 저장 금지.
- 관리자 변경 API는 `reasonCn`(10~500자)을 필수로 받고, 대상자 알림(`TB_NOTICE_MSG`)으로 사유를 기록합니다.
- 관리자 Query는 `TB_CHAT_MSG.MSG_CN`(메시지 본문)을 SELECT하지 않습니다.
- 배송(`DLV`) API는 `requireAuth` + `requireCompanyRole(roles)`(또는 `requirePartnerMember`)를 적용하고, 헤더 `X-Company-Id`를 검증한 값으로만 `COMPANY_ID` 조건을 겁니다. 모든 배송 Query에 `COMPANY_ID = ?` 필수.
- 배송업체 개설(D-35): 직원 확인(`VERIFIED`)된 배송사(`CARRIER`) 회원만, 사업자등록번호는 회원 정보 값만 사용. `requireCompanyRole(roles, { allowSts })` 기본 `ACTIVE`. 구성원 활동 해제 시 업체 공지방에서도 퇴장
- 배송업체 승인·정지(D-36): 사유는 `TB_DLV_COMPANY.STS_REASON_CN`에 저장해 사장 화면에 표시, 승인·재개는 확인 완료된 배송사 회원이 사장일 때만, 본인 소속 업체는 처리 불가
- 기사(D-37): 초대 → 본인 수락 후 활동, 해제하면 공지방 퇴장·재초대 필요, 배차·수거 상태 배송이 남으면 해제 불가, 사장·관리자는 배송 담당으로 겸함(D-46). 배차 BE는 배정 전에 기사 활동 여부를 잠금 조회로 확인
- 거래처(D-38): 등록 시 거래처 방 자동 개설, 직원은 본인 수락 후 참여, 해제한 직원·업체 관리자는 거래처 방에서도 퇴장. 중복은 같은 유형 안에서만, 별칭 비교는 `promiseParser.normalizeName`. 진행 중 배송이 있으면 사용 중지·유형 변경 불가. 거래처 방 약속어 배송 등록은 D-34 조건 때문에 안 됨
- 배송 요청 등록(D-39): `W_Dawon_DLV_REQ_REG_030100`은 수락한 거래처 직원·업체 사장·관리자·같은 번호로 확인된 판매점·구매점 회원이 등록(대화방의 참여자 전원 사업자 조건은 미적용). 당일만·중복 확인은 D-34와 같고, 출발·도착 거래처 방 두 곳에 알림. 거래처 직원에게는 다른 거래처의 이름·유형만 내려 줌
- 배송 요청 접수(D-40): `W_Dawon_DLV_REQ_LST_030000`에서 사장·관리자가 `REQUESTED`만 접수(100건까지, 건별 결과, 버전 비교). 알림은 요청자마다 1개로 묶음. 목록은 30초 폴링, 업체 소켓 채널은 아직 없음(D-44)
- 묶음·배차(D-41): 자동 묶음은 권역 + 봉투 상한(분배 기준은 D-48). 배차된 묶음에 넣으면 바로 그 기사에게 배정, 빼면 해제. 이동·기사 변경은 수거 전만. 모두 배송 완료면 묶음 마감(`CLOSED`)
- 기사 확인(D-42): 본인 배정 건만, 5분 안에 본인이 되돌리기. 증빙 사진은 D-47
- 배송 상세·취소(D-43): `W_Dawon_DLV_REQ_DTL_030200` — 거래처는 수거 전까지, 사장·관리자는 배송 완료 전까지(수거 뒤 회수 메모), 오늘 이후 요청만. 주소·전화는 업체 사람에게만
- 배송 화면 실시간 갱신은 30초 폴링(D-44). 업체 채널 `company:*`·`dlv:stats`는 아직 없음
- 매입·조회(D-45): 요청 종류 배송(`DELIVERY`)·매입(`PURCHASE`, 구매점이 요청)·반품(`RETURN`)·조회. 매입은 판매점 확인(`WAIT_SELLER` → `REQUESTED`) 뒤에만 접수. 유형은 `promiseParser.typeBySide`로 요청한 쪽에 맞춤. 약속어 1 배송·2 취소·3 반품·4 매입·5 조회. 상태·유형 조건을 새로 쓸 때 두 값을 빠뜨리지 않음
- 배송 담당·담당 권역(D-46): 배송관리자 = 사장 또는 사장이 지정한 관리자. 배차 대상은 기사 + `DRIVE_YN='Y'`인 사장·관리자, 담당 권역 `TB_DLV_ZONE_MBR`로 추천. 맡은 배송이 남으면 해제 불가
- 증빙 사진(D-47): 공통 `common/dlv/photo.js`로만 가공·저장(`shipping\{COMPANY_ID}\{배송일자}`), 조회는 요청을 볼 수 있는 사람만 서버를 거쳐서. 만료는 `batch/fileExpireBatch.js`
- 분배(D-48): 최종으로 받는 도착 거래처 기준. 좌표는 `batch/geoFillBatch.js`가 채우고 화면 BE는 `kickGeoFill()`만 부름. 주소를 바꾸면 좌표와 `GEO_TRY_DT`를 비움
- 배송 알림(D-49): 커밋 뒤 공통 `common/dlv/dlvNotifier.js`의 `notifyDelivery`만 사용(푸시 → 문자 → `TB_DLV_NOTI_LOG`). 제목·내용에 주소·전화·거래처 이름을 넣지 않음
- 프로젝트 관리(D-50·D-52): 글 조립 `common/prj/promptBuilder.js`, 비밀값 검사 `common/prj/secretGuard.js`만 사용(찾은 값은 응답·로그에 남기지 않음). `LOCKED` 버전은 UPDATE 금지 → 새 버전 INSERT, 요청한 본인은 승인·반려 불가, 시험 통과는 앞 순위부터
- 공통 메시지(D-51): 새 BE의 오류·안내 문구는 `common/message.js`로 `TB_MESSAGE_MASTER`에서 읽음(코드에 직접 쓰지 않음). 단위 시험 `backend/test/*.test.js`, `npm test`
- 동시 변경이 잦은 트랜잭션은 공통 `withTransactionRetry`(교착 1213·1020만 재시도, 소켓 발신은 커밋 뒤)
- 배송 요청·묶음 변경은 `VERSION_NO` 비교(낙관적 잠금), 불일치 시 `4090`.
- Claude API·지오코딩은 공통 어댑터(`common/ai`, `common/geo`)로만 호출하고 FE에서 직접 호출하지 않습니다. AI에는 전화번호·상세 주소를 보내지 않습니다.
- 배송 약속어 규칙 분석은 공통 인프라 `common/dlv/promiseParser.js`(DB 없는 순수 함수)만 씁니다. 사전(키워드·거래처·별칭)은 각 화면 BE가 자기 Query로 읽어 넘깁니다. 직원 상담방의 배송업체는 `TB_CHAT_ROOM.DLV_COMPANY_ID`(D-33). 대화방 배송은 **당일만·시간 없음**, 취소는 배송일자 당일 이후 요청만(반품 대상 조회는 3개월 전까지), 같은 날·같은 구간 요청은 경고 후 같은 건 확인 또는 추가 요청(D-34). 배송 등록은 대화방 참여자(방장·구성원) 모두 사업자등록증·사업자 정보·직원 확인일 때만, 약속어 출발·도착은 참여자 대화방 별명으로 찾고 `TB_DLV_REQ.FROM_USER_ID`·`TO_USER_ID`에 회원ID 저장(D-34 보완)
- 회원상세구분(D-34): `TB_USER.USER_BIZ_TYPE_CD`(NONE/SELLER 판매점=도매점/BUYER 구매점=소매점/CARRIER 배송사) + 사업자 정보(없음 외 필수). 공간다원 직원이 확인(`BIZ_VERIFY_STS_CD='VERIFIED'`)해야 같은 사업자등록번호의 거래처·배송업체로 배송 권한. 사업자등록증 AI 추출은 공통 어댑터 `common/ai/bizDocParser.js`로만, 회원 동의 시만, 요청·응답 로그 금지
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
- 소켓 서버(2026-12-25): `backend/src/socket/socketServer.js`, 경로 `/api/socket.io`, 접속 `auth: { token, channel }`. 화면 BE는 `registerSocketHandler({ channel, event, handler })`로 처리기를 등록하고(같은 이벤트도 채널별로 다른 BE), 커밋 뒤 `emitToUser`·`emitToRoom`. 클라이언트는 `Web/Dawon/src/socket/socketClient.js`(`getSocket`·`emitWithAck`·`useSocketStatus`)
- 방(room) 이름: `room:{ROOM_ID}`, 개인 채널 `user:{USER_ID}`, 세션 채널 `session:{SESSION_ID}`(`auth:logout`). 친구 이벤트 `friend:*`, 권한 이벤트 `auth:pgm-changed`(채널 `usertype:{USER_TYPE_CD}`)
- 소켓 연결 시 JWT를 검증하고, `room:join` 시 `TB_CHAT_ROOM_MBR` 참여 여부를 확인합니다.
- DB 저장이 성공한 뒤에 emit합니다(저장 전 emit 금지).
- 각 거래별 MD의 "소켓 이벤트" 섹션에 송수신 이벤트와 payload를 기록합니다.
- APP과 WEB 일반 사용자는 같은 채널을 쓰므로 한쪽에서 보낸 이벤트가 다른 쪽에 바로 반영됩니다.
- WEB 관리자 화면은 대화방 채널에 입장하지 않고, 필요한 경우 폴링으로 갱신합니다.
- 신규 이벤트를 추가하면 그 이벤트를 받아야 하는 다른 ID를 영향도 보고에 포함합니다(직접 수정 금지).
- 업체 채널 `company:{COMPANY_ID}`(배송업체 사장·관리자만 입장), 이벤트 `dlv:*`. 현황 `dlv:stats`는 업체별 1초 디바운스.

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

> 배송 사진(`TB_DLV_FILE`)은 2026-12-27(D-47)부터 R2가 아니라 로컬 저장소에 둡니다. 아래 표의 배송 관련 R2 내용은 쓰지 않습니다.

| 항목 | 규칙 |
|---|---|
| 방식 | BE가 **Presigned PUT URL**(유효 10분)을 발급 → FE가 R2에 직접 업로드 → FE가 완료 결과를 BE에 전달 → BE가 `TB_COMM_FILE`(대화·업무) / `TB_DLV_FILE`(배송) 등록 |
| 객체 키 | 공통 `comm/{REF_TYPE}/{REF_ID}/{FILE_ID}.{ext}`, 배송 `dlv/{COMPANY_ID}/{YYYYMMDD}/{DLV_FILE_ID}.{ext}`. 원본 파일명은 `ORG_FILE_NM`에만 저장 |
| 보관 기간 | `TB_COMM_FILE` 15일, `TB_DLV_FILE` 업체 설정(기본 15일). `EXPIRE_DT`는 서버 계산, 만료 후 다운로드 차단(`FILE_EXPIRED`) |
| 테이블 | 대화·업무 `TB_COMM_FILE`, 배송 `TB_DLV_FILE`. `TB_TASK_FILE`은 2026-12-20 삭제 |
| 허용 형식 | 이미지(`jpg`, `jpeg`, `png`, `webp`, `heic`), 문서(`pdf`, `xlsx`, `docx`, `pptx`, `hwp`, `txt`) |
| 크기 제한 | 파일당 20MB, 1회 최대 10개 |
| 조회 | 비공개 버킷 + Presigned GET URL(유효 10분) |
| 삭제 | `DEL_YN = 'Y'` 처리. R2 객체 삭제는 만료 배치(매시) + R2 수명 주기 규칙으로 처리 |
| 비밀 값 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `GEO_API_KEY`, `VAPID_PRIVATE_KEY`, `ANTHROPIC_API_KEY`, `USER_DATA_ENC_KEY`, `USER_DATA_HASH_KEY`, `PWD_PEPPER`, `SITE_SECRET_ENC_KEY`, `TURNSTILE_SECRET_KEY`, `SMS_API_KEY`, `SMS_USER_ID` — `.env`에만 저장하고 커밋 금지 |

## 6. 공간다원 홈페이지 (`HOM`, 2026-12-21)

- 홈·상세 API는 공개(`requirePgmAuth` 제외), 응답 5분 캐시. 앱 링크 문자 `POST /sms`는 `HOM_SMS_ENABLED`·`010`만·번호당 하루 3회·IP당 하루 20회·1분 5회·`common/botGuard.js`(Turnstile) 확인 후 `common/sms/smsSender.js`로 1건 발송.
- 휴대전화 번호는 요청 본문으로만 받고 `TB_HOM_SMS_LOG`에는 `MOBILE_HASH`·`REQ_IP_HASH`만 저장(원문·암호문 금지).
