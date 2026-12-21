# 09. 확장성 원칙 · 개발 단계 · 후속 수정 목록

> 설계서 v1.0 · 2026-12-20 · 목차: [README.md](README.md)

## 1. 확장성 원칙

| 원칙 | 적용 |
|---|---|
| 코드로 늘리기 | 상태·유형·크기·제품 종류·역할은 모두 공통 코드. 새 값(예: 특대 봉투 `XL`, 퀵 배송 유형)은 코드 추가로 대응 |
| 업체 설정으로 바꾸기 | 마감 시각, 자동 접수, 묶음 반경·상한, 파일 보관 일수, AI 분석 사용 여부를 `TB_DLV_COMPANY` 설정 컬럼으로 둠 |
| 어댑터로 교체 | 지오코딩(`common/geo`), AI 분석(`common/ai`), 알림 발송(이후 `common/notify`)은 인터페이스 뒤에 두고 업체(공급자) 교체 가능 |
| 이력 남기기 | 상태 이력, 분석 이력(원문·결과·확정값)으로 감사·분쟁·품질 개선에 활용 |
| 버전으로 충돌 막기 | 요청·묶음에 `VERSION_NO` |
| 업체 단위 분리 | 모든 배송 데이터·채널을 `COMPANY_ID`로 분리 → 업체 수가 늘어도 구조 변경 없음. 규모가 커지면 `COMPANY_ID` 기준 파티셔닝 |
| 격리 원칙 유지 | 화면 3벌(APP / WEB 일반 사용자 / WEB 관리자)이 각자 Route·Service·Query를 가짐. 공통 규칙의 원본은 이 설계서 |

## 2. 개발 단계 (제안)

| 단계 | 범위 | 산출물 |
|---|---|---|
| P0 (이번 작업) | 개발 개요, 설계서, DDL, ID 채번 | `docs/Design/*`, `CREATE_TABLES.sql`, `PROGRAM_LIST.md` |
| P1 | 거래별 MD 42개 작성 **(2026-12-20 완료)** + 기존 ID 후속 수정 요청(§4, 대기) | `docs/App`, `docs/Web` |
| P2 | 공통 인프라: `requireCompanyRole`, `idGenerator` 신규 테이블 등록, 소켓 `company:` 채널, 파일 만료 배치, 지오코딩·AI 어댑터 | `backend/src/common/*` |
| P3 | 배송 MVP: 업체·거래처·기사, 요청 등록(폼 + 약속어), 요청 목록, 수동 배차, 기사 확인, 현황 | APP + WEB 일반 사용자 |
| P4 | 자동 묶음·묶음 조정, AI 문구 분석, 대화방 확인 카드 | 〃 |
| P5 | 팀 일정·달력, 공통 파일 전환 | 〃 |
| P6 | WEB 관리자(서비스 운영자) 배송·팀 화면 | WEB 관리자 |
| 이후 | 요금·정산, 경로 최적화, 알림톡, 일자별 집계 테이블 | 신규 채번 |

## 3. 신규 ID 요약 (상세: `docs/Program/PROGRAM_LIST.md` §4.4~4.6)

| 기능 | APP | WEB 일반 사용자 | WEB 관리자 |
|---|---|---|---|
| 거래처 목록 | `A_MeerKat_DLV_PRT_LST_010000` | `W_MeerKat_DLV_PRT_LST_010000` | `W_MeerKat_DLV_PRT_LST_510000` |
| 거래처 등록 | `A_MeerKat_DLV_PRT_REG_010100` | `W_MeerKat_DLV_PRT_REG_010100` | `W_MeerKat_DLV_PRT_REG_510100` |
| 기사 목록 | `A_MeerKat_DLV_DRV_LST_020000` | `W_MeerKat_DLV_DRV_LST_020000` | `W_MeerKat_DLV_DRV_LST_520000` |
| 기사 등록 | `A_MeerKat_DLV_DRV_REG_020100` | `W_MeerKat_DLV_DRV_REG_020100` | `W_MeerKat_DLV_DRV_REG_520100` |
| 배송 요청 통합 목록 | `A_MeerKat_DLV_REQ_LST_030000` | `W_MeerKat_DLV_REQ_LST_030000` | `W_MeerKat_DLV_REQ_LST_530000` |
| 배송·반품 요청 등록 | `A_MeerKat_DLV_REQ_REG_030100` | `W_MeerKat_DLV_REQ_REG_030100` | `W_MeerKat_DLV_REQ_REG_530100` |
| 배송 요청 상세·취소 | `A_MeerKat_DLV_REQ_DTL_030200` | `W_MeerKat_DLV_REQ_DTL_030200` | `W_MeerKat_DLV_REQ_DTL_530200` |
| 묶음 조정·기사 배정 | `A_MeerKat_DLV_GRP_MNG_040000` | `W_MeerKat_DLV_GRP_MNG_040000` | `W_MeerKat_DLV_GRP_MNG_540000` |
| 당일 실시간 배송 현황 | `A_MeerKat_DLV_STS_DSH_050000` | `W_MeerKat_DLV_STS_DSH_050000` | `W_MeerKat_DLV_STS_DSH_550000` |
| 기사 배차 목록 | `A_MeerKat_DLV_WRK_LST_060000` | `W_MeerKat_DLV_WRK_LST_060000` | `W_MeerKat_DLV_WRK_LST_560000` |
| 수거·배송 확인 등록 | `A_MeerKat_DLV_WRK_REG_060100` | `W_MeerKat_DLV_WRK_REG_060100` | `W_MeerKat_DLV_WRK_REG_560100` |
| 배송업체 개설·설정 | `A_MeerKat_DLV_CMP_REG_070000` | `W_MeerKat_DLV_CMP_REG_070000` | `W_MeerKat_DLV_CMP_REG_570000` |
| 대화방 팀 등록 | `A_MeerKat_TSK_TEM_REG_030000` | `W_MeerKat_TSK_TEM_REG_030000` | `W_MeerKat_TSK_TEM_REG_530000` |
| 팀 일정 달력 | `A_MeerKat_TSK_CAL_LST_040000` | `W_MeerKat_TSK_CAL_LST_040000` | `W_MeerKat_TSK_CAL_LST_540000` |

**WEB 관리자 화면의 성격** (서비스 운영자용, 업체 관리자 아님)

| 관리자 ID | 화면명 |
|---|---|
| `W_MeerKat_DLV_PRT_LST_510000` / `_REG_510100` | 전체 거래처 조회 / 거래처 정보 정정(사유 필수) |
| `W_MeerKat_DLV_DRV_LST_520000` / `_REG_520100` | 전체 기사 조회 / 기사 소속·상태 정정 |
| `W_MeerKat_DLV_REQ_LST_530000` / `_REG_530100` / `_DTL_530200` | 전체 배송 요청 조회 / 장애 대응 대리 등록 / 요청 이력·강제 취소 |
| `W_MeerKat_DLV_GRP_MNG_540000` | 전체 묶음·배차 현황 조회 |
| `W_MeerKat_DLV_STS_DSH_550000` | 전체 업체 배송 현황 대시보드 (폴링) |
| `W_MeerKat_DLV_WRK_LST_560000` / `_REG_560100` | 기사 처리 이력 조회 / 확인 정정 |
| `W_MeerKat_DLV_CMP_REG_570000` | 배송업체 승인·정지 관리 |
| `W_MeerKat_TSK_TEM_REG_530000` / `W_MeerKat_TSK_CAL_LST_540000` | 전체 팀 관리 / 전체 팀 일정 현황 |

## 4. 기존 ID 후속 수정 목록 (격리 원칙 — 이번 작업에서는 수정하지 않음)

| No | 원인 | 영향 ID | 필요한 수정 |
|---|---|---|---|
| F-01 | 대화로 배송 요청 (R-3) | `A_MeerKat_CHT_ROM_DTL_020000`, `W_MeerKat_CHT_ROM_DTL_020000` | 거래 대화방 메시지 분석 호출, `dlv:parse-card` 수신·확인 카드 표시, "배송 요청으로 등록" 동작 |
| F-02 | 팀·참석자 (R-4.1) | `A_MeerKat_TSK_SHR_REG_010000`, `W_MeerKat_TSK_SHR_REG_010000`, `W_MeerKat_TSK_SHR_REG_510000` | 팀 선택, 참석자·담당자 여러 명 등록(`TB_TASK_MBR`), 종일 여부 |
| F-03 | 〃 | `A_MeerKat_TSK_STS_REG_010200`, `W_MeerKat_TSK_STS_REG_010200`, `W_MeerKat_TSK_STS_REG_510200` | 참석자별 확인·상태, 업무 전체 상태 재계산 |
| F-04 | 〃 | `A_MeerKat_TSK_STS_DSH_020000`, `W_MeerKat_TSK_STS_DSH_020000`, `W_MeerKat_TSK_STS_DSH_520000` | 팀 필터, 참석자별 집계, `task:member-status` 수신 |
| F-05 | 파일 15일 보관 (R-4.2) · 공통 파일 전환 | `A_MeerKat_TSK_STS_REG_010200`, `W_MeerKat_TSK_STS_REG_010200`, `W_MeerKat_TSK_STS_REG_510200`, `A_MeerKat_CHT_ROM_DTL_020000`, `W_MeerKat_CHT_ROM_DTL_020000` | `TB_TASK_FILE` → `TB_COMM_FILE`, 만료 표시, 다운로드 차단, 관리자 삭제 30일 규칙 → 15일 만료 규칙 |
| F-06 | 이전 보류 건 ("나중에") | `A_MeerKat_CHT_ROM_DTL_020000`, `W_MeerKat_CHT_ROM_DTL_020000`, `A_MeerKat_CHT_ROM_LST_010000`, `W_MeerKat_CHT_ROM_LST_010000` | `room:closed`·`room:member-left` 처리, `DEL_YN` 조건 (`docs/Web/README.md` §7) |

| F-07 | 회원 가입·초대 전환 (`10_AUTH_MEMBER.md`) | `A_MeerKat_MBR_GRP_REG_010100`, `W_MeerKat_MBR_GRP_REG_010100`, `W_MeerKat_MBR_GRP_REG_510100`, `A_MeerKat_MBR_GRP_LST_010000`, `W_MeerKat_MBR_GRP_LST_010000`, `W_MeerKat_MBR_GRP_LST_510000` | `INVITED` 사전 등록 폐지 → 가입 회원만 그룹 추가(본인 수락), 미가입자는 초대. 관리자 대리 등록 → 일괄 초대. 연락처 복호화·마스킹, 해시 검색 |
| F-08 | 개인정보 암호화 | `A_MeerKat_DLV_DRV_REG_020100`, `W_MeerKat_DLV_DRV_REG_020100`, `W_MeerKat_DLV_DRV_REG_520100`, `A_MeerKat_DLV_PRT_REG_010100`, `W_MeerKat_DLV_PRT_REG_010100`, `W_MeerKat_DLV_PRT_REG_510100`, `A_MeerKat_DLV_CMP_REG_070000`, `W_MeerKat_DLV_CMP_REG_070000`, `W_MeerKat_DLV_CMP_REG_570000` | `MOBILE_NO` 조회 → `MOBILE_HASH` 비교, 미가입이면 초대 버튼 |
| F-09 | 〃 | 회원 연락처를 응답하는 모든 화면 (`*_MBR_*`, `*_CHT_ROM_*`, `*_DLV_DRV_*`, `*_DLV_CMP_*`) | Service에서 복호화 → 마스킹 |
| F-10 | 업무 소속 본인 수락·자동 방 (`11_FRIEND_CHAT.md`) | `*_DLV_PRT_REG`, `*_DLV_DRV_REG`, `*_DLV_CMP_REG` (3벌) | 구성원·거래처 직원 초대 후 본인 수락, 거래처 방·업체 공지방 자동 개설·참여 (구성원 테이블 수락 상태 컬럼 — 해당 요청에서 DDL 승인) |
| F-11 | 친구 허락 규칙·대화방 단순화 | `A_MeerKat_CHT_ROM_REG_010100`, `W_MeerKat_CHT_ROM_REG_010100`, `A_MeerKat_CHT_ROM_DTL_020000`, `W_MeerKat_CHT_ROM_DTL_020000`, `A_MeerKat_CHT_ROM_LST_010000`, `W_MeerKat_CHT_ROM_LST_010000` | 개설·초대·1:1 발신 시 친구 확인, 방 종류 자동 결정, 목록 탭, 방별 알림 |
| F-12 | 〃 | 공통 레이아웃 `AppLayout`, `WebUserLayout`, `WebAdminLayout` | "친구" 메뉴, 관리자 "배송 관리"·"인증 관리" 메뉴 |
| F-13 | 약속어 v1.1 (`05_DLV_PARSER.md` §3) | `A_MeerKat_DLV_REQ_REG_030100`, `W_MeerKat_DLV_REQ_REG_030100`, `W_MeerKat_DLV_REQ_REG_530100`, `A_MeerKat_DLV_REQ_DTL_030200`, `W_MeerKat_DLV_REQ_DTL_030200`, `W_MeerKat_DLV_REQ_DTL_530200`, `A_MeerKat_DLV_REQ_LST_030000`, `W_MeerKat_DLV_REQ_LST_030000`, `W_MeerKat_DLV_REQ_LST_530000`, `A_MeerKat_DLV_WRK_LST_060000`, `W_MeerKat_DLV_WRK_LST_060000` | 전표번호 채번·표시, 요청 단위 종류(`TB_DLV_REQ_PRODUCT`), 번호형 약속어·전표 취소 |

> F-01·F-05·F-06·F-11은 같은 화면(`CHT_ROM_DTL`)을 고치므로 한 번의 수정 요청으로 묶는 것을 권장합니다. F-07~F-09는 회원 테이블 전환과 함께 진행해야 합니다(전환 전에는 해당 화면이 새 DDL과 맞지 않습니다).

**반영 현황 (2026-12-20)**: F-07~F-13은 거래별 MD에 반영 완료(기존 44개 수정 + 받은 초대·소속 수락 `*_MBR_INV_LST_020100`·`W_MeerKat_MBR_INV_LST_520100` 3개 신규, 결정 D-21). F-12는 `DESIGN_SYSTEM.md` §7.2·`docs/Web/README.md` 메뉴 정의까지 반영(레이아웃 코드는 구현 단계). F-01~F-06도 2026-12-20 반영 완료(거래별 MD 13개, Query 62개 추가, 결정 D-22, `TB_TASK_FILE` 삭제).

| No | 원인 | 영향 ID | 필요한 수정 |
|---|---|---|---|
| F-14 | 소속 본인 수락(D-21)의 후속 — **2026-12-20 반영 완료**(거래별 MD 18개, Query 23개 설명. 업체 사장·관리자 목록·활동 기사·구성원 확인 Query 포함) | `A_MeerKat_MBR_INV_REG_020000`·`W_MeerKat_MBR_INV_REG_020000`(`_000007`·`_000008` 권한 확인), `W_MeerKat_CHT_ROM_REG_510100`(`_000001`~`_000003` 그룹 회원), `A_MeerKat_DLV_PRT_LST_010000`·`W_MeerKat_DLV_PRT_LST_010000`·`W_MeerKat_DLV_PRT_LST_510000`(소속 사용자 수) | 그룹·업체·거래처 소속 조건에 `JOIN_STS_CD='ACCEPTED'`(업체·거래처는 `ACTIVE_YN='Y'` 포함) 추가 |

## 4.1 회원·인증·친구 확장 신규 ID (2026-12-20, 거래별 MD 작성 완료 · Query 214개)

| APP | WEB 일반 사용자 | WEB 관리자 | 설계 |
|---|---|---|---|
| `A_Dawon_AUT_SGN_REG_010000` | `W_Dawon_AUT_SGN_REG_010000` | `W_Dawon_AUT_SGN_REG_510000` | `10_AUTH_MEMBER.md` |
| `A_Dawon_AUT_LGN_DTL_020000` | `W_Dawon_AUT_LGN_DTL_020000` | `W_Dawon_AUT_LGN_DTL_520000` | 〃 |
| `A_Dawon_AUT_LGN_UPD_020100` | `W_Dawon_AUT_LGN_UPD_020100` | `W_Dawon_AUT_LGN_UPD_520100` | 〃 |
| `A_Dawon_AUT_DEV_LST_030000` | `W_Dawon_AUT_DEV_LST_030000` | `W_Dawon_AUT_DEV_LST_530000` | 〃 |
| `A_MeerKat_MBR_INV_REG_020000` | `W_MeerKat_MBR_INV_REG_020000` | `W_MeerKat_MBR_INV_REG_520000` | 〃 |
| `A_MeerKat_MBR_FRD_LST_030000` | `W_MeerKat_MBR_FRD_LST_030000` | `W_MeerKat_MBR_FRD_LST_530000` | `11_FRIEND_CHAT.md` |
| `A_MeerKat_MBR_FRD_REG_030100` | `W_MeerKat_MBR_FRD_REG_030100` | `W_MeerKat_MBR_FRD_REG_530100` | 〃 |

권장 진행 순서: **P1-A** 회원 테이블 전환 + `AUT` 화면 MD + F-07~F-09 → **P1-B** 친구 화면 MD + F-10~F-12 → **P1-C** 약속어 v1.1(F-13)

## 5. 미결 사항

| 항목 | 내용 | 결정 필요 시점 |
|---|---|---|
| 지오코딩 공급자 | 카카오 로컬 / 네이버 / 기타 | P2 |
| AI 분석 비용 상한 | 업체당 월 호출 한도, 초과 시 규칙 분석만 | P4 |
| 배송 요금·정산 | 범위 제외. 필요 시 대분류 `DLV` 다음 Root 또는 신규 대분류 `PAY` | 이후 |
| 거래처 셀프 가입 | 초대 후 본인 수락(F-10) vs 거래처가 업체 코드로 가입 신청 | P1 |
| 기사 위치 실시간 추적 | 범위 제외 (확인 시 위치만 기록) | 이후 |
| 배송 파일 보관 상한 | 업체 설정 최대 90일 적정성 | P1 |
| 문자 공급자 | **확정: 알리고**(D-19). 남은 일: 발신번호 사전 등록, 발송 서버 IP 등록, 월 발송량 예산, 개인정보 처리 위탁 고지 | P1-A |
| 메일 발송 | 비밀번호 변경·번호 해제 안내 메일 어댑터(현재 알림·푸시만) | P1-A |
| 회원 탈퇴 | 탈퇴 화면·데이터 처리(해시 치환·보관 기간) 미채번 | P1 |
| 본인확인(PASS) | 실명·중복가입 방지가 필요해지면 추가 | 이후 |
