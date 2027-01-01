# A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세)

> APP 화면 · 대응 WEB 일반 사용자 `W_Dawon_HOM_PLT_DTL_010100` · 대응 관리자 `W_Dawon_HOM_PLT_DTL_510100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 홈페이지(`HOM`) > 플랫폼 소개(`PLT`) > 상세(`DTL`) |
| 일련번호 | `010100` (Root 01 / Child 01) |
| 상위 화면 | `A_Dawon_HOM_PLT_LST_010000` |
| 진입 | 공간다원 홈의 플랫폼 카드 "자세히 보기" |
| 화면 경로 | `/android/dawon/hom/plt/dtl/010100` |
| 접근 권한 | **공개**(`requirePgmAuth` 제외). `POST /sms`만 요청 한도 + 봇 확인 |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §3·§4·§6 (결정 D-23·D-25), `13_SYS_AUTH_SITE.md` §3 |
| 목적 | 플랫폼 하나의 설명·영상 전체·앱 설치 방법(QR·링크·문자 받기)을 보여 줌 |

**화면 구성**
- 플랫폼 헤더: 로고 또는 아이콘(로고 저장 파일(`LOGO_SAVE_PATH` + `LOGO_SAVE_FILE_NM`, 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}`)이 있으면 로고 이미지, 없으면 Tabler 아이콘(`ICON_NM`)(D-28). 저장 파일은 서버가 읽어 전달(전달 API 미채번)) · 이름 · 한 줄 소개 · 설명 · "Google Play에서 받기"(기본 버튼) · 웹 주소가 있으면 "웹으로 이용"(보조 버튼)
- QR 카드(데스크톱, QR은 저장 파일(`QR_SAVE_PATH` + `QR_SAVE_FILE_NM`, 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`)을 우선 쓰고, 없으면 `PLAY_STORE_URL`로 화면에서 생성(D-27). 저장 파일은 서버가 읽어 전달(전달 API 미채번)) / 앱 링크 문자 받기(플랫폼 고정)
- 영상: 플레이어 + 이 플랫폼 영상 목록
- 다른 플랫폼 바로가기 칩

**동작 규칙**
- 숨김·삭제된 플랫폼이면 `4040` + "찾을 수 없는 플랫폼입니다" 후 홈으로 이동.
- `GET` 응답은 5분 캐시.
- 색상·폰트는 고정 7색과 Pretendard만 씁니다(`DESIGN_SYSTEM.md` §8).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/android/frontend/src/pages/hom/A_Dawon_HOM_PLT_DTL_010100.tsx` |
| BE | `A_Dawon_HOM_PLT_DTL_010100` | – |
| Route | `Route_A_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/android/router/hom/Route_A_Dawon_HOM_PLT_DTL_010100.js` |
| REST API | `RestApi_A_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/android/restAPI/hom/RestApi_A_Dawon_HOM_PLT_DTL_010100.js` |
| Service | `Service_A_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/android/service/hom/Service_A_Dawon_HOM_PLT_DTL_010100.js` |
| Query 파일 | `Query_A_Dawon_HOM_PLT_DTL_010100` | `App/Dawon/android/Query/hom/Query_A_Dawon_HOM_PLT_DTL_010100.js` |
| Query | `Query_A_Dawon_HOM_PLT_DTL_010100_000001` | 플랫폼 상세 (노출 중) |
| Query | `Query_A_Dawon_HOM_PLT_DTL_010100_000002` | 플랫폼 영상 목록 (노출, 순서) |
| Query | `Query_A_Dawon_HOM_PLT_DTL_010100_000003` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 번호별 당일 문자 건수 (MOBILE_HASH) |
| Query | `Query_A_Dawon_HOM_PLT_DTL_010100_000004` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) IP별 당일·1분 문자 건수 (REQ_IP_HASH) |
| Query | `Query_A_Dawon_HOM_PLT_DTL_010100_000005` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 문자 발송 이력 등록 (해시·결과, 번호 미저장) |
| Query | `Query_A_Dawon_HOM_PLT_DTL_010100_000006` | 다른 플랫폼 (노출, 순서) |

## 3. 입출력 스펙

- 공통 응답 `{ success, code, message, data }`. 입력 오류 `4000`, 권한 `4030`, 없음 `4040`, 상태 충돌·한도 `4090`(상세 코드 포함)

### 3.1 `GET /api/android/dawon/hom/plt/dtl/010100?platformId=` — 플랫폼 상세

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Query | `platformId` | string | Y |  |
| Response `data.platform` | `platformId`, `platformNm`, `iconNm`, `summaryCn`, `descCn`, `playStoreUrl`, `webUrl` |  |  |  |
| `data.videos[]` | `videoId`, `youtubeVideoId`, `videoTitle`, `durationSec` |  |  |  |
| `data` | `smsEnabledYn` | string |  |  |

**처리 순서 (Service)**
1. `_000001` (없으면 `4040`) → `_000002`

### 3.2 `POST /api/android/dawon/hom/plt/dtl/010100/sms` — 앱 링크 문자 받기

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
5. `_000003` 번호별 당일 3회, `_000004` IP별 당일 20회·1분 5회 확인 (초과 시 `BLOCKED`/`LIMIT_*`, `4090` + `SMS_LIMIT`)
6. 플랫폼 확인은 `_000001`을 다시 사용 (노출·Google Play 주소 없으면 `4040`)
7. 공통 어댑터 `common/sms/smsSender.js`(알리고)로 1건 발송. 문구(임시, **법무 확인 후 확정**): `[공간다원] {플랫폼명} 앱 설치 {Google Play 주소}`
8. `_000005` 이력 등록(`SENT`/`FAILED`/`BLOCKED`, `CHANNEL_CD`, 해시만) — 로그·이력에 번호 원문 금지

### 3.99 개발 결과 (2027-01-02, 9-4단계) — 위 내용과 다르면 이것이 기준

- **화면**: 소개와 영상을 보이고, 아래에 "Google Play에서 받기"(주소가 있을 때)와 "웹으로 이용하기"를 고정합니다. https 주소만 엽니다. 다른 플랫폼은 아래 목록에서 바로 바꿔 봅니다. 앱 링크 문자 받기는 보류했습니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_HOM_PLT_DTL_010100`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 1개: `GET /`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_HOM_PLATFORM` | SELECT | 로고 저장 파일(D-28)·QR 저장 파일(D-27) 컬럼 포함 |
| `TB_HOM_VIDEO` | SELECT |  |
| `TB_HOM_SMS_LOG` | SELECT, INSERT | 해시만 저장 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓을 쓰지 않습니다(공개 화면, 5분 캐시).

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | APP 화면 최초 작성 (공간다원 홈페이지, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `APP_HOM_PLT_DTL_010100` → `A_Dawon_HOM_PLT_DTL_010100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `App/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/App/Dawon/` | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 QR 저장 파일(D-27): `TB_HOM_PLATFORM` QR 컬럼 4개(`QR_SAVE_PATH`·`QR_ORG_FILE_NM`·`QR_FILE_EXT`·`QR_SAVE_FILE_NM`) 반영, QR 표시 규칙 변경 (API·Query 순번 변경 없음) | Claude Code |
| 2026-12-21 | 수정 | 플랫폼 로고 저장 파일(D-28): `TB_HOM_PLATFORM` 로고 컬럼 4개(`LOGO_SAVE_PATH`·`LOGO_ORG_FILE_NM`·`LOGO_FILE_EXT`·`LOGO_SAVE_FILE_NM`) 반영, 로고 표시 규칙 추가 (API·Query 순번 변경 없음) | Claude Code |
| 2027-01-01 | 수정 | D-65: 앱을 개발할 때 `W_Dawon_HOM_PLT_DTL_010100`의 D-65 내용과 `12_GONGGAN_HOMEPAGE.md` §10을 따름 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_HOM_PLT_DTL_010100` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-4단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
