# W_Dawon_HOM_PLT_LST_010000 (공간다원 홈)

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_HOM_PLT_LST_010000` · 대응 관리자 `W_Dawon_HOM_PLT_LST_510000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 홈페이지(`HOM`) > 플랫폼 소개(`PLT`) > 목록(`LST`) |
| 일련번호 | `010000` (Root 01 / Child 00) |
| 상위 화면 | – |
| 진입 | `gonggandawon.kr/` 첫 화면 |
| 화면 경로 | `/web/dawon/hom/plt/lst/010000` |
| 접근 권한 | **공개**(로그인 전 가능, `requirePgmAuth` 제외). `POST /sms`만 요청 한도 + 봇 확인. 로그인 상태면 헤더에 이름 표시(토큰만 사용, 추가 조회 없음) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §3·§4·§6 (결정 D-23·D-25), `13_SYS_AUTH_SITE.md` §3 |
| 목적 | 공간다원 플랫폼을 소개하고, 플랫폼별 유튜브 영상을 보여 주며, Google Play QR·링크와 앱 링크 문자 받기를 제공 |

**화면 구성**
- 헤더: 공간다원 로고 · 플랫폼 · 영상 · 앱 다운로드 · 회사 소개 · 로그인(로그인 후 이름·회원 홈·직원이면 "직원 전용" 배지)
- 상단(헤더 "앱 다운로드" 위치, 2026-12-21 변경 — 히어로 문구·버튼 삭제): 왼쪽 **앱 링크 문자 받기 바**(한 줄 카드: 플랫폼 선택 · 본인 휴대전화 · 수신 동의 · "받기", 아래 안내 "입력한 번호는 저장하지 않습니다") + 오른쪽 **Google Play QR 카드**(QR + "QR을 찍거나 문자로 링크 받기"). 플랫폼 선택은 QR 카드와 함께 씀(목록은 노출 플랫폼 전체, 기본은 앱이 있는 첫 플랫폼, 앱이 없는 플랫폼은 QR "앱 준비 중"·"받기" 비활성). QR은 QR은 저장 파일(`QR_SAVE_PATH` + `QR_SAVE_FILE_NM`, 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`)을 우선 쓰고, 없으면 `PLAY_STORE_URL`로 화면에서 생성(D-27). 저장 파일은 서버가 읽어 전달(`GET …/qr`, §3.3)
- 문자 발송이 꺼져 있으면(`smsEnabledYn = N`) 바는 **숨기지 않고 비활성**으로 표시(A안): 휴대전화·수신 동의·"받기" 비활성, 안내 "문자 받기는 준비 중입니다. QR을 찍어 앱을 받으세요". Turnstile 위젯은 발송이 켜져 있고 사이트 키가 있을 때만 바 아래 안내 줄에 표시. 화면에는 보이지 않는 페이지 제목(H1) "공간다원 홈"
- 영상 영역: 플랫폼 필터 칩(전체 + 플랫폼 수만큼, 넘치면 가로 스크롤) · 16:9 플레이어(`youtube-nocookie.com`) · 영상 목록(재생 중 행 `#FFF8EE` + 좌측 4px `#D99B52`)
- 플랫폼 설명 카드 그리드(`repeat(auto-fill, minmax(240px, 1fr))`, 플랫폼이 늘면 자동 줄바꿈) · 전체 공지 5건 · 푸터
- 시안: `docs/PROMPT_TEMPLATES.md` §4.1. APP은 1열 배치, 문자 받기는 하단 시트

**동작 규칙**
- 플랫폼·영상·공지는 모두 데이터 행을 반복해 그립니다. 플랫폼을 추가해도 화면 구조는 바꾸지 않습니다.
- 플랫폼은 색이 아니라 아이콘과 이름으로 구분합니다(고정 7색). 아이콘 자리는 로고 저장 파일(`LOGO_SAVE_PATH` + `LOGO_SAVE_FILE_NM`, 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}`)이 있으면 로고 이미지, 없으면 Tabler 아이콘(`ICON_NM`)(D-28). 저장 파일은 서버가 읽어 전달(`GET …/logo`, §3.3). 로고 이미지 고유 색은 이미지 안에서만 허용
- `GET` 응답은 `Cache-Control: public, max-age=300`(5분). 관리자 변경은 최대 5분 뒤 반영됩니다.
- 영상이 없는 플랫폼을 고르면 공간톡 심볼 + "준비 중인 영상입니다".
- 색상·폰트는 고정 7색과 Pretendard만 씁니다(`DESIGN_SYSTEM.md` §8).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_HOM_PLT_LST_010000` | `Web/Dawon/src/pages/user/hom/W_Dawon_HOM_PLT_LST_010000.jsx` (+ `.module.css`), API 호출 `Web/Dawon/src/api/W_Dawon_HOM_PLT_LST_010000.api.js` |
| BE | `W_Dawon_HOM_PLT_LST_010000` | – (2026-12-21 개발: Route·Service·Query 3개 파일) |
| Route | `Route_W_Dawon_HOM_PLT_LST_010000` | `backend/src/routes/web/user/dawon/hom/Route_W_Dawon_HOM_PLT_LST_010000.js` |
| Service | `Service_W_Dawon_HOM_PLT_LST_010000` | `backend/src/services/web/user/dawon/hom/Service_W_Dawon_HOM_PLT_LST_010000.js` |
| Query 파일 | `Query_W_Dawon_HOM_PLT_LST_010000` | `backend/src/queries/web/user/dawon/hom/Query_W_Dawon_HOM_PLT_LST_010000.js` |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000001` | 노출 플랫폼 목록 (순서, 영상 수) |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000002` | 노출 영상 목록 (플랫폼 필터, 순서) |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000003` | 전체 대상 공지 (게시 중, 고정 우선 최근 5건) |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000004` | 번호별 당일 문자 건수 (MOBILE_HASH) |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000005` | IP별 당일·1분 문자 건수 (REQ_IP_HASH) |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000006` | 문자 대상 플랫폼 확인 (노출·Google Play 주소) |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000007` | 문자 발송 이력 등록 (해시·결과, 번호 미저장) |
| Query | `Query_W_Dawon_HOM_PLT_LST_010000_000008` | (폐지 2027-01-01, D-65) 플랫폼 로고·QR 저장 파일 조회 (노출 중 플랫폼) |

## 3. 입출력 스펙

- 공통 응답 `{ success, code, message, data }`. 입력 오류 `4000`, 권한 `4030`, 없음 `4040`, 상태 충돌·한도 `4090`(상세 코드 포함)

### 3.1 `GET /api/web/dawon/hom/plt/lst/010000?platformId=` — 홈 초기 정보

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `platformId` | string | N | 영상 필터 (없으면 전체) |
| Response `data.platforms[]` | `platformId`, `platformNm`, `iconNm`, `summaryCn`, `descCn`, `playStoreUrl`, `webUrl`, `videoCnt`, `logoYn`, `qrYn` |  |  | `logoYn`·`qrYn`: 저장 파일이 실제로 있으면 `Y` (저장 폴더 위치는 응답하지 않음) |
| `data.videos[]` | `videoId`, `platformId`, `platformNm`, `youtubeVideoId`, `videoTitle`, `durationSec` |  |  |  |
| `data.notices[]` | `homNoticeId`, `noticeTitle`, `pinYn`, `postStartDt` |  |  |  |
| `data` | `smsEnabledYn` | string |  | 문자 받기 바 표시 여부 |

**처리 순서 (Service)**
1. `_000001`·`_000002`·`_000003` (트랜잭션 없음)
2. 플랫폼별 로고·QR 저장 파일 확인(`common/storage.js`, `STORAGE_ROOT` 안의 이미지 파일만) → `logoYn`·`qrYn`

### 3.2 `POST /api/web/dawon/hom/plt/lst/010000/sms` — 앱 링크 문자 받기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformId` | string | Y | 노출 중인 플랫폼 |
|  | `mobile` | string | Y | 본인 휴대전화, 국내 `010` 11자리만. **요청 본문으로만**(URL 금지) |
|  | `agreeYn` | string | Y | `Y`만 허용 (수신 동의) |
|  | `botToken` | string | Y | Cloudflare Turnstile 토큰 |
| Response `data` | `sendStsCd` | string |  | `SENT` / `FAILED` |
| 오류 | `4090` + 상세 `SMS_DISABLED` / `SMS_LIMIT` / `BOT_BLOCKED` |  |  | 차단 시에도 이력은 `BLOCKED`로 남김 |

**처리 순서 (Service)**
1. 입력 검증(Route): `platformId` 형식(`HP` + 8자리), 휴대전화 `010` 11자리(공백·`-` 제거), `agreeYn='Y'`, `botToken` (아니면 `4000`)
2. `.env` `HOM_SMS_ENABLED`가 `false`면 `4090` + `SMS_DISABLED` (법무 확인 전 기본값, **이력 없음**). 화면은 문자 받기 바를 비활성으로 표시
3. `_000006` 플랫폼 확인 (노출·Google Play 주소 없으면 `4040`) — 차단 이력도 플랫폼ID(FK)가 필요하므로 봇·한도 확인보다 먼저 함
4. `common/crypto.js`로 `MOBILE_HASH`·`REQ_IP_HASH` 계산 — 번호 원문은 이 요청 안에서만 쓰고 버림
5. 공통 인프라 `common/botGuard.js`(Turnstile)로 봇 확인, 실패·키 미등록 시 `BLOCKED`/`BOT` + `4090` + `BOT_BLOCKED`
6. `_000004` 번호별 당일 3회(실제 발송 `SENT`·`FAILED`만 셈), `_000005` IP별 당일 20회·1분 5회(차단 포함 전체 요청) 확인 (초과 시 `BLOCKED`/`LIMIT_MOBILE`·`LIMIT_IP`, `4090` + `SMS_LIMIT`)
7. 공통 어댑터 `common/sms/smsSender.js`(알리고)로 1건 발송. 문구(임시, **법무 확인 후 확정**): `[공간다원] {플랫폼명} 앱 설치 {Google Play 주소}`
8. `_000007` 이력 등록(`SENT`/`FAILED`(`PROVIDER`)/`BLOCKED`, `CHANNEL_CD='WEB'`, 해시만, 등록자 `SYSTEM`) — `HOM_SMS_LOG_ID`는 같은 트랜잭션에서 `common/idGenerator.js` 채번. 로그·이력에 번호 원문 금지

### 3.3 `GET /api/web/dawon/hom/plt/lst/010000/logo?platformId=` · `GET …/qr?platformId=` — 플랫폼 로고·QR 이미지 (폐지 2027-01-01, D-65 — 공통 경로 `/api/common/dawon/platform/{PLATFORM_ID}/{logo|qr}`)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `platformId` | string | Y | 노출 중인 플랫폼 |
| Response | 이미지 파일 | binary |  | `Content-Type` = 확장자별(png·jpg·jpeg·webp·svg), `Cache-Control: public, max-age=300`, `X-Content-Type-Options: nosniff`, svg 스크립트 차단 CSP |
| 오류 | `4040` |  |  | 플랫폼·저장 파일이 없을 때 (JSON 공통 응답) |

**처리 순서 (Service)**
1. `_000008` 노출 플랫폼의 로고(`LOGO_SAVE_PATH`·`LOGO_SAVE_FILE_NM`) 또는 QR(`QR_SAVE_PATH`·`QR_SAVE_FILE_NM`) 저장 파일 조회
2. 공통 인프라 `common/storage.js`로 경로 확인 — `.env` `STORAGE_ROOT` 안, 허용 확장자, 실제 파일일 때만 전달 (아니면 `4040`)

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_HOM_PLATFORM` | SELECT | 노출 플랫폼·로고·QR 파일 (`_000001`·`_000006`·`_000008`, 로고 저장 파일 `LOGO_SAVE_PATH`·`LOGO_SAVE_FILE_NM`(D-28), QR 저장 파일 `QR_SAVE_PATH`·`QR_SAVE_FILE_NM`(D-27) 포함) |
| `TB_HOM_VIDEO` | SELECT | 노출 영상 |
| `TB_HOM_NOTICE` | SELECT | `NOTICE_TARGET_CD='ALL'` |
| `TB_HOM_SMS_LOG` | SELECT, INSERT | 해시만 저장 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓을 쓰지 않습니다(공개 화면, 5분 캐시).

### 5.2 R2

- R2 처리 없음. 로고는 플랫폼별 폴더 저장 파일 우선·없으면 Tabler 아이콘 이름(D-28), QR은 저장 파일 우선·없으면 화면에서 생성(D-27, R2 아님 — 저장 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`), 영상은 유튜브 임베드

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 일반 사용자 화면 최초 작성 (공간다원 홈페이지, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_HOM_PLT_LST_010000` → `W_Dawon_HOM_PLT_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 QR 저장 파일(D-27): `TB_HOM_PLATFORM` QR 컬럼 4개(`QR_SAVE_PATH`·`QR_ORG_FILE_NM`·`QR_FILE_EXT`·`QR_SAVE_FILE_NM`) 반영, QR 표시 규칙 변경 (API·Query 순번 변경 없음) | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 로고 저장 파일(D-28): `TB_HOM_PLATFORM` 로고 컬럼 4개(`LOGO_SAVE_PATH`·`LOGO_ORG_FILE_NM`·`LOGO_FILE_EXT`·`LOGO_SAVE_FILE_NM`) 반영, 로고 표시 규칙 추가 (API·Query 순번 변경 없음) | Claude Code |
| 2026-12-21 | 수정 | Backend 개발: Route·Service·Query 작성, 로고·QR 이미지 API(§3.3) 추가 — Query `_000008` 신규, 응답 `logoYn`·`qrYn` 추가, 문자 받기 처리 순서 정리(플랫폼 확인을 봇·한도 확인 앞으로, 발송 중지 시 이력 없음, 한도 계산 기준 명시) | Claude Code |
| 2026-12-21 | 수정 | Frontend 개발: 화면·스타일·API 파일 작성, 라우터 `/`·화면 경로 연결. 히어로 QR은 문자 받기와 같은 선택 플랫폼(기본: 앱이 있는 첫 플랫폼), 영상은 첫 조회 결과를 화면에서 거름(칩마다 재조회 안 함), 유튜브 플레이어는 누르면 불러옴(`youtube-nocookie.com`, 썸네일 `i.ytimg.com`), 아이콘은 화면 대응표 5종 + 기본 아이콘, 시안의 "새 플랫폼 자리"·"영상 더 보기"는 제외, 헤더 `#` 메뉴 이동 처리 | Claude Code |
| 2026-12-21 | 수정 | 화면 상단 변경: 히어로(라벨·제목·소개·버튼) 삭제 → 앱 링크 문자 받기 바 + Google Play QR 카드 한 줄 배치, 발송 중지 시 바를 숨기지 않고 비활성 표시(A안), 플랫폼 선택 목록을 노출 플랫폼 전체로, QR 카드의 "Google Play에서 보기" 링크 삭제 (API 변경 없음) | Claude Code |
| 2026-12-25 | 수정 | 공간톡 상황 심볼 적용(D-30, `DESIGN_SYSTEM.md` §5.2): "준비 중인 영상·플랫폼" 빈 상태를 무화면 심볼(`symbol="noScreen"`)로 — Frontend만, 신규 채번 없음 | Claude Code |
| 2027-01-01 | 수정 | D-65: 플랫폼 카드에 "자세히 보기", 공지 내용 펼침(`notices[].noticeCn`), `platforms[].imgVer` 추가. 로고·QR은 공통 경로로 옮김(API 2개·Query `_000008` 폐지). `?platformId=`로 문자 받기 플랫폼 지정 | Claude Code |
