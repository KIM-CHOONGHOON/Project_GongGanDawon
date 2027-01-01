# A_Dawon_HOM_PLT_LST_010000 (공간다원 홈)

> APP 화면 · 대응 WEB 일반 사용자 `W_Dawon_HOM_PLT_LST_010000` · 대응 관리자 `W_Dawon_HOM_PLT_LST_510000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 홈페이지(`HOM`) > 플랫폼 소개(`PLT`) > 목록(`LST`) |
| 일련번호 | `010000` (Root 01 / Child 00) |
| 상위 화면 | – |
| 진입 | 공간다원 앱 메뉴 "공간다원" |
| 화면 경로 | `/android/dawon/hom/plt/lst/010000` |
| 접근 권한 | **공개**(로그인 전 가능, `requirePgmAuth` 제외). `POST /sms`만 요청 한도 + 봇 확인. 로그인 상태면 헤더에 이름 표시(토큰만 사용, 추가 조회 없음) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §3·§4·§6 (결정 D-23·D-25), `13_SYS_AUTH_SITE.md` §3 |
| 목적 | 공간다원 플랫폼을 소개하고, 플랫폼별 유튜브 영상을 보여 주며, Google Play QR·링크와 앱 링크 문자 받기를 제공 |

**화면 구성**
- 헤더: 공간다원 로고 · 플랫폼 · 영상 · 앱 다운로드 · 회사 소개 · 로그인(로그인 후 이름·회원 홈·직원이면 "직원 전용" 배지)
- 히어로 + Google Play QR 카드(QR은 저장 파일(`QR_SAVE_PATH` + `QR_SAVE_FILE_NM`, 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`)을 우선 쓰고, 없으면 `PLAY_STORE_URL`로 화면에서 생성(D-27). 저장 파일은 서버가 읽어 전달(전달 API 미채번), APP·모바일은 "Google Play에서 받기" 버튼)
- 앱 링크를 문자로 받기 바: 플랫폼 선택 · 본인 휴대전화 · 수신 동의 · "받기" (발송 중지 상태면 바를 숨기고 QR·링크만)
- 영상 영역: 플랫폼 필터 칩(전체 + 플랫폼 수만큼, 넘치면 가로 스크롤) · 16:9 플레이어(`youtube-nocookie.com`) · 영상 목록(재생 중 행 `#FFF8EE` + 좌측 4px `#D99B52`)
- 플랫폼 설명 카드 그리드(`repeat(auto-fill, minmax(240px, 1fr))`, 플랫폼이 늘면 자동 줄바꿈) · 전체 공지 5건 · 푸터
- 시안: `docs/PROMPT_TEMPLATES.md` §4.1. APP은 1열 배치, 문자 받기는 하단 시트

**동작 규칙**
- 플랫폼·영상·공지는 모두 데이터 행을 반복해 그립니다. 플랫폼을 추가해도 화면 구조는 바꾸지 않습니다.
- 플랫폼은 색이 아니라 아이콘과 이름으로 구분합니다(고정 7색). 아이콘 자리는 로고 저장 파일(`LOGO_SAVE_PATH` + `LOGO_SAVE_FILE_NM`, 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}`)이 있으면 로고 이미지, 없으면 Tabler 아이콘(`ICON_NM`)(D-28). 저장 파일은 서버가 읽어 전달(전달 API 미채번). 로고 이미지 고유 색은 이미지 안에서만 허용
- `GET` 응답은 `Cache-Control: public, max-age=300`(5분). 관리자 변경은 최대 5분 뒤 반영됩니다.
- 영상이 없는 플랫폼을 고르면 공간톡 심볼 + "준비 중인 영상입니다".
- 색상·폰트는 고정 7색과 Pretendard만 씁니다(`DESIGN_SYSTEM.md` §8).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_HOM_PLT_LST_010000` | `App/Dawon/android/frontend/src/pages/hom/A_Dawon_HOM_PLT_LST_010000.tsx` |
| BE | `A_Dawon_HOM_PLT_LST_010000` | – |
| Route | `Route_A_Dawon_HOM_PLT_LST_010000` | `App/Dawon/android/router/hom/Route_A_Dawon_HOM_PLT_LST_010000.js` |
| REST API | `RestApi_A_Dawon_HOM_PLT_LST_010000` | `App/Dawon/android/restAPI/hom/RestApi_A_Dawon_HOM_PLT_LST_010000.js` |
| Service | `Service_A_Dawon_HOM_PLT_LST_010000` | `App/Dawon/android/service/hom/Service_A_Dawon_HOM_PLT_LST_010000.js` |
| Query 파일 | `Query_A_Dawon_HOM_PLT_LST_010000` | `App/Dawon/android/Query/hom/Query_A_Dawon_HOM_PLT_LST_010000.js` |
| Query | `Query_A_Dawon_HOM_PLT_LST_010000_000001` | 노출 플랫폼 목록 (순서, 영상 수) |
| Query | `Query_A_Dawon_HOM_PLT_LST_010000_000002` | 노출 영상 목록 (플랫폼 필터, 순서) |
| Query | `Query_A_Dawon_HOM_PLT_LST_010000_000003` | 전체 대상 공지 (게시 중, 고정 우선 최근 5건) |
| Query | `Query_A_Dawon_HOM_PLT_LST_010000_000004` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 번호별 당일 문자 건수 (MOBILE_HASH) |
| Query | `Query_A_Dawon_HOM_PLT_LST_010000_000005` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) IP별 당일·1분 문자 건수 (REQ_IP_HASH) |
| Query | `Query_A_Dawon_HOM_PLT_LST_010000_000006` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 문자 대상 플랫폼 확인 (노출·Google Play 주소) |
| Query | `Query_A_Dawon_HOM_PLT_LST_010000_000007` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 문자 발송 이력 등록 (해시·결과, 번호 미저장) |

## 3. 입출력 스펙

- 공통 응답 `{ success, code, message, data }`. 입력 오류 `4000`, 권한 `4030`, 없음 `4040`, 상태 충돌·한도 `4090`(상세 코드 포함)

### 3.1 `GET /api/android/dawon/hom/plt/lst/010000?platformId=` — 홈 초기 정보

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `platformId` | string | N | 영상 필터 (없으면 전체) |
| Response `data.platforms[]` | `platformId`, `platformNm`, `iconNm`, `summaryCn`, `descCn`, `playStoreUrl`, `webUrl`, `videoCnt` |  |  |  |
| `data.videos[]` | `videoId`, `platformId`, `platformNm`, `youtubeVideoId`, `videoTitle`, `durationSec` |  |  |  |
| `data.notices[]` | `homNoticeId`, `noticeTitle`, `pinYn`, `postStartDt` |  |  |  |
| `data` | `smsEnabledYn` | string |  | 문자 받기 바 표시 여부 |

**처리 순서 (Service)**
1. `_000001`·`_000002`·`_000003` (트랜잭션 없음)

### 3.2 `POST /api/android/dawon/hom/plt/lst/010000/sms` — 앱 링크 문자 받기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `platformId` | string | Y | 노출 중인 플랫폼 |
|  | `mobile` | string | Y | 본인 휴대전화, 국내 `010` 11자리만. **요청 본문으로만**(URL 금지) |
|  | `agreeYn` | string | Y | `Y`만 허용 (수신 동의) |
|  | `botToken` | string | Y | Cloudflare Turnstile 토큰 |
| Response `data` | `sendStsCd` | string |  | `SENT` / `FAILED` |
| 오류 | `4090` + 상세 `SMS_DISABLED` / `SMS_LIMIT` / `BOT_BLOCKED` |  |  | 차단 시에도 이력은 `BLOCKED`로 남김 |

**처리 순서 (Service)**
1. `.env` `HOM_SMS_ENABLED`가 `false`면 `4090` + `SMS_DISABLED` (법무 확인 전 기본값). 화면은 QR·링크만 보여 줌
2. 입력 검증: `010` 11자리, `agreeYn='Y'` (아니면 `4000`)
3. 공통 인프라 `common/botGuard.js`(Turnstile)로 봇 확인, 실패 시 `BLOCKED`/`BOT`
4. `common/crypto.js`로 `MOBILE_HASH`·`REQ_IP_HASH` 계산 — 번호 원문은 이 요청 안에서만 쓰고 버림
5. `_000004` 번호별 당일 3회, `_000005` IP별 당일 20회·1분 5회 확인 (초과 시 `BLOCKED`/`LIMIT_*`, `4090` + `SMS_LIMIT`)
6. `_000006` 플랫폼 확인 (노출·Google Play 주소 없으면 `4040`)
7. 공통 어댑터 `common/sms/smsSender.js`(알리고)로 1건 발송. 문구(임시, **법무 확인 후 확정**): `[공간다원] {플랫폼명} 앱 설치 {Google Play 주소}`
8. `_000007` 이력 등록(`SENT`/`FAILED`/`BLOCKED`, `CHANNEL_CD`, 해시만) — 로그·이력에 번호 원문 금지

### 3.99 개발 결과 (2027-01-02, 9-4단계) — 위 내용과 다르면 이것이 기준

- **화면**: 로그인 화면의 "공간다원 소개"와 내 정보의 "공간다원 플랫폼"에서 엽니다. 플랫폼 줄 → 영상(플랫폼별로 고르기, 5개까지 보이고 더 보기) → 공지 → 회사 정보 순서로 한 줄씩 보입니다. 로고 파일이 없으면 아이콘을 씁니다. **영상은 휴대전화의 유튜브로 엽니다**(작은 화면 안에 플레이어를 넣지 않음). **앱 링크 문자 받기는 보류**했습니다 — 이미 앱을 쓰고 있어 Google Play를 바로 엽니다. QR도 보이지 않습니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_HOM_PLT_LST_010000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 1개: `GET /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_HOM_PLATFORM` | SELECT | 노출 플랫폼 (로고 저장 파일 `LOGO_SAVE_PATH`·`LOGO_SAVE_FILE_NM`(D-28), QR 저장 파일 `QR_SAVE_PATH`·`QR_SAVE_FILE_NM`(D-27) 포함) |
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
| 2026-12-21 | 신규 | APP 화면 최초 작성 (공간다원 홈페이지, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_HOM_PLT_LST_010000` → `A_Dawon_HOM_PLT_LST_010000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `App/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/App/Dawon/` | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 QR 저장 파일(D-27): `TB_HOM_PLATFORM` QR 컬럼 4개(`QR_SAVE_PATH`·`QR_ORG_FILE_NM`·`QR_FILE_EXT`·`QR_SAVE_FILE_NM`) 반영, QR 표시 규칙 변경 (API·Query 순번 변경 없음) | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 로고 저장 파일(D-28): `TB_HOM_PLATFORM` 로고 컬럼 4개(`LOGO_SAVE_PATH`·`LOGO_ORG_FILE_NM`·`LOGO_FILE_EXT`·`LOGO_SAVE_FILE_NM`) 반영, 로고 표시 규칙 추가 (API·Query 순번 변경 없음) | Claude Code |
| 2027-01-01 | 수정 | D-65: 앱을 개발할 때 `W_Dawon_HOM_PLT_LST_010000`의 D-65 내용과 `12_GONGGAN_HOMEPAGE.md` §10을 따름 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_HOM_PLT_LST_010000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-4단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
