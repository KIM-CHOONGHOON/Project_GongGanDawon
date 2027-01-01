# PROGRAM_LIST — 공간다원(GongganDawon) 프로그램 ID 목록

> FE / BE / Route / Service / Query ID 등록부입니다. 신규 채번 전에 반드시 이 문서에서 다음 번호를 확인합니다.
> DB 등록부(`TB_PGM_MGMT`)와 같은 내용을 유지합니다. 삭제된 ID는 행을 지우지 않고 상태를 `삭제`로 바꿉니다.
> **2027-01-01 배송 분리(D-53)**: 대분류 `DLV` 36개(APP 12 · WEB 일반 사용자 12 · WEB 관리자 12)는 모두 `삭제` 상태입니다. §3·§5·§6의 `_DLV_` 행은 기록용이며, 코드는 git 태그 `delivery-split-base`에 있습니다. ID는 다시 쓰지 않습니다.
> 최초 작성: 2026-12-20 · 최종 수정: 2027-01-01 (회원 탈퇴 3개 신규 D-70 / 관리자 운영 7-3 화면 4개 D-68 / 관리자 운영 7-2 화면 8개 D-67 / 관리자 운영 7-1 화면 7개 D-66 / 홈페이지 화면 6개 D-65 / 친구·그룹·초대 화면 5개 D-64 / 일정 화면 5개와 대화방 할 일·일정 연결 D-63 / 이메일 찾기·비밀번호 변경, 로그인 기기 관리 개발 D-62 / 약관 조회 3개 신규·회원 가입 약관 연결 D-61 / 공통 코드·메시지 관리와 알림함 5개 신규 D-60 / 배송 분리 D-53 — `DLV` 36개 삭제 / 프로젝트 관리 `PRJ` 4개 신규 D-50~D-52 / 2026-12-27: 매입·조회 D-45 · 배송 담당·담당 권역 D-46 · 증빙 사진 D-47 · 좌표 분배 D-48 · 푸시·문자 전달 D-49 / 2026-12-26: 묶음·배차 D-41 · 기사 배차·수거·배송 확인 D-42 · 요청 상세·취소 D-43 · 당일 배송 현황 D-44 개발 / 배송 요청 통합 목록 개발 D-40 / 배송·반품 요청 등록 개발 D-39 / 거래처 목록·등록 개발 D-38 / 기사 목록·등록 개발 D-37 / 배송업체 승인·정지 개발 D-36 / 배송업체 개설·설정 개발 D-35 / 2026-12-25: 대화방 배송 참여자 사업자 회원·회원ID 저장 D-34 보완 / 당일 배송·중복 요청·사업자 회원·회원 정보 `MBR_PRF` 3개 신규 D-34·F-18 / 대화방 2단계 배송 D-33·F-17 / 직원 상담방·대화명·대화 1단계 개발 D-32·F-16 / 공간톡 심볼 관리 `SYS_SYM` 1개 신규 D-31 / 2026-12-21: 공간다원 단일 제품·공간톡 통합 D-29 — `_MeerKat_` 78개 재채번, 대응표 §10, 직원 전용 목록 §4.14 / ID 채번 체계 변경 D-26 — 105개 재채번, 대응표 §9 / `HOM` 홈페이지 12개 거래별 MD 작성, `SYS` 시스템 관리 3개, 후속 수정 F-15)
> 상태 값: `설계`(거래별 MD 작성 완료) / `채번(MD 대기)`(ID만 확정, DB `PGM_STS_CD = PLANNED`) / `삭제`

## 1. 채번 규칙 요약

| 구분 | 형식 |
|---|---|
| FE / BE | `{W\|A\|I}_Dawon_{대3}_{중3}_{소3}_{Root2 Child2 분기Seq2}` (대표 BE = FE와 동일 문자열) |
| 채널 | `W` = Web (폴더 `Web/`), `A` = 안드로이드 앱 (`App/Dawon/android/`), `I` = iOS 앱 (`App/Dawon/ios/`, D-72) |
| 제품 | `Dawon` = 공간다원 하나 (`HOM`·`AUT`·`SYS`·`PRJ` + 공간톡 `CHT`·`TSK`·`DLV`·`MBR`, D-29, `PROJECT_GUIDE.md` §5.1.1) |
| Route | `Route_{BE_ID}` |
| REST API (앱만) | `RestApi_{BE_ID}` (D-72) |
| Service | `Service_{BE_ID}` |
| Query | `Query_{BE_ID}_{000001~}` |

> **앱은 안드로이드와 iOS로 나눕니다 (2027-01-01, D-72)**: 이 문서의 `A_Dawon_` 행은 안드로이드이고, 같은 번호의 iOS(`I_Dawon_`)는 §11에 있습니다. iOS의 API 주소는 `/api/android/` → `/api/ios/`, Query는 순번과 기능이 같고 앞글자만 `A` → `I`입니다.

### 1.1 WEB 영역 구분 (A안 — Root 번호 +50)

| 영역 | Root 범위 | `PGM_AREA_CD` | 화면 경로 | API 경로 | 예 |
|---|---|---|---|---|---|
| 일반 사용자 | `01` ~ `50` | `USER` | `/web/dawon/...` | `/api/web/dawon/...` | `W_Dawon_MBR_GRP_LST_010000` |
| 관리자 | `51` ~ `99` | `ADMIN` | `/web/admin/dawon/...` | `/api/web/admin/dawon/...` | `W_Dawon_MBR_GRP_LST_510000` |
| 직원 전용 (D-29) | `01` ~ `50` | `STAFF` | `/web/dawon/...` | `/api/web/dawon/...` | `W_Dawon_HOM_STF_DSH_030000` |

- 관리자(`ADMIN`)·직원 전용(`STAFF`) 영역은 공간다원 직원(`USER_TYPE_CD='STAFF'`)만 씁니다. 목록은 §4.14에서 따로 관리합니다.

- APP 화면과 대응하는 WEB 일반 사용자 화면은 **APP과 같은 제품·대/중/소·일련번호**를 쓰고 채널만 `A` → `W`로 바꿉니다.
- 대응하는 WEB 관리자 화면은 **Root에 50을 더한** 번호를 씁니다. (Root 01 → 51, Root 02 → 52)
- APP에 대응 화면이 없는 관리자 전용 화면은 해당 대분류의 관리자 범위에서 다음 Root를 채번합니다.
- 일련번호는 채널·대분류 단위로 관리하며, 삭제된 ID는 재사용하지 않습니다.
- PK 채번은 공통 인프라 `backend/src/common/idGenerator.js`가 처리하므로 Query 목록에 채번 SQL은 두지 않습니다.

## 2. 대분류별 일련번호 사용 현황

| 채널 | 제품 | 영역 | 대분류 | 사용 중인 Root | 다음 신규 Root | 비고 |
|---|---|---|---|---|---|---|
| `A` | `Dawon` | – | `AUT` | 01, 02 (Child 00, 01), 03 | 04 | 2026-12-20 신설 (가입·로그인·기기) |
| `A` | `Dawon` | – | `HOM` | 01 (Child 00, 01), 02, 03, 04 | 05 | 2026-12-21 신설 (공간다원 홈페이지, D-23·D-25). Root 03 직원 전용(`STAFF`) |
| `A` | `Dawon` | – | `MBR` | 01 (Child 00, 01), 02 (Child 00, 01), 03 (Child 00, 01), 04 (Child 00, 01), 05 | 06 | Root 02 초대, 03 친구 (2026-12-20), 04 회원 정보 (2026-12-25, D-34), 05 알림 (2027-01-01, D-60) |
| `A` | `Dawon` | – | `CHT` | 01 (Child 00, 01), 02 | 03 | |
| `A` | `Dawon` | – | `TSK` | 01 (Child 00, 02), 02, 03, 04 | 05 | Root 01의 Child 01은 예약 |
| `A` | `Dawon` | – | `DLV` | 01 (Child 00, 01), 02 (Child 00, 01), 03 (Child 00, 01, 02), 04, 05, 06 (Child 00, 01), 07 | 08 | 2026-12-20 신설 — 2027-01-01 전부 삭제(D-53), 새로 채번하지 않음 |
| `W` | `Dawon` | 일반 사용자 | `AUT` | 01, 02 (Child 00, 01), 03 | 04 | APP과 대응 |
| `W` | `Dawon` | 일반 사용자 | `HOM` | 01 (Child 00, 01), 02, 03, 04 | 05 | APP과 대응 (홈 `gonggandawon.kr/`). Root 03 직원 전용(`STAFF`) |
| `W` | `Dawon` | 관리자 | `AUT` | 51, 52 (Child 00, 01), 53 | 54 | 서비스 운영자용 |
| `W` | `Dawon` | 관리자 | `HOM` | 51 (Child 00, 01), 52, 53, 54 | 55 | 홈페이지 운영 |
| `W` | `Dawon` | 관리자 | `SYS` | 51 (Child 00, 01), 52, 53, 54, 55 | 56 | 2026-12-21 신설 — 관리자 전용(APP·일반 사용자 대응 없음), 공간다원 직원 관리자만 |
| `W` | `Dawon` | 일반 사용자 | `MBR` | 01 (Child 00, 01), 02 (Child 00, 01), 03 (Child 00, 01), 04 (Child 00, 01), 05 | 06 | APP과 대응 |
| `W` | `Dawon` | 일반 사용자 | `CHT` | 01 (Child 00, 01), 02 | 03 | APP과 대응 |
| `W` | `Dawon` | 일반 사용자 | `TSK` | 01 (Child 00, 02), 02, 03, 04 | 05 | Root 01의 Child 01은 예약 |
| `W` | `Dawon` | 일반 사용자 | `DLV` | 01 (Child 00, 01), 02 (Child 00, 01), 03 (Child 00, 01, 02), 04, 05, 06 (Child 00, 01), 07 | 08 | APP과 대응 — 2027-01-01 전부 삭제(D-53), 새로 채번하지 않음 |
| `W` | `Dawon` | 관리자 | `MBR` | 51 (Child 00, 01), 52 (Child 00, 01), 53 (Child 00, 01), 54 (Child 00, 01), 55 | 56 | |
| `W` | `Dawon` | 관리자 | `CHT` | 51 (Child 00, 01), 52 | 53 | |
| `W` | `Dawon` | 관리자 | `TSK` | 51 (Child 00, 02), 52, 53, 54 | 55 | Root 51의 Child 01은 예약 |
| `W` | `Dawon` | 관리자 | `DLV` | 51 (Child 00, 01), 52 (Child 00, 01), 53 (Child 00, 01, 02), 54, 55, 56 (Child 00, 01), 57 | 58 | 서비스 운영자용 — 2027-01-01 전부 삭제(D-53), 새로 채번하지 않음 |
| `W` | `Dawon` | 직원 전용 | `PRJ` | 01 (중분류 `INF` Child 00·01 분기 50, `AIP` Child 01) | 02 | 2027-01-01 신설 — 직원 전용(`STAFF`), APP·회원 대응 없음 |
| `W` | `Dawon` | 관리자 | `PRJ` | 51 (Child 01) | 52 | 프롬프트 승인 |

- (기록용, D-53으로 삭제) **배송업체 관리자(사장·관리자·기사) 화면은 APP과 WEB 일반 사용자 영역**에 있고, 업체 역할(`requireCompanyRole`)로 권한을 확인합니다. WEB 관리자 영역은 **서비스 운영자 전용**입니다(설계 결정 D-02).

## 3. 채널 대응표

| 기능 | APP | WEB 일반 사용자 | WEB 관리자 |
|---|---|---|---|
| 회원 그룹 목록 | `A_Dawon_MBR_GRP_LST_010000` | `W_Dawon_MBR_GRP_LST_010000` | `W_Dawon_MBR_GRP_LST_510000` — 전체 그룹·회원 관리 목록 |
| 회원 및 그룹 등록 | `A_Dawon_MBR_GRP_REG_010100` | `W_Dawon_MBR_GRP_REG_010100` | `W_Dawon_MBR_GRP_REG_510100` — 회원·그룹 대리 및 일괄 등록 |
| 대화방 목록 | `A_Dawon_CHT_ROM_LST_010000` | `W_Dawon_CHT_ROM_LST_010000` | `W_Dawon_CHT_ROM_LST_510000` — 전체 대화방 목록 |
| 1대1 및 N대N 대화방 개설 | `A_Dawon_CHT_ROM_REG_010100` | `W_Dawon_CHT_ROM_REG_010100` | `W_Dawon_CHT_ROM_REG_510100` — 그룹 공지 대화방 일괄 개설 |
| 실시간 대화방 메인 | `A_Dawon_CHT_ROM_DTL_020000` | `W_Dawon_CHT_ROM_DTL_020000` | `W_Dawon_CHT_ROM_DTL_520000` — 대화방 운영 관리 |
| 일정·약속·업무 공유 등록 | `A_Dawon_TSK_SHR_REG_010000` | `W_Dawon_TSK_SHR_REG_010000` | `W_Dawon_TSK_SHR_REG_510000` — 관리자 업무 배정 등록 |
| 완료·지연·미완료 사유 및 증빙 등록 | `A_Dawon_TSK_STS_REG_010200` | `W_Dawon_TSK_STS_REG_010200` | `W_Dawon_TSK_STS_REG_510200` — 업무 상태 이력·증빙 관리 |
| 대화방 실시간 현황 대시보드 | `A_Dawon_TSK_STS_DSH_020000` | `W_Dawon_TSK_STS_DSH_020000` | `W_Dawon_TSK_STS_DSH_520000` — 전체 업무 현황 대시보드 |
| 거래처 목록 | `A_Dawon_DLV_PRT_LST_010000` | `W_Dawon_DLV_PRT_LST_010000` | `W_Dawon_DLV_PRT_LST_510000` — 전체 거래처 조회 |
| 거래처 등록 | `A_Dawon_DLV_PRT_REG_010100` | `W_Dawon_DLV_PRT_REG_010100` | `W_Dawon_DLV_PRT_REG_510100` — 거래처 정보 정정 |
| 기사 목록 | `A_Dawon_DLV_DRV_LST_020000` | `W_Dawon_DLV_DRV_LST_020000` | `W_Dawon_DLV_DRV_LST_520000` — 전체 기사 조회 |
| 기사 등록 | `A_Dawon_DLV_DRV_REG_020100` | `W_Dawon_DLV_DRV_REG_020100` | `W_Dawon_DLV_DRV_REG_520100` — 기사 소속·상태 정정 |
| 배송 요청 통합 목록 | `A_Dawon_DLV_REQ_LST_030000` | `W_Dawon_DLV_REQ_LST_030000` | `W_Dawon_DLV_REQ_LST_530000` — 전체 배송 요청 조회 |
| 배송·반품 요청 등록 | `A_Dawon_DLV_REQ_REG_030100` | `W_Dawon_DLV_REQ_REG_030100` | `W_Dawon_DLV_REQ_REG_530100` — 배송 요청 장애 대응 대리 등록 |
| 배송 요청 상세·취소 | `A_Dawon_DLV_REQ_DTL_030200` | `W_Dawon_DLV_REQ_DTL_030200` | `W_Dawon_DLV_REQ_DTL_530200` — 배송 요청 이력·강제 취소 |
| 배송 묶음 조정·기사 배정 | `A_Dawon_DLV_GRP_MNG_040000` | `W_Dawon_DLV_GRP_MNG_040000` | `W_Dawon_DLV_GRP_MNG_540000` — 전체 묶음·배차 현황 |
| 당일 실시간 배송 현황 | `A_Dawon_DLV_STS_DSH_050000` | `W_Dawon_DLV_STS_DSH_050000` | `W_Dawon_DLV_STS_DSH_550000` — 전체 업체 배송 현황 대시보드 |
| 기사 배차 목록 | `A_Dawon_DLV_WRK_LST_060000` | `W_Dawon_DLV_WRK_LST_060000` | `W_Dawon_DLV_WRK_LST_560000` — 기사 처리 이력 조회 |
| 수거·배송 확인 등록 | `A_Dawon_DLV_WRK_REG_060100` | `W_Dawon_DLV_WRK_REG_060100` | `W_Dawon_DLV_WRK_REG_560100` — 기사 확인 정정 |
| 배송업체 개설·설정 | `A_Dawon_DLV_CMP_REG_070000` | `W_Dawon_DLV_CMP_REG_070000` | `W_Dawon_DLV_CMP_REG_570000` — 배송업체 승인·정지 관리 |
| 대화방 팀 등록 | `A_Dawon_TSK_TEM_REG_030000` | `W_Dawon_TSK_TEM_REG_030000` | `W_Dawon_TSK_TEM_REG_530000` — 전체 팀 관리 |
| 팀 일정 달력 | `A_Dawon_TSK_CAL_LST_040000` | `W_Dawon_TSK_CAL_LST_040000` | `W_Dawon_TSK_CAL_LST_540000` — 전체 팀 일정 현황 |
| 회원 가입 | `A_Dawon_AUT_SGN_REG_010000` | `W_Dawon_AUT_SGN_REG_010000` | `W_Dawon_AUT_SGN_REG_510000` — 가입·인증 현황 |
| 로그인 | `A_Dawon_AUT_LGN_DTL_020000` | `W_Dawon_AUT_LGN_DTL_020000` | `W_Dawon_AUT_LGN_DTL_520000` — 로그인 이력 조회·잠금 해제 |
| 이메일 찾기·비밀번호 변경 | `A_Dawon_AUT_LGN_UPD_020100` | `W_Dawon_AUT_LGN_UPD_020100` | `W_Dawon_AUT_LGN_UPD_520100` — 비밀번호 변경 이력 조회 |
| 로그인 기기 관리 | `A_Dawon_AUT_DEV_LST_030000` | `W_Dawon_AUT_DEV_LST_030000` | `W_Dawon_AUT_DEV_LST_530000` — 회원 기기 조회·강제 로그아웃 |
| 회원 초대 | `A_Dawon_MBR_INV_REG_020000` | `W_Dawon_MBR_INV_REG_020000` | `W_Dawon_MBR_INV_REG_520000` — 초대 현황 |
| 받은 초대·소속 수락 | `A_Dawon_MBR_INV_LST_020100` | `W_Dawon_MBR_INV_LST_020100` | `W_Dawon_MBR_INV_LST_520100` — 소속 수락 현황 |
| 친구 목록 | `A_Dawon_MBR_FRD_LST_030000` | `W_Dawon_MBR_FRD_LST_030000` | `W_Dawon_MBR_FRD_LST_530000` — 친구 요청·신고 현황 |
| 친구 찾기·요청 | `A_Dawon_MBR_FRD_REG_030100` | `W_Dawon_MBR_FRD_REG_030100` | `W_Dawon_MBR_FRD_REG_530100` — 친구 요청 제한 관리 |
| 회원 정보·사업자 정보 | `A_Dawon_MBR_PRF_UPD_040000` | `W_Dawon_MBR_PRF_UPD_040000` | `W_Dawon_MBR_PRF_UPD_540000` — 사업자 정보 확인 (2026-12-25, D-34) |
| 회원 탈퇴 | `A_Dawon_MBR_PRF_DEL_040100` | `W_Dawon_MBR_PRF_DEL_040100` | `W_Dawon_MBR_PRF_DEL_540100` — 탈퇴 현황·대신 처리 (2027-01-01, D-70) |
| 공간다원 홈 (플랫폼·영상·앱 링크) | `A_Dawon_HOM_PLT_LST_010000` | `W_Dawon_HOM_PLT_LST_010000` | `W_Dawon_HOM_PLT_LST_510000` — 홈페이지 플랫폼 노출 관리 |
| 플랫폼 상세 | `A_Dawon_HOM_PLT_DTL_010100` | `W_Dawon_HOM_PLT_DTL_010100` | `W_Dawon_HOM_PLT_DTL_510100` — 플랫폼 영상 관리 |
| 회원 홈 | `A_Dawon_HOM_MYP_DSH_020000` | `W_Dawon_HOM_MYP_DSH_020000` | `W_Dawon_HOM_MYP_DSH_520000` — 홈페이지 공지 관리 |
| 직원 전용 홈 | `A_Dawon_HOM_STF_DSH_030000` | `W_Dawon_HOM_STF_DSH_030000` | `W_Dawon_HOM_STF_DSH_530000` — 앱 링크 문자 발송 현황 |
| 회원 구분별 화면 권한 관리 | – | – | `W_Dawon_SYS_PGM_MNG_510000` (관리자 전용) |
| 회원별 권한 예외 관리 | – | – | `W_Dawon_SYS_PGM_MNG_510100` (관리자 전용) |
| 사이트·키 관리 | – | – | `W_Dawon_SYS_SIT_MNG_520000` (관리자 전용) |
| 프로젝트 목록·기본정보·AI 프롬프트 마법사 | – | `W_Dawon_PRJ_INF_LST_010000` · `W_Dawon_PRJ_INF_REG_010150` · `W_Dawon_PRJ_AIP_WIZ_010100` (직원 전용) | `W_Dawon_PRJ_AIP_APR_510100` — 프롬프트 승인·반려 (2027-01-01) |
| 공간톡 심볼 관리 | – | – | `W_Dawon_SYS_SYM_MNG_530000` (관리자 전용, 2026-12-25) |
| 알림함 | `A_Dawon_MBR_NTC_LST_050000` | `W_Dawon_MBR_NTC_LST_050000` | `W_Dawon_MBR_NTC_LST_550000` — 알림 발송 현황 (2027-01-01, D-60) |
| 약관 조회 | `A_Dawon_HOM_TRM_LST_040000` | `W_Dawon_HOM_TRM_LST_040000` | `W_Dawon_HOM_TRM_LST_540000` — 약관 등록·게시 관리 (2027-01-01, D-61) |
| 공통 코드 관리 | – | – | `W_Dawon_SYS_COD_MNG_540000` (관리자 전용, 2027-01-01) |
| 공통 메시지 관리 | – | – | `W_Dawon_SYS_MSG_MNG_550000` (관리자 전용, 2027-01-01) |

## 4. 프로그램 목록

### 4.1 APP

| No | FE ID | 화면명 | 상위 ID | 대응 APP | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_MBR_GRP_LST_010000` | 회원 그룹 목록 | – | – | `A_Dawon_MBR_GRP_LST_010000` | `Route_A_Dawon_MBR_GRP_LST_010000` | `Service_A_Dawon_MBR_GRP_LST_010000` | 설계 |
| 2 | `A_Dawon_MBR_GRP_REG_010100` | 회원 및 그룹 등록 | `A_Dawon_MBR_GRP_LST_010000` | – | `A_Dawon_MBR_GRP_REG_010100` | `Route_A_Dawon_MBR_GRP_REG_010100` | `Service_A_Dawon_MBR_GRP_REG_010100` | 설계 |
| 3 | `A_Dawon_CHT_ROM_LST_010000` | 대화방 목록 | – | – | `A_Dawon_CHT_ROM_LST_010000` | `Route_A_Dawon_CHT_ROM_LST_010000` | `Service_A_Dawon_CHT_ROM_LST_010000` | 설계 |
| 4 | `A_Dawon_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 | `A_Dawon_CHT_ROM_LST_010000` | – | `A_Dawon_CHT_ROM_REG_010100` | `Route_A_Dawon_CHT_ROM_REG_010100` | `Service_A_Dawon_CHT_ROM_REG_010100` | 설계 |
| 5 | `A_Dawon_CHT_ROM_DTL_020000` | 실시간 대화방 메인 | – | – | `A_Dawon_CHT_ROM_DTL_020000` | `Route_A_Dawon_CHT_ROM_DTL_020000` | `Service_A_Dawon_CHT_ROM_DTL_020000` | 설계 |
| 6 | `A_Dawon_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 | – | – | `A_Dawon_TSK_SHR_REG_010000` | `Route_A_Dawon_TSK_SHR_REG_010000` | `Service_A_Dawon_TSK_SHR_REG_010000` | 설계 |
| 7 | `A_Dawon_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 | `A_Dawon_TSK_SHR_REG_010000` | – | `A_Dawon_TSK_STS_REG_010200` | `Route_A_Dawon_TSK_STS_REG_010200` | `Service_A_Dawon_TSK_STS_REG_010200` | 설계 |
| 8 | `A_Dawon_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 | – | – | `A_Dawon_TSK_STS_DSH_020000` | `Route_A_Dawon_TSK_STS_DSH_020000` | `Service_A_Dawon_TSK_STS_DSH_020000` | 설계 |

### 4.2 WEB 일반 사용자 (`PGM_AREA_CD = USER`)

| No | FE ID | 화면명 | 상위 ID | 대응 APP | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_MBR_GRP_LST_010000` | 회원 그룹 목록 | – | `A_Dawon_MBR_GRP_LST_010000` | `W_Dawon_MBR_GRP_LST_010000` | `Route_W_Dawon_MBR_GRP_LST_010000` | `Service_W_Dawon_MBR_GRP_LST_010000` | 설계 |
| 2 | `W_Dawon_MBR_GRP_REG_010100` | 회원 및 그룹 등록 | `W_Dawon_MBR_GRP_LST_010000` | `A_Dawon_MBR_GRP_REG_010100` | `W_Dawon_MBR_GRP_REG_010100` | `Route_W_Dawon_MBR_GRP_REG_010100` | `Service_W_Dawon_MBR_GRP_REG_010100` | 설계 |
| 3 | `W_Dawon_CHT_ROM_LST_010000` | 대화방 목록 | – | `A_Dawon_CHT_ROM_LST_010000` | `W_Dawon_CHT_ROM_LST_010000` | `Route_W_Dawon_CHT_ROM_LST_010000` | `Service_W_Dawon_CHT_ROM_LST_010000` | 설계 |
| 4 | `W_Dawon_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 | `W_Dawon_CHT_ROM_LST_010000` | `A_Dawon_CHT_ROM_REG_010100` | `W_Dawon_CHT_ROM_REG_010100` | `Route_W_Dawon_CHT_ROM_REG_010100` | `Service_W_Dawon_CHT_ROM_REG_010100` | 설계 |
| 5 | `W_Dawon_CHT_ROM_DTL_020000` | 실시간 대화방 메인 | – | `A_Dawon_CHT_ROM_DTL_020000` | `W_Dawon_CHT_ROM_DTL_020000` | `Route_W_Dawon_CHT_ROM_DTL_020000` | `Service_W_Dawon_CHT_ROM_DTL_020000` | 설계 |
| 6 | `W_Dawon_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 | – | `A_Dawon_TSK_SHR_REG_010000` | `W_Dawon_TSK_SHR_REG_010000` | `Route_W_Dawon_TSK_SHR_REG_010000` | `Service_W_Dawon_TSK_SHR_REG_010000` | 설계 |
| 7 | `W_Dawon_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 | `W_Dawon_TSK_SHR_REG_010000` | `A_Dawon_TSK_STS_REG_010200` | `W_Dawon_TSK_STS_REG_010200` | `Route_W_Dawon_TSK_STS_REG_010200` | `Service_W_Dawon_TSK_STS_REG_010200` | 설계 |
| 8 | `W_Dawon_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 | – | `A_Dawon_TSK_STS_DSH_020000` | `W_Dawon_TSK_STS_DSH_020000` | `Route_W_Dawon_TSK_STS_DSH_020000` | `Service_W_Dawon_TSK_STS_DSH_020000` | 설계 |

### 4.3 WEB 관리자 (`PGM_AREA_CD = ADMIN`)

> 대응 APP 열에는 관리자 화면이 미러링하는 **WEB 일반 사용자 화면 ID**를 적습니다.

| No | FE ID | 화면명 | 상위 ID | 대응 APP | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_MBR_GRP_LST_510000` | 전체 그룹·회원 관리 목록 | – | `W_Dawon_MBR_GRP_LST_010000` | `W_Dawon_MBR_GRP_LST_510000` | `Route_W_Dawon_MBR_GRP_LST_510000` | `Service_W_Dawon_MBR_GRP_LST_510000` | 설계 |
| 2 | `W_Dawon_MBR_GRP_REG_510100` | 회원·그룹 대리 및 일괄 등록 | `W_Dawon_MBR_GRP_LST_510000` | `W_Dawon_MBR_GRP_REG_010100` | `W_Dawon_MBR_GRP_REG_510100` | `Route_W_Dawon_MBR_GRP_REG_510100` | `Service_W_Dawon_MBR_GRP_REG_510100` | 설계 |
| 3 | `W_Dawon_CHT_ROM_LST_510000` | 전체 대화방 목록 | – | `W_Dawon_CHT_ROM_LST_010000` | `W_Dawon_CHT_ROM_LST_510000` | `Route_W_Dawon_CHT_ROM_LST_510000` | `Service_W_Dawon_CHT_ROM_LST_510000` | 설계 |
| 4 | `W_Dawon_CHT_ROM_REG_510100` | 그룹 공지 대화방 일괄 개설 | `W_Dawon_CHT_ROM_LST_510000` | `W_Dawon_CHT_ROM_REG_010100` | `W_Dawon_CHT_ROM_REG_510100` | `Route_W_Dawon_CHT_ROM_REG_510100` | `Service_W_Dawon_CHT_ROM_REG_510100` | 설계 |
| 5 | `W_Dawon_CHT_ROM_DTL_520000` | 대화방 운영 관리 | – | `W_Dawon_CHT_ROM_DTL_020000` | `W_Dawon_CHT_ROM_DTL_520000` | `Route_W_Dawon_CHT_ROM_DTL_520000` | `Service_W_Dawon_CHT_ROM_DTL_520000` | 설계 |
| 6 | `W_Dawon_TSK_SHR_REG_510000` | 관리자 업무 배정 등록 | – | `W_Dawon_TSK_SHR_REG_010000` | `W_Dawon_TSK_SHR_REG_510000` | `Route_W_Dawon_TSK_SHR_REG_510000` | `Service_W_Dawon_TSK_SHR_REG_510000` | 설계 |
| 7 | `W_Dawon_TSK_STS_REG_510200` | 업무 상태 이력·증빙 관리 | `W_Dawon_TSK_SHR_REG_510000` | `W_Dawon_TSK_STS_REG_010200` | `W_Dawon_TSK_STS_REG_510200` | `Route_W_Dawon_TSK_STS_REG_510200` | `Service_W_Dawon_TSK_STS_REG_510200` | 설계 |
| 8 | `W_Dawon_TSK_STS_DSH_520000` | 전체 업무 현황 대시보드 | – | `W_Dawon_TSK_STS_DSH_020000` | `W_Dawon_TSK_STS_DSH_520000` | `Route_W_Dawon_TSK_STS_DSH_520000` | `Service_W_Dawon_TSK_STS_DSH_520000` | 설계 |

### 4.4 APP — 2026-12-20 확장 (배송 `DLV` 12 + 팀 일정 `TSK` 2)

> 설계서: `docs/Design/` · 거래별 MD: `docs/App/Dawon/android/{FE_ID} ({화면명}).md` (WEB은 `docs/Web/`)

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_DLV_PRT_LST_010000` | 거래처 목록 | – | – | 업체 사장·관리자 | `A_Dawon_DLV_PRT_LST_010000` | `Route_A_Dawon_DLV_PRT_LST_010000` | `Service_A_Dawon_DLV_PRT_LST_010000` | 삭제 |
| 2 | `A_Dawon_DLV_PRT_REG_010100` | 거래처 등록 | `A_Dawon_DLV_PRT_LST_010000` | – | 업체 사장·관리자 | `A_Dawon_DLV_PRT_REG_010100` | `Route_A_Dawon_DLV_PRT_REG_010100` | `Service_A_Dawon_DLV_PRT_REG_010100` | 삭제 |
| 3 | `A_Dawon_DLV_DRV_LST_020000` | 기사 목록 | – | – | 업체 사장·관리자 | `A_Dawon_DLV_DRV_LST_020000` | `Route_A_Dawon_DLV_DRV_LST_020000` | `Service_A_Dawon_DLV_DRV_LST_020000` | 삭제 |
| 4 | `A_Dawon_DLV_DRV_REG_020100` | 기사 등록 | `A_Dawon_DLV_DRV_LST_020000` | – | 업체 사장·관리자 | `A_Dawon_DLV_DRV_REG_020100` | `Route_A_Dawon_DLV_DRV_REG_020100` | `Service_A_Dawon_DLV_DRV_REG_020100` | 삭제 |
| 5 | `A_Dawon_DLV_REQ_LST_030000` | 배송 요청 통합 목록 | – | – | 업체 사장·관리자 | `A_Dawon_DLV_REQ_LST_030000` | `Route_A_Dawon_DLV_REQ_LST_030000` | `Service_A_Dawon_DLV_REQ_LST_030000` | 삭제 |
| 6 | `A_Dawon_DLV_REQ_REG_030100` | 배송·반품 요청 등록 | `A_Dawon_DLV_REQ_LST_030000` | – | 소매점·도매점 (관리자 대리) | `A_Dawon_DLV_REQ_REG_030100` | `Route_A_Dawon_DLV_REQ_REG_030100` | `Service_A_Dawon_DLV_REQ_REG_030100` | 삭제 |
| 7 | `A_Dawon_DLV_REQ_DTL_030200` | 배송 요청 상세·취소 | `A_Dawon_DLV_REQ_LST_030000` | – | 요청자·업체 관리자 | `A_Dawon_DLV_REQ_DTL_030200` | `Route_A_Dawon_DLV_REQ_DTL_030200` | `Service_A_Dawon_DLV_REQ_DTL_030200` | 삭제 |
| 8 | `A_Dawon_DLV_GRP_MNG_040000` | 배송 묶음 조정·기사 배정 | – | – | 업체 사장·관리자 | `A_Dawon_DLV_GRP_MNG_040000` | `Route_A_Dawon_DLV_GRP_MNG_040000` | `Service_A_Dawon_DLV_GRP_MNG_040000` | 삭제 |
| 9 | `A_Dawon_DLV_STS_DSH_050000` | 당일 실시간 배송 현황 | – | – | 업체 사장·관리자 | `A_Dawon_DLV_STS_DSH_050000` | `Route_A_Dawon_DLV_STS_DSH_050000` | `Service_A_Dawon_DLV_STS_DSH_050000` | 삭제 |
| 10 | `A_Dawon_DLV_WRK_LST_060000` | 기사 배차 목록 | – | – | 기사 | `A_Dawon_DLV_WRK_LST_060000` | `Route_A_Dawon_DLV_WRK_LST_060000` | `Service_A_Dawon_DLV_WRK_LST_060000` | 삭제 |
| 11 | `A_Dawon_DLV_WRK_REG_060100` | 수거·배송 확인 등록 | `A_Dawon_DLV_WRK_LST_060000` | – | 기사 | `A_Dawon_DLV_WRK_REG_060100` | `Route_A_Dawon_DLV_WRK_REG_060100` | `Service_A_Dawon_DLV_WRK_REG_060100` | 삭제 |
| 12 | `A_Dawon_DLV_CMP_REG_070000` | 배송업체 개설·설정 | – | – | 업체 사장 | `A_Dawon_DLV_CMP_REG_070000` | `Route_A_Dawon_DLV_CMP_REG_070000` | `Service_A_Dawon_DLV_CMP_REG_070000` | 삭제 |
| 13 | `A_Dawon_TSK_TEM_REG_030000` | 대화방 팀 등록 | – | – | 대화방 개설자 | `A_Dawon_TSK_TEM_REG_030000` | `Route_A_Dawon_TSK_TEM_REG_030000` | `Service_A_Dawon_TSK_TEM_REG_030000` | 설계 |
| 14 | `A_Dawon_TSK_CAL_LST_040000` | 팀 일정 달력 | – | – | 대화방 참여자 | `A_Dawon_TSK_CAL_LST_040000` | `Route_A_Dawon_TSK_CAL_LST_040000` | `Service_A_Dawon_TSK_CAL_LST_040000` | 설계 |

### 4.5 WEB 일반 사용자 — 2026-12-20 확장 (`PGM_AREA_CD = USER`)

> 배송업체 사장·관리자·기사 화면이 이 영역에 있습니다. 배송 API는 `requireAuth` + `requireCompanyRole` (또는 `requirePartnerMember`).

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_DLV_PRT_LST_010000` | 거래처 목록 | – | `A_Dawon_DLV_PRT_LST_010000` | 업체 사장·관리자 | `W_Dawon_DLV_PRT_LST_010000` | `Route_W_Dawon_DLV_PRT_LST_010000` | `Service_W_Dawon_DLV_PRT_LST_010000` | 삭제 |
| 2 | `W_Dawon_DLV_PRT_REG_010100` | 거래처 등록 | `W_Dawon_DLV_PRT_LST_010000` | `A_Dawon_DLV_PRT_REG_010100` | 업체 사장·관리자 | `W_Dawon_DLV_PRT_REG_010100` | `Route_W_Dawon_DLV_PRT_REG_010100` | `Service_W_Dawon_DLV_PRT_REG_010100` | 삭제 |
| 3 | `W_Dawon_DLV_DRV_LST_020000` | 기사 목록 | – | `A_Dawon_DLV_DRV_LST_020000` | 업체 사장·관리자 | `W_Dawon_DLV_DRV_LST_020000` | `Route_W_Dawon_DLV_DRV_LST_020000` | `Service_W_Dawon_DLV_DRV_LST_020000` | 삭제 |
| 4 | `W_Dawon_DLV_DRV_REG_020100` | 기사 등록 | `W_Dawon_DLV_DRV_LST_020000` | `A_Dawon_DLV_DRV_REG_020100` | 업체 사장·관리자 | `W_Dawon_DLV_DRV_REG_020100` | `Route_W_Dawon_DLV_DRV_REG_020100` | `Service_W_Dawon_DLV_DRV_REG_020100` | 삭제 |
| 5 | `W_Dawon_DLV_REQ_LST_030000` | 배송 요청 통합 목록 | – | `A_Dawon_DLV_REQ_LST_030000` | 업체 사장·관리자 | `W_Dawon_DLV_REQ_LST_030000` | `Route_W_Dawon_DLV_REQ_LST_030000` | `Service_W_Dawon_DLV_REQ_LST_030000` | 삭제 |
| 6 | `W_Dawon_DLV_REQ_REG_030100` | 배송·반품 요청 등록 | `W_Dawon_DLV_REQ_LST_030000` | `A_Dawon_DLV_REQ_REG_030100` | 소매점·도매점 (관리자 대리) | `W_Dawon_DLV_REQ_REG_030100` | `Route_W_Dawon_DLV_REQ_REG_030100` | `Service_W_Dawon_DLV_REQ_REG_030100` | 삭제 |
| 7 | `W_Dawon_DLV_REQ_DTL_030200` | 배송 요청 상세·취소 | `W_Dawon_DLV_REQ_LST_030000` | `A_Dawon_DLV_REQ_DTL_030200` | 요청자·업체 관리자 | `W_Dawon_DLV_REQ_DTL_030200` | `Route_W_Dawon_DLV_REQ_DTL_030200` | `Service_W_Dawon_DLV_REQ_DTL_030200` | 삭제 |
| 8 | `W_Dawon_DLV_GRP_MNG_040000` | 배송 묶음 조정·기사 배정 | – | `A_Dawon_DLV_GRP_MNG_040000` | 업체 사장·관리자 | `W_Dawon_DLV_GRP_MNG_040000` | `Route_W_Dawon_DLV_GRP_MNG_040000` | `Service_W_Dawon_DLV_GRP_MNG_040000` | 삭제 |
| 9 | `W_Dawon_DLV_STS_DSH_050000` | 당일 실시간 배송 현황 | – | `A_Dawon_DLV_STS_DSH_050000` | 업체 사장·관리자 | `W_Dawon_DLV_STS_DSH_050000` | `Route_W_Dawon_DLV_STS_DSH_050000` | `Service_W_Dawon_DLV_STS_DSH_050000` | 삭제 |
| 10 | `W_Dawon_DLV_WRK_LST_060000` | 기사 배차 목록 | – | `A_Dawon_DLV_WRK_LST_060000` | 기사 | `W_Dawon_DLV_WRK_LST_060000` | `Route_W_Dawon_DLV_WRK_LST_060000` | `Service_W_Dawon_DLV_WRK_LST_060000` | 삭제 |
| 11 | `W_Dawon_DLV_WRK_REG_060100` | 수거·배송 확인 등록 | `W_Dawon_DLV_WRK_LST_060000` | `A_Dawon_DLV_WRK_REG_060100` | 기사 | `W_Dawon_DLV_WRK_REG_060100` | `Route_W_Dawon_DLV_WRK_REG_060100` | `Service_W_Dawon_DLV_WRK_REG_060100` | 삭제 |
| 12 | `W_Dawon_DLV_CMP_REG_070000` | 배송업체 개설·설정 | – | `A_Dawon_DLV_CMP_REG_070000` | 업체 사장 | `W_Dawon_DLV_CMP_REG_070000` | `Route_W_Dawon_DLV_CMP_REG_070000` | `Service_W_Dawon_DLV_CMP_REG_070000` | 삭제 |
| 13 | `W_Dawon_TSK_TEM_REG_030000` | 대화방 팀 등록 | – | `A_Dawon_TSK_TEM_REG_030000` | 대화방 개설자 | `W_Dawon_TSK_TEM_REG_030000` | `Route_W_Dawon_TSK_TEM_REG_030000` | `Service_W_Dawon_TSK_TEM_REG_030000` | 설계 |
| 14 | `W_Dawon_TSK_CAL_LST_040000` | 팀 일정 달력 | – | `A_Dawon_TSK_CAL_LST_040000` | 대화방 참여자 | `W_Dawon_TSK_CAL_LST_040000` | `Route_W_Dawon_TSK_CAL_LST_040000` | `Service_W_Dawon_TSK_CAL_LST_040000` | 설계 |

### 4.6 WEB 관리자 — 2026-12-20 확장 (`PGM_AREA_CD = ADMIN`, 서비스 운영자)

> 모든 업체 데이터를 조회·정정하는 운영 화면입니다. 변경은 사유 10~500자 필수, 업체 채널 미입장(60초 폴링).

| No | FE ID | 화면명 | 상위 ID | 대응 WEB 일반 사용자 | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_DLV_PRT_LST_510000` | 전체 거래처 조회 | – | `W_Dawon_DLV_PRT_LST_010000` | 서비스 운영자 | `W_Dawon_DLV_PRT_LST_510000` | `Route_W_Dawon_DLV_PRT_LST_510000` | `Service_W_Dawon_DLV_PRT_LST_510000` | 삭제 |
| 2 | `W_Dawon_DLV_PRT_REG_510100` | 거래처 정보 정정 | `W_Dawon_DLV_PRT_LST_510000` | `W_Dawon_DLV_PRT_REG_010100` | 서비스 운영자 | `W_Dawon_DLV_PRT_REG_510100` | `Route_W_Dawon_DLV_PRT_REG_510100` | `Service_W_Dawon_DLV_PRT_REG_510100` | 삭제 |
| 3 | `W_Dawon_DLV_DRV_LST_520000` | 전체 기사 조회 | – | `W_Dawon_DLV_DRV_LST_020000` | 서비스 운영자 | `W_Dawon_DLV_DRV_LST_520000` | `Route_W_Dawon_DLV_DRV_LST_520000` | `Service_W_Dawon_DLV_DRV_LST_520000` | 삭제 |
| 4 | `W_Dawon_DLV_DRV_REG_520100` | 기사 소속·상태 정정 | `W_Dawon_DLV_DRV_LST_520000` | `W_Dawon_DLV_DRV_REG_020100` | 서비스 운영자 | `W_Dawon_DLV_DRV_REG_520100` | `Route_W_Dawon_DLV_DRV_REG_520100` | `Service_W_Dawon_DLV_DRV_REG_520100` | 삭제 |
| 5 | `W_Dawon_DLV_REQ_LST_530000` | 전체 배송 요청 조회 | – | `W_Dawon_DLV_REQ_LST_030000` | 서비스 운영자 | `W_Dawon_DLV_REQ_LST_530000` | `Route_W_Dawon_DLV_REQ_LST_530000` | `Service_W_Dawon_DLV_REQ_LST_530000` | 삭제 |
| 6 | `W_Dawon_DLV_REQ_REG_530100` | 배송 요청 장애 대응 대리 등록 | `W_Dawon_DLV_REQ_LST_530000` | `W_Dawon_DLV_REQ_REG_030100` | 서비스 운영자 | `W_Dawon_DLV_REQ_REG_530100` | `Route_W_Dawon_DLV_REQ_REG_530100` | `Service_W_Dawon_DLV_REQ_REG_530100` | 삭제 |
| 7 | `W_Dawon_DLV_REQ_DTL_530200` | 배송 요청 이력·강제 취소 | `W_Dawon_DLV_REQ_LST_530000` | `W_Dawon_DLV_REQ_DTL_030200` | 서비스 운영자 | `W_Dawon_DLV_REQ_DTL_530200` | `Route_W_Dawon_DLV_REQ_DTL_530200` | `Service_W_Dawon_DLV_REQ_DTL_530200` | 삭제 |
| 8 | `W_Dawon_DLV_GRP_MNG_540000` | 전체 묶음·배차 현황 | – | `W_Dawon_DLV_GRP_MNG_040000` | 서비스 운영자 | `W_Dawon_DLV_GRP_MNG_540000` | `Route_W_Dawon_DLV_GRP_MNG_540000` | `Service_W_Dawon_DLV_GRP_MNG_540000` | 삭제 |
| 9 | `W_Dawon_DLV_STS_DSH_550000` | 전체 업체 배송 현황 대시보드 | – | `W_Dawon_DLV_STS_DSH_050000` | 서비스 운영자 | `W_Dawon_DLV_STS_DSH_550000` | `Route_W_Dawon_DLV_STS_DSH_550000` | `Service_W_Dawon_DLV_STS_DSH_550000` | 삭제 |
| 10 | `W_Dawon_DLV_WRK_LST_560000` | 기사 처리 이력 조회 | – | `W_Dawon_DLV_WRK_LST_060000` | 서비스 운영자 | `W_Dawon_DLV_WRK_LST_560000` | `Route_W_Dawon_DLV_WRK_LST_560000` | `Service_W_Dawon_DLV_WRK_LST_560000` | 삭제 |
| 11 | `W_Dawon_DLV_WRK_REG_560100` | 기사 확인 정정 | `W_Dawon_DLV_WRK_LST_560000` | `W_Dawon_DLV_WRK_REG_060100` | 서비스 운영자 | `W_Dawon_DLV_WRK_REG_560100` | `Route_W_Dawon_DLV_WRK_REG_560100` | `Service_W_Dawon_DLV_WRK_REG_560100` | 삭제 |
| 12 | `W_Dawon_DLV_CMP_REG_570000` | 배송업체 승인·정지 관리 | – | `W_Dawon_DLV_CMP_REG_070000` | 서비스 운영자 | `W_Dawon_DLV_CMP_REG_570000` | `Route_W_Dawon_DLV_CMP_REG_570000` | `Service_W_Dawon_DLV_CMP_REG_570000` | 삭제 |
| 13 | `W_Dawon_TSK_TEM_REG_530000` | 전체 팀 관리 | – | `W_Dawon_TSK_TEM_REG_030000` | 서비스 운영자 | `W_Dawon_TSK_TEM_REG_530000` | `Route_W_Dawon_TSK_TEM_REG_530000` | `Service_W_Dawon_TSK_TEM_REG_530000` | 설계 |
| 14 | `W_Dawon_TSK_CAL_LST_540000` | 전체 팀 일정 현황 | – | `W_Dawon_TSK_CAL_LST_040000` | 서비스 운영자 | `W_Dawon_TSK_CAL_LST_540000` | `Route_W_Dawon_TSK_CAL_LST_540000` | `Service_W_Dawon_TSK_CAL_LST_540000` | 설계 |

### 4.7 APP — 2026-12-20 회원·인증·친구 확장 (`AUT` 4 + `MBR` 3)

> 설계서: `docs/Design/10_AUTH_MEMBER.md`, `11_FRIEND_CHAT.md` · 거래별 MD: `docs/App/`·`docs/Web/` (2026-12-20 작성, DB `PGM_STS_CD = ACTIVE`)

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_AUT_SGN_REG_010000` | 회원 가입 | – | – | 미가입자 | `A_Dawon_AUT_SGN_REG_010000` | `Route_A_Dawon_AUT_SGN_REG_010000` | `Service_A_Dawon_AUT_SGN_REG_010000` | 설계 |
| 2 | `A_Dawon_AUT_LGN_DTL_020000` | 로그인 | – | – | 미로그인 회원 | `A_Dawon_AUT_LGN_DTL_020000` | `Route_A_Dawon_AUT_LGN_DTL_020000` | `Service_A_Dawon_AUT_LGN_DTL_020000` | 설계 |
| 3 | `A_Dawon_AUT_LGN_UPD_020100` | 이메일 찾기·비밀번호 변경 | `A_Dawon_AUT_LGN_DTL_020000` | – | 회원 (찾기·재설정은 미로그인) | `A_Dawon_AUT_LGN_UPD_020100` | `Route_A_Dawon_AUT_LGN_UPD_020100` | `Service_A_Dawon_AUT_LGN_UPD_020100` | 설계 |
| 4 | `A_Dawon_AUT_DEV_LST_030000` | 로그인 기기 관리 | – | – | 회원 본인 | `A_Dawon_AUT_DEV_LST_030000` | `Route_A_Dawon_AUT_DEV_LST_030000` | `Service_A_Dawon_AUT_DEV_LST_030000` | 설계 |
| 5 | `A_Dawon_MBR_INV_REG_020000` | 회원 초대 | – | – | 회원 | `A_Dawon_MBR_INV_REG_020000` | `Route_A_Dawon_MBR_INV_REG_020000` | `Service_A_Dawon_MBR_INV_REG_020000` | 설계 |
| 6 | `A_Dawon_MBR_FRD_LST_030000` | 친구 목록 | – | – | 회원 | `A_Dawon_MBR_FRD_LST_030000` | `Route_A_Dawon_MBR_FRD_LST_030000` | `Service_A_Dawon_MBR_FRD_LST_030000` | 설계 |
| 7 | `A_Dawon_MBR_FRD_REG_030100` | 친구 찾기·요청 | `A_Dawon_MBR_FRD_LST_030000` | – | 회원 | `A_Dawon_MBR_FRD_REG_030100` | `Route_A_Dawon_MBR_FRD_REG_030100` | `Service_A_Dawon_MBR_FRD_REG_030100` | 설계 |
| 8 | `A_Dawon_MBR_INV_LST_020100` | 받은 초대·소속 수락 | `A_Dawon_MBR_INV_REG_020000` | – | 회원 | `A_Dawon_MBR_INV_LST_020100` | `Route_A_Dawon_MBR_INV_LST_020100` | `Service_A_Dawon_MBR_INV_LST_020100` | 설계 |

### 4.8 WEB 일반 사용자 — 2026-12-20 회원·인증·친구 확장 (`PGM_AREA_CD = USER`)

> 가입·로그인·찾기 API는 로그인 전에 호출하므로 `requireAuth` 대신 요청 한도(IP·번호)를 적용합니다.

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_AUT_SGN_REG_010000` | 회원 가입 | – | `A_Dawon_AUT_SGN_REG_010000` | 미가입자 | `W_Dawon_AUT_SGN_REG_010000` | `Route_W_Dawon_AUT_SGN_REG_010000` | `Service_W_Dawon_AUT_SGN_REG_010000` | 설계 |
| 2 | `W_Dawon_AUT_LGN_DTL_020000` | 로그인 | – | `A_Dawon_AUT_LGN_DTL_020000` | 미로그인 회원 | `W_Dawon_AUT_LGN_DTL_020000` | `Route_W_Dawon_AUT_LGN_DTL_020000` | `Service_W_Dawon_AUT_LGN_DTL_020000` | 설계 |
| 3 | `W_Dawon_AUT_LGN_UPD_020100` | 이메일 찾기·비밀번호 변경 | `W_Dawon_AUT_LGN_DTL_020000` | `A_Dawon_AUT_LGN_UPD_020100` | 회원 (찾기·재설정은 미로그인) | `W_Dawon_AUT_LGN_UPD_020100` | `Route_W_Dawon_AUT_LGN_UPD_020100` | `Service_W_Dawon_AUT_LGN_UPD_020100` | 설계 |
| 4 | `W_Dawon_AUT_DEV_LST_030000` | 로그인 기기 관리 | – | `A_Dawon_AUT_DEV_LST_030000` | 회원 본인 | `W_Dawon_AUT_DEV_LST_030000` | `Route_W_Dawon_AUT_DEV_LST_030000` | `Service_W_Dawon_AUT_DEV_LST_030000` | 설계 |
| 5 | `W_Dawon_MBR_INV_REG_020000` | 회원 초대 | – | `A_Dawon_MBR_INV_REG_020000` | 회원 | `W_Dawon_MBR_INV_REG_020000` | `Route_W_Dawon_MBR_INV_REG_020000` | `Service_W_Dawon_MBR_INV_REG_020000` | 설계 |
| 6 | `W_Dawon_MBR_FRD_LST_030000` | 친구 목록 | – | `A_Dawon_MBR_FRD_LST_030000` | 회원 | `W_Dawon_MBR_FRD_LST_030000` | `Route_W_Dawon_MBR_FRD_LST_030000` | `Service_W_Dawon_MBR_FRD_LST_030000` | 설계 |
| 7 | `W_Dawon_MBR_FRD_REG_030100` | 친구 찾기·요청 | `W_Dawon_MBR_FRD_LST_030000` | `A_Dawon_MBR_FRD_REG_030100` | 회원 | `W_Dawon_MBR_FRD_REG_030100` | `Route_W_Dawon_MBR_FRD_REG_030100` | `Service_W_Dawon_MBR_FRD_REG_030100` | 설계 |
| 8 | `W_Dawon_MBR_INV_LST_020100` | 받은 초대·소속 수락 | `W_Dawon_MBR_INV_REG_020000` | `A_Dawon_MBR_INV_LST_020100` | 회원 | `W_Dawon_MBR_INV_LST_020100` | `Route_W_Dawon_MBR_INV_LST_020100` | `Service_W_Dawon_MBR_INV_LST_020100` | 설계 |

### 4.9 WEB 관리자 — 2026-12-20 회원·인증·친구 확장 (`PGM_AREA_CD = ADMIN`)

> 관리자는 비밀번호를 정하거나 볼 수 없고(잠금 해제만), 친구 목록을 조회하지 않습니다(건수·신고만). 변경은 사유 10~500자 필수.

| No | FE ID | 화면명 | 상위 ID | 대응 WEB 일반 사용자 | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_AUT_SGN_REG_510000` | 가입·인증 현황 | – | `W_Dawon_AUT_SGN_REG_010000` | 서비스 운영자 | `W_Dawon_AUT_SGN_REG_510000` | `Route_W_Dawon_AUT_SGN_REG_510000` | `Service_W_Dawon_AUT_SGN_REG_510000` | 설계 |
| 2 | `W_Dawon_AUT_LGN_DTL_520000` | 로그인 이력 조회·잠금 해제 | – | `W_Dawon_AUT_LGN_DTL_020000` | 서비스 운영자 | `W_Dawon_AUT_LGN_DTL_520000` | `Route_W_Dawon_AUT_LGN_DTL_520000` | `Service_W_Dawon_AUT_LGN_DTL_520000` | 설계 |
| 3 | `W_Dawon_AUT_LGN_UPD_520100` | 비밀번호 변경 이력 조회 | `W_Dawon_AUT_LGN_DTL_520000` | `W_Dawon_AUT_LGN_UPD_020100` | 서비스 운영자 | `W_Dawon_AUT_LGN_UPD_520100` | `Route_W_Dawon_AUT_LGN_UPD_520100` | `Service_W_Dawon_AUT_LGN_UPD_520100` | 설계 |
| 4 | `W_Dawon_AUT_DEV_LST_530000` | 회원 기기 조회·강제 로그아웃 | – | `W_Dawon_AUT_DEV_LST_030000` | 서비스 운영자 | `W_Dawon_AUT_DEV_LST_530000` | `Route_W_Dawon_AUT_DEV_LST_530000` | `Service_W_Dawon_AUT_DEV_LST_530000` | 설계 |
| 5 | `W_Dawon_MBR_INV_REG_520000` | 초대 현황 | – | `W_Dawon_MBR_INV_REG_020000` | 서비스 운영자 | `W_Dawon_MBR_INV_REG_520000` | `Route_W_Dawon_MBR_INV_REG_520000` | `Service_W_Dawon_MBR_INV_REG_520000` | 설계 |
| 6 | `W_Dawon_MBR_FRD_LST_530000` | 친구 요청·신고 현황 | – | `W_Dawon_MBR_FRD_LST_030000` | 서비스 운영자 | `W_Dawon_MBR_FRD_LST_530000` | `Route_W_Dawon_MBR_FRD_LST_530000` | `Service_W_Dawon_MBR_FRD_LST_530000` | 설계 |
| 7 | `W_Dawon_MBR_FRD_REG_530100` | 친구 요청 제한 관리 | `W_Dawon_MBR_FRD_LST_530000` | `W_Dawon_MBR_FRD_REG_030100` | 서비스 운영자 | `W_Dawon_MBR_FRD_REG_530100` | `Route_W_Dawon_MBR_FRD_REG_530100` | `Service_W_Dawon_MBR_FRD_REG_530100` | 설계 |
| 8 | `W_Dawon_MBR_INV_LST_520100` | 소속 수락 현황 | `W_Dawon_MBR_INV_REG_520000` | `W_Dawon_MBR_INV_LST_020100` | 서비스 운영자 | `W_Dawon_MBR_INV_LST_520100` | `Route_W_Dawon_MBR_INV_LST_520100` | `Service_W_Dawon_MBR_INV_LST_520100` | 설계 |

### 4.10 WEB 관리자 — 2026-12-21 시스템 관리 (`SYS`, 관리자 전용)

> 설계서: `docs/Design/13_SYS_AUTH_SITE.md` (결정 D-24) · APP·WEB 일반 사용자 대응 화면이 없는 관리자 전용 운영 화면입니다(`PROJECT_GUIDE.md` §5.3). 접근: `requireAdmin` + `requirePgmAuth` + `USER_TYPE_CD='STAFF'`.

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_SYS_PGM_MNG_510000` | 회원 구분별 화면 권한 관리 | – | – | 공간다원 직원 관리자 | `W_Dawon_SYS_PGM_MNG_510000` | `Route_W_Dawon_SYS_PGM_MNG_510000` | `Service_W_Dawon_SYS_PGM_MNG_510000` | 설계 |
| 2 | `W_Dawon_SYS_PGM_MNG_510100` | 회원별 권한 예외 관리 | `W_Dawon_SYS_PGM_MNG_510000` | – | 공간다원 직원 관리자 | `W_Dawon_SYS_PGM_MNG_510100` | `Route_W_Dawon_SYS_PGM_MNG_510100` | `Service_W_Dawon_SYS_PGM_MNG_510100` | 설계 |
| 3 | `W_Dawon_SYS_SIT_MNG_520000` | 사이트·키 관리 | – | – | 공간다원 직원 관리자 | `W_Dawon_SYS_SIT_MNG_520000` | `Route_W_Dawon_SYS_SIT_MNG_520000` | `Service_W_Dawon_SYS_SIT_MNG_520000` | 설계 |
| 4 | `W_Dawon_SYS_SYM_MNG_530000` | 공간톡 심볼 관리 | – | – | 공간다원 직원 관리자 | `W_Dawon_SYS_SYM_MNG_530000` | `Route_W_Dawon_SYS_SYM_MNG_530000` | `Service_W_Dawon_SYS_SYM_MNG_530000` | 설계 |

### 4.11 APP — 2026-12-21 공간다원 홈페이지 (`HOM` 4)

> 설계서: `docs/Design/12_GONGGAN_HOMEPAGE.md` (결정 D-23·D-25) · 2026-12-21 거래별 MD 작성 완료(DB `PGM_STS_CD = ACTIVE`).

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_HOM_PLT_LST_010000` | 공간다원 홈 | – | – | 방문자·회원 | `A_Dawon_HOM_PLT_LST_010000` | `Route_A_Dawon_HOM_PLT_LST_010000` | `Service_A_Dawon_HOM_PLT_LST_010000` | 설계 |
| 2 | `A_Dawon_HOM_PLT_DTL_010100` | 플랫폼 상세 | `A_Dawon_HOM_PLT_LST_010000` | – | 방문자·회원 | `A_Dawon_HOM_PLT_DTL_010100` | `Route_A_Dawon_HOM_PLT_DTL_010100` | `Service_A_Dawon_HOM_PLT_DTL_010100` | 설계 |
| 3 | `A_Dawon_HOM_MYP_DSH_020000` | 회원 홈 | – | – | 로그인 회원 | `A_Dawon_HOM_MYP_DSH_020000` | `Route_A_Dawon_HOM_MYP_DSH_020000` | `Service_A_Dawon_HOM_MYP_DSH_020000` | 설계 |
| 4 | `A_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | – | – | 공간다원 직원 | `A_Dawon_HOM_STF_DSH_030000` | `Route_A_Dawon_HOM_STF_DSH_030000` | `Service_A_Dawon_HOM_STF_DSH_030000` | 설계 |

### 4.12 WEB 일반 사용자 — 2026-12-21 공간다원 홈페이지 (`PGM_AREA_CD = USER`)

> `gonggandawon.kr/`의 첫 화면이 `W_Dawon_HOM_PLT_LST_010000`입니다. 홈·상세는 공개, 회원 홈은 `requireAuth`, 직원 전용 홈은 `USER_TYPE_CD='STAFF'`.

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_HOM_PLT_LST_010000` | 공간다원 홈 | – | `A_Dawon_HOM_PLT_LST_010000` | 방문자·회원 | `W_Dawon_HOM_PLT_LST_010000` | `Route_W_Dawon_HOM_PLT_LST_010000` | `Service_W_Dawon_HOM_PLT_LST_010000` | 설계 |
| 2 | `W_Dawon_HOM_PLT_DTL_010100` | 플랫폼 상세 | `W_Dawon_HOM_PLT_LST_010000` | `A_Dawon_HOM_PLT_DTL_010100` | 방문자·회원 | `W_Dawon_HOM_PLT_DTL_010100` | `Route_W_Dawon_HOM_PLT_DTL_010100` | `Service_W_Dawon_HOM_PLT_DTL_010100` | 설계 |
| 3 | `W_Dawon_HOM_MYP_DSH_020000` | 회원 홈 | – | `A_Dawon_HOM_MYP_DSH_020000` | 로그인 회원 | `W_Dawon_HOM_MYP_DSH_020000` | `Route_W_Dawon_HOM_MYP_DSH_020000` | `Service_W_Dawon_HOM_MYP_DSH_020000` | 설계 |
| 4 | `W_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | – | `A_Dawon_HOM_STF_DSH_030000` | 공간다원 직원 | `W_Dawon_HOM_STF_DSH_030000` | `Route_W_Dawon_HOM_STF_DSH_030000` | `Service_W_Dawon_HOM_STF_DSH_030000` | 설계 |

### 4.13 WEB 관리자 — 2026-12-21 공간다원 홈페이지 (`PGM_AREA_CD = ADMIN`)

> 대응 APP 열에는 미러링하는 WEB 일반 사용자 화면 ID를 적습니다.

| No | FE ID | 화면명 | 상위 ID | 대응 APP | 주 사용자 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_HOM_PLT_LST_510000` | 홈페이지 플랫폼 노출 관리 | – | `W_Dawon_HOM_PLT_LST_010000` | 서비스 운영자(직원) | `W_Dawon_HOM_PLT_LST_510000` | `Route_W_Dawon_HOM_PLT_LST_510000` | `Service_W_Dawon_HOM_PLT_LST_510000` | 설계 |
| 2 | `W_Dawon_HOM_PLT_DTL_510100` | 플랫폼 영상 관리 | `W_Dawon_HOM_PLT_LST_510000` | `W_Dawon_HOM_PLT_DTL_010100` | 서비스 운영자(직원) | `W_Dawon_HOM_PLT_DTL_510100` | `Route_W_Dawon_HOM_PLT_DTL_510100` | `Service_W_Dawon_HOM_PLT_DTL_510100` | 설계 |
| 3 | `W_Dawon_HOM_MYP_DSH_520000` | 홈페이지 공지 관리 | – | `W_Dawon_HOM_MYP_DSH_020000` | 서비스 운영자(직원) | `W_Dawon_HOM_MYP_DSH_520000` | `Route_W_Dawon_HOM_MYP_DSH_520000` | `Service_W_Dawon_HOM_MYP_DSH_520000` | 설계 |
| 4 | `W_Dawon_HOM_STF_DSH_530000` | 앱 링크 문자 발송 현황 | – | `W_Dawon_HOM_STF_DSH_030000` | 서비스 운영자(직원) | `W_Dawon_HOM_STF_DSH_530000` | `Route_W_Dawon_HOM_STF_DSH_530000` | `Service_W_Dawon_HOM_STF_DSH_530000` | 설계 |

### 4.14 직원 전용 거래·화면 (2026-12-21, D-29)

> 공간다원 직원(`USER_TYPE_CD='STAFF'`)만 쓰는 거래·화면을 따로 모은 목록입니다. 화면 권한 `TB_PGM_AUTH`는 `STAFF`에만 `ALLOW`이고, 관리자 영역은 `requireAdmin`(`USER_ROLE_CD='ADMIN'`)을 함께 적용합니다. 새 관리자·직원 전용 화면을 채번하면 이 표에 추가합니다. 공간톡(대화·일정·배송·회원) 일반 화면은 일반 회원·직원 누구나 씁니다.

**① 직원 전용 영역 (`PGM_AREA_CD = STAFF`, Root 01~50)**

| No | FE ID | 화면명 | 채널 | 접근 |
|---|---|---|---|---|
| 1 | `A_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | APP | `requireAuth` + `requirePgmAuth`(STAFF) + Service 직원 재확인 |
| 2 | `W_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | WEB | `requireAuth` + `requirePgmAuth`(STAFF) + Service 직원 재확인 |
| – | `I_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 (D-72) | iOS | 위와 같음 |
| 3 | `W_Dawon_PRJ_INF_LST_010000` | 프로젝트 목록 (2027-01-01) | WEB | 위와 같음 |
| 4 | `W_Dawon_PRJ_INF_REG_010150` | 프로젝트 기본정보 등록 (2027-01-01) | WEB | 위와 같음 |
| 5 | `W_Dawon_PRJ_AIP_WIZ_010100` | AI 프롬프트 생성 마법사 (2027-01-01) | WEB | 위와 같음 |

**② 관리자 영역 (`PGM_AREA_CD = ADMIN`, Root 51~99, 45개 — 이 중 `DLV` 12개는 삭제)**

| No | 대분류 | FE ID | 화면명 |
|---|---|---|---|
| 1 | `MBR` | `W_Dawon_MBR_FRD_LST_530000` | 친구 요청·신고 현황 |
| 2 | `MBR` | `W_Dawon_MBR_FRD_REG_530100` | 친구 요청 제한 관리 |
| 3 | `MBR` | `W_Dawon_MBR_GRP_LST_510000` | 전체 그룹·회원 관리 목록 |
| 4 | `MBR` | `W_Dawon_MBR_GRP_REG_510100` | 회원·그룹 대리 및 일괄 등록 |
| 5 | `MBR` | `W_Dawon_MBR_INV_LST_520100` | 소속 수락 현황 |
| 6 | `MBR` | `W_Dawon_MBR_INV_REG_520000` | 초대 현황 |
| 7 | `AUT` | `W_Dawon_AUT_DEV_LST_530000` | 회원 기기 조회·강제 로그아웃 |
| 8 | `AUT` | `W_Dawon_AUT_LGN_DTL_520000` | 로그인 이력 조회·잠금 해제 |
| 9 | `AUT` | `W_Dawon_AUT_LGN_UPD_520100` | 비밀번호 변경 이력 조회 |
| 10 | `AUT` | `W_Dawon_AUT_SGN_REG_510000` | 가입·인증 현황 |
| 11 | `CHT` | `W_Dawon_CHT_ROM_DTL_520000` | 대화방 운영 관리 |
| 12 | `CHT` | `W_Dawon_CHT_ROM_LST_510000` | 전체 대화방 목록 |
| 13 | `CHT` | `W_Dawon_CHT_ROM_REG_510100` | 그룹 공지 대화방 일괄 개설 |
| 14 | `TSK` | `W_Dawon_TSK_CAL_LST_540000` | 전체 팀 일정 현황 |
| 15 | `TSK` | `W_Dawon_TSK_SHR_REG_510000` | 관리자 업무 배정 등록 |
| 16 | `TSK` | `W_Dawon_TSK_STS_DSH_520000` | 전체 업무 현황 대시보드 |
| 17 | `TSK` | `W_Dawon_TSK_STS_REG_510200` | 업무 상태 이력·증빙 관리 |
| 18 | `TSK` | `W_Dawon_TSK_TEM_REG_530000` | 전체 팀 관리 |
| 19 | `DLV` | `W_Dawon_DLV_CMP_REG_570000` | 배송업체 승인·정지 관리 (삭제, D-53) |
| 20 | `DLV` | `W_Dawon_DLV_DRV_LST_520000` | 전체 기사 조회 (삭제, D-53) |
| 21 | `DLV` | `W_Dawon_DLV_DRV_REG_520100` | 기사 소속·상태 정정 (삭제, D-53) |
| 22 | `DLV` | `W_Dawon_DLV_GRP_MNG_540000` | 전체 묶음·배차 현황 (삭제, D-53) |
| 23 | `DLV` | `W_Dawon_DLV_PRT_LST_510000` | 전체 거래처 조회 (삭제, D-53) |
| 24 | `DLV` | `W_Dawon_DLV_PRT_REG_510100` | 거래처 정보 정정 (삭제, D-53) |
| 25 | `DLV` | `W_Dawon_DLV_REQ_DTL_530200` | 배송 요청 이력·강제 취소 (삭제, D-53) |
| 26 | `DLV` | `W_Dawon_DLV_REQ_LST_530000` | 전체 배송 요청 조회 (삭제, D-53) |
| 27 | `DLV` | `W_Dawon_DLV_REQ_REG_530100` | 배송 요청 장애 대응 대리 등록 (삭제, D-53) |
| 28 | `DLV` | `W_Dawon_DLV_STS_DSH_550000` | 전체 업체 배송 현황 대시보드 (삭제, D-53) |
| 29 | `DLV` | `W_Dawon_DLV_WRK_LST_560000` | 기사 처리 이력 조회 (삭제, D-53) |
| 30 | `DLV` | `W_Dawon_DLV_WRK_REG_560100` | 기사 확인 정정 (삭제, D-53) |
| 31 | `HOM` | `W_Dawon_HOM_MYP_DSH_520000` | 홈페이지 공지 관리 |
| 32 | `HOM` | `W_Dawon_HOM_PLT_DTL_510100` | 플랫폼 영상 관리 |
| 33 | `HOM` | `W_Dawon_HOM_PLT_LST_510000` | 홈페이지 플랫폼 노출 관리 |
| 34 | `HOM` | `W_Dawon_HOM_STF_DSH_530000` | 앱 링크 문자 발송 현황 |
| 35 | `SYS` | `W_Dawon_SYS_PGM_MNG_510000` | 회원 구분별 화면 권한 관리 |
| 36 | `SYS` | `W_Dawon_SYS_PGM_MNG_510100` | 회원별 권한 예외 관리 |
| 37 | `SYS` | `W_Dawon_SYS_SIT_MNG_520000` | 사이트·키 관리 |
| 38 | `SYS` | `W_Dawon_SYS_SYM_MNG_530000` | 공간톡 심볼 관리 |
| 39 | `MBR` | `W_Dawon_MBR_PRF_UPD_540000` | 사업자 정보 확인 (2026-12-25, D-34) |
| 40 | `PRJ` | `W_Dawon_PRJ_AIP_APR_510100` | 프롬프트 승인·반려 (2027-01-01, D-50) |
| 41 | `SYS` | `W_Dawon_SYS_COD_MNG_540000` | 공통 코드 관리 (2027-01-01, D-60) |
| 42 | `SYS` | `W_Dawon_SYS_MSG_MNG_550000` | 공통 메시지 관리 (2027-01-01, D-60) |
| 43 | `MBR` | `W_Dawon_MBR_NTC_LST_550000` | 알림 발송 현황 (2027-01-01, D-60) |
| 44 | `HOM` | `W_Dawon_HOM_TRM_LST_540000` | 약관 등록·게시 관리 (2027-01-01, D-61) |
| 45 | `MBR` | `W_Dawon_MBR_PRF_DEL_540100` | 탈퇴 현황·대신 처리 (2027-01-01, D-70) |

### 4.15 회원 정보·사업자 정보 — 2026-12-25 (`MBR` Root 04, D-34)

> 근거: `docs/Design/README.md` D-34. 회원상세구분(없음 / 판매점(도매점) / 구매점(소매점) / 배송사)과 사업자 정보를 관리하고, 공간다원 직원이 확인하면 대화방에서 배송(주문)을 등록·취소합니다. APP은 MD만 작성(코드는 `App/Dawon` 골격 뒤).

| No | FE ID | 화면명 | 상위 ID | 대응 | 영역 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_MBR_PRF_UPD_040000` | 회원 정보·사업자 정보 | – | – | APP | `A_Dawon_MBR_PRF_UPD_040000` | `Route_A_Dawon_MBR_PRF_UPD_040000` | `Service_A_Dawon_MBR_PRF_UPD_040000` | 설계 |
| 2 | `W_Dawon_MBR_PRF_UPD_040000` | 회원 정보·사업자 정보 | – | `A_Dawon_MBR_PRF_UPD_040000` | WEB 일반 사용자 (`USER`) | `W_Dawon_MBR_PRF_UPD_040000` | `Route_W_Dawon_MBR_PRF_UPD_040000` | `Service_W_Dawon_MBR_PRF_UPD_040000` | 설계 |
| 3 | `W_Dawon_MBR_PRF_UPD_540000` | 사업자 정보 확인 | – | `W_Dawon_MBR_PRF_UPD_040000` | WEB 관리자 (`ADMIN`) | `W_Dawon_MBR_PRF_UPD_540000` | `Route_W_Dawon_MBR_PRF_UPD_540000` | `Service_W_Dawon_MBR_PRF_UPD_540000` | 설계 |

### 4.16 프로젝트 관리 — 2027-01-01 (`PRJ`, D-50)

> 근거: `docs/Design/14_PRJ_MANAGEMENT.md`. 직원 전용이라 APP·회원 화면을 채번하지 않습니다.

| No | FE ID | 화면명 | 상위 ID | 대응 | 영역 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `W_Dawon_PRJ_INF_LST_010000` | 프로젝트 목록 | – | – | WEB 직원 전용 (`STAFF`) | `W_Dawon_PRJ_INF_LST_010000` | `Route_W_Dawon_PRJ_INF_LST_010000` | `Service_W_Dawon_PRJ_INF_LST_010000` | 설계 |
| 2 | `W_Dawon_PRJ_INF_REG_010150` | 프로젝트 기본정보 등록 | `W_Dawon_PRJ_INF_LST_010000` | – | WEB 직원 전용 (`STAFF`) | `W_Dawon_PRJ_INF_REG_010150` | `Route_W_Dawon_PRJ_INF_REG_010150` | `Service_W_Dawon_PRJ_INF_REG_010150` | 설계 |
| 3 | `W_Dawon_PRJ_AIP_WIZ_010100` | AI 프롬프트 생성 마법사 | `W_Dawon_PRJ_INF_LST_010000` | – | WEB 직원 전용 (`STAFF`) | `W_Dawon_PRJ_AIP_WIZ_010100` | `Route_W_Dawon_PRJ_AIP_WIZ_010100` | `Service_W_Dawon_PRJ_AIP_WIZ_010100` | 설계 |
| 4 | `W_Dawon_PRJ_AIP_APR_510100` | 프롬프트 승인·반려 | – | – | WEB 관리자 (`ADMIN`) | `W_Dawon_PRJ_AIP_APR_510100` | `Route_W_Dawon_PRJ_AIP_APR_510100` | `Service_W_Dawon_PRJ_AIP_APR_510100` | 설계 |

### 4.17 공통 코드·메시지 관리, 알림함 — 2027-01-01 (D-60)

> 근거: `docs/Design/README.md` D-60. `A_Dawon_MBR_NTC_LST_050000`은 명세만 작성했고 코드는 9단계에서 만듭니다. `W_Dawon_MBR_NTC_LST_550000`은 2027-01-01 개발 완료(D-66)(`16_DEV_SCHEDULE.md`).

| No | FE ID | 화면명 | 상위 ID | 대응 | 영역 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_MBR_NTC_LST_050000` | 알림함 | – | – | APP | `A_Dawon_MBR_NTC_LST_050000` | `Route_A_Dawon_MBR_NTC_LST_050000` | `Service_A_Dawon_MBR_NTC_LST_050000` | 설계 |
| 2 | `W_Dawon_MBR_NTC_LST_050000` | 알림함 | – | `A_Dawon_MBR_NTC_LST_050000` | WEB 일반 사용자 (`USER`) | `W_Dawon_MBR_NTC_LST_050000` | `Route_W_Dawon_MBR_NTC_LST_050000` | `Service_W_Dawon_MBR_NTC_LST_050000` | 설계 |
| 3 | `W_Dawon_MBR_NTC_LST_550000` | 알림 발송 현황 | – | `W_Dawon_MBR_NTC_LST_050000` | WEB 관리자 (`ADMIN`) | `W_Dawon_MBR_NTC_LST_550000` | `Route_W_Dawon_MBR_NTC_LST_550000` | `Service_W_Dawon_MBR_NTC_LST_550000` | 설계 |
| 4 | `W_Dawon_SYS_COD_MNG_540000` | 공통 코드 관리 | – | – | WEB 관리자 (`ADMIN`) | `W_Dawon_SYS_COD_MNG_540000` | `Route_W_Dawon_SYS_COD_MNG_540000` | `Service_W_Dawon_SYS_COD_MNG_540000` | 설계 |
| 5 | `W_Dawon_SYS_MSG_MNG_550000` | 공통 메시지 관리 | – | – | WEB 관리자 (`ADMIN`) | `W_Dawon_SYS_MSG_MNG_550000` | `Route_W_Dawon_SYS_MSG_MNG_550000` | `Service_W_Dawon_SYS_MSG_MNG_550000` | 설계 |

### 4.18 약관 조회 — 2027-01-01 (`HOM` Root 04, D-61)

> `A_Dawon_HOM_TRM_LST_040000`은 명세만 작성했고 코드는 9단계에서 만듭니다. `W_Dawon_HOM_TRM_LST_540000`은 2027-01-01 개발 완료(D-66).

| No | FE ID | 화면명 | 상위 ID | 대응 | 영역 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_HOM_TRM_LST_040000` | 약관 조회 | – | – | APP | `A_Dawon_HOM_TRM_LST_040000` | `Route_A_Dawon_HOM_TRM_LST_040000` | `Service_A_Dawon_HOM_TRM_LST_040000` | 설계 |
| 2 | `W_Dawon_HOM_TRM_LST_040000` | 약관 조회 | – | `A_Dawon_HOM_TRM_LST_040000` | WEB 일반 사용자 (`USER`, 공개) | `W_Dawon_HOM_TRM_LST_040000` | `Route_W_Dawon_HOM_TRM_LST_040000` | `Service_W_Dawon_HOM_TRM_LST_040000` | 설계 |
| 3 | `W_Dawon_HOM_TRM_LST_540000` | 약관 등록·게시 관리 | – | `W_Dawon_HOM_TRM_LST_040000` | WEB 관리자 (`ADMIN`) | `W_Dawon_HOM_TRM_LST_540000` | `Route_W_Dawon_HOM_TRM_LST_540000` | `Service_W_Dawon_HOM_TRM_LST_540000` | 설계 |

### 4.19 회원 탈퇴 — 2027-01-01 (`MBR` Root 04 Child 01, D-70)

> 근거: `docs/Design/10_AUTH_MEMBER.md` §12. `A_Dawon_MBR_PRF_DEL_040100`은 명세만 작성했고 코드는 9단계에서 만듭니다. 지우는 SQL은 공통 `common/mbr/withdraw.js`에만 있습니다.

| No | FE ID | 화면명 | 상위 ID | 대응 | 영역 | BE ID | Route | Service | 상태 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `A_Dawon_MBR_PRF_DEL_040100` | 회원 탈퇴 | `A_Dawon_MBR_PRF_UPD_040000` | – | APP | `A_Dawon_MBR_PRF_DEL_040100` | `Route_A_Dawon_MBR_PRF_DEL_040100` | `Service_A_Dawon_MBR_PRF_DEL_040100` | 설계 |
| 2 | `W_Dawon_MBR_PRF_DEL_040100` | 회원 탈퇴 | `W_Dawon_MBR_PRF_UPD_040000` | `A_Dawon_MBR_PRF_DEL_040100` | WEB 일반 사용자 (`USER`) | `W_Dawon_MBR_PRF_DEL_040100` | `Route_W_Dawon_MBR_PRF_DEL_040100` | `Service_W_Dawon_MBR_PRF_DEL_040100` | 설계 |
| 3 | `W_Dawon_MBR_PRF_DEL_540100` | 탈퇴 현황·대신 처리 | `W_Dawon_MBR_PRF_UPD_540000` | `W_Dawon_MBR_PRF_DEL_040100` | WEB 관리자 (`ADMIN`) | `W_Dawon_MBR_PRF_DEL_540100` | `Route_W_Dawon_MBR_PRF_DEL_540100` | `Service_W_Dawon_MBR_PRF_DEL_540100` | 설계 |

## 5. API 경로

### 5.1 APP

| BE ID | Method | 경로 | 기능 |
|---|---|---|---|
| `A_Dawon_MBR_GRP_LST_010000` | GET | `/api/android/dawon/mbr/grp/lst/010000` | 내 그룹 목록 |
|  | GET | `/api/android/dawon/mbr/grp/lst/010000/members?grpId=` | 그룹별 회원 목록 |
|  | PUT | `/api/android/dawon/mbr/grp/lst/010000/leave` | 그룹 나가기 (2027-01-02) |
|  | PUT | `/api/android/dawon/mbr/grp/lst/010000/member/remove` | 회원 제외·가입 요청 취소 (2027-01-02) |
|  | PUT | `/api/android/dawon/mbr/grp/lst/010000/role` | 역할 변경·그룹장 넘기기 (2027-01-02) |
|  | PUT | `/api/android/dawon/mbr/grp/lst/010000/delete` | 그룹 삭제 (2027-01-02) |
| `A_Dawon_MBR_GRP_REG_010100` | POST | `/api/android/dawon/mbr/grp/reg/010100/check` | (보류 2027-01-02, D-72) 회원 중복 확인 |
|  | POST | `/api/android/dawon/mbr/grp/reg/010100` | 회원·그룹 등록 |
|  | GET | `/api/android/dawon/mbr/grp/reg/010100?grpId=` | 등록 화면 정보 (2027-01-02) |
|  | POST | `/api/android/dawon/mbr/grp/reg/010100/search` | 친구가 아닌 회원 찾기 (2027-01-02) |
|  | POST | `/api/android/dawon/mbr/grp/reg/010100/members` | 기존 그룹에 회원 추가 (2027-01-02) |
|  | PUT | `/api/android/dawon/mbr/grp/reg/010100` | 그룹 정보 수정 (2027-01-02) |
| `A_Dawon_CHT_ROM_LST_010000` | GET | `/api/android/dawon/cht/rom/lst/010000` | 내 대화방 목록 |
| `A_Dawon_CHT_ROM_REG_010100` | POST | `/api/android/dawon/cht/rom/reg/010100` | 대화방 개설 |
|  | GET | `/api/android/dawon/cht/rom/reg/010100/candidates` | 대화 상대 후보 — 내 친구 (2027-01-02) |
|  | POST | `/api/android/dawon/cht/rom/reg/010100/users/search` | 직원 회원 검색 (직원만, F-16) (2027-01-02) |
| `A_Dawon_CHT_ROM_DTL_020000` | GET | `/api/android/dawon/cht/rom/dtl/020000?roomId=` | 대화방 초기 정보 + 요약 바 |
|  | GET | `/api/android/dawon/cht/rom/dtl/020000/messages?roomId=&beforeMsgId=` | 이전 메시지 조회 |
|  | PUT | `/api/android/dawon/cht/rom/dtl/020000/noti` | (보류 2027-01-02, D-72) 방별 알림 단계 (F-11) |
|  | POST | `/api/android/dawon/cht/rom/dtl/020000/invite` | (보류 2027-01-02, D-72) 그룹방 친구 초대 (F-11) |
|  | POST | `/api/android/dawon/cht/rom/dtl/020000/dlv` | (보류 2027-01-02, D-72) 확인 카드 배송 요청 등록 (F-01) |
|  | PUT | `/api/android/dawon/cht/rom/dtl/020000/dlv/reject` | (보류 2027-01-02, D-72) 확인 카드 무시 (F-01) |
|  | GET | `/api/android/dawon/cht/rom/dtl/020000/tasks?roomId=&teamId=&myYn=&taskStsCd=` | 할 일 탭 (F-01) |
|  | GET | `/api/android/dawon/cht/rom/dtl/020000/dlv?roomId=&dlvDt=` | (보류 2027-01-02, D-72) 배송 탭 (F-01) |
|  | GET | `/api/android/dawon/cht/rom/dtl/020000/files?roomId=&fileTypeCd=&page=` | (보류 2027-01-02, D-72) 파일 탭 (F-05) |
|  | POST | `/api/android/dawon/cht/rom/dtl/020000/files/presign` | (보류 2027-01-02, D-72) 사진·파일 업로드 URL (F-05) |
|  | POST | `/api/android/dawon/cht/rom/dtl/020000/files` | (보류 2027-01-02, D-72) 파일 메시지 등록 (F-05) |
|  | GET | `/api/android/dawon/cht/rom/dtl/020000/files/url?fileId=` | (보류 2027-01-02, D-72) 다운로드 URL, 만료 차단 (F-05) |
|  | PUT | `/api/android/dawon/cht/rom/dtl/020000/read` | 읽음 위치 (소켓이 끊겼을 때, F-16) (2027-01-02) |
|  | PUT | `/api/android/dawon/cht/rom/dtl/020000/nick` | 내 대화명 — 이 방·기본 (2027-01-02) |
|  | PUT | `/api/android/dawon/cht/rom/dtl/020000/room-name` | 방 이름 변경 — 방장, 회원 그룹방·여러 명 상담방 (2027-01-02) |
|  | PUT | `/api/android/dawon/cht/rom/dtl/020000/leave` | 대화방 나가기 — 회원 그룹방·직원 상담방 (2027-01-02) |
|  | Socket | `message:send`, `message:read` | 메시지 전송·읽음 (아래 MD 참조) |
| `A_Dawon_TSK_SHR_REG_010000` | POST | `/api/android/dawon/tsk/shr/reg/010000` | 일정·약속·업무 등록 |
|  | GET | `/api/android/dawon/tsk/shr/reg/010000?roomId=\|taskId=` | 등록·수정 화면 정보 (2027-01-02) |
|  | PUT | `/api/android/dawon/tsk/shr/reg/010000` | 수정 (등록자, D-63) (2027-01-02) |
|  | PUT | `/api/android/dawon/tsk/shr/reg/010000/cancel` | 취소 (등록자, D-63) (2027-01-02) |
| `A_Dawon_TSK_STS_REG_010200` | GET | `/api/android/dawon/tsk/sts/reg/010200?taskId=` | 업무 정보·증빙 조회 |
|  | POST | `/api/android/dawon/tsk/sts/reg/010200/presign` | (보류 2027-01-02, D-72) R2 업로드 URL 발급 |
|  | POST | `/api/android/dawon/tsk/sts/reg/010200` | 상태·사유·증빙 등록 |
|  | PUT | `/api/android/dawon/tsk/sts/reg/010200/confirm` | 내 참석 확인 (F-03) |
|  | GET | `/api/android/dawon/tsk/sts/reg/010200/file-url?fileId=` | (보류 2027-01-02, D-72) 증빙 다운로드 URL, 만료 차단 (F-05) |
|  | GET | `/api/android/dawon/tsk/sts/reg/010200/file?fileId=&thumbYn=` | 증빙 파일·미리보기 (권한·보관 기간 확인, D-63) (2027-01-02) |
| `A_Dawon_TSK_STS_DSH_020000` | GET | `/api/android/dawon/tsk/sts/dsh/020000?roomId=` | 대화방 현황 집계 |

### 5.2 WEB 일반 사용자

| BE ID | Method | 경로 | 기능 |
|---|---|---|---|
| `W_Dawon_MBR_GRP_LST_010000` | GET | `/api/web/dawon/mbr/grp/lst/010000` | 내 그룹 목록 |
|  | GET | `/api/web/dawon/mbr/grp/lst/010000/members?grpId=` | 그룹별 회원 목록 |
|  | PUT | `/api/web/dawon/mbr/grp/lst/010000/leave` | 그룹 나가기 (2027-01-01, D-64) |
|  | PUT | `/api/web/dawon/mbr/grp/lst/010000/member/remove` | 회원 제외·가입 요청 취소 (2027-01-01, D-64) |
|  | PUT | `/api/web/dawon/mbr/grp/lst/010000/role` | 역할 변경·그룹장 넘기기 (2027-01-01, D-64) |
|  | PUT | `/api/web/dawon/mbr/grp/lst/010000/delete` | 그룹 삭제 (2027-01-01, D-64) |
| `W_Dawon_MBR_GRP_REG_010100` | POST | `/api/web/dawon/mbr/grp/reg/010100/check` | (폐지 2027-01-01, D-64 — `/search`) 회원 중복 확인 |
|  | POST | `/api/web/dawon/mbr/grp/reg/010100` | 회원·그룹 등록 |
|  | GET | `/api/web/dawon/mbr/grp/reg/010100?grpId=` | 등록 화면 정보 (2027-01-01, D-64) |
|  | POST | `/api/web/dawon/mbr/grp/reg/010100/search` | 친구가 아닌 회원 찾기 (D-64) |
|  | POST | `/api/web/dawon/mbr/grp/reg/010100/members` | 기존 그룹에 회원 추가 (D-64) |
|  | PUT | `/api/web/dawon/mbr/grp/reg/010100` | 그룹 정보 수정 (D-64) |
| `W_Dawon_CHT_ROM_LST_010000` | GET | `/api/web/dawon/cht/rom/lst/010000?tabCd=&keyword=` | 내 대화방 목록 (탭 `STAFF` 상담 추가, F-16) |
| `W_Dawon_CHT_ROM_REG_010100` | POST | `/api/web/dawon/cht/rom/reg/010100` | 대화방 개설 (직원은 상담방 `STAFF`, 내 대화명, F-16) |
|  | GET | `/api/web/dawon/cht/rom/reg/010100/candidates` | 대화 상대 후보 — 내 친구 (F-16) |
|  | POST | `/api/web/dawon/cht/rom/reg/010100/users/search` | 직원 회원 검색 (직원만, F-16) |
| `W_Dawon_CHT_ROM_DTL_020000` | GET | `/api/web/dawon/cht/rom/dtl/020000?roomId=` | 대화방 초기 정보 + 요약 바 |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/messages?roomId=&beforeMsgId=\|afterMsgId=` | 이전 메시지 조회·재연결 보충(afterMsgId, F-16) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/noti` | 방별 알림 단계 (F-11) |
|  | POST | `/api/web/dawon/cht/rom/dtl/020000/invite` | 그룹방 친구 초대 (F-11) |
|  | POST | `/api/web/dawon/cht/rom/dtl/020000/dlv` | (폐지 2027-01-01, D-53) 확인 카드 배송 요청 등록 (F-01) — 참여자 모두 사업자 회원(직원 확인)일 때만, 출발·도착 회원ID 저장(`final.fromUserId`·`toUserId` 선택, D-34 보완) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/dlv/reject` | (폐지 2027-01-01, D-53) 확인 카드 무시 (F-01) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/tasks?roomId=&myYn=&taskStsCd=` | 할 일 탭 (F-01, 2027-01-01 구현 D-63) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/dlv?roomId=&dlvDt=` | (폐지 2027-01-01, D-53) 배송 탭 (F-01) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/files?roomId=&fileTypeCd=&page=` | 파일 탭 (F-05) |
|  | POST | `/api/web/dawon/cht/rom/dtl/020000/files/presign` | 사진·파일 업로드 URL (F-05) |
|  | POST | `/api/web/dawon/cht/rom/dtl/020000/files` | 파일 메시지 등록 (F-05) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/files/url?fileId=` | 다운로드 URL, 만료 차단 (F-05) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/read` | 읽음 위치 (소켓이 끊겼을 때, F-16) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/nick` | 내 대화명 — 이 방·기본 (F-16) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/leave` | 대화방 나가기 — 회원 그룹방·직원 상담방 (F-16) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/dlv/info?roomId=` | (폐지 2027-01-01, D-53) 배송 탭 초기 정보 (F-17) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/dlv/company` | (폐지 2027-01-01, D-53) 직원 상담방 배송업체 연결·해제 (D-33) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/dlv/cards?roomId=` | (폐지 2027-01-01, D-53) 확정 전 확인 카드 (F-17) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/dlv/cancel-search?roomId=&modeCd=&fromDt=&toDt=&partnerId=&slipNo=&dlvStsCd=&page=&size=` | (폐지 2027-01-01, D-53) 취소·반품 대상 조회 — 취소(`CANCEL`)는 배송일자 당일 이후, 반품(`RETURN`)은 오늘~3개월 전 배송 완료 건 (F-17, D-34 보완) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/dlv/cancel` | (폐지 2027-01-01, D-53) 배송 요청 취소 — 배송일자 당일 이후 요청만 (F-17, D-34 보완) |
|  | GET·POST·PUT | `/api/web/dawon/cht/rom/dtl/020000/dlv/keywords · /dlv/keywords/delete` | (폐지 2027-01-01, D-53) 요약어 목록·추가·사용 중지 (F-17) |
|  | GET·POST·PUT | `/api/web/dawon/cht/rom/dtl/020000/dlv/aliases · /dlv/aliases/delete` | (폐지 2027-01-01, D-53) 거래처 별칭 목록·추가·삭제 (F-17) |
|  | GET | `/api/web/dawon/cht/rom/dtl/020000/dlv/detail?roomId=&dlvReqId=` | (폐지 2027-01-01, D-53) 배송 요청 상세 — 취소 전 확인 (F-18, D-34) |
|  | PUT | `/api/web/dawon/cht/rom/dtl/020000/room-name` | 방 이름 변경 — 방장, 회원 그룹방·여러 명 상담방 (F-18) |
|  | Socket | `message:send`, `message:read` | 메시지 전송·읽음 (아래 MD 참조) |
| `W_Dawon_TSK_SHR_REG_010000` | GET | `/api/web/dawon/tsk/shr/reg/010000?roomId=\|taskId=` | 등록·수정 화면 정보 (2027-01-01, D-63) |
|  | POST | `/api/web/dawon/tsk/shr/reg/010000` | 일정·약속·업무 등록 |
|  | PUT | `/api/web/dawon/tsk/shr/reg/010000` | 수정 (등록자, D-63) |
|  | PUT | `/api/web/dawon/tsk/shr/reg/010000/cancel` | 취소 (등록자, D-63) |
| `W_Dawon_TSK_STS_REG_010200` | GET | `/api/web/dawon/tsk/sts/reg/010200?taskId=` | 업무 정보·증빙 조회 |
|  | POST | `/api/web/dawon/tsk/sts/reg/010200/presign` | (폐지 2027-01-01, D-63 — 상태와 함께 올림) R2 업로드 URL 발급 |
|  | POST | `/api/web/dawon/tsk/sts/reg/010200?taskId=` | 상태·사유·증빙 등록 (multipart, 다시 진행 포함, D-63) |
|  | PUT | `/api/web/dawon/tsk/sts/reg/010200/confirm` | 내 참석 확인 (F-03) |
|  | GET | `/api/web/dawon/tsk/sts/reg/010200/file-url?fileId=` | (폐지 2027-01-01, D-63 — `/file`) 증빙 다운로드 URL |
|  | GET | `/api/web/dawon/tsk/sts/reg/010200/file?fileId=&thumbYn=` | 증빙 파일·미리보기 (권한·보관 기간 확인, D-63) |
| `W_Dawon_TSK_STS_DSH_020000` | GET | `/api/web/dawon/tsk/sts/dsh/020000?roomId=` | 대화방 현황 집계 |

### 5.3 WEB 관리자 (모든 경로에 `requireAdmin` 미들웨어 적용)

| BE ID | Method | 경로 | 기능 |
|---|---|---|---|
| `W_Dawon_MBR_GRP_LST_510000` | GET | `/api/web/admin/dawon/mbr/grp/lst/510000` | 전체 그룹 목록 (검색·페이징) |
|  | GET | `/api/web/admin/dawon/mbr/grp/lst/510000/members?grpId=` | 그룹별 회원 목록 |
|  | GET | `/api/web/admin/dawon/mbr/grp/lst/510000/users` | 전체 회원 목록 (검색·페이징, 이름 키워드) |
|  | POST | `/api/web/admin/dawon/mbr/grp/lst/510000/users/search` | 회원 검색 (이메일·휴대전화 해시 일치, F-07) |
| `W_Dawon_MBR_GRP_REG_510100` | POST | `/api/web/admin/dawon/mbr/grp/reg/510100/check` | 회원 중복 일괄 확인 |
|  | POST | `/api/web/admin/dawon/mbr/grp/reg/510100` | 회원·그룹 대리·일괄 등록 (최대 500명) |
|  | PUT | `/api/web/admin/dawon/mbr/grp/reg/510100/user-status` | 회원 상태 변경 |
|  | PUT | `/api/web/admin/dawon/mbr/grp/reg/510100/user-role` | 회원 권한 변경 |
|  | PUT | `/api/web/admin/dawon/mbr/grp/reg/510100/user-type` | 회원 구분 변경 (F-15) |
|  | POST | `/api/web/admin/dawon/mbr/grp/reg/510100/users/search` | 회원 검색 (이름·이메일/휴대전화 해시 일치, 2026-12-25) |
|  | GET | `/api/web/admin/dawon/mbr/grp/reg/510100/group?grpId=` | 그룹 정보·회원 조회 (2026-12-25) |
|  | PUT | `/api/web/admin/dawon/mbr/grp/reg/510100/group` | 그룹 정보 수정 (사유 필수) |
|  | PUT | `/api/web/admin/dawon/mbr/grp/reg/510100/group-member/remove` | 그룹 회원 제외 |
| `W_Dawon_CHT_ROM_LST_510000` | GET | `/api/web/admin/dawon/cht/rom/lst/510000` | 전체 대화방 목록 (검색·페이징) |
|  | GET | `/api/web/admin/dawon/cht/rom/lst/510000/members?roomId=` | 대화방 참여자 목록 |
| `W_Dawon_CHT_ROM_REG_510100` | GET | `/api/web/admin/dawon/cht/rom/reg/510100/groups` | 개설 대상 그룹 목록 |
|  | POST | `/api/web/admin/dawon/cht/rom/reg/510100` | 그룹 공지 대화방 일괄 개설 |
| `W_Dawon_CHT_ROM_DTL_520000` | GET | `/api/web/admin/dawon/cht/rom/dtl/520000?roomId=` | 대화방 운영 정보 (본문 제외) |
|  | PUT | `/api/web/admin/dawon/cht/rom/dtl/520000/close` | 대화방 종료 |
|  | PUT | `/api/web/admin/dawon/cht/rom/dtl/520000/member-leave` | 참여자 강제 퇴장 |
| `W_Dawon_TSK_SHR_REG_510000` | GET | `/api/web/admin/dawon/tsk/shr/reg/510000/rooms` | 배정 대상 대화방 검색 |
|  | GET | `/api/web/admin/dawon/tsk/shr/reg/510000/members?roomId=` | 담당자 후보 (대화방 참여자) |
|  | POST | `/api/web/admin/dawon/tsk/shr/reg/510000` | 업무 배정 등록 (담당자별 일괄 생성) |
| `W_Dawon_TSK_STS_REG_510200` | GET | `/api/web/admin/dawon/tsk/sts/reg/510200` | 전체 업무 목록 (검색·페이징) |
|  | GET | `/api/web/admin/dawon/tsk/sts/reg/510200/detail?taskId=` | 업무 상세·상태 이력·증빙 |
|  | PUT | `/api/web/admin/dawon/tsk/sts/reg/510200/file-delete` | 증빙 파일 삭제 |
|  | GET | `/api/web/admin/dawon/tsk/sts/reg/510200/file?fileId=` | 증빙 파일 열기 (2027-01-01, D-67) |
| `W_Dawon_TSK_STS_DSH_520000` | GET | `/api/web/admin/dawon/tsk/sts/dsh/520000` | 전체 현황 집계 |
|  | GET | `/api/web/admin/dawon/tsk/sts/dsh/520000/alerts` | 전체 지연·미완료 목록 (페이징) |

### 5.4 2026-12-20 확장 공통

- 배송 API 요청 헤더 `X-Company-Id`: 현재 선택한 배송업체. 서버는 이 값을 `requireCompanyRole`(또는 `requirePartnerMember`)로 검증한 뒤에만 Query 조건에 씁니다. 모든 경로에 `requireAuth` 적용.
- 신규 소켓 채널 `company:{COMPANY_ID}`, 이벤트 `dlv:requested`·`dlv:status`·`dlv:canceled`·`dlv:assigned`·`dlv:group-updated`·`dlv:stats`·`dlv:parse-card`, `team:updated`·`task:member-status` (`docs/Design/06_REALTIME_DASHBOARD.md`, `08_TEAM_SCHEDULE.md`)
- 화면 경로는 API 경로에서 `/api`를 뺀 값입니다(예: `/app/dawon/dlv/prt/lst/010000`). 권한 열은 BE 첫 행에만 적습니다.

### 5.5 APP 확장 (14개 BE)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `A_Dawon_DLV_PRT_LST_010000` | GET | `/api/android/dawon/dlv/prt/lst/010000?partnerTypeCd=&zoneId=&keyword=&noGeoYn=&useYn=&page=&size=` | 거래처 목록 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/android/dawon/dlv/prt/lst/010000/zones` | 권역 목록 (필터용) |  |
| `A_Dawon_DLV_PRT_REG_010100` | POST | `/api/android/dawon/dlv/prt/reg/010100/check` | 중복 확인 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/android/dawon/dlv/prt/reg/010100?partnerId=` | 거래처 상세 (수정 모드) |  |
|  | GET | `/api/android/dawon/dlv/prt/reg/010100/zones` | 권역 목록 (좌표 포함) |  |
|  | POST | `/api/android/dawon/dlv/prt/reg/010100` | 거래처 등록 |  |
|  | PUT | `/api/android/dawon/dlv/prt/reg/010100` | 거래처 수정 |  |
|  | POST | `/api/android/dawon/dlv/prt/reg/010100/members` | 소속 사용자 추가 |  |
|  | PUT | `/api/android/dawon/dlv/prt/reg/010100/members/remove` | 소속 사용자 해제 |  |
|  | POST | `/api/android/dawon/dlv/prt/reg/010100/room` | 거래 대화방 개설 |  |
| `A_Dawon_DLV_DRV_LST_020000` | GET | `/api/android/dawon/dlv/drv/lst/020000?dlvDt=&activeYn=&keyword=` | 기사 목록 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| `A_Dawon_DLV_DRV_REG_020100` | POST | `/api/android/dawon/dlv/drv/reg/020100/lookup` | 회원 찾기 (휴대전화) | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/android/dawon/dlv/drv/reg/020100?userId=` | 기사 상세 |  |
|  | POST | `/api/android/dawon/dlv/drv/reg/020100` | 기사 등록 |  |
|  | PUT | `/api/android/dawon/dlv/drv/reg/020100` | 기사 정보 수정 |  |
| `A_Dawon_DLV_REQ_LST_030000` | GET | `/api/android/dawon/dlv/req/lst/030000?dlvDt=&viewCd=&partnerId=&dlvStsCd=&dlvTypeCd=&dlvModeCd=&page=&size=` | 요청 목록 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/android/dawon/dlv/req/lst/030000/summary?dlvDt=&viewCd=` | 거래처별 집계 (좌측 목록) |  |
|  | PUT | `/api/android/dawon/dlv/req/lst/030000/accept` | 선택 접수 |  |
| `A_Dawon_DLV_REQ_REG_030100` | GET | `/api/android/dawon/dlv/req/reg/030100/init` | 초기 정보 | (`requirePartnerMember` **또는** `requireCompanyRole(OWNER, MANAGER)`) |
|  | POST | `/api/android/dawon/dlv/req/reg/030100/parse` | 문구 분석 |  |
|  | POST | `/api/android/dawon/dlv/req/reg/030100` | 요청 등록 (확정) |  |
|  | PUT | `/api/android/dawon/dlv/req/reg/030100/parse/reject` | 분석 결과 버리기 |  |
| `A_Dawon_DLV_REQ_DTL_030200` | GET | `/api/android/dawon/dlv/req/dtl/030200?dlvReqId=` | 요청 상세 | (요청 거래처 소속 **또는** `requireCompanyRole(OWNER, MANAGER, DRIVER)`, 기사는 본인 배정 건만) |
|  | PUT | `/api/android/dawon/dlv/req/dtl/030200/cancel` | 요청 취소 / 반품 취소 |  |
| `A_Dawon_DLV_GRP_MNG_040000` | GET | `/api/android/dawon/dlv/grp/mng/040000?dlvDt=` | 묶음 보드 조회 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | POST | `/api/android/dawon/dlv/grp/mng/040000/auto` | 자동 묶음 |  |
|  | POST | `/api/android/dawon/dlv/grp/mng/040000/group` | 새 묶음 |  |
|  | PUT | `/api/android/dawon/dlv/grp/mng/040000/group` | 묶음 이름·순서 변경 |  |
|  | PUT | `/api/android/dawon/dlv/grp/mng/040000/group/delete` | 빈 묶음 삭제 |  |
|  | PUT | `/api/android/dawon/dlv/grp/mng/040000/move` | 요청 이동 |  |
|  | PUT | `/api/android/dawon/dlv/grp/mng/040000/dispatch` | 배차 확정 |  |
|  | PUT | `/api/android/dawon/dlv/grp/mng/040000/release` | 배차 해제 |  |
| `A_Dawon_DLV_STS_DSH_050000` | GET | `/api/android/dawon/dlv/sts/dsh/050000?dlvDt=` | 현황 조회 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
| `A_Dawon_DLV_WRK_LST_060000` | GET | `/api/android/dawon/dlv/wrk/lst/060000?dlvDt=&stepCd=&driverUserId=` | 배차 목록 | `requireCompanyRole(DRIVER)` (사장·관리자는 `driverUserId` 지정 조회) |
| `A_Dawon_DLV_WRK_REG_060100` | POST | `/api/android/dawon/dlv/wrk/reg/060100/presign` | 사진 업로드 URL 발급 | `requireCompanyRole(DRIVER)` (본인 배정 건만) |
|  | POST | `/api/android/dawon/dlv/wrk/reg/060100/confirm` | 수거·배송 확인 |  |
|  | PUT | `/api/android/dawon/dlv/wrk/reg/060100/undo` | 확인 되돌리기 (5분 이내) |  |
| `A_Dawon_DLV_CMP_REG_070000` | GET | `/api/android/dawon/dlv/cmp/reg/070000?companyId=` | 내 업체 목록·상세 | 개설·내 업체 조회: `requireAuth` / 설정·구성원·권역: `requireCompanyRole(OWNER)` (관리자는 조회만) |
|  | POST | `/api/android/dawon/dlv/cmp/reg/070000/check` | 사업자번호 중복 확인 |  |
|  | POST | `/api/android/dawon/dlv/cmp/reg/070000` | 업체 개설 |  |
|  | PUT | `/api/android/dawon/dlv/cmp/reg/070000/setting` | 업체 정보·설정 수정 |  |
|  | GET | `/api/android/dawon/dlv/cmp/reg/070000/members` | 구성원 목록 |  |
|  | POST | `/api/android/dawon/dlv/cmp/reg/070000/members` | 관리자 초대 |  |
|  | PUT | `/api/android/dawon/dlv/cmp/reg/070000/members` | 역할·활동 변경 |  |
|  | GET | `/api/android/dawon/dlv/cmp/reg/070000/zones` | 권역 목록 |  |
|  | POST | `/api/android/dawon/dlv/cmp/reg/070000/zones` | 권역 추가 |  |
|  | PUT | `/api/android/dawon/dlv/cmp/reg/070000/zones` | 권역 수정 |  |
|  | PUT | `/api/android/dawon/dlv/cmp/reg/070000/zones/disable` | 권역 사용 중지 |  |
| `A_Dawon_TSK_TEM_REG_030000` | GET | `/api/android/dawon/tsk/tem/reg/030000?roomId=` | 팀 목록 | 대화방 참여자(조회) / 대화방 `ROOM_ROLE_CD='OWNER'`(등록·수정·삭제) |
|  | POST | `/api/android/dawon/tsk/tem/reg/030000` | 팀 등록 |  |
|  | PUT | `/api/android/dawon/tsk/tem/reg/030000` | 팀 수정 |  |
|  | PUT | `/api/android/dawon/tsk/tem/reg/030000/delete` | 팀 삭제 |  |
| `A_Dawon_TSK_CAL_LST_040000` | GET | `/api/android/dawon/tsk/cal/lst/040000?roomId=&viewCd=&baseDt=&teamId=&myYn=&taskStsCd=` | 달력 조회 | 대화방 참여자 |
|  | PUT | `/api/android/dawon/tsk/cal/lst/040000/confirm` | (보류 2027-01-02, D-72) 내 참석 응답 |  |

### 5.6 WEB 일반 사용자 확장 (14개 BE)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_DLV_PRT_LST_010000` | GET | `/api/web/dawon/dlv/prt/lst/010000?partnerTypeCd=&zoneId=&keyword=&noGeoYn=&useYn=&page=&size=` | 거래처 목록 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/web/dawon/dlv/prt/lst/010000/zones` | 권역 목록 (필터용) |  |
|  | GET | `/api/web/dawon/dlv/prt/lst/010000/companies` | 내 업체 목록 — 업체 선택용 (2026-12-26, D-38) | `requireAuth` |
| `W_Dawon_DLV_PRT_REG_010100` | POST | `/api/web/dawon/dlv/prt/reg/010100/check` | (폐지 2026-12-26, D-38) 중복 확인 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/web/dawon/dlv/prt/reg/010100?partnerId=` | 거래처 상세 (수정 모드) |  |
|  | GET | `/api/web/dawon/dlv/prt/reg/010100/zones` | 권역 목록 (좌표 포함) |  |
|  | POST | `/api/web/dawon/dlv/prt/reg/010100` | 거래처 등록 |  |
|  | PUT | `/api/web/dawon/dlv/prt/reg/010100` | 거래처 수정·사용 중지 (D-38) |  |
|  | POST | `/api/web/dawon/dlv/prt/reg/010100/members` | 소속 사용자 초대·다시 초대 (D-38) |  |
|  | PUT | `/api/web/dawon/dlv/prt/reg/010100/members/remove` | 소속 사용자 해제·초대 취소 (D-38) |  |
|  | POST | `/api/web/dawon/dlv/prt/reg/010100/room` | 거래처 방 만들기·참여 (D-38) |  |
| `W_Dawon_DLV_DRV_LST_020000` | GET | `/api/web/dawon/dlv/drv/lst/020000?dlvDt=&activeYn=&keyword=` | 기사 목록 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/web/dawon/dlv/drv/lst/020000/companies` | 내 업체 목록 — 업체 선택용 (2026-12-26, D-37) | `requireAuth` |
| `W_Dawon_DLV_DRV_REG_020100` | POST | `/api/web/dawon/dlv/drv/reg/020100/lookup` | 회원 찾기 (휴대전화) | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/web/dawon/dlv/drv/reg/020100?userId=` | 기사 상세 |  |
|  | POST | `/api/web/dawon/dlv/drv/reg/020100` | 기사 초대·다시 초대 (D-37) |  |
|  | PUT | `/api/web/dawon/dlv/drv/reg/020100` | 차량번호·배송 담당·담당 권역 저장(D-46), 기사 해제·초대 취소 (D-37) |  |
|  | PUT | `/api/web/dawon/dlv/drv/reg/020100/promote` | 기사를 관리자로 지정 — 사장만 (2026-12-27, D-46) |  |
| `W_Dawon_DLV_REQ_LST_030000` | GET | `/api/web/dawon/dlv/req/lst/030000?dlvDt=&viewCd=&partnerId=&dlvStsCd=&dlvTypeCd=&slipNo=&page=&size=` | 요청 목록 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/web/dawon/dlv/req/lst/030000/summary?dlvDt=&viewCd=` | 현황 요약·거래처별 집계·지난 날짜 미접수 (D-40) |  |
|  | PUT | `/api/web/dawon/dlv/req/lst/030000/accept` | 선택 접수 |  |
|  | GET | `/api/web/dawon/dlv/req/lst/030000/detail?dlvReqId=` | 요청 상세·상태 이력 (2026-12-26, D-40) |  |
|  | GET | `/api/web/dawon/dlv/req/lst/030000/companies` | 내 업체 목록 — 업체 선택용 (2026-12-26, D-40) | `requireAuth` |
| `W_Dawon_DLV_REQ_REG_030100` | GET | `/api/web/dawon/dlv/req/reg/030100/init` | 초기 정보 | (`requirePartnerMember` **또는** `requireCompanyRole(OWNER, MANAGER)`) |
|  | GET | `/api/web/dawon/dlv/req/reg/030100/companies` | 요청할 수 있는 업체 목록 (2026-12-26, D-39) | `requireAuth` |
|  | GET | `/api/web/dawon/dlv/req/reg/030100/recent` | 내가 최근 등록한 5건 (2026-12-26, D-39) |  |
|  | GET | `/api/web/dawon/dlv/req/reg/030100/inquiry?inquiryDt=&dlvTypeCd=` | 그날 등록한 배송·매입·반품 조회 (2026-12-27, D-45) |  |
|  | GET | `/api/web/dawon/dlv/req/reg/030100/waiting` | 판매점이 확인할 매입 요청 (2026-12-27, D-45) |  |
|  | POST | `/api/web/dawon/dlv/req/reg/030100/parse` | 문구 분석 |  |
|  | POST | `/api/web/dawon/dlv/req/reg/030100` | 요청 1건 등록 (당일만, 중복 확인, D-39) |  |
|  | PUT | `/api/web/dawon/dlv/req/reg/030100/parse/reject` | 분석 결과 버리기 |  |
| `W_Dawon_DLV_REQ_DTL_030200` | GET | `/api/web/dawon/dlv/req/dtl/030200?dlvReqId=` | 요청 상세 | (요청 거래처 소속 **또는** `requireCompanyRole(OWNER, MANAGER, DRIVER)`, 기사는 본인 배정 건만) |
|  | PUT | `/api/web/dawon/dlv/req/dtl/030200/cancel` | 요청 취소 / 반품 취소 |  |
|  | PUT | `/api/web/dawon/dlv/req/dtl/030200/confirm` | 매입 요청 판매점 확인 (2026-12-27, D-45) |  |
|  | GET | `/api/web/dawon/dlv/req/dtl/030200/file?dlvReqId=&dlvFileId=` | 증빙 사진 보기 (2026-12-27, D-47) |  |
| `W_Dawon_DLV_GRP_MNG_040000` | GET | `/api/web/dawon/dlv/grp/mng/040000?dlvDt=` | 묶음 보드 조회 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | POST | `/api/web/dawon/dlv/grp/mng/040000/auto` | 자동 묶음 |  |
|  | POST | `/api/web/dawon/dlv/grp/mng/040000/group` | 새 묶음 |  |
|  | PUT | `/api/web/dawon/dlv/grp/mng/040000/group` | 묶음 이름 변경 (D-41) |  |
|  | PUT | `/api/web/dawon/dlv/grp/mng/040000/group/delete` | 빈 묶음 삭제 |  |
|  | PUT | `/api/web/dawon/dlv/grp/mng/040000/move` | 요청 이동·배차 해제 (D-41) |  |
|  | PUT | `/api/web/dawon/dlv/grp/mng/040000/dispatch` | 배차 확정 |  |
|  | PUT | `/api/web/dawon/dlv/grp/mng/040000/release` | (폐지 2026-12-26, D-41 — `/move`로 합침) 배차 해제 |  |
|  | GET | `/api/web/dawon/dlv/grp/mng/040000/companies` | 내 업체 목록 — 업체 선택용 (2026-12-26, D-41) | `requireAuth` |
|  | POST | `/api/web/dawon/dlv/grp/mng/040000/noti` | 맡은 직원에게 배송 정보 다시 보내기 (2026-12-27, D-49) |  |
| `W_Dawon_DLV_STS_DSH_050000` | GET | `/api/web/dawon/dlv/sts/dsh/050000?dlvDt=` | 현황 조회 | `requireCompanyRole(OWNER, MANAGER)` (헤더 `X-Company-Id`) |
|  | GET | `/api/web/dawon/dlv/sts/dsh/050000/companies` | 내 업체 목록 — 업체 선택용 (2026-12-26, D-44) | `requireAuth` |
| `W_Dawon_DLV_WRK_LST_060000` | GET | `/api/web/dawon/dlv/wrk/lst/060000?dlvDt=&driverUserId=` | 배차 목록 (D-42) | `requireCompanyRole(DRIVER)` (사장·관리자는 `driverUserId` 지정 조회) |
|  | GET | `/api/web/dawon/dlv/wrk/lst/060000/companies` | 내가 속한 업체 목록 (2026-12-26, D-42) | `requireAuth` |
|  | GET·PUT | `/api/web/dawon/dlv/wrk/lst/060000/push` | 이 기기의 배송 알림 상태·받기·끄기 (2026-12-27, D-49) |  |
| `W_Dawon_DLV_WRK_REG_060100` | POST | `/api/web/dawon/dlv/wrk/reg/060100/presign` | (폐지 2026-12-27, D-47 — `/confirm`에서 사진을 함께 받음) 사진 업로드 URL 발급 | `requireCompanyRole(DRIVER)` (본인 배정 건만) |
|  | POST | `/api/web/dawon/dlv/wrk/reg/060100/confirm` | 수거·배송 확인 (D-42), 증빙 사진 최대 5장 multipart (D-47) |  |
|  | PUT | `/api/web/dawon/dlv/wrk/reg/060100/undo` | 확인 되돌리기 (5분 이내) |  |
| `W_Dawon_DLV_CMP_REG_070000` | GET | `/api/web/dawon/dlv/cmp/reg/070000?companyId=` | 내 업체 목록·상세 | 개설·내 업체 조회: `requireAuth` / 설정·구성원·권역: `requireCompanyRole(OWNER)` (관리자는 조회만) |
|  | POST | `/api/web/dawon/dlv/cmp/reg/070000/check` | (폐지 2026-12-26, D-35) 사업자번호 중복 확인 |  |
|  | POST | `/api/web/dawon/dlv/cmp/reg/070000` | 업체 개설 |  |
|  | PUT | `/api/web/dawon/dlv/cmp/reg/070000/setting` | 업체 정보·설정 수정 |  |
|  | GET | `/api/web/dawon/dlv/cmp/reg/070000/members` | 구성원 목록 |  |
|  | POST | `/api/web/dawon/dlv/cmp/reg/070000/members` | 관리자 초대 |  |
|  | PUT | `/api/web/dawon/dlv/cmp/reg/070000/members` | 역할·활동 변경 |  |
|  | GET | `/api/web/dawon/dlv/cmp/reg/070000/zones` | 권역 목록 |  |
|  | POST | `/api/web/dawon/dlv/cmp/reg/070000/zones` | 권역 추가 |  |
|  | PUT | `/api/web/dawon/dlv/cmp/reg/070000/zones` | 권역 수정 |  |
|  | PUT | `/api/web/dawon/dlv/cmp/reg/070000/zones/disable` | 권역 사용 중지 |  |
|  | POST | `/api/web/dawon/dlv/cmp/reg/070000/room` | 업체 공지방 만들기 (2026-12-26, D-35) |  |
| `W_Dawon_TSK_TEM_REG_030000` | GET | `/api/web/dawon/tsk/tem/reg/030000?roomId=` | 팀 목록 | 대화방 참여자(조회) / 대화방 `ROOM_ROLE_CD='OWNER'`(등록·수정·삭제) |
|  | POST | `/api/web/dawon/tsk/tem/reg/030000` | 팀 등록 |  |
|  | PUT | `/api/web/dawon/tsk/tem/reg/030000` | 팀 수정 |  |
|  | PUT | `/api/web/dawon/tsk/tem/reg/030000/delete` | 팀 삭제 |  |
| `W_Dawon_TSK_CAL_LST_040000` | GET | `/api/web/dawon/tsk/cal/lst/040000?roomId=&viewCd=&baseDt=&teamId=&myYn=&taskStsCd=` | 달력 조회 | 대화방 참여자 |
|  | PUT | `/api/web/dawon/tsk/cal/lst/040000/confirm` | (폐지 2027-01-01, D-63 — 상세 화면에서 응답) 내 참석 응답 |  |

### 5.7 WEB 관리자 확장 (14개 BE, 모든 경로 `requireAdmin`)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_DLV_PRT_LST_510000` | GET | `/api/web/admin/dawon/dlv/prt/lst/510000?companyId=&partnerTypeCd=&useYn=&noGeoYn=&keyword=&page=&size=` | 전체 거래처 목록 | `requireAdmin` |
| `W_Dawon_DLV_PRT_REG_510100` | GET | `/api/web/admin/dawon/dlv/prt/reg/510100?partnerId=` | 거래처 상세 | `requireAdmin` |
|  | PUT | `/api/web/admin/dawon/dlv/prt/reg/510100` | 거래처 정정 |  |
| `W_Dawon_DLV_DRV_LST_520000` | GET | `/api/web/admin/dawon/dlv/drv/lst/520000?companyId=&activeYn=&keyword=&page=&size=` | 전체 기사 목록 | `requireAdmin` |
| `W_Dawon_DLV_DRV_REG_520100` | PUT | `/api/web/admin/dawon/dlv/drv/reg/520100/status` | 기사 활동 정정 | `requireAdmin` |
| `W_Dawon_DLV_REQ_LST_530000` | GET | `/api/web/admin/dawon/dlv/req/lst/530000?companyId=&fromDt=&toDt=&dlvStsCd=&dlvTypeCd=&dlvModeCd=&dlvReqId=&page=&size=` | 전체 요청 목록 | `requireAdmin` |
| `W_Dawon_DLV_REQ_REG_530100` | GET | `/api/web/admin/dawon/dlv/req/reg/530100/companies?keyword=` | 업체 검색 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/dlv/req/reg/530100/partners?companyId=&keyword=` | 거래처 검색 |  |
|  | POST | `/api/web/admin/dawon/dlv/req/reg/530100` | 대리 등록 |  |
| `W_Dawon_DLV_REQ_DTL_530200` | GET | `/api/web/admin/dawon/dlv/req/dtl/530200?dlvReqId=` | 요청 이력 상세 | `requireAdmin` |
|  | PUT | `/api/web/admin/dawon/dlv/req/dtl/530200/cancel` | 강제 취소 |  |
| `W_Dawon_DLV_GRP_MNG_540000` | GET | `/api/web/admin/dawon/dlv/grp/mng/540000?companyId=&dlvDt=&groupStsCd=&page=&size=` | 묶음 현황 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/dlv/grp/mng/540000/requests?dlvGroupId=` | 묶음 요청 목록 |  |
| `W_Dawon_DLV_STS_DSH_550000` | GET | `/api/web/admin/dawon/dlv/sts/dsh/550000?baseDt=&fromDt=&toDt=` | 전체 현황 | `requireAdmin` |
| `W_Dawon_DLV_WRK_LST_560000` | GET | `/api/web/admin/dawon/dlv/wrk/lst/560000?companyId=&driverUserId=&fromDt=&toDt=&afterStsCd=&page=&size=` | 기사 처리 이력 | `requireAdmin` |
| `W_Dawon_DLV_WRK_REG_560100` | PUT | `/api/web/admin/dawon/dlv/wrk/reg/560100` | 확인 정정 | `requireAdmin` |
| `W_Dawon_DLV_CMP_REG_570000` | GET | `/api/web/admin/dawon/dlv/cmp/reg/570000?companyStsCd=&keyword=&page=&size=` | 업체 목록 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/dlv/cmp/reg/570000/detail?companyId=` | 업체 상세 |  |
|  | PUT | `/api/web/admin/dawon/dlv/cmp/reg/570000/status` | 업체 승인·보완 요청·정지·재개 (D-36) |  |
| `W_Dawon_TSK_TEM_REG_530000` | GET | `/api/web/admin/dawon/tsk/tem/reg/530000?keyword=&page=&size=` | 전체 팀 목록 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/tsk/tem/reg/530000/members?teamId=` | 팀원 목록 |  |
|  | PUT | `/api/web/admin/dawon/tsk/tem/reg/530000/delete` | 팀 정리 |  |
| `W_Dawon_TSK_CAL_LST_540000` | GET | `/api/web/admin/dawon/tsk/cal/lst/540000?fromDt=&toDt=&keyword=&page=&size=` | 팀별 일정 집계 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/tsk/cal/lst/540000/tasks?teamId=&fromDt=&toDt=` | 팀 일정 목록 |  |

### 5.8 APP 회원·인증·친구 (7개 BE)

- 가입·로그인·찾기 API는 공개 + 요청 한도(`common/rateLimit.js`). 이메일·휴대전화·비밀번호·인증번호는 요청 본문으로만 받습니다(URL 금지).
- WEB 일반 사용자는 기기 유형을 서버가 `PC`로 고정하고 Refresh 토큰을 `HttpOnly` 쿠키로 주고받습니다.

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `A_Dawon_AUT_SGN_REG_010000` | POST | `/api/android/dawon/aut/sgn/reg/010000/sms` | 인증번호 발송 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준) |
|  | POST | `/api/android/dawon/aut/sgn/reg/010000/sms/verify` | 인증번호 확인 → 인증 토큰 |  |
|  | POST | `/api/android/dawon/aut/sgn/reg/010000/check` | 이메일 중복 확인 |  |
|  | GET | `/api/android/dawon/aut/sgn/reg/010000/invite?inviteCd=` | 초대 코드 확인 |  |
|  | POST | `/api/android/dawon/aut/sgn/reg/010000` | 가입 |  |
| `A_Dawon_AUT_LGN_DTL_020000` | POST | `/api/android/dawon/aut/lgn/dtl/020000` | 로그인 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준). 로그아웃 API만 `requireAuth` |
|  | POST | `/api/android/dawon/aut/lgn/dtl/020000/refresh` | 토큰 갱신 (교체·연장) |  |
|  | POST | `/api/android/dawon/aut/lgn/dtl/020000/logout` | 로그아웃 |  |
| `A_Dawon_AUT_LGN_UPD_020100` | POST | `/api/android/dawon/aut/lgn/upd/020100/sms` | 인증번호 발송 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준) (발송·확인·이메일 찾기·재설정). 비밀번호 변경·휴대전화 변경은 `requireAuth` |
|  | POST | `/api/android/dawon/aut/lgn/upd/020100/sms/verify` | 인증번호 확인 → 인증 토큰 |  |
|  | POST | `/api/android/dawon/aut/lgn/upd/020100/find-email` | 이메일 찾기 |  |
|  | PUT | `/api/android/dawon/aut/lgn/upd/020100/reset` | 비밀번호 재설정 |  |
|  | PUT | `/api/android/dawon/aut/lgn/upd/020100` | 비밀번호 변경 |  |
|  | PUT | `/api/android/dawon/aut/lgn/upd/020100/mobile` | 휴대전화 변경 (번호 재인증 포함) |  |
| `A_Dawon_AUT_DEV_LST_030000` | GET | `/api/android/dawon/aut/dev/lst/030000` | 로그인 기기·비밀번호 이력 | `requireAuth` |
|  | PUT | `/api/android/dawon/aut/dev/lst/030000/logout` | 다른 기기 로그아웃 |  |
| `A_Dawon_MBR_INV_REG_020000` | POST | `/api/android/dawon/mbr/inv/reg/020000` | 초대 코드 발급 | `requireAuth`. 유형별 추가 확인: `GROUP` 그룹 `OWNER`·`ADMIN`, `PARTNER`·`COMPANY` 업체 `OWNER`·`MANAGER` |
|  | GET | `/api/android/dawon/mbr/inv/reg/020000?inviteStsCd=&page=&size=` | 내 초대 목록 |  |
|  | PUT | `/api/android/dawon/mbr/inv/reg/020000/cancel` | 초대 취소 |  |
| `A_Dawon_MBR_INV_LST_020100` | GET | `/api/android/dawon/mbr/inv/lst/020100?tabCd=` | 받은 소속 요청 목록 | `requireAuth` (본인 요청만) |
|  | GET | `/api/android/dawon/mbr/inv/lst/020100/count` | 수락 대기 건수 (배지) |  |
|  | PUT | `/api/android/dawon/mbr/inv/lst/020100` | 수락·거절 (업무 방 자동 참여) |  |
| `A_Dawon_MBR_FRD_LST_030000` | GET | `/api/android/dawon/mbr/frd/lst/030000?tabCd=&keyword=&page=&size=` | 친구·요청·차단 목록 | `requireAuth` |
|  | GET | `/api/android/dawon/mbr/frd/lst/030000/count` | 받은 요청 수 (하단 탭 배지) |  |
|  | PUT | `/api/android/dawon/mbr/frd/lst/030000` | 관계 변경·설정·신고 |  |
|  | PUT | `/api/android/dawon/mbr/frd/lst/030000/setting` | 별명·즐겨찾기·숨김 (2027-01-02) |  |
|  | POST | `/api/android/dawon/mbr/frd/lst/030000/report` | 신고 (2027-01-02) |  |
| `A_Dawon_MBR_FRD_REG_030100` | POST | `/api/android/dawon/mbr/frd/reg/030100/search` | 번호·이메일·친구 코드로 찾기 | `requireAuth` + 요청 한도 `common/rateLimit.js`(검색 분당 20회, 연락처 하루 3회) |
|  | POST | `/api/android/dawon/mbr/frd/reg/030100/contacts` | (보류 2027-01-02, D-72) 연락처 일치 회원 찾기 |  |
|  | POST | `/api/android/dawon/mbr/frd/reg/030100` | 친구 요청 |  |
|  | GET | `/api/android/dawon/mbr/frd/reg/030100/me` | 내 친구 코드·찾기 설정 |  |
|  | PUT | `/api/android/dawon/mbr/frd/reg/030100/me` | 번호로 나를 찾기 설정 |  |

### 5.9 WEB 일반 사용자 회원·인증·친구 (7개 BE)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_AUT_SGN_REG_010000` | POST | `/api/web/dawon/aut/sgn/reg/010000/sms` | 인증번호 발송 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준) |
|  | POST | `/api/web/dawon/aut/sgn/reg/010000/sms/verify` | 인증번호 확인 → 인증 토큰 |  |
|  | POST | `/api/web/dawon/aut/sgn/reg/010000/check` | 이메일 중복 확인 |  |
|  | GET | `/api/web/dawon/aut/sgn/reg/010000/invite?inviteCd=` | 초대 코드 확인 |  |
|  | POST | `/api/web/dawon/aut/sgn/reg/010000` | 가입 |  |
|  | GET | `/api/web/dawon/aut/sgn/reg/010000/terms` | 지금 동의받는 약관 버전 (D-61) |  |
|  | GET | `/api/web/dawon/aut/sgn/reg/010000/terms/view?agreeTypeCd=` | 약관 본문 (D-61) |  |
| `W_Dawon_AUT_LGN_DTL_020000` | POST | `/api/web/dawon/aut/lgn/dtl/020000` | 로그인 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준). 로그아웃 API만 `requireAuth` |
|  | POST | `/api/web/dawon/aut/lgn/dtl/020000/refresh` | 토큰 갱신 (교체·연장) |  |
|  | POST | `/api/web/dawon/aut/lgn/dtl/020000/logout` | 로그아웃 |  |
| `W_Dawon_AUT_LGN_UPD_020100` | POST | `/api/web/dawon/aut/lgn/upd/020100/sms` | 인증번호 발송 | 공개(로그인 전) + 요청 한도 `common/rateLimit.js` (IP·번호 기준) (발송·확인·이메일 찾기·재설정). 비밀번호 변경·휴대전화 변경은 `requireAuth` |
|  | POST | `/api/web/dawon/aut/lgn/upd/020100/sms/verify` | 인증번호 확인 → 인증 토큰 |  |
|  | POST | `/api/web/dawon/aut/lgn/upd/020100/find-email` | 이메일 찾기 |  |
|  | PUT | `/api/web/dawon/aut/lgn/upd/020100/reset` | 비밀번호 재설정 |  |
|  | PUT | `/api/web/dawon/aut/lgn/upd/020100` | 비밀번호 변경 |  |
|  | PUT | `/api/web/dawon/aut/lgn/upd/020100/mobile` | 휴대전화 변경 (번호 재인증 포함) |  |
| `W_Dawon_AUT_DEV_LST_030000` | GET | `/api/web/dawon/aut/dev/lst/030000` | 로그인 기기·비밀번호 이력 | `requireAuth` |
|  | PUT | `/api/web/dawon/aut/dev/lst/030000/logout` | 다른 기기 로그아웃 |  |
| `W_Dawon_MBR_INV_REG_020000` | POST | `/api/web/dawon/mbr/inv/reg/020000` | 초대 코드 발급 | `requireAuth`. 유형별 추가 확인: `GROUP` 그룹 `OWNER`·`ADMIN`, `PARTNER`·`COMPANY` 업체 `OWNER`·`MANAGER` |
|  | GET | `/api/web/dawon/mbr/inv/reg/020000` | 내 초대 목록 |  |
|  | PUT | `/api/web/dawon/mbr/inv/reg/020000/cancel` | 초대 취소 |  |
| `W_Dawon_MBR_INV_LST_020100` | GET | `/api/web/dawon/mbr/inv/lst/020100?tabCd=` | 받은 소속 요청 목록 | `requireAuth` (본인 요청만) |
|  | GET | `/api/web/dawon/mbr/inv/lst/020100/count` | 수락 대기 건수 (배지) |  |
|  | PUT | `/api/web/dawon/mbr/inv/lst/020100` | 수락·거절 (업무 방 자동 참여) |  |
| `W_Dawon_MBR_FRD_LST_030000` | GET | `/api/web/dawon/mbr/frd/lst/030000?tabCd=` | 친구·요청·차단 목록 | `requireAuth` |
|  | GET | `/api/web/dawon/mbr/frd/lst/030000/count` | 받은 요청 수 (하단 탭 배지) |  |
|  | PUT | `/api/web/dawon/mbr/frd/lst/030000` | 관계 변경 |  |
|  | PUT | `/api/web/dawon/mbr/frd/lst/030000/setting` | 별명·즐겨찾기·숨김 (2027-01-01, D-64) |  |
|  | POST | `/api/web/dawon/mbr/frd/lst/030000/report` | 신고 (2027-01-01, D-64) |  |
| `W_Dawon_MBR_FRD_REG_030100` | POST | `/api/web/dawon/mbr/frd/reg/030100/search` | 번호·이메일·친구 코드로 찾기 | `requireAuth` + 요청 한도 `common/rateLimit.js`(검색 분당 20회, 연락처 하루 3회) |
|  | POST | `/api/web/dawon/mbr/frd/reg/030100/contacts` | (보류 2027-01-01, D-64) 연락처 일치 회원 찾기 |  |
|  | POST | `/api/web/dawon/mbr/frd/reg/030100` | 친구 요청 |  |
|  | GET | `/api/web/dawon/mbr/frd/reg/030100/me` | 내 친구 코드·찾기 설정 |  |
|  | PUT | `/api/web/dawon/mbr/frd/reg/030100/me` | 번호로 나를 찾기 설정 |  |

### 5.10 WEB 관리자 회원·인증·친구 (7개 BE, 모든 경로 `requireAdmin`)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_AUT_SGN_REG_510000` | GET | `/api/web/admin/dawon/aut/sgn/reg/510000?fromDt=&toDt=` | 가입·인증 통계 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/aut/sgn/reg/510000/releases?fromDt=&toDt=&page=&size=` | 번호 해제 이력 |  |
| `W_Dawon_AUT_LGN_DTL_520000` | POST | `/api/web/admin/dawon/aut/lgn/dtl/520000/users/search` | 회원 검색 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/aut/lgn/dtl/520000/sessions?userId=` | 로그인 이력 |  |
|  | PUT | `/api/web/admin/dawon/aut/lgn/dtl/520000/unlock` | 잠금 해제 |  |
| `W_Dawon_AUT_LGN_UPD_520100` | GET | `/api/web/admin/dawon/aut/lgn/upd/520100?userId=&pwdChgTypeCd=&fromDt=&toDt=&page=&size=` | 비밀번호 변경 이력 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/aut/lgn/upd/520100/trend?fromDt=&toDt=` | 유형별 추이 |  |
| `W_Dawon_AUT_DEV_LST_530000` | POST | `/api/web/admin/dawon/aut/dev/lst/530000/users/search` | 회원 검색 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/aut/dev/lst/530000/sessions?userId=` | 회원 기기 목록 |  |
|  | PUT | `/api/web/admin/dawon/aut/dev/lst/530000/logout` | 강제 로그아웃 |  |
| `W_Dawon_MBR_INV_REG_520000` | GET | `/api/web/admin/dawon/mbr/inv/reg/520000/stats?fromDt=&toDt=` | 초대 통계 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/mbr/inv/reg/520000?inviteTypeCd=&inviteStsCd=&keyword=&fromDt=&toDt=&page=&size=` | 초대 목록 |  |
|  | PUT | `/api/web/admin/dawon/mbr/inv/reg/520000/cancel` | 초대 일괄 취소 |  |
| `W_Dawon_MBR_INV_LST_520100` | GET | `/api/web/admin/dawon/mbr/inv/lst/520100/stats?fromDt=&toDt=` | 소속 요청 통계 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/mbr/inv/lst/520100?overDays=&keyword=&page=&size=` | 수락 대기 목록 |  |
|  | PUT | `/api/web/admin/dawon/mbr/inv/lst/520100/cancel` | 장기 대기 일괄 취소 |  |
| `W_Dawon_MBR_FRD_LST_530000` | GET | `/api/web/admin/dawon/mbr/frd/lst/530000/stats?fromDt=&toDt=` | 친구 요청 통계 | `requireAdmin` |
|  | GET | `/api/web/admin/dawon/mbr/frd/lst/530000/reports?reportStsCd=&reportReasonCd=&page=&size=` | 신고 목록 |  |
|  | PUT | `/api/web/admin/dawon/mbr/frd/lst/530000/report` | 신고 처리 |  |
| `W_Dawon_MBR_FRD_REG_530100` | POST | `/api/web/admin/dawon/mbr/frd/reg/530100/users/search` | 제한 대상 회원 찾기 (2027-01-01 변경, D-68) | `requireAdmin` |
|  | PUT | `/api/web/admin/dawon/mbr/frd/reg/530100/limit` | 요청 제한 설정·해제 |  |

- 소켓 이벤트: `auth:logout`(채널 `session:{SESSION_ID}`), `friend:requested`·`friend:accepted`·`friend:removed`(채널 `user:{USER_ID}`), `notice:new`. 인증번호 문자는 공통 어댑터 `common/sms/smsSender.js`(알리고)로만 발송합니다.

### 5.11 WEB 관리자 시스템 관리 (4개 BE, 모든 경로 `requireAdmin` + `requirePgmAuth` + 직원 확인)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_SYS_PGM_MNG_510000` | GET | `/api/web/admin/dawon/sys/pgm/mng/510000?channelCd=&areaCd=&lrgCd=&keyword=&unassignedYn=&page=&size=` | 화면 권한 목록 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | PUT | `/api/web/admin/dawon/sys/pgm/mng/510000` | 구분별 권한 일괄 변경 |  |
| `W_Dawon_SYS_PGM_MNG_510100` | POST | `/api/web/admin/dawon/sys/pgm/mng/510100/users/search` | 회원 검색 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | GET | `/api/web/admin/dawon/sys/pgm/mng/510100?userId=` | 회원 실제 적용 권한 |  |
|  | PUT | `/api/web/admin/dawon/sys/pgm/mng/510100` | 예외 지정 |  |
|  | PUT | `/api/web/admin/dawon/sys/pgm/mng/510100/remove` | 예외 해제 |  |
| `W_Dawon_SYS_SIT_MNG_520000` | GET | `/api/web/admin/dawon/sys/sit/mng/520000?siteOwnerCd=&siteTypeCd=&platformNm=&keyword=&page=&size=` | 사이트 목록 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | GET | `/api/web/admin/dawon/sys/sit/mng/520000/detail?siteId=` | 사이트 상세·키 목록 |  |
|  | POST | `/api/web/admin/dawon/sys/sit/mng/520000` | 사이트 등록 |  |
|  | PUT | `/api/web/admin/dawon/sys/sit/mng/520000` | 사이트 수정 |  |
|  | PUT | `/api/web/admin/dawon/sys/sit/mng/520000/delete` | 사이트 삭제 |  |
|  | POST | `/api/web/admin/dawon/sys/sit/mng/520000/keys` | 키 등록 |  |
|  | PUT | `/api/web/admin/dawon/sys/sit/mng/520000/keys` | 키 수정·교체 |  |
|  | PUT | `/api/web/admin/dawon/sys/sit/mng/520000/keys/delete` | 키 폐기 |  |
|  | POST | `/api/web/admin/dawon/sys/sit/mng/520000/keys/reveal` | 비밀값 원문 보기·복사 |  |
|  | GET | `/api/web/admin/dawon/sys/sit/mng/520000/logs?siteId=&siteKeyId=&logTypeCd=&fromDt=&toDt=&page=&size=` | 이력 조회 |  |
|  | GET | `/api/web/admin/dawon/sys/sit/mng/520000/expiring?days=` | (폐지 2027-01-01, D-66 — 목록에 합침) 만료 임박 키 |  |
| `W_Dawon_SYS_SYM_MNG_530000` | GET | `/api/web/admin/dawon/sys/sym/mng/530000` | 심볼 목록 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | GET | `/api/web/admin/dawon/sys/sym/mng/530000/image?symbolId=&v=` | 미리보기 이미지 |  |
|  | POST | `/api/web/admin/dawon/sys/sym/mng/530000` | 심볼 등록 (multipart, 이미지 필수) |  |
|  | PUT | `/api/web/admin/dawon/sys/sym/mng/530000` | 심볼 정보 수정 |  |
|  | PUT | `/api/web/admin/dawon/sys/sym/mng/530000/image` | 이미지 교체 (multipart) |  |
|  | PUT | `/api/web/admin/dawon/sys/sym/mng/530000/delete` | 심볼 삭제 |  |
| (공통 인프라) | GET | `/api/common/dawon/symbol/{SYMBOL_CD}` | 심볼 공개 이미지 (모든 화면 `EmptyState`, `common/symbol.js`, 2026-12-25) | 공개 |
| (공통 인프라) | GET | `/api/health` | 서버 상태 확인 (`app.js`, 2027-01-01, D-69) | 공개 |
| (공통 인프라) | GET | `/api/common/dawon/platform/{PLATFORM_ID}/{logo\|qr}` | 플랫폼 로고·QR 공개 이미지 (`common/hom/platformImage.js`, 2027-01-01, D-65) | 공개 |

- 소켓 이벤트: `auth:pgm-changed`(채널 `usertype:{USER_TYPE_CD}`·`user:{USER_ID}`), `notice:new`. 비밀값 원문은 `/keys/reveal` 응답에서만 반환하고 어떤 이벤트·로그에도 싣지 않습니다.
- 로그인·토큰 갱신(`*_AUT_LGN_DTL_020000`) 응답에 `userTypeCd`·`pgmAuth[]`·`pgmAuthVer`가 추가되었습니다(F-15). 홈페이지(`HOM`) API는 §5.12~5.14입니다.

### 5.12 APP 공간다원 홈페이지 (4개 BE)

- 앱 링크 문자 API는 `.env` `HOM_SMS_ENABLED=true`일 때만 발송(기본 `false`, 법무 확인 후), 봇 확인 `common/botGuard.js`(Turnstile), 휴대전화는 요청 본문으로만 받고 해시만 저장합니다.

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `A_Dawon_HOM_PLT_LST_010000` | GET | `/api/android/dawon/hom/plt/lst/010000?platformId=` | 홈 초기 정보 | 공개(로그인 전 가능, `requirePgmAuth` 제외) |
|  | POST | `/api/android/dawon/hom/plt/lst/010000/sms` | (보류 2027-01-02, D-72) 앱 링크 문자 받기 |  |
| `A_Dawon_HOM_PLT_DTL_010100` | GET | `/api/android/dawon/hom/plt/dtl/010100?platformId=` | 플랫폼 상세 | 공개(`requirePgmAuth` 제외) |
|  | POST | `/api/android/dawon/hom/plt/dtl/010100/sms` | (보류 2027-01-02, D-72) 앱 링크 문자 받기 |  |
| `A_Dawon_HOM_MYP_DSH_020000` | GET | `/api/android/dawon/hom/myp/dsh/020000` | 회원 홈 | `requireAuth` + `requirePgmAuth` (일반 회원·직원·플랫폼 거래처 모두 기본 허용) |
| `A_Dawon_HOM_STF_DSH_030000` | GET | `/api/android/dawon/hom/stf/dsh/030000?baseDt=` | 직원 전용 홈 | `requireAuth` + `requirePgmAuth` (초기 권한 `STAFF`만 허용) + Service에서 `USER_TYPE_CD='STAFF'` 재확인(`4030`) |

### 5.13 WEB 일반 사용자 공간다원 홈페이지 (4개 BE)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_HOM_PLT_LST_010000` | GET | `/api/web/dawon/hom/plt/lst/010000?platformId=` | 홈 초기 정보 | 공개(로그인 전 가능, `requirePgmAuth` 제외) |
|  | POST | `/api/web/dawon/hom/plt/lst/010000/sms` | 앱 링크 문자 받기 |  |
|  | GET | `/api/web/dawon/hom/plt/lst/010000/logo?platformId=` | (폐지 2027-01-01, D-65 — 공통 경로) 플랫폼 로고 이미지 (저장 파일) |  |
|  | GET | `/api/web/dawon/hom/plt/lst/010000/qr?platformId=` | (폐지 2027-01-01, D-65 — 공통 경로) 플랫폼 QR 이미지 (저장 파일) |  |
| `W_Dawon_HOM_PLT_DTL_010100` | GET | `/api/web/dawon/hom/plt/dtl/010100?platformId=` | 플랫폼 상세 | 공개(`requirePgmAuth` 제외) |
|  | POST | `/api/web/dawon/hom/plt/dtl/010100/sms` | (보류 2027-01-01, D-65) 앱 링크 문자 받기 |  |
| `W_Dawon_HOM_MYP_DSH_020000` | GET | `/api/web/dawon/hom/myp/dsh/020000` | 회원 홈 | `requireAuth` + `requirePgmAuth` (일반 회원·직원·플랫폼 거래처 모두 기본 허용) |
| `W_Dawon_HOM_STF_DSH_030000` | GET | `/api/web/dawon/hom/stf/dsh/030000?baseDt=` | 직원 전용 홈 | `requireAuth` + `requirePgmAuth` (초기 권한 `STAFF`만 허용) + Service에서 `USER_TYPE_CD='STAFF'` 재확인(`4030`) |

### 5.14 WEB 관리자 공간다원 홈페이지 (4개 BE, 모든 경로 `requireAdmin` + 직원)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_HOM_PLT_LST_510000` | GET | `/api/web/admin/dawon/hom/plt/lst/510000?dispYn=&keyword=&page=&size=` | 플랫폼 목록 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | POST | `/api/web/admin/dawon/hom/plt/lst/510000` | 플랫폼 등록 |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/lst/510000` | 플랫폼 수정 |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/lst/510000/sort` | 노출 순서 변경 |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/lst/510000/delete` | 플랫폼 삭제 |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/lst/510000/image` | 로고·QR 올리기 (multipart, 2027-01-01, D-65) |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/lst/510000/image/delete` | 로고·QR 지우기 (D-65) |  |
|  | GET | `/api/web/admin/dawon/hom/plt/lst/510000/image?platformId=&kind=` | 로고·QR 미리보기 (D-65) |  |
| `W_Dawon_HOM_PLT_DTL_510100` | GET | `/api/web/admin/dawon/hom/plt/dtl/510100?platformId=` | 영상 목록 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | POST | `/api/web/admin/dawon/hom/plt/dtl/510100` | 영상 등록 |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/dtl/510100` | 영상 수정 |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/dtl/510100/sort` | 순서 변경 |  |
|  | PUT | `/api/web/admin/dawon/hom/plt/dtl/510100/delete` | 영상 삭제 |  |
| `W_Dawon_HOM_MYP_DSH_520000` | GET | `/api/web/admin/dawon/hom/myp/dsh/520000?noticeTargetCd=&postStsCd=&keyword=&page=&size=` | 공지 목록 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | POST | `/api/web/admin/dawon/hom/myp/dsh/520000` | 공지 등록 |  |
|  | PUT | `/api/web/admin/dawon/hom/myp/dsh/520000` | 공지 수정 |  |
|  | PUT | `/api/web/admin/dawon/hom/myp/dsh/520000/delete` | 공지 삭제 |  |
| `W_Dawon_HOM_STF_DSH_530000` | GET | `/api/web/admin/dawon/hom/stf/dsh/530000?fromDt=&toDt=&platformId=&sendStsCd=&channelCd=` | 발송 현황 집계 | `requireAdmin` + `USER_TYPE_CD=STAFF` |
|  | GET | `/api/web/admin/dawon/hom/stf/dsh/530000/logs?fromDt=&toDt=&platformId=&sendStsCd=&channelCd=&page=&size=` | 발송 목록 |  |

### 5.15 회원 정보·사업자 정보 (3개 BE, 2026-12-25, D-34)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `A_Dawon_MBR_PRF_UPD_040000` | GET | `/api/android/dawon/mbr/prf/upd/040000` | 내 정보 (이메일·휴대전화 마스킹) | `requireAuth` + `requirePgmAuth` (본인만) |
|  | PUT | `/api/android/dawon/mbr/prf/upd/040000` | 대화명·회원상세구분·사업자 정보 저장 |  |
|  | POST | `/api/android/dawon/mbr/prf/upd/040000/file` | 사업자등록증 올리기 (multipart `file`·`aiAgreeYn`, 10MB) |  |
|  | GET | `/api/android/dawon/mbr/prf/upd/040000/file` | 내 사업자등록증 보기 |  |
| `W_Dawon_MBR_PRF_UPD_040000` | GET | `/api/web/dawon/mbr/prf/upd/040000` | 내 정보 (이메일·휴대전화 마스킹) | `requireAuth` + `requirePgmAuth` (본인만) |
|  | PUT | `/api/web/dawon/mbr/prf/upd/040000` | 대화명·회원상세구분·사업자 정보 저장 |  |
|  | POST | `/api/web/dawon/mbr/prf/upd/040000/file` | 사업자등록증 올리기 (multipart `file`·`aiAgreeYn`, 10MB) |  |
|  | GET | `/api/web/dawon/mbr/prf/upd/040000/file` | 내 사업자등록증 보기 |  |
| `W_Dawon_MBR_PRF_UPD_540000` | GET | `/api/web/admin/dawon/mbr/prf/upd/540000?bizVerifyStsCd=&userBizTypeCd=&keyword=&page=&size=` | 사업자 회원 목록 | `requireAdmin` + `requirePgmAuth` + `USER_TYPE_CD=STAFF` |
|  | GET | `/api/web/admin/dawon/mbr/prf/upd/540000/file?userId=` | 사업자등록증 보기 |  |
|  | PUT | `/api/web/admin/dawon/mbr/prf/upd/540000/verify` | 확인 완료·반려 (사유 10~500자) |  |

### 5.16 프로젝트 관리 (4개 BE, 2027-01-01, D-50)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `W_Dawon_PRJ_INF_LST_010000` | GET | `/api/web/dawon/prj/inf/lst/010000` | 프로젝트 목록 (검색·페이징) | `requireAuth` + `requirePgmAuth` (직원만) |
| `W_Dawon_PRJ_INF_REG_010150` | GET | `/api/web/dawon/prj/inf/reg/010150/init?prjId=` | 코드·플랫폼·직원 목록과 수정 대상 | `requireAuth` + `requirePgmAuth` (직원만) |
|  | POST | `/api/web/dawon/prj/inf/reg/010150` | 프로젝트 등록 |  |
|  | PUT | `/api/web/dawon/prj/inf/reg/010150` | 기본정보 수정 |  |
| `W_Dawon_PRJ_AIP_WIZ_010100` | GET | `/api/web/dawon/prj/aip/wiz/010100/init` | 프로젝트 선택 목록·코드·승인할 관리자 수 | `requireAuth` + `requirePgmAuth` (직원만) |
|  | GET | `/api/web/dawon/prj/aip/wiz/010100?prjId=` | 프로젝트 한 건 |  |
|  | POST | `/api/web/dawon/prj/aip/wiz/010100/preview` | 미리보기 (저장하지 않음) |  |
|  | PUT | `/api/web/dawon/prj/aip/wiz/010100` | 초안 저장 |  |
|  | PUT | `/api/web/dawon/prj/aip/wiz/010100/request` | 승인 요청 |  |
|  | PUT | `/api/web/dawon/prj/aip/wiz/010100/request/cancel` | 승인 요청 취소 |  |
|  | PUT | `/api/web/dawon/prj/aip/wiz/010100/gate` | 시험 결과 기록 |  |
|  | GET | `/api/web/dawon/prj/aip/wiz/010100/version?promptId=` | 저장된 버전 본문 |  |
| `W_Dawon_PRJ_AIP_APR_510100` | GET | `/api/web/admin/dawon/prj/aip/apr/510100` | 승인 목록 | `requireAdmin` + `requirePgmAuth` |
|  | GET | `/api/web/admin/dawon/prj/aip/apr/510100/detail?promptId=` | 상세 |  |
|  | PUT | `/api/web/admin/dawon/prj/aip/apr/510100/decide` | 승인·반려 |  |

### 5.17 공통 코드·메시지 관리, 알림함 (5개 BE, 2027-01-01, D-60)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `A_Dawon_MBR_NTC_LST_050000` | GET | `/api/android/dawon/mbr/ntc/lst/050000` | 알림 목록 (최근 90일) | `requireAuth` + `requirePgmAuth` (본인만) |
|  | GET | `/api/android/dawon/mbr/ntc/lst/050000/count` | 안 읽은 수 (종 모양 배지) |  |
|  | PUT | `/api/android/dawon/mbr/ntc/lst/050000/read` | 한 건 읽음 |  |
|  | PUT | `/api/android/dawon/mbr/ntc/lst/050000/read-all` | 모두 읽음 |  |
| `W_Dawon_MBR_NTC_LST_050000` | GET | `/api/web/dawon/mbr/ntc/lst/050000` | 알림 목록 (최근 90일) | `requireAuth` + `requirePgmAuth` (본인만) |
|  | GET | `/api/web/dawon/mbr/ntc/lst/050000/count` | 안 읽은 수 (종 모양 배지) |  |
|  | PUT | `/api/web/dawon/mbr/ntc/lst/050000/read` | 한 건 읽음 |  |
|  | PUT | `/api/web/dawon/mbr/ntc/lst/050000/read-all` | 모두 읽음 |  |
| `W_Dawon_MBR_NTC_LST_550000` | GET | `/api/web/admin/dawon/mbr/ntc/lst/550000` | 알림 발송 현황 (내용 제외) | `requireAdmin` + `requirePgmAuth` |
| `W_Dawon_SYS_COD_MNG_540000` | GET | `/api/web/admin/dawon/sys/cod/mng/540000` | 코드 그룹 목록 | `requireAdmin` + `requirePgmAuth` |
|  | GET | `/api/web/admin/dawon/sys/cod/mng/540000/detail` | 그룹의 항목 |  |
|  | PUT | `/api/web/admin/dawon/sys/cod/mng/540000` | 항목 이름·순서·사용 여부 수정 |  |
|  | POST | `/api/web/admin/dawon/sys/cod/mng/540000` | 항목 추가 (허용 그룹만) |  |
| `W_Dawon_SYS_MSG_MNG_550000` | GET | `/api/web/admin/dawon/sys/msg/mng/550000` | 메시지 목록 | `requireAdmin` + `requirePgmAuth` |
|  | PUT | `/api/web/admin/dawon/sys/msg/mng/550000` | 문구 수정 |  |

- 소켓 이벤트: `notice:new`(알림을 저장한 BE → 받은 회원), `notice:read`(읽음 처리 → 같은 회원의 다른 탭), `auth:pgm-changed`(권한·구분 변경 → 대상 구분 또는 회원).

### 5.18 약관 조회 (3개 BE, 2027-01-01, D-61)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `A_Dawon_HOM_TRM_LST_040000` | GET | `/api/android/dawon/hom/trm/lst/040000` | 약관 종류와 버전 | 공개 (요청 한도) |
|  | GET | `/api/android/dawon/hom/trm/lst/040000/view?termsTypeCd=&termsVer=` | 본문 |  |
|  | GET | `/api/android/dawon/hom/trm/lst/040000/file?termsTypeCd=&termsVer=` | 워드 원본 |  |
| `W_Dawon_HOM_TRM_LST_040000` | GET | `/api/web/dawon/hom/trm/lst/040000` | 약관 종류와 버전 | 공개 (요청 한도) |
|  | GET | `/api/web/dawon/hom/trm/lst/040000/view?termsTypeCd=&termsVer=` | 본문 |  |
|  | GET | `/api/web/dawon/hom/trm/lst/040000/file?termsTypeCd=&termsVer=` | 워드 원본 |  |
| `W_Dawon_HOM_TRM_LST_540000` | GET | `/api/web/admin/dawon/hom/trm/lst/540000` | 약관 버전 목록 | `requireAdmin` + `requirePgmAuth` |
|  | POST | `/api/web/admin/dawon/hom/trm/lst/540000` | 새 버전 올리기 (multipart) |  |
|  | PUT | `/api/web/admin/dawon/hom/trm/lst/540000/publish` | 게시 |  |
|  | GET | `/api/web/admin/dawon/hom/trm/lst/540000/view?termsId=` | 본문과 게시 조건 (2027-01-01, D-66) |  |
|  | GET | `/api/web/admin/dawon/hom/trm/lst/540000/file?termsId=` | 워드 원본 (D-66) |  |
|  | PUT | `/api/web/admin/dawon/hom/trm/lst/540000/file` | 초안 파일 바꾸기 (multipart, D-66) |  |

### 5.19 회원 탈퇴 (3개 BE, 2027-01-01, D-70)

| BE ID | Method | 경로 | 기능 | 권한 |
|---|---|---|---|---|
| `A_Dawon_MBR_PRF_DEL_040100` | GET | `/api/android/dawon/mbr/prf/del/040100` | 탈퇴 전 확인 | `requireAuth` + `requirePgmAuth` (본인만) |
|  | POST | `/api/android/dawon/mbr/prf/del/040100` | 탈퇴 |  |
| `W_Dawon_MBR_PRF_DEL_040100` | GET | `/api/web/dawon/mbr/prf/del/040100` | 탈퇴 전 확인 | `requireAuth` + `requirePgmAuth` (본인만) |
|  | POST | `/api/web/dawon/mbr/prf/del/040100` | 탈퇴 |  |
| `W_Dawon_MBR_PRF_DEL_540100` | GET | `/api/web/admin/dawon/mbr/prf/del/540100/stats?fromDt=&toDt=` | 탈퇴 현황 | `requireAdmin` + `requirePgmAuth` |
|  | GET | `/api/web/admin/dawon/mbr/prf/del/540100?fromDt=&toDt=&page=&size=` | 탈퇴 기록 |  |
|  | POST | `/api/web/admin/dawon/mbr/prf/del/540100/users/search` | 회원 찾기 |  |
|  | GET | `/api/web/admin/dawon/mbr/prf/del/540100/check?userId=` | 탈퇴 전 확인 |  |
|  | PUT | `/api/web/admin/dawon/mbr/prf/del/540100` | 대신 처리 |  |

## 6. Query 목록

### 6.1 APP (113개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_MBR_GRP_LST_010000` | `Query_A_Dawon_MBR_GRP_LST_010000_000001` | 내 그룹 목록 (내 행 ACCEPTED, 수락 회원 수·수락 대기 수) | TB_MEMBER_GROUP | SELECT |
|  | `Query_A_Dawon_MBR_GRP_LST_010000_000002` | 그룹 회원 목록 (가입 수락 상태, 나와의 친구 관계) | TB_MEMBER_GROUP, TB_USER, TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_MBR_GRP_LST_010000_000003` | 그룹 전체 행 잠금 (권한·상태 확인, FOR UPDATE) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_GRP_LST_010000_000004` | 그룹에서 빠짐 (나가기·제외·요청 취소, 논리 삭제) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_A_Dawon_MBR_GRP_LST_010000_000005` | 역할 변경 | TB_MEMBER_GROUP | UPDATE |
|  | `Query_A_Dawon_MBR_GRP_LST_010000_000006` | 그룹 삭제 (전체 행 논리 삭제, 수락 대기는 취소) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_A_Dawon_MBR_GRP_LST_010000_000007` | 알림 등록 (제외·역할 변경·삭제·나감) | TB_NOTICE_MSG | INSERT |
| `A_Dawon_MBR_GRP_REG_010100` | `Query_A_Dawon_MBR_GRP_REG_010100_000001` | 회원 조회 (번호 찾기를 허용한 MOBILE_HASH·EMAIL_HASH·FRIEND_CD 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000002` | (폐지 2026-12-20) 회원 등록 | TB_USER | INSERT |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000003` | 그룹-회원 등록 (거절·취소·나간 행은 다시 씀) | TB_MEMBER_GROUP | INSERT |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000004` | 그룹 전체 행 잠금 조회 (권한·기존 회원·거절 30일 확인, FOR UPDATE) | TB_MEMBER_GROUP | SELECT |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000005` | 대상 회원 알림 등록 (그룹 가입 요청) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000006` | 추가할 수 있는 내 친구 | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000007` | 그룹 정보 수정 (같은 GRP_ID 전체 행) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000008` | 추가할 회원의 상태와 나와의 관계 | TB_USER, TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_MBR_GRP_REG_010100_000009` | 내 표시 이름과 친구 요청 제한 (알림 글, 친구가 아닌 회원 초대 확인) | TB_USER | SELECT |
| `A_Dawon_CHT_ROM_LST_010000` | `Query_A_Dawon_CHT_ROM_LST_010000_000001` | 내 대화방 목록 (탭·방 종류, 최근 메시지, 안 읽은 수, 알림 단계, 차단한 1:1·종료 방·퇴장 방 제외) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_CHAT_MSG, TB_USER, TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_CHT_ROM_LST_010000_000002` | 탭별 안 읽은 방 수 | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
| `A_Dawon_CHT_ROM_REG_010100` | `Query_A_Dawon_CHT_ROM_REG_010100_000001` | 1:1 기존 방 조회 (DIRECT_KEY) | TB_CHAT_ROOM | SELECT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000002` | 대화방 등록 | TB_CHAT_ROOM | INSERT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000003` | 참여자 등록 (퇴장 회원 재입장, 방 대화명, F-16) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000004` | 그룹 회원 조회 (가입 수락 회원만, 내 행 ACCEPTED 확인) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000005` | 개설 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000006` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000007` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 제외) | TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000008` | 직원 회원 검색 (이름·대화명 부분 일치, 이메일·휴대전화 해시 일치, ACTIVE·나 제외, 최대 30, D-32) | TB_USER | SELECT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000009` | 대화 상대 후보 — 내 친구 (두 행 ACCEPTED, 즐겨찾기 먼저, D-32) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000010` | 기존 직원 상담 1:1 방 조회 (참여 행이 두 사람뿐인 STAFF 방, FOR UPDATE, D-32) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_CHT_ROM_REG_010100_000011` | 대상·본인 회원 확인 (ACTIVE, 표시 이름·구분, D-32) | TB_USER | SELECT |
| `A_Dawon_CHT_ROM_DTL_020000` | `Query_A_Dawon_CHT_ROM_DTL_020000_000001` | 참여자 여부 확인 (방 운영 중 DEL_YN='N', 내 행 LEAVE_YN='N') | TB_CHAT_ROOM_MBR, TB_CHAT_ROOM | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000002` | 대화방 정보·참여자 조회 (방 종류·내 알림 단계·종료 여부) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000003` | 메시지 목록 (beforeMsgId 기준 30건, 파일 상태·만료일시) | TB_CHAT_MSG, TB_USER, TB_COMM_FILE | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000004` | 메시지 등록 (TEXT·FILE·SYSTEM) | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000005` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000006` | 읽음 위치 갱신 | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000007` | 현황 요약 바 집계 | TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000008` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 여부) | TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000009` | (폐지 2027-01-02, D-72 — 만들지 않음) 내 방별 알림 단계 갱신 (NOTI_LEVEL_CD·NOTI_YN) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000010` | (폐지 2027-01-02, D-72 — 만들지 않음) 초대 참여자 등록 (퇴장 회원은 재입장) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000011` | (폐지 2027-01-02, D-72 — 만들지 않음) 초대 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000012` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 방 정보 조회 (ROOM_ID 기준 거래처·업체·업체 설정) | TB_DLV_PARTNER, TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000013` | (폐지 2027-01-02, D-72 — 만들지 않음) 보낸 사람 거래처 소속 확인 (활동·수락) | TB_DLV_PARTNER_MBR | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000014` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 사장·관리자 목록 (활동·수락, 확인 카드 대상) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000015` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처·별칭 사전 조회 (업체 단위, 사용 중) | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000016` | (폐지 2027-01-02, D-72 — 만들지 않음) 약속어 키워드 조회 (시스템 기본 + 업체) | TB_DLV_KEYWORD | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000017` | (폐지 2027-01-02, D-72 — 만들지 않음) 분석 이력 등록 (메시지ID 연결) | TB_DLV_PARSE_LOG | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000018` | (폐지 2027-01-02, D-72 — 만들지 않음) 분석 이력 잠금 조회 (FOR UPDATE) | TB_DLV_PARSE_LOG | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000019` | (폐지 2027-01-02, D-72 — 만들지 않음) 분석 이력 확정·거절 갱신 | TB_DLV_PARSE_LOG | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000020` | (폐지 2027-01-02, D-72 — 만들지 않음) 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000021` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 요청 등록 (전표번호 포함) | TB_DLV_REQ | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000022` | (폐지 2027-01-02, D-72 — 만들지 않음) 요청 품목 등록 | TB_DLV_REQ_ITEM | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000023` | (폐지 2027-01-02, D-72 — 만들지 않음) 요청 단위 종류 등록 | TB_DLV_REQ_PRODUCT | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000024` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000025` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 카드 메시지 등록 (MSG_TYPE=DLV) | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000026` | (폐지 2027-01-02, D-72 — 만들지 않음) 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000027` | 할 일 탭 목록 (팀·참석자 확인 현황) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_TEAM, TB_USER | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000028` | (폐지 2027-01-02, D-72 — 만들지 않음) 배송 탭 목록 (이 거래처 방의 요청, 전표·품목·종류·상태) | TB_DLV_REQ, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000029` | (폐지 2027-01-02, D-72 — 만들지 않음) 파일 탭 목록 (대화·업무 파일, 만료 상태) | TB_COMM_FILE | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000030` | (폐지 2027-01-02, D-72 — 만들지 않음) 대화 첨부 파일 등록 (REF_TYPE=CHAT, 15일 만료) | TB_COMM_FILE | INSERT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000031` | (폐지 2027-01-02, D-72 — 만들지 않음) 파일 조회 (다운로드 권한·만료 확인) | TB_COMM_FILE, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000032` | 내 방 대화명 갱신 (ROOM_NICK_NM, D-32) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000033` | 내 기본 대화명 갱신 (NICK_NM, D-32) | TB_USER | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000034` | 이후 메시지 (재연결 보충, afterMsgId, 최대 200건) | TB_CHAT_MSG, TB_USER, TB_CHAT_ROOM_MBR, TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000035` | 참여자별 안 읽은 수 (room:updated 발신용) | TB_CHAT_ROOM_MBR, TB_CHAT_MSG | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000036` | 대화방 나가기 (회원 그룹방·직원 상담방, D-32) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000057` | 방 이름 변경 (D-34) | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000062` | 나간 회원이 맡은 업무의 참석자 상태 (전체 상태 다시 계산용, FOR UPDATE) | TB_TASK_MBR, TB_TASK_ITEM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000063` | 업무 전체 상태 갱신 (대화방 나가기 뒤) | TB_TASK_ITEM | UPDATE |
|  | `Query_A_Dawon_CHT_ROM_DTL_020000_000064` | 참여자와 나의 친구 관계 | TB_CHAT_ROOM_MBR, TB_USER_FRIEND | SELECT |
| `A_Dawon_TSK_SHR_REG_010000` | `Query_A_Dawon_TSK_SHR_REG_010000_000001` | 대화방 정보와 참여 중인 회원 (등록자·참석자·담당자 확인) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000002` | 업무 등록 (팀·종일 여부·대표 담당자) | TB_TASK_ITEM | INSERT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000003` | 업무 카드 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000004` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000005` | 참석자·담당자 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000006` | 팀 목록·확인 (같은 대화방, 사용 중) | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000007` | 팀원 목록 (참석자 기본값) | TB_CHAT_ROOM_TEAM, TB_CHAT_ROOM_TEAM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000008` | 참석자·담당자 등록 (뺐다가 다시 넣으면 처음 상태로) | TB_TASK_MBR | INSERT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000009` | 친구 여부 확인 (1:1 대화방) | TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000010` | 수정·취소할 업무 잠금 조회 (FOR UPDATE) | TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000011` | 참석자·담당자 목록 | TB_TASK_MBR | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000012` | 업무 수정 (마감이 바뀌면 지연 예정일을 지움) | TB_TASK_ITEM | UPDATE |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000013` | 업무 취소 (논리 삭제) | TB_TASK_ITEM | UPDATE |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000014` | 참석자·담당자 제외 (논리 삭제) | TB_TASK_MBR | UPDATE |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000015` | 수정·취소 안내 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000016` | 참여자별 안 읽은 수 (실시간 발신용) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000017` | 대화방 현황 집계 (실시간 발신용) | TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000018` | 일시가 바뀌면 참석 응답 초기화 (등록자 제외) | TB_TASK_MBR | UPDATE |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000019` | 업무 전체 상태 갱신 (참석자가 바뀐 뒤 다시 계산) | TB_TASK_ITEM | UPDATE |
|  | `Query_A_Dawon_TSK_SHR_REG_010000_000020` | 참석자·담당자 역할 변경 | TB_TASK_MBR | UPDATE |
| `A_Dawon_TSK_STS_REG_010200` | `Query_A_Dawon_TSK_STS_REG_010200_000001` | 업무와 대화방, 내 참여 여부 조회 | TB_TASK_ITEM, TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000002` | 상태 이력 등록 | TB_TASK_STATUS_LOG | INSERT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000003` | 업무 전체 상태 갱신 (참석자 개인 상태로 재계산, 지연이 아니면 변경 예정일을 지움) | TB_TASK_ITEM | UPDATE |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000004` | 증빙 파일 등록 (REF_TYPE=TASK, STS_LOG_ID, 15일 만료) | TB_COMM_FILE | INSERT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000005` | 상태 변경 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000006` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000007` | 증빙 파일·상태 이력 목록 (파일 상태·만료일시) | TB_TASK_STATUS_LOG, TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR, TB_COMM_FILE | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000008` | 내 참석자 행 잠금 조회 (FOR UPDATE) | TB_TASK_MBR | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000009` | 내 확인·개인 상태 갱신 (확인·완료일시·사유) | TB_TASK_MBR | UPDATE |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000010` | 참석자·담당자별 상태 목록 (전체 상태 재계산) | TB_TASK_MBR, TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000011` | 증빙 파일 조회 (다운로드 권한·만료 확인) | TB_COMM_FILE, TB_TASK_ITEM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000012` | 친구 여부 확인 (1:1 대화방, 상대는 그 방의 다른 회원) | TB_CHAT_ROOM_MBR, TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000013` | 참여자별 안 읽은 수 (실시간 발신용) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000014` | 대화방 현황 집계 (실시간 발신용) | TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000015` | 등록자 알림 등록 (참석이 어렵다는 응답) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000016` | 업무 잠금 (상태 변경을 한 줄로 세움, FOR UPDATE) | TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_TSK_STS_REG_010200_000017` | 내 참석 확인만 갱신 (개인 상태·사유는 그대로) | TB_TASK_MBR | UPDATE |
| `A_Dawon_TSK_STS_DSH_020000` | `Query_A_Dawon_TSK_STS_DSH_020000_000001` | 참여자 여부 확인과 방 이름 (1:1 방은 상대 이름) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM | SELECT |
|  | `Query_A_Dawon_TSK_STS_DSH_020000_000002` | 상태별 건수 집계 (유형·팀 필터) | TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_TSK_STS_DSH_020000_000003` | 참석자·담당자별 상태 집계 (개인 상태 기준, 나간 사람 제외) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_TSK_STS_DSH_020000_000004` | 지연·미완료 목록 (최신 사유 포함, 미완료 먼저, 최대 50건) | TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR, TB_TASK_STATUS_LOG | SELECT |
|  | `Query_A_Dawon_TSK_STS_DSH_020000_000005` | 마감 임박 목록 (24시간 이내와 마감이 지난 대기, 최대 50건) | TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_STS_DSH_020000_000006` | 팀 목록 (필터용) | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_A_Dawon_TSK_STS_DSH_020000_000007` | 참석 확인 현황 (끝나지 않은 일정 중 미확인·불참이 있는 것, 최대 50건) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_MBR | SELECT |

### 6.2 WEB 일반 사용자 (137개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_MBR_GRP_LST_010000` | `Query_W_Dawon_MBR_GRP_LST_010000_000001` | 내 그룹 목록 (내 행 ACCEPTED, 수락 회원 수·수락 대기 수) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_010000_000002` | 그룹 회원 목록 (가입 수락 상태, 나와의 친구 관계) | TB_MEMBER_GROUP, TB_USER, TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_010000_000003` | 그룹 전체 행 잠금 (권한·상태 확인, FOR UPDATE) (2027-01-01 추가) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_010000_000004` | 그룹에서 빠짐 (나가기·제외·요청 취소, 논리 삭제) (2027-01-01 추가) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_LST_010000_000005` | 역할 변경 (2027-01-01 추가) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_LST_010000_000006` | 그룹 삭제 (전체 행 논리 삭제, 수락 대기는 취소) (2027-01-01 추가) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_LST_010000_000007` | 알림 등록 (제외·역할 변경·삭제·나감) (2027-01-01 추가) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_MBR_GRP_REG_010100` | `Query_W_Dawon_MBR_GRP_REG_010100_000001` | 회원 조회 (번호 찾기를 허용한 MOBILE_HASH·EMAIL_HASH·FRIEND_CD 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000002` | (폐지 2026-12-20) 회원 등록 | TB_USER | INSERT |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000003` | 그룹-회원 등록 (거절·취소·나간 행은 다시 씀) | TB_MEMBER_GROUP | INSERT |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000004` | 그룹 전체 행 잠금 조회 (권한·기존 회원·거절 30일 확인, FOR UPDATE) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000005` | 대상 회원 알림 등록 (그룹 가입 요청) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000006` | 추가할 수 있는 내 친구 (2027-01-01 추가) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000007` | 그룹 정보 수정 (같은 GRP_ID 전체 행) (2027-01-01 추가) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000008` | 추가할 회원의 상태와 나와의 관계 (2027-01-01 추가) | TB_USER, TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_010100_000009` | 내 표시 이름과 친구 요청 제한 (알림 글, 친구가 아닌 회원 초대 확인) | TB_USER | SELECT |
| `W_Dawon_CHT_ROM_LST_010000` | `Query_W_Dawon_CHT_ROM_LST_010000_000001` | 내 대화방 목록 (탭·방 종류, 최근 메시지, 안 읽은 수, 알림 단계, 차단한 1:1·종료 방·퇴장 방 제외) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_CHAT_MSG, TB_USER, TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_CHT_ROM_LST_010000_000002` | 탭별 안 읽은 방 수 | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
| `W_Dawon_CHT_ROM_REG_010100` | `Query_W_Dawon_CHT_ROM_REG_010100_000001` | 1:1 기존 방 조회 (DIRECT_KEY) | TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000002` | 대화방 등록 | TB_CHAT_ROOM | INSERT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000003` | 참여자 등록 (퇴장 회원 재입장, 방 대화명, F-16) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000004` | 그룹 회원 조회 (가입 수락 회원만, 내 행 ACCEPTED 확인) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000005` | 개설 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000006` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000007` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 제외) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000008` | 직원 회원 검색 (이름·대화명 부분 일치, 이메일·휴대전화 해시 일치, ACTIVE·나 제외, 최대 30, D-32) | TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000009` | 대화 상대 후보 — 내 친구 (두 행 ACCEPTED, 즐겨찾기 먼저, D-32) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000010` | 기존 직원 상담 1:1 방 조회 (참여 행이 두 사람뿐인 STAFF 방, FOR UPDATE, D-32) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_010100_000011` | 대상·본인 회원 확인 (ACTIVE, 표시 이름·구분, D-32) | TB_USER | SELECT |
| `W_Dawon_CHT_ROM_DTL_020000` | `Query_W_Dawon_CHT_ROM_DTL_020000_000001` | 참여자 여부 확인 (방 운영 중 DEL_YN='N', 내 행 LEAVE_YN='N') | TB_CHAT_ROOM_MBR, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000002` | 대화방 정보·참여자 조회 (방 종류·내 알림 단계·종료 여부) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000003` | 메시지 목록 (beforeMsgId 기준 30건, 파일 상태·만료일시) | TB_CHAT_MSG, TB_USER, TB_COMM_FILE | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000004` | 메시지 등록 (TEXT·FILE·SYSTEM) | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000005` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000006` | 읽음 위치 갱신 | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000007` | 현황 요약 바 집계 | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000008` | 친구 여부 확인 (대상 목록, 두 행 ACCEPTED·차단 여부) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000009` | 내 방별 알림 단계 갱신 (NOTI_LEVEL_CD·NOTI_YN) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000010` | 초대 참여자 등록 (퇴장 회원은 재입장) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000011` | 초대 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000012` | (폐지 2027-01-01, D-53) 방의 배송업체·업체 설정 (거래처 방은 그 거래처의 업체, 직원 상담방은 `TB_CHAT_ROOM.DLV_COMPANY_ID`, D-33) | TB_CHAT_ROOM, TB_DLV_PARTNER, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000013` | (폐지 2027-01-01, D-53) 내 거래처 소속 (업체 기준, 활동·수락) | TB_DLV_PARTNER_MBR, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000014` | (폐지 2027-01-01, D-53) 업체 사장·관리자 목록 (활동·수락, 확인 카드 대상) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000015` | (폐지 2027-01-01, D-53) 거래처·별칭 사전 (업체 단위, 사용 중 거래처, 요약어 관리 별칭 목록 겸용) | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000016` | (폐지 2027-01-01, D-53) 약속어 키워드 (시스템 기본 + 업체, 업체 우선, 요약어 목록 겸용) | TB_DLV_KEYWORD | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000017` | (폐지 2027-01-01, D-53) 분석 이력 등록 (RULE, 메시지ID·보낸 사람 거래처, 확인 카드 RESULT_JSON) | TB_DLV_PARSE_LOG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000018` | (폐지 2027-01-01, D-53) 분석 이력 잠금 조회 (같은 업체·방, FOR UPDATE) | TB_DLV_PARSE_LOG | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000019` | (폐지 2027-01-01, D-53) 분석 이력 확정·거절 갱신 (PARSED 일 때만) | TB_DLV_PARSE_LOG | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000020` | (폐지 2027-01-01, D-53) 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000021` | (폐지 2027-01-01, D-53) 배송 요청 등록 (전표번호·묶음 기준 소매점·원 요청·자동 접수·출발·도착 회원ID) | TB_DLV_REQ | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000022` | (폐지 2027-01-01, D-53) 요청 품목 등록 | TB_DLV_REQ_ITEM | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000023` | (폐지 2027-01-01, D-53) 요청 단위 종류 등록 | TB_DLV_REQ_PRODUCT | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000024` | (폐지 2027-01-01, D-53) 배송 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000025` | (폐지 2027-01-01, D-53) 배송 카드 메시지 등록 (MSG_TYPE=DLV) | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000026` | (폐지 2027-01-01, D-53) 당일 현황 집계 (요청·취소·미배차·수거·배송 완료 건수) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000027` | 할 일 탭 목록 (팀·참석자 확인 현황) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_TEAM, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000028` | (폐지 2027-01-01, D-53) 배송 탭 목록 (이 방에서 등록한 요청, 일자, 전표·품목·종류·상태·소매점) | TB_DLV_REQ, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000029` | 파일 탭 목록 (대화·업무 파일, 만료 상태) | TB_COMM_FILE | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000030` | 대화 첨부 파일 등록 (REF_TYPE=CHAT, 15일 만료) | TB_COMM_FILE | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000031` | 파일 조회 (다운로드 권한·만료 확인) | TB_COMM_FILE, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000032` | 내 방 대화명 갱신 (ROOM_NICK_NM, D-32) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000033` | 내 기본 대화명 갱신 (NICK_NM, D-32) | TB_USER | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000034` | 이후 메시지 (재연결 보충, afterMsgId, 최대 200건) | TB_CHAT_MSG, TB_USER, TB_CHAT_ROOM_MBR, TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000035` | 참여자별 안 읽은 수 (room:updated 발신용) | TB_CHAT_ROOM_MBR, TB_CHAT_MSG | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000036` | 대화방 나가기 (회원 그룹방·직원 상담방, D-32) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000037` | (폐지 2027-01-01, D-53) 내가 사장·관리자인 업체 목록 (직원 상담방 업체 연결용, D-33) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000038` | (폐지 2027-01-01, D-53) 직원 상담방 배송업체 연결·해제 (D-33) | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000039` | (폐지 2027-01-01, D-53) 업체 요약어 중복 확인 (유형·입력어, 사용 중) | TB_DLV_KEYWORD | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000040` | (폐지 2027-01-01, D-53) 업체 요약어 등록 | TB_DLV_KEYWORD | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000041` | (폐지 2027-01-01, D-53) 업체 요약어 사용 중지 (시스템 기본 제외) | TB_DLV_KEYWORD | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000042` | (폐지 2027-01-01, D-53) 거래처 별칭 등록 (지운 같은 별칭은 복원, 학습 겸용) | TB_DLV_PARTNER_ALIAS | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000043` | (폐지 2027-01-01, D-53) 거래처 별칭 삭제 (논리 삭제) | TB_DLV_PARTNER_ALIAS | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000044` | (폐지 2027-01-01, D-53) 취소 대상 조회 (배송일자 오늘~3개월 전·예약분, 거래처·전표·상태, 페이징) | TB_DLV_REQ, TB_DLV_PARTNER, TB_USER, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000045` | (폐지 2027-01-01, D-53) 취소 대상 건수 | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000046` | (폐지 2027-01-01, D-53) 요청 잠금 조회 (업체 조건, FOR UPDATE — 취소·반품 원 요청) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000047` | (폐지 2027-01-01, D-53) 전표번호로 요청 조회 (약속어 취소, 같은 업체·배송일자) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000048` | (폐지 2027-01-01, D-53) 요청 취소 (CANCELED, 버전 비교·증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000049` | (폐지 2027-01-01, D-53) 배송 취소 알림 등록 (요청자·배정 기사) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000050` | (폐지 2027-01-01, D-53) 확정 전 확인 카드 (최근 24시간, 이 방) | TB_DLV_PARSE_LOG | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000051` | (폐지 2027-01-01, D-53) 내 사업자 정보 (회원상세구분·사업자등록번호·확인 상태, D-34) | TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000052` | (폐지 2027-01-01, D-53) 같은 사업자등록번호의 거래처 (D-34) | TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000053` | (폐지 2027-01-01, D-53) 요청 상세 (거래처·요청자·기사·품목·종류·요청한 쪽, D-34) | TB_DLV_REQ, TB_DLV_PARTNER, TB_USER, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000054` | (폐지 2027-01-01, D-53) 요청 상태 이력 (메모·등록자, D-34) | TB_DLV_STATUS_LOG, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000055` | (폐지 2027-01-01, D-53) 같은 날·같은 구간 요청 (취소 제외, FOR UPDATE — 중복 경고, D-34) | TB_DLV_REQ, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000056` | (폐지 2027-01-01, D-53) 상대 쪽 같은 건 확인 (CONFIRM_SIDE_DT, 버전 +1, D-34) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000057` | 방 이름 변경 (D-34) | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000058` | (폐지 2027-01-01, D-53) 대화방 참여자 사업자 정보 (회원상세구분·사업자등록번호·확인 상태·등록증 있음 여부, D-34 보완) | TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000059` | (폐지 2027-01-01, D-53) 매입 요청 판매점 확인 (요청 또는 자동 접수로, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000060` | (폐지 2027-01-01, D-53) 조회 — 그날 등록한 요청 (유형·내 거래처) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000061` | (폐지 2027-01-01, D-53) 매입 확인 요청 알림 등록 (판매점 참여자) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000062` | 나간 회원이 맡은 업무의 참석자 상태 (전체 상태 다시 계산용, FOR UPDATE, 2027-01-01 추가) | TB_TASK_MBR, TB_TASK_ITEM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000063` | 업무 전체 상태 갱신 (대화방 나가기 뒤, 2027-01-01 추가) | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_020000_000064` | 참여자와 나의 친구 관계 (2027-01-01, D-64) (2027-01-01 추가) | TB_CHAT_ROOM_MBR, TB_USER_FRIEND | SELECT |
| `W_Dawon_TSK_SHR_REG_010000` | `Query_W_Dawon_TSK_SHR_REG_010000_000001` | 대화방 정보와 참여 중인 회원 (등록자·참석자·담당자 확인) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000002` | 업무 등록 (팀·종일 여부·대표 담당자) | TB_TASK_ITEM | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000003` | 업무 카드 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000004` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000005` | 참석자·담당자 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000006` | 팀 목록·확인 (같은 대화방, 사용 중) | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000007` | 팀원 목록 (참석자 기본값) | TB_CHAT_ROOM_TEAM, TB_CHAT_ROOM_TEAM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000008` | 참석자·담당자 등록 (뺐다가 다시 넣으면 처음 상태로) | TB_TASK_MBR | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000009` | 친구 여부 확인 (1:1 대화방) (2027-01-01 추가) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000010` | 수정·취소할 업무 잠금 조회 (FOR UPDATE) (2027-01-01 추가) | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000011` | 참석자·담당자 목록 (2027-01-01 추가) | TB_TASK_MBR | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000012` | 업무 수정 (마감이 바뀌면 지연 예정일을 지움) (2027-01-01 추가) | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000013` | 업무 취소 (논리 삭제) (2027-01-01 추가) | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000014` | 참석자·담당자 제외 (논리 삭제) (2027-01-01 추가) | TB_TASK_MBR | UPDATE |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000015` | 수정·취소 안내 시스템 메시지 등록 (2027-01-01 추가) | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000016` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000017` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000018` | 일시가 바뀌면 참석 응답 초기화 (등록자 제외) (2027-01-01 추가) | TB_TASK_MBR | UPDATE |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000019` | 업무 전체 상태 갱신 (참석자가 바뀐 뒤 다시 계산) (2027-01-01 추가) | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_TSK_SHR_REG_010000_000020` | 참석자·담당자 역할 변경 (2027-01-01 추가) | TB_TASK_MBR | UPDATE |
| `W_Dawon_TSK_STS_REG_010200` | `Query_W_Dawon_TSK_STS_REG_010200_000001` | 업무와 대화방, 내 참여 여부 조회 | TB_TASK_ITEM, TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000002` | 상태 이력 등록 | TB_TASK_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000003` | 업무 전체 상태 갱신 (참석자 개인 상태로 재계산, 지연이 아니면 변경 예정일을 지움) | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000004` | 증빙 파일 등록 (REF_TYPE=TASK, STS_LOG_ID, 15일 만료) | TB_COMM_FILE | INSERT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000005` | 상태 변경 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000006` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000007` | 증빙 파일·상태 이력 목록 (파일 상태·만료일시) | TB_TASK_STATUS_LOG, TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR, TB_COMM_FILE | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000008` | 내 참석자 행 잠금 조회 (FOR UPDATE) | TB_TASK_MBR | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000009` | 내 확인·개인 상태 갱신 (확인·완료일시·사유) | TB_TASK_MBR | UPDATE |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000010` | 참석자·담당자별 상태 목록 (전체 상태 재계산) | TB_TASK_MBR, TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000011` | 증빙 파일 조회 (다운로드 권한·만료 확인) | TB_COMM_FILE, TB_TASK_ITEM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000012` | 친구 여부 확인 (1:1 대화방, 상대는 그 방의 다른 회원) (2027-01-01 추가) | TB_CHAT_ROOM_MBR, TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000013` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000014` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000015` | 등록자 알림 등록 (참석이 어렵다는 응답) (2027-01-01 추가) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000016` | 업무 잠금 (상태 변경을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_010200_000017` | 내 참석 확인만 갱신 (개인 상태·사유는 그대로) (2027-01-01 추가) | TB_TASK_MBR | UPDATE |
| `W_Dawon_TSK_STS_DSH_020000` | `Query_W_Dawon_TSK_STS_DSH_020000_000001` | 참여자 여부 확인과 방 이름 (1:1 방은 상대 이름) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_020000_000002` | 상태별 건수 집계 (유형·팀 필터) | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_020000_000003` | 참석자·담당자별 상태 집계 (개인 상태 기준, 나간 사람 제외) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_020000_000004` | 지연·미완료 목록 (최신 사유 포함, 미완료 먼저, 최대 50건) | TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR, TB_TASK_STATUS_LOG | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_020000_000005` | 마감 임박 목록 (24시간 이내와 마감이 지난 대기, 최대 50건) | TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_020000_000006` | 팀 목록 (필터용) | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_020000_000007` | 참석 확인 현황 (끝나지 않은 일정 중 미확인·불참이 있는 것, 최대 50건) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_MBR | SELECT |

### 6.3 WEB 관리자 (73개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_MBR_GRP_LST_510000` | `Query_W_Dawon_MBR_GRP_LST_510000_000001` | 전체 그룹 목록 (유형·키워드, 페이징, 회원 수) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_510000_000002` | 전체 그룹 건수 | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_510000_000003` | 그룹별 회원 목록 (권한·상태·가입 수락 상태) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_510000_000004` | 전체 회원 목록 (상태·권한·회원 구분·이름 키워드, 페이징, 소속 그룹 수, MOBILE_ENC·EMAIL_ENC) | TB_USER, TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_510000_000005` | 전체 회원 건수 (회원 구분 조건 포함) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_LST_510000_000006` | 회원 검색 (EMAIL_HASH·MOBILE_HASH 일치) | TB_USER, TB_MEMBER_GROUP | SELECT |
| `W_Dawon_MBR_GRP_REG_510100` | `Query_W_Dawon_MBR_GRP_REG_510100_000001` | 가입 회원 일괄 조회 (EMAIL_HASH·MOBILE_HASH 목록 IN, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000002` | (폐지 2026-12-20) 회원 등록 | TB_USER | INSERT |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000003` | 그룹-회원 등록 (REQUESTED, 거절·취소 행은 재요청) | TB_MEMBER_GROUP | INSERT |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000004` | 그룹 정보 조회 | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000005` | 회원 상태 변경 | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000006` | 회원 권한 변경 | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000007` | 그룹명·유형·설명 수정 (같은 GRP_ID 전체 행) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000008` | 그룹 회원 제외 (논리 삭제) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000009` | 대상 회원 알림 등록 (변경 사유, 이동 화면) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000010` | 회원 구분 변경 (USER_TYPE_CD) | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000011` | 직원 관리자 수 (ADMIN·STAFF·ACTIVE, 마지막 직원 관리자 보호) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000012` | 회원 검색 (이름 부분·이메일/휴대전화 해시 일치, 구분·권한·상태, 페이징, 전체 건수) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_GRP_REG_510100_000013` | 대상 회원 잠금 조회 (구분·권한·상태, FOR UPDATE) | TB_USER | SELECT |
| `W_Dawon_CHT_ROM_LST_510000` | `Query_W_Dawon_CHT_ROM_LST_510000_000001` | 전체 대화방 목록 (유형·상태·개설 기간·방 이름/참여자 이름, 참여자·메시지·진행 중 업무 수, 정렬, 페이징) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_MSG, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_LST_510000_000002` | 전체 대화방 건수 | TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_LST_510000_000003` | 대화방 참여자 목록 | TB_CHAT_ROOM_MBR, TB_USER | SELECT |
| `W_Dawon_CHT_ROM_REG_510100` | `Query_W_Dawon_CHT_ROM_REG_510100_000001` | 개설 대상 그룹 목록 (대화할 수 있는 수락 회원 수·그룹장·지금 있는 그룹 대화방 수, 전체 건수, 페이징) | TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_510100_000002` | 그룹 회원 조회 (가입을 수락한 활동 회원만) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_510100_000003` | (폐지 2027-01-01, D-67 — `_000001`에 합침) 그룹 기존 대화방 조회 (중복 개설 경고) | TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_REG_510100_000004` | 대화방 등록 | TB_CHAT_ROOM | INSERT |
|  | `Query_W_Dawon_CHT_ROM_REG_510100_000005` | 참여자 등록 | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_W_Dawon_CHT_ROM_REG_510100_000006` | 개설 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_REG_510100_000007` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
| `W_Dawon_CHT_ROM_DTL_520000` | `Query_W_Dawon_CHT_ROM_DTL_520000_000001` | 대화방 기본 정보 (메시지 본문 제외) | TB_CHAT_ROOM_MBR, TB_USER, TB_MEMBER_GROUP, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000002` | 참여자 목록 (입장·퇴장·마지막 읽음, 대화방 표시 이름) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_MSG | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000003` | 일자별 메시지 수 (최근 30일, 본문 제외) | TB_CHAT_MSG | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000004` | 업무 상태 요약 | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000005` | 대화방 종료 (논리 삭제) | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000006` | 참여자 강제 퇴장 | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000007` | 운영 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000008` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000009` | 대상 회원 알림 등록 (종료·퇴장 사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000010` | 방장 승계 (ROOM_ROLE_CD 변경) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000011` | 대화방 잠금 조회 (종료·퇴장을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) | TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000012` | 나간 회원이 맡은 업무의 참석자 상태 (전체 상태 다시 계산용, FOR UPDATE) (2027-01-01 추가) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000013` | 업무 전체 상태 갱신 (나간 사람을 뺀 재계산) (2027-01-01 추가) | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_CHT_ROM_DTL_520000_000014` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
| `W_Dawon_TSK_SHR_REG_510000` | `Query_W_Dawon_TSK_SHR_REG_510000_000001` | 배정 대상 대화방 목록 (그룹 대화방·직원 상담방, 방 이름 또는 참여자 이름, 전체 건수, 페이징) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000002` | 대화방과 참여 중인 회원 (담당자 후보) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000003` | 업무 등록 (팀·종일 여부·대표 담당자) | TB_TASK_ITEM | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000004` | 업무 카드 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000005` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000006` | 담당자 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000007` | 팀 목록·확인 (같은 대화방, 사용 중) | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000008` | 담당자 행 등록 (ASSIGNEE, 확인 WAIT) | TB_TASK_MBR | INSERT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000009` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_SHR_REG_510000_000010` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) | TB_TASK_ITEM | SELECT |
| `W_Dawon_TSK_STS_REG_510200` | `Query_W_Dawon_TSK_STS_REG_510200_000001` | 전체 업무 목록 (상태·유형·마감 기간·대화방·담당자·제목, 증빙 수, 페이징) | TB_CHAT_ROOM_MBR, TB_USER, TB_TASK_MBR, TB_TASK_STATUS_LOG, TB_COMM_FILE, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000002` | 전체 업무 건수 | TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000003` | 업무 상세 | TB_CHAT_ROOM_MBR, TB_USER, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000004` | 상태 이력·증빙 파일 목록 (파일 상태·만료일시, 삭제한 파일 포함) | TB_TASK_STATUS_LOG, TB_USER, TB_COMM_FILE | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000005` | 삭제할 증빙 파일 잠금 조회 (보관 중인 것만, FOR UPDATE) | TB_COMM_FILE | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000006` | 증빙 파일 삭제 (FILE_STS_CD=DELETED, 저장 파일은 만료 배치가 지움) | TB_COMM_FILE | UPDATE |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000007` | 삭제 안내 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000008` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000009` | 업로더 알림 등록 (삭제 사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000010` | 참석자·담당자별 상태 목록 | TB_TASK_MBR, TB_TASK_ITEM, TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000011` | 증빙 파일 열기 (보관 기간 확인) (2027-01-01 추가) | TB_COMM_FILE | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000012` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_STS_REG_510200_000013` | 대화방 현황 집계 (실시간 발신용) (2027-01-01 추가) | TB_TASK_ITEM | SELECT |
| `W_Dawon_TSK_STS_DSH_520000` | `Query_W_Dawon_TSK_STS_DSH_520000_000001` | 전체 상태별 건수 (기간·유형) | TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_520000_000002` | 대화방별 상태 집계 (미완료·지연이 있는 곳, 많은 순 20개) | TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_520000_000003` | 담당자별 상태 집계 (개인 상태 기준, 대화방을 나간 사람 제외, 많은 순 20명) | TB_TASK_MBR, TB_CHAT_ROOM_MBR, TB_USER, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_520000_000004` | 일자별 상태 변경 추이 (최근 30일) | TB_TASK_STATUS_LOG, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_520000_000005` | 지연·미완료 사유별 집계 | TB_TASK_STATUS_LOG, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_520000_000006` | 전체 지연·미완료 목록 (최신 사유, 미완료 먼저, 전체 건수, 페이징) | TB_USER, TB_TASK_STATUS_LOG, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_STS_DSH_520000_000007` | 팀별 상태 집계 (미완료·지연이 있는 팀, 많은 순 20팀) | TB_CHAT_ROOM_TEAM, TB_TASK_ITEM, TB_CHAT_ROOM | SELECT |

### 6.4 2026-12-20 확장 공통 규칙

- 배송 Query는 모두 권한 미들웨어가 검증한 `COMPANY_ID = ?` 조건을 포함합니다. WEB 관리자(서비스 운영자) 조회 Query만 업체 조건이 선택이며, 관리자 변경 Query는 대상 행에서 확인한 `COMPANY_ID`를 조건에 포함합니다.
- 관리자 Query는 `TB_CHAT_MSG.MSG_CN`, `TB_DLV_PARSE_LOG.RAW_TEXT`를 조회하지 않습니다.
- 대화·업무 파일 Query는 `TB_COMM_FILE`, 배송 파일 Query는 `TB_DLV_FILE`을 사용하고, `TB_TASK_FILE`은 2026-12-20 삭제되었습니다.
- 상태를 바꾸는 배송 BE(`REQ_LST`·`REQ_REG`·`REQ_DTL`·`GRP_MNG`·`WRK_REG`, 관리자 `REQ_REG`·`REQ_DTL`·`WRK_REG`)는 `dlv:stats`용 당일 현황 집계 Query를 각자 가집니다(격리 원칙).

### 6.5 APP 확장 (157개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_DLV_PRT_LST_010000` | `Query_A_Dawon_DLV_PRT_LST_010000_000001` | 거래처 목록 (유형·권역·키워드·위치 미확인, 페이징, 별칭 수·활동·수락 소속 사용자 수) | TB_DLV_PARTNER, TB_DLV_ZONE, TB_DLV_PARTNER_ALIAS, TB_DLV_PARTNER_MBR | SELECT |
|  | `Query_A_Dawon_DLV_PRT_LST_010000_000002` | 거래처 건수 | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS | SELECT |
|  | `Query_A_Dawon_DLV_PRT_LST_010000_000003` | 권역 목록 (거래처 수) | TB_DLV_ZONE, TB_DLV_PARTNER | SELECT |
| `A_Dawon_DLV_PRT_REG_010100` | `Query_A_Dawon_DLV_PRT_REG_010100_000001` | 거래처 중복 확인 (같은 업체 내 사업자번호·유형+거래처명) | TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000002` | 거래처 상세 (별칭·소속 사용자 포함, 소속 수락 상태·MOBILE_ENC) | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS, TB_DLV_PARTNER_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000003` | 권역 목록 (중심 좌표·반경, 권역 자동 제안용) | TB_DLV_ZONE | SELECT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000004` | 거래처 등록 | TB_DLV_PARTNER | INSERT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000005` | 거래처 수정 | TB_DLV_PARTNER | UPDATE |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000006` | 별칭 등록 | TB_DLV_PARTNER_ALIAS | INSERT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000007` | 별칭 삭제 (논리 삭제) | TB_DLV_PARTNER_ALIAS | UPDATE |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000008` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000009` | 소속 요청 등록 (REQUESTED·ACTIVE_YN=N, 해제·거절 행은 재요청) | TB_DLV_PARTNER_MBR | INSERT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000010` | 소속 사용자 해제·요청 취소 (ACTIVE_YN=N, 수락 대기는 CANCELED) | TB_DLV_PARTNER_MBR | UPDATE |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000011` | 거래처 방 등록 (ROOM_TYPE_CD='PARTNER') | TB_CHAT_ROOM | INSERT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000012` | 대화방 참여자 등록 | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000013` | 개설·입장 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000014` | 거래처 대화방ID 갱신 | TB_DLV_PARTNER | UPDATE |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000015` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000016` | 업체 사장·관리자 목록 (대화방 참여자 구성, 활동·수락 구성원만) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_A_Dawon_DLV_PRT_REG_010100_000017` | 대상 회원 알림 등록 (소속 요청) | TB_NOTICE_MSG | INSERT |
| `A_Dawon_DLV_DRV_LST_020000` | `Query_A_Dawon_DLV_DRV_LST_020000_000001` | 기사 목록 (활동 여부·키워드, 차량번호, 소속 수락 상태·MOBILE_ENC) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_DRV_LST_020000_000002` | 기사별 배정·수거·완료 건수 (일자) | TB_DLV_REQ | SELECT |
| `A_Dawon_DLV_DRV_REG_020100` | `Query_A_Dawon_DLV_DRV_REG_020100_000001` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_DRV_REG_020100_000002` | 업체 구성원 여부 확인 (역할·소속 수락 상태) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_A_Dawon_DLV_DRV_REG_020100_000003` | 기사 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) | TB_DLV_COMPANY_MBR | INSERT |
|  | `Query_A_Dawon_DLV_DRV_REG_020100_000004` | 기사 정보 수정 (차량번호·활동 여부) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_A_Dawon_DLV_DRV_REG_020100_000005` | 대상 회원 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_DLV_DRV_REG_020100_000006` | 기사 상세 (소속 수락 상태·MOBILE_ENC) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_DRV_REG_020100_000007` | 남은 배정 건수 (배차·수거 상태) | TB_DLV_REQ | SELECT |
| `A_Dawon_DLV_REQ_LST_030000` | `Query_A_Dawon_DLV_REQ_LST_030000_000001` | 요청 목록 (일자·보기 기준·거래처·상태·유형·방식·전표번호, 페이징) | TB_DLV_REQ, TB_DLV_PARTNER, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000002` | 요청 건수 (전표번호 조건 포함) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000003` | 품목 목록 (요청ID 목록) | TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000004` | 소매점별 집계 (묶음 기준 거래처, 건수·봉투 합계·미배차) | TB_DLV_REQ, TB_DLV_REQ_ITEM, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000005` | 도매점별 집계 (배송=출발지, 반품=도착지) | TB_DLV_REQ, TB_DLV_REQ_ITEM, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000006` | 접수 대상 잠금 조회 (FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000007` | 요청 접수 (ACCEPTED, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000008` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000009` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000010` | 요청자 알림 등록 (접수 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_LST_030000_000011` | 요청 단위 종류 목록 (요청ID 목록) | TB_DLV_REQ_PRODUCT | SELECT |
| `A_Dawon_DLV_REQ_REG_030100` | `Query_A_Dawon_DLV_REQ_REG_030100_000001` | 내 소속 거래처·업체 조회 (수락·활동 소속만) | TB_DLV_PARTNER_MBR, TB_DLV_PARTNER, TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000002` | 업체 설정 조회 (마감 시각·자동 접수·AI 사용) | TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000003` | 거래처·별칭 사전 조회 (업체 단위, 사용 중) | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS | SELECT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000004` | 약속어 키워드 조회 (시스템 기본 + 업체) | TB_DLV_KEYWORD | SELECT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000005` | 분석 이력 등록 | TB_DLV_PARSE_LOG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000006` | 분석 이력 확정·거절 갱신 | TB_DLV_PARSE_LOG | UPDATE |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000007` | 배송 요청 등록 (전표번호 포함) | TB_DLV_REQ | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000008` | 요청 품목 등록 | TB_DLV_REQ_ITEM | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000009` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000010` | 거래 대화방 안내 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000011` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000012` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000013` | 출발·도착 거래처 확인 (같은 업체·사용 여부·유형·대화방ID) | TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000014` | 거래처 별칭 등록 (관리자 학습) | TB_DLV_PARTNER_ALIAS | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000015` | 업체 키워드 등록 (관리자 학습) | TB_DLV_KEYWORD | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000016` | 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000017` | 요청 단위 종류 등록 | TB_DLV_REQ_PRODUCT | INSERT |
|  | `Query_A_Dawon_DLV_REQ_REG_030100_000018` | 전표번호로 요청 조회 (취소 약속어, 같은 업체·일자) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
| `A_Dawon_DLV_REQ_DTL_030200` | `Query_A_Dawon_DLV_REQ_DTL_030200_000001` | 요청 상세 (거래처·묶음·기사, 전표번호) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_GROUP, TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000002` | 품목 목록 | TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000003` | 상태 이력 목록 | TB_DLV_STATUS_LOG, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000004` | 증빙 파일 목록 (만료 상태 포함) | TB_DLV_FILE | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000005` | 조회 권한 확인 (요청 거래처 수락·활동 소속 여부) | TB_DLV_PARTNER_MBR | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000006` | 요청 잠금 조회 (FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000007` | 요청 취소 (CANCELED, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000008` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000009` | 기사·요청자 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000010` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000011` | 거래 대화방 취소 안내 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000012` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000013` | 요청 단위 종류 목록 | TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_A_Dawon_DLV_REQ_DTL_030200_000014` | 전표번호로 요청ID 조회 (같은 업체·배송일자) | TB_DLV_REQ | SELECT |
| `A_Dawon_DLV_GRP_MNG_040000` | `Query_A_Dawon_DLV_GRP_MNG_040000_000001` | 묶음 목록 (일자, 기사·봉투 합계·건수) | TB_DLV_GROUP, TB_USER, TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000002` | 묶음별 요청 목록 (거래처 순, 전표번호) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000003` | 미배정 요청 목록 (추천 권역 포함, 전표번호) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000004` | 활동 기사 목록 (당일 배정 수, 활동·수락 기사만) | TB_DLV_COMPANY_MBR, TB_USER, TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000005` | 업체 설정 조회 (묶음 반경·상한) | TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000006` | 자동 묶음 대상 요청 (묶음 기준 거래처 좌표·권역) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_ZONE, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000007` | 묶음 등록 | TB_DLV_GROUP | INSERT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000008` | 묶음 잠금 조회 (FOR UPDATE) | TB_DLV_GROUP | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000009` | 묶음 정보 수정 (이름·순서·중심, 버전 증가) | TB_DLV_GROUP | UPDATE |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000010` | 묶음 삭제 (논리 삭제, 빈 묶음) | TB_DLV_GROUP | UPDATE |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000011` | 요청 잠금 조회 (FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000012` | 요청 묶음 변경 (버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000013` | 배차 확정 (묶음 DISPATCHED·기사) | TB_DLV_GROUP | UPDATE |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000014` | 묶음 요청 일괄 배정 (ASSIGNED·기사) | TB_DLV_REQ | UPDATE |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000015` | 배차 해제 (ACCEPTED·묶음·기사 해제) | TB_DLV_REQ | UPDATE |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000016` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000017` | 거래처 기본 권역 변경 | TB_DLV_PARTNER | UPDATE |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000018` | 기사 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000019` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_GRP_MNG_040000_000020` | 요청 단위 종류 목록 (요청ID 목록) | TB_DLV_REQ_PRODUCT | SELECT |
| `A_Dawon_DLV_STS_DSH_050000` | `Query_A_Dawon_DLV_STS_DSH_050000_000001` | 요청 건수 집계 (유형·취소·미배차) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_STS_DSH_050000_000002` | 크기별 수거·배송 완료 합계 | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_STS_DSH_050000_000003` | 기사별 진행 집계 | TB_DLV_REQ, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_STS_DSH_050000_000004` | 미배차 목록 (오래된 순 20건) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_STS_DSH_050000_000005` | 시간대별 요청·완료 추이 (1시간 단위) | TB_DLV_REQ | SELECT |
| `A_Dawon_DLV_WRK_LST_060000` | `Query_A_Dawon_DLV_WRK_LST_060000_000001` | 내 배차 묶음 목록 (일자) | TB_DLV_GROUP | SELECT |
|  | `Query_A_Dawon_DLV_WRK_LST_060000_000002` | 묶음별 요청·거래처 (단계 기준, 주소·전화·메모·전표번호) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_WRK_LST_060000_000003` | 품목 목록 (요청ID 목록) | TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_WRK_LST_060000_000004` | 묶음 없는 개별 배정 요청 (전표번호) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_WRK_LST_060000_000005` | 요청 단위 종류 목록 (요청ID 목록) | TB_DLV_REQ_PRODUCT | SELECT |
| `A_Dawon_DLV_WRK_REG_060100` | `Query_A_Dawon_DLV_WRK_REG_060100_000001` | 업체 설정 조회 (배송 파일 보관 일수) | TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000002` | 요청 잠금 조회 (본인 배정, 전표번호, FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000003` | 요청 상태 갱신 (수거·배송 완료, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000004` | 상태 이력 등록 (위치·기기 시각·메모) | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000005` | 배송 증빙 파일 등록 | TB_DLV_FILE | INSERT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000006` | 되돌리기 대상 이력 조회 (본인, 5분 이내) | TB_DLV_STATUS_LOG | SELECT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000007` | 요청 상태 되돌리기 | TB_DLV_REQ | UPDATE |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000008` | 묶음 잔여 건수 (완료·취소 제외) | TB_DLV_REQ | SELECT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000009` | 묶음 상태 갱신 (마감·복원) | TB_DLV_GROUP | UPDATE |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000010` | 요청자 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000011` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000012` | 거래 대화방 안내 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_DLV_WRK_REG_060100_000013` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
| `A_Dawon_DLV_CMP_REG_070000` | `Query_A_Dawon_DLV_CMP_REG_070000_000001` | 내 업체 목록 (역할·상태) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000002` | 업체 상세·설정 | TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000003` | 사업자등록번호 중복 확인 | TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000004` | 업체 등록 (승인 대기) | TB_DLV_COMPANY | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000005` | 개설자 사장 등록 | TB_DLV_COMPANY_MBR | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000006` | 업체 정보·설정 수정 | TB_DLV_COMPANY | UPDATE |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000007` | 구성원 목록 (사장·관리자, 소속 수락 상태·MOBILE_ENC) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000008` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000009` | 관리자 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) | TB_DLV_COMPANY_MBR | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000010` | 구성원 역할·활동 변경 (ACCEPTED 행만, 수락 대기는 CANCELED) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000011` | 권역 목록 (거래처 수) | TB_DLV_ZONE, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000012` | 권역 등록 | TB_DLV_ZONE | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000013` | 권역 수정 | TB_DLV_ZONE | UPDATE |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000014` | 권역 사용 중지 | TB_DLV_ZONE | UPDATE |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000015` | 대상 회원 알림 등록 (초대·역할 변경·승인 요청) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000016` | 서비스 운영자 목록 (승인 요청 알림 대상) | TB_USER | SELECT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000017` | 업체 공지방 등록 (ROOM_TYPE_CD='COMPANY') | TB_CHAT_ROOM | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000018` | 공지방 참여자 등록 (개설자 OWNER) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000019` | 공지방 개설 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000020` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_DLV_CMP_REG_070000_000021` | 업체 공지방ID 갱신 | TB_DLV_COMPANY | UPDATE |
| `A_Dawon_TSK_TEM_REG_030000` | `Query_A_Dawon_TSK_TEM_REG_030000_000001` | 대화방과 내 역할 확인 (방장 여부) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000002` | 대화방 참여자 목록 | TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000003` | 팀 목록 | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000004` | 팀원 목록 (지금 대화방에 있는 사람만) | TB_CHAT_ROOM_TEAM, TB_CHAT_ROOM_TEAM_MBR, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000005` | 팀 등록 | TB_CHAT_ROOM_TEAM | INSERT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000006` | 팀 수정 | TB_CHAT_ROOM_TEAM | UPDATE |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000007` | 팀 삭제 (논리 삭제) | TB_CHAT_ROOM_TEAM | UPDATE |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000008` | 팀원 등록 (중복 시 복원·역할 변경) | TB_CHAT_ROOM_TEAM_MBR | INSERT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000009` | 팀원 모두 제외 (논리 삭제, 이어서 _000008 로 다시 채움) | TB_CHAT_ROOM_TEAM_MBR | UPDATE |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000010` | 팀 일정의 팀 연결 해제 | TB_TASK_ITEM | UPDATE |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000011` | 팀 안내 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000012` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000013` | 참여자별 안 읽은 수 (실시간 발신용) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_TEM_REG_030000_000014` | 대화방 잠금 (팀 변경을 한 줄로 세움, FOR UPDATE) | TB_CHAT_ROOM | SELECT |
| `A_Dawon_TSK_CAL_LST_040000` | `Query_A_Dawon_TSK_CAL_LST_040000_000001` | 대화방 참여자 확인 | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_TSK_CAL_LST_040000_000002` | 팀 목록 | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_A_Dawon_TSK_CAL_LST_040000_000003` | 기간 일정 목록 (대화방·팀·내 일정·상태 필터, 확인·완료 인원) | TB_TASK_ITEM, TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_TASK_MBR, TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_A_Dawon_TSK_CAL_LST_040000_000004` | (폐지 2027-01-02, D-72 — 만들지 않음) 일정별 참석자·담당자 현황 (일정ID 목록) | TB_TASK_MBR, TB_USER | SELECT |
|  | `Query_A_Dawon_TSK_CAL_LST_040000_000005` | (폐지 2027-01-02, D-72 — 만들지 않음) 내 참석 응답 갱신 | TB_TASK_MBR | UPDATE |
|  | `Query_A_Dawon_TSK_CAL_LST_040000_000006` | (폐지 2027-01-02, D-72 — 만들지 않음) 참석 응답 대상 조회 (본인 행, FOR UPDATE) | TB_TASK_MBR, TB_TASK_ITEM | SELECT |
|  | `Query_A_Dawon_TSK_CAL_LST_040000_000007` | 내 대화방 목록 (필터용, 1:1 방은 상대 이름) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM | SELECT |

### 6.6 WEB 일반 사용자 확장 (224개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_DLV_PRT_LST_010000` | `Query_W_Dawon_DLV_PRT_LST_010000_000001` | 거래처 목록 (유형·권역·키워드·위치 미확인, 페이징, 별칭 수·활동·수락 소속 사용자 수) | TB_DLV_PARTNER, TB_DLV_ZONE, TB_DLV_PARTNER_ALIAS, TB_DLV_PARTNER_MBR | SELECT |
|  | `Query_W_Dawon_DLV_PRT_LST_010000_000002` | 거래처 건수 | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS | SELECT |
|  | `Query_W_Dawon_DLV_PRT_LST_010000_000003` | 권역 목록 (거래처 수) | TB_DLV_ZONE, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_PRT_LST_010000_000004` | 내 업체 목록 (사장·관리자, 업체 선택용) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
| `W_Dawon_DLV_PRT_REG_010100` | `Query_W_Dawon_DLV_PRT_REG_010100_000001` | 거래처 중복 확인 (같은 업체 내 사업자번호·유형+거래처명) | TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000002` | 거래처 상세 (별칭·소속 사용자 포함, 소속 수락 상태·MOBILE_ENC) | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS, TB_DLV_PARTNER_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000003` | 권역 목록 (중심 좌표·반경, 권역 자동 제안용) | TB_DLV_ZONE | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000004` | 거래처 등록 | TB_DLV_PARTNER | INSERT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000005` | 거래처 수정 | TB_DLV_PARTNER | UPDATE |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000006` | 별칭 등록 | TB_DLV_PARTNER_ALIAS | INSERT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000007` | 별칭 삭제 (논리 삭제) | TB_DLV_PARTNER_ALIAS | UPDATE |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000008` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000009` | 소속 요청 등록 (REQUESTED·ACTIVE_YN=N, 해제·거절 행은 재요청) | TB_DLV_PARTNER_MBR | INSERT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000010` | 소속 사용자 해제·요청 취소 (ACTIVE_YN=N, 수락 대기는 CANCELED) | TB_DLV_PARTNER_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000011` | 거래처 방 등록 (ROOM_TYPE_CD='PARTNER') | TB_CHAT_ROOM | INSERT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000012` | 대화방 참여자 등록 | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000013` | 개설·입장 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000014` | 거래처 대화방ID 갱신 | TB_DLV_PARTNER | UPDATE |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000015` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000016` | 업체 사장·관리자 목록 (대화방 참여자 구성, 활동·수락 구성원만) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000017` | 대상 회원 알림 등록 (소속 요청) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000018` | 업체·거래처 잠금 조회 (FOR UPDATE) | TB_DLV_COMPANY, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000019` | 소속 사용자 잠금 조회 (역할·활동·수락 상태, FOR UPDATE) | TB_DLV_PARTNER_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000020` | 거래처 방 퇴장 (해제한 소속 사용자) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000021` | 진행 중 배송 건수 (요청~수거, 출발 또는 도착) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_010100_000022` | 다른 거래처의 이름·별칭 (겹침 경고용) | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS | SELECT |
| `W_Dawon_DLV_DRV_LST_020000` | `Query_W_Dawon_DLV_DRV_LST_020000_000001` | 직원 목록 (기사·사장·관리자, 활동 여부·키워드, 배송 담당·담당 권역·차량번호, 소속 수락 상태·MOBILE_ENC) | TB_DLV_COMPANY_MBR, TB_USER, TB_DLV_ZONE_MBR, TB_DLV_ZONE | SELECT |
|  | `Query_W_Dawon_DLV_DRV_LST_020000_000002` | 기사별 배정·수거·완료 건수 (일자) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_DRV_LST_020000_000003` | 내 업체 목록 (사장·관리자, 업체 선택용) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
| `W_Dawon_DLV_DRV_REG_020100` | `Query_W_Dawon_DLV_DRV_REG_020100_000001` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000002` | 업체 구성원 여부 확인 (역할·소속 수락 상태) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000003` | 기사 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) | TB_DLV_COMPANY_MBR | INSERT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000004` | 기사 정보 수정 (차량번호·활동 여부) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000005` | 대상 회원 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000006` | 기사 상세 (소속 수락 상태·MOBILE_ENC) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000007` | 남은 배정 건수 (배차·수거 상태) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000008` | 공지방 퇴장 (해제된 기사) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000009` | 공지방 퇴장 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000010` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000011` | 차량번호·배송 담당 저장 (사장·관리자 포함) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000012` | 기사를 관리자로 지정 (배송 담당 유지) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000013` | 사용 중인 권역과 이 직원의 담당 여부 | TB_DLV_ZONE, TB_DLV_ZONE_MBR | SELECT |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000014` | 담당 권역 모두 비우기 | TB_DLV_ZONE_MBR | DELETE |
|  | `Query_W_Dawon_DLV_DRV_REG_020100_000015` | 담당 권역 등록 | TB_DLV_ZONE_MBR | INSERT |
| `W_Dawon_DLV_REQ_LST_030000` | `Query_W_Dawon_DLV_REQ_LST_030000_000001` | 요청 목록 (일자·보기 기준·거래처·상태·유형·전표번호, 품목·종류·마감 후 여부, 페이징) | TB_DLV_REQ, TB_DLV_PARTNER, TB_USER, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT, TB_DLV_STATUS_LOG | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000002` | 요청 건수 (전표번호 조건 포함) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000003` | (폐지 2026-12-26, `_000001`에 합침) 품목 목록 (요청ID 목록) | TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000004` | 소매점별 집계 (묶음 기준 거래처, 건수·봉투 합계·미배차) | TB_DLV_REQ, TB_DLV_REQ_ITEM, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000005` | 도매점별 집계 (배송=출발지, 반품=도착지) | TB_DLV_REQ, TB_DLV_REQ_ITEM, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000006` | 접수 대상 잠금 조회 (FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000007` | 요청 접수 (ACCEPTED, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000008` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000009` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000010` | 요청자 알림 등록 (접수 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000011` | (폐지 2026-12-26, `_000001`에 합침) 요청 단위 종류 목록 (요청ID 목록) | TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000012` | 요청 상세 (메모·취소 사유, 내가 참여 중인 관련 대화방) | TB_DLV_REQ, TB_DLV_PARTNER, TB_USER, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT, TB_DLV_STATUS_LOG, TB_CHAT_ROOM_MBR, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000013` | 요청 상태 이력 (메모·처리자) | TB_DLV_STATUS_LOG, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000014` | 접수하지 않은 지난 날짜 (날짜별 건수, 최근 5일치) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_030000_000015` | 내 업체 목록 (사장·관리자, 업체 선택용) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
| `W_Dawon_DLV_REQ_REG_030100` | `Query_W_Dawon_DLV_REQ_REG_030100_000001` | 내 거래처 조회 (수락·활동 소속 또는 직원 확인된 사업자 회원) | TB_DLV_PARTNER_MBR, TB_DLV_PARTNER, TB_DLV_COMPANY, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000002` | 업체 설정 조회 (마감 시각·자동 접수·AI 사용) | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000003` | 거래처·별칭 사전 조회 (업체 단위, 사용 중) | TB_DLV_PARTNER, TB_DLV_PARTNER_ALIAS | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000004` | 약속어 키워드 조회 (시스템 기본 + 업체) | TB_DLV_KEYWORD | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000005` | 분석 이력 등록 | TB_DLV_PARSE_LOG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000006` | 분석 이력 확정·거절 갱신 | TB_DLV_PARSE_LOG | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000007` | 배송 요청 등록 (전표번호 포함) | TB_DLV_REQ | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000008` | 요청 품목 등록 | TB_DLV_REQ_ITEM | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000009` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000010` | 거래 대화방 안내 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000011` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000012` | (보류 2026-12-26, 현황 화면 개발 때) 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000013` | 출발·도착 거래처 확인 (같은 업체·사용 여부·유형·대화방ID) | TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000014` | 거래처 별칭 등록 (관리자 학습) | TB_DLV_PARTNER_ALIAS | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000015` | (폐지 2026-12-26) 업체 키워드 등록 (관리자 학습) | TB_DLV_KEYWORD | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000016` | 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000017` | 요청 단위 종류 등록 | TB_DLV_REQ_PRODUCT | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000018` | 전표번호로 요청 조회 (취소 약속어, 같은 업체·일자) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000019` | 업체 설정 잠금 조회 (등록을 한 줄로 세움, FOR UPDATE) | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000020` | 내가 활동 중인 사장·관리자인 업체 목록 | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000021` | 같은 날·같은 구간 요청 (취소 제외, 중복 확인) | TB_DLV_REQ, TB_DLV_REQ_ITEM, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000022` | 상대 쪽 같은 건 확인 (CONFIRM_SIDE_DT) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000023` | 내 분석 이력 잠금 조회 (FOR UPDATE) | TB_DLV_PARSE_LOG | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000024` | 내가 최근 등록한 요청 5건 | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000025` | 거래처 방 참여자별 안 읽은 수 (room:updated 발신용) | TB_CHAT_ROOM_MBR, TB_CHAT_MSG | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000026` | 거래처 방에서 보일 내 이름 | TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000027` | 반품할 원 배송 잠금 조회 (FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000028` | 매입 요청 판매점 확인 (요청 또는 자동 접수로, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000029` | 판매점에서 확인할 사람 (수락·활동 직원, 확인된 사업자 회원) | TB_DLV_PARTNER, TB_DLV_PARTNER_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000030` | 확인할 매입 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000031` | 판매점이 확인할 오늘 매입 요청 | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_030100_000032` | 조회 — 그날 등록한 요청 (유형·내 거래처) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_REQ_ITEM | SELECT |
| `W_Dawon_DLV_REQ_DTL_030200` | `Query_W_Dawon_DLV_REQ_DTL_030200_000001` | 요청 상세 (거래처·묶음·기사, 품목·종류, 원 배송 전표) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_GROUP, TB_DLV_COMPANY_MBR, TB_USER, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000002` | (폐지 2026-12-26, `_000001`에 합침) 품목 목록 | TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000003` | 상태 이력 목록 | TB_DLV_STATUS_LOG, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000004` | 증빙 사진 목록 (만료 표시 포함) | TB_DLV_FILE | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000005` | 내 거래처 확인 (수락·활동 소속 또는 직원 확인된 사업자 회원) | TB_DLV_PARTNER, TB_DLV_PARTNER_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000006` | 요청 잠금 조회 (거래처 방 포함, FOR UPDATE) | TB_DLV_REQ, TB_DLV_PARTNER, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000007` | 요청 취소 (CANCELED, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000008` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000009` | 기사·요청자 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000010` | (보류 2026-12-26, 소켓 현황을 만들 때) 당일 현황 집계 | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000011` | 거래 대화방 취소 안내 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000012` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000013` | (폐지 2026-12-26, `_000001`에 합침) 요청 단위 종류 목록 | TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000014` | (폐지 2026-12-26) 전표번호로 요청ID 조회 (같은 업체·배송일자) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000015` | 이 업체에서 내 역할·업체 상태 | TB_DLV_COMPANY, TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000016` | 묶음 잠금 조회 (FOR UPDATE) | TB_DLV_GROUP | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000017` | 묶음 안 요청 상태 (취소 제외, FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000018` | 묶음 상태 갱신 (취소 뒤 마감·편성 중) | TB_DLV_GROUP | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000019` | 거래처 방 참여자별 안 읽은 수 (room:updated 발신용) | TB_CHAT_ROOM_MBR, TB_CHAT_MSG | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000020` | 거래처 방에서 보일 내 이름 | TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000021` | 매입 요청 판매점 확인 (요청 또는 자동 접수로, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000022` | 상태 이력 등록 (판매점 확인) | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_DTL_030200_000023` | 증빙 사진 한 장 (보관 기간 확인) | TB_DLV_FILE | SELECT |
| `W_Dawon_DLV_GRP_MNG_040000` | `Query_W_Dawon_DLV_GRP_MNG_040000_000001` | 묶음 목록 (일자, 기사·상태, 순서) | TB_DLV_GROUP, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000002` | 그날의 요청 (취소·판매점 확인 전 제외, 도착 거래처 기준 권역·좌표, 품목·종류) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_ZONE, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000003` | (폐지 2026-12-26, `_000002`에 합침) 미배정 요청 목록 | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000004` | 배송 담당 직원 목록 (기사, 배송 담당인 사장·관리자 — 당일 배정 수·담당 권역) | TB_DLV_COMPANY_MBR, TB_USER, TB_DLV_REQ, TB_DLV_ZONE_MBR | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000005` | 업체 설정 잠금 조회 (봉투 상한·묶음 반경, 묶음 변경을 한 줄로 세움, FOR UPDATE) | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000006` | 권역 확인 (같은 업체, 사용 중) | TB_DLV_ZONE | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000007` | 묶음 등록 | TB_DLV_GROUP | INSERT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000008` | 묶음 잠금 조회 (FOR UPDATE) | TB_DLV_GROUP | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000009` | 묶음 이름 변경 (버전 증가) | TB_DLV_GROUP | UPDATE |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000010` | 묶음 삭제 (논리 삭제, 빈 묶음) | TB_DLV_GROUP | UPDATE |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000011` | 요청 잠금 조회 (FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000012` | 요청의 묶음·상태·기사 변경 (배차·배차 해제, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000013` | 묶음 상태·기사 변경 (배차 확정·편성 중·마감, 버전 증가) | TB_DLV_GROUP | UPDATE |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000014` | (폐지 2026-12-26, `_000012`에 합침) 묶음 요청 일괄 배정 | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000015` | (폐지 2026-12-26, `_000012`에 합침) 배차 해제 | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000016` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000017` | 거래처 기본 권역 변경 | TB_DLV_PARTNER | UPDATE |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000018` | 기사 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000019` | (보류 2026-12-26, 소켓 현황을 만들 때) 당일 현황 집계 | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000020` | (폐지 2026-12-26, `_000002`에 합침) 요청 단위 종류 목록 | TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000021` | 묶음 안 요청 잠금 조회 (취소 제외, FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000022` | 배송 담당 직원 활동 여부 잠금 확인 (배차 직전, FOR UPDATE) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000023` | 내 업체 목록 (사장·관리자, 업체 선택용) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000024` | 업체 봉투 상한 조회 (화면 표시용) | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000025` | 사용 중인 권역 목록 (중심 좌표·반경·순서) | TB_DLV_ZONE | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000026` | 묶음별 마지막 알림 전달 결과 | TB_DLV_NOTI_LOG, TB_DLV_GROUP | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_040000_000027` | 알림을 다시 보낼 묶음 (건수·봉투 수) | TB_DLV_GROUP, TB_DLV_REQ | SELECT |
| `W_Dawon_DLV_STS_DSH_050000` | `Query_W_Dawon_DLV_STS_DSH_050000_000001` | 요청 건수 집계 (배송·매입·반품·취소·판매점 확인 대기·미배차) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_050000_000002` | 크기별 요청·수거·배송 완료 봉투 합계 | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_050000_000003` | 기사별 진행 집계 | TB_DLV_REQ, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_050000_000004` | 미배차 목록 (오래된 순 20건) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_050000_000005` | 시간대별 요청·완료 추이 (1시간 단위) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_050000_000006` | 내 업체 목록 (사장·관리자, 업체 선택용) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
| `W_Dawon_DLV_WRK_LST_060000` | `Query_W_Dawon_DLV_WRK_LST_060000_000001` | (폐지 2026-12-26, `_000002`에 합침) 내 배차 묶음 목록 | TB_DLV_GROUP | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000002` | 기사가 그날 맡은 요청 (묶음, 출발·도착 주소·전화·메모, 품목·종류, 사진 수, 되돌릴 이력) | TB_DLV_REQ, TB_DLV_PARTNER, TB_DLV_GROUP, TB_DLV_REQ_ITEM, TB_DLV_REQ_PRODUCT, TB_DLV_STATUS_LOG, TB_DLV_FILE | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000003` | (폐지 2026-12-26, `_000002`에 합침) 품목 목록 | TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000004` | (폐지 2026-12-26, `_000002`에 합침) 묶음 없는 개별 배정 요청 | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000005` | (폐지 2026-12-26, `_000002`에 합침) 요청 단위 종류 목록 | TB_DLV_REQ_PRODUCT | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000006` | 배송 담당 직원 목록 (사장·관리자의 직원 선택용) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000007` | 내가 속한 업체 (사장·관리자·기사) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000008` | 끝나지 않은 지난 날짜 (날짜별 건수, 최근 5일치) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000009` | 이 기기의 배송 알림(푸시) 구독 여부 | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000010` | 이 기기의 푸시 구독 저장·해제 | TB_USER_SESSION | UPDATE |
|  | `Query_W_Dawon_DLV_WRK_LST_060000_000011` | 같은 브라우저를 쓰던 다른 로그인의 구독 해제 | TB_USER_SESSION | UPDATE |
| `W_Dawon_DLV_WRK_REG_060100` | `Query_W_Dawon_DLV_WRK_REG_060100_000001` | 업체 설정 조회 (배송 사진 보관 일수) | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000002` | 요청 잠금 조회 (본인 배정, 거래처 방, FOR UPDATE) | TB_DLV_REQ, TB_DLV_PARTNER, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000003` | 요청 상태 갱신 (수거·배송 완료, 버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000004` | 상태 이력 등록 (메모) | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000005` | 배송 증빙 사진 등록 (저장 폴더·파일명·만료일시) | TB_DLV_FILE | INSERT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000006` | 되돌리기 대상 이력 조회 (본인, 5분 이내) | TB_DLV_STATUS_LOG | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000007` | 요청 상태 되돌리기 | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000008` | 묶음 안 요청 상태 (취소 제외, FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000009` | 묶음 상태 갱신 (마감·복원) | TB_DLV_GROUP | UPDATE |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000010` | 요청자 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000011` | (보류 2026-12-26, 소켓 현황을 만들 때) 당일 현황 집계 | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000012` | 거래 대화방 안내 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000013` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000014` | 묶음 잠금 조회 (FOR UPDATE) | TB_DLV_GROUP | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000015` | 거래처 방 참여자별 안 읽은 수 (room:updated 발신용) | TB_CHAT_ROOM_MBR, TB_CHAT_MSG | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000016` | 거래처 방에서 보일 내 이름 | TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_060100_000017` | 되돌린 확인의 사진 삭제 표시 | TB_DLV_FILE | UPDATE |
| `W_Dawon_DLV_CMP_REG_070000` | `Query_W_Dawon_DLV_CMP_REG_070000_000001` | 내 업체 목록 (역할·상태) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000002` | 업체 상세·설정 | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000003` | 사업자등록번호 중복 확인 | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000004` | 업체 등록 (승인 대기) | TB_DLV_COMPANY | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000005` | 개설자 사장 등록 | TB_DLV_COMPANY_MBR | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000006` | 업체 정보·설정 수정 | TB_DLV_COMPANY | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000007` | 구성원 목록 (사장·관리자, 소속 수락 상태·MOBILE_ENC) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000008` | 회원 조회 (MOBILE_HASH 일치, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000009` | 관리자 등록 (REQUESTED·ACTIVE_YN=N, 거절·취소 행은 재요청) | TB_DLV_COMPANY_MBR | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000010` | 구성원 역할·활동 변경 (ACCEPTED 행만, 수락 대기는 CANCELED) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000011` | 권역 목록 (거래처 수) | TB_DLV_ZONE, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000012` | 권역 등록 | TB_DLV_ZONE | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000013` | 권역 수정 | TB_DLV_ZONE | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000014` | 권역 사용 중지 | TB_DLV_ZONE | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000015` | 대상 회원 알림 등록 (초대·역할 변경·승인 요청) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000016` | 서비스 운영자 목록 (승인 요청 알림 대상) | TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000017` | 업체 공지방 등록 (ROOM_TYPE_CD='COMPANY') | TB_CHAT_ROOM | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000018` | 공지방 참여자 등록 (개설자 OWNER) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000019` | 공지방 개설 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000020` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000021` | 업체 공지방ID 갱신 | TB_DLV_COMPANY | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000022` | 내 사업자 정보 (개설 자격) | TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000023` | 구성원 잠금 조회 (역할·활동·수락 상태, FOR UPDATE) | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000024` | 공지방 퇴장 (활동 해제된 구성원) | TB_CHAT_ROOM_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000025` | 해제한 구성원이 나가야 할 거래처 방 목록 | TB_DLV_PARTNER, TB_CHAT_ROOM_MBR, TB_DLV_PARTNER_MBR | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000026` | 구성원이 맡은 남은 배송 건수 | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000027` | 해제한 구성원의 담당 권역 비우기 | TB_DLV_ZONE_MBR | DELETE |
|  | `Query_W_Dawon_DLV_CMP_REG_070000_000028` | 해제한 구성원의 배송 담당 끄기 | TB_DLV_COMPANY_MBR | UPDATE |
| `W_Dawon_TSK_TEM_REG_030000` | `Query_W_Dawon_TSK_TEM_REG_030000_000001` | 대화방과 내 역할 확인 (방장 여부) | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000002` | 대화방 참여자 목록 | TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000003` | 팀 목록 | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000004` | 팀원 목록 (지금 대화방에 있는 사람만) | TB_CHAT_ROOM_TEAM, TB_CHAT_ROOM_TEAM_MBR, TB_CHAT_ROOM_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000005` | 팀 등록 | TB_CHAT_ROOM_TEAM | INSERT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000006` | 팀 수정 | TB_CHAT_ROOM_TEAM | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000007` | 팀 삭제 (논리 삭제) | TB_CHAT_ROOM_TEAM | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000008` | 팀원 등록 (중복 시 복원·역할 변경) | TB_CHAT_ROOM_TEAM_MBR | INSERT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000009` | 팀원 모두 제외 (논리 삭제, 이어서 _000008 로 다시 채움) | TB_CHAT_ROOM_TEAM_MBR | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000010` | 팀 일정의 팀 연결 해제 | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000011` | 팀 안내 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000012` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000013` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_030000_000014` | 대화방 잠금 (팀 변경을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) | TB_CHAT_ROOM | SELECT |
| `W_Dawon_TSK_CAL_LST_040000` | `Query_W_Dawon_TSK_CAL_LST_040000_000001` | 대화방 참여자 확인 | TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_CAL_LST_040000_000002` | 팀 목록 | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_CAL_LST_040000_000003` | 기간 일정 목록 (대화방·팀·내 일정·상태 필터, 확인·완료 인원) | TB_TASK_ITEM, TB_CHAT_ROOM, TB_CHAT_ROOM_MBR, TB_TASK_MBR, TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_CAL_LST_040000_000004` | (폐지 2027-01-01, D-63) 일정별 참석자·담당자 현황 (일정ID 목록) | TB_TASK_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_TSK_CAL_LST_040000_000005` | (폐지 2027-01-01, D-63) 내 참석 응답 갱신 | TB_TASK_MBR | UPDATE |
|  | `Query_W_Dawon_TSK_CAL_LST_040000_000006` | (폐지 2027-01-01, D-63) 참석 응답 대상 조회 (본인 행, FOR UPDATE) | TB_TASK_MBR, TB_TASK_ITEM | SELECT |
|  | `Query_W_Dawon_TSK_CAL_LST_040000_000007` | 내 대화방 목록 (필터용, 1:1 방은 상대 이름) (2027-01-01 추가) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM | SELECT |

### 6.7 WEB 관리자 확장 (80개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_DLV_PRT_LST_510000` | `Query_W_Dawon_DLV_PRT_LST_510000_000001` | 전체 거래처 목록 (업체·유형·사용·위치·키워드, 페이징, 활동·수락 소속 사용자 수) | TB_DLV_PARTNER, TB_DLV_COMPANY, TB_DLV_ZONE, TB_DLV_PARTNER_MBR | SELECT |
|  | `Query_W_Dawon_DLV_PRT_LST_510000_000002` | 전체 거래처 건수 | TB_DLV_PARTNER | SELECT |
| `W_Dawon_DLV_PRT_REG_510100` | `Query_W_Dawon_DLV_PRT_REG_510100_000001` | 거래처 상세 (업체명·별칭 수·수락 소속 수·수락 대기 수·최근 30일 요청 수) | TB_DLV_PARTNER, TB_DLV_COMPANY, TB_DLV_PARTNER_ALIAS, TB_DLV_PARTNER_MBR, TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_510100_000002` | 거래처 잠금 조회 (FOR UPDATE) | TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_510100_000003` | 거래처 정정 | TB_DLV_PARTNER | UPDATE |
|  | `Query_W_Dawon_DLV_PRT_REG_510100_000004` | 업체 사장 목록 (활동·수락 구성원만) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_PRT_REG_510100_000005` | 대상 알림 등록 (정정 사유) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_DLV_DRV_LST_520000` | `Query_W_Dawon_DLV_DRV_LST_520000_000001` | 전체 기사 목록 (업체·활동·이름 키워드, 오늘 처리 건수, 소속 수락 상태·MOBILE_ENC, 페이징) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY, TB_USER, TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_DRV_LST_520000_000002` | 전체 기사 건수 | TB_DLV_COMPANY_MBR, TB_USER | SELECT |
| `W_Dawon_DLV_DRV_REG_520100` | `Query_W_Dawon_DLV_DRV_REG_520100_000001` | 기사 구성원 잠금 조회 (소속 수락 상태 포함, FOR UPDATE) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_DRV_REG_520100_000002` | 남은 배정 건수 | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_DRV_REG_520100_000003` | 기사 활동 여부 정정 | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_W_Dawon_DLV_DRV_REG_520100_000004` | 기사·업체 사장 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_DRV_REG_520100_000005` | 업체 사장 목록 (활동·수락 구성원만) | TB_DLV_COMPANY_MBR | SELECT |
| `W_Dawon_DLV_REQ_LST_530000` | `Query_W_Dawon_DLV_REQ_LST_530000_000001` | 전체 요청 목록 (업체·기간·상태·유형·방식·전표번호, 페이징) | TB_DLV_REQ, TB_DLV_COMPANY, TB_DLV_PARTNER, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_530000_000002` | 전체 요청 건수 (전표번호 조건 포함) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_LST_530000_000003` | 품목 목록 (요청ID 목록) | TB_DLV_REQ_ITEM | SELECT |
| `W_Dawon_DLV_REQ_REG_530100` | `Query_W_Dawon_DLV_REQ_REG_530100_000001` | 업체 검색 (운영 중) | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000002` | 거래처 검색 (업체 단위) | TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000003` | 출발·도착 거래처 확인 | TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000004` | 배송 요청 등록 (대리, 전표번호 포함) | TB_DLV_REQ | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000005` | 요청 품목 등록 | TB_DLV_REQ_ITEM | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000006` | 상태 이력 등록 (대리 등록 사유) | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000007` | 업체 사장·관리자 목록 (활동·수락 구성원만) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000008` | 사장·관리자 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000009` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000010` | 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_REG_530100_000011` | 요청 단위 종류 등록 | TB_DLV_REQ_PRODUCT | INSERT |
| `W_Dawon_DLV_REQ_DTL_530200` | `Query_W_Dawon_DLV_REQ_DTL_530200_000001` | 요청 상세 (업체·거래처·기사, 전표번호, 전화 마스킹 전) | TB_DLV_REQ, TB_DLV_COMPANY, TB_DLV_PARTNER, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000002` | 품목 목록 | TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000003` | 상태 이력 목록 | TB_DLV_STATUS_LOG, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000004` | 증빙 파일 목록 (만료 상태) | TB_DLV_FILE | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000005` | 분석 정보 (원문 제외) | TB_DLV_PARSE_LOG | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000006` | 요청 잠금 조회 (FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000007` | 강제 취소 | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000008` | 상태 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000009` | 알림 대상 조회 (활동·수락한 사장·관리자) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000010` | 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000011` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_REQ_DTL_530200_000012` | 요청 단위 종류 목록 | TB_DLV_REQ_PRODUCT | SELECT |
| `W_Dawon_DLV_GRP_MNG_540000` | `Query_W_Dawon_DLV_GRP_MNG_540000_000001` | 업체별 묶음 현황 (일자·상태, 페이징) | TB_DLV_GROUP, TB_DLV_COMPANY, TB_USER, TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_540000_000002` | 묶음 건수 | TB_DLV_GROUP | SELECT |
|  | `Query_W_Dawon_DLV_GRP_MNG_540000_000003` | 묶음 요청 목록 (전표번호) | TB_DLV_REQ, TB_DLV_PARTNER | SELECT |
| `W_Dawon_DLV_STS_DSH_550000` | `Query_W_Dawon_DLV_STS_DSH_550000_000001` | 전체 상태별 건수 (기준일) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_550000_000002` | 크기별 수거·완료 합계 (기준일) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_550000_000003` | 업체별 집계 (미배차·취소 많은 순 20개) | TB_DLV_REQ, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_550000_000004` | 일자별 요청·완료·취소 추이 (최근 30일) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_550000_000005` | 문구 분석 방법·상태 비율 | TB_DLV_PARSE_LOG | SELECT |
|  | `Query_W_Dawon_DLV_STS_DSH_550000_000006` | 파일 보관·만료 현황 (건수·용량) | TB_COMM_FILE, TB_DLV_FILE | SELECT |
| `W_Dawon_DLV_WRK_LST_560000` | `Query_W_Dawon_DLV_WRK_LST_560000_000001` | 기사 처리 이력 (업체·기사·기간·상태, 전표번호, 페이징) | TB_DLV_STATUS_LOG, TB_DLV_REQ, TB_DLV_COMPANY, TB_USER, TB_DLV_FILE | SELECT |
|  | `Query_W_Dawon_DLV_WRK_LST_560000_000002` | 기사 처리 이력 건수 | TB_DLV_STATUS_LOG | SELECT |
| `W_Dawon_DLV_WRK_REG_560100` | `Query_W_Dawon_DLV_WRK_REG_560100_000001` | 요청 잠금 조회 (전표번호, FOR UPDATE) | TB_DLV_REQ | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_560100_000002` | 최근 상태 이력 조회 | TB_DLV_STATUS_LOG | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_560100_000003` | 요청 상태 정정 (버전 증가) | TB_DLV_REQ | UPDATE |
|  | `Query_W_Dawon_DLV_WRK_REG_560100_000004` | 정정 이력 등록 | TB_DLV_STATUS_LOG | INSERT |
|  | `Query_W_Dawon_DLV_WRK_REG_560100_000005` | 업체 사장 목록 (활동·수락 구성원만) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_WRK_REG_560100_000006` | 기사·사장 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_WRK_REG_560100_000007` | 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) | TB_DLV_REQ, TB_DLV_REQ_ITEM | SELECT |
| `W_Dawon_DLV_CMP_REG_570000` | `Query_W_Dawon_DLV_CMP_REG_570000_000001` | 업체 목록 (상태·키워드, 구성원·거래처·이번 달 요청 수, 페이징) | TB_DLV_COMPANY, TB_DLV_COMPANY_MBR, TB_DLV_PARTNER, TB_DLV_REQ, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_570000_000002` | 업체 건수 | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_570000_000003` | 업체 상세·구성원 (소속 수락 상태, MOBILE_ENC) | TB_DLV_COMPANY, TB_DLV_COMPANY_MBR, TB_USER | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_570000_000004` | 업체 잠금 조회 (FOR UPDATE) | TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_570000_000005` | 업체 상태 변경 | TB_DLV_COMPANY | UPDATE |
|  | `Query_W_Dawon_DLV_CMP_REG_570000_000006` | 업체 사장 목록 (활동·수락 구성원만) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_DLV_CMP_REG_570000_000007` | 사장 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_DLV_CMP_REG_570000_000008` | 진행 중 배송 건수·내 소속 여부 | TB_DLV_REQ, TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
| `W_Dawon_TSK_TEM_REG_530000` | `Query_W_Dawon_TSK_TEM_REG_530000_000001` | 전체 팀 목록 (팀 이름·대화방 이름, 팀장·지금 있는 팀원 수·일정 수, 페이징) | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM_TEAM_MBR, TB_TASK_ITEM, TB_CHAT_ROOM_TEAM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000002` | 전체 팀 건수 | TB_CHAT_ROOM_TEAM, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000003` | 팀원 목록 | TB_CHAT_ROOM_TEAM_MBR, TB_CHAT_ROOM_TEAM, TB_USER, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000004` | 팀 잠금 조회 (FOR UPDATE) | TB_CHAT_ROOM_TEAM | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000005` | 팀 정리 (논리 삭제) | TB_CHAT_ROOM_TEAM | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000006` | 팀 일정의 팀 연결 해제 | TB_TASK_ITEM | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000007` | 운영 안내 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000008` | 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000009` | 대화방 이름과 방장 조회 | TB_CHAT_ROOM_MBR, TB_USER, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000010` | 방장 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_TSK_TEM_REG_530000_000011` | 참여자별 안 읽은 수 (실시간 발신용) (2027-01-01 추가) | TB_CHAT_MSG, TB_CHAT_ROOM_MBR | SELECT |
| `W_Dawon_TSK_CAL_LST_540000` | `Query_W_Dawon_TSK_CAL_LST_540000_000001` | 팀 일정 목록 (기간, 확인·완료 인원, 최대 200건) | TB_TASK_ITEM, TB_TASK_MBR, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_TSK_CAL_LST_540000_000002` | 팀별 일정·참석 확인·완료 집계 (기간, 팀 이름·대화방 이름, 전체 건수, 페이징) | TB_CHAT_ROOM_MBR, TB_USER, TB_TASK_ITEM, TB_CHAT_ROOM_TEAM, TB_CHAT_ROOM, TB_TASK_MBR | SELECT |
|  | `Query_W_Dawon_TSK_CAL_LST_540000_000003` | (폐지 2027-01-01, D-67 — `_000002`에 합침) 팀별 집계 건수 | TB_CHAT_ROOM_TEAM, TB_TASK_ITEM | SELECT |

### 6.8 APP 회원·인증·친구 (108개)

- 회원 연락처 Query는 `*_ENC`·`*_HASH` 컬럼만 쓰고, 암호화·복호화·해시·마스킹은 Service에서 공통 인프라 `common/crypto.js`로 합니다. 관리자 Query는 `PWD_HASH`·`*_HASH`·`REFRESH_HASH`·`PUSH_TOKEN`을 조회하지 않습니다.

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_AUT_SGN_REG_010000` | `Query_A_Dawon_AUT_SGN_REG_010000_000001` | 번호별 당일 발송 건수 (MOBILE_HASH·용도) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000002` | IP별 당일 발송 건수 (REQ_IP_HASH) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000003` | 인증번호 등록 (CODE_HASH, 3분 만료) | TB_AUTH_SMS | INSERT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000004` | 인증 대상 잠금 조회 (번호 해시·용도, 최근 미인증 건, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000005` | 입력 시도·인증 성공 갱신 (TRY_CNT, VERIFY_DT, VERIFY_TOKEN_HASH) | TB_AUTH_SMS | UPDATE |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000006` | 이메일 중복 확인 (EMAIL_HASH) | TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000007` | 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000008` | 인증 토큰 사용 처리 (USED_YN) | TB_AUTH_SMS | UPDATE |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000009` | 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000010` | 기존 회원 번호 해제 (MOBILE_ENC·MOBILE_HASH NULL, MOBILE_RELEASE_DT) | TB_USER | UPDATE |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000011` | 회원 등록 | TB_USER | INSERT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000012` | 약관 동의 등록 | TB_USER_AGREE | INSERT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000013` | 비밀번호 이력 등록 (JOIN, 기기·IP 암호문) | TB_USER_PWD_HIST | INSERT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000014` | 로그인 세션 등록 | TB_USER_SESSION | INSERT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000015` | 초대 코드 조회 (유효 여부·초대자 이름, FOR UPDATE) | TB_USER_INVITE, TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000016` | 초대 가입 처리 (JOINED, 가입 회원번호) | TB_USER_INVITE | UPDATE |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000017` | 친구 관계 두 행 등록 (초대 친구 자동 수락) | TB_USER_FRIEND | INSERT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000018` | 알림 등록 (번호 해제 안내·초대자 가입 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_AUT_SGN_REG_010000_000019` | 친구 코드 중복 확인 (FRIEND_CD) | TB_USER | SELECT |
| `A_Dawon_AUT_LGN_DTL_020000` | `Query_A_Dawon_AUT_LGN_DTL_020000_000001` | 회원 잠금 조회 (EMAIL_HASH, 회원 구분 포함, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000002` | 로그인 실패 횟수·잠금 갱신 | TB_USER | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000003` | 로그인 성공 갱신 (실패 0·최종 로그인·재해시) | TB_USER | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000004` | 비밀번호 이력 등록 (REHASH) | TB_USER_PWD_HIST | INSERT |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000005` | 같은 기기 활성 세션 조회 (DEVICE_UUID) | TB_USER_SESSION | SELECT |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000006` | 기기 유형별 활성 세션 목록 (FOR UPDATE) | TB_USER_SESSION | SELECT |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000007` | 세션 등록 | TB_USER_SESSION | INSERT |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000008` | 세션 종료 (LOGOUT·REVOKED, 종료 사유, 푸시 토큰 삭제) | TB_USER_SESSION | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000009` | Refresh 세션 잠금 조회 (현재·직전 해시, 회원 상태·구분 포함, FOR UPDATE) | TB_USER_SESSION, TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000010` | Refresh 교체·연장 (최근 사용·IP·푸시 토큰) | TB_USER_SESSION | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000011` | 알림 등록 (한도 초과로 로그아웃된 기기 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_AUT_LGN_DTL_020000_000012` | 허용 화면 목록 (회원 구분 권한 + 회원별 예외, 차단 우선, ACTIVE 화면) | TB_PGM_AUTH, TB_USER_PGM_AUTH, TB_PGM_MGMT | SELECT |
| `A_Dawon_AUT_LGN_UPD_020100` | `Query_A_Dawon_AUT_LGN_UPD_020100_000001` | 번호별 당일 발송 건수 (MOBILE_HASH·용도) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000002` | IP별 당일 발송 건수 (REQ_IP_HASH) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000003` | 인증번호 등록 (CODE_HASH, 3분 만료) | TB_AUTH_SMS | INSERT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000004` | 인증 대상 잠금 조회 (번호 해시·용도, 최근 미인증 건, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000005` | 입력 시도·인증 성공 갱신 (TRY_CNT, VERIFY_DT, VERIFY_TOKEN_HASH) | TB_AUTH_SMS | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000006` | 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000007` | 인증 토큰 사용 처리 (USED_YN) | TB_AUTH_SMS | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000008` | 회원 조회 (MOBILE_HASH, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000009` | 회원 잠금 조회 (USER_ID, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000010` | 최근 비밀번호 이력 3건 (PWD_HASH) | TB_USER_PWD_HIST | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000011` | 비밀번호 갱신 (변경일시, 실패 0·잠금 해제) | TB_USER | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000012` | 비밀번호 이력 등록 (CHANGE·RESET, 기기·IP 암호문) | TB_USER_PWD_HIST | INSERT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000013` | 활성 세션 목록 (현재 세션 제외, 재설정은 전체) | TB_USER_SESSION | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000014` | 세션 일괄 종료 (REVOKED, 비밀번호 변경) | TB_USER_SESSION | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000015` | 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000016` | 기존 회원 번호 해제 (MOBILE_RELEASE_DT) | TB_USER | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000017` | 휴대전화 변경 (MOBILE_ENC·MOBILE_HASH·인증일시) | TB_USER | UPDATE |
|  | `Query_A_Dawon_AUT_LGN_UPD_020100_000018` | 알림 등록 (비밀번호 변경·번호 해제 안내) | TB_NOTICE_MSG | INSERT |
| `A_Dawon_AUT_DEV_LST_030000` | `Query_A_Dawon_AUT_DEV_LST_030000_000001` | 내 세션 목록 (활성 + 최근 30일 종료) | TB_USER_SESSION | SELECT |
|  | `Query_A_Dawon_AUT_DEV_LST_030000_000002` | 비밀번호 변경 이력 최근 10건 (PWD_HASH 제외) | TB_USER_PWD_HIST | SELECT |
|  | `Query_A_Dawon_AUT_DEV_LST_030000_000003` | 대상 세션 잠금 조회 (본인, FOR UPDATE) | TB_USER_SESSION | SELECT |
|  | `Query_A_Dawon_AUT_DEV_LST_030000_000004` | 세션 종료 (LOGOUT, 종료 사유) | TB_USER_SESSION | UPDATE |
| `A_Dawon_MBR_INV_REG_020000` | `Query_A_Dawon_MBR_INV_REG_020000_000001` | 초대 코드 중복 확인 | TB_USER_INVITE | SELECT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000002` | 초대 등록 (7일) | TB_USER_INVITE | INSERT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000003` | 내 초대 목록 (그룹 이름, 가입자 대화명, 최근 100건) | TB_MEMBER_GROUP, TB_USER_INVITE, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000004` | 당일 발급 건수 | TB_USER_INVITE | SELECT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000005` | 초대 잠금 조회 (본인·발급 상태·기한 안, FOR UPDATE) | TB_USER_INVITE | SELECT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000006` | 초대 취소 (CANCELED) | TB_USER_INVITE | UPDATE |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000007` | 내가 초대할 수 있는 그룹 (그룹장·관리자, 내 행 ACCEPTED) | TB_MEMBER_GROUP | SELECT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000008` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 역할 확인 (OWNER·MANAGER, 활동·수락 구성원) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000009` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 확인 (내가 활동·수락한 사장·관리자인 업체의 사용 중 거래처) | TB_DLV_PARTNER, TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_A_Dawon_MBR_INV_REG_020000_000010` | 내 행 잠금과 표시 이름 (하루 한도를 정확히 세기 위해 한 줄로 세움, FOR UPDATE) | TB_USER | SELECT |
| `A_Dawon_MBR_INV_LST_020100` | `Query_A_Dawon_MBR_INV_LST_020100_000001` | 받은 그룹 가입 요청 목록 (REQUESTED, 그룹명·요청자 이름) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000002` | (폐지 2027-01-02, D-72 — 만들지 않음) 받은 업체 구성원 요청 목록 (REQUESTED, 업체명·역할) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000003` | (폐지 2027-01-02, D-72 — 만들지 않음) 받은 거래처 소속 요청 목록 (REQUESTED, 거래처명·업체명·역할) | TB_DLV_PARTNER_MBR, TB_DLV_PARTNER, TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000004` | 수락 대기 건수 (그룹 가입 요청) | TB_MEMBER_GROUP | SELECT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000005` | 그룹 요청 잠금 조회 (본인 행, FOR UPDATE) | TB_MEMBER_GROUP | SELECT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000006` | 그룹 가입 수락·거절 (ACCEPTED·REJECTED, 수락일시) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000007` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 요청 잠금 조회 (본인 행, 업체 상태·공지방ID, FOR UPDATE) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000008` | (폐지 2027-01-02, D-72 — 만들지 않음) 업체 구성원 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000009` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 요청 잠금 조회 (본인 행, 거래처 방ID, FOR UPDATE) | TB_DLV_PARTNER_MBR, TB_DLV_PARTNER | SELECT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000010` | (폐지 2027-01-02, D-72 — 만들지 않음) 거래처 소속 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) | TB_DLV_PARTNER_MBR | UPDATE |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000011` | (폐지 2027-01-02, D-72 — 만들지 않음) 업무 방 참여자 등록 (퇴장 회원은 재입장) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000012` | (폐지 2027-01-02, D-72 — 만들지 않음) 입장 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000013` | (폐지 2027-01-02, D-72 — 만들지 않음) 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_A_Dawon_MBR_INV_LST_020100_000014` | 요청자 알림 등록 (수락·거절 결과) | TB_NOTICE_MSG | INSERT |
| `A_Dawon_MBR_FRD_LST_030000` | `Query_A_Dawon_MBR_FRD_LST_030000_000001` | 관계 목록 (내 행 상태별, 상대 행 상태 포함) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000002` | (폐지 2027-01-02, D-72 — 만들지 않음) 받은 요청 목록 (RECEIVED) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000003` | (폐지 2027-01-02, D-72 — 만들지 않음) 보낸 요청 목록 (REQUESTED, 상대 거절도 요청됨 표시) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000004` | (폐지 2027-01-02, D-72 — 만들지 않음) 차단 목록 (BLOCKED) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000005` | 받은 요청 건수 (친구 요청·그룹 가입 요청, 메뉴 배지) | TB_USER_FRIEND, TB_USER, TB_MEMBER_GROUP | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000006` | 관계 두 행 잠금 조회 (FOR UPDATE) | TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000007` | 두 행 수락 (ACCEPTED, 수락일시) | TB_USER_FRIEND | UPDATE |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000008` | 내 행 상태 갱신 (거절·차단) | TB_USER_FRIEND | UPDATE |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000009` | 한 행 논리 삭제 (요청 취소·친구 삭제·차단 해제) | TB_USER_FRIEND | UPDATE |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000010` | 내 행 설정 갱신 (별명·즐겨찾기·숨김) | TB_USER_FRIEND | UPDATE |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000011` | 신고 등록 | TB_USER_REPORT | INSERT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000012` | 알림 등록 (친구 수락 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000013` | 신고 중복·당일 건수 확인 (같은 대상 24시간) | TB_USER_REPORT | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000014` | 내 행 잠금과 표시 이름 (같은 회원의 신고·수락을 한 줄로 세움, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_LST_030000_000015` | 신고 접수 알림을 받을 직원 관리자 (신고한 사람과 신고당한 사람 제외) | TB_USER | SELECT |
| `A_Dawon_MBR_FRD_REG_030100` | `Query_A_Dawon_MBR_FRD_REG_030100_000001` | 회원 찾기 (MOBILE_HASH, 번호 찾기 허용, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000002` | 회원 찾기 (EMAIL_HASH, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000003` | 회원 찾기 (FRIEND_CD, ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000004` | (폐지 2027-01-02, D-72 — 만들지 않음) 연락처 일치 회원 (MOBILE_HASH IN, 번호 찾기 허용, 최대 500) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000005` | 관계 상태 조회 (내 행·상대 행) | TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000006` | 보낸 요청 건수 (당일·답을 기다리는 것) | TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000007` | 내 표시 이름과 친구 요청 제한 확인 (FRIEND_REQ_LIMIT_DT) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000008` | 관계 두 행 잠금 조회 (지운 행 포함, 거절 30일·취소 24시간 경과 여부, FOR UPDATE) | TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000009` | 친구 요청 한 행 등록 (지웠거나 거절한 행은 다시 씀) | TB_USER_FRIEND | INSERT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000010` | 상대 요청 자동 수락 (두 행 ACCEPTED) | TB_USER_FRIEND | UPDATE |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000011` | 알림 등록 (요청 받음·수락) | TB_NOTICE_MSG | INSERT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000012` | 내 친구 코드·번호 찾기 허용 조회 | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000013` | 번호로 찾기 허용 변경 | TB_USER | UPDATE |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000014` | 두 회원 잠금 (서로 동시에 요청해도 한 줄로 처리, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000015` | 같은 대화방에 함께 있는지 | TB_CHAT_ROOM_MBR, TB_CHAT_ROOM | SELECT |
|  | `Query_A_Dawon_MBR_FRD_REG_030100_000016` | 같은 그룹 회원인지 (둘 다 수락) | TB_MEMBER_GROUP | SELECT |

### 6.9 WEB 일반 사용자 회원·인증·친구 (115개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_AUT_SGN_REG_010000` | `Query_W_Dawon_AUT_SGN_REG_010000_000001` | 번호별 당일 발송 건수 (MOBILE_HASH·용도) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000002` | IP별 당일 발송 건수 (REQ_IP_HASH) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000003` | 인증번호 등록 (CODE_HASH, 3분 만료) | TB_AUTH_SMS | INSERT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000004` | 인증 대상 잠금 조회 (인증ID·용도, 만료·인증 완료 여부, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000005` | 입력 시도·인증 성공 갱신 (TRY_CNT, VERIFY_DT, VERIFY_TOKEN_HASH) | TB_AUTH_SMS | UPDATE |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000006` | 이메일 중복 확인 (EMAIL_HASH) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000007` | 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000008` | 인증 토큰 사용 처리 (USED_YN) | TB_AUTH_SMS | UPDATE |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000009` | 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000010` | 기존 회원 번호 해제 (MOBILE_ENC·MOBILE_HASH NULL, MOBILE_RELEASE_DT) | TB_USER | UPDATE |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000011` | 회원 등록 | TB_USER | INSERT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000012` | 약관 동의 등록 | TB_USER_AGREE | INSERT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000013` | 비밀번호 이력 등록 (JOIN, 기기·IP 암호문) | TB_USER_PWD_HIST | INSERT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000014` | 로그인 세션 등록 | TB_USER_SESSION | INSERT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000015` | 초대 코드 조회 (유효 여부·초대자 이름, FOR UPDATE) | TB_MEMBER_GROUP, TB_USER_INVITE, TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000016` | 초대 가입 처리 (JOINED, 가입 회원번호) | TB_USER_INVITE | UPDATE |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000017` | 친구 관계 두 행 등록 (초대 친구 자동 수락) | TB_USER_FRIEND | INSERT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000018` | 알림 등록 (번호 해제 안내·초대자 가입 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000019` | 친구 코드 중복 확인 (FRIEND_CD) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000020` | 인증번호 무효화 (발송 실패 시 EXPIRE_DT 현재로) | TB_AUTH_SMS | UPDATE |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000021` | 가입에 쓰는 약관 버전 (종류·버전·상태·시행일·원본 파일, 2027-01-01 추가) | TB_TERMS | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000022` | 그룹 초대 확인 (초대한 사람이 아직 그룹장·관리자인지, 2027-01-01 D-64) (2027-01-01 추가) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_010000_000023` | 그룹 가입 요청 등록 (가입한 회원이 받은 초대에서 수락, 2027-01-01 D-64) (2027-01-01 추가) | TB_MEMBER_GROUP | INSERT |
| `W_Dawon_AUT_LGN_DTL_020000` | `Query_W_Dawon_AUT_LGN_DTL_020000_000001` | 회원 잠금 조회 (EMAIL_HASH, 회원 구분 포함, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000002` | 로그인 실패 횟수·잠금 갱신 | TB_USER | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000003` | 로그인 성공 갱신 (실패 0·최종 로그인·재해시) | TB_USER | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000004` | 비밀번호 이력 등록 (REHASH) | TB_USER_PWD_HIST | INSERT |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000005` | 같은 기기 활성 세션 조회 (DEVICE_UUID) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000006` | 기기 유형별 활성 세션 목록 (FOR UPDATE) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000007` | 세션 등록 | TB_USER_SESSION | INSERT |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000008` | 세션 종료 (LOGOUT·REVOKED, 종료 사유, 푸시 토큰 삭제) | TB_USER_SESSION | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000009` | Refresh 세션 잠금 조회 (현재·직전 해시, 회원 상태·구분 포함, FOR UPDATE) | TB_USER_SESSION, TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000010` | Refresh 교체·연장 (최근 사용·IP·푸시 토큰) | TB_USER_SESSION | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000011` | 알림 등록 (한도 초과로 로그아웃된 기기 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_AUT_LGN_DTL_020000_000012` | 허용 화면 목록 (회원 구분 권한 + 회원별 예외, 차단 우선, ACTIVE 화면) | TB_PGM_AUTH, TB_USER_PGM_AUTH, TB_PGM_MGMT | SELECT |
| `W_Dawon_AUT_LGN_UPD_020100` | `Query_W_Dawon_AUT_LGN_UPD_020100_000001` | 번호별 당일 발송 건수 (MOBILE_HASH·용도) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000002` | IP별 당일 발송 건수 (REQ_IP_HASH) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000003` | 인증번호 등록 (CODE_HASH, 3분 만료) | TB_AUTH_SMS | INSERT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000004` | 인증 대상 잠금 조회 (인증ID·용도, 만료·인증 완료 여부, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000005` | 입력 시도·인증 성공 갱신 (TRY_CNT, VERIFY_DT, VERIFY_TOKEN_HASH) | TB_AUTH_SMS | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000006` | 인증 토큰 잠금 조회 (VERIFY_TOKEN_HASH, 미사용·10분 이내, FOR UPDATE) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000007` | 인증 토큰 사용 처리 (USED_YN) | TB_AUTH_SMS | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000008` | 회원 조회 (MOBILE_HASH, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000009` | 회원 잠금 조회 (USER_ID, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000010` | 최근 비밀번호 이력 3건 (PWD_HASH, 재해시 제외) | TB_USER_PWD_HIST | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000011` | 비밀번호 갱신 (변경일시, 실패 0·잠금 해제) | TB_USER | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000012` | 비밀번호 이력 등록 (CHANGE·RESET, 기기·IP 암호문) | TB_USER_PWD_HIST | INSERT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000013` | 활성 세션 목록 (현재 세션 제외, 재설정은 전체) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000014` | 세션 일괄 종료 (REVOKED, 비밀번호 변경) | TB_USER_SESSION | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000015` | 휴대전화 사용 회원 잠금 조회 (MOBILE_HASH, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000016` | 기존 회원 번호 해제 (MOBILE_RELEASE_DT) | TB_USER | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000017` | 휴대전화 변경 (MOBILE_ENC·MOBILE_HASH·인증일시) | TB_USER | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000018` | 알림 등록 (비밀번호 변경·번호 해제 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000019` | 현재 세션의 기기 정보 (비밀번호 이력용, 2027-01-01 추가) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000020` | 인증번호 무효화 (발송 실패 시 EXPIRE_DT 현재로, 2027-01-01 추가) | TB_AUTH_SMS | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_UPD_020100_000021` | 현재 비밀번호 확인 실패 횟수·잠금 (5회면 10분, 2027-01-01 추가) | TB_USER | UPDATE |
| `W_Dawon_AUT_DEV_LST_030000` | `Query_W_Dawon_AUT_DEV_LST_030000_000001` | 내 세션 목록 (활성 + 최근 30일 종료) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_DEV_LST_030000_000002` | 비밀번호 변경 이력 최근 10건 (PWD_HASH 제외) | TB_USER_PWD_HIST | SELECT |
|  | `Query_W_Dawon_AUT_DEV_LST_030000_000003` | 대상 세션 잠금 조회 (본인, FOR UPDATE) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_DEV_LST_030000_000004` | 세션 종료 (LOGOUT, 종료 사유) | TB_USER_SESSION | UPDATE |
| `W_Dawon_MBR_INV_REG_020000` | `Query_W_Dawon_MBR_INV_REG_020000_000001` | 초대 코드 중복 확인 | TB_USER_INVITE | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000002` | 초대 등록 (7일) | TB_USER_INVITE | INSERT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000003` | 내 초대 목록 (그룹 이름, 가입자 대화명, 최근 100건) | TB_MEMBER_GROUP, TB_USER_INVITE, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000004` | 당일 발급 건수 | TB_USER_INVITE | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000005` | 초대 잠금 조회 (본인·발급 상태·기한 안, FOR UPDATE) | TB_USER_INVITE | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000006` | 초대 취소 (CANCELED) | TB_USER_INVITE | UPDATE |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000007` | 내가 초대할 수 있는 그룹 (그룹장·관리자, 내 행 ACCEPTED) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000008` | (폐지 2027-01-01, D-53) 업체 역할 확인 (OWNER·MANAGER, 활동·수락 구성원) | TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000009` | (폐지 2027-01-01, D-53) 거래처 확인 (내가 활동·수락한 사장·관리자인 업체의 사용 중 거래처) | TB_DLV_PARTNER, TB_DLV_COMPANY_MBR | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_020000_000010` | 내 행 잠금과 표시 이름 (하루 한도를 정확히 세기 위해 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) | TB_USER | SELECT |
| `W_Dawon_MBR_INV_LST_020100` | `Query_W_Dawon_MBR_INV_LST_020100_000001` | 받은 그룹 가입 요청 목록 (REQUESTED, 그룹명·요청자 이름) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000002` | (폐지 2027-01-01, D-53) 받은 업체 구성원 요청 목록 (REQUESTED, 업체명·역할) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000003` | (폐지 2027-01-01, D-53) 받은 거래처 소속 요청 목록 (REQUESTED, 거래처명·업체명·역할) | TB_DLV_PARTNER_MBR, TB_DLV_PARTNER, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000004` | 수락 대기 건수 (그룹 가입 요청) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000005` | 그룹 요청 잠금 조회 (본인 행, FOR UPDATE) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000006` | 그룹 가입 수락·거절 (ACCEPTED·REJECTED, 수락일시) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000007` | (폐지 2027-01-01, D-53) 업체 요청 잠금 조회 (본인 행, 업체 상태·공지방ID, FOR UPDATE) | TB_DLV_COMPANY_MBR, TB_DLV_COMPANY | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000008` | (폐지 2027-01-01, D-53) 업체 구성원 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000009` | (폐지 2027-01-01, D-53) 거래처 요청 잠금 조회 (본인 행, 거래처 방ID, FOR UPDATE) | TB_DLV_PARTNER_MBR, TB_DLV_PARTNER | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000010` | (폐지 2027-01-01, D-53) 거래처 소속 수락·거절 (ACCEPTED·ACTIVE_YN=Y / REJECTED) | TB_DLV_PARTNER_MBR | UPDATE |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000011` | (폐지 2027-01-01, D-53) 업무 방 참여자 등록 (퇴장 회원은 재입장) | TB_CHAT_ROOM_MBR | INSERT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000012` | (폐지 2027-01-01, D-53) 입장 시스템 메시지 등록 | TB_CHAT_MSG | INSERT |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000013` | (폐지 2027-01-01, D-53) 대화방 최근 메시지 갱신 | TB_CHAT_ROOM | UPDATE |
|  | `Query_W_Dawon_MBR_INV_LST_020100_000014` | 요청자 알림 등록 (수락·거절 결과) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_MBR_FRD_LST_030000` | `Query_W_Dawon_MBR_FRD_LST_030000_000001` | 관계 목록 (내 행 상태별, 상대 행 상태 포함) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000002` | (폐지 2027-01-01, D-64) 받은 요청 목록 (RECEIVED) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000003` | (폐지 2027-01-01, D-64) 보낸 요청 목록 (REQUESTED, 상대 거절도 요청됨 표시) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000004` | (폐지 2027-01-01, D-64) 차단 목록 (BLOCKED) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000005` | 받은 요청 건수 (친구 요청·그룹 가입 요청, 메뉴 배지) | TB_USER_FRIEND, TB_USER, TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000006` | 관계 두 행 잠금 조회 (FOR UPDATE) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000007` | 두 행 수락 (ACCEPTED, 수락일시) | TB_USER_FRIEND | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000008` | 내 행 상태 갱신 (거절·차단) | TB_USER_FRIEND | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000009` | 한 행 논리 삭제 (요청 취소·친구 삭제·차단 해제) | TB_USER_FRIEND | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000010` | 내 행 설정 갱신 (별명·즐겨찾기·숨김) | TB_USER_FRIEND | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000011` | 신고 등록 | TB_USER_REPORT | INSERT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000012` | 알림 등록 (친구 수락 안내) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000013` | 신고 중복·당일 건수 확인 (같은 대상 24시간) | TB_USER_REPORT | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000014` | 내 행 잠금과 표시 이름 (같은 회원의 신고·수락을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_030000_000015` | 신고 접수 알림을 받을 직원 관리자 (신고한 사람과 신고당한 사람 제외) (2027-01-01 추가) | TB_USER | SELECT |
| `W_Dawon_MBR_FRD_REG_030100` | `Query_W_Dawon_MBR_FRD_REG_030100_000001` | 회원 찾기 (MOBILE_HASH, 번호 찾기 허용, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000002` | 회원 찾기 (EMAIL_HASH, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000003` | 회원 찾기 (FRIEND_CD, ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000004` | (보류 2027-01-01, D-64 — 앱 단계에서 다시 정함) 연락처 일치 회원 (MOBILE_HASH IN, 번호 찾기 허용, 최대 500) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000005` | 관계 상태 조회 (내 행·상대 행) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000006` | 보낸 요청 건수 (당일·답을 기다리는 것) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000007` | 내 표시 이름과 친구 요청 제한 확인 (FRIEND_REQ_LIMIT_DT) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000008` | 관계 두 행 잠금 조회 (지운 행 포함, 거절 30일·취소 24시간 경과 여부, FOR UPDATE) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000009` | 친구 요청 한 행 등록 (지웠거나 거절한 행은 다시 씀) | TB_USER_FRIEND | INSERT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000010` | 상대 요청 자동 수락 (두 행 ACCEPTED) | TB_USER_FRIEND | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000011` | 알림 등록 (요청 받음·수락) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000012` | 내 친구 코드·번호 찾기 허용 조회 | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000013` | 번호로 찾기 허용 변경 | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000014` | 두 회원 잠금 (서로 동시에 요청해도 한 줄로 처리, FOR UPDATE) (2027-01-01 추가) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000015` | 같은 대화방에 함께 있는지 (2027-01-01 추가) | TB_CHAT_ROOM_MBR, TB_CHAT_ROOM | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_030100_000016` | 같은 그룹 회원인지 (둘 다 수락) (2027-01-01 추가) | TB_MEMBER_GROUP | SELECT |

### 6.10 WEB 관리자 회원·인증·친구 (48개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_AUT_SGN_REG_510000` | `Query_W_Dawon_AUT_SGN_REG_510000_000001` | 일자별 가입 수 (기간) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_510000_000002` | 일자·용도별 인증번호 발송·성공·실패(5번 틀림)·만료 (기간) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_510000_000003` | IP별 발송 상위 20 (2건 이상, 기간) | TB_AUTH_SMS | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_510000_000004` | 약관 유형별 동의 회원 수 (기간에 가입한 회원, 마지막 동의 기준) | TB_USER_AGREE, TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_510000_000005` | 번호 해제 이력 (다른 회원이 같은 번호로 인증해 해제됨, 기간, 페이징) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_SGN_REG_510000_000006` | 번호 해제 건수 | TB_USER | SELECT |
| `W_Dawon_AUT_LGN_DTL_520000` | `Query_W_Dawon_AUT_LGN_DTL_520000_000001` | 회원 검색 (이름 부분·이메일/휴대전화 해시 일치, 잠금 여부, 페이징) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_520000_000002` | 회원 건수 | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_520000_000003` | 로그인 이력 (로그인 중 + 최근 90일, 최대 100건) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_520000_000004` | 회원 잠금 조회 (FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_DTL_520000_000005` | 로그인 잠금 해제 (실패 0, LOCK_UNTIL_DT NULL) | TB_USER | UPDATE |
|  | `Query_W_Dawon_AUT_LGN_DTL_520000_000006` | 대상 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_AUT_LGN_UPD_520100` | `Query_W_Dawon_AUT_LGN_UPD_520100_000001` | 비밀번호 변경 이력 (회원·유형·기간, 페이징, PWD_HASH 제외) | TB_USER_PWD_HIST, TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_520100_000002` | 비밀번호 변경 이력 건수 | TB_USER_PWD_HIST | SELECT |
|  | `Query_W_Dawon_AUT_LGN_UPD_520100_000003` | 유형별 일자 추이 (기간) | TB_USER_PWD_HIST | SELECT |
| `W_Dawon_AUT_DEV_LST_530000` | `Query_W_Dawon_AUT_DEV_LST_530000_000001` | 회원 검색 (이름 부분·해시 일치, 로그인 중인 기기 수, 페이징) | TB_USER_SESSION, TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_DEV_LST_530000_000002` | 회원 건수 | TB_USER | SELECT |
|  | `Query_W_Dawon_AUT_DEV_LST_530000_000003` | 회원 기기 목록 (로그인 중 + 최근 30일 안에 끝난 것) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_DEV_LST_530000_000004` | 대상 기기 잠금 조회 (그 회원의 것만, FOR UPDATE) | TB_USER_SESSION | SELECT |
|  | `Query_W_Dawon_AUT_DEV_LST_530000_000005` | 강제 로그아웃 (REVOKED, 푸시 토큰 삭제) | TB_USER_SESSION | UPDATE |
|  | `Query_W_Dawon_AUT_DEV_LST_530000_000006` | 대상 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_MBR_INV_REG_520000` | `Query_W_Dawon_MBR_INV_REG_520000_000001` | 일자·유형별 발급·가입 전환 (기간) | TB_USER_INVITE | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_520000_000002` | 초대자 상위 20 (발급 수·가입 수·지금 유효한 초대 수) | TB_USER_INVITE, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_520000_000003` | 초대 목록 (유형·상태·기간·초대한 회원 이름, 페이징) | TB_MEMBER_GROUP, TB_USER_INVITE, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_520000_000004` | 초대 건수 | TB_USER_INVITE, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_520000_000005` | 초대자 유효 초대 잠금 조회 (FOR UPDATE) | TB_USER_INVITE | SELECT |
|  | `Query_W_Dawon_MBR_INV_REG_520000_000006` | 초대 일괄 취소 (CANCELED) | TB_USER_INVITE | UPDATE |
|  | `Query_W_Dawon_MBR_INV_REG_520000_000007` | 초대자 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_MBR_INV_LST_520100` | `Query_W_Dawon_MBR_INV_LST_520100_000001` | 상태별 가입 요청 건수 (처음 요청한 날 기준 기간, 그룹을 만든 사람 제외) | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_520100_000002` | 수락 대기 목록 (기다린 일수·그룹 이름, 오래된 순, 페이징, 이름만) | TB_MEMBER_GROUP, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_520100_000003` | 수락 대기 건수 | TB_MEMBER_GROUP | SELECT |
|  | `Query_W_Dawon_MBR_INV_LST_520100_000004` | 오래 기다린 가입 요청 취소 (CANCELED, 논리 삭제) | TB_MEMBER_GROUP | UPDATE |
|  | `Query_W_Dawon_MBR_INV_LST_520100_000005` | (폐지 2027-01-01, D-53) 장기 대기 업체 구성원 요청 일괄 취소 (CANCELED) | TB_DLV_COMPANY_MBR | UPDATE |
|  | `Query_W_Dawon_MBR_INV_LST_520100_000006` | (폐지 2027-01-01, D-53) 장기 대기 거래처 소속 요청 일괄 취소 (CANCELED) | TB_DLV_PARTNER_MBR | UPDATE |
|  | `Query_W_Dawon_MBR_INV_LST_520100_000007` | 대상 회원·요청자 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_MBR_INV_LST_520100_000008` | 취소할 가입 요청 잠금 조회 (오래된 순 500건, FOR UPDATE) (2027-01-01 추가) | TB_USER, TB_MEMBER_GROUP | SELECT |
| `W_Dawon_MBR_FRD_LST_530000` | `Query_W_Dawon_MBR_FRD_LST_530000_000001` | 일자별 요청·수락·거절·차단 건수 (기간, 집계만) | TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_530000_000002` | 요청이 많은 회원 상위 20 (최근 7일에 보낸 요청, 거절·차단당한 수, 제한 여부) | TB_USER_FRIEND, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_530000_000003` | 신고 목록 (상태·사유, 접수한 것 먼저, 대상이 받은 신고 수, 페이징) | TB_USER_REPORT, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_530000_000004` | 신고 건수와 접수 상태 건수 | TB_USER_REPORT | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_530000_000005` | 신고 잠금 조회 (FOR UPDATE) | TB_USER_REPORT | SELECT |
|  | `Query_W_Dawon_MBR_FRD_LST_530000_000006` | 신고 처리 (상태·처리일시·처리 사유) | TB_USER_REPORT | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_LST_530000_000007` | 신고자 알림 등록 (처리 결과) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_MBR_FRD_REG_530100` | `Query_W_Dawon_MBR_FRD_REG_530100_000001` | 제한 대상 목록 (이름 부분·이메일/휴대전화 해시 일치·제한 중, 7일 요청 수·받은 신고 수, 페이징) | TB_USER_FRIEND, TB_USER_REPORT, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_530100_000002` | 제한 대상 건수 | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_530100_000003` | 회원 잠금 조회 (FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_FRD_REG_530100_000004` | 친구 요청 제한 설정·해제 (FRIEND_REQ_LIMIT_DT) | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_FRD_REG_530100_000005` | 대상 알림 등록 (사유·기간) | TB_NOTICE_MSG | INSERT |

### 6.11 WEB 관리자 시스템 관리 (43개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_SYS_PGM_MNG_510000` | `Query_W_Dawon_SYS_PGM_MNG_510000_000001` | 화면 목록과 구분별 권한 (채널·영역·대분류·키워드·미지정, 페이징) | TB_PGM_MGMT, TB_PGM_AUTH | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510000_000002` | 화면 건수 | TB_PGM_MGMT, TB_PGM_AUTH | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510000_000003` | 구분별 권한 잠금 조회 (대상 화면 목록, FOR UPDATE) | TB_PGM_AUTH | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510000_000004` | 구분별 권한 등록·변경 (허용·차단·사용 여부, 없으면 등록) | TB_PGM_AUTH | INSERT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510000_000005` | 권한 미지정 화면 건수 (FE인데 구분 권한 행이 없는 화면) | TB_PGM_MGMT, TB_PGM_AUTH | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510000_000006` | 직원 관리자 목록 (ADMIN·STAFF·ACTIVE, 변경 알림 대상) | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510000_000007` | 직원 관리자 알림 등록 (변경 내용·사유) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_SYS_PGM_MNG_510100` | `Query_W_Dawon_SYS_PGM_MNG_510100_000001` | 회원 검색 (이름 부분·이메일/휴대전화 해시 일치, 구분·권한·상태, 예외 수, 페이징) | TB_USER, TB_USER_PGM_AUTH | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510100_000002` | 회원 건수 | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510100_000003` | 회원 조회 (구분·권한·상태, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510100_000004` | 구분 기본 권한 목록 (회원 구분 기준, ACTIVE 화면) | TB_PGM_AUTH, TB_PGM_MGMT | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510100_000005` | 회원별 예외 목록 (유효·만료·해제 포함) | TB_USER_PGM_AUTH, TB_PGM_MGMT | SELECT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510100_000006` | 예외 등록·변경 (해제 행은 재사용) | TB_USER_PGM_AUTH | INSERT |
|  | `Query_W_Dawon_SYS_PGM_MNG_510100_000007` | 예외 해제 (논리 삭제) | TB_USER_PGM_AUTH | UPDATE |
|  | `Query_W_Dawon_SYS_PGM_MNG_510100_000008` | 대상 회원 알림 등록 (사유) | TB_NOTICE_MSG | INSERT |
| `W_Dawon_SYS_SIT_MNG_520000` | `Query_W_Dawon_SYS_SIT_MNG_520000_000001` | 사이트 목록 (키 수·가장 빠른 만료일, 페이징) | TB_SITE_KEY, TB_SITE, TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000002` | 사이트 건수 | TB_SITE | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000003` | 사이트의 키 목록 (암호문 제외, 등록 여부와 뒤 4자리) | TB_SITE_KEY | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000004` | 사이트 등록 | TB_SITE | INSERT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000005` | 사이트 수정 | TB_SITE | UPDATE |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000006` | 사이트 삭제 (논리 삭제) | TB_SITE | UPDATE |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000007` | 키 등록 | TB_SITE_KEY | INSERT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000008` | 키 수정·교체 (만료일이 바뀌면 알림 기록을 지움) | TB_SITE_KEY | UPDATE |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000009` | 키 잠금 조회 (암호문 포함, FOR UPDATE) | TB_SITE_KEY, TB_SITE | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000010` | 키 폐기 (한 개 또는 사이트의 모든 키, 논리 삭제) | TB_SITE_KEY | UPDATE |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000011` | 이력 등록 | TB_SITE_KEY_LOG | INSERT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000012` | 이력 목록 (폐기한 키·삭제한 사이트 포함, 전체 건수, 페이징) | TB_SITE_KEY_LOG, TB_SITE, TB_SITE_KEY, TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000013` | 만료 임박·만료 키 목록 (기준 일수 안) | TB_SITE_KEY, TB_SITE, TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000014` | 본인 비밀번호 확인용 잠금 조회 (응답에 넣지 않음, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000015` | 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) (2027-01-01 추가) | TB_USER | UPDATE |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000016` | 사이트 한 건 (잠금, FOR UPDATE) (2027-01-01 추가) | TB_SITE | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000017` | 담당자로 고를 직원 목록 (2027-01-01 추가) | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_SIT_MNG_520000_000018` | 플랫폼 이름 목록 (소유가 서비스 플랫폼일 때 고름) (2027-01-01 추가) | TB_HOM_PLATFORM, TB_SITE | SELECT |
| `W_Dawon_SYS_SYM_MNG_530000` | `Query_W_Dawon_SYS_SYM_MNG_530000_000001` | 심볼 목록 (삭제 제외, 사용 중지 포함, 순서) | TB_SYMBOL, TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000002` | 심볼 코드 중복 확인 (삭제 행 포함) | TB_SYMBOL | SELECT |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000003` | 심볼 등록 | TB_SYMBOL | INSERT |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000004` | 심볼 잠금 조회 (FOR UPDATE) | TB_SYMBOL | SELECT |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000005` | 심볼 정보 수정 (코드 제외) | TB_SYMBOL | UPDATE |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000006` | 이미지 정보 갱신 (갱신 번호 +1) | TB_SYMBOL | UPDATE |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000007` | 심볼 삭제 (논리 삭제·사용 중지) | TB_SYMBOL | UPDATE |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000008` | 직원 관리자 목록 (변경 알림 대상) | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000009` | 직원 관리자 알림 등록 (변경 내용·사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_SYS_SYM_MNG_530000_000010` | 미리보기 이미지 파일 조회 | TB_SYMBOL | SELECT |

- 사이트·키 Query는 `LOGIN_ID_ENC`·`SECRET_ENC` 암호문만 다루고, 암호화·복호화는 Service에서 `common/crypto.js`(사이트 전용 키 `SITE_SECRET_ENC_KEY`)로만 합니다. 목록·상세 Query는 암호문을 SELECT하지 않습니다(`_000009` 잠금 조회만 예외).

### 6.12 APP 공간다원 홈페이지 (24개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_HOM_PLT_LST_010000` | `Query_A_Dawon_HOM_PLT_LST_010000_000001` | 노출 플랫폼 목록 (순서, 영상 수) | TB_HOM_PLATFORM, TB_HOM_VIDEO | SELECT |
|  | `Query_A_Dawon_HOM_PLT_LST_010000_000002` | 노출 영상 목록 (플랫폼 필터, 순서) | TB_HOM_VIDEO, TB_HOM_PLATFORM | SELECT |
|  | `Query_A_Dawon_HOM_PLT_LST_010000_000003` | 전체 대상 공지 (게시 중, 고정 우선 최근 5건) | TB_HOM_NOTICE | SELECT |
|  | `Query_A_Dawon_HOM_PLT_LST_010000_000004` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 번호별 당일 문자 건수 (MOBILE_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_A_Dawon_HOM_PLT_LST_010000_000005` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) IP별 당일·1분 문자 건수 (REQ_IP_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_A_Dawon_HOM_PLT_LST_010000_000006` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 문자 대상 플랫폼 확인 (노출·Google Play 주소) | TB_HOM_PLATFORM | SELECT |
|  | `Query_A_Dawon_HOM_PLT_LST_010000_000007` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 문자 발송 이력 등록 (해시·결과, 번호 미저장) | TB_HOM_SMS_LOG | INSERT |
| `A_Dawon_HOM_PLT_DTL_010100` | `Query_A_Dawon_HOM_PLT_DTL_010100_000001` | 플랫폼 상세 (노출 중) | TB_HOM_PLATFORM | SELECT |
|  | `Query_A_Dawon_HOM_PLT_DTL_010100_000002` | 플랫폼 영상 목록 (노출, 순서) | TB_HOM_VIDEO | SELECT |
|  | `Query_A_Dawon_HOM_PLT_DTL_010100_000003` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 번호별 당일 문자 건수 (MOBILE_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_A_Dawon_HOM_PLT_DTL_010100_000004` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) IP별 당일·1분 문자 건수 (REQ_IP_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_A_Dawon_HOM_PLT_DTL_010100_000005` | (보류 2027-01-02, D-72 — 앱에서는 문자 받기를 하지 않음) 문자 발송 이력 등록 (해시·결과, 번호 미저장) | TB_HOM_SMS_LOG | INSERT |
|  | `Query_A_Dawon_HOM_PLT_DTL_010100_000006` | 다른 플랫폼 (노출, 순서) | TB_HOM_PLATFORM | SELECT |
| `A_Dawon_HOM_MYP_DSH_020000` | `Query_A_Dawon_HOM_MYP_DSH_020000_000001` | 내 정보 (이름·대화명·회원 구분) | TB_USER | SELECT |
|  | `Query_A_Dawon_HOM_MYP_DSH_020000_000002` | 대상별 공지 (게시 중, 고정 우선 최근 20건) | TB_HOM_NOTICE | SELECT |
|  | `Query_A_Dawon_HOM_MYP_DSH_020000_000003` | 플랫폼 바로가기 (노출, 순서) | TB_HOM_PLATFORM | SELECT |
|  | `Query_A_Dawon_HOM_MYP_DSH_020000_000004` | 오늘 내 일정 수와 내가 완료한 수 (달력의 "내 일정"과 같은 조건) | TB_TASK_MBR, TB_TASK_ITEM, TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_A_Dawon_HOM_MYP_DSH_020000_000005` | 안 읽은 대화방 수 (대화방 목록과 같은 조건, 내가 차단한 1:1 방 제외) | TB_CHAT_ROOM_MBR, TB_CHAT_ROOM, TB_CHAT_MSG, TB_USER_FRIEND | SELECT |
|  | `Query_A_Dawon_HOM_MYP_DSH_020000_000006` | 받은 요청 수 (친구 요청·그룹 가입 요청, 친구 메뉴 배지와 같은 조건) | TB_USER_FRIEND, TB_USER, TB_MEMBER_GROUP | SELECT |
| `A_Dawon_HOM_STF_DSH_030000` | `Query_A_Dawon_HOM_STF_DSH_030000_000001` | 회원 구분별 회원 수·오늘 가입 수 (ACTIVE) | TB_USER | SELECT |
|  | `Query_A_Dawon_HOM_STF_DSH_030000_000002` | 최근 7일 앱 링크 문자 집계 (일자·결과) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_A_Dawon_HOM_STF_DSH_030000_000003` | 만료 임박·만료 키 건수 (30·7일, 값 미조회) | TB_SITE_KEY | SELECT |
|  | `Query_A_Dawon_HOM_STF_DSH_030000_000004` | 직원 공지 (게시 중) | TB_HOM_NOTICE | SELECT |
|  | `Query_A_Dawon_HOM_STF_DSH_030000_000005` | 권한 미지정 화면 수 (ACTIVE FE) | TB_PGM_MGMT, TB_PGM_AUTH | SELECT |

### 6.13 WEB 일반 사용자 공간다원 홈페이지 (25개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_HOM_PLT_LST_010000` | `Query_W_Dawon_HOM_PLT_LST_010000_000001` | 노출 플랫폼 목록 (순서, 영상 수) | TB_HOM_PLATFORM, TB_HOM_VIDEO | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_010000_000002` | 노출 영상 목록 (플랫폼 필터, 순서) | TB_HOM_VIDEO, TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_010000_000003` | 전체 대상 공지 (게시 중, 고정 우선 최근 5건) | TB_HOM_NOTICE | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_010000_000004` | 번호별 당일 문자 건수 (MOBILE_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_010000_000005` | IP별 당일·1분 문자 건수 (REQ_IP_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_010000_000006` | 문자 대상 플랫폼 확인 (노출·Google Play 주소) | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_010000_000007` | 문자 발송 이력 등록 (해시·결과, 번호 미저장) | TB_HOM_SMS_LOG | INSERT |
|  | `Query_W_Dawon_HOM_PLT_LST_010000_000008` | (폐지 2027-01-01, D-65) 플랫폼 로고·QR 저장 파일 조회 (노출 중 플랫폼) | TB_HOM_PLATFORM | SELECT |
| `W_Dawon_HOM_PLT_DTL_010100` | `Query_W_Dawon_HOM_PLT_DTL_010100_000001` | 플랫폼 상세 (노출 중) | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_010100_000002` | 플랫폼 영상 목록 (노출, 순서) | TB_HOM_VIDEO | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_010100_000003` | (보류 2027-01-01, D-65 — 문자는 공간다원 홈에서만) 번호별 당일 문자 건수 (MOBILE_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_010100_000004` | (보류 2027-01-01, D-65 — 문자는 공간다원 홈에서만) IP별 당일·1분 문자 건수 (REQ_IP_HASH) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_010100_000005` | (보류 2027-01-01, D-65 — 문자는 공간다원 홈에서만) 문자 발송 이력 등록 (해시·결과, 번호 미저장) | TB_HOM_SMS_LOG | INSERT |
|  | `Query_W_Dawon_HOM_PLT_DTL_010100_000006` | 다른 플랫폼 (노출, 순서) (2027-01-01 추가) | TB_HOM_PLATFORM | SELECT |
| `W_Dawon_HOM_MYP_DSH_020000` | `Query_W_Dawon_HOM_MYP_DSH_020000_000001` | 내 정보 (이름·대화명·회원 구분) | TB_USER | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_020000_000002` | 대상별 공지 (게시 중, 고정 우선 최근 20건) | TB_HOM_NOTICE | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_020000_000003` | 플랫폼 바로가기 (노출, 순서) | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_020000_000004` | 오늘 내 일정 수와 내가 완료한 수 (달력의 "내 일정"과 같은 조건) | TB_TASK_MBR, TB_TASK_ITEM, TB_CHAT_ROOM, TB_CHAT_ROOM_MBR | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_020000_000005` | 안 읽은 대화방 수 (대화방 목록과 같은 조건, 내가 차단한 1:1 방 제외) | TB_CHAT_ROOM_MBR, TB_CHAT_ROOM, TB_CHAT_MSG, TB_USER_FRIEND | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_020000_000006` | 받은 요청 수 (친구 요청·그룹 가입 요청, 친구 메뉴 배지와 같은 조건) | TB_USER_FRIEND, TB_USER, TB_MEMBER_GROUP | SELECT |
| `W_Dawon_HOM_STF_DSH_030000` | `Query_W_Dawon_HOM_STF_DSH_030000_000001` | 회원 구분별 회원 수·오늘 가입 수 (ACTIVE) | TB_USER | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_030000_000002` | 최근 7일 앱 링크 문자 집계 (일자·결과) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_030000_000003` | 만료 임박·만료 키 건수 (30·7일, 값 미조회) | TB_SITE_KEY | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_030000_000004` | 직원 공지 (게시 중) | TB_HOM_NOTICE | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_030000_000005` | 권한 미지정 화면 수 (ACTIVE FE) | TB_PGM_MGMT, TB_PGM_AUTH | SELECT |

### 6.14 WEB 관리자 공간다원 홈페이지 (38개)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_HOM_PLT_LST_510000` | `Query_W_Dawon_HOM_PLT_LST_510000_000001` | 플랫폼 목록 (노출·키워드, 영상 수·최근 30일 문자 수, 페이징) | TB_HOM_VIDEO, TB_HOM_SMS_LOG, TB_HOM_PLATFORM, TB_USER | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000002` | 플랫폼 건수 | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000003` | 플랫폼명 중복 확인 (삭제 행 포함, FOR UPDATE) | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000004` | 플랫폼 등록 | TB_HOM_PLATFORM | INSERT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000005` | 플랫폼 잠금 조회 (삭제 제외, FOR UPDATE) | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000006` | 플랫폼 수정 (이름·소개·주소·아이콘·노출) | TB_HOM_PLATFORM | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000007` | 노출 순서 변경 (수정 일시는 그대로 — 다른 직원의 편집과 부딪히지 않게) | TB_HOM_PLATFORM | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000008` | 플랫폼 삭제 (논리 삭제) | TB_HOM_PLATFORM | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000009` | (폐지 2027-01-01, D-65) 소속 영상 일괄 숨김 (플랫폼 삭제 시) | TB_HOM_VIDEO | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000010` | 삭제한 플랫폼 복원 (같은 이름으로 다시 등록) (2027-01-01 추가) | TB_HOM_PLATFORM | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000011` | 전체 플랫폼 순서 잠금 조회 (등록·순서 변경을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000012` | 이 플랫폼을 쓰는 프로젝트 수 (2027-01-01 추가) | TB_PRJ | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000013` | 로고 저장 파일 정보 갱신 (지우면 NULL) (2027-01-01 추가) | TB_HOM_PLATFORM | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000014` | QR 저장 파일 정보 갱신 (지우면 NULL) (2027-01-01 추가) | TB_HOM_PLATFORM | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000015` | 미리보기 이미지 파일 조회 (숨긴 플랫폼 포함) (2027-01-01 추가) | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_LST_510000_000016` | 수정 일시 조회 (저장한 뒤 화면이 이어서 고칠 수 있게) (2027-01-01 추가) | TB_HOM_PLATFORM | SELECT |
| `W_Dawon_HOM_PLT_DTL_510100` | `Query_W_Dawon_HOM_PLT_DTL_510100_000001` | 플랫폼 목록 (고르기용, 삭제 제외, 영상 수) | TB_HOM_VIDEO, TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000002` | 영상 목록 (숨김 포함, 순서) | TB_HOM_VIDEO, TB_USER | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000003` | 영상 중복 확인 (같은 플랫폼·영상 ID, 삭제 행 포함, FOR UPDATE) | TB_HOM_VIDEO | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000004` | 영상 등록 | TB_HOM_VIDEO | INSERT |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000005` | 영상 잠금 조회 (FOR UPDATE) | TB_HOM_VIDEO | SELECT |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000006` | 영상 수정 (제목·길이·노출) | TB_HOM_VIDEO | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000007` | 노출 순서 변경 (수정 일시는 그대로) | TB_HOM_VIDEO | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000008` | 영상 삭제 (논리 삭제) | TB_HOM_VIDEO | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000009` | 삭제한 영상 복원 (같은 영상 다시 등록) (2027-01-01 추가) | TB_HOM_VIDEO | UPDATE |
|  | `Query_W_Dawon_HOM_PLT_DTL_510100_000010` | 플랫폼 잠금 조회 (영상 등록·순서 변경을 한 줄로 세움, FOR UPDATE) (2027-01-01 추가) | TB_HOM_PLATFORM | SELECT |
| `W_Dawon_HOM_MYP_DSH_520000` | `Query_W_Dawon_HOM_MYP_DSH_520000_000001` | 공지 목록 (대상·게시 상태·제목, 페이징) | TB_HOM_NOTICE, TB_USER | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_520000_000002` | 공지 건수 | TB_HOM_NOTICE | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_520000_000003` | 공지 등록 | TB_HOM_NOTICE | INSERT |
|  | `Query_W_Dawon_HOM_MYP_DSH_520000_000004` | 공지 잠금 조회 (FOR UPDATE) | TB_HOM_NOTICE | SELECT |
|  | `Query_W_Dawon_HOM_MYP_DSH_520000_000005` | 공지 수정 | TB_HOM_NOTICE | UPDATE |
|  | `Query_W_Dawon_HOM_MYP_DSH_520000_000006` | 공지 삭제 (논리 삭제) | TB_HOM_NOTICE | UPDATE |
| `W_Dawon_HOM_STF_DSH_530000` | `Query_W_Dawon_HOM_STF_DSH_530000_000001` | 일자·결과별 집계 | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_530000_000002` | 실패·차단 사유별 건수 | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_530000_000003` | 반복 요청 출처 상위 20 (2건 이상, IP 해시 앞 8자리) | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_530000_000004` | 발송 목록 (페이징, 해시 미포함) | TB_HOM_SMS_LOG, TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_530000_000005` | 발송 건수 | TB_HOM_SMS_LOG | SELECT |
|  | `Query_W_Dawon_HOM_STF_DSH_530000_000006` | 플랫폼 목록 (검색 조건, 삭제 포함) (2027-01-01 추가) | TB_HOM_PLATFORM | SELECT |

- `TB_HOM_SMS_LOG` Query는 `MOBILE_HASH`·`REQ_IP_HASH`만 다루며, 관리자 Query는 해시를 응답하지 않습니다(IP 해시 앞 8자리 집계만).

### 6.15 회원 정보·사업자 정보 (20개, 2026-12-25, D-34)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_MBR_PRF_UPD_040000` | `Query_A_Dawon_MBR_PRF_UPD_040000_000001` | 내 정보 (이름·대화명·연락처 암호문·회원상세구분·사업자 항목·확인 상태·등록증) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_PRF_UPD_040000_000002` | 내 행 잠금 조회 (FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_PRF_UPD_040000_000003` | 대화명·회원상세구분·사업자 정보·확인 상태 갱신 | TB_USER | UPDATE |
|  | `Query_A_Dawon_MBR_PRF_UPD_040000_000004` | 사업자등록증 파일 정보 갱신 (사업자 회원이면 확인 대기) | TB_USER | UPDATE |
|  | `Query_A_Dawon_MBR_PRF_UPD_040000_000005` | 사업자등록증 파일 정보 지우기 | TB_USER | UPDATE |
|  | `Query_A_Dawon_MBR_PRF_UPD_040000_000006` | 직원 관리자 목록 (확인 요청 알림 대상) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_PRF_UPD_040000_000007` | 확인 요청 알림 등록 | TB_NOTICE_MSG | INSERT |
| `W_Dawon_MBR_PRF_UPD_040000` | `Query_W_Dawon_MBR_PRF_UPD_040000_000001` | 내 정보 (이름·대화명·연락처 암호문·회원상세구분·사업자 항목·확인 상태·등록증) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_UPD_040000_000002` | 내 행 잠금 조회 (FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_UPD_040000_000003` | 대화명·회원상세구분·사업자 정보·확인 상태 갱신 | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_PRF_UPD_040000_000004` | 사업자등록증 파일 정보 갱신 (사업자 회원이면 확인 대기) | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_PRF_UPD_040000_000005` | 사업자등록증 파일 정보 지우기 | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_PRF_UPD_040000_000006` | 직원 관리자 목록 (확인 요청 알림 대상) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_UPD_040000_000007` | 확인 요청 알림 등록 | TB_NOTICE_MSG | INSERT |
| `W_Dawon_MBR_PRF_UPD_540000` | `Query_W_Dawon_MBR_PRF_UPD_540000_000001` | 사업자 회원 목록 (확인 상태·구분·검색어, 확인 대기 먼저, 페이징) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_UPD_540000_000002` | 사업자 회원 건수 + 확인 대기 건수 | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_UPD_540000_000003` | 대상 회원 잠금 조회 (FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_UPD_540000_000004` | 확인·반려 (BIZ_VERIFY_STS_CD·BIZ_VERIFY_DT) | TB_USER | UPDATE |
|  | `Query_W_Dawon_MBR_PRF_UPD_540000_000005` | 대상 회원 알림 등록 (결과·사유) | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_MBR_PRF_UPD_540000_000006` | 사업자등록증 파일 정보 조회 | TB_USER | SELECT |

### 6.16 프로젝트 관리 (45개, 2027-01-01, D-50)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `W_Dawon_PRJ_INF_LST_010000` | `Query_W_Dawon_PRJ_INF_LST_010000_000001` | 프로젝트 목록 (최신 프롬프트 버전·상태, 시험 통과 수) | TB_PRJ_GATE, TB_PRJ, TB_PRJ_PROMPT, TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_INF_LST_010000_000002` | 프로젝트 건수 | TB_PRJ, TB_PRJ_PROMPT, TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_INF_LST_010000_000003` | 공통 코드 (이 화면이 쓰는 그룹) | TB_COMM_CODE_GRP, TB_COMM_CODE_DTL | SELECT |
| `W_Dawon_PRJ_INF_REG_010150` | `Query_W_Dawon_PRJ_INF_REG_010150_000001` | 공통 코드 (이 화면이 쓰는 그룹) | TB_COMM_CODE_GRP, TB_COMM_CODE_DTL | SELECT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000002` | 연결할 홈페이지 플랫폼 목록 | TB_HOM_PLATFORM | SELECT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000003` | 담당자로 고를 직원 목록 | TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000004` | 프로젝트 기본정보 (최신 프롬프트 상태) | TB_PRJ_PROMPT, TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000005` | Git 스코프 중복 확인 (삭제 포함) | TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000006` | 프로젝트 등록 | TB_PRJ | INSERT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000007` | 기본 우선순위 등록 | TB_PRJ_GATE | INSERT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000008` | 프롬프트 버전 1 초안 등록 | TB_PRJ_PROMPT | INSERT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000009` | 프로젝트 잠금 조회 (FOR UPDATE) | TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000010` | 최신 프롬프트 상태 | TB_PRJ_PROMPT | SELECT |
|  | `Query_W_Dawon_PRJ_INF_REG_010150_000011` | 기본정보 수정 (Git 스코프 제외, 버전 +1) | TB_PRJ | UPDATE |
| `W_Dawon_PRJ_AIP_WIZ_010100` | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000001` | 프로젝트 선택 목록 (종료 제외) | TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000002` | 공통 코드 (이 화면이 쓰는 그룹) | TB_COMM_CODE_GRP, TB_COMM_CODE_DTL | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000003` | 프로젝트 상세 (발주처는 있는지만) | TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000004` | 업무 분류 목록 | TB_PRJ_DOMAIN | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000005` | 우선순위·시험 상태 | TB_PRJ_GATE, TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000006` | 프롬프트 버전 목록 (본문 제외, 마지막 처리 사유) | TB_PRJ_APPR, TB_PRJ_PROMPT, TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000007` | 프로젝트 잠금 조회 (FOR UPDATE) | TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000008` | 개념·기술·인증 저장 (버전 +1) | TB_PRJ | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000009` | 업무 분류 비우기 (논리 삭제, 이어서 _000010 으로 다시 채움) | TB_PRJ_DOMAIN | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000010` | 업무 분류 저장 (같은 순서의 행은 다시 씀) | TB_PRJ_DOMAIN | INSERT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000011` | 우선순위 이름·통과 기준 저장 | TB_PRJ_GATE | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000012` | 최신 프롬프트 잠금 조회 (FOR UPDATE) | TB_PRJ_PROMPT | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000013` | 새 버전 초안 등록 (승인된 버전 다음) | TB_PRJ_PROMPT | INSERT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000014` | 초안 본문 갱신 (반려된 건은 다시 초안) | TB_PRJ_PROMPT | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000015` | 승인 요청 | TB_PRJ_PROMPT | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000016` | 승인 요청 취소 | TB_PRJ_PROMPT | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000017` | 승인 이력 등록 | TB_PRJ_APPR | INSERT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000018` | 승인할 수 있는 직원 관리자 (본인 제외) | TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000019` | 승인 요청 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000020` | 시험 결과 저장 | TB_PRJ_GATE | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000021` | 통과 표시 되돌리기 (통과 기준이 바뀌었거나 앞 순위가 통과가 아닐 때, 증빙은 남김) | TB_PRJ_GATE | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_WIZ_010100_000022` | 버전 본문 | TB_PRJ_PROMPT | SELECT |
| `W_Dawon_PRJ_AIP_APR_510100` | `Query_W_Dawon_PRJ_AIP_APR_510100_000001` | 승인 대상 목록 (초안 제외, 승인 요청 먼저) | TB_PRJ_PROMPT, TB_PRJ, TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000002` | 건수와 승인 대기 수 | TB_PRJ_PROMPT, TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000003` | 상세 (본문) | TB_PRJ_PROMPT, TB_PRJ, TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000004` | 처리 이력 | TB_PRJ_APPR, TB_USER | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000005` | 바로 앞 승인본 (달라진 줄 비교용) | TB_PRJ_PROMPT | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000006` | 처리 대상 잠금 조회 (FOR UPDATE) | TB_PRJ_PROMPT, TB_PRJ | SELECT |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000007` | 승인·반려 | TB_PRJ_PROMPT | UPDATE |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000008` | 승인 이력 등록 | TB_PRJ_APPR | INSERT |
|  | `Query_W_Dawon_PRJ_AIP_APR_510100_000009` | 요청자 알림 등록 | TB_NOTICE_MSG | INSERT |

### 6.17 공통 코드·메시지 관리, 알림함 (31개, 2027-01-01, D-60)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_MBR_NTC_LST_050000` | `Query_A_Dawon_MBR_NTC_LST_050000_000001` | 알림 목록 (본인, 최근 90일, 안 읽음·유형, 최신순, 페이징) | TB_NOTICE_MSG | SELECT |
|  | `Query_A_Dawon_MBR_NTC_LST_050000_000002` | 알림 건수 | TB_NOTICE_MSG | SELECT |
|  | `Query_A_Dawon_MBR_NTC_LST_050000_000003` | 안 읽은 알림 수 (종 모양 배지) | TB_NOTICE_MSG | SELECT |
|  | `Query_A_Dawon_MBR_NTC_LST_050000_000004` | 한 건 읽음 (본인) | TB_NOTICE_MSG | UPDATE |
|  | `Query_A_Dawon_MBR_NTC_LST_050000_000005` | 모두 읽음 (본인) | TB_NOTICE_MSG | UPDATE |
|  | `Query_A_Dawon_MBR_NTC_LST_050000_000006` | 내 알림인지 확인 | TB_NOTICE_MSG | SELECT |
| `W_Dawon_MBR_NTC_LST_050000` | `Query_W_Dawon_MBR_NTC_LST_050000_000001` | 알림 목록 (본인, 최근 90일, 안 읽음·유형, 최신순, 페이징) | TB_NOTICE_MSG | SELECT |
|  | `Query_W_Dawon_MBR_NTC_LST_050000_000002` | 알림 건수 | TB_NOTICE_MSG | SELECT |
|  | `Query_W_Dawon_MBR_NTC_LST_050000_000003` | 안 읽은 알림 수 (종 모양 배지) | TB_NOTICE_MSG | SELECT |
|  | `Query_W_Dawon_MBR_NTC_LST_050000_000004` | 한 건 읽음 (본인) | TB_NOTICE_MSG | UPDATE |
|  | `Query_W_Dawon_MBR_NTC_LST_050000_000005` | 모두 읽음 (본인) | TB_NOTICE_MSG | UPDATE |
|  | `Query_W_Dawon_MBR_NTC_LST_050000_000006` | 내 알림인지 확인 | TB_NOTICE_MSG | SELECT |
| `W_Dawon_MBR_NTC_LST_550000` | `Query_W_Dawon_MBR_NTC_LST_550000_000001` | 일자·유형별 발송·읽음 건수 (기간) | TB_NOTICE_MSG | SELECT |
|  | `Query_W_Dawon_MBR_NTC_LST_550000_000002` | 알림 발송 목록 (유형·읽음·기간, 내용 제외, 페이징) | TB_NOTICE_MSG, TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_NTC_LST_550000_000003` | 알림 발송 건수 | TB_NOTICE_MSG | SELECT |
| `W_Dawon_SYS_COD_MNG_540000` | `Query_W_Dawon_SYS_COD_MNG_540000_000001` | 코드 그룹 목록 (항목 수·사용 중지 수, 그룹·코드·이름 검색) | TB_COMM_CODE_GRP, TB_COMM_CODE_DTL | SELECT |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000002` | 그룹 한 건 | TB_COMM_CODE_GRP | SELECT |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000003` | 그룹의 항목 목록 (마지막 수정자) | TB_COMM_CODE_DTL, TB_COMM_CODE_GRP, TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000004` | 그룹 잠금 조회 (FOR UPDATE) | TB_COMM_CODE_GRP | SELECT |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000005` | 그룹의 항목 잠금 조회 (FOR UPDATE) | TB_COMM_CODE_DTL | SELECT |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000006` | 항목 이름·순서·사용 여부 수정 | TB_COMM_CODE_DTL | UPDATE |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000007` | 항목 추가 | TB_COMM_CODE_DTL | INSERT |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000008` | 다른 직원 관리자 목록 (변경 알림 대상) | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_COD_MNG_540000_000009` | 변경 알림 등록 | TB_NOTICE_MSG | INSERT |
| `W_Dawon_SYS_MSG_MNG_550000` | `Query_W_Dawon_SYS_MSG_MNG_550000_000001` | 메시지 목록 (대분류·구분·검색어, 페이징) | TB_MESSAGE_MASTER, TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_MSG_MNG_550000_000002` | 메시지 건수 | TB_MESSAGE_MASTER | SELECT |
|  | `Query_W_Dawon_SYS_MSG_MNG_550000_000003` | 등록된 대분류 목록 | TB_MESSAGE_MASTER | SELECT |
|  | `Query_W_Dawon_SYS_MSG_MNG_550000_000004` | 메시지 잠금 조회 (FOR UPDATE) | TB_MESSAGE_MASTER | SELECT |
|  | `Query_W_Dawon_SYS_MSG_MNG_550000_000005` | 문구 수정 | TB_MESSAGE_MASTER | UPDATE |
|  | `Query_W_Dawon_SYS_MSG_MNG_550000_000006` | 다른 직원 관리자 목록 (변경 알림 대상) | TB_USER | SELECT |
|  | `Query_W_Dawon_SYS_MSG_MNG_550000_000007` | 변경 알림 등록 | TB_NOTICE_MSG | INSERT |

### 6.18 약관 조회 (10개, 2027-01-01, D-61)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_HOM_TRM_LST_040000` | `Query_A_Dawon_HOM_TRM_LST_040000_000001` | 약관 버전 전체 (종류·버전·상태·시행일·원본 파일) | TB_TERMS | SELECT |
| `W_Dawon_HOM_TRM_LST_040000` | `Query_W_Dawon_HOM_TRM_LST_040000_000001` | 약관 버전 전체 (종류·버전·상태·시행일·원본 파일) | TB_TERMS | SELECT |
| `W_Dawon_HOM_TRM_LST_540000` | `Query_W_Dawon_HOM_TRM_LST_540000_000001` | 약관 버전 전체 (그 버전에 동의한 회원 수) | TB_USER_AGREE, TB_TERMS, TB_USER | SELECT |
|  | `Query_W_Dawon_HOM_TRM_LST_540000_000002` | 같은 종류의 버전 잠금 조회 (올리기·게시를 한 줄로 세움, FOR UPDATE) | TB_TERMS | SELECT |
|  | `Query_W_Dawon_HOM_TRM_LST_540000_000003` | 새 버전 초안 등록 | TB_TERMS | INSERT |
|  | `Query_W_Dawon_HOM_TRM_LST_540000_000004` | 게시 (시행일·파일 해시 확정) | TB_TERMS | UPDATE |
|  | `Query_W_Dawon_HOM_TRM_LST_540000_000005` | 다른 직원 관리자 목록 (변경 알림 대상) | TB_USER | SELECT |
|  | `Query_W_Dawon_HOM_TRM_LST_540000_000006` | 변경 알림 등록 | TB_NOTICE_MSG | INSERT |
|  | `Query_W_Dawon_HOM_TRM_LST_540000_000007` | 약관 한 건 (2027-01-01 추가) | TB_TERMS | SELECT |
|  | `Query_W_Dawon_HOM_TRM_LST_540000_000008` | 초안 파일을 바꾼 기록 (수정자·일시) (2027-01-01 추가) | TB_TERMS | UPDATE |

### 6.19 회원 탈퇴 (10개, 2027-01-01, D-70)

| BE ID | Query ID | 기능 | 대상 테이블 | 유형 |
|---|---|---|---|---|
| `A_Dawon_MBR_PRF_DEL_040100` | `Query_A_Dawon_MBR_PRF_DEL_040100_000001` | 본인 잠금 조회 (비밀번호 확인용, 응답에 넣지 않음, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_A_Dawon_MBR_PRF_DEL_040100_000002` | 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) | TB_USER | UPDATE |
| `W_Dawon_MBR_PRF_DEL_040100` | `Query_W_Dawon_MBR_PRF_DEL_040100_000001` | 본인 잠금 조회 (비밀번호 확인용, 응답에 넣지 않음, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_DEL_040100_000002` | 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) | TB_USER | UPDATE |
| `W_Dawon_MBR_PRF_DEL_540100` | `Query_W_Dawon_MBR_PRF_DEL_540100_000001` | 일자별 가입·본인 탈퇴·관리자 처리 수 | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_DEL_540100_000002` | 탈퇴 이유별 수 (본인 탈퇴) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_DEL_540100_000003` | 탈퇴 기록 (기간, 회원을 알아볼 정보 제외, 전체 건수, 페이징) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_DEL_540100_000004` | 탈퇴를 대신 처리할 회원 찾기 (이름 부분·이메일/휴대전화 해시 일치, 전체 건수, 페이징) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_DEL_540100_000005` | 관리자 본인 잠금 조회 (비밀번호 확인용, 응답에 넣지 않음, FOR UPDATE) | TB_USER | SELECT |
|  | `Query_W_Dawon_MBR_PRF_DEL_540100_000006` | 비밀번호 확인 실패 횟수·잠금 (로그인과 함께 셈, 5회면 10분) | TB_USER | UPDATE |

## 7. 집계

| 구분 | 화면(FE) | BE | Query |
|---|---|---|---|
| APP | 8 | 8 | 113 |
| WEB 일반 사용자 | 8 | 8 | 137 |
| WEB 관리자 | 8 | 8 | 73 |
| APP 확장 (`DLV` 12 · `TSK` 2) | 14 | 14 | 157 |
| WEB 일반 사용자 확장 | 14 | 14 | 224 |
| WEB 관리자 확장 | 14 | 14 | 80 |
| APP 회원·인증·친구 (`AUT` 4 · `MBR` 4) | 8 | 8 | 108 |
| WEB 일반 사용자 회원·인증·친구 | 8 | 8 | 115 |
| WEB 관리자 회원·인증·친구 | 8 | 8 | 48 |
| WEB 관리자 시스템 관리 (`SYS`) | 4 | 4 | 43 |
| APP 공간다원 홈페이지 (`HOM` 4) | 4 | 4 | 24 |
| WEB 일반 사용자 공간다원 홈페이지 | 4 | 4 | 25 |
| WEB 관리자 공간다원 홈페이지 | 4 | 4 | 38 |
| 회원 정보·사업자 정보 (`MBR_PRF` APP 1 · WEB 1 · 관리자 1, D-34) | 3 | 3 | 20 |
| 프로젝트 관리 (`PRJ` 직원 전용 3 · 관리자 1, D-50) | 4 | 4 | 45 |
| 공통 코드·메시지 관리, 알림함 (D-60) | 5 | 5 | 31 |
| 약관 조회 (D-61) | 3 | 3 | 10 |
| 회원 탈퇴 (D-70) | 3 | 3 | 10 |
| **합계** | **124** | **124** | **1301** |
| 그중 삭제(`DLV`, D-53) | 36 | 36 | 405 |
| **현재 쓰는 것** | **88** | **88** | **783** |

- iOS(D-72) 26개(FE·BE)와 Query 282개는 안드로이드와 같은 번호라 위 표에 넣지 않고 §11에 둡니다. 더하면 현재 쓰는 것은 **114개 화면**입니다.

## 8. 변경 이력

| 일자 | 변경 | 작성 |
|---|---|---|
| 2026-12-20 | 최초 작성 — APP 8개 화면, Query 37개 | Claude Code |
| 2026-12-20 | WEB 일반 사용자 8개(Query 37개), WEB 관리자 8개(Query 55개) 추가, 영역 구분(A안 Root +50) 규칙 추가 | Claude Code |
| 2026-12-20 | 배송 대분류 `DLV` 신설(12×3 = 36개), 팀 일정 `TSK` Root 03·04 추가(2×3 = 6개) — 총 42개 채번(MD 대기). 설계서 `docs/Design/` | Claude Code |
| 2026-12-20 | 확장 42개 거래별 MD 작성(상태 `설계`), Query 355개 채번(APP 140 · WEB 일반 사용자 140 · WEB 관리자 75), §5.4~5.7 API·§6.4~6.7 Query 목록 확정 | Claude Code |
| 2026-12-20 | 대분류 `AUT` 신설(가입·로그인·기기, 4×3 = 12개), `MBR` Root 02 초대·03 친구(3×3 = 9개) — 21개 채번(MD 대기), §2·§3·§4.7~4.9·§5.8 추가. 설계서 `docs/Design/10·11` | Claude Code |
| 2026-12-20 | 회원·인증·친구 21개 거래별 MD 작성(상태 `설계`), Query 214개 채번(APP 87 · WEB 일반 사용자 87 · WEB 관리자 40), §5.8~5.10 API·§6.8~6.10 Query 목록 확정 | Claude Code |
| 2026-12-20 | 후속 수정 F-07~F-13: 기존 44개 거래별 MD 수정(Query 46개 추가·3개 폐지·설명 변경), 신규 `*_MBR_INV_LST_020100`·`W_MeerKat_MBR_INV_LST_520100`(받은 초대·소속 수락, Query 35개), 신규 API 7개, 합계 Query 779개 | Claude Code |
| 2026-12-20 | 후속 수정 F-14: 소속 수락 조건 보완 — 거래별 MD 18개, Query 23개 설명 변경(신규·폐지 없음, 합계 779개 유지) | Claude Code |
| 2026-12-20 | 후속 수정 F-01~F-06: 거래별 MD 13개 수정(Query 62개 추가·설명 변경), 신규 API 20개(대화방 메인 8×2, 상태 등록 2×2), `TB_TASK_FILE` → `TB_COMM_FILE`, 합계 Query 841개 | Claude Code |
| 2026-12-21 | 대분류 `SYS` 신설 — 관리자 전용 3개(회원 구분별 화면 권한·회원별 권한 예외·사이트·키 관리, MD 작성, Query 29개), 대분류 `HOM` 신설 — 공간다원 홈페이지 4×3 = 12개 채번(MD 대기), 후속 수정 F-15(로그인 회원 구분·허용 화면, 회원 구분 변경 API, Query 4개 추가), 합계 FE/BE 105개·Query 874개 | Claude Code |
| 2026-12-21 | 공간다원 홈페이지 `HOM` 12개 거래별 MD 작성(상태 `설계`, D-25), API §5.12~5.14, Query 74개(APP 23 · WEB 일반 사용자 23 · WEB 관리자 28), 합계 Query 948개 | Claude Code |
| 2026-12-21 | ID 채번 체계 변경(D-26): FE ID를 `{A\|W}_{Dawon\|MeerKat}_대_중_소_일련번호`로 바꾸고 105개 재채번(일련번호 유지, Dawon 27 · MeerKat 78), BE·Route·Service·Query ID 동일 규칙 변경, API·화면 URL에 제품(`dawon`·`meerkat`) 추가, 거래별 MD를 `docs/{App\|Web}/{Dawon\|MeerKat}/`로 이동, 옛 ID → 새 ID 대응표 §9 (FE/BE 105개·Query 948개 유지) | Claude Code |
| 2026-12-21 | `W_Dawon_HOM_PLT_LST_010000` Backend 개발: 로고·QR 이미지 API 2개(`/logo`·`/qr`) 추가, Query `_000008` 신규 채번, 합계 Query 949개 | Claude Code |
| 2026-12-23 | `W_Dawon_AUT_LGN_DTL_020000` Frontend(로그인 모달)·Backend 개발 완료 (API 3개, Query `_000001`~`_000012` 구현, 신규 채번 없음, 합계 Query 950개 유지) | Claude Code |
| 2026-12-23 | `W_Dawon_AUT_SGN_REG_010000` Backend 개발 완료(이메일 중복 확인·초대 코드 확인·가입, Query `_000006`~`_000019` 구현, 신규 채번 없음, 합계 Query 950개 유지) | Claude Code |
| 2026-12-23 | `W_Dawon_AUT_SGN_REG_010000` Backend 일부 개발(인증번호 발송·확인, 알리고): Query `_000020` 인증번호 무효화 신규 채번, `_000004` 설명 보정, 합계 Query 950개 | Claude Code |
| 2026-12-25 | `W_Dawon_HOM_STF_DSH_030000` Frontend(사이드바형 직원 전용 홈)·Backend 개발 완료 (API 1개, Query `_000001`~`_000005` 구현, 공통 인프라 `requirePgmAuth` 추가, 신규 채번 없음, 합계 Query 950개 유지) | Claude Code |
| 2026-12-25 | `W_Dawon_AUT_LGN_DTL_020000` 로그인 후 이동 수정: 공간다원 직원(`STAFF`)은 직원 전용 홈 `W_Dawon_HOM_STF_DSH_030000`으로 (Frontend만, 신규 채번 없음, 합계 Query 950개 유지) | Claude Code |
| 2026-12-25 | 직원 등록·권한 화면 개발: `W_Dawon_SYS_PGM_MNG_510000`(회원 구분별 화면 권한)·`W_Dawon_SYS_PGM_MNG_510100`(회원별 권한 예외) FE·BE 완료, `W_Dawon_MBR_GRP_REG_510100` 회원 탭(직원 등록·관리자 지정·상태 변경) FE·BE 완료(그룹 탭은 다음 단계). 회원 검색 API 1개·Query `_000012`·`_000013` 신규 채번, 공통 인프라 `requireAdmin`·마스킹·사유 모달·페이지네이션·권한 칩, 합계 Query 952개 | Claude Code |
| 2026-12-25 | `W_Dawon_MBR_GRP_LST_510000`(전체 그룹·회원 관리 목록) FE·BE 개발 완료 (API 4개, Query `_000001`~`_000006` 구현, 회원ID 화면 미표시, 하위 화면 `W_Dawon_MBR_GRP_REG_510100`으로 선택 회원 전달, 신규 채번 없음, 합계 Query 952개 유지) | Claude Code |
| 2026-12-25 | `W_Dawon_MBR_GRP_REG_510100` 그룹 탭(일괄 가입 요청·그룹 정보 수정) FE·BE 개발 완료 — 화면 전체 개발완료. 그룹 조회 API 1개 추가, Query `_000001`·`_000003`·`_000004`·`_000007`·`_000008` 구현, 공통 `idGenerator` 그룹ID 규칙·`crypto.js` `maskName`, 신규 채번 없음, 합계 Query 952개 유지 | Claude Code |
| 2026-12-25 | `W_Dawon_MBR_INV_LST_020100`(받은 초대·소속 수락) FE·BE 개발 완료 — API 3개, Query `_000001`~`_000014` 구현, 공통 `idGenerator` 메시지ID(`TB_CHAT_MSG` `M`+12) 규칙, 헤더·직원 상단 바 "받은 초대" 링크. 소켓 발신은 소켓 서버 구현 때, 신규 채번 없음, 합계 Query 952개 유지 | Claude Code |
| 2026-12-25 | 공간톡 심볼 관리(D-31): `W_Dawon_SYS_SYM_MNG_530000` 신규 채번(`SYS` Root 53, 중분류 `SYM`)·거래별 MD·FE·BE 개발 완료 — API 6개, Query 10개, 테이블 `TB_SYMBOL`, 공통 인프라 공개 경로 `/api/common/dawon/symbol/{SYMBOL_CD}`(`common/symbol.js`). 합계 FE/BE 106개·Query 962개 | Claude Code |
| 2026-12-25 | 직원 상담방·대화명(D-32)·대화 1단계(F-16): `W_Dawon_CHT_ROM_LST_010000`·`W_Dawon_CHT_ROM_REG_010100`(개발완료)·`W_Dawon_CHT_ROM_DTL_020000`(1단계: 메시지·읽음·대화명·나가기, 배송·할 일·파일은 다음 단계) FE·BE 개발 — 신규 API 5개(후보·직원 회원 검색·읽음·대화명·나가기), Query 9개 신규(REG `_000008`~`_000011`, DTL `_000032`~`_000036`), 공통 인프라 소켓 서버·클라이언트. 신규 화면 채번 없음(직원은 일반 영역 화면을 직원 레이아웃에서 씀). 합계 Query 971개 | Claude Code |
| 2026-12-25 | 대화방 2단계 배송(D-33·F-17): `W_Dawon_CHT_ROM_DTL_020000` 약속어 자동 감지·확인 카드·확정 등록·반품·3개월 취소·요약어/별칭 관리·직원 상담방 업체 연결 — 신규 API 9개(`/dlv/info`·`/dlv/company`·`/dlv/cards`·`/dlv/cancel-search`·`/dlv/cancel`·`/dlv/keywords`(목록·추가·삭제)·`/dlv/aliases`(목록·추가·삭제)), 설계 API 3개(`/dlv`·`/dlv/reject`·`GET /dlv`) 구현, Query `_000012`~`_000026`·`_000028` 구현·`_000037`~`_000050` 14개 신규, 공통 인프라 `common/dlv/promiseParser.js`. 신규 화면 채번 없음. 합계 Query 985개 | Claude Code |
| 2026-12-25 | 당일 배송·중복 요청·사업자 회원(D-34·F-18): 신규 채번 `A_Dawon_MBR_PRF_UPD_040000`(MD만)·`W_Dawon_MBR_PRF_UPD_040000`·`W_Dawon_MBR_PRF_UPD_540000`(개발 완료, 중분류 `PRF`, API 7개, Query 20개), `W_Dawon_CHT_ROM_DTL_020000` 당일만 등록·요청한 쪽·중복 경고(같은 건/추가)·동시 처리 재시도·취소 상세·당일 기본 조회·대화/주문 입력 구분·방 이름 변경(API 2개, Query `_000051`~`_000057` 신규), `TB_USER` 사업자 컬럼 12개·`TB_DLV_REQ.REQ_SIDE_CD`·`CONFIRM_SIDE_DT`, 공통 코드 3그룹, 공통 인프라 `common/ai/bizDocParser.js`. 합계 FE/BE 109개·Query 1012개 | Claude Code |
| 2026-12-25 | D-34 보완: `W_Dawon_CHT_ROM_DTL_020000` 배송 취소는 배송일자 당일 이후 요청만(3개월 취소 폐지), 취소·반품 조회 구분 `modeCd`(반품 대상은 오늘~3개월 전 배송 완료 건), 반품 원 배송 3개월 제한. 신규 채번 없음, 합계 Query 1012개 유지 | Claude Code |
| 2026-12-25 | D-34 보완 2: `W_Dawon_CHT_ROM_DTL_020000` 배송 등록은 대화방 참여자 모두 사업자등록증·직원 확인일 때만, 약속어 출발·도착은 참여자 대화방 별명으로 찾고 `TB_DLV_REQ.FROM_USER_ID`·`TO_USER_ID`에 회원ID 저장. Query `_000058` 신규 채번·`_000021` 변경, 합계 Query 1013개 | Claude Code |
| 2026-12-26 | `W_Dawon_DLV_CMP_REG_070000`(배송업체 개설·설정) FE·BE 개발 완료(D-35) — API 11개(`/check` 폐지, `/room` 신규), Query `_000001`~`_000021` 구현·`_000022`~`_000024` 신규, 공통 인프라 `requireCompanyRole`·업체/권역 채번. 신규 화면 채번 없음, 합계 Query 1016개 | Claude Code |
| 2026-12-26 | `W_Dawon_DLV_CMP_REG_570000`(배송업체 승인·정지 관리) FE·BE 개발 완료(D-36) — API 3개, Query `_000001`~`_000007` 구현·`_000008` 신규. `W_Dawon_DLV_CMP_REG_070000`에 보완 요청·정지 사유 표시. 신규 화면 채번 없음, 합계 Query 1017개 | Claude Code |
| 2026-12-26 | `W_Dawon_DLV_DRV_LST_020000`(기사 목록)·`W_Dawon_DLV_DRV_REG_020100`(기사 등록) FE·BE 개발 완료(D-37) — API 6개(`/companies` 신규), Query 9개 구현·4개 신규(LST `_000003`, REG `_000008`~`_000010`). `W_Dawon_DLV_CMP_REG_070000`에 기사 관리 버튼. 신규 화면 채번 없음, 합계 Query 1021개 | Claude Code |
| 2026-12-26 | `W_Dawon_DLV_PRT_LST_010000`(거래처 목록)·`W_Dawon_DLV_PRT_REG_010100`(거래처 등록) FE·BE 개발 완료(D-38) — API 10개(`/companies` 신규, `/check` 폐지), Query 20개 구현·6개 신규(LST `_000004`, REG `_000018`~`_000022`). `W_Dawon_DLV_CMP_REG_070000`에 거래처 방 퇴장(`_000025` 신규)·거래처 관리 버튼. 신규 화면 채번 없음, 합계 Query 1028개 | Claude Code |
| 2026-12-26 | `W_Dawon_DLV_REQ_REG_030100`(배송·반품 요청 등록) FE·BE 개발 완료(D-39) — API 6개(`/companies`·`/recent` 신규), Query 16개 구현·8개 신규(`_000019`~`_000026`), `_000012` 보류·`_000015` 폐지. 헤더와 `W_Dawon_DLV_CMP_REG_070000`에 배송 요청 메뉴. 신규 화면 채번 없음, 합계 Query 1036개 | Claude Code |
| 2026-12-26 | `W_Dawon_DLV_REQ_LST_030000`(배송 요청 통합 목록) FE·BE 개발 완료(D-40) — API 5개(`/companies`·`/detail` 신규), Query 9개 구현·4개 신규(`_000012`~`_000015`), `_000003`·`_000011` 폐지. 신규 화면 채번 없음, 합계 Query 1040개 | Claude Code |
| 2026-12-26 | 배송 화면 5개 FE·BE 개발 완료: `W_Dawon_DLV_GRP_MNG_040000`(묶음·배차, D-41)·`W_Dawon_DLV_WRK_LST_060000`·`W_Dawon_DLV_WRK_REG_060100`(기사 배차·수거·배송 확인, D-42)·`W_Dawon_DLV_REQ_DTL_030200`(상세·취소, D-43)·`W_Dawon_DLV_STS_DSH_050000`(당일 현황, D-44). Query 19개 신규(040000 5 · 060000 3 · 060100 3 · 030200 6 · 050000 1 · 030100 1), `/release` 폐지·`/presign` 보류. 신규 화면 채번 없음, 합계 Query 1059개 | Claude Code |
| 2026-12-27 | 매입·조회(D-45), 배송 담당·담당 권역·관리자 지정(D-46), 증빙 사진(D-47), 최종 배송지 기준 좌표 분배(D-48), 푸시·문자 전달(D-49) FE·BE 개발 완료 — API 8개 신규(`/inquiry`·`/waiting`·`/confirm`·`/file`·`/noti`·`/push` 2·`/promote`), `/presign` 폐지, Query 25개 신규(대화방 3 · 030100 5 · 030200 3 · 040000 2 · 060000 3 · 060100 1 · 070000 3 · 020100 5). 신규 화면 채번 없음, 합계 Query 1084개 | Claude Code |
| 2027-01-01 | 프로젝트 관리(D-50~D-52): 대분류 `PRJ` 신설, `W_Dawon_PRJ_INF_LST_010000`·`W_Dawon_PRJ_INF_REG_010150`·`W_Dawon_PRJ_AIP_WIZ_010100`·`W_Dawon_PRJ_AIP_APR_510100` FE·BE 개발 완료 — API 15개, Query 45개, 공통 인프라 `common/message.js`·`common/prj/`, 단위 시험 9건. 합계 FE/BE 113개·Query 1129개 | Claude Code |
| 2027-01-01 | 배송 분리(D-53): 대분류 `DLV` 36개를 `삭제`로 변경, `W_Dawon_CHT_ROM_DTL_020000` 배송 API 15개·Query 40개와 `W_Dawon_MBR_INV_LST_020100` Query 9개 폐지. 보관본 git 태그 `delivery-split-base`. 신규 채번 없음, 누적 FE/BE 113개·Query 1129개 (현재 쓰는 것 77개·672개) | Claude Code |
| 2027-01-01 | `W_Dawon_PRJ_AIP_WIZ_010100` 배치를 요청서에 맞춤(D-54, Frontend만). 신규 채번 없음, Query 1129개 유지 | Claude Code |
| 2027-01-01 | 공통 코드·메시지 관리, 알림함(D-60): `W_Dawon_SYS_COD_MNG_540000`·`W_Dawon_SYS_MSG_MNG_550000`·`W_Dawon_MBR_NTC_LST_050000` FE·BE 개발 완료, `A_Dawon_MBR_NTC_LST_050000`·`W_Dawon_MBR_NTC_LST_550000` 명세 작성 — API 15개, Query 31개 신규. 알림을 저장하던 BE 9개에 실시간 발신 추가. 합계 FE/BE 118개·Query 1160개 (현재 쓰는 것 82개·703개) | Claude Code |
| 2027-01-01 | 약관 조회·회원 가입 연결(D-61): `W_Dawon_HOM_TRM_LST_040000` FE·BE 개발 완료, `A_Dawon_HOM_TRM_LST_040000`·`W_Dawon_HOM_TRM_LST_540000` 명세 작성, `W_Dawon_AUT_SGN_REG_010000` API 2개·Query `_000021` 추가. 합계 FE/BE 121개·Query 1169개 (현재 쓰는 것 85개·712개) | Claude Code |
| 2027-01-01 | 로그인 단계(D-62): `W_Dawon_AUT_LGN_UPD_020100`·`W_Dawon_AUT_DEV_LST_030000` FE·BE 개발 완료 (API 8개, Query `_000019`~`_000021` 신규), 즉시 로그아웃(`auth:logout`), 기록 자동 삭제 배치. 신규 화면 채번 없음, 합계 FE/BE 121개·Query 1172개 (현재 쓰는 것 85개·715개) | Claude Code |
| 2027-01-01 | 일정등록 단계(D-63): `W_Dawon_TSK_SHR_REG_010000`·`W_Dawon_TSK_STS_REG_010200`·`W_Dawon_TSK_TEM_REG_030000`·`W_Dawon_TSK_CAL_LST_040000`·`W_Dawon_TSK_STS_DSH_020000` FE·BE 개발 완료, `W_Dawon_CHT_ROM_DTL_020000` 할 일 탭·업무 카드·일정 연결. API 4개 신규·3개 폐지, Query 23개 신규·3개 폐지. 신규 화면 채번 없음, 합계 FE/BE 121개·Query 1195개 (현재 쓰는 것 85개·735개) | Claude Code |
| 2027-01-01 | 친구·그룹 단계(D-64): `W_Dawon_MBR_FRD_LST_030000`·`W_Dawon_MBR_FRD_REG_030100`·`W_Dawon_MBR_GRP_LST_010000`·`W_Dawon_MBR_GRP_REG_010100`·`W_Dawon_MBR_INV_REG_020000` FE·BE 개발 완료, 대화방·대화방 개설·회원 가입·받은 초대 연결. API 10개 신규·1개 폐지·1개 보류, Query 17개 신규·5개 폐지·1개 보류. 신규 화면 채번 없음, 합계 FE/BE 121개·Query 1212개 (현재 쓰는 것 85개·747개) | Claude Code |

| 2027-01-01 | 홈페이지 단계(D-65): `W_Dawon_HOM_MYP_DSH_020000`·`W_Dawon_HOM_PLT_DTL_010100`·`W_Dawon_HOM_PLT_LST_510000`·`W_Dawon_HOM_PLT_DTL_510100`·`W_Dawon_HOM_MYP_DSH_520000`·`W_Dawon_HOM_STF_DSH_530000` FE·BE 개발 완료, 공간다원 홈·직원 전용 홈·로그인 연결. API 3개 신규·2개 폐지·1개 보류와 공통 이미지 경로 1개, Query 11개 신규·2개 폐지·3개 보류. 신규 화면 채번 없음, 합계 FE/BE 121개·Query 1223개 (현재 쓰는 것 85개·756개) | Claude Code |

| 2027-01-01 | 관리자 운영 7-1(D-66): `W_Dawon_HOM_TRM_LST_540000`·`W_Dawon_SYS_SIT_MNG_520000`·`W_Dawon_AUT_SGN_REG_510000`·`W_Dawon_AUT_LGN_DTL_520000`·`W_Dawon_AUT_LGN_UPD_520100`·`W_Dawon_AUT_DEV_LST_530000`·`W_Dawon_MBR_NTC_LST_550000` FE·BE 개발 완료, 사이트 키 암호화·만료 알림 배치. API 3개 신규·1개 폐지, Query 6개 신규. 신규 화면 채번 없음, 합계 FE/BE 121개·Query 1229개 (현재 쓰는 것 85개·762개) | Claude Code |

| 2027-01-01 | 관리자 운영 7-2(D-67): `W_Dawon_CHT_ROM_LST_510000`·`W_Dawon_CHT_ROM_REG_510100`·`W_Dawon_CHT_ROM_DTL_520000`·`W_Dawon_TSK_SHR_REG_510000`·`W_Dawon_TSK_STS_REG_510200`·`W_Dawon_TSK_STS_DSH_520000`·`W_Dawon_TSK_TEM_REG_530000`·`W_Dawon_TSK_CAL_LST_540000` FE·BE 개발 완료, `W_Dawon_CHT_ROM_DTL_020000`에 관리자 표시. API 1개 신규, Query 10개 신규·2개 폐지. 신규 화면 채번 없음, 합계 FE/BE 121개·Query 1239개 (현재 쓰는 것 85개·770개) | Claude Code |

| 2027-01-01 | 관리자 운영 7-3(D-68): `W_Dawon_MBR_INV_REG_520000`·`W_Dawon_MBR_INV_LST_520100`·`W_Dawon_MBR_FRD_LST_530000`·`W_Dawon_MBR_FRD_REG_530100` FE·BE 개발 완료 — WEB 관리자 화면 모두 완료. `W_Dawon_MBR_GRP_REG_010100` 그룹 초대 제한, `W_Dawon_MBR_FRD_LST_030000` 신고 접수 알림. Query 2개 신규·2개 폐지. 신규 화면 채번 없음, 합계 FE/BE 121개·Query 1241개 (현재 쓰는 것 85개·770개) | Claude Code |
| 2027-01-01 | 회원 탈퇴(D-70): `W_Dawon_MBR_PRF_DEL_040100`·`W_Dawon_MBR_PRF_DEL_540100` FE·BE 개발 완료, `A_Dawon_MBR_PRF_DEL_040100` 명세 작성 — API 9개, Query 10개, 공통 `common/mbr/withdraw.js`. 합계 FE/BE 124개·Query 1251개 (현재 쓰는 것 88개·780개) | Claude Code |
| 2027-01-01 | 앱 분리(D-72): 안드로이드(`A_`)와 iOS(`I_`)로 나누고 iOS 26개 신규 채번(§11), 앱 API 주소 `/api/app/` → `/api/android/`, REST API ID 추가. 안드로이드 인증·약관 5개 화면 FE·BE 개발 완료 | Claude Code |
| 2027-01-02 | 안드로이드 9-2단계(D-72): 친구·그룹·초대·대화 9개 화면 FE·BE 개발 완료, 9개의 API·Query 목록을 구현에 맞춤. 신규 화면 채번 없음, 합계 FE/BE 124개·Query 1279개 (현재 쓰는 것 88개·771개) | Claude Code |
| 2027-01-02 | 안드로이드 9-3단계(D-72): 일정·업무·달력 5개 화면 FE·BE 개발 완료, 5개의 API·Query 목록을 구현에 맞춤. 신규 화면 채번 없음, 합계 FE/BE 124개·Query 1300개 (현재 쓰는 것 88개·789개) | Claude Code |
| 2027-01-02 | 안드로이드 9-4단계(D-72): 홈·알림·내 정보·탈퇴 7개 화면 FE·BE 개발 완료(안드로이드 화면 26개 모두 완료), 7개의 API·Query 목록을 구현에 맞춤. 신규 화면 채번 없음, 합계 FE/BE 124개·Query 1301개 (현재 쓰는 것 88개·783개) | Claude Code |
| 2027-01-02 | iOS 9-5단계(D-72): iOS 26개 화면 FE·BE 개발 완료(§11). 안드로이드와 API·Query가 같음. 신규 화면 채번 없음, 합계 FE/BE 124개·Query 1301개 (현재 쓰는 것 88개·783개, iOS 포함 114개 화면) | Claude Code |

| 2026-12-21 | 공간다원 단일 제품·공간톡 통합(D-29): `_MeerKat_` 78개를 `_Dawon_`으로 재채번(대분류·일련번호 유지, 대응표 §10), API·화면 URL 제품 `dawon` 하나, 거래별 MD를 `docs/{App\|Web}/Dawon/`으로 이동, 영역 `STAFF` 추가(직원 전용 홈 2개), 직원 전용 목록 §4.14 (FE/BE 105개·Query 949개 유지) | Claude Code |

## 9. 옛 ID → 새 ID 대응표 (2026-12-21, 결정 D-26)

> **기록용**: 이 표의 `_MeerKat_` 새 ID 78개는 같은 날 D-29로 다시 `_Dawon_`이 되었습니다(§10). 거래별 MD 폴더 `docs/{App|Web}/MeerKat/`도 `Dawon/`으로 합쳐졌습니다.
>
> 2026-12-21 FE ID 채번 체계를 `{APP|WEB}_대_중_소_일련번호`에서 `{A|W}_{Dawon|MeerKat}_대_중_소_일련번호`로 바꾸면서 기존 105개를 다시 채번했습니다. 일련번호는 그대로이고, BE·Route·Service·Query ID는 FE ID를 그대로 품으므로 같은 규칙으로 바뀝니다(예: `Query_APP_CHT_ROM_LST_010000_000001` → `Query_A_MeerKat_CHT_ROM_LST_010000_000001`). 옛 ID는 다시 쓰지 않습니다.

| No | 옛 ID | 새 ID | 화면명 | 거래별 MD 폴더 |
|---|---|---|---|---|
| 1 | `APP_AUT_DEV_LST_030000` | `A_Dawon_AUT_DEV_LST_030000` | 로그인 기기 관리 | `docs/App/Dawon/` |
| 2 | `APP_AUT_LGN_DTL_020000` | `A_Dawon_AUT_LGN_DTL_020000` | 로그인 | `docs/App/Dawon/` |
| 3 | `APP_AUT_LGN_UPD_020100` | `A_Dawon_AUT_LGN_UPD_020100` | 이메일 찾기·비밀번호 변경 | `docs/App/Dawon/` |
| 4 | `APP_AUT_SGN_REG_010000` | `A_Dawon_AUT_SGN_REG_010000` | 회원 가입 | `docs/App/Dawon/` |
| 5 | `APP_HOM_MYP_DSH_020000` | `A_Dawon_HOM_MYP_DSH_020000` | 회원 홈 | `docs/App/Dawon/` |
| 6 | `APP_HOM_PLT_DTL_010100` | `A_Dawon_HOM_PLT_DTL_010100` | 플랫폼 상세 | `docs/App/Dawon/` |
| 7 | `APP_HOM_PLT_LST_010000` | `A_Dawon_HOM_PLT_LST_010000` | 공간다원 홈 | `docs/App/Dawon/` |
| 8 | `APP_HOM_STF_DSH_030000` | `A_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | `docs/App/Dawon/` |
| 9 | `APP_CHT_ROM_DTL_020000` | `A_MeerKat_CHT_ROM_DTL_020000` | 실시간 대화방 메인 | `docs/App/MeerKat/` |
| 10 | `APP_CHT_ROM_LST_010000` | `A_MeerKat_CHT_ROM_LST_010000` | 대화방 목록 | `docs/App/MeerKat/` |
| 11 | `APP_CHT_ROM_REG_010100` | `A_MeerKat_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 | `docs/App/MeerKat/` |
| 12 | `APP_DLV_CMP_REG_070000` | `A_MeerKat_DLV_CMP_REG_070000` | 배송업체 개설·설정 | `docs/App/MeerKat/` |
| 13 | `APP_DLV_DRV_LST_020000` | `A_MeerKat_DLV_DRV_LST_020000` | 기사 목록 | `docs/App/MeerKat/` |
| 14 | `APP_DLV_DRV_REG_020100` | `A_MeerKat_DLV_DRV_REG_020100` | 기사 등록 | `docs/App/MeerKat/` |
| 15 | `APP_DLV_GRP_MNG_040000` | `A_MeerKat_DLV_GRP_MNG_040000` | 배송 묶음 조정·기사 배정 | `docs/App/MeerKat/` |
| 16 | `APP_DLV_PRT_LST_010000` | `A_MeerKat_DLV_PRT_LST_010000` | 거래처 목록 | `docs/App/MeerKat/` |
| 17 | `APP_DLV_PRT_REG_010100` | `A_MeerKat_DLV_PRT_REG_010100` | 거래처 등록 | `docs/App/MeerKat/` |
| 18 | `APP_DLV_REQ_DTL_030200` | `A_MeerKat_DLV_REQ_DTL_030200` | 배송 요청 상세·취소 | `docs/App/MeerKat/` |
| 19 | `APP_DLV_REQ_LST_030000` | `A_MeerKat_DLV_REQ_LST_030000` | 배송 요청 통합 목록 | `docs/App/MeerKat/` |
| 20 | `APP_DLV_REQ_REG_030100` | `A_MeerKat_DLV_REQ_REG_030100` | 배송·반품 요청 등록 | `docs/App/MeerKat/` |
| 21 | `APP_DLV_STS_DSH_050000` | `A_MeerKat_DLV_STS_DSH_050000` | 당일 실시간 배송 현황 | `docs/App/MeerKat/` |
| 22 | `APP_DLV_WRK_LST_060000` | `A_MeerKat_DLV_WRK_LST_060000` | 기사 배차 목록 | `docs/App/MeerKat/` |
| 23 | `APP_DLV_WRK_REG_060100` | `A_MeerKat_DLV_WRK_REG_060100` | 수거·배송 확인 등록 | `docs/App/MeerKat/` |
| 24 | `APP_MBR_FRD_LST_030000` | `A_MeerKat_MBR_FRD_LST_030000` | 친구 목록 | `docs/App/MeerKat/` |
| 25 | `APP_MBR_FRD_REG_030100` | `A_MeerKat_MBR_FRD_REG_030100` | 친구 찾기·요청 | `docs/App/MeerKat/` |
| 26 | `APP_MBR_GRP_LST_010000` | `A_MeerKat_MBR_GRP_LST_010000` | 회원 그룹 목록 | `docs/App/MeerKat/` |
| 27 | `APP_MBR_GRP_REG_010100` | `A_MeerKat_MBR_GRP_REG_010100` | 회원 및 그룹 등록 | `docs/App/MeerKat/` |
| 28 | `APP_MBR_INV_LST_020100` | `A_MeerKat_MBR_INV_LST_020100` | 받은 초대·소속 수락 | `docs/App/MeerKat/` |
| 29 | `APP_MBR_INV_REG_020000` | `A_MeerKat_MBR_INV_REG_020000` | 회원 초대 | `docs/App/MeerKat/` |
| 30 | `APP_TSK_CAL_LST_040000` | `A_MeerKat_TSK_CAL_LST_040000` | 팀 일정 달력 | `docs/App/MeerKat/` |
| 31 | `APP_TSK_SHR_REG_010000` | `A_MeerKat_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 | `docs/App/MeerKat/` |
| 32 | `APP_TSK_STS_DSH_020000` | `A_MeerKat_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 | `docs/App/MeerKat/` |
| 33 | `APP_TSK_STS_REG_010200` | `A_MeerKat_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 | `docs/App/MeerKat/` |
| 34 | `APP_TSK_TEM_REG_030000` | `A_MeerKat_TSK_TEM_REG_030000` | 대화방 팀 등록 | `docs/App/MeerKat/` |
| 35 | `WEB_AUT_DEV_LST_030000` | `W_Dawon_AUT_DEV_LST_030000` | 로그인 기기 관리 | `docs/Web/Dawon/` |
| 36 | `WEB_AUT_DEV_LST_530000` | `W_Dawon_AUT_DEV_LST_530000` | 회원 기기 조회·강제 로그아웃 | `docs/Web/Dawon/` |
| 37 | `WEB_AUT_LGN_DTL_020000` | `W_Dawon_AUT_LGN_DTL_020000` | 로그인 | `docs/Web/Dawon/` |
| 38 | `WEB_AUT_LGN_DTL_520000` | `W_Dawon_AUT_LGN_DTL_520000` | 로그인 이력 조회·잠금 해제 | `docs/Web/Dawon/` |
| 39 | `WEB_AUT_LGN_UPD_020100` | `W_Dawon_AUT_LGN_UPD_020100` | 이메일 찾기·비밀번호 변경 | `docs/Web/Dawon/` |
| 40 | `WEB_AUT_LGN_UPD_520100` | `W_Dawon_AUT_LGN_UPD_520100` | 비밀번호 변경 이력 조회 | `docs/Web/Dawon/` |
| 41 | `WEB_AUT_SGN_REG_010000` | `W_Dawon_AUT_SGN_REG_010000` | 회원 가입 | `docs/Web/Dawon/` |
| 42 | `WEB_AUT_SGN_REG_510000` | `W_Dawon_AUT_SGN_REG_510000` | 가입·인증 현황 | `docs/Web/Dawon/` |
| 43 | `WEB_HOM_MYP_DSH_020000` | `W_Dawon_HOM_MYP_DSH_020000` | 회원 홈 | `docs/Web/Dawon/` |
| 44 | `WEB_HOM_MYP_DSH_520000` | `W_Dawon_HOM_MYP_DSH_520000` | 홈페이지 공지 관리 | `docs/Web/Dawon/` |
| 45 | `WEB_HOM_PLT_DTL_010100` | `W_Dawon_HOM_PLT_DTL_010100` | 플랫폼 상세 | `docs/Web/Dawon/` |
| 46 | `WEB_HOM_PLT_DTL_510100` | `W_Dawon_HOM_PLT_DTL_510100` | 플랫폼 영상 관리 | `docs/Web/Dawon/` |
| 47 | `WEB_HOM_PLT_LST_010000` | `W_Dawon_HOM_PLT_LST_010000` | 공간다원 홈 | `docs/Web/Dawon/` |
| 48 | `WEB_HOM_PLT_LST_510000` | `W_Dawon_HOM_PLT_LST_510000` | 홈페이지 플랫폼 노출 관리 | `docs/Web/Dawon/` |
| 49 | `WEB_HOM_STF_DSH_030000` | `W_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | `docs/Web/Dawon/` |
| 50 | `WEB_HOM_STF_DSH_530000` | `W_Dawon_HOM_STF_DSH_530000` | 앱 링크 문자 발송 현황 | `docs/Web/Dawon/` |
| 51 | `WEB_SYS_PGM_MNG_510000` | `W_Dawon_SYS_PGM_MNG_510000` | 회원 구분별 화면 권한 관리 | `docs/Web/Dawon/` |
| 52 | `WEB_SYS_PGM_MNG_510100` | `W_Dawon_SYS_PGM_MNG_510100` | 회원별 권한 예외 관리 | `docs/Web/Dawon/` |
| 53 | `WEB_SYS_SIT_MNG_520000` | `W_Dawon_SYS_SIT_MNG_520000` | 사이트·키 관리 | `docs/Web/Dawon/` |
| 54 | `WEB_CHT_ROM_DTL_020000` | `W_MeerKat_CHT_ROM_DTL_020000` | 실시간 대화방 메인 | `docs/Web/MeerKat/` |
| 55 | `WEB_CHT_ROM_DTL_520000` | `W_MeerKat_CHT_ROM_DTL_520000` | 대화방 운영 관리 | `docs/Web/MeerKat/` |
| 56 | `WEB_CHT_ROM_LST_010000` | `W_MeerKat_CHT_ROM_LST_010000` | 대화방 목록 | `docs/Web/MeerKat/` |
| 57 | `WEB_CHT_ROM_LST_510000` | `W_MeerKat_CHT_ROM_LST_510000` | 전체 대화방 목록 | `docs/Web/MeerKat/` |
| 58 | `WEB_CHT_ROM_REG_010100` | `W_MeerKat_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 | `docs/Web/MeerKat/` |
| 59 | `WEB_CHT_ROM_REG_510100` | `W_MeerKat_CHT_ROM_REG_510100` | 그룹 공지 대화방 일괄 개설 | `docs/Web/MeerKat/` |
| 60 | `WEB_DLV_CMP_REG_070000` | `W_MeerKat_DLV_CMP_REG_070000` | 배송업체 개설·설정 | `docs/Web/MeerKat/` |
| 61 | `WEB_DLV_CMP_REG_570000` | `W_MeerKat_DLV_CMP_REG_570000` | 배송업체 승인·정지 관리 | `docs/Web/MeerKat/` |
| 62 | `WEB_DLV_DRV_LST_020000` | `W_MeerKat_DLV_DRV_LST_020000` | 기사 목록 | `docs/Web/MeerKat/` |
| 63 | `WEB_DLV_DRV_LST_520000` | `W_MeerKat_DLV_DRV_LST_520000` | 전체 기사 조회 | `docs/Web/MeerKat/` |
| 64 | `WEB_DLV_DRV_REG_020100` | `W_MeerKat_DLV_DRV_REG_020100` | 기사 등록 | `docs/Web/MeerKat/` |
| 65 | `WEB_DLV_DRV_REG_520100` | `W_MeerKat_DLV_DRV_REG_520100` | 기사 소속·상태 정정 | `docs/Web/MeerKat/` |
| 66 | `WEB_DLV_GRP_MNG_040000` | `W_MeerKat_DLV_GRP_MNG_040000` | 배송 묶음 조정·기사 배정 | `docs/Web/MeerKat/` |
| 67 | `WEB_DLV_GRP_MNG_540000` | `W_MeerKat_DLV_GRP_MNG_540000` | 전체 묶음·배차 현황 | `docs/Web/MeerKat/` |
| 68 | `WEB_DLV_PRT_LST_010000` | `W_MeerKat_DLV_PRT_LST_010000` | 거래처 목록 | `docs/Web/MeerKat/` |
| 69 | `WEB_DLV_PRT_LST_510000` | `W_MeerKat_DLV_PRT_LST_510000` | 전체 거래처 조회 | `docs/Web/MeerKat/` |
| 70 | `WEB_DLV_PRT_REG_010100` | `W_MeerKat_DLV_PRT_REG_010100` | 거래처 등록 | `docs/Web/MeerKat/` |
| 71 | `WEB_DLV_PRT_REG_510100` | `W_MeerKat_DLV_PRT_REG_510100` | 거래처 정보 정정 | `docs/Web/MeerKat/` |
| 72 | `WEB_DLV_REQ_DTL_030200` | `W_MeerKat_DLV_REQ_DTL_030200` | 배송 요청 상세·취소 | `docs/Web/MeerKat/` |
| 73 | `WEB_DLV_REQ_DTL_530200` | `W_MeerKat_DLV_REQ_DTL_530200` | 배송 요청 이력·강제 취소 | `docs/Web/MeerKat/` |
| 74 | `WEB_DLV_REQ_LST_030000` | `W_MeerKat_DLV_REQ_LST_030000` | 배송 요청 통합 목록 | `docs/Web/MeerKat/` |
| 75 | `WEB_DLV_REQ_LST_530000` | `W_MeerKat_DLV_REQ_LST_530000` | 전체 배송 요청 조회 | `docs/Web/MeerKat/` |
| 76 | `WEB_DLV_REQ_REG_030100` | `W_MeerKat_DLV_REQ_REG_030100` | 배송·반품 요청 등록 | `docs/Web/MeerKat/` |
| 77 | `WEB_DLV_REQ_REG_530100` | `W_MeerKat_DLV_REQ_REG_530100` | 배송 요청 장애 대응 대리 등록 | `docs/Web/MeerKat/` |
| 78 | `WEB_DLV_STS_DSH_050000` | `W_MeerKat_DLV_STS_DSH_050000` | 당일 실시간 배송 현황 | `docs/Web/MeerKat/` |
| 79 | `WEB_DLV_STS_DSH_550000` | `W_MeerKat_DLV_STS_DSH_550000` | 전체 업체 배송 현황 대시보드 | `docs/Web/MeerKat/` |
| 80 | `WEB_DLV_WRK_LST_060000` | `W_MeerKat_DLV_WRK_LST_060000` | 기사 배차 목록 | `docs/Web/MeerKat/` |
| 81 | `WEB_DLV_WRK_LST_560000` | `W_MeerKat_DLV_WRK_LST_560000` | 기사 처리 이력 조회 | `docs/Web/MeerKat/` |
| 82 | `WEB_DLV_WRK_REG_060100` | `W_MeerKat_DLV_WRK_REG_060100` | 수거·배송 확인 등록 | `docs/Web/MeerKat/` |
| 83 | `WEB_DLV_WRK_REG_560100` | `W_MeerKat_DLV_WRK_REG_560100` | 기사 확인 정정 | `docs/Web/MeerKat/` |
| 84 | `WEB_MBR_FRD_LST_030000` | `W_MeerKat_MBR_FRD_LST_030000` | 친구 목록 | `docs/Web/MeerKat/` |
| 85 | `WEB_MBR_FRD_LST_530000` | `W_MeerKat_MBR_FRD_LST_530000` | 친구 요청·신고 현황 | `docs/Web/MeerKat/` |
| 86 | `WEB_MBR_FRD_REG_030100` | `W_MeerKat_MBR_FRD_REG_030100` | 친구 찾기·요청 | `docs/Web/MeerKat/` |
| 87 | `WEB_MBR_FRD_REG_530100` | `W_MeerKat_MBR_FRD_REG_530100` | 친구 요청 제한 관리 | `docs/Web/MeerKat/` |
| 88 | `WEB_MBR_GRP_LST_010000` | `W_MeerKat_MBR_GRP_LST_010000` | 회원 그룹 목록 | `docs/Web/MeerKat/` |
| 89 | `WEB_MBR_GRP_LST_510000` | `W_MeerKat_MBR_GRP_LST_510000` | 전체 그룹·회원 관리 목록 | `docs/Web/MeerKat/` |
| 90 | `WEB_MBR_GRP_REG_010100` | `W_MeerKat_MBR_GRP_REG_010100` | 회원 및 그룹 등록 | `docs/Web/MeerKat/` |
| 91 | `WEB_MBR_GRP_REG_510100` | `W_MeerKat_MBR_GRP_REG_510100` | 회원·그룹 대리 및 일괄 등록 | `docs/Web/MeerKat/` |
| 92 | `WEB_MBR_INV_LST_020100` | `W_MeerKat_MBR_INV_LST_020100` | 받은 초대·소속 수락 | `docs/Web/MeerKat/` |
| 93 | `WEB_MBR_INV_LST_520100` | `W_MeerKat_MBR_INV_LST_520100` | 소속 수락 현황 | `docs/Web/MeerKat/` |
| 94 | `WEB_MBR_INV_REG_020000` | `W_MeerKat_MBR_INV_REG_020000` | 회원 초대 | `docs/Web/MeerKat/` |
| 95 | `WEB_MBR_INV_REG_520000` | `W_MeerKat_MBR_INV_REG_520000` | 초대 현황 | `docs/Web/MeerKat/` |
| 96 | `WEB_TSK_CAL_LST_040000` | `W_MeerKat_TSK_CAL_LST_040000` | 팀 일정 달력 | `docs/Web/MeerKat/` |
| 97 | `WEB_TSK_CAL_LST_540000` | `W_MeerKat_TSK_CAL_LST_540000` | 전체 팀 일정 현황 | `docs/Web/MeerKat/` |
| 98 | `WEB_TSK_SHR_REG_010000` | `W_MeerKat_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 | `docs/Web/MeerKat/` |
| 99 | `WEB_TSK_SHR_REG_510000` | `W_MeerKat_TSK_SHR_REG_510000` | 관리자 업무 배정 등록 | `docs/Web/MeerKat/` |
| 100 | `WEB_TSK_STS_DSH_020000` | `W_MeerKat_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 | `docs/Web/MeerKat/` |
| 101 | `WEB_TSK_STS_DSH_520000` | `W_MeerKat_TSK_STS_DSH_520000` | 전체 업무 현황 대시보드 | `docs/Web/MeerKat/` |
| 102 | `WEB_TSK_STS_REG_010200` | `W_MeerKat_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 | `docs/Web/MeerKat/` |
| 103 | `WEB_TSK_STS_REG_510200` | `W_MeerKat_TSK_STS_REG_510200` | 업무 상태 이력·증빙 관리 | `docs/Web/MeerKat/` |
| 104 | `WEB_TSK_TEM_REG_030000` | `W_MeerKat_TSK_TEM_REG_030000` | 대화방 팀 등록 | `docs/Web/MeerKat/` |
| 105 | `WEB_TSK_TEM_REG_530000` | `W_MeerKat_TSK_TEM_REG_530000` | 전체 팀 관리 | `docs/Web/MeerKat/` |

## 10. 미어캣 ID → 공간다원 ID 대응표 (2026-12-21, 결정 D-29)

> 미어캣 제품을 공간다원(`Dawon`) 하나로 통합하면서 `_MeerKat_` ID를 `_Dawon_`으로 다시 채번했습니다. 대분류·중분류·소분류·일련번호는 그대로이고, BE·Route·Service·Query ID도 같은 규칙으로 바뀝니다(예: `Query_W_MeerKat_CHT_ROM_LST_010000_000001` → `Query_W_Dawon_CHT_ROM_LST_010000_000001`). URL은 `/meerkat/` → `/dawon/`, 거래별 MD는 `docs/{App|Web}/Dawon/`입니다. `_MeerKat_` 형식은 다시 쓰지 않습니다.

| No | D-26 이전 ID | 미어캣 ID (폐지) | 공간다원 ID (현재) | 화면명 |
|---|---|---|---|---|
| 1 | `APP_CHT_ROM_DTL_020000` | `A_MeerKat_CHT_ROM_DTL_020000` | `A_Dawon_CHT_ROM_DTL_020000` | 실시간 대화방 메인 |
| 2 | `APP_CHT_ROM_LST_010000` | `A_MeerKat_CHT_ROM_LST_010000` | `A_Dawon_CHT_ROM_LST_010000` | 대화방 목록 |
| 3 | `APP_CHT_ROM_REG_010100` | `A_MeerKat_CHT_ROM_REG_010100` | `A_Dawon_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 |
| 4 | `APP_DLV_CMP_REG_070000` | `A_MeerKat_DLV_CMP_REG_070000` | `A_Dawon_DLV_CMP_REG_070000` | 배송업체 개설·설정 |
| 5 | `APP_DLV_DRV_LST_020000` | `A_MeerKat_DLV_DRV_LST_020000` | `A_Dawon_DLV_DRV_LST_020000` | 기사 목록 |
| 6 | `APP_DLV_DRV_REG_020100` | `A_MeerKat_DLV_DRV_REG_020100` | `A_Dawon_DLV_DRV_REG_020100` | 기사 등록 |
| 7 | `APP_DLV_GRP_MNG_040000` | `A_MeerKat_DLV_GRP_MNG_040000` | `A_Dawon_DLV_GRP_MNG_040000` | 배송 묶음 조정·기사 배정 |
| 8 | `APP_DLV_PRT_LST_010000` | `A_MeerKat_DLV_PRT_LST_010000` | `A_Dawon_DLV_PRT_LST_010000` | 거래처 목록 |
| 9 | `APP_DLV_PRT_REG_010100` | `A_MeerKat_DLV_PRT_REG_010100` | `A_Dawon_DLV_PRT_REG_010100` | 거래처 등록 |
| 10 | `APP_DLV_REQ_DTL_030200` | `A_MeerKat_DLV_REQ_DTL_030200` | `A_Dawon_DLV_REQ_DTL_030200` | 배송 요청 상세·취소 |
| 11 | `APP_DLV_REQ_LST_030000` | `A_MeerKat_DLV_REQ_LST_030000` | `A_Dawon_DLV_REQ_LST_030000` | 배송 요청 통합 목록 |
| 12 | `APP_DLV_REQ_REG_030100` | `A_MeerKat_DLV_REQ_REG_030100` | `A_Dawon_DLV_REQ_REG_030100` | 배송·반품 요청 등록 |
| 13 | `APP_DLV_STS_DSH_050000` | `A_MeerKat_DLV_STS_DSH_050000` | `A_Dawon_DLV_STS_DSH_050000` | 당일 실시간 배송 현황 |
| 14 | `APP_DLV_WRK_LST_060000` | `A_MeerKat_DLV_WRK_LST_060000` | `A_Dawon_DLV_WRK_LST_060000` | 기사 배차 목록 |
| 15 | `APP_DLV_WRK_REG_060100` | `A_MeerKat_DLV_WRK_REG_060100` | `A_Dawon_DLV_WRK_REG_060100` | 수거·배송 확인 등록 |
| 16 | `APP_MBR_FRD_LST_030000` | `A_MeerKat_MBR_FRD_LST_030000` | `A_Dawon_MBR_FRD_LST_030000` | 친구 목록 |
| 17 | `APP_MBR_FRD_REG_030100` | `A_MeerKat_MBR_FRD_REG_030100` | `A_Dawon_MBR_FRD_REG_030100` | 친구 찾기·요청 |
| 18 | `APP_MBR_GRP_LST_010000` | `A_MeerKat_MBR_GRP_LST_010000` | `A_Dawon_MBR_GRP_LST_010000` | 회원 그룹 목록 |
| 19 | `APP_MBR_GRP_REG_010100` | `A_MeerKat_MBR_GRP_REG_010100` | `A_Dawon_MBR_GRP_REG_010100` | 회원 및 그룹 등록 |
| 20 | `APP_MBR_INV_LST_020100` | `A_MeerKat_MBR_INV_LST_020100` | `A_Dawon_MBR_INV_LST_020100` | 받은 초대·소속 수락 |
| 21 | `APP_MBR_INV_REG_020000` | `A_MeerKat_MBR_INV_REG_020000` | `A_Dawon_MBR_INV_REG_020000` | 회원 초대 |
| 22 | `APP_TSK_CAL_LST_040000` | `A_MeerKat_TSK_CAL_LST_040000` | `A_Dawon_TSK_CAL_LST_040000` | 팀 일정 달력 |
| 23 | `APP_TSK_SHR_REG_010000` | `A_MeerKat_TSK_SHR_REG_010000` | `A_Dawon_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 |
| 24 | `APP_TSK_STS_DSH_020000` | `A_MeerKat_TSK_STS_DSH_020000` | `A_Dawon_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 |
| 25 | `APP_TSK_STS_REG_010200` | `A_MeerKat_TSK_STS_REG_010200` | `A_Dawon_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 |
| 26 | `APP_TSK_TEM_REG_030000` | `A_MeerKat_TSK_TEM_REG_030000` | `A_Dawon_TSK_TEM_REG_030000` | 대화방 팀 등록 |
| 27 | `WEB_CHT_ROM_DTL_020000` | `W_MeerKat_CHT_ROM_DTL_020000` | `W_Dawon_CHT_ROM_DTL_020000` | 실시간 대화방 메인 |
| 28 | `WEB_CHT_ROM_DTL_520000` | `W_MeerKat_CHT_ROM_DTL_520000` | `W_Dawon_CHT_ROM_DTL_520000` | 대화방 운영 관리 |
| 29 | `WEB_CHT_ROM_LST_010000` | `W_MeerKat_CHT_ROM_LST_010000` | `W_Dawon_CHT_ROM_LST_010000` | 대화방 목록 |
| 30 | `WEB_CHT_ROM_LST_510000` | `W_MeerKat_CHT_ROM_LST_510000` | `W_Dawon_CHT_ROM_LST_510000` | 전체 대화방 목록 |
| 31 | `WEB_CHT_ROM_REG_010100` | `W_MeerKat_CHT_ROM_REG_010100` | `W_Dawon_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 |
| 32 | `WEB_CHT_ROM_REG_510100` | `W_MeerKat_CHT_ROM_REG_510100` | `W_Dawon_CHT_ROM_REG_510100` | 그룹 공지 대화방 일괄 개설 |
| 33 | `WEB_DLV_CMP_REG_070000` | `W_MeerKat_DLV_CMP_REG_070000` | `W_Dawon_DLV_CMP_REG_070000` | 배송업체 개설·설정 |
| 34 | `WEB_DLV_CMP_REG_570000` | `W_MeerKat_DLV_CMP_REG_570000` | `W_Dawon_DLV_CMP_REG_570000` | 배송업체 승인·정지 관리 |
| 35 | `WEB_DLV_DRV_LST_020000` | `W_MeerKat_DLV_DRV_LST_020000` | `W_Dawon_DLV_DRV_LST_020000` | 기사 목록 |
| 36 | `WEB_DLV_DRV_LST_520000` | `W_MeerKat_DLV_DRV_LST_520000` | `W_Dawon_DLV_DRV_LST_520000` | 전체 기사 조회 |
| 37 | `WEB_DLV_DRV_REG_020100` | `W_MeerKat_DLV_DRV_REG_020100` | `W_Dawon_DLV_DRV_REG_020100` | 기사 등록 |
| 38 | `WEB_DLV_DRV_REG_520100` | `W_MeerKat_DLV_DRV_REG_520100` | `W_Dawon_DLV_DRV_REG_520100` | 기사 소속·상태 정정 |
| 39 | `WEB_DLV_GRP_MNG_040000` | `W_MeerKat_DLV_GRP_MNG_040000` | `W_Dawon_DLV_GRP_MNG_040000` | 배송 묶음 조정·기사 배정 |
| 40 | `WEB_DLV_GRP_MNG_540000` | `W_MeerKat_DLV_GRP_MNG_540000` | `W_Dawon_DLV_GRP_MNG_540000` | 전체 묶음·배차 현황 |
| 41 | `WEB_DLV_PRT_LST_010000` | `W_MeerKat_DLV_PRT_LST_010000` | `W_Dawon_DLV_PRT_LST_010000` | 거래처 목록 |
| 42 | `WEB_DLV_PRT_LST_510000` | `W_MeerKat_DLV_PRT_LST_510000` | `W_Dawon_DLV_PRT_LST_510000` | 전체 거래처 조회 |
| 43 | `WEB_DLV_PRT_REG_010100` | `W_MeerKat_DLV_PRT_REG_010100` | `W_Dawon_DLV_PRT_REG_010100` | 거래처 등록 |
| 44 | `WEB_DLV_PRT_REG_510100` | `W_MeerKat_DLV_PRT_REG_510100` | `W_Dawon_DLV_PRT_REG_510100` | 거래처 정보 정정 |
| 45 | `WEB_DLV_REQ_DTL_030200` | `W_MeerKat_DLV_REQ_DTL_030200` | `W_Dawon_DLV_REQ_DTL_030200` | 배송 요청 상세·취소 |
| 46 | `WEB_DLV_REQ_DTL_530200` | `W_MeerKat_DLV_REQ_DTL_530200` | `W_Dawon_DLV_REQ_DTL_530200` | 배송 요청 이력·강제 취소 |
| 47 | `WEB_DLV_REQ_LST_030000` | `W_MeerKat_DLV_REQ_LST_030000` | `W_Dawon_DLV_REQ_LST_030000` | 배송 요청 통합 목록 |
| 48 | `WEB_DLV_REQ_LST_530000` | `W_MeerKat_DLV_REQ_LST_530000` | `W_Dawon_DLV_REQ_LST_530000` | 전체 배송 요청 조회 |
| 49 | `WEB_DLV_REQ_REG_030100` | `W_MeerKat_DLV_REQ_REG_030100` | `W_Dawon_DLV_REQ_REG_030100` | 배송·반품 요청 등록 |
| 50 | `WEB_DLV_REQ_REG_530100` | `W_MeerKat_DLV_REQ_REG_530100` | `W_Dawon_DLV_REQ_REG_530100` | 배송 요청 장애 대응 대리 등록 |
| 51 | `WEB_DLV_STS_DSH_050000` | `W_MeerKat_DLV_STS_DSH_050000` | `W_Dawon_DLV_STS_DSH_050000` | 당일 실시간 배송 현황 |
| 52 | `WEB_DLV_STS_DSH_550000` | `W_MeerKat_DLV_STS_DSH_550000` | `W_Dawon_DLV_STS_DSH_550000` | 전체 업체 배송 현황 대시보드 |
| 53 | `WEB_DLV_WRK_LST_060000` | `W_MeerKat_DLV_WRK_LST_060000` | `W_Dawon_DLV_WRK_LST_060000` | 기사 배차 목록 |
| 54 | `WEB_DLV_WRK_LST_560000` | `W_MeerKat_DLV_WRK_LST_560000` | `W_Dawon_DLV_WRK_LST_560000` | 기사 처리 이력 조회 |
| 55 | `WEB_DLV_WRK_REG_060100` | `W_MeerKat_DLV_WRK_REG_060100` | `W_Dawon_DLV_WRK_REG_060100` | 수거·배송 확인 등록 |
| 56 | `WEB_DLV_WRK_REG_560100` | `W_MeerKat_DLV_WRK_REG_560100` | `W_Dawon_DLV_WRK_REG_560100` | 기사 확인 정정 |
| 57 | `WEB_MBR_FRD_LST_030000` | `W_MeerKat_MBR_FRD_LST_030000` | `W_Dawon_MBR_FRD_LST_030000` | 친구 목록 |
| 58 | `WEB_MBR_FRD_LST_530000` | `W_MeerKat_MBR_FRD_LST_530000` | `W_Dawon_MBR_FRD_LST_530000` | 친구 요청·신고 현황 |
| 59 | `WEB_MBR_FRD_REG_030100` | `W_MeerKat_MBR_FRD_REG_030100` | `W_Dawon_MBR_FRD_REG_030100` | 친구 찾기·요청 |
| 60 | `WEB_MBR_FRD_REG_530100` | `W_MeerKat_MBR_FRD_REG_530100` | `W_Dawon_MBR_FRD_REG_530100` | 친구 요청 제한 관리 |
| 61 | `WEB_MBR_GRP_LST_010000` | `W_MeerKat_MBR_GRP_LST_010000` | `W_Dawon_MBR_GRP_LST_010000` | 회원 그룹 목록 |
| 62 | `WEB_MBR_GRP_LST_510000` | `W_MeerKat_MBR_GRP_LST_510000` | `W_Dawon_MBR_GRP_LST_510000` | 전체 그룹·회원 관리 목록 |
| 63 | `WEB_MBR_GRP_REG_010100` | `W_MeerKat_MBR_GRP_REG_010100` | `W_Dawon_MBR_GRP_REG_010100` | 회원 및 그룹 등록 |
| 64 | `WEB_MBR_GRP_REG_510100` | `W_MeerKat_MBR_GRP_REG_510100` | `W_Dawon_MBR_GRP_REG_510100` | 회원·그룹 대리 및 일괄 등록 |
| 65 | `WEB_MBR_INV_LST_020100` | `W_MeerKat_MBR_INV_LST_020100` | `W_Dawon_MBR_INV_LST_020100` | 받은 초대·소속 수락 |
| 66 | `WEB_MBR_INV_LST_520100` | `W_MeerKat_MBR_INV_LST_520100` | `W_Dawon_MBR_INV_LST_520100` | 소속 수락 현황 |
| 67 | `WEB_MBR_INV_REG_020000` | `W_MeerKat_MBR_INV_REG_020000` | `W_Dawon_MBR_INV_REG_020000` | 회원 초대 |
| 68 | `WEB_MBR_INV_REG_520000` | `W_MeerKat_MBR_INV_REG_520000` | `W_Dawon_MBR_INV_REG_520000` | 초대 현황 |
| 69 | `WEB_TSK_CAL_LST_040000` | `W_MeerKat_TSK_CAL_LST_040000` | `W_Dawon_TSK_CAL_LST_040000` | 팀 일정 달력 |
| 70 | `WEB_TSK_CAL_LST_540000` | `W_MeerKat_TSK_CAL_LST_540000` | `W_Dawon_TSK_CAL_LST_540000` | 전체 팀 일정 현황 |
| 71 | `WEB_TSK_SHR_REG_010000` | `W_MeerKat_TSK_SHR_REG_010000` | `W_Dawon_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 |
| 72 | `WEB_TSK_SHR_REG_510000` | `W_MeerKat_TSK_SHR_REG_510000` | `W_Dawon_TSK_SHR_REG_510000` | 관리자 업무 배정 등록 |
| 73 | `WEB_TSK_STS_DSH_020000` | `W_MeerKat_TSK_STS_DSH_020000` | `W_Dawon_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 |
| 74 | `WEB_TSK_STS_DSH_520000` | `W_MeerKat_TSK_STS_DSH_520000` | `W_Dawon_TSK_STS_DSH_520000` | 전체 업무 현황 대시보드 |
| 75 | `WEB_TSK_STS_REG_010200` | `W_MeerKat_TSK_STS_REG_010200` | `W_Dawon_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 |
| 76 | `WEB_TSK_STS_REG_510200` | `W_MeerKat_TSK_STS_REG_510200` | `W_Dawon_TSK_STS_REG_510200` | 업무 상태 이력·증빙 관리 |
| 77 | `WEB_TSK_TEM_REG_030000` | `W_MeerKat_TSK_TEM_REG_030000` | `W_Dawon_TSK_TEM_REG_030000` | 대화방 팀 등록 |
| 78 | `WEB_TSK_TEM_REG_530000` | `W_MeerKat_TSK_TEM_REG_530000` | `W_Dawon_TSK_TEM_REG_530000` | 전체 팀 관리 |

## 11. iOS 앱 (2027-01-01, D-72)

> 안드로이드와 같은 일련번호이고 앞글자만 다릅니다. Route·RestApi·Service·Query ID도 같은 규칙입니다(예: `Query_I_Dawon_AUT_LGN_DTL_020000_000001`). 기능 설명과 Query 목록은 안드로이드 행(§4~§6)을 봅니다. 명세는 `docs/App/Dawon/ios/`, 모두 상태 `설계`이고 26개 화면과 서버를 2027-01-02 개발했습니다(9-5단계).

| No | iOS ID | 화면명 | 안드로이드 ID | 영역 | Query 수 |
|---|---|---|---|---|---|
| 1 | `I_Dawon_AUT_DEV_LST_030000` | 로그인 기기 관리 | `A_Dawon_AUT_DEV_LST_030000` | `USER` | 4 |
| 2 | `I_Dawon_AUT_LGN_DTL_020000` | 로그인 | `A_Dawon_AUT_LGN_DTL_020000` | `USER` | 12 |
| 3 | `I_Dawon_AUT_LGN_UPD_020100` | 이메일 찾기·비밀번호 변경 | `A_Dawon_AUT_LGN_UPD_020100` | `USER` | 18 |
| 4 | `I_Dawon_AUT_SGN_REG_010000` | 회원 가입 | `A_Dawon_AUT_SGN_REG_010000` | `USER` | 19 |
| 5 | `I_Dawon_CHT_ROM_DTL_020000` | 실시간 대화방 메인 | `A_Dawon_CHT_ROM_DTL_020000` | `USER` | 40 |
| 6 | `I_Dawon_CHT_ROM_LST_010000` | 대화방 목록 | `A_Dawon_CHT_ROM_LST_010000` | `USER` | 2 |
| 7 | `I_Dawon_CHT_ROM_REG_010100` | 1대1 및 N대N 대화방 개설 | `A_Dawon_CHT_ROM_REG_010100` | `USER` | 11 |
| 8 | `I_Dawon_HOM_MYP_DSH_020000` | 회원 홈 | `A_Dawon_HOM_MYP_DSH_020000` | `USER` | 6 |
| 9 | `I_Dawon_HOM_PLT_DTL_010100` | 플랫폼 상세 | `A_Dawon_HOM_PLT_DTL_010100` | `USER` | 6 |
| 10 | `I_Dawon_HOM_PLT_LST_010000` | 공간다원 홈 | `A_Dawon_HOM_PLT_LST_010000` | `USER` | 7 |
| 11 | `I_Dawon_HOM_STF_DSH_030000` | 직원 전용 홈 | `A_Dawon_HOM_STF_DSH_030000` | `STAFF` | 5 |
| 12 | `I_Dawon_HOM_TRM_LST_040000` | 약관 조회 | `A_Dawon_HOM_TRM_LST_040000` | `USER` | 1 |
| 13 | `I_Dawon_MBR_FRD_LST_030000` | 친구 목록 | `A_Dawon_MBR_FRD_LST_030000` | `USER` | 15 |
| 14 | `I_Dawon_MBR_FRD_REG_030100` | 친구 찾기·요청 | `A_Dawon_MBR_FRD_REG_030100` | `USER` | 16 |
| 15 | `I_Dawon_MBR_GRP_LST_010000` | 회원 그룹 목록 | `A_Dawon_MBR_GRP_LST_010000` | `USER` | 7 |
| 16 | `I_Dawon_MBR_GRP_REG_010100` | 회원 및 그룹 등록 | `A_Dawon_MBR_GRP_REG_010100` | `USER` | 9 |
| 17 | `I_Dawon_MBR_INV_LST_020100` | 받은 초대·소속 수락 | `A_Dawon_MBR_INV_LST_020100` | `USER` | 14 |
| 18 | `I_Dawon_MBR_INV_REG_020000` | 회원 초대 | `A_Dawon_MBR_INV_REG_020000` | `USER` | 10 |
| 19 | `I_Dawon_MBR_NTC_LST_050000` | 알림함 | `A_Dawon_MBR_NTC_LST_050000` | `USER` | 6 |
| 20 | `I_Dawon_MBR_PRF_DEL_040100` | 회원 탈퇴 | `A_Dawon_MBR_PRF_DEL_040100` | `USER` | 2 |
| 21 | `I_Dawon_MBR_PRF_UPD_040000` | 회원 정보·사업자 정보 | `A_Dawon_MBR_PRF_UPD_040000` | `USER` | 7 |
| 22 | `I_Dawon_TSK_CAL_LST_040000` | 팀 일정 달력 | `A_Dawon_TSK_CAL_LST_040000` | `USER` | 7 |
| 23 | `I_Dawon_TSK_SHR_REG_010000` | 일정·약속·업무 공유 등록 | `A_Dawon_TSK_SHR_REG_010000` | `USER` | 20 |
| 24 | `I_Dawon_TSK_STS_DSH_020000` | 대화방 실시간 현황 대시보드 | `A_Dawon_TSK_STS_DSH_020000` | `USER` | 7 |
| 25 | `I_Dawon_TSK_STS_REG_010200` | 완료·지연·미완료 사유 및 증빙 등록 | `A_Dawon_TSK_STS_REG_010200` | `USER` | 17 |
| 26 | `I_Dawon_TSK_TEM_REG_030000` | 대화방 팀 등록 | `A_Dawon_TSK_TEM_REG_030000` | `USER` | 14 |
