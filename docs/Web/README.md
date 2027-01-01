# docs/Web — WEB 채널 거래별 명세

> WEB 화면은 **일반 사용자 영역**과 **관리자 영역**으로 나누어 개발합니다.
> 모든 APP 거래에는 대응하는 WEB 일반 사용자 화면과 WEB 관리자 화면이 있습니다.
> 등록부 원본: `docs/Program/PROGRAM_LIST.md` §3, §4.2, §4.3 / 최종 수정: 2026-12-21 (ID 채번 체계·폴더 변경 D-26, 공간다원 단일 제품·공간톡 통합 D-29)
> 거래별 MD는 모두 `Dawon/` 폴더에 있습니다(제품은 공간다원 하나, D-29): 홈페이지·인증·시스템(`HOM`·`AUT`·`SYS`)과 공간톡 기능(대화 `CHT`·일정 `TSK`·배송 `DLV`·회원 `MBR`). 화면 코드는 React Web 앱 `Web/Dawon` 하나에 둡니다.

## 1. 영역 구분 규칙 (A안 — Root 번호 +50)

| 영역 | Root 범위 | `PGM_AREA_CD` | 화면 경로 | API 경로 | 접근 권한 |
|---|---|---|---|---|---|
| 일반 사용자 | `01` ~ `50` | `USER` | `/web/{제품}/{대}/{중}/{소}/{일련번호}` | `/api/web/{제품}/...` | 로그인 사용자 (관리자 포함) |
| 관리자 | `51` ~ `99` | `ADMIN` | `/web/admin/{제품}/{대}/{중}/{소}/{일련번호}` | `/api/web/admin/{제품}/...` | `TB_USER.USER_ROLE_CD = 'ADMIN'` + 공간다원 직원(`USER_TYPE_CD = 'STAFF'`) |
| 직원 전용 (D-29) | `01` ~ `50` | `STAFF` | 일반 사용자 경로와 같음 | 일반 사용자 경로와 같음 | 공간다원 직원(`USER_TYPE_CD = 'STAFF'`)만 — 화면 권한 `TB_PGM_AUTH`는 `STAFF`에만 허용 |

- `{제품}` = `dawon`(공간다원, 제품 하나 — D-29), 소문자. 예: `/web/admin/dawon/cht/rom/lst/510000`
- 직원 전용 거래·화면(관리자 영역 전체 + `PGM_AREA_CD = 'STAFF'` 화면)의 목록은 `PROGRAM_LIST.md` §4.14에서 따로 관리합니다.

- WEB 일반 사용자 화면은 대응 APP 화면과 **같은 제품·분류·일련번호**를 쓰고 채널만 `A_` → `W_`(iOS는 `I_`, D-72)로 바꿉니다. 예: `A_Dawon_CHT_ROM_LST_010000` → `W_Dawon_CHT_ROM_LST_010000`
- WEB 관리자 화면은 **Root에 50을 더합니다.** 예: `W_Dawon_CHT_ROM_LST_010000` → `W_Dawon_CHT_ROM_LST_510000`, `W_Dawon_CHT_ROM_DTL_020000` → `W_Dawon_CHT_ROM_DTL_520000`
- APP·WEB 일반 사용자·WEB 관리자는 **BE를 공유하지 않습니다**(격리 원칙). 기능이 같아도 ID마다 별도 Route·Service·Query를 둡니다.

## 2. 파일명 규칙

```
Dawon/{FE_ID} ({화면명}).md
예) W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md
    W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md
```

필수 섹션: 1. 화면 개요 / 2. ID 매핑 / 3. 입출력 스펙 / 4. 연관 테이블 / 5. 소켓 이벤트·R2 처리 / 6. 수정·삭제 이력

## 3. WEB 일반 사용자 화면 (8개)

| FE ID | 화면명 | 대응 APP | 문서 | 상태 |
|---|---|---|---|---|
| `W_Dawon_MBR_GRP_LST_010000` | 회원 그룹 목록 | `A_Dawon_MBR_GRP_LST_010000` | [문서](<Dawon/W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md>) | 설계 |
| `W_Dawon_MBR_GRP_REG_010100` | 회원 및 그룹 등록 | `A_Dawon_MBR_GRP_REG_010100` | [문서](<Dawon/W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md>) | 설계 |
| `W_Dawon_CHT_ROM_LST_010000` | 대화방 목록 | `A_Dawon_CHT_ROM_LST_010000` | [문서](<Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md>) | 설계 |
| `W_Dawon_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 | `A_Dawon_CHT_ROM_REG_010100` | [문서](<Dawon/W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md>) | 설계 |
| `W_Dawon_CHT_ROM_DTL_020000` | 실시간 대화방 메인 | `A_Dawon_CHT_ROM_DTL_020000` | [문서](<Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md>) | 설계 |
| `W_Dawon_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 | `A_Dawon_TSK_SHR_REG_010000` | [문서](<Dawon/W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md>) | 설계 |
| `W_Dawon_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 | `A_Dawon_TSK_STS_REG_010200` | [문서](<Dawon/W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md>) | 설계 |
| `W_Dawon_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 | `A_Dawon_TSK_STS_DSH_020000` | [문서](<Dawon/W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md>) | 설계 |

## 4. WEB 관리자 화면 (8개)

| FE ID | 화면명 | 대응 일반 사용자 | 핵심 기능 | 문서 | 상태 |
|---|---|---|---|---|---|
| `W_Dawon_MBR_GRP_LST_510000` | 전체 그룹·회원 관리 목록 | `W_Dawon_MBR_GRP_LST_010000` | 전체 그룹·회원 검색 (개인정보 마스킹) | [문서](<Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md>) | 설계 |
| `W_Dawon_MBR_GRP_REG_510100` | 회원·그룹 대리 및 일괄 등록 | `W_Dawon_MBR_GRP_REG_010100` | 대리·엑셀 일괄 등록, 상태·권한 변경, 그룹 수정 | [문서](<Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md>) | 설계 |
| `W_Dawon_CHT_ROM_LST_510000` | 전체 대화방 목록 | `W_Dawon_CHT_ROM_LST_010000` | 대화방 운영 현황 (본문 비노출) | [문서](<Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md>) | 설계 |
| `W_Dawon_CHT_ROM_REG_510100` | 그룹 공지 대화방 일괄 개설 | `W_Dawon_CHT_ROM_REG_010100` | 그룹별 N:N 공지방 일괄 개설 | [문서](<Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md>) | 설계 |
| `W_Dawon_CHT_ROM_DTL_520000` | 대화방 운영 관리 | `W_Dawon_CHT_ROM_DTL_020000` | 메타정보 조회, 종료·강제 퇴장 | [문서](<Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md>) | 설계 |
| `W_Dawon_TSK_SHR_REG_510000` | 관리자 업무 배정 등록 | `W_Dawon_TSK_SHR_REG_010000` | 담당자별 업무 일괄 배정 | [문서](<Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md>) | 설계 |
| `W_Dawon_TSK_STS_REG_510200` | 업무 상태 이력·증빙 관리 | `W_Dawon_TSK_STS_REG_010200` | 전체 업무·이력 조회, 증빙 삭제 | [문서](<Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md>) | 설계 |
| `W_Dawon_TSK_STS_DSH_520000` | 전체 업무 현황 대시보드 | `W_Dawon_TSK_STS_DSH_020000` | 전체 집계, 주의 대화방·담당자 | [문서](<Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md>) | 설계 |

## 5. 관리자 영역 공통 규칙

| 항목 | 규칙 |
|---|---|
| 권한 검사 | 모든 `/api/web/admin/{제품}/*` 경로는 공통 `requireAdmin` 미들웨어를 적용합니다. JWT의 권한과 DB의 `USER_ROLE_CD`·`USER_STS_CD`를 다시 확인합니다. FE에서도 관리자 메뉴를 숨기지만, 실제 차단은 BE가 합니다. |
| 변경 사유 | 상태·권한 변경, 그룹 제외, 대화방 종료·강제 퇴장, 증빙 삭제는 **사유 10~500자 필수**입니다. 사유는 대상자 알림(`TB_NOTICE_MSG`)으로 남기고, 변경 행의 `MOD_USER_ID`에 관리자ID를 기록합니다. |
| 개인정보 | 휴대전화·이메일은 마스킹해 표시합니다. **대화 메시지 본문은 관리자 화면에서 조회하지 않습니다.** |
| 소켓 | 관리자 화면은 대화방 소켓 채널에 입장하지 않습니다. 실시간 반영이 필요한 화면은 폴링(대시보드 60초)을 씁니다. |
| 레이아웃 | 좌측 사이드바(회원 관리 / 대화방 관리 / 업무 관리 / 현황) + 상단 바(관리자 배지). `DESIGN_SYSTEM.md` §7.2 참조 |
| 자기 보호 | 관리자는 자기 권한을 낮출 수 없고, 마지막 관리자의 권한은 해제할 수 없습니다. |

## 6. 일반 사용자 영역 공통 규칙

| 항목 | 규칙 |
|---|---|
| 기능 | 대응 APP 화면과 입출력·소켓 이벤트가 같습니다. 레이아웃만 PC에 맞춥니다(`DESIGN_SYSTEM.md` §7.1). |
| 실시간 | APP과 같은 소켓 채널(`room:{ROOM_ID}`, `user:{USER_ID}`)을 쓰므로 APP에서 보낸 메시지·상태 변경이 WEB에 바로 반영되고, 반대 방향도 마찬가지입니다. |
| 대화 화면 | 대화방 목록(`010000`)과 대화방 메인(`020000`)은 라우터 중첩 경로로 한 화면에 표시하며, 코드는 import하지 않습니다. |

## 7. 후속 수정 필요 사항 (연관 ID — 별도 수정 요청으로 처리)

| 원인 화면 | 영향 ID | 필요한 수정 |
|---|---|---|
| `W_Dawon_CHT_ROM_DTL_520000` (대화방 종료·강제 퇴장) | `A_Dawon_CHT_ROM_LST_010000`, `A_Dawon_CHT_ROM_DTL_020000`, `W_Dawon_CHT_ROM_LST_010000`, `W_Dawon_CHT_ROM_DTL_020000` | 신규 이벤트 `room:closed`·`room:member-left` 수신 처리, 참여 확인 Query(`_000001`)에 대화방 `DEL_YN='N'` 조건 추가 — **2026-12-20 반영 완료 (F-05·F-06)** |
| `W_Dawon_TSK_STS_REG_510200` (증빙 삭제) | `A_Dawon_TSK_STS_REG_010200`, `W_Dawon_TSK_STS_REG_010200`, 두 DTL 화면 | (선택) `task:file-deleted` 이벤트로 썸네일 즉시 제거 — **2026-12-20 반영 완료 (F-05·F-06)** |
| 공통 인증 | `backend/src/common/auth.js` (공통 인프라) | `requireAdmin` 미들웨어, `INACTIVE` 사용자 차단 |
| 배송·팀 일정·파일 보관 확장 (2026-12-20) | 대화방 메인·업무 등록·상태 등록·현황 화면 | 후속 수정 F-01~F-06 — 2026-12-20 반영 완료 (`docs/Design/09_EXTENSION_ROADMAP.md` §4) |

## 8. 2026-12-20 확장 화면 (거래별 MD 작성 완료)

> **2027-01-01 배송 분리(D-53)**: 아래 `DLV` 24개 화면은 삭제했습니다. 표는 기록용이며 팀 일정(`TSK`) 화면만 유효합니다.

> 설계서: `docs/Design/`. 배송업체 사장·관리자·기사 화면은 **일반 사용자 영역**(업체 역할 권한 `requireCompanyRole`)에 있고, 관리자 영역은 서비스 운영자용입니다.

### 8.1 WEB 일반 사용자 (14개)

| FE ID | 화면명 | 대응 APP | 주 사용자 | 문서 | 상태 |
|---|---|---|---|---|---|
| `W_Dawon_DLV_PRT_LST_010000` | 거래처 목록 | `A_Dawon_DLV_PRT_LST_010000` | 업체 사장·관리자 | [문서](<Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md>) | 삭제 |
| `W_Dawon_DLV_PRT_REG_010100` | 거래처 등록 | `A_Dawon_DLV_PRT_REG_010100` | 업체 사장·관리자 | [문서](<Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md>) | 삭제 |
| `W_Dawon_DLV_DRV_LST_020000` | 기사 목록 | `A_Dawon_DLV_DRV_LST_020000` | 업체 사장·관리자 | [문서](<Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md>) | 삭제 |
| `W_Dawon_DLV_DRV_REG_020100` | 기사 등록 | `A_Dawon_DLV_DRV_REG_020100` | 업체 사장·관리자 | [문서](<Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md>) | 삭제 |
| `W_Dawon_DLV_REQ_LST_030000` | 배송 요청 통합 목록 | `A_Dawon_DLV_REQ_LST_030000` | 업체 사장·관리자 | [문서](<Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md>) | 삭제 |
| `W_Dawon_DLV_REQ_REG_030100` | 배송·반품 요청 등록 | `A_Dawon_DLV_REQ_REG_030100` | 소매점·도매점 (관리자 대리) | [문서](<Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md>) | 삭제 |
| `W_Dawon_DLV_REQ_DTL_030200` | 배송 요청 상세·취소 | `A_Dawon_DLV_REQ_DTL_030200` | 요청자·업체 관리자 | [문서](<Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md>) | 삭제 |
| `W_Dawon_DLV_GRP_MNG_040000` | 배송 묶음 조정·기사 배정 | `A_Dawon_DLV_GRP_MNG_040000` | 업체 사장·관리자 | [문서](<Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md>) | 삭제 |
| `W_Dawon_DLV_STS_DSH_050000` | 당일 실시간 배송 현황 | `A_Dawon_DLV_STS_DSH_050000` | 업체 사장·관리자 | [문서](<Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md>) | 삭제 |
| `W_Dawon_DLV_WRK_LST_060000` | 기사 배차 목록 | `A_Dawon_DLV_WRK_LST_060000` | 기사 | [문서](<Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md>) | 삭제 |
| `W_Dawon_DLV_WRK_REG_060100` | 수거·배송 확인 등록 | `A_Dawon_DLV_WRK_REG_060100` | 기사 | [문서](<Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md>) | 삭제 |
| `W_Dawon_DLV_CMP_REG_070000` | 배송업체 개설·설정 | `A_Dawon_DLV_CMP_REG_070000` | 업체 사장 | [문서](<Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md>) | 삭제 |
| `W_Dawon_TSK_TEM_REG_030000` | 대화방 팀 등록 | `A_Dawon_TSK_TEM_REG_030000` | 대화방 개설자 | [문서](<Dawon/W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md>) | 설계 |
| `W_Dawon_TSK_CAL_LST_040000` | 팀 일정 달력 | `A_Dawon_TSK_CAL_LST_040000` | 대화방 참여자 | [문서](<Dawon/W_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md>) | 설계 |

### 8.2 WEB 관리자 (14개)

| FE ID | 화면명 | 대응 WEB 일반 사용자 | 문서 | 상태 |
|---|---|---|---|---|
| `W_Dawon_DLV_PRT_LST_510000` | 전체 거래처 조회 | `W_Dawon_DLV_PRT_LST_010000` | [문서](<Dawon/W_Dawon_DLV_PRT_LST_510000 (전체 거래처 조회).md>) | 삭제 |
| `W_Dawon_DLV_PRT_REG_510100` | 거래처 정보 정정 | `W_Dawon_DLV_PRT_REG_010100` | [문서](<Dawon/W_Dawon_DLV_PRT_REG_510100 (거래처 정보 정정).md>) | 삭제 |
| `W_Dawon_DLV_DRV_LST_520000` | 전체 기사 조회 | `W_Dawon_DLV_DRV_LST_020000` | [문서](<Dawon/W_Dawon_DLV_DRV_LST_520000 (전체 기사 조회).md>) | 삭제 |
| `W_Dawon_DLV_DRV_REG_520100` | 기사 소속·상태 정정 | `W_Dawon_DLV_DRV_REG_020100` | [문서](<Dawon/W_Dawon_DLV_DRV_REG_520100 (기사 소속·상태 정정).md>) | 삭제 |
| `W_Dawon_DLV_REQ_LST_530000` | 전체 배송 요청 조회 | `W_Dawon_DLV_REQ_LST_030000` | [문서](<Dawon/W_Dawon_DLV_REQ_LST_530000 (전체 배송 요청 조회).md>) | 삭제 |
| `W_Dawon_DLV_REQ_REG_530100` | 배송 요청 장애 대응 대리 등록 | `W_Dawon_DLV_REQ_REG_030100` | [문서](<Dawon/W_Dawon_DLV_REQ_REG_530100 (배송 요청 장애 대응 대리 등록).md>) | 삭제 |
| `W_Dawon_DLV_REQ_DTL_530200` | 배송 요청 이력·강제 취소 | `W_Dawon_DLV_REQ_DTL_030200` | [문서](<Dawon/W_Dawon_DLV_REQ_DTL_530200 (배송 요청 이력·강제 취소).md>) | 삭제 |
| `W_Dawon_DLV_GRP_MNG_540000` | 전체 묶음·배차 현황 | `W_Dawon_DLV_GRP_MNG_040000` | [문서](<Dawon/W_Dawon_DLV_GRP_MNG_540000 (전체 묶음·배차 현황).md>) | 삭제 |
| `W_Dawon_DLV_STS_DSH_550000` | 전체 업체 배송 현황 대시보드 | `W_Dawon_DLV_STS_DSH_050000` | [문서](<Dawon/W_Dawon_DLV_STS_DSH_550000 (전체 업체 배송 현황 대시보드).md>) | 삭제 |
| `W_Dawon_DLV_WRK_LST_560000` | 기사 처리 이력 조회 | `W_Dawon_DLV_WRK_LST_060000` | [문서](<Dawon/W_Dawon_DLV_WRK_LST_560000 (기사 처리 이력 조회).md>) | 삭제 |
| `W_Dawon_DLV_WRK_REG_560100` | 기사 확인 정정 | `W_Dawon_DLV_WRK_REG_060100` | [문서](<Dawon/W_Dawon_DLV_WRK_REG_560100 (기사 확인 정정).md>) | 삭제 |
| `W_Dawon_DLV_CMP_REG_570000` | 배송업체 승인·정지 관리 | `W_Dawon_DLV_CMP_REG_070000` | [문서](<Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md>) | 삭제 |
| `W_Dawon_TSK_TEM_REG_530000` | 전체 팀 관리 | `W_Dawon_TSK_TEM_REG_030000` | [문서](<Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md>) | 설계 |
| `W_Dawon_TSK_CAL_LST_540000` | 전체 팀 일정 현황 | `W_Dawon_TSK_CAL_LST_040000` | [문서](<Dawon/W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황).md>) | 설계 |

## 9. 2026-12-20 회원·인증·친구 확장 화면 (거래별 MD 작성 완료)

> 설계서: `docs/Design/10_AUTH_MEMBER.md`, `11_FRIEND_CHAT.md`. 가입·로그인·찾기 API는 로그인 전 공개 API(요청 한도 적용)이고, 관리자 화면은 비밀번호·친구 목록을 조회하지 않습니다.

### 9.1 WEB 일반 사용자 (8개)

| FE ID | 화면명 | 대응 APP | 문서 | 상태 |
|---|---|---|---|---|
| `W_Dawon_AUT_SGN_REG_010000` | 회원 가입 | `A_Dawon_AUT_SGN_REG_010000` | [문서](<Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md>) | 설계 |
| `W_Dawon_AUT_LGN_DTL_020000` | 로그인 | `A_Dawon_AUT_LGN_DTL_020000` | [문서](<Dawon/W_Dawon_AUT_LGN_DTL_020000 (로그인).md>) | 설계 |
| `W_Dawon_AUT_LGN_UPD_020100` | 이메일 찾기·비밀번호 변경 | `A_Dawon_AUT_LGN_UPD_020100` | [문서](<Dawon/W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md>) | 설계 |
| `W_Dawon_AUT_DEV_LST_030000` | 로그인 기기 관리 | `A_Dawon_AUT_DEV_LST_030000` | [문서](<Dawon/W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md>) | 설계 |
| `W_Dawon_MBR_INV_REG_020000` | 회원 초대 | `A_Dawon_MBR_INV_REG_020000` | [문서](<Dawon/W_Dawon_MBR_INV_REG_020000 (회원 초대).md>) | 설계 |
| `W_Dawon_MBR_FRD_LST_030000` | 친구 목록 | `A_Dawon_MBR_FRD_LST_030000` | [문서](<Dawon/W_Dawon_MBR_FRD_LST_030000 (친구 목록).md>) | 설계 |
| `W_Dawon_MBR_FRD_REG_030100` | 친구 찾기·요청 | `A_Dawon_MBR_FRD_REG_030100` | [문서](<Dawon/W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md>) | 설계 |
| `W_Dawon_MBR_INV_LST_020100` | 받은 초대·소속 수락 | `A_Dawon_MBR_INV_LST_020100` | [문서](<Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md>) | 설계 |
| `W_Dawon_MBR_PRF_UPD_040000` | 회원 정보·사업자 정보 (2026-12-25, D-34) | `A_Dawon_MBR_PRF_UPD_040000` | [문서](<Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md>) | 설계 |
| `W_Dawon_MBR_PRF_DEL_040100` | 회원 탈퇴 (2027-01-01, D-70) | `A_Dawon_MBR_PRF_DEL_040100` | [문서](<Dawon/W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md>) | 설계 |
| `W_Dawon_MBR_NTC_LST_050000` | 알림함 (2027-01-01, D-60) | `A_Dawon_MBR_NTC_LST_050000` | [문서](<Dawon/W_Dawon_MBR_NTC_LST_050000 (알림함).md>) | 설계 |

### 9.2 WEB 관리자 (8개)

| FE ID | 화면명 | 대응 WEB 일반 사용자 | 문서 | 상태 |
|---|---|---|---|---|
| `W_Dawon_AUT_SGN_REG_510000` | 가입·인증 현황 | `W_Dawon_AUT_SGN_REG_010000` | [문서](<Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md>) | 설계 |
| `W_Dawon_AUT_LGN_DTL_520000` | 로그인 이력 조회·잠금 해제 | `W_Dawon_AUT_LGN_DTL_020000` | [문서](<Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md>) | 설계 |
| `W_Dawon_AUT_LGN_UPD_520100` | 비밀번호 변경 이력 조회 | `W_Dawon_AUT_LGN_UPD_020100` | [문서](<Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md>) | 설계 |
| `W_Dawon_AUT_DEV_LST_530000` | 회원 기기 조회·강제 로그아웃 | `W_Dawon_AUT_DEV_LST_030000` | [문서](<Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md>) | 설계 |
| `W_Dawon_MBR_INV_REG_520000` | 초대 현황 | `W_Dawon_MBR_INV_REG_020000` | [문서](<Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md>) | 설계 |
| `W_Dawon_MBR_FRD_LST_530000` | 친구 요청·신고 현황 | `W_Dawon_MBR_FRD_LST_030000` | [문서](<Dawon/W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황).md>) | 설계 |
| `W_Dawon_MBR_FRD_REG_530100` | 친구 요청 제한 관리 | `W_Dawon_MBR_FRD_REG_030100` | [문서](<Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md>) | 설계 |
| `W_Dawon_MBR_INV_LST_520100` | 소속 수락 현황 | `W_Dawon_MBR_INV_LST_020100` | [문서](<Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md>) | 설계 |
| `W_Dawon_MBR_PRF_UPD_540000` | 사업자 정보 확인 (D-34) | `W_Dawon_MBR_PRF_UPD_040000` | [문서](<Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md>) | 설계 |
| `W_Dawon_MBR_PRF_DEL_540100` | 탈퇴 현황·대신 처리 (D-70) | `W_Dawon_MBR_PRF_DEL_040100` | [문서](<Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md>) | 설계 |
| `W_Dawon_MBR_NTC_LST_550000` | 알림 발송 현황 (D-60, 개발 D-66) | `W_Dawon_MBR_NTC_LST_050000` | [문서](<Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md>) | 설계 |

### 9.3 공통 레이아웃 메뉴 (F-12, 2026-12-20)

| 레이아웃 | 메뉴 |
|---|---|
| `WebUserLayout` 헤더 — 공간톡 메뉴 (로그인 후, 공간다원 Web) | 친구 · 대화 · 일정 · 알림(받은 초대 포함) · 프로필. 현재(2027-01-01)는 "친구"(`W_Dawon_MBR_FRD_LST_030000`, 받은 요청 수 배지, D-64)·"대화"(`W_Dawon_CHT_ROM_LST_010000`)·"일정"(`W_Dawon_TSK_CAL_LST_040000`, D-63)·"내 정보"(`W_Dawon_MBR_PRF_UPD_040000`) 링크와 종 모양 알림(`W_Dawon_MBR_NTC_LST_050000`, D-60)이 있음. 배송 메뉴는 D-53으로 삭제 |
| `WebUserLayout` 헤더 (공간다원 Web, 2026-12-21) | 플랫폼 · 영상 · 앱 다운로드 · 회사 소개 · 로그인(로그인 후 이름 → 회원 홈, 직원이면 "직원 전용" 배지). 공간다원 홈 거래별 MD §1 화면 구성 기준 |
| `AppLayout` 하단 탭 | 친구 / 대화 / 일정. 친구 탭 배지 = 받은 친구 요청 + 수락 대기 소속 요청 |
| `WebAdminLayout` 사이드바 (공간다원 Web 하나에 모든 관리자 메뉴, D-29) | `DESIGN_SYSTEM.md` §7.2 — 대분류 → 중분류 → 화면 3단계(2026-12-25): 현황(직원 전용 홈) · 회원 관리 · 인증·로그인 관리 · 대화방 관리 · 업무·일정 관리 · 홈페이지 관리 · 시스템 관리. 데이터 `layouts/staffMenu.js`. 관리자 영역과 직원 전용 홈(`W_Dawon_HOM_STF_DSH_030000`)이 함께 씀. 대화방 관리 > 직원 대화(직원 대화방·새 대화 열기)는 일반 영역 대화 화면을 직원 레이아웃에서 씀(2026-12-25, D-32). 업무·일정 관리 > 내 일정도 같은 방식(D-63). 회원 관리 > 내 친구·그룹(친구·친구 찾기·내 그룹·그룹 만들기·받은 초대·초대하기)도 같은 방식(D-64) |

- **푸터 "약관 조회" (2027-01-01, D-56)**: `WebUserLayout` 푸터에 두고 로그인 없이 약관 4종을 조회합니다. 화면 `W_Dawon_HOM_TRM_LST_040000`(2027-01-01 개발 완료, D-61), 기준 `docs/Design/15_COMMON_POLICY.md` §2.
- 레이아웃은 공통 인프라이므로 거래별 MD가 없고, 구현 시 이 표를 따릅니다.
- **공간다원 로고 (2026-12-21)**: `WebUserLayout` 헤더·`WebAdminLayout` 사이드바 상단·공간다원 홈페이지 헤더, 그리고 모든 WEB 모달·슬라이드 패널의 **왼쪽 위에 공간다원 로고 전체를 상시 고정**합니다(헤더·사이드바 32px, 모달 24px). 공통 레이아웃·공통 모달에서만 구현하며, 거래별 MD에 "공간톡 로고·공간톡 아이콘"으로 적힌 WEB 헤더 로고도 이 규칙을 따릅니다. 원본: `DESIGN_SYSTEM.md` §5.1

## 10. 2026-12-21 시스템 관리 (`SYS`, 관리자 전용 — 거래별 MD 작성 완료)

> 설계: `docs/Design/13_SYS_AUTH_SITE.md` (D-24). APP·WEB 일반 사용자 대응 화면이 없습니다. 접근: `requireAdmin` + `requirePgmAuth` + `USER_TYPE_CD='STAFF'`.

| FE ID | 화면명 | 거래별 MD |
|---|---|---|
| `W_Dawon_SYS_PGM_MNG_510000` | 회원 구분별 화면 권한 관리 | `W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md` |
| `W_Dawon_SYS_PGM_MNG_510100` | 회원별 권한 예외 관리 | `W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md` |
| `W_Dawon_SYS_SIT_MNG_520000` | 사이트·키 관리 | `W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md` |
| `W_Dawon_SYS_SYM_MNG_530000` | 공간톡 심볼 관리 (2026-12-25, D-31) | `W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md` |
| `W_Dawon_SYS_COD_MNG_540000` | 공통 코드 관리 (2027-01-01, D-60) | `W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md` |
| `W_Dawon_SYS_MSG_MNG_550000` | 공통 메시지 관리 (2027-01-01, D-60) | `W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md` |

## 11. 2026-12-21 공간다원 홈페이지 (`HOM` — 거래별 MD 작성 완료, D-25)

> 설계: `docs/Design/12_GONGGAN_HOMEPAGE.md` (D-23). `gonggandawon.kr/`의 첫 화면이 `W_Dawon_HOM_PLT_LST_010000`입니다.

| WEB 일반 사용자 | 화면명 | WEB 관리자 | 화면명 |
|---|---|---|---|
| `W_Dawon_HOM_PLT_LST_010000` | 공간다원 홈 | `W_Dawon_HOM_PLT_LST_510000` | 홈페이지 플랫폼 노출 관리 |
| `W_Dawon_HOM_PLT_DTL_010100` | 플랫폼 상세 | `W_Dawon_HOM_PLT_DTL_510100` | 플랫폼 영상 관리 |
| `W_Dawon_HOM_MYP_DSH_020000` | 회원 홈 | `W_Dawon_HOM_MYP_DSH_520000` | 홈페이지 공지 관리 |
| `W_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | `W_Dawon_HOM_STF_DSH_530000` | 앱 링크 문자 발송 현황 |
| `W_Dawon_HOM_TRM_LST_040000` | 약관 조회 (2027-01-01, D-61) | `W_Dawon_HOM_TRM_LST_540000` | 약관 등록·게시 관리 (개발 D-66) |

## 12. 2027-01-01 프로젝트 관리 (`PRJ`, 직원 전용 — 거래별 MD 작성 완료, D-50)

> 설계: `docs/Design/14_PRJ_MANAGEMENT.md`. 사이드바 "프로젝트 관리"(현황 바로 아래). APP·회원 화면 대응이 없습니다.

| FE ID | 화면명 | 영역 |
|---|---|---|
| `W_Dawon_PRJ_INF_LST_010000` | 프로젝트 목록 | 직원 전용 |
| `W_Dawon_PRJ_INF_REG_010150` | 프로젝트 기본정보 등록 | 직원 전용 |
| `W_Dawon_PRJ_AIP_WIZ_010100` | AI 프롬프트 생성 마법사 | 직원 전용 |
| `W_Dawon_PRJ_AIP_APR_510100` | 프롬프트 승인·반려 | 관리자 |
