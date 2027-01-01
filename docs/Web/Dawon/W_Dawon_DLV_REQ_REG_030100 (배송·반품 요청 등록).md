# W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록)

> **삭제된 화면 (2027-01-01, D-53)** — 배송 기능은 다른 프로젝트에서 개발합니다. 아래 내용은 기록용이고, 마지막 코드는 git 태그 `delivery-split-base`에 있습니다.

> WEB 일반 사용자 화면 · 대응 APP `A_Dawon_DLV_REQ_REG_030100` · 대응 관리자 `W_Dawon_DLV_REQ_REG_530100`

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 채널 / 영역 | WEB / **일반 사용자** (`PGM_AREA_CD = USER`) |
| 분류 | 배송(`DLV`) > 요청(`REQ`) > 등록(`REG`) |
| 일련번호 | `030100` (Root 03 / Child 01 — 대분류 `DLV` 단위 채번) |
| 대응 APP | `A_Dawon_DLV_REQ_REG_030100` — 기능·입출력 동일, 코드는 별도(격리 원칙) |
| 대응 관리자 | `W_Dawon_DLV_REQ_REG_530100` 배송 요청 장애 대응 대리 등록 |
| 상위 화면 | `W_Dawon_DLV_REQ_LST_030000` 배송 요청 통합 목록 |
| 주 사용자 | 소매점·도매점 (관리자 대리) |
| 진입 | 거래처 사용자 홈 "배송 요청", `W_Dawon_DLV_REQ_LST_030000` "대리 등록" |
| 이동 화면 | 등록 후 `W_Dawon_DLV_REQ_DTL_030200` |
| 화면 경로 | `/web/dawon/dlv/req/reg/030100` |
| 접근 권한 | `requireAuth` + (`requirePartnerMember` **또는** `requireCompanyRole(OWNER, MANAGER)`) |
| 근거 설계서 | `docs/Design/` `03_DLV_FLOW.md` §1·§3, `05_DLV_PARSER.md` 전체 |
| 목적 | 약속어(예: `동대문A>강남슈즈 대2 중1 신발 @내일10시`)나 일상 문장으로 배송·반품 요청을 입력하면 분석 결과를 확인 카드로 보여 주고, 사용자가 확정하면 등록 |

**화면 구성 (WEB 일반 사용자 레이아웃, 중앙 모달 960×720 (좌측 입력 / 우측 확인 카드))**

| 영역 | 구성 |
|---|---|
| 좌측 (420px) | 입력창(Enter 분석, Shift+Enter 줄바꿈), 약속어 도움말, 최근 등록 5건(다시 쓰기) |
| 우측 | 확인 카드 목록(카드별 "등록"/"수정"/"제외"), 하단 "전체 등록" |
| 하단 | "취소"(보조) / "전체 등록"(기본) |

**동작 규칙**
- 분석은 **약속어 규칙 → (부족하면) AI** 순서. 업체 설정 `PARSE_LLM_YN='N'`이면 AI 단계 생략
- 등록은 사용자가 확정한 값으로만 합니다(자동 등록 없음). 확정 값이 분석 결과와 다르면 `FINAL_JSON`에 저장
- 거래처 소속 사용자는 자기 거래처가 출발지(배송·도매) 또는 도착지(배송·소매)/출발지(반품·소매)여야 함
- 배송은 도매 → 소매, 반품은 소매 → 도매만 허용. 위반 시 `4000`
- 실시간 요청이 업체 마감 시각(`CUTOFF_TM`) 이후면 `DLV_DT`를 다음 날로 하고 응답 `nextDayYn='Y'`로 안내
- 예약 희망 일시는 현재 이후, 30일 이내
- 연관 후속 수정(이 문서 범위 밖, 별도 요청): F-01 대화방 메인(`*_CHT_ROM_DTL_*`) 확인 카드 "요청 등록" — 그 화면 BE에 별도 구현

## 2. ID 매핑

| 구분 | ID | 파일 |
|---|---|---|
| FE | `W_Dawon_DLV_REQ_REG_030100` | `Web/Dawon/src/pages/user/dlv/W_Dawon_DLV_REQ_REG_030100.jsx` |
| BE | `W_Dawon_DLV_REQ_REG_030100` | – |
| Route | `Route_W_Dawon_DLV_REQ_REG_030100` | `backend/src/routes/web/user/dawon/dlv/Route_W_Dawon_DLV_REQ_REG_030100.js` |
| Service | `Service_W_Dawon_DLV_REQ_REG_030100` | `backend/src/services/web/user/dawon/dlv/Service_W_Dawon_DLV_REQ_REG_030100.js` |
| Query 파일 | `Query_W_Dawon_DLV_REQ_REG_030100` | `backend/src/queries/web/user/dawon/dlv/Query_W_Dawon_DLV_REQ_REG_030100.js` |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000001` | 내 거래처 조회 (수락·활동 소속 또는 직원 확인된 사업자 회원) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000002` | 업체 설정 조회 (마감 시각·자동 접수·AI 사용) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000003` | 거래처·별칭 사전 조회 (업체 단위, 사용 중) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000004` | 약속어 키워드 조회 (시스템 기본 + 업체) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000005` | 분석 이력 등록 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000006` | 분석 이력 확정·거절 갱신 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000007` | 배송 요청 등록 (전표번호 포함) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000008` | 요청 품목 등록 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000009` | 상태 이력 등록 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000010` | 거래 대화방 안내 메시지 등록 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000011` | 대화방 최근 메시지 갱신 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000012` | (보류 2026-12-26, 현황 화면 개발 때) 당일 현황 집계 (요청·취소·미배차 건수, 크기별 수거·배송 완료 합계) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000013` | 출발·도착 거래처 확인 (같은 업체·사용 여부·유형·대화방ID) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000014` | 거래처 별칭 등록 (관리자 학습) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000015` | (폐지 2026-12-26) 업체 키워드 등록 (관리자 학습) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000016` | 전표번호 채번 (업체·배송일자 MAX FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000017` | 요청 단위 종류 등록 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000018` | 전표번호로 요청 조회 (취소 약속어, 같은 업체·일자) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000019` | 업체 설정 잠금 조회 (등록을 한 줄로 세움, FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000020` | 내가 활동 중인 사장·관리자인 업체 목록 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000021` | 같은 날·같은 구간 요청 (취소 제외, 중복 확인) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000022` | 상대 쪽 같은 건 확인 (CONFIRM_SIDE_DT) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000023` | 내 분석 이력 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000024` | 내가 최근 등록한 요청 5건 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000025` | 거래처 방 참여자별 안 읽은 수 (room:updated 발신용) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000026` | 거래처 방에서 보일 내 이름 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000027` | 반품할 원 배송 잠금 조회 (FOR UPDATE) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000028` | 매입 요청 판매점 확인 (요청 또는 자동 접수로, 버전 증가) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000029` | 판매점에서 확인할 사람 (수락·활동 직원, 확인된 사업자 회원) |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000030` | 확인할 매입 알림 등록 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000031` | 판매점이 확인할 오늘 매입 요청 |
| Query | `Query_W_Dawon_DLV_REQ_REG_030100_000032` | 조회 — 그날 등록한 요청 (유형·내 거래처) |

## 3. 입출력 스펙

- 공통 요청 헤더: `Authorization: Bearer {JWT}`, `X-Company-Id: {COMPANY_ID}`(현재 선택한 배송업체, 업체 개설 API 제외). 서버는 권한 미들웨어가 검증한 업체ID만 Query 조건에 씁니다.
- 응답: `{ success, code, message, data }` / 오류 코드 `4000` 입력 · `4010` 인증 · `4030` 권한(업체 역할·업체 상태) · `4040` 없음 · `4090` 중복·버전 충돌(최신 상태를 `data`로 반환) · `5000` 서버

### 3.1 `GET /api/web/dawon/dlv/req/reg/030100/init` — 초기 정보

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Response `data.myPartners[]` | `partnerId`, `partnerNm`, `partnerTypeCd`, `companyId`, `companyNm` |  |  | 거래처 소속일 때 |
| `data.company` | `cutoffTm`, `parseLlmYn`, `autoAcceptYn` |  |  |  |
| `data.codes` | `bagSize[]`, `productType[]` |  |  | 공통 코드 |

**처리 순서 (Service)**
1. `_000001` 소속 거래처·업체 → `_000002` 업체 설정

### 3.2 `POST /api/web/dawon/dlv/req/reg/030100/parse` — 문구 분석

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `rawText` | string(2000) | Y |  |
|  | `senderPartnerId` | string | N | 거래처 소속이면 필수, 관리자 대리면 요청 거래처 |
| Response `data` | `parseLogId` | string |  |  |
|  | `parseMethodCd` | string |  | `RULE` / `LLM` |
|  | `requests[]` | array |  | `05_DLV_PARSER.md` §6 스키마 (거래처는 ID·이름·후보로 변환) |

**처리 순서 (Service, 단일 트랜잭션)**
1. `_000003` 거래처·별칭 사전, `_000004` 키워드로 약속어 규칙 분석
2. 필수값(상대 거래처, 품목 1개 이상)이 비었고 AI 사용이면 공통 어댑터 `common/ai/dlvParser` 호출(거래처는 순번 키로 전달, 전화·상세 주소 미전송)
3. `PARSE_LOG_ID` 채번 → `_000005` 분석 이력 등록(방법·버전·모델·토큰·소요 시간)
4. AI 실패·거절(`stop_reason=refusal`)이면 `PARSE_STS='FAILED'`로 기록하고 `requests=[]` + "직접 입력" 안내

### 3.3 `POST /api/web/dawon/dlv/req/reg/030100` — 요청 등록 (확정)

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `parseLogId` | string | N | 분석 경유 시 |
|  | `requests[]` | array | Y | 1~10건 |
|  | `requests[].dlvTypeCd` | string | Y | `DELIVERY` / `RETURN` |
|  | `requests[].dlvModeCd` | string | Y | `IMMEDIATE` / `RESERVED` |
|  | `requests[].hopeDt` | string | 예약 Y |  |
|  | `requests[].fromPartnerId`, `toPartnerId` | string | Y |  |
|  | `requests[].items[]` | array | Y | `{ bagSizeCd, bagQty(1~999), productTypeCd }`, 1~10행 |
|  | `requests[].reqMemo` | string(500) | N |  |
|  | `learn.aliases[]` | array | N | 관리자만 `{ partnerId, aliasNm }` |
|  | `learn.keywords[]` | array | N | 관리자만 `{ keywordTypeCd, keyword, mapValue }` |
| Response `data.list[]` | `dlvReqId`, `dlvStsCd`, `dlvDt`, `nextDayYn` |  |  |  |

**처리 순서 (Service, 단일 트랜잭션)**
1. 건마다 `_000013` 출발·도착 거래처 확인(같은 업체·사용 중·유형 방향) → 위반 `4000`
2. `_000002` 업체 설정으로 `DLV_DT`·초기 상태 결정(`AUTO_ACCEPT_YN='Y'`면 `ACCEPTED`)
3. `DLV_REQ_ID` 채번 → `_000007` 요청 등록(묶음 기준 = 소매점, `TOTAL_BAG_QTY` 합계) → `_000008` 품목 → `_000009` 상태 이력
4. `parseLogId`가 있으면 `_000006` 확정(`CONFIRMED`, `FINAL_JSON`)
5. 관리자 학습 요청이면 `_000014` 별칭 / `_000015` 업체 키워드 등록
6. 거래처에 거래 대화방이 있으면 `_000010` 안내 메시지("배송 요청 n건이 등록되었습니다") → `_000011` 최근 메시지 갱신
7. 커밋 후 `dlv:requested`(건별), `_000012` 집계 → `dlv:stats`, `message:new`

### 3.4 `PUT /api/web/dawon/dlv/req/reg/030100/parse/reject` — 분석 결과 버리기

| 구분 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| Request | `parseLogId` | string | Y |  |

**처리 순서 (Service)**
1. `_000006` `REJECTED`

**AI 분석 (공통 어댑터 `common/ai/dlvParser.js`)**

| 항목 | 규칙 |
|---|---|
| 모델 | `.env` `DLV_PARSER_MODEL` (기본 `claude-opus-5-5`), 구조화 출력(`output_config.format`)으로 §6 스키마만 수신 |
| 거절 대비 | 서버 대체 모델 설정(`fallbacks: "default"`, 베타 `server-side-fallback-2026-07-01`) 사용, 응답마다 `stop_reason` 확인 |
| 전송 정보 | 원문, 거래처 이름·별칭·유형(순번 키), 오늘 날짜·시각. 전화번호·상세 주소·사업자번호·사용자 이름 전송 금지 |
| 시간 제한 | 10초. 초과 시 `FAILED` + 직접 입력 안내 |

- 대화방 메시지에서 바로 요청을 만드는 확인 카드는 이 화면의 API를 호출하지 않습니다(격리 원칙). 대화방 메인 화면 후속 수정(F-01)에서 그 화면의 BE에 별도로 둡니다.

### 3.5 후속 수정 반영 (F-10·F-13, 2026-12-20)

근거: `05_DLV_PARSER.md` §3 (약속어 v1.1, 결정 D-17).

**약속어 v1.1 규칙 (분석 단계)**
- 형식 `[번호.] 출발>도착>수량>종류 [@일시] [#메모]`. 구분 기호 `>`·`/`·`-` 동일. 번호 `1.` 배송(생략 시 배송), `2.` 취소, `3.` 반품. 한글 `배송`·`취소`·`반품`도 인정. v1.0 공백 형식도 계속 인정.
- 종류는 쉼표로 여러 개 → 요청 단위 목록 `products[]`(없으면 `ETC`). 봉투별 `items[].productTypeCd`는 선택값.
- `2.0015` / `2.1219-0015` / `취소 0015`: 등록하지 않고 `_000018`로 요청을 찾아 **취소 확인 카드**를 돌려줍니다. 카드의 "취소하기"는 `W_Dawon_DLV_REQ_DTL_030200`(해당 `dlvReqId`)으로 이동해 그 화면에서 취소합니다.
- 여러 줄 = 요청 여러 건(카드 여러 장).

| 구분 | 필드 | 타입 | 설명 |
|---|---|---|---|
| parse 응답 추가 | `cards[].actionCd` | string | `DELIVERY` / `RETURN` / `CANCEL` |
| | `cards[].products[]` | array | `productTypeCd` 목록 |
| | `cards[].cancelTarget` | object | CANCEL일 때 `{ dlvReqId, slipDispNo, fromPartnerNm, toPartnerNm, dlvStsCd }`, 못 찾으면 NULL + "전표를 찾을 수 없습니다" |
| 등록 Request 추가 | `requests[].products[]` | array | 1~10개, `PRODUCT_TYPE` 코드 |
| 등록 Response 추가 | `requests[].slipNo`, `slipDispNo` | string | |

**등록 처리 순서 추가 (같은 트랜잭션)**: `_000007` 직전에 `_000016`로 `(COMPANY_ID, DLV_DT)` 기준 `MAX(SLIP_NO)+1`(4자리, `9999` 초과 시 `4090`) → `_000007`에 `SLIP_NO` 저장 → `_000008` 품목 → `_000017` 종류 등록.
- 접근 권한: `requirePartnerMember`는 `TB_DLV_PARTNER_MBR.ACTIVE_YN='Y'` AND `JOIN_STS_CD='ACCEPTED'`만 통과합니다(F-10). 수락 전 소속은 요청할 수 없습니다.

### 3.6 개발 확정 사항 (D-39, 2026-12-26)

**이 절이 앞 절의 내용보다 우선합니다.**

**등록할 수 있는 사람** — `X-Company-Id`의 운영(`ACTIVE`) 업체에서 아래 중 하나. Service가 요청마다 DB로 확인하고, 아니면 `4030` `NOT_DLV_MEMBER`(없는 업체도 같은 응답)
- 그 업체의 활동 사장·관리자 (대신 등록, 모든 거래처)
- 그 업체 거래처의 수락·활동 소속. 내 거래처가 출발 또는 도착이어야 함(`NOT_OWN_PARTNER`)
- 직원 확인(`VERIFIED`)을 마친 판매점·구매점 회원 — 같은 사업자등록번호의 도매점·소매점 거래처를 내 거래처로 봄(D-34)
- 대화방 배송의 조건(참여자 모두 사업자 확인, 출발·도착 회원 모두 참여)은 이 화면에 적용하지 않음. 대화방 규칙은 바꾸지 않음

| API | 확정 내용 |
|---|---|
| `GET /companies` | 신규. 요청할 수 있는 업체 `list[]`(`companyId`·`companyNm`·`companyStsCd`·`managerYn`). 2곳 이상이면 화면에서 고르고 주소 `?companyId=`로 유지 |
| `GET /init` | `company`(`cutoffTm` 포함)·`managerYn`·`myPartners[]`·`partners[]`·`today`·`lateYn`. 거래처는 **이름·유형만**(주소·전화·별칭 제외) |
| `GET /recent` | 신규. 내가 이 업체에 최근 등록한 5건 — "다시 쓰기"용 |
| `POST /parse` | 규칙 분석만(AI 없음), 최대 10줄(`TOO_MANY_LINES`). 응답 `detectedYn`·`cards[]`. **한 줄 = 카드 1장 = 분석 이력 1행**(`cards[].parseLogId`), 못 읽으면 `FAILED` 1행. 카드에 `duplicates[]`·`reqSideCd`·`warnings[]` |
| `POST /` | **1건씩** 등록. `parseLogId`·`dlvTypeCd`·`fromPartnerId`·`toPartnerId`·`items[{bagSizeCd, qty}]`(크기마다 한 줄, 1~999)·`products[]`(5개까지, 없으면 `ETC`)·`memo`(200자)·`learnYn`·`dupActionCd`·`dupDlvReqId`·`dupReason`. 응답 `dlvReqId`·`slipDispNo`·`dlvStsCd`·`lateYn`·`sameYn`·`confirmedYn`·`reqSideCd`·`roomCnt` |
| `PUT /parse/reject` | 내가 이 화면에서 만든 카드만 |

- **당일만**(D-34): 예약·희망 일시는 `4000` `TODAY_ONLY`, 약속어의 `@일시`는 무시(`TIME_IGNORED`). 마감 시각 뒤에도 오늘로 받고 `lateYn='Y'`. `nextDayYn` 폐지
- **중복**: 같은 날·같은 구간이 있으면 `4090` `DUPLICATE` → 같은 건 확인(`SAME`, 새로 등록하지 않음) 또는 추가 요청(`ADD`, 사유 2자 이상). 업체 행과 전표 범위를 잠가 동시 등록도 한 줄로 처리
- **저장**: `REQ_USER_ID`는 등록한 사람. `FROM_USER_ID`·`TO_USER_ID`는 등록한 사람의 거래처 쪽만 채우고 모르는 쪽은 NULL. `ROOM_ID`는 NULL
- **거래처 방 알림**: 출발·도착 거래처의 열린 거래처 방 **두 곳**에 배송 카드 메시지(`DLV`). 메모는 넣지 않음. 등록한 사람이 참여하지 않는 상대 거래처 방에도 보낸 사람 이름(대화명, 없으면 실명)이 보임
- **학습**: 사장·관리자만, 거래처 별칭만(`learnYn`). 다른 거래처가 이미 쓰는 이름이면 저장하지 않음. 키워드 학습(`_000015`)은 폐지 — 대화방의 요약어 관리에서 추가
- **취소 약속어**(`2.0015`): 내 거래처 요청이면 내용과 상세 화면(`W_Dawon_DLV_REQ_DTL_030200`) 링크를 보여 줌. 취소는 상세 화면에서 (D-43)
- **반품할 원 배송**(`orgDlvReqId`, D-43): 상세 화면의 "반품 요청"으로 들어오면 반대 방향 카드를 채움. 배송 완료·3개월 이내·같은 구간만(`ORG_NOT_DELIVERED`·`ORG_TOO_OLD`·`ORG_MISMATCH`), 같은 구간 확인은 그대로 적용
- **반품**: 직접 입력·약속어로 등록. 배송 완료된 원 배송을 골라 연결(`ORG_DLV_REQ_ID`)하는 기능은 상세 화면 개발 때 추가
- **화면**: 상위 목록(`W_Dawon_DLV_REQ_LST_030000`)이 없어 모달 대신 독립 페이지. 왼쪽 입력·최근 등록 / 오른쪽 확인 카드. "모두 등록"은 등록할 수 있는 카드를 한 건씩 차례로 등록하고 막힌 카드는 이유와 함께 남김
- **진입**: 헤더 "배송 요청", `W_Dawon_DLV_REQ_LST_030000`의 "대신 등록" 버튼(운영 업체, D-40)
- `dlv:requested`·`dlv:stats`(업체 채널)와 현황 집계 `_000012`는 현황 화면 개발 때 구현

### 3.7 개발 확정 사항 (D-45, 2026-12-27)

**이 절이 앞 절의 내용보다 우선합니다.**

| API | 내용 |
|---|---|
| `GET /inquiry?inquiryDt=&dlvTypeCd=` | 신규. 그날 **등록한** 내 거래처의 배송·매입·반품과 유형별 건수·봉투 합계(취소는 합계에서 제외). 비우면 오늘, 최근 3개월까지(`rangeErrorYn`). 업체 사장·관리자는 업체 전체 |
| `GET /waiting` | 신규. 판매점이 확인할 오늘 매입 요청 |
| `POST /parse` | `actionCd`에 `PURCHASE`(매입)·`INQUIRY`(조회) 추가 |
| `POST /` | `dlvTypeCd`에 `PURCHASE` 추가. 요청한 쪽에 따라 서버가 바로잡음 — 구매점의 배송은 매입, 판매점의 매입은 배송, 업체 관리자는 고른 그대로 |

- **매입**: 구매점이 등록하면 `WAIT_SELLER`(판매점 확인 대기) → 판매점이 확인하면 `REQUESTED`(자동 접수면 `ACCEPTED`). 업체가 대신 올렸거나 판매점도 내 거래처면 확인을 건너뜀. 물건 방향은 배송과 같음(판매점 → 구매점)
- **같은 구간 확인**: 배송과 매입을 함께 비교. 판매점·업체가 구매점의 매입을 "같은 건"으로 고르면 판매점 확인을 마친 것으로 봄
- **반품**: 배송 완료된 배송·매입 요청에만 연결
- **화면**: 유형 버튼은 거래처에 맞는 것만 표시, "확인할 매입 요청" 목록(판매점), "등록 조회" 카드

## 4. 연관 테이블

| 테이블 | 사용 | 비고 |
|---|---|---|
| `TB_DLV_REQ` | SELECT, INSERT, UPDATE | 중복 확인·최근 등록, 같은 건 확인 `CONFIRM_SIDE_DT` (D-39) |
| `TB_DLV_COMPANY_MBR` | SELECT | 사장·관리자 확인 (D-39) |
| `TB_USER` | SELECT | 확인된 사업자 회원, 표시 이름 (D-39) |
| `TB_CHAT_ROOM_MBR` | SELECT | 거래처 방 참여자·취소 안내 (D-39) |
| `TB_DLV_REQ_ITEM` | INSERT |  |
| `TB_DLV_STATUS_LOG` | INSERT | `BEFORE_STS_CD` NULL |
| `TB_DLV_PARSE_LOG` | INSERT, UPDATE | 원문 1년 보관 |
| `TB_DLV_PARTNER` | SELECT |  |
| `TB_DLV_PARTNER_ALIAS` | SELECT, INSERT |  |
| `TB_DLV_PARTNER_MBR` | SELECT |  |
| `TB_DLV_COMPANY` | SELECT |  |
| `TB_DLV_KEYWORD` | SELECT, INSERT |  |
| `TB_CHAT_MSG` | INSERT |  |
| `TB_CHAT_ROOM` | UPDATE |  |
| `TB_DLV_REQ_PRODUCT` | INSERT | 요청 단위 종류 (F-13) |

## 5. 소켓 이벤트 / R2 처리

### 5.1 소켓

| 방향 | 이벤트 | 채널 | Payload | 시점 |
|---|---|---|---|---|
| 발신(BE) | `dlv:requested` | `company:{COMPANY_ID}`, 요청자 `user:{USER_ID}` | `{ dlvReqId, dlvTypeCd, dlvModeCd, dlvDt, fromPartnerNm, toPartnerNm, items[], dlvStsCd }` | 등록 커밋 후 |
| 발신(BE) | `dlv:stats` | `company:{COMPANY_ID}` | 당일 현황 집계 객체 (`06_REALTIME_DASHBOARD.md` §3) | 커밋 후, 업체별 1초 디바운스 |
| 발신(BE) | `message:new`, `room:updated` | `room:{ROOM_ID}`, 참여자 `user:{USER_ID}` | 안내 메시지 | 거래 대화방이 있을 때 |

- (D-39) 현재 발신: 거래처 방 두 곳에 `message:new`·`dlv:changed`, 참여자 `user:{USER_ID}`에 `room:updated`. 커밋 뒤 발신하며, 발신에 실패해도 등록은 유지. 업체 채널 이벤트 두 개는 현황 화면 개발 때 추가

### 5.2 R2

- R2 처리 없음.

- (F-13) `dlv:requested` payload에 `slipNo`, `slipDispNo`, `products[]` 추가

## 6. 수정·삭제 이력

| 일자 | 구분 | 내용 | 작성 |
|---|---|---|---|
| 2026-12-20 | 신규 | WEB 일반 사용자 화면 최초 작성 (대응 APP `A_MeerKat_DLV_REQ_REG_030100` 기준) | Claude Code |
| 2026-12-20 | 수정 | F-10·F-13 반영: 약속어 v1.1(번호형·구분 기호·전표 취소), 전표번호 채번, 요청 단위 종류, 수락 소속만 요청 | Claude Code |
| 2026-12-21 | 수정 | ID 채번 체계 변경(D-26): 옛 ID `WEB_DLV_REQ_REG_030100` → `W_MeerKat_DLV_REQ_REG_030100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), API·화면 URL에 제품 `meerkat` 추가, 화면 파일 `Web/MeerKat/src/pages/`, 서버 파일 `backend/src/…/meerkat/`, 문서 위치 `docs/Web/MeerKat/` | Claude Code |
| 2026-12-21 | 수정 | 공간다원 단일 제품·공간톡 통합(D-29): 옛 ID `W_MeerKat_DLV_REQ_REG_030100` → `W_Dawon_DLV_REQ_REG_030100` (BE·Route·Service·Query ID 같은 규칙, 일련번호·Query 순번 유지), URL `/meerkat/` → `/dawon/`, 문서 폴더 `docs/Web/Dawon/`, 미어캣 표기 → 공간톡·공간톡 심볼 | Claude Code |
| 2026-12-26 | 수정 | D-39 확정·FE·BE 개발 완료: 등록 자격, 당일만·중복 확인, 카드별 1건 등록, 거래처 방 두 곳 알림, `GET /companies`·`GET /recent` 신규. Query 16개 구현·`_000019`~`_000026` 신규, `_000012` 보류·`_000015` 폐지 | Claude Code |
| 2026-12-26 | 수정 | D-40: 사장·관리자에게 요청 목록 이동 버튼 추가 | Claude Code |
| 2026-12-26 | 수정 | D-43: 취소 약속어를 상세 화면으로 연결, 반품할 원 배송(`orgDlvReqId`) 연결, 최근 등록에 상세 링크. Query `_000027` 신규·`_000018` 변경 | Claude Code |
| 2026-12-27 | 수정 | D-45 확정·FE·BE 개발 완료: 매입 유형·판매점 확인 대기, 등록 조회(`GET /inquiry`), 확인할 매입(`GET /waiting`) 추가. Query `_000028`~`_000032` 신규 | Claude Code |
| 2027-01-01 | 삭제 | 배송 기능 분리(D-53): Frontend·Backend 코드 삭제. 보관본은 git 태그 `delivery-split-base`. ID·Query 번호는 다시 쓰지 않음 | Claude Code |
