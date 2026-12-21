# 12. 공간다원 회사·플랫폼 개요와 홈페이지 설계

> 설계 버전 v1.1 · 작성 2026-12-21 · 상태: **거래별 MD 12개·DDL 작성 완료** (결정 D-23·D-25)
> 관련 문서: `13_SYS_AUTH_SITE.md`(회원 구분·화면 권한), `PROJECT_GUIDE.md` §1.0·§8.5, `docs/Program/PROGRAM_LIST.md` §4.11~4.13, `docs/PROMPT_TEMPLATES.md` §4.1

## 1. 회사 개요

| 항목 | 내용 |
|---|---|
| 회사 | **공간다원(GongGanDawon)** — 웹·앱 플랫폼을 직접 개발하고 배포하는 플랫폼 회사 |
| 이 프로젝트 | **공간다원 하나의 제품**(D-29) — 공간다원 홈페이지 + **공간톡**(그룹 대화·일정 공유 기능, 2026-12-21 미어캣에서 이름 변경). `Project_GongGanDawon` 폴더에서 개발(2026-12-21 `Project_Meerkat`에서 이름 변경) |
| 홈페이지 | **공간다원 홈페이지** — 공간다원이 배포한 플랫폼을 홍보하고, Google Play 앱 설치 QR 코드·링크를 제공하며, 앱 설치 링크를 문자로 받을 수 있게 함. 같은 Web 앱(`Web/Dawon`) 안에서 대분류 `HOM`으로 개발 |
| 도메인 | `gonggandawon.kr`(홈페이지), `app.gonggandawon.kr`(로그인 후 화면), `api.gonggandawon.kr`(API) — §5. `meerkat.kr`은 쓰지 않음(D-29) |

## 2. 공간다원 플랫폼 (2026-12-21 기준 5종, 계속 늘어날 수 있음)

| 플랫폼 | 한 줄 소개 | 동작 방식 |
|---|---|---|
| **하늘꽃송이** | 장례 역경매 | 유가족이 장례식장과 장례 방법(무빈소, 3일장, 4일장 등)을 입력하면 장례 업체들이 **역경매**로 장례 비용을 제출하고, 유가족이 업체를 선택합니다. |
| **쓸고딱고** | 청소 청약 | 이용자가 건물 정기청소, 입주청소, 단기임대숙소(숙박 예약 사이트 숙소 등) 청소, 계절 가전 청소를 원하는 일자와 금액으로 올리면 시공사가 **청약**합니다(역경매 아님). 이용자는 시공사의 별점과 댓글을 확인하고 청소 용역을 확정합니다. |
| **버스탐스** | 버스 임대 청약 | 이용자가 출발지·목적지·도착지, 일자, 출발 시간, 일일 버스 임대료를 입력하면 여행 정보가 버스 기사님께 제공되고, 기사님이 **청약**해 여행을 확정합니다. |
| **온암공간갤러리** | 작품 미리 걸기·구매 | 알려지지 않은 화가의 작품을 화풍·작품 종류별로 등록합니다. 구매자는 작품을 걸 위치의 사진을 올려 작품이 어울리는지 미리 확인한 뒤 구매하고, 작가의 작은 소품도 구매할 수 있습니다. |
| **공간톡** | 일정·대화 공유 | 일정을 시·분 단위로 등록하고 팀별·회원별·모임별 단체 대화방에서 실시간으로 공유합니다. 대화방 소속 회원의 일정 실행 여부, 사진·파일 업로드로 업무 효율을 높입니다. |

- 표기: 서비스명은 위 표기를 기준으로 씁니다(요청 원문의 "겔러리"는 표준 표기 "갤러리"로 통일. "미어캣"은 2026-12-21 "공간톡"으로 이름 변경, D-29). 공식 브랜드 표기가 따로 정해지면 이 표와 홈페이지 데이터를 함께 바꿉니다.
- 다른 플랫폼 4종의 기능 개발은 이 프로젝트 범위 밖이며, 홈페이지에서는 **소개·영상·앱 설치 안내**만 합니다.

## 3. 홈페이지 기능

| 기능 | 내용 | 화면 |
|---|---|---|
| 플랫폼 홍보 | 히어로 + 플랫폼 설명 카드(아이콘·이름·한 줄 소개·설명·Google Play 배지) | `*_HOM_PLT_LST_010000` |
| 유튜브 영상 | 플레이어 1개 + 플랫폼 필터 칩 + 영상 목록(재생 중 행 강조) | `*_HOM_PLT_LST_010000`, 상세 `*_HOM_PLT_DTL_010100` |
| 앱 설치 QR·링크 | Google Play 링크와 QR 코드(데스크톱), 모바일은 "Google Play에서 받기" 버튼. QR은 저장 파일(`C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`)을 우선 쓰고, 없으면 Google Play 주소로 화면에서 생성(D-27) | 홈·상세 |
| 앱 링크 문자 받기 | 방문자가 **본인 휴대전화 번호** + 수신 동의 → 알리고(`common/sms/smsSender.js`)로 설치 링크 1건 발송 | 홈·상세 |
| 로그인 | 기존 `*_AUT_LGN_DTL_020000` 사용. 응답의 회원 구분(`userTypeCd`)·허용 화면(`pgmAuth[]`)으로 메뉴 구성 | – |
| 회원 홈 | 로그인한 일반 회원·플랫폼 거래처: 내가 쓰는 플랫폼, 공지 | `*_HOM_MYP_DSH_020000` |
| 직원 전용 홈 | 공간다원 직원(`USER_TYPE_CD='STAFF'`): 운영 현황 KPI, 직원 메뉴(화면 권한·사이트·키·문자 발송 현황) | `*_HOM_STF_DSH_030000` |

### 3.1 확장 원칙 (플랫폼이 늘어나도 화면 구조 유지)

- 플랫폼 칩, 영상 목록, 설명 카드는 모두 **하나의 플랫폼 목록 데이터를 반복해 그립니다**. 플랫폼을 추가하면 데이터 행만 늘고 화면 구조는 바뀌지 않습니다.
- 설명 카드는 `repeat(auto-fill, minmax(240px, 1fr))` 그리드로 자동 줄바꿈하고, 칩이 넘치면 가로 스크롤합니다.
- 플랫폼은 색이 아니라 **아이콘과 이름**으로 구분합니다(고정 7색 규칙).

### 3.2 앱 링크 문자 발송 원칙

| 항목 | 원칙 |
|---|---|
| 대상 | 방문자가 직접 입력한 **본인 번호 1개**. 대량·제3자 발송 없음 |
| 저장 | 번호 원문·암호문은 저장하지 않고, 요청 한도용 `MOBILE_HASH`·`REQ_IP_HASH`와 결과만 이력에 남김 |
| 한도 | 번호당 하루 3회, IP당 하루 20회·1분 5회 (`TB_HOM_SMS_LOG` 해시 건수) + 공통 인프라 `common/botGuard.js`(Cloudflare Turnstile) 봇 확인. 국내 `010` 번호만 |
| 활성화 | `.env` `HOM_SMS_ENABLED`(기본 `false`). 꺼져 있으면 화면은 QR·링크만 표시하고 API는 `4090` + `SMS_DISABLED` |
| 문구 | 앱 설치 링크 안내로 한정. **홍보 문구가 들어가면 정보통신망법상 광고성 정보 전송 규정(사전 동의, "(광고)" 표기, 수신 거부 방법, 야간 발송 제한)이 적용될 수 있어 발송 문구는 법무 확인 후 확정** (미결) |
| 발송 경로 | 공통 어댑터 `common/sms/smsSender.js`(알리고)만 사용, 발신번호 사전 등록 |

## 4. 화면 ID (채번 완료, 2026-12-21)

대분류 `HOM`(공간다원 홈페이지), 중분류 `PLT`(플랫폼 소개)·`MYP`(회원 홈)·`STF`(직원 전용). 상태: `설계`(거래별 MD 작성 완료), DB `PGM_STS_CD = ACTIVE`. Query 74개(APP 23 · WEB 일반 사용자 23 · WEB 관리자 28).

| 기능 | APP | WEB 일반 사용자 | WEB 관리자 |
|---|---|---|---|
| 공간다원 홈 (플랫폼·영상·앱 링크) | `A_Dawon_HOM_PLT_LST_010000` | `W_Dawon_HOM_PLT_LST_010000` | `W_Dawon_HOM_PLT_LST_510000` 홈페이지 플랫폼 노출 관리 |
| 플랫폼 상세 | `A_Dawon_HOM_PLT_DTL_010100` | `W_Dawon_HOM_PLT_DTL_010100` | `W_Dawon_HOM_PLT_DTL_510100` 플랫폼 영상 관리 |
| 회원 홈 | `A_Dawon_HOM_MYP_DSH_020000` | `W_Dawon_HOM_MYP_DSH_020000` | `W_Dawon_HOM_MYP_DSH_520000` 홈페이지 공지 관리 |
| 직원 전용 홈 | `A_Dawon_HOM_STF_DSH_030000` | `W_Dawon_HOM_STF_DSH_030000` | `W_Dawon_HOM_STF_DSH_530000` 앱 링크 문자 발송 현황 |

| 항목 | 내용 |
|---|---|
| 권한 | 홈·상세: 공개(로그인 전) + 문자 받기 API만 요청 한도 / 회원 홈: `requireAuth` / 직원 전용 홈: `requireAuth` + `requirePgmAuth`(`STAFF`만 허용) / 관리자: `requireAdmin` + 직원 |
| 화면 위치 | WEB: `gonggandawon.kr/` 접속 시 `W_Dawon_HOM_PLT_LST_010000`을 보여 줌(라우터 공통 인프라). APP: 공간다원 앱(`App/Dawon`)의 "공간다원" 메뉴 |
| 초기 화면 권한 | `TB_PGM_AUTH`: 홈·상세·회원 홈은 3개 구분 모두 허용, 직원 전용 홈과 관리자 화면은 `STAFF`만 허용 (`13_SYS_AUTH_SITE.md` §3) |

## 5. 도메인 연결 (결정 D-23)

| 입력 주소 | 동작 |
|---|---|
| `gonggandawon.kr` | 홈페이지 본 주소 |
| `www.gonggandawon.kr` | 301 → `https://gonggandawon.kr` |
| `app.gonggandawon.kr` | 로그인 후 공간톡·일정·관리자 화면 (`Web/Dawon` 같은 빌드) — 이동 대상에서 제외 |
| `api.gonggandawon.kr` | API·Socket.IO — 이동 대상에서 제외 |
| 공통 | HTTP → HTTPS 강제. Cloudflare 리다이렉트 규칙(R2와 같은 계정)으로 처리하고, 실제 DNS·리다이렉트 설정은 운영자가 직접 합니다 |

- `CORS_ORIGIN`(`.env`)에는 `https://gonggandawon.kr`, `https://app.gonggandawon.kr`를 등록합니다.
- 2026-12-21(D-29): `meerkat.kr`·`app.meerkat.kr`·`api.meerkat.kr`는 쓰지 않습니다. 도메인은 `gonggandawon.kr` 하나와 그 하위 도메인만 씁니다.

## 6. 데이터 (2026-12-21 확정, `CREATE_TABLES.sql` 43~46번)

| 테이블 | PK | 용도 |
|---|---|---|
| `TB_HOM_PLATFORM` | `HP` + 8자리 | 플랫폼: 이름(유니크), 아이콘 이름(Tabler, 로고가 없을 때), 로고 저장 파일(플랫폼별 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}`, D-28), 한 줄 소개, 설명, Google Play 주소, QR 저장 파일(저장 폴더 위치·원본 파일명·원본 확장자·저장 파일명, D-27), 웹 주소, 노출 순서·여부. 초기 5행(QR 컬럼은 NULL, 파일 등록 후 입력) |
| `TB_HOM_VIDEO` | `HV` + 10자리 | 플랫폼별 유튜브 영상: 영상 ID, 제목, 길이, 순서, 노출 여부 (재생은 `youtube-nocookie.com` 임베드, API 키 불필요) |
| `TB_HOM_NOTICE` | `HN` + 10자리 | 홈페이지 공지: 대상(전체 / 회원 / 직원), 게시 기간 |
| `TB_HOM_SMS_LOG` | `HS` + 12자리 | 앱 링크 문자 발송 이력: 플랫폼, `MOBILE_HASH`, `REQ_IP_HASH`, 결과 (번호 원문·암호문 미저장) |

## 7. 디자인

- 공간다원 디자인 시스템(`DESIGN_SYSTEM.md`)의 고정 7색과 Pretendard를 그대로 씁니다. 공간다원 고유 브랜드 색을 도입하려면 `DESIGN_SYSTEM.md` 변경 승인이 따로 필요합니다.
- 기본 Web 화면 시안 프롬프트: `docs/PROMPT_TEMPLATES.md` §4.1 (`W_Dawon_HOM_PLT_LST_010000`).

## 8. 미결 사항

| 항목 | 상태 |
|---|---|
| 앱 링크 문자 문구·수신 동의 방식 | 법무 확인 후 확정 |
| App Store 배포 | 미정 (현재 Google Play만) |
| `HOM` 거래별 MD 12개, 테이블 4종 DDL | 2026-12-21 작성 완료 (D-25) |
| 문자 발송 활성화 | `.env` `HOM_SMS_ENABLED=false`로 시작 — 법무 확인 후 `true` |
| 봇 확인 | Cloudflare Turnstile 사이트 등록, `TURNSTILE_SECRET_KEY`(운영자) |
| 공식 브랜드 표기 | 확인 필요 |
| 로고 파일 등록·전달 | 저장 폴더·컬럼 확정(D-28), 초기 5개 플랫폼 폴더 생성 완료. 플랫폼 등록 API가 폴더 생성·`LOGO_SAVE_PATH` 입력, 로고 업로드 API와 이미지 전달 API는 미채번 — 그전에는 파일을 폴더에 두고 SQL로 입력 (2026-12-21: 홈 화면 `W_Dawon_HOM_PLT_LST_010000`은 `GET …/logo`·`…/qr` 개발 완료, 나머지 화면은 미정) |
| QR 파일 등록·전달 | 저장 폴더·컬럼 확정(D-27). 관리자 화면(`W_Dawon_HOM_PLT_LST_510000`) QR 업로드 API와 QR 이미지 전달 API는 미채번 — 그전에는 파일을 폴더에 두고 SQL로 컬럼 입력. 운영 서버로 옮기면 `QR_SAVE_PATH` 일괄 변경 필요 (2026-12-21: 홈 화면 `W_Dawon_HOM_PLT_LST_010000`은 `GET …/logo`·`…/qr` 개발 완료, 나머지 화면은 미정) |

## 9. 변경 이력

| 일자 | 버전 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | v1.0 | 최초 작성: 회사·플랫폼 5종, 홈페이지 기능, `HOM` 12개 채번, 도메인 연결(D-23) | Claude Code |
| 2026-12-21 | v1.1 | 거래별 MD 12개·테이블 4종·코드 2그룹·플랫폼 초기 데이터 확정(D-25): 문자 발송 기본 중지, Turnstile 봇 확인, 콘텐츠 편집 사유 면제 | Claude Code |
| 2026-12-21 | v1.2 | QR 저장 파일(D-27): `TB_HOM_PLATFORM` QR 컬럼 4개, 저장 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code`, 저장 파일 우선·없으면 화면 생성 | Claude Code |
| 2026-12-21 | v1.3 | 로고 저장 파일(D-28): `TB_HOM_PLATFORM` 로고 컬럼 4개, 플랫폼별 폴더 `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}`, 로고 우선·없으면 Tabler 아이콘, 플랫폼 로고 이미지 색 예외 | Claude Code |
