# 02. 도메인 모델 · 역할 · 권한

> **기록용 (2027-01-01, D-53)**: 배송 기능은 다른 프로젝트로 분리했습니다. 이 문서의 배송 내용은 이 저장소에 더 이상 구현되어 있지 않습니다(마지막 코드: git 태그 `delivery-split-base`).

> 설계서 v1.0 · 2026-12-20 · 목차: [README.md](README.md)

## 1. 도메인 구성

| 영역 | 테이블 | 설명 |
|---|---|---|
| 업체 | `TB_DLV_COMPANY`, `TB_DLV_COMPANY_MBR` | 배송업체와 구성원(사장·관리자·기사) |
| 거래처 | `TB_DLV_PARTNER`, `TB_DLV_PARTNER_ALIAS`, `TB_DLV_PARTNER_MBR`, `TB_DLV_ZONE` | 업체별 소매점·도매점, 별칭, 소속 사용자, 권역 |
| 요청 | `TB_DLV_REQ`, `TB_DLV_REQ_ITEM`, `TB_DLV_STATUS_LOG` | 배송·반품 요청, 봉투 품목, 상태·확인 이력 |
| 배차 | `TB_DLV_GROUP` | 일자별 묶음과 배정 기사 |
| 분석 | `TB_DLV_PARSE_LOG`, `TB_DLV_KEYWORD` | 문구 분석 이력, 약속어 키워드 사전 |
| 배송 파일 | `TB_DLV_FILE` | 수거·배송 증빙 사진 (업체 보관 기간 적용) |
| 팀 일정 | `TB_CHAT_ROOM_TEAM`, `TB_CHAT_ROOM_TEAM_MBR`, `TB_TASK_MBR` | 대화방 팀, 일정별 참석자·담당자 확인 |
| 공통 파일 | `TB_COMM_FILE` | 대화·업무 파일 (15일 보관) |

## 2. 데이터 관계도

```mermaid
erDiagram
    TB_USER ||--o{ TB_DLV_COMPANY_MBR : "구성원"
    TB_DLV_COMPANY ||--o{ TB_DLV_COMPANY_MBR : "has"
    TB_DLV_COMPANY ||--o{ TB_DLV_ZONE : "권역"
    TB_DLV_COMPANY ||--o{ TB_DLV_PARTNER : "거래처"
    TB_DLV_ZONE |o--o{ TB_DLV_PARTNER : "기본 권역"
    TB_DLV_PARTNER ||--o{ TB_DLV_PARTNER_ALIAS : "별칭"
    TB_DLV_PARTNER ||--o{ TB_DLV_PARTNER_MBR : "소속 사용자"
    TB_USER ||--o{ TB_DLV_PARTNER_MBR : ""
    TB_DLV_COMPANY ||--o{ TB_DLV_REQ : "요청"
    TB_DLV_PARTNER ||--o{ TB_DLV_REQ : "출발지/도착지"
    TB_DLV_REQ ||--|{ TB_DLV_REQ_ITEM : "봉투 품목"
    TB_DLV_REQ ||--o{ TB_DLV_STATUS_LOG : "상태·확인 이력"
    TB_DLV_GROUP |o--o{ TB_DLV_REQ : "묶음"
    TB_DLV_COMPANY ||--o{ TB_DLV_GROUP : "일자별 묶음"
    TB_DLV_REQ ||--o{ TB_DLV_FILE : "증빙"
    TB_DLV_PARSE_LOG |o--o{ TB_DLV_REQ : "분석 원본"
    TB_CHAT_MSG |o--o{ TB_DLV_PARSE_LOG : "대화 원문"
    TB_DLV_COMPANY |o--o{ TB_DLV_KEYWORD : "업체 키워드"
    TB_CHAT_ROOM ||--o{ TB_CHAT_ROOM_TEAM : "팀"
    TB_CHAT_ROOM_TEAM ||--o{ TB_CHAT_ROOM_TEAM_MBR : "팀원"
    TB_CHAT_ROOM_TEAM |o--o{ TB_TASK_ITEM : "팀 일정"
    TB_TASK_ITEM ||--o{ TB_TASK_MBR : "참석자·담당자"
    TB_COMM_FILE }o--|| TB_TASK_ITEM : "REF(업무)"
```

## 3. 업체 단위 분리 (멀티 테넌트)

| 규칙 | 내용 |
|---|---|
| 분리 키 | 배송 테이블은 모두 `COMPANY_ID`를 가집니다(품목·이력·별칭처럼 부모를 통해 연결되는 테이블 포함). |
| Query 조건 | 모든 배송 Query는 `WHERE COMPANY_ID = ?`를 포함합니다. 값은 요청 입력이 아니라 **권한 미들웨어가 확인한 업체ID**를 씁니다. |
| 거래처 레코드 | 거래처는 **업체별 레코드**입니다. 같은 매장이 두 업체와 거래하면 레코드가 2개이며, `BIZ_REG_NO`로 같은 매장임을 표시할 수 있습니다. |
| 사용자 | 한 사용자는 여러 업체의 구성원이 될 수 있고, 여러 거래처의 소속일 수도 있습니다. 화면 상단 "업체 선택"으로 현재 업체를 바꿉니다. |
| 실시간 채널 | `company:{COMPANY_ID}` 채널은 그 업체 사장·관리자만 입장합니다. |

## 4. 역할

| 구분 | 코드 그룹 | 값 |
|---|---|---|
| 서비스 권한 | `USER_ROLE` | `USER`, `ADMIN`(서비스 운영자) |
| 업체 역할 | `COMPANY_ROLE` | `OWNER` 사장, `MANAGER` 관리자, `DRIVER` 기사 |
| 거래처 유형 | `PARTNER_TYPE` | `RETAIL` 소매점, `WHOLESALE` 도매점 |
| 거래처 소속 역할 | `PARTNER_ROLE` | `OWNER` 대표, `STAFF` 직원 |
| 팀 역할 | `TEAM_ROLE` | `LEADER` 팀장, `MEMBER` 팀원 |

## 5. 권한 미들웨어 (공통 인프라 `backend/src/common/auth.js`)

| 미들웨어 | 검사 | 사용처 |
|---|---|---|
| `requireAuth` | JWT, `USER_STS_CD = ACTIVE` | 모든 API |
| `requireCompanyRole(roles[])` | 헤더 `X-Company-Id`의 업체에서 `TB_DLV_COMPANY_MBR.COMPANY_ROLE_CD ∈ roles`, `ACTIVE_YN='Y'`, `JOIN_STS_CD='ACCEPTED'`(본인 수락, F-10), 업체 `COMPANY_STS_CD='ACTIVE'`(업체 설정 화면만 `{ allowSts }`로 승인 대기 허용, D-35) | 배송 관리 화면 (APP·WEB 일반 사용자) |
| `requirePartnerMember` | 요청한 거래처가 사용자 소속(`TB_DLV_PARTNER_MBR`, `ACTIVE_YN='Y'`·`JOIN_STS_CD='ACCEPTED'`)이며 같은 업체 소속인지 | 배송 요청 등록·취소 |
| `requireAdmin` | `USER_ROLE_CD = ADMIN` | WEB 관리자 영역 (`/api/web/admin/...`) |

## 6. 화면별 권한 매트릭스 (APP·WEB 일반 사용자 공통)

| 화면 | 사장 | 관리자 | 기사 | 거래처 소속 | 비고 |
|---|---|---|---|---|---|
| 거래처 목록·등록 (`PRT`) | ● | ● | – | – | |
| 기사 목록·등록 (`DRV`) | ● | ● | – | – | 기사 초대는 사장·관리자 |
| 요청 통합 목록 (`REQ_LST`) | ● | ● | – | – | |
| 요청 등록 (`REQ_REG`) | ● (대리) | ● (대리) | – | ● | 거래처는 자기 거래처 기준 |
| 요청 상세·취소 (`REQ_DTL`) | ● | ● | ○ 조회 | ● 자기 요청 | 수거 후 취소는 사장·관리자만 |
| 묶음·배차 (`GRP_MNG`) | ● | ● | – | – | |
| 실시간 현황 (`STS_DSH`) | ● | ● | – | – | |
| 기사 배차 목록·확인 (`WRK`) | ○ 조회 | ○ 조회 | ● | – | |
| 업체 개설·설정 (`CMP`) | ● | ○ 조회 | – | – | 개설은 직원 확인을 마친 배송사 회원(D-35), 승인은 서비스 운영자 |
| 팀 등록 (`TEM`) | 대화방 개설자 | | | | 대화방 권한 |
| 팀 일정 달력 (`CAL`) | 대화방 참여자 | | | | 대화방 권한 |

● 사용 · ○ 조회만 · – 접근 불가

WEB 관리자 영역(Root 51~99)의 같은 기능 화면은 서비스 운영자(`ADMIN`)가 **모든 업체**를 조회·정정하는 화면입니다.

## 7. 거래처 소속 사용자와 대화방

- 거래처마다 업체와 거래하는 **거래 대화방**(`TB_DLV_PARTNER.ROOM_ID`)을 둘 수 있습니다. 대화방에서 입력한 요청은 그 거래처 기준으로 분석됩니다.
- 거래처를 초대하면 해당 매장 사용자를 `TB_DLV_PARTNER_MBR`에 등록하고, 거래 대화방(N:N: 업체 사장·관리자 + 거래처 소속)을 함께 개설합니다.
