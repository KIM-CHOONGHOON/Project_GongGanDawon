# W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인)

> **배송 분리 (2027-01-01, D-53)** — 이 문서의 배송·배송업체·거래처 내용(거래처 방·업체 공지방·배송 탭·약속어·소속 수락 포함)은 더 이상 쓰지 않습니다. 기록으로만 남깁니다.

> WEB 관리자 화면 · 대응 WEB 일반 사용자 `W_Dawon_MBR_PRF_UPD_040000` (회원 정보·사업자 정보)

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / 관리자 (`PGM_AREA_CD = ADMIN`) |
| 분류 | 회원(`MBR`) > 회원 정보(`PRF`) > 수정(`UPD`) |
| 일련번호 | `540000` (Root 54 = 일반 사용자 Root 04 + 50) |
| 상위 화면 | 없음 |
| 진입 | 직원 메뉴 `WebAdminLayout` 사이드바 "회원 관리 → 그룹·회원 → 사업자 정보 확인" (`layouts/staffMenu.js`), 확인 요청 알림 |
| 화면 경로 | `/web/admin/dawon/mbr/prf/upd/540000` |
| 접근 권한 | `requireAuth` + `requireAdmin`(`USER_ROLE_CD='ADMIN'` + `USER_TYPE_CD='STAFF'`) + `requirePgmAuth` (화면 권한 `TB_PGM_AUTH`는 `STAFF`만) |
| 근거 | `docs/Design/README.md` D-34 |
| 목적 | 판매점·구매점·배송사로 저장한 회원의 사업자 정보와 사업자등록증을 보고 **확인 완료 / 반려**. 확인된 회원만 대화방에서 배송(주문) 등록·취소를 할 수 있음 |

**화면 구성** (`DESIGN_SYSTEM.md` §7.2)
- 검색 바: 확인 상태(기본 확인 대기), 회원상세구분, 이름·대표자·사업자등록번호 검색어, 검색·초기화
- "확인 대기 n건" 캡션, 표(이름 / 이메일(마스킹) / 회원상세구분 / 사업자등록번호 / 대표자 / 업태·업종 / 등록증 있음·없음 / 상태 칩 / 변경일), 확인 대기 → 반려 → 확인 완료 순·최근 변경 먼저, 페이지네이션 20·50·100
- 이름을 누르면 오른쪽 슬라이드 패널(480px, 왼쪽 위 로고 24px): 사업자 정보, 사업자등록증 미리보기(이미지) 또는 "PDF 열기", 등록증이 없으면 경고, 버튼 "반려"(위험) / "확인 완료"(기본)
- 확인·반려는 사유 입력 모달(`ReasonModal`, 10~500자) — 사유는 대상 회원 알림으로 전달
- 60초마다 목록을 다시 받음(화면이 보일 때만)

**동작 규칙**
- 본인의 사업자 정보는 확인할 수 없습니다(`4030` `SELF`, 다른 직원이 확인).
- "없음" 회원은 확인할 수 없습니다(`4090` `NOT_BIZ`).
- 관리자는 회원의 사업자 정보를 대신 고치지 않습니다(확인·반려만). 회원이 정보를 바꾸면 다시 확인 대기가 됩니다.
- 이메일은 마스킹, 회원번호는 화면에 표시하지 않습니다(행 식별용으로만 응답).
- 업체 관리자가 자기 거래처 회원을 확인하는 기능은 아직 없습니다(공간다원 직원만 확인).

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_MBR_PRF_UPD_540000` | `Web/Dawon/src/pages/admin/mbr/W_Dawon_MBR_PRF_UPD_540000.jsx`, `Web/Dawon/src/api/W_Dawon_MBR_PRF_UPD_540000.api.js` |
| BE | `W_Dawon_MBR_PRF_UPD_540000` | – |
| Route | `Route_W_Dawon_MBR_PRF_UPD_540000` | `backend/src/routes/web/admin/dawon/mbr/Route_W_Dawon_MBR_PRF_UPD_540000.js` |
| Service | `Service_W_Dawon_MBR_PRF_UPD_540000` | `backend/src/services/web/admin/dawon/mbr/Service_W_Dawon_MBR_PRF_UPD_540000.js` |
| Query | `Query_W_Dawon_MBR_PRF_UPD_540000_000001` | 사업자 회원 목록 (확인 상태·구분·검색어, 확인 대기 → 반려 → 확인 완료 순, 페이징) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_540000_000002` | 사업자 회원 건수 + 확인 대기 건수 |
| Query | `Query_W_Dawon_MBR_PRF_UPD_540000_000003` | 대상 회원 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_540000_000004` | 확인·반려 (`BIZ_VERIFY_STS_CD`·`BIZ_VERIFY_DT`·`MOD_USER_ID`) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_540000_000005` | 대상 회원 알림 등록 (결과·사유, `LINK_PGM_ID = W_Dawon_MBR_PRF_UPD_040000`) |
| Query | `Query_W_Dawon_MBR_PRF_UPD_540000_000006` | 사업자등록증 파일 정보 조회 |

## 3. 입출력 스펙

| Method | 경로 (`/api/web/admin/dawon/mbr/prf/upd/540000` 아래) | 기능 | 처리 |
|---|---|---|---|
| GET | `?bizVerifyStsCd=&userBizTypeCd=&keyword=&page=&size=` | 목록 | 검색어는 50자까지(사업자등록번호의 하이픈은 빼고 비교). `_000001`·`_000002` → `{ users[{ userId, userNm, emailMasked, userBizTypeCd, bizRegNo, ceoNm, bizAddr, bizAddrDtl, bizCondNm, bizItemNm, bizVerifyStsCd, bizVerifyDt, bizFileYn, modDt }], totalCnt, waitCnt, page, size }` |
| GET | `/file?userId=` | 사업자등록증 | `_000006` → 파일 그대로(`no-store`), 없으면 `4040` |
| PUT | `/verify` | 확인·반려 | `{ userId, actionCd:'VERIFIED'\|'REJECTED', reasonCn(10~500자) }`. 한 트랜잭션: `_000003` 잠금 → 없는 회원 `4040`, 사업자 아님 `4090` `NOT_BIZ`, 본인 `4030` `SELF` → `_000004` → `_000005` 알림. 응답 `{ userId, bizVerifyStsCd }` |

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_USER` | SELECT, UPDATE | 사업자 항목 조회, `BIZ_VERIFY_STS_CD`·`BIZ_VERIFY_DT` 변경. `PWD_HASH`·`*_HASH`는 조회하지 않음 |
| `TB_NOTICE_MSG` | INSERT | 대상 회원 결과 알림(사유) |

## 5. 소켓 이벤트 / R2 처리

- 관리자 화면은 소켓을 쓰지 않고 60초 폴링합니다. 사업자등록증은 저장소 밖 폴더에서 서버가 읽어 전달합니다(R2 아님).

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-25 | 신규 | D-34: 사업자 정보 확인 관리자 화면 신규 채번·개발 (API 3개, Query 6개) | Claude Code |
| 2027-01-01 | 수정 | 배송 기능 분리(D-53): 배송 주문 권한 안내 문구 삭제. 확인·반려는 그대로 | Claude Code |
| 2027-01-01 | 수정 | 실시간 알림(D-60): 확인·반려 결과를 대상 회원에게 커밋 뒤 `notice:new`로 발신. API·Query 변경 없음 | Claude Code |
