# W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황)

> WEB 관리자 화면 · 대응 일반 사용자 `W_Dawon_HOM_STF_DSH_030000` · 대응 APP `A_Dawon_HOM_STF_DSH_030000`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **관리자** (`PGM_AREA_CD = ADMIN`) |
| 분류 | 홈페이지(`HOM`) > 직원 전용(`STF`) > 대시보드(`DSH`) |
| 일련번호 | `530000` (Root 53 / Child 00 — 일반 사용자 Root + 50) |
| 대응 일반 사용자 | `W_Dawon_HOM_STF_DSH_030000` |
| 상위 화면 | – |
| 진입 | 사이드바 "홈페이지 관리 > 문자 발송" |
| 화면 경로 | `/web/admin/dawon/hom/stf/dsh/530000` |
| 접근 권한 | `requireAuth` + `requireAdmin` + `requirePgmAuth` (`USER_ROLE_CD = 'ADMIN'` 그리고 `USER_TYPE_CD = 'STAFF'`) |
| 근거 설계서 | `docs/Design/12_GONGGAN_HOMEPAGE.md` §6 (결정 D-25), `PROJECT_GUIDE.md` §8.1 |
| 목적 | 홈페이지 앱 링크 문자의 발송·실패·차단 현황을 기간·플랫폼별로 보고, 반복 요청(악용 의심)을 확인 |

**화면 구성 (관리자 공통 레이아웃: 사이드바 240px + 상단 바 + 검색 바 + 표 + 페이지네이션)**

| 영역 | 구성 |
|---|---|
| 검색 바 | 기간(기본 최근 30일), 플랫폼, 결과(SENT / FAILED / BLOCKED), 채널 |
| KPI 카드 | 발송(`#10B981` 상단 바) · 실패(`#FF5A5F`) · 차단(`#D99B52`) |
| 차트 | 일자별 발송·실패·차단 (상태 색상만, 격자 `#F0E4D4`) |
| 표 1 | 실패·차단 사유별 건수 |
| 표 2 | 반복 요청 출처 상위 20 (IP 해시 앞 8자리 · 건수 · 차단 수) |
| 표 3 | 발송 목록 (일시 · 플랫폼 · 채널 · 결과 · 사유) — 번호 없음 |

**동작 규칙**
- 휴대전화 번호는 저장하지 않으므로 화면에도 나오지 않습니다. 해시도 응답에 넣지 않고, 출처 구분은 IP 해시 앞 8자리만 씁니다.
- 발송 중지·재개는 `.env` `HOM_SMS_ENABLED`(운영자 배포 설정)로 하며, 이 화면은 조회만 합니다. 현재 상태(`smsEnabledYn`)는 표시합니다.
- 대화방·업체 채널에 입장하지 않고, 화면이 보일 때 60초 폴링으로 갱신합니다.
- 회원번호(`USER_ID`)는 화면에 표시하지 않습니다. 수정자는 이름만 표시합니다.
- 사이드바 "홈페이지 관리"(플랫폼 / 영상 / 공지 / 문자 발송) 메뉴는 공통 인프라 `WebAdminLayout` 메뉴 설정에 추가합니다.

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_HOM_STF_DSH_530000` | `Web/Dawon/src/pages/admin/hom/W_Dawon_HOM_STF_DSH_530000.jsx` |
| BE | `W_Dawon_HOM_STF_DSH_530000` | – |
| Route | `Route_W_Dawon_HOM_STF_DSH_530000` | `backend/src/routes/web/admin/dawon/hom/Route_W_Dawon_HOM_STF_DSH_530000.js` |
| Service | `Service_W_Dawon_HOM_STF_DSH_530000` | `backend/src/services/web/admin/dawon/hom/Service_W_Dawon_HOM_STF_DSH_530000.js` |
| Query 파일 | `Query_W_Dawon_HOM_STF_DSH_530000` | `backend/src/queries/web/admin/dawon/hom/Query_W_Dawon_HOM_STF_DSH_530000.js` |
| Query | `Query_W_Dawon_HOM_STF_DSH_530000_000001` | 일자·결과별 집계 |
| Query | `Query_W_Dawon_HOM_STF_DSH_530000_000002` | 실패·차단 사유별 건수 |
| Query | `Query_W_Dawon_HOM_STF_DSH_530000_000003` | 반복 요청 출처 상위 20 (2건 이상, IP 해시 앞 8자리) |
| Query | `Query_W_Dawon_HOM_STF_DSH_530000_000004` | 발송 목록 (페이징, 해시 미포함) |
| Query | `Query_W_Dawon_HOM_STF_DSH_530000_000005` | 발송 건수 |
| Query | `Query_W_Dawon_HOM_STF_DSH_530000_000006` | 플랫폼 목록 (검색 조건, 삭제 포함) (2027-01-01 추가) |

## 3. 입출력 스펙

- 공통: `Authorization: Bearer {JWT}` + `requireAdmin` + `requirePgmAuth`, Service에서 `USER_TYPE_CD = 'STAFF'` 재확인(`4030`). 응답 `{ success, code, message, data }`, 입력 오류 `4000`, 중복·상태 충돌 `4090`

### 3.1 `GET /api/web/admin/dawon/hom/stf/dsh/530000?fromDt=&toDt=&platformId=&sendStsCd=&channelCd=` — 발송 현황 집계

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data` | `smsEnabledYn`, `kpi{ sentCnt, failedCnt, blockedCnt }`, `days[]`, `reasons[]`, `sources[]{ ipHashPrefix, reqCnt, blockedCnt }` |  |  |  |

**처리 순서 (Service)**
1. 기간 최대 90일(`4000`) → `_000001`·`_000002`·`_000003`

### 3.2 `GET /api/web/admin/dawon/hom/stf/dsh/530000/logs?fromDt=&toDt=&platformId=&sendStsCd=&channelCd=&page=&size=` — 발송 목록

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.list[]` | `homSmsLogId`, `regDt`, `platformNm`, `channelCd`, `sendStsCd`, `failCd` |  |  |  |
| `data` | `totalCnt` | number |  |  |

**처리 순서 (Service)**
1. `_000004`·`_000005`

### 3.3 개발 반영 (D-65)

**2027-01-01 개발 내용입니다. 위 내용과 다르면 이 절이 우선합니다.** 공통 기준은 `docs/Design/12_GONGGAN_HOMEPAGE.md` §10.

- 결과(`sendStsCd`) 조건은 **발송 목록에만** 적용하고 집계에는 적용하지 않습니다(비율이 맞게 보이도록).
- 집계 응답에 `platforms[]`·`sendStss[]`·`channels[]`, `reasons[]{ sendStsNm, failCd, failNm, cnt }`, `sources[].lastDt`를 더했습니다. 반복 요청은 2건 이상인 곳만.
- 기간은 90일까지(`HOM_E_0015`), 화면이 보일 때 60초마다 갱신합니다. 기록은 1년 뒤 자동 삭제됩니다(D-62).

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_HOM_SMS_LOG` | SELECT | 집계·목록, 해시 미응답 |
| `TB_HOM_PLATFORM` | SELECT | 플랫폼명 |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

- 소켓 이벤트를 보내거나 받지 않습니다(관리자 화면, 폴링). 공개 화면은 5분 캐시로 반영됩니다.

### 5.2 R2

- R2 처리 없음.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-21 | 신규 | WEB 관리자 화면 최초 작성 (대응 일반 사용자 `W_Dawon_HOM_STF_DSH_030000` 기준, 결정 D-25) | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_HOM_STF_DSH_530000` → `W_Dawon_HOM_STF_DSH_530000` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `dawon` 추가, 화면 파일 `Web/Dawon/src/pages/`, 서버 파일 `backend/src/…/dawon/`, 문서 위치 `docs/Web/Dawon/` | Claude Code |
| 2027-01-01 | 수정 | D-65: Frontend·Backend 개발 완료 (API 2개, Query `_000006` 신규) | Claude Code |
