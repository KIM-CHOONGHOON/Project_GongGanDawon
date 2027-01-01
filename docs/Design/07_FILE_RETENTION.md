# 07. 파일 관리 · 15일 보관 정책

> **2027-01-01 변경(D-55)**: R2 키를 등록하기 전까지 모든 파일을 PC 저장소 `STORAGE_ROOT\gonggandawon\{대분류}\{중분류}`에 저장합니다. R2 내용은 옮긴 뒤에 적용합니다. 기준 `docs/Design/15_COMMON_POLICY.md` §1.
>
> **2027-01-01 구현(D-63)**: 업무 증빙은 `Task\Evidence\{연월}\{임의 32자리}.{확장자}`에 저장하고 `common/storage.js`로만 읽고 씁니다. `R2_OBJECT_KEY`는 `SAVE_KEY`로 바꾸고 `FILE_STORE_CD`(LOCAL / R2)를 더했습니다. Presigned URL 대신 서버가 권한과 보관 기간을 확인해 읽어 줍니다. HEIC는 받지 않고, 사진은 촬영 위치 정보를 지운 JPEG로 바꿉니다. `batch/fileExpireBatch.js`가 서버 시작 1분 뒤와 매시간 만료 파일을 영구 삭제합니다.

> **기록용 (2027-01-01, D-53)**: 배송 기능은 다른 프로젝트로 분리했습니다. 이 문서의 배송 내용은 이 저장소에 더 이상 구현되어 있지 않습니다(마지막 코드: git 태그 `delivery-split-base`).

> 설계서 v1.0 · 2026-12-20 · 목차: [README.md](README.md) · 요구사항 R-4.2 · 결정 D-03, D-07
>
> **2026-12-27 변경(D-47)**: `TB_DLV_FILE`(배송 사진)은 R2 대신 **로컬 저장소** `C:\GongGanDaWon_Storage\shipping\{COMPANY_ID}\{배송일자 YYYYMMDD}\{임의 이름}.jpg`에 둡니다. 아래 표의 R2 키·Presigned URL·수명 주기 내용은 `TB_COMM_FILE`에만 해당합니다. 올릴 때 서버가 1,600px JPEG로 바꾸고 촬영 정보를 지우며(HEIC 불가), 볼 때도 서버가 권한과 보관 기간을 확인한 뒤 전달합니다. 만료 처리는 `batch/fileExpireBatch.js`(매시)가 하고, 파일 백업은 운영자가 준비합니다.

## 1. 테이블 구성 (D-03)

| 테이블 | 대상 | 보관 기간 | 비고 |
|---|---|---|---|
| `TB_COMM_FILE` (신규) | 대화방 첨부, 업무 증빙, 팀 일정 증빙 등 **대화·업무 영역 파일** | 업로드 후 **15일** (`FILE_RETENTION_DAYS`) | `REF_TYPE_CD` + `REF_ID`로 대상 연결. `TB_TASK_FILE`을 대체 |
| `TB_DLV_FILE` (신규) | 배송 수거·배송 증빙, 반품 사진 등 **배송 영역 파일** | 업체 설정 `TB_DLV_COMPANY.FILE_RETENTION_DAYS` (기본 15, 1~90) | 업체 단위 분리(`COMPANY_ID`), 배송 요청·상태 이력과 직접 연결 |
| `TB_TASK_FILE` (기존) | – | – | **삭제 (2026-12-20)**. 연관 ID 수정(F-05) 완료, 개발 DB 생성 전이라 이관 없음 (§6) |

배송 파일을 따로 두는 이유:
- 업체마다 보관 기간이 다를 수 있고, 업체 단위로 조회·분리해야 합니다.
- 배송 증빙은 분쟁 대응에 쓰이므로 대화 파일과 정책을 분리합니다.
- 배송 화면은 대화·업무 화면과 Query를 공유하지 않습니다(격리 원칙).

## 2. 공통 컬럼 (두 테이블 공통)

| 컬럼 | 설명 |
|---|---|
| `ORG_FILE_NM`, `FILE_EXT`, `FILE_SIZE`, `MIME_TYPE`, `FILE_TYPE_CD` | 원본 이름·확장자·크기·형식 (`IMAGE` / `DOC`) |
| `SAVE_KEY` | 저장 키 — 기본 폴더 아래 상대 경로 (유니크, R2 객체 키로 그대로 씀, D-63에 `R2_OBJECT_KEY`에서 변경) |
| `FILE_STORE_CD` | 파일이 있는 곳 `LOCAL` / `R2` (D-63) |
| `EXPIRE_DT` | 만료 일시 = 업로드 일시 + 보관 일수. **등록 시 서버가 계산**, 클라이언트 입력을 믿지 않음 |
| `FILE_STS_CD` | `ACTIVE` 다운로드 가능 / `EXPIRED` 보관 기간 만료 / `DELETED` 삭제 (공통 코드 `FILE_STS`) |
| `PURGE_DT` | R2 객체 실제 삭제 확인 일시 |
| `DEL_YN` | 논리 삭제 (관리자·업로더 삭제) |

## 3. R2 객체 키

| 테이블 | 키 형식 | 예 |
|---|---|---|
| `TB_COMM_FILE` | `comm/{REF_TYPE}/{REF_ID}/{FILE_ID}.{ext}` | `comm/TASK/T000000012/C00000000031.jpg` |
| `TB_DLV_FILE` | (R2 미사용, D-47) `shipping\{COMPANY_ID}\{YYYYMMDD}\{임의 이름}.jpg` | `shipping\B000000003\20261227\…jpg` |

- 기존 규칙(`task/{TASK_ID}/{FILE_ID}.{ext}`)은 `TB_TASK_FILE` 삭제와 함께 폐지했습니다(2026-12-20).
- 접두사(`comm/`, `dlv/`)별로 R2 수명 주기 규칙을 걸 수 있게 나눕니다.

## 4. 만료 처리 (3중 장치)

| 장치 | 처리 | 주기 |
|---|---|---|
| ① 다운로드 차단 | Presigned GET 발급 전 `FILE_STS_CD = 'ACTIVE' AND EXPIRE_DT > NOW()` 확인. 아니면 `4040` + `code` 상세 `FILE_EXPIRED` | 요청 시 |
| ② 만료 배치 | `EXPIRE_DT <= NOW()`인 `ACTIVE` 행을 `EXPIRED`로 변경하고 R2 객체 삭제 → `PURGE_DT` 기록 | 매시 정각 (`backend/src/batch/fileExpireBatch.js`, 공통 인프라) |
| ③ R2 수명 주기 규칙 | `comm/` 접두사 객체를 **16일** 후 자동 삭제 (배치 실패 대비 안전망, 15일 + 1일 여유) | R2 설정 |

- (폐지, D-47) `dlv/` 접두사는 업체마다 보관 기간이 달라 R2 규칙은 **최대치 91일**로 두고, 실제 만료는 배치가 처리합니다.
- 업로드 직후 Presigned GET은 유효 10분입니다. 만료 직전에 받은 URL도 10분 안에만 유효하므로 만료 후 노출 시간은 최대 10분입니다.

## 5. 화면 표시

| 상태 | 썸네일·파일 카드 표시 |
|---|---|
| `ACTIVE`, 만료까지 2일 초과 | 정상 표시 |
| `ACTIVE`, 만료까지 2일 이하 | 우측 하단 캡션 "n일 후 만료" (`#D99B52`) |
| `EXPIRED` | 회색 자리표시자(텍스트 `#3D2B1F` 40%) + "보관 기간(15일)이 지나 다운로드할 수 없습니다" + 원본 파일명 |
| `DELETED` | "삭제된 파일입니다" |

- 메시지 본문(`TB_CHAT_MSG.MSG_CN`)은 삭제하지 않습니다. 파일 메시지는 파일 정보만 만료 상태로 바뀝니다.

## 6. `TB_TASK_FILE` → `TB_COMM_FILE` 전환 계획

| 단계 | 작업 | 시점 |
|---|---|---|
| 1 | `TB_COMM_FILE` 생성, `TB_TASK_FILE`은 DEPRECATED 주석 (이번 작업) | 완료 |
| 2 | 연관 ID 수정 요청: `*_TSK_STS_REG_010200`(APP·WEB), `W_Dawon_TSK_STS_REG_510200`, `*_CHT_ROM_DTL_020000`(APP·WEB) — Query 대상 테이블을 `TB_COMM_FILE`로 교체, 관리자 삭제 30일 보관 규칙을 15일 만료 규칙으로 변경 | 완료 (2026-12-20, F-05) |
| 3 | `TB_CHAT_MSG.FILE_ID`가 `TB_COMM_FILE`을 가리키도록 FK 변경 (`TB_TASK_FILE` FK 제거) | 완료 (`FK_CHAT_MSG_04`, `TB_COMM_FILE` 생성 뒤 ALTER) |
| 4 | 운영 데이터가 있으면 이관 SQL 실행 후 `TB_TASK_FILE` 삭제(DDL 승인) | 완료 — 개발 DB 생성 전이라 DDL에서 바로 삭제 (2026-12-20) |

> 현재 코드가 없으므로 2~4단계 비용이 가장 낮을 때 처리하는 것을 권장합니다.

## 7. 업로드 제한

| 항목 | `TB_COMM_FILE` | `TB_DLV_FILE` |
|---|---|---|
| 허용 형식 | 이미지 `jpg·jpeg·png·webp·heic`, 문서 `pdf·xlsx·docx·pptx·hwp·txt` | 이미지만 `jpg·jpeg·png·webp·heic` |
| 크기 | 파일당 20MB, 1회 10개 | 파일당 10MB, 1회 5개 (기사 앱에서 자동 압축) |
| 발급 | Presigned PUT 10분 | 확인 요청과 함께 서버로 전송 (D-47) |
