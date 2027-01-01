# W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_MBR_PRF_UPD_040000` · 대응 관리자 `W_Dawon_MBR_PRF_UPD_540000` (사업자 정보 확인)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 일반 사용자 (`PGM_AREA_CD = USER`) |
| 분류 | 회원(`MBR`) > 회원 정보(`PRF`) > 수정(`UPD`) |
| 일련번호 | `040000` (Root 04) |
| 상위 화면 | 없음 |
| 진입 | 헤더(`WebUserLayout`)·직원 상단 바(`WebAdminLayout`)의 "내 정보" 링크 |
| 화면 경로 | `/web/dawon/mbr/prf/upd/040000` |
| 접근 권한 | `requireAuth` + `requirePgmAuth` (일반 회원·직원·플랫폼 거래처 모두 기본 허용). 본인 정보만 — 회원ID는 토큰에서 |
| 근거 | `docs/Design/README.md` D-34 |
| 목적 | 기본 대화명과 **회원상세구분**(없음 / 판매점 / 구매점 / 배송사)·**사업자 정보**(사업자등록번호·대표자·업장 주소·업태·업종)를 관리. 사업자등록증을 올리면(회원 동의 시) AI가 항목을 읽어 칸을 채움. 공간다원 직원이 확인하면 대화방에서 배송(주문) 등록·취소를 할 수 있음 |

**화면 구성** (`Web/Dawon` 본문 최대 폭, 카드 3장)
- 기본 정보: 이름·이메일(마스킹)·휴대전화(마스킹)는 읽기 전용, 기본 대화명(1~20자, 모든 대화방)
- 회원상세구분: 4개 버튼(선택 `#D99B52`), 구분 설명, 확인 상태 칩(확인 대기 `#3D2B1F` 10% / 확인 완료 `#10B981` 10% / 반려 `#FF5A5F` 10%), 반려·"없음"으로 바꿀 때 안내(`#FF5A5F`)
- 사업자 정보("없음"이 아닐 때만): 사업자등록증 올리기·바꾸기(이미지 png·jpg·webp, PDF, 10MB) · 올린 파일 보기(새 창) · "AI로 항목 자동 읽기" 동의 체크(외부 AI 전송 안내, 키가 없으면 끔) · 입력 칸 6개(필수 5개 `*`, 빠진 칸은 빨간 테두리) · 변경 시 다시 확인 대기 안내
- 저장 버튼, 결과 문구(성공 `#10B981`, 오류 `#FF5A5F`)
- 로그인 전: 공통 `EmptyState` "로그인이 필요합니다" + 로그인 버튼

**동작 규칙**
| 항목 | 규칙 |
|---|---|
| 회원상세구분 | 코드 `USER_BIZ_TYPE`: `NONE` 없음 / `SELLER` 판매점 = **도매점**(출발) / `BUYER` 구매점 = **소매점**(도착) / `CARRIER` 배송사 |
| 필수 항목 | "없음" 외에는 사업자등록번호(숫자 10자리 + 체크 숫자 검증)·대표자·업장 주소·업태·업종 필수(`4000` `BIZ_REQUIRED` + `fields[]`, 번호 오류 `BIZ_REG_NO`). 상세 주소는 선택 |
| 확인 상태 | 코드 `BIZ_VERIFY_STS`: `WAIT` 확인 대기 / `VERIFIED` 확인 완료 / `REJECTED` 반려. 구분·번호·대표자·주소·업태·업종이 바뀌면 `WAIT`로 되돌리고 확인 일시를 지우며 직원 관리자에게 알림. 상세 주소·대화명만 바꾸면 상태 유지 |
| 없음으로 변경 | 사업자 항목·확인 상태·올린 등록증을 모두 지움(파일도 삭제) |
| 사업자등록증 | 서버가 파일 내용으로 형식 확인(png·jpg·webp·pdf, 아니면 `4000` `BAD_FILE_TYPE`), 저장소 밖 `C:\GongGanDaWon_Storage\gonggandawon\Member\Biz\{USER_ID}\{USER_ID}_BIZ.{확장자}`(`common/storage.js`)에 하나만 보관. 사업자 회원이 바꾸면 `WAIT` |
| AI 추출 | 공통 인프라 `backend/src/common/ai/bizDocParser.js`(Claude API 구조화 출력, 모델 `BIZ_DOC_PARSER_MODEL` → `DLV_PARSER_MODEL` → `claude-opus-5-5`). 회원이 동의(`aiAgreeYn='Y'`)했을 때만 보내고, 요청·응답 내용은 로그에 남기지 않음. 결과는 **화면 칸만 채우고 저장하지 않음** — 회원이 확인 후 저장. `ANTHROPIC_API_KEY`가 없으면 `NOT_CONFIGURED`(직접 입력) |
| 배송 권한 | 확인 완료(`VERIFIED`)일 때만: 판매점·구매점은 같은 사업자등록번호의 도매점·소매점 거래처로, 배송사는 같은 사업자등록번호의 배송업체 대화방에서 사장·관리자와 같은 권한으로 배송 등록·취소(`W_Dawon_CHT_ROM_DTL_020000` §3.7) |

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_PRF_UPD_040000` | `Web/Dawon/src/pages/user/mbr/W_Dawon_MBR_PRF_UPD_040000.jsx` (+ `.module.css`), `Web/Dawon/src/api/W_Dawon_MBR_PRF_UPD_040000.api.js` |
| BE | `W_Dawon_MBR_PRF_UPD_040000` | – |
| Route | `Route_W_Dawon_MBR_PRF_UPD_040000` | `backend/src/routes/web/user/dawon/mbr/Route_W_Dawon_MBR_PRF_UPD_040000.js` |
| Service | `Service_W_Dawon_MBR_PRF_UPD_040000` | `backend/src/services/web/user/dawon/mbr/Service_W_Dawon_MBR_PRF_UPD_040000.js` |
| Query | `Query_W_Dawon_MBR_PRF_UPD_040000_000001` | 내 정보 (이름·대화명·연락처 암호문·구분·사업자 항목·확인 상태·등록증 정보) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_040000_000002` | 내 행 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_040000_000003` | 대화명·회원상세구분·사업자 정보·확인 상태 갱신 (확인 항목이 바뀌면 확인 일시 지움) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_040000_000004` | 사업자등록증 파일 정보 갱신 (사업자 회원이면 확인 대기) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_040000_000005` | 사업자등록증 파일 정보 지우기 |
| Query | `Query_W_Dawon_MBR_PRF_UPD_040000_000006` | 직원 관리자 목록 (ADMIN·STAFF·ACTIVE, 확인 요청 알림 대상) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_040000_000007` | 확인 요청 알림 등록 (`LINK_PGM_ID = W_Dawon_MBR_PRF_UPD_540000`) |

## 3. 입출력 스펙

### 3.1 `GET /api/web/dawon/mbr/prf/upd/040000` — 내 정보
응답 `data`: `{ userNm, nickNm, emailMasked, mobileMasked, userTypeCd, userBizTypeCd, bizRegNo, ceoNm, bizAddr, bizAddrDtl, bizCondNm, bizItemNm, bizVerifyStsCd, bizVerifyDt, bizFile:{ orgNm, ext } | null, aiExtractYn }`. 이메일·휴대전화는 `common/crypto.js` `maskEncrypted`로만 마스킹해 돌려주고 원문은 응답하지 않습니다.

### 3.2 `PUT /api/web/dawon/mbr/prf/upd/040000` — 저장
요청 `{ nickNm?(0~20자), userBizTypeCd, bizRegNo?(하이픈 허용, 숫자 10자리), ceoNm?(50), bizAddr?(300), bizAddrDtl?(200), bizCondNm?(100), bizItemNm?(100) }`. 한 트랜잭션: `_000002` 잠금 → 값 검사 → `_000003` → (없음이면 `_000005`, 파일 삭제는 커밋 뒤) → (확인 대기로 바뀌면 `_000006` + `_000007` 직원 알림). 응답 = 3.1 + `waitYn`(이번 저장으로 확인 대기가 되었으면 `Y`).

| 코드 | 상세 | 경우 |
|---|---|---|
| `4000` | `BIZ_REQUIRED` | 필수 항목 빠짐 (`data.fields[]`) |
| `4000` | `BIZ_REG_NO` | 사업자등록번호 형식·체크 숫자 오류 |
| `4000` | – | 구분 값 오류, 글자 수 초과 |

### 3.3 `POST /api/web/dawon/mbr/prf/upd/040000/file` — 사업자등록증 올리기
`multipart/form-data`: `file`(10MB, 1개), `aiAgreeYn`(Y/N). 형식 확인(`BAD_FILE_TYPE`) → 저장 → `_000002`·`_000004` → 동의하면 AI 추출. 응답 `{ bizFile:{ orgNm, ext }, bizVerifyStsCd, extract:{ status:'OK'|'SKIPPED'|'NOT_CONFIGURED'|'NOT_CERT'|'REFUSED'|'FAILED', fields:{ bizRegNo, bizNm, ceoNm, bizAddr, bizCondNm, bizItemNm } } }`. 파일 없음 `4000` `NO_FILE`, 저장소 없음 `5000` `NO_STORAGE`.

### 3.4 `GET /api/web/dawon/mbr/prf/upd/040000/file` — 내 사업자등록증 보기
이미지·PDF 파일을 그대로 전달(`Cache-Control: private, no-store`). 없으면 `4040`.

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, UPDATE | `NICK_NM`, `USER_BIZ_TYPE_CD`, `BIZ_REG_NO`, `CEO_NM`, `BIZ_ADDR`, `BIZ_ADDR_DTL`, `BIZ_COND_NM`, `BIZ_ITEM_NM`, `BIZ_VERIFY_STS_CD`, `BIZ_VERIFY_DT`, `BIZ_FILE_SAVE_PATH`, `BIZ_FILE_ORG_NM`, `BIZ_FILE_EXT` (D-34). 이메일·휴대전화는 `*_ENC`만 읽어 마스킹 |
| `TB_NOTICE_MSG` | INSERT | 직원 관리자 확인 요청 알림 |

## 5. 소켓 이벤트 / R2 처리

- 소켓 없음. 사업자등록증은 R2가 아니라 저장소 밖 폴더(`STORAGE_ROOT`)에 둡니다(공개 경로 없음, 본인과 직원 관리자만 API로 조회).

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-25 | 신규 | D-34: 회원 정보·사업자 정보 화면 신규 채번·개발 (API 4개, Query 7개, 공통 인프라 `common/ai/bizDocParser.js`·`common/storage.js` 문서 파일 함수) | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 배송 주문 권한 안내 문구 삭제. 사업자 정보 저장·확인은 그대로 | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 사업자 정보 확인 요청을 직원 관리자에게 커밋 뒤 `notice:new`로 발신. API·Query 변경 없음 | Claude Code |
| 2027-01-01 | 수정 | D-62: 기본 정보에 비밀번호 변경·휴대전화 변경·로그인 기기 관리 버튼 추가 (Frontend만) | Claude Code |
| 2027-01-01 | 수정 | D-70: 맨 아래에 회원 탈퇴 링크(`W_Dawon_MBR_PRF_DEL_040100`) 추가 (Frontend만) | Claude Code |
| 2027-01-02 | 수정 | 사업자등록증의 한글 파일 이름이 깨져 저장되던 문제 수정 (Service만, API·Query 변경 없음). 시험 `test-int/14_my.test.mjs` | Claude Code |
