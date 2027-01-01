# A_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> APP 화면 · 대응 WEB 일반 사용자 `W_Dawon_MBR_PRF_UPD_040000` · 대응 관리자 `W_Dawon_MBR_PRF_UPD_540000`
> 상태: 설계(MD) — 코드는 `App/Dawon` 골격을 만든 뒤 작성합니다. 업무 규칙은 WEB 일반 사용자 문서와 같습니다.

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | APP / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 회원 정보(`PRF`) > 수정(`UPD`) |
| 일련번호 | `040000` (Root 04) |
| 상위 화면 | 없음 |
| 진입 | APP 하단 탭 "친구" 상단 내 프로필 → "내 정보" |
| 화면 경로 | `/android/dawon/mbr/prf/upd/040000` |
| 접근 권한 | `requireAuth` + `requirePgmAuth` (일반 회원·직원·플랫폼 거래처 모두 기본 허용). 본인 정보만 |
| 근거 | `docs/Design/README.md` D-34 |
| 목적 | 기본 대화명, 회원상세구분(없음 / 판매점(도매점) / 구매점(소매점) / 배송사), 사업자 정보 관리. 사업자등록증 사진을 찍거나 골라 올리면(동의 시) AI가 항목을 읽어 채움 |

**화면 구성** (390×844 기준 한 열)
- 기본 정보 카드(이름·마스킹 이메일·휴대전화 읽기 전용, 기본 대화명)
- 회원상세구분 4칸 버튼 + 확인 상태 칩
- 사업자 정보 카드: "사업자등록증 촬영·선택"(카메라·사진첩·파일), AI 읽기 동의 체크, 입력 칸 6개(필수 5개)
- 하단 고정 "저장" 기본 버튼(높이 48)
- 동작 규칙(필수 항목·확인 상태·없음으로 변경·AI 추출·배송 권한)은 `docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md` §1과 같습니다

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `A_Dawon_MBR_PRF_UPD_040000` | `App/Dawon/android/frontend/src/pages/mbr/A_Dawon_MBR_PRF_UPD_040000.tsx` (예정), `App/Dawon/android/frontend/src/api/A_Dawon_MBR_PRF_UPD_040000.api.ts` (예정) |
| BE | `A_Dawon_MBR_PRF_UPD_040000` | – |
| Route | `Route_A_Dawon_MBR_PRF_UPD_040000` | `App/Dawon/android/router/mbr/Route_A_Dawon_MBR_PRF_UPD_040000.js` (예정) |
| REST API | `RestApi_A_Dawon_MBR_PRF_UPD_040000` | `App/Dawon/android/restAPI/mbr/RestApi_A_Dawon_MBR_PRF_UPD_040000.js` |
| Service | `Service_A_Dawon_MBR_PRF_UPD_040000` | `App/Dawon/android/service/mbr/Service_A_Dawon_MBR_PRF_UPD_040000.js` (예정) |
| Query | `Query_A_Dawon_MBR_PRF_UPD_040000_000001` | 내 정보 (이름·대화명·연락처 암호문·회원상세구분·사업자 항목·확인 상태·등록증) |
| Query | `Query_A_Dawon_MBR_PRF_UPD_040000_000002` | 내 행 잠금 조회 (FOR UPDATE) |
| Query | `Query_A_Dawon_MBR_PRF_UPD_040000_000003` | 대화명·회원상세구분·사업자 정보·확인 상태 갱신 |
| Query | `Query_A_Dawon_MBR_PRF_UPD_040000_000004` | 사업자등록증 파일 정보 갱신 (사업자 회원이면 확인 대기) |
| Query | `Query_A_Dawon_MBR_PRF_UPD_040000_000005` | 사업자등록증 파일 정보 지우기 |
| Query | `Query_A_Dawon_MBR_PRF_UPD_040000_000006` | 직원 관리자 목록 (확인 요청 알림 대상) |
| Query | `Query_A_Dawon_MBR_PRF_UPD_040000_000007` | 확인 요청 알림 등록 |

## 3. 입출력 스펙

| Method | 경로 | 기능 |
|---|---|---|
| GET | `/api/android/dawon/mbr/prf/upd/040000` | 내 정보 |
| PUT | `/api/android/dawon/mbr/prf/upd/040000` | 저장 |
| POST | `/api/android/dawon/mbr/prf/upd/040000/file` | 사업자등록증 올리기 (multipart `file`, `aiAgreeYn`) |
| GET | `/api/android/dawon/mbr/prf/upd/040000/file` | 내 사업자등록증 보기 |

요청·응답·오류 코드는 WEB 문서 §3.1~3.4와 같습니다(격리 원칙상 BE는 따로 둡니다).

### 3.99 개발 결과 (2027-01-02, 9-4단계) — 위 내용과 다르면 이것이 기준

- **화면**: 보기 화면에서 고칠 것을 누르면 그것만 고칩니다. 대화명은 한 칸 화면, 사업자 정보는 4단계(회원 구분 → 사업자등록증 → 사업자 → 주소)입니다. 등록증은 찍거나 고르거나 파일(PDF)로 올리고, 고르면 바로 저장됩니다. AI 읽기는 서버에 키가 있을 때만 동의 칸이 보입니다. "없음"으로 바꾸면 한 번 더 물은 뒤 지웁니다. 응답에 구분 목록 `bizTypes`와 확인 상태 이름 `bizVerifyStsNm`을 더했고, 오류 문구는 공통 메시지(`MBR_E_0034`·`0035`)를 씁니다.
- **서버**: 입출력과 업무 규칙은 대응 WEB `W_Dawon_MBR_PRF_UPD_040000`와 같습니다(같은 통합 시험을 앱 주소로 한 번 더 실행). API 4개: `GET /` · `PUT /` · `POST /file` · `GET /file`
- 알림의 이동 화면(`LINK_PGM_ID`)은 WEB ID(`W_…`)로 저장하고, 앱이 앞글자를 바꿔 엽니다.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, UPDATE | 대화명·회원상세구분·사업자 항목·확인 상태·등록증 정보 (D-34) |
| `TB_NOTICE_MSG` | INSERT | 직원 관리자 확인 요청 알림 |

## 5. 소켓 이벤트 / R2 처리

- 소켓 없음. 사업자등록증은 저장소 밖 폴더(`C:\GongGanDaWon_Storage\gonggandawon\Member\Biz\{USER_ID}`)에 둡니다.

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-25 | 신규 | D-34: APP 회원 정보·사업자 정보 화면 채번·거래별 MD 작성 (코드는 `App/Dawon` 골격 뒤) | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 개발할 때 배송·업체·거래처 부분은 만들지 않음 (문서만) | Claude Code |
| 2027-01-01 | 수정 | 앱을 안드로이드와 iOS로 분리(D-72): 이 ID는 안드로이드 전용. 폴더 `App/Dawon/android/{frontend,backend,router,restAPI,service,Query}`, API `/api/android/`, REST API 파일 추가, 문서 위치 `docs/App/Dawon/android/`. 대응 iOS `I_Dawon_MBR_PRF_UPD_040000` | Claude Code |
| 2027-01-02 | 수정 | 안드로이드 화면과 서버 개발(D-72, 9-4단계). Query 목록을 실제 구현에 맞춤 | Claude Code |
