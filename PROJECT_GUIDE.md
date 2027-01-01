# PROJECT_GUIDE — 공간다원(GongganDawon) 프로젝트 공통 가이드

> **원본 문서**입니다. `CLAUDE.md`, `.claude/rules/*.md`, `.cursor/rules/*.mdc`는 이 문서의 요약본입니다.
> 최초 작성: 2026-12-20 / 소유: 공간다원(GongGnDawon)

---

## 0. 회사·플랫폼 개요 (2026-12-21, 설계: `docs/Design/12_GONGGAN_HOMEPAGE.md`)

| 항목 | 내용 |
|---|---|
| 회사 | **공간다원** — 웹·앱 플랫폼을 개발·배포하는 플랫폼 회사 |
| 사업자 정보 (2026-12-21) | 상호 공간다원 · 대표 김충훈 · 사업자등록번호 199-34-01487 (일반과세자, 개업 2026-05-14) · 주소 서울특별시 서대문구 신촌로1길 90-5, 1동 1층 1호 (창천동, 수목쌈지) · 전화 031-979-3457 · 이메일 gonggandawon_corp@gmail.com. 근거: 사업자등록증명(2026-12-04 발급). 홈페이지 Footer(`Web/Dawon/src/layouts/WebUserLayout.jsx`)에 표시. 통신판매업 신고번호는 미등록(신고 시 추가) |
| 플랫폼 | **하늘꽃송이**(장례 역경매) · **쓸고딱고**(청소 청약) · **버스탐스**(버스 임대 청약) · **온암공간갤러리**(작품 미리 걸기·구매) · **공간톡**(일정·대화 공유, 2026-12-21 미어캣에서 이름 변경). 계속 늘어날 수 있음 |
| 중심 방향 (2027-01-01, D-50) | **여러 플랫폼의 기획·개발·유지보수를 관리하는 사내 시스템**. 플랫폼을 프로젝트로 등록해 개발 방향을 정하고, 승인된 AI 개발 프롬프트를 만듦(대분류 `PRJ`, 직원 전용). 공간톡과 홈페이지는 그대로 유지하고, 배송 기능은 다른 프로젝트로 분리(D-53). 설계 `docs/Design/14_PRJ_MANAGEMENT.md` |
| 이 프로젝트 | **공간다원 하나의 제품**(D-29): **공간톡**(일반 회원·직원 누구나 쓰는 대화·일정관리·회원 기능) + **공간다원 홈페이지**(대분류 `HOM`: 플랫폼 홍보, 유튜브 영상, Google Play QR·링크, 앱 링크 문자 받기, 직원 전용 / 그 외 회원 기능 분리) |
| 도메인 | `gonggandawon.kr`(홈페이지)·`app.gonggandawon.kr`(본 주소로 보냄, D-71)·`api.gonggandawon.kr`(API·Socket.IO)만 사용. `meerkat.kr`은 쓰지 않음 (§8.5, D-29) |
| 관리자·직원 전용 | 관리자 화면은 공간다원 직원(`USER_TYPE_CD='STAFF'` + `USER_ROLE_CD='ADMIN'`)만 사용. 직원만 쓰는 거래·화면은 영역 `PGM_AREA_CD`(`ADMIN`·`STAFF`)로 구분해 `PROGRAM_LIST.md` §4.14에서 따로 관리 (D-29) |

## 1. 서비스 개요

**공간톡(GongganTalk)** 은 공간다원 회원(일반 회원·공간다원 직원 누구나)이 함께 일하고 약속하는 사람들과 **서로의 진행 상황을 실시간으로 지켜봐 주는** 대화·일정·업무 공유 기능입니다. 별도 제품이 아니라 공간다원(`Dawon`) 안의 기능입니다(2026-12-21 미어캣에서 이름 변경, D-29).

| 기능 | 설명 |
|---|---|
| 회원·그룹 관리 | 회사 직원, 친구, 동호회 회원을 등록하고 그룹(회사/친구/동호회)으로 묶음 |
| 대화방 | 1:1 대화방, N:N 그룹 대화방 개설 및 실시간 대화(Socket.IO) |
| 일정·약속·업무 공유 | 대화방 안에서 일정·약속·업무를 등록하고 담당자 지정 |
| 상태·사유·증빙 | 완료 / 지연 / 미완료 상태와 사유, 사진·파일(Cloudflare R2)을 실시간 공유 |
| 현황 요약 바 | 대화방 상단에 완료·지연·미완료·대기 건수를 고정 표시 |
| 대시보드 | 대화방별 실시간 업무 현황 집계 |
| **팀 일정** (2026-12-20) | 대화방 개설자가 만든 팀별·일자별·시간대별 일정, 참석자·담당자별 확인·완료·증빙 |
| **파일 보관** (2026-12-20) | 대화 내용은 계속 보존, 업로드 파일·사진은 15일 보관 후 다운로드 불가 |
| **회원 가입·로그인** (2026-12-20) | 이메일 = ID, 휴대전화 인증 후 번호 등록, 회원번호는 내부 15자리 일련번호, 1인 최대 4대(휴대전화 2·태블릿 1·PC 1) 항상 로그인 유지 |
| **개인정보 암호화** (2026-12-20) | 이메일·휴대전화 AES-256-GCM + 검색 해시, 비밀번호 Argon2id, 비밀번호 변경 이력(일시·기기) |
| **초대·친구** (2026-12-20) | 회원이 자기 휴대폰 문자로 초대 코드 공유, **서로 친구로 허락한 회원끼리만** 개인 대화방 개설·대화 |

### 1.2 배송·팀 일정 확장 (2026-12-20) — 설계서 `docs/Design/`

> **2027-01-01 배송 분리(D-53)**: 아래 표의 배송 내용(대상 사용자·업체 단위 분리·화면 위치·상태 흐름·묶음·문구 분석·실시간·배송 파일·약속어)은 기록용입니다. 배송 기능은 다른 프로젝트에서 개발하고, 이 저장소의 코드는 삭제했습니다(git 태그 `delivery-split-base`). DB 테이블은 남겨 두었습니다.

| 항목 | 요약 | 설계 문서 |
|---|---|---|
| 대상 사용자 | 배송업체 사장·관리자·기사, 소매점·도매점(거래처) 소속 사용자 | `docs/Design/01_OVERVIEW.md` |
| 업체 단위 분리 | 모든 배송 데이터에 `COMPANY_ID`. 사용자는 여러 업체·거래처에 속할 수 있음 | `02_DOMAIN_ROLE.md` |
| 화면 위치 | **배송업체 관리자 화면 = APP + WEB 일반 사용자 영역** + 업체 역할 권한(`requireCompanyRole`). WEB 관리자 영역은 **서비스 운영자 전용** | `02_DOMAIN_ROLE.md` §5 |
| 상태 흐름 | 요청 → 접수 → 배차 → 수거 → 배송 완료 / 취소(반품 취소) | `03_DLV_FLOW.md` |
| 묶음·배차 | 권역 + 거리 기반 자동 묶음 → 관리자 조정 → 기사 배정, 버전 충돌 방지 | `04_DLV_GROUP_DISPATCH.md` |
| 문구 분석 | 약속어 규칙 우선 → Claude API(`claude-opus-5-5`, 구조화 출력) 보조 → 사용자 확정 후 등록 | `05_DLV_PARSER.md` |
| 실시간 | `company:{COMPANY_ID}` 채널, `dlv:*` 이벤트, 당일 현황 집계 | `06_REALTIME_DASHBOARD.md` |
| 파일 | 공통 파일 `TB_COMM_FILE`(15일) + 배송 파일 `TB_DLV_FILE`(업체 설정). `TB_TASK_FILE`은 2026-12-20 삭제(전환 완료) | `07_FILE_RETENTION.md` |
| 팀 일정 | `TB_CHAT_ROOM_TEAM`, `TB_TASK_MBR`, 달력(월·주·일) | `08_TEAM_SCHEDULE.md` |
| 화면 | APP 14개 × 3벌 = **42개** 채번 (`PROGRAM_LIST.md` §4.4~4.6) | `09_EXTENSION_ROADMAP.md` |
| 기존 화면 영향 | 대화방 메인·업무 등록·상태 등록·현황 화면 후속 수정 F-01~F-06 — 2026-12-20 거래별 MD 반영 완료(13개, 결정 D-22) | `09_EXTENSION_ROADMAP.md` §4 |
| 회원·인증 (2026-12-20) | 가입(SMS 인증·약관), 로그인·기기 한도·Refresh 교체, 암호화, 비밀번호 이력, 초대 코드 | `10_AUTH_MEMBER.md` |
| 친구·대화방 단순화 (2026-12-20) | 친구 허락 규칙, 개인 방(친구 필요) / 업무 방(소속 근거) 구분, 탭 4개·`+` 메뉴 3개 | `11_FRIEND_CHAT.md` |
| 약속어 v1.1 (2026-12-20) | `[번호.] 출발>도착>수량>종류 [@일시] [#메모]`, 전표번호 취소 `2.0015` | `05_DLV_PARSER.md` §3 |
| 회원·인증·친구 화면 | APP 7개 × 3벌 = **21개**, 거래별 MD 작성 완료(Query 214개, `PROGRAM_LIST.md` §4.7~4.9·§5.8~5.10·§6.8~6.10) | `09_EXTENSION_ROADMAP.md` §4.1 |
| 소속 본인 수락 (2026-12-20, D-21) | 그룹·업체 구성원·거래처 직원은 `REQUESTED` → 본인이 **받은 초대·소속 수락**(`*_MBR_INV_LST_020100`, 3벌 신규)에서 수락해야 확정, 수락 시 업무 방 자동 참여. 후속 수정 F-07~F-13 반영(기존 44개) | `docs/Design/README.md` D-21 |

### 1.1 마스코트 & 아이콘 (2026-12-21, D-29)

- 마스코트: **공간톡 심볼** — 노란 말풍선 안에 민화풍 꽃·구름 무늬로 채운 한자 "言"(남색 붓 테두리). 이름이 정해지기 전까지 문서에는 "공간톡 심볼"로 씁니다.
- 표정이 하나인 상징 이미지이므로 상태별 표정은 쓰지 않습니다. 업무·배송 상태는 색·아이콘으로만 구분합니다(`DESIGN_SYSTEM.md` §4·§5).
- 앱 아이콘: 공간톡 심볼. **우측 상단에 알림 배지 공간**을 확보합니다. 미어캣 아이콘 A안은 폐지합니다.
- 상황 심볼 3종(2026-12-25, D-30): **무언**(無言, 대화가 없다 — 빈 목록) · **무화면**(無畫面, 거래 화면이 없다 — 준비 중·404) · **안돼**(안돼 + 번개, 경고 — 권한 없음·차단·위험 작업). 같은 그림체, WEB·APP 공통. 사용 규칙 `DESIGN_SYSTEM.md` §5.2

---

## 2. 기술 스택

| 영역 | 기술 |
|---|---|
| Frontend | **React Web** / **React App** — 제품은 공간다원(`Dawon`) 하나(D-29), 채널(Web · App)별로 앱 2개(`Web/Dawon`·`App/Dawon`)를 따로 빌드합니다. App: **안드로이드와 iOS를 따로** 개발(`App/Dawon/android`·`App/Dawon/ios`, React Native + Expo + TypeScript, 2027-01-01 D-72, 설계 `docs/Design/18_APP.md`) / Web: PC 화면, **일반 사용자 영역**과 **관리자 영역**으로 구분 (2026-12-21, D-26) |
| Backend | **Node.js 서버 1개**(Express): **Router**(URL 매핑·입력 검증·인증·권한 미들웨어) → **Service**(업무 로직·트랜잭션·소켓 emit·R2 처리) → **Query**(이름 있는 SQL 상수), **REST API**(응답 `{ success, code, message, data }`), Socket.IO(실시간) |
| Database | MySQL 8.0 / MariaDB 10.6 이상, InnoDB, utf8mb4 |
| File Storage | Cloudflare R2 (S3 호환 API, Presigned URL) |
| 인증 | JWT (Access/Refresh) |
| 디자인 | Pretendard, 고정 컬러 토큰, Stitch AI 시안 |

---

## 3. 폴더 구조 (2026-12-21 폴더 생성, 코드 작성 예정)

```
Project_GongGanDawon/
├─ CLAUDE.md                     # Claude Code 마스터 지침 (자동 로드)
├─ PROJECT_GUIDE.md              # 이 문서 (원본)
├─ DESIGN_SYSTEM.md              # 디자인 시스템 (원본)
├─ .claude/rules/                # Claude Code 규칙 (요약본)
├─ .cursor/rules/                # Cursor 규칙 (요약본)
├─ .gitignore                    # .env·node_modules 등 커밋 제외
├─ deploy/windows/               # 운영 PC 설정 — Caddyfile, 작업 스케줄러 등록 (2027-01-01 D-71)
├─ tools/                        # 문서 검증 도구: verify_all.py(MD↔등록부↔DDL 교차 검증), dbcheck.sh(임시 MariaDB DDL 적재)
├─ docs/
│  ├─ PROMPT_TEMPLATES.md
│  ├─ Design/                    # 확장 설계서 (배송·팀 일정·파일 보관) — 원본
│  ├─ Table/                     # TABLE_LIST.md, CREATE_TABLES.sql
│  ├─ Program/                   # PROGRAM_LIST.md
│  ├─ Web/                       # Web 거래별 MD (README.md = Web 영역 규칙)
│  │  └─ Dawon/                  # W_Dawon_* (일반 사용자 + 관리자 + 직원 전용)
│  └─ App/                       # App 거래별 MD
│     └─ Dawon/                  # A_Dawon_*
├─ Web/                          # React Web — 화면(FE)만 (폴더 생성 2026-12-21, 코드 예정)
│  └─ Dawon/                     # 공간다원 Web (홈페이지·가입·로그인·공간톡(대화·일정·회원)·관리자)
│  │  ├─ src/
│  │  │  ├─ pages/user/{대}/{FE_ID}.jsx     # Web 일반 사용자 (Root 01~50)
│  │  │  ├─ pages/admin/{대}/{FE_ID}.jsx    # Web 관리자 (Root 51~99)
│  │  │  ├─ api/{FE_ID}.api.js
│  │  │  ├─ api/http.js          # 공통 API 호출기 (응답 형식·오류 코드·토큰 첨부, 공통 인프라)
│  │  │  ├─ router/              # 라우트 설정 (공통 인프라, 관리자 경로 가드 포함)
│  │  │  ├─ layouts/             # WebUserLayout, WebAdminLayout, StaffSlots(직원 화면별 자리) (공통 인프라)
│  │  │  ├─ components/common/   # 공통 UI (버튼, 카드, 상태 배지, 요약 바, 표, 페이지네이션, 모달)
│  │  │  ├─ socket/socketClient.js # 공통 소켓 클라이언트
│  │  │  └─ styles/tokens.css    # 디자인 토큰 (DESIGN_SYSTEM.md §1)
│  │  └─ public/brand/           # 공간다원 로고 웹용 가공본·파비콘 (원본은 저장소 밖, DESIGN_SYSTEM.md §5.1)
├─ App/Dawon/                    # 공간다원 앱 — 안드로이드와 iOS 분리 (2027-01-01 D-72, docs/Design/18_APP.md)
│  ├─ android/                   # 안드로이드 (A_Dawon_*)
│  │  ├─ frontend/               # 화면: React Native + Expo, src/pages/{대}/{FE_ID}.tsx
│  │  ├─ backend/                # 이 앱의 서버 시작점 index.js, 공통 기능 통로 kit.js
│  │  ├─ router/{대}/Route_{BE_ID}.js
│  │  ├─ restAPI/{대}/RestApi_{BE_ID}.js
│  │  ├─ service/{대}/Service_{BE_ID}.js
│  │  └─ Query/{대}/Query_{BE_ID}.js
│  └─ ios/                       # iOS (I_Dawon_*) — 위와 같은 6개 폴더
└─ backend/                      # Node.js 서버 1개 — 모든 Router·Service·Query (폴더 생성 2026-12-21, 코드 예정)
   ├─ test/                      # 단위 시험 (npm test)
   ├─ ops/                       # 운영 도구 — 설치·배포·백업·복구·감시·점검 (2027-01-01 D-71, docs/Design/17_OPERATION.md)
   ├─ test-int/                  # 통합 시험 (npm run test:int, 시험 DB를 만들었다 지움, 2027-01-01 D-69)
   └─ src/
      ├─ server.js · app.js       # 서버 시작 · Express 구성(Route_*.js 자동 등록)
      ├─ routes/web/user/dawon/{대}/Route_{BE_ID}.js
      ├─ routes/web/admin/dawon/{대}/Route_{BE_ID}.js
      ├─ services/{web/user|web/admin}/dawon/{대}/Service_{BE_ID}.js
      ├─ queries/{web/user|web/admin}/dawon/{대}/Query_{BE_ID}.js
      ├─ common/                 # env.js(환경 변수), storage.js(저장소 밖 이미지·문서 파일 — 사업자등록증 `Member\Biz\{USER_ID}`, 2026-12-25 D-34), db.js, auth.js(requireAuth, requireAdmin, requireCompanyRole, requirePartnerMember, 세션·기기 한도), response.js, idGenerator.js, crypto.js(암호화·검색 해시·Argon2id·마스킹), rateLimit.js(공개 API·검색 요청 한도)
      │  ├─ sms/smsSender.js     # 인증번호 발송 어댑터 (알리고)
      │  ├─ message.js           # 공통 메시지 — TB_MESSAGE_MASTER 읽기 (2027-01-01 D-51)
      │  ├─ terms.js             # 약관 — 버전 상태 판정, 워드 원본을 화면용 글로 변환 (2027-01-01 D-61)
      │  ├─ tsk/taskRule.js      # 일정 전체 상태 계산, 달력 기간 (DB 없는 순수 함수, 2027-01-01 D-63)
      │  ├─ mbr/friendRule.js    # 친구 관계 판정 (DB 없는 순수 함수, 2027-01-01 D-64)
      │  ├─ mbr/withdraw.js      # 회원 탈퇴 — 개인정보를 지우는 유일한 곳 (2027-01-01 D-70)
      │  ├─ mbr/findToken.js     # 찾은 회원 확인 토큰 — 회원번호 대신 내려 줌, 10분 (2027-01-01 D-64)
      │  ├─ hom/platformImage.js # 플랫폼 로고·QR 올리기·공개 경로 /api/common/dawon/platform (2027-01-01 D-65)
      │  ├─ hom/youtube.js       # 유튜브 주소에서 영상 ID 찾기 (DB 없는 순수 함수, 2027-01-01 D-65)
      │  ├─ adminInput.js        # 관리자 화면 입력 확인 — 페이지·기간·사유·회원 검색 (2027-01-01 D-66)
      │  ├─ siteKeyRule.js       # 사이트 키 뒤 4자리·만료 알림 시점 (DB 없는 순수 함수, 2027-01-01 D-66)
      │  ├─ code.js              # 공통 코드 이름 — TB_COMM_CODE_* 읽기 (2027-01-01 D-60)
      │  ├─ prj/secretGuard.js   # 비밀값·개인정보 검사 (DB 없는 순수 함수, 2027-01-01 D-52)
      │  ├─ prj/promptBuilder.js # 개발 프롬프트 조립기 (DB 없는 순수 함수, 2027-01-01 D-52)
      │  └─ ai/bizDocParser.js   # 사업자등록증 항목 추출 어댑터 (Claude API 구조화 출력, 회원 동의 시만, 2026-12-25 D-34)
      ├─ common/appKit.js        # 앱 서버 폴더가 쓰는 공통 기능 모음 (2027-01-01 D-72)
      ├─ common/webApp.js        # 운영에서 빌드한 화면 제공 (WEB_DIST, 2027-01-01 D-71)
      ├─ common/security.js      # 보안 머리글, 운영 설정 점검 (2027-01-01 D-69)
      ├─ batch/fileExpireBatch.js # 파일 만료 배치 — 보관 15일이 지난 대화·업무 파일을 매시간 영구 삭제 (2027-01-01 D-63)
      ├─ batch/authCleanupBatch.js # 인증번호·로그인·비밀번호 이력·문자 요청·알림 기록 매일 자동 삭제 (2027-01-01 D-62)
      ├─ batch/siteKeyExpireBatch.js # 사이트 키 만료 알림·만료 처리 (매일)
      ├─ common/botGuard.js      # 공개 API 봇 확인 (Cloudflare Turnstile, 홈페이지 문자 받기)
      ├─ r2/r2Client.js
      └─ socket/socketServer.js
```

**빈 폴더 유지 (2026-12-21)**: `Web/`·`App/`·`backend/` 아래 대분류·공통 인프라 끝 폴더 110개를 미리 만들고, git이 빈 폴더를 기록하도록 빈 `.gitkeep` 파일을 두었습니다. 대분류 폴더 이름은 소문자(`pages/dlv/`, `routes/app/dawon/dlv/`)이고, `sys`는 Web 관리자에만 있습니다. 폴더에 코드 파일이 들어가면 그 폴더의 `.gitkeep`은 지웁니다. 생성 순서: 폴더 → Frontend 골격 → Backend 골격.

**Frontend 골격 — Web/Dawon (2026-12-21)**: Vite + React 19 + React Router 7. `package.json`·`vite.config.js`(개발 중 `/api` → Node.js 서버 프록시)·`index.html`·`.env.example`(공개 값 `VITE_*`만)·`.npmrc`(공식 npm 레지스트리), `src/main.jsx`, `src/router/`(경로·관리자 가드·로그인 상태 `useAuth.js` — Access 토큰 메모리 보관·`/refresh`로 복원, 2026-12-23), `src/styles/`(`tokens.css`·`base.css`, 글꼴은 npm `pretendard`), `src/layouts/`(`WebUserLayout` 홈페이지 헤더 메뉴, `WebAdminLayout` 이 앱의 관리자 메뉴), `src/components/common/`(로고·버튼·카드·칩·모달·슬라이드 패널·빈 상태·Turnstile), `src/api/http.js`, `public/brand/`(로고 가공본·파비콘). 화면 파일이 없는 경로는 "준비 중" 자리표시. 로그인 후 헤더·직원 상단 바의 "받은 초대" 링크(`W_Dawon_MBR_INV_LST_020100`, 2026-12-25). 로그인 상태 보관·401 자동 갱신(`api/http.js`)·헤더 로그아웃은 로그인 화면(`W_Dawon_AUT_LGN_DTL_020000`) 작업 때 구현했습니다(2026-12-23). `pgmAuth[]` 메뉴(대분류·중분류·화면 3단계 메뉴 데이터 `layouts/staffMenu.js`, 직원 가드 `router/StaffGuard.jsx`, `WebAdminLayout` 사이드바·로그아웃)는 직원 전용 홈(`W_Dawon_HOM_STF_DSH_030000`) 작업 때 구현했습니다(2026-12-25). 소켓 클라이언트 `src/socket/socketClient.js`(연결 하나, 토큰 만료·세션 종료 시 갱신 후 다시 접속, 로그아웃 때 끊음, 연결 상태 `useSocketStatus`)는 대화 화면 작업 때 구현했습니다(2026-12-25, D-32). `App/Dawon` 골격은 다음 순서입니다(Web/Dawon 하나에 공간톡·관리자 화면을 함께 둡니다, D-29).

**Backend 골격 (2026-12-21)**: Node.js 22 + Express 5 + mysql2, ESM(`"type": "module"`). `backend/package.json`·`.npmrc`(공식 npm 레지스트리), `src/server.js`(DB 연결 확인 후 시작, `PORT` 기본 4000), `src/app.js`(CORS·JSON 100kb·`trust proxy` loopback, **`src/routes` 아래 `Route_*.js`를 찾아 자동 등록** — 각 Route 파일이 `basePath`·`router`를 export하므로 공통 파일을 고치지 않고 화면을 추가), `src/common/`(`env.js` 환경 변수, `db.js` 연결 풀·트랜잭션(동시 변경 재시도 `withTransactionRetry`, 2026-12-26), `response.js` 공통 응답·`AppError`·오류 처리, `idGenerator.js` 채번(테이블별 규칙 등록, 그룹ID `TB_MEMBER_GROUP`·메시지ID `TB_CHAT_MSG` 2026-12-25), `crypto.js` 검색 해시·AES-256-GCM·Argon2id·인증번호·토큰(2026-12-23)·마스킹 `maskEmail`·`maskMobile`·`maskEncrypted`(2026-12-25), `auth.js` Access JWT(`utp` 클레임)·Refresh 쿠키 설정·읽기·삭제·`requireAuth`(JWT + 세션·회원 ACTIVE)(2026-12-23)·`requirePgmAuth(pgmId)`(화면 권한, DENY 우선·행 없으면 `4030`, 요청마다 DB 판정 — 2026-12-25 직원 전용 홈 작업 때, `pgmAuthVer` 캐시는 추후)·`requireAdmin`(DB `USER_ROLE_CD='ADMIN'` 그리고 `USER_TYPE_CD='STAFF'`, 아니면 `4030 ADMIN_ONLY` — 2026-12-25 직원 등록·권한 화면 작업 때), `rateLimit.js` 메모리 요청 한도(2026-12-23, 서버 1대 전제), `storage.js` 저장소 밖 이미지 파일 확인(`STORAGE_ROOT` 안만), `botGuard.js` Turnstile, `symbol.js` 공간톡 심볼 공개 이미지 경로 `/api/common/dawon/symbol/{SYMBOL_CD}`(`app.js`가 등록, 모든 화면 공통)·이미지 형식 확인·투명 배경 가공·저장(2026-12-25, D-31), `sms/smsSender.js` 알리고 — 키가 없으면 발송·확인하지 않고 `NOT_CONFIGURED`). 실행 `cd backend && npm start`(개발 `npm run dev`). 첫 BE: `W_Dawon_HOM_PLT_LST_010000`. R2는 해당 화면 작업 때 추가합니다. 배치는 기록 자동 삭제 `authCleanupBatch.js`(D-62)와 파일 만료 `fileExpireBatch.js`(D-63), 사이트 키 만료 `siteKeyExpireBatch.js`(D-66) 셋이고 `server.js`가 시작합니다. 관리자 화면 공통 UI(사유 입력 모달 `ReasonModal`·페이지네이션·권한 칩 `AuthChip`·표·검색 바 스타일 `AdminPage.module.css`)는 `Web/Dawon/src/components/common/`에 있습니다(2026-12-25). 패키지: `@node-rs/argon2`(비밀번호), `jsonwebtoken`(JWT) — 2026-12-23, `multer`(관리 화면 이미지 업로드, 메모리만)·`sharp`(이미지 가공) — 2026-12-25, `socket.io`(소켓 서버) — 2026-12-25. 소켓 서버 `src/socket/socketServer.js`(2026-12-25, D-32): 경로 `/api/socket.io`, 접속 때 Access JWT·세션·회원 ACTIVE 확인(`common/auth.js` `verifyAccessToken`), 개인·세션·회원 구분 채널 자동 입장, 화면 BE가 채널(WEB·APP)+이벤트로 처리기를 등록(`registerSocketHandler`), 이벤트 10초 30건 한도, 1분마다 세션 재확인, 커밋 뒤 `emitToUser`·`emitToRoom`. 프론트엔드 `api/http.js`는 `FormData` 업로드와 로그인 필요 이미지 `http.blob()`을 지원(2026-12-25)

**Web 푸시 (2027-01-01)**: 배송 알림용 서비스 워커(`sw.js`)와 `web-push`는 배송 분리(D-53)로 삭제했습니다.

**격리 원칙의 예외(공통 인프라)**: 위 `router/`, `layouts/`, `components/common`, `socket/`, `styles/`, `public/brand/`, 프론트엔드 `api/http.js`(공통 API 호출기), `common/`(ai 어댑터 포함), `r2/`, `batch/` 만 여러 ID 영역에서 공유할 수 있습니다. 프론트엔드 공통 인프라는 앱 2개(`Web/Dawon`·`App/Dawon`)가 각자 `src/`에 두고, 같은 앱 안에서만 공유합니다(디자인 토큰 값의 원본은 `DESIGN_SYSTEM.md`). 업무 로직은 공통 모듈에 넣지 않습니다.

**공간다원 로고 (2026-12-21)**: 로고 전체(가로형)는 모든 WEB 페이지·모달·슬라이드 패널의 왼쪽 위에 상시 고정하며 `layouts/`·`components/common`(모달·슬라이드 패널)에서만 구현합니다. 로고만(정사각 인장)은 파비콘·정사각 자리에 씁니다. 원본은 `C:\GongGanDaWon_Storage\gonggandawon\Article\Logo`(§8.6), 크기·가공 규칙은 `DESIGN_SYSTEM.md` §5.1.

---

## 4. 거버넌스 — 선(先) 분석 → 승인 후 실행

1. **1단계(분석)**: 생성·수정·삭제할 파일 목록, ID 매핑, 영향도, 누락·주의사항을 표로 보고하고, 마지막 줄에 승인 대기 문구를 출력합니다. 이 단계에서는 파일을 바꾸지 않습니다.
2. **2단계(실행)**: 사용자가 승인 문구(예: `프롬프트를 실행해줘`)를 입력하면 승인된 범위만 실행합니다.
3. **3단계(보고)**: 변경 파일 경로 전체, 갱신 ID, 미처리 항목을 보고합니다.

---

### 4.1 저장소·다른 PC에서 이어가기 (2026-12-21)

| 항목 | 내용 |
|---|---|
| 로컬 폴더 | `C:\GongGanDaWon_Full_Project\Project_GongGanDawon` (2026-12-21 `Project_Meerkat`에서 이름 변경). 원격 저장소도 2026-12-21 `Project_GongGanDawon`으로 옮김 (옛 `project_Meerkat`은 사용 안 함) |
| 원격 저장소 | GitHub `KIM-CHOONGHOON/Project_GongGanDawon` (**Private**), 기본 브랜치 `main` |
| 커밋 작성자 | 이 저장소에만 `user.email`을 GitHub 계정 이메일로 설정(`git config --local`) |
| 처음 받기 | `git clone https://github.com/KIM-CHOONGHOON/Project_GongGanDawon.git` → Claude Code로 `Project_GongGanDawon` 폴더 열기 (`CLAUDE.md` 자동 로드) |
| 작업 시작 / 종료 | 시작 전 `git pull`, 끝나면 `git add . && git commit -m "내용" && git push` |
| 비밀 값 | `.env`는 `.gitignore`로 제외 — 각 PC에 따로 두고 커밋하지 않음 |
| 검증 | `python3 tools/verify_all.py`(교차 검증), `bash tools/dbcheck.sh`(MariaDB 필요: `brew install mariadb`) |
| 대화 기록 | Claude Code 대화는 PC마다 따로 저장됨. 결정·진행 상태는 문서(`docs/Design/README.md` 결정 사항, §10 미결 사항)로 이어감 |

## 5. ID 채번 규칙

### 5.1 형식

| 구분 | 형식 | 예 |
|---|---|---|
| FrontEnd ID | `{채널}_{제품}_{대3}_{중3}_{소3}_{일련번호6}` — Web `W_Dawon_…`, 안드로이드 `A_Dawon_…`, iOS `I_Dawon_…`(D-72) (제품은 공간다원 하나, D-29) | `A_Dawon_CHT_ROM_LST_010000` |
| BackEnd ID | FE와 동일 체계 (대표 API = FE ID와 같은 문자열) | `A_Dawon_CHT_ROM_LST_010000` |
| Route | `Route_{BE_ID}` | `Route_A_Dawon_CHT_ROM_LST_010000` |
| REST API (앱만, D-72) | `RestApi_{BE_ID}` | `RestApi_A_Dawon_CHT_ROM_LST_010000` |
| Service | `Service_{BE_ID}` | `Service_A_Dawon_CHT_ROM_LST_010000` |
| Query | `Query_{BE_ID}_{000001~}` | `Query_A_Dawon_CHT_ROM_LST_010000_000001` |

### 5.1.1 채널·제품 구분 (2026-12-21, 결정 D-26 → D-29)

| 구분 | 코드 | 의미 | 대분류 | 화면 폴더 | 서버 폴더·URL |
|---|---|---|---|---|---|
| 채널 | `W` | Web (React Web) | – | `Web/{제품}/` | `web` |
| 채널 | `A` | 안드로이드 앱 (D-72) | – | `App/{제품}/android/frontend/` | `App/{제품}/android/`, URL `android` |
| 채널 | `I` | iOS 앱 (2027-01-01, D-72) | – | `App/{제품}/ios/frontend/` | `App/{제품}/ios/`, URL `ios` |
| 제품 | `Dawon` | 공간다원 — 프로젝트 관리·홈페이지·통합 계정·시스템 관리 + 공간톡 기능(대화·일정·회원) | `PRJ`, `HOM`, `AUT`, `SYS`, `CHT`, `TSK`, `MBR` | `Dawon` | `dawon` |

- 제품은 **공간다원(`Dawon`) 하나**입니다(D-29). 새 대분류를 만들 때도 제품은 `Dawon`이고, 대분류를 이 표에 먼저 추가합니다. 대·중·소분류는 영문 대문자 3자리입니다.
- 2026-12-21 미어캣 제품(`MeerKat`) 78개 ID를 공간다원(`Dawon`)으로 다시 채번했습니다(대분류·일련번호 유지, D-29). 대응표는 `PROGRAM_LIST.md` §10입니다. `_MeerKat_` 형식은 다시 쓰지 않습니다.
- 일련번호는 **채널·대분류 단위**로 관리합니다(제품이 대분류로 정해지므로 같은 번호가 겹치지 않습니다).
- 2026-12-21 이전 형식 `APP_…`·`WEB_…` 105개는 같은 날 새 형식으로 다시 채번했습니다(일련번호는 그대로). 옛 ID → 새 ID 대응표는 `docs/Program/PROGRAM_LIST.md` §9입니다. 옛 형식은 다시 쓰지 않습니다.

### 5.2 일련번호 6자리 = Root(2) + Child(2) + 분기Seq(2)

- 일련번호는 **대분류 단위**로 관리합니다 (예: `TSK` 대분류 안에서 `SHR`·`STS` 중분류가 Root/Child 관계를 가질 수 있음).
- `010000` Root 01 / `010100` Root 01의 Child 01 / `010101` 그 화면의 분기 01 / `020000` Root 02
- 삭제된 ID는 재사용하지 않습니다.

### 5.3 WEB 영역 구분 (A안 — Root 번호 +50)

| 영역 | Root 범위 | `PGM_AREA_CD` | 화면 경로 | API 경로 | 접근 권한 |
|---|---|---|---|---|---|
| WEB 일반 사용자 | `01` ~ `50` | `USER` | `/web/dawon/...` | `/api/web/dawon/...` | 로그인 사용자 |
| WEB 관리자 | `51` ~ `99` | `ADMIN` | `/web/admin/dawon/...` | `/api/web/admin/dawon/...` | `USER_ROLE_CD = 'ADMIN'` + 공간다원 직원(`STAFF`) |
| 직원 전용 (D-29) | `01` ~ `50` | `STAFF` | `/web/dawon/...` | `/api/web/dawon/...` | 공간다원 직원(`USER_TYPE_CD = 'STAFF'`)만. 화면 권한 `TB_PGM_AUTH`는 `STAFF`에만 허용 |

- 관리자 영역과 직원 전용 영역의 거래·화면은 `PROGRAM_LIST.md` §4.14 "직원 전용 거래·화면"에서 따로 관리합니다(D-29).

- **모든 APP 거래는 WEB 일반 사용자 화면과 WEB 관리자 화면을 함께 가집니다.** 신규 APP 화면을 채번할 때 두 WEB ID도 같은 요청에서 채번합니다.
- WEB 일반 사용자 = APP과 같은 제품·대/중/소·일련번호, 채널만 `A` → `W` (`A_Dawon_CHT_ROM_LST_010000` → `W_Dawon_CHT_ROM_LST_010000`)
- WEB 관리자 = 일반 사용자 Root + 50 (`W_Dawon_CHT_ROM_LST_010000` → `W_Dawon_CHT_ROM_LST_510000`)
- APP에 대응 화면이 없는 관리자 전용 화면은 해당 대분류의 관리자 범위(51~99)에서 다음 Root를 채번합니다.
- APP / WEB 일반 사용자 / WEB 관리자는 BE를 공유하지 않습니다(각자 Route·Service·Query).
- **앱은 안드로이드(`A`)와 iOS(`I`)로 나눕니다**(D-72). 일련번호는 같고 앞글자만 다르며, 새 앱 화면은 두 ID를 함께 채번합니다. 이 문서들에서 "APP"은 두 앱을 함께 뜻하고, `A_` ID에 적은 기능은 `I_`에도 같게 적용합니다.

### 5.4 분류 코드 사전

| 대분류 | 의미 | 중분류 | 의미 | 소분류 | 의미 |
|---|---|---|---|---|---|
| `MBR` | 회원 | `GRP` | 그룹 | `LST` | 목록 |
| `CHT` | 대화 | `ROM` | 대화방 | `REG` | 등록 |
| `TSK` | 일정·약속·업무 | `SHR` | 공유 | `DTL` | 상세 |
| `SYS` | 시스템 (2026-12-21, 관리자 전용) | `STS` | 상태 | `DSH` | 대시보드 |
| `AUT` | 인증 (2026-12-20) | `LGN` | 로그인 | `UPD` / `DEL` / `POP` | 수정 / 삭제 / 팝업 |
| `DLV` | 배송 (2026-12-20, 2027-01-01 삭제 D-53) | `PRT` | 거래처 | `MNG` | 관리(조정·배정 등 복합 편집) |
|  |  | `DRV` | 기사 |  |  |
|  |  | `REQ` | 배송 요청 |  |  |
|  |  | `WRK` | 기사 업무 |  |  |
|  |  | `CMP` | 배송업체 |  |  |
|  |  | `TEM` | 팀 (`TSK`) |  |  |
|  |  | `CAL` | 달력 (`TSK`) |  |  |
|  |  | `SGN` | 회원 가입 (`AUT`) |  |  |
|  |  | `DEV` | 로그인 기기 (`AUT`) |  |  |
|  |  | `INV` | 초대 (`MBR`) |  |  |
|  |  | `FRD` | 친구 (`MBR`) |  |  |
| `HOM` | 공간다원 홈페이지 (2026-12-21) | `PGM` | 프로그램 권한 (`SYS`) |  |  |
|  |  | `SIT` | 사이트 (`SYS`) |  |  |
|  |  | `PLT` | 플랫폼 소개 (`HOM`) |  |  |
|  |  | `MYP` | 회원 홈 (`HOM`) |  |  |
|  |  | `STF` | 직원 전용 (`HOM`) |  |  |
|  |  | `SYM` | 심볼 (`SYS`, 2026-12-25) |  |  |
|  |  | `PRF` | 회원 정보 (`MBR`, 2026-12-25 D-34) |  |  |
|  |  | `NTC` | 알림 (`MBR`, 2027-01-01 D-60) |  |  |
|  |  | `TRM` | 약관 (`HOM`, 2027-01-01 D-61) |  |  |
|  |  | `COD` / `MSG` | 공통 코드 / 공통 메시지 (`SYS`, 2027-01-01 D-60) |  |  |
| `PRJ` | 프로젝트 관리 (2027-01-01, 직원 전용, D-50) | `INF` / `AIP` | 기본정보 / AI 프롬프트 (`PRJ`) | `WIZ` / `APR` | 마법사 / 승인 |

- `DLV`는 기존 중분류 `GRP`(묶음)·`STS`(현황)도 함께 씁니다. 중분류 코드의 의미는 대분류 문맥으로 구분합니다(`MBR_GRP` = 회원 그룹, `DLV_GRP` = 배송 묶음).

새 분류 코드가 필요하면 이 표에 먼저 추가한 뒤 채번합니다.

---

## 6. 격리 원칙 & 요청 유형별 처리

| 유형 | 처리 |
|---|---|
| 신규 | 신규 ID 채번 → `PROGRAM_LIST.md` 등록 → 거래별 MD 작성 → 코드 작성 |
| 수정 | 연관 FE/BE/Route/Service/Query 소스를 먼저 읽고 분석 → 갱신 → MD 수정 이력 기록 |
| 삭제 | 연관 ID 전수 조사 + 영향도 분석 → 승인 → 삭제 → `PROGRAM_LIST.md` 상태 `삭제` 표기, MD 삭제 이력 기록 |

- 다른 ID 영역 간 코드 공유와 임의 수정을 금지합니다.

---

## 7. 공통 API 규약

- REST API URL: 안드로이드 `/api/android/{제품}/{대}/{중}/{소}/{일련번호}`, iOS `/api/ios/{제품}/…`, `/api/web/{제품}/{대}/{중}/{소}/{일련번호}`, 관리자 `/api/web/admin/{제품}/{대}/{중}/{소}/{일련번호}` (모두 소문자, 제품 = `dawon` 하나, D-29). 예: `GET /api/android/dawon/cht/rom/lst/010000`
- 화면 URL: API 경로에서 `/api`를 뺀 값 (예: `/web/dawon/hom/plt/lst/010000`)
- 처리 계층: Router(`Route_{BE_ID}`) → Service(`Service_{BE_ID}`) → Query(`Query_{BE_ID}_{순번}`). 앱은 Router → `RestApi_{BE_ID}`(입력 확인·응답) → Service → Query 네 층(D-72). Router는 Service만, Service는 자기 Query만 부릅니다
- 인증: 모든 API `requireAuth`(JWT + 세션 `ACTIVE` + `USER_STS_CD='ACTIVE'` 확인), 관리자 API는 추가로 `requireAdmin`(DB의 `USER_ROLE_CD='ADMIN'` 재확인). 예외: 가입·로그인·찾기 API(`AUT`)는 공개 + 요청 한도
- 토큰: Access JWT 30분, Refresh 90일(사용 시 교체·연장, 재사용 감지 시 세션 종료). 1인 최대 4대(휴대전화 2·태블릿 1·PC 1)
- 응답: `{ "success": boolean, "code": "0000", "message": string, "data": object }`
- 공통 코드: `0000` 성공 / `4000` 입력 오류 / `4010` 인증 실패 / `4030` 권한 없음 / `4040` 데이터 없음 / `4090` 중복 / `5000` 서버 오류
- 날짜 형식: `YYYY-MM-DD HH:mm:ss` (KST)
- 동시 변경: 동시에 고칠 수 있는 자료(프로젝트 등)의 변경 API는 `versionNo`를 받아 다르면 `4090` + 최신 상태를 반환합니다.
- 화면 권한(2026-12-21, D-24): 모든 Route는 자기 FE 화면 ID로 `requirePgmAuth(pgmId)`를 적용합니다(공개 `AUT`·`HOM` 홈·상세 제외). 판정은 회원별 예외 + 회원 구분 권한, **DENY 우선, 행이 없으면 차단**(`4030`). 업무 규칙(업체 역할·친구·소속 수락)은 Service가 그대로 확인합니다. 관리자 API는 `requireAdmin` + `USER_TYPE_CD='STAFF'`.
- 메시지(2027-01-01, D-51): 새로 만드는 BE의 오류·안내 문구는 `common/message.js`(`msg`·`msgError`·`badInput`)로 `TB_MESSAGE_MASTER`에서 읽고, 메시지 코드를 `data.detailCd`로 내려 줍니다. 단위 시험은 `backend/test/*.test.js`, 실행 `npm test`. 문구는 `W_Dawon_SYS_MSG_MNG_550000`에서 고칩니다(D-60).
- 공통 코드(2027-01-01, D-60): 새로 만드는 화면은 코드 이름을 직접 적지 않고 서버가 `common/code.js`(`codesOf`·`codeNamer`)로 읽어 내려 줍니다. 이름·순서는 `W_Dawon_SYS_COD_MNG_540000`에서 고치고, 항목 추가는 `EXT_YN='Y'`인 그룹만 됩니다. 코드값은 바꾸지 않습니다.
- 상태 확인(2027-01-01, D-69): `GET /api/health` — 로그인 없이 부르며 DB까지 연결되면 200, 아니면 500. 통합 시험은 `npm run test:int`, 서버 보안 기준은 `docs/Design/15_COMMON_POLICY.md` §6.

## 8. 실시간(Socket.IO) 규약

- 이벤트: `{도메인}:{동작}` / 방: `room:{ROOM_ID}` / 개인 채널: `user:{USER_ID}`
- DB 저장 성공 후 emit. 연결 시 JWT 검증, 입장 시 참여자 검증

- 관리자 화면은 대화방 소켓 채널에 입장하지 않습니다. 실시간 갱신이 필요하면 폴링을 씁니다.
- 일정 이벤트(2027-01-01, D-63): `task:changed`(일정 등록·수정·취소·상태·참석 확인)와 `team:updated`를 대화방 참여자마다 `user:{USER_ID}` 채널로 보냄. 대화방을 열지 않은 달력·현황 화면도 받음
- 일정 창(D-63): 일정 상세·등록·팀은 지금 화면 위에 창으로 열고 주소에 `?task=`·`?taskForm=`·`?teams=`를 붙임. 공통 인프라 `router/TaskOverlay.jsx`, 여는 함수 `useTaskOverlay()`
- 친구·그룹 이벤트(2027-01-01, D-64): `friend:requested`·`friend:accepted`·`friend:removed`·`friend:changed`·`group:changed` — 모두 커밋 뒤 `user:{USER_ID}` 채널. 메뉴의 "친구" 배지(`components/common/friendStore.js`)가 받아 다시 셈. 기준 `docs/Design/11_FRIEND_CHAT.md` §11
- 알림 이벤트(2027-01-01, D-60): `notice:new`(채널 `user:{USER_ID}`, 제목만) — `TB_NOTICE_MSG`를 저장한 BE는 **커밋 뒤 `emitNotices()`를 반드시 부름**. `notice:read`는 읽음 처리 뒤 같은 회원의 다른 탭 배지를 맞춤. 종 모양 알림(`components/common/NoticeBell.jsx`)과 알림함 `W_Dawon_MBR_NTC_LST_050000`이 받음
- 권한 이벤트(2026-12-21, 2027-01-01 구현): `auth:pgm-changed`(채널 `usertype:{USER_TYPE_CD}`·`user:{USER_ID}`) — 권한·구분을 바꾼 BE가 커밋 뒤 `emitPgmChanged()`로 보내고, 공통 소켓 클라이언트가 받아 토큰 갱신으로 허용 화면 목록을 다시 받음
- 인증·친구 이벤트: `auth:logout`(채널 `session:{SESSION_ID}`, 비밀번호 변경·기기 로그아웃·기기 한도, 커밋 뒤 `emitSessionLogout()` — 2027-01-01 구현), `friend:requested`·`friend:accepted`·`friend:removed`(채널 `user:{USER_ID}`)

## 8.2 파일 보관 원칙 (2026-12-20)

| 항목 | 원칙 |
|---|---|
| 대화 내용 | 메시지 본문은 삭제하지 않고 계속 조회 가능 |
| 대화·업무 파일 | `TB_COMM_FILE`, 업로드 후 **15일** 보관. 이후 `EXPIRED`로 바뀌고 다운로드 불가 |
| 만료 처리 | 다운로드 전 만료 확인 + 매시 만료 배치(`batch/fileExpireBatch.js`, D-63). R2로 옮긴 뒤에는 수명 주기 규칙을 더함 |
| 기존 테이블 | `TB_TASK_FILE`은 2026-12-20 삭제(F-05). 업무 증빙·대화 첨부는 `TB_COMM_FILE` |

## 8.3 회원·개인정보 보호 원칙 (2026-12-20, 설계: `docs/Design/10_AUTH_MEMBER.md`)

| 항목 | 원칙 |
|---|---|
| 회원번호 | `TB_USER.USER_ID` = 숫자 15자리, 왼쪽 0 패딩, `000000000000001`부터. 회원 참조 컬럼은 모두 `CHAR(15)`. 화면에 노출하지 않음 |
| 암호화 | 이메일·휴대전화·IP는 AES-256-GCM(`*_ENC`) + HMAC-SHA256 검색 해시(`*_HASH`). 비밀번호는 Argon2id. 처리는 공통 인프라 `common/crypto.js`에서만 |
| 중복 판단 | `EMAIL_HASH`·`MOBILE_HASH` 유니크. 전화·이메일 검색은 전체 값 일치만 가능 |
| 표시·로그 | 본인 외 화면은 마스킹. 로그에 이메일·전화·비밀번호를 남기지 않음 |
| 비밀번호 이력 | `TB_USER_PWD_HIST`(일시·유형·기기·IP 암호문). 최근 3개 재사용 금지, 변경 시 다른 기기 로그아웃 + 안내 |
| 탈퇴 (D-70) | 바로 처리하고 되돌릴 수 없음. 회원 행은 남기고 개인정보를 영구 삭제, 이름은 "탈퇴한 회원". 지우는 코드는 `common/mbr/withdraw.js`에만 |
| 초대 | 회원 휴대폰 문자앱으로 직접 발송. 서버 대량 발송·받는 사람 번호 저장 금지 |
| 인증 문자 | 문자 발송 업체 **알리고**. 공통 어댑터 `common/sms/smsSender.js`로만 발송, 발신번호 사전 등록, 휴대전화 번호 처리 위탁 고지 (`10_AUTH_MEMBER.md` §3.1) |
| 친구 찾기·신고 | 연락처는 정규화 번호를 TLS로 받아 서버 메모리에서만 해시 비교(저장·로그 금지). 신고 `TB_USER_REPORT`, 관리자 요청 제한 `TB_USER.FRIEND_REQ_LIMIT_DT` |
| 친구 규칙 | 개인 대화방(1:1·회원이 만드는 그룹방)은 서로 친구(`ACCEPTED`)일 때만 개설·초대·1:1 발신. 업무 방(거래처 방·업체 공지방·회원 그룹 방)은 본인이 수락한 소속이 근거 (`11_FRIEND_CHAT.md`). 직원 상담방(`STAFF`)은 공간다원 직원이 열고 친구 조건 면제, 대화명은 방 대화명 → `NICK_NM` → 실명이고 실명은 직원에게만 (2026-12-25, D-32) |
| 관리자 | 비밀번호 조회·지정 불가(잠금 해제만), 친구 목록 미조회(건수·신고만) |

## 8.4 회원 구분·사이트 관리 원칙 (2026-12-21, 설계: `docs/Design/13_SYS_AUTH_SITE.md`)

| 항목 | 원칙 |
|---|---|
| 회원 구분 | `TB_USER.USER_TYPE_CD`: `GENERAL` 일반 회원 / `STAFF` 공간다원 직원 / `PLATFORM_PARTNER` 플랫폼 거래처. `USER_ROLE_CD`(USER/ADMIN)와 별개 |
| 화면 권한 | `TB_PGM_AUTH`(구분별) + `TB_USER_PGM_AUTH`(회원별 예외·기간). 로그인·갱신 응답 `pgmAuth[]`로 메뉴 구성, 서버는 `requirePgmAuth`로 재확인 |
| 관리자 | 관리자 화면·사이트 관리는 `ADMIN` + `STAFF`만. 직원의 `W_Dawon_SYS_*` 권한은 차단 불가, 마지막 직원 관리자 구분 변경 금지 |
| 사이트·키 | `TB_SITE`·`TB_SITE_KEY`(암호문만, 사이트 전용 키 `SITE_SECRET_ENC_KEY`)·`TB_SITE_KEY_LOG`. 원문 보기는 사유 + 비밀번호 재확인 + 이력, 30초 표시. 로그·알림·소켓·URL에 비밀값 금지 |
| 범위 | 서버 실행용 비밀값(DB·JWT·암호화 키)은 등록하지 않고 `.env`/KMS 유지, 대응 변수 **이름**만 기록 |
| 만료 | `batch/siteKeyExpireBatch.js`(공통 인프라)가 매일 만료 30·7·1일 전 알림, 만료 시 `EXPIRED` |

## 8.5 도메인 (2026-12-21, 결정 D-23)

| 주소 | 동작 |
|---|---|
| `gonggandawon.kr` (운영 도메인, D-58) | 모든 WEB 화면과 API. 첫 화면은 공간다원 홈 (`W_Dawon_HOM_PLT_LST_010000`) |
| `www.gonggandawon.kr` | 301 → `https://gonggandawon.kr` (경로·쿼리 유지, HTTPS 강제) |
| `app.gonggandawon.kr` | 301 → `https://gonggandawon.kr` (2027-01-01, D-71 — 로그인이 주소마다 나뉘지 않게 한 주소로 씀) |
| `api.gonggandawon.kr` | 앱(9단계)이 쓸 API·Socket.IO만. WEB은 `gonggandawon.kr/api`를 씀 (D-71) |

- 2026-12-21(D-29): `meerkat.kr`·`app.meerkat.kr`·`api.meerkat.kr`는 쓰지 않습니다. `CORS_ORIGIN`에는 `https://gonggandawon.kr`를 등록합니다(D-71).

## 8.6 관리 폴더·저장소 (2026-12-21, 결정 D-26)

| 구분 | 경로 | 내용 |
|---|---|---|
| 공간다원 Web | `C:\GongGanDaWon_Full_Project\Project_GongGanDawon\Web\Dawon` | `W_Dawon_*` 화면 (React Web) |
| 공간다원 안드로이드 앱 | `C:\GongGanDaWon_Full_Project\Project_GongGanDawon\App\Dawon\android` | `A_Dawon_*` 화면과 앱 서버 소스 (D-72) |
| 공간다원 iOS 앱 | `C:\GongGanDaWon_Full_Project\Project_GongGanDawon\App\Dawon\ios` | `I_Dawon_*` 화면과 앱 서버 소스 (D-72) |
| 서버 | `C:\GongGanDaWon_Full_Project\Project_GongGanDawon\backend` | Node.js 서버 1개 (웹의 Router·Service·Query와 공통 기능. 켜질 때 두 앱의 서버 소스를 함께 읽음) |
| 저장소 기본 | `C:\GongGanDaWon_Storage` | 저장소 밖 자료(파일·약관 동의 원문 등). 하위 폴더 이름은 진행하면서 정하고 이 표에 추가 |
| 공간다원 자료 | `C:\GongGanDaWon_Storage\gonggandawon` | 공간다원 자료 |
| **업로드 파일 공통 규칙 (2027-01-01, D-55)** | `C:\GongGanDaWon_Storage\gonggandawon\{대분류}\{중분류}` | 모든 업로드 파일의 저장 규칙(영문 폴더). PC 저장소로 시작하고 나중에 같은 경로 이름으로 R2로 옮김. 폴더 목록은 `docs/Design/15_COMMON_POLICY.md` §1 |
| 약관 원본 (2027-01-01, D-56) | `C:\GongGanDaWon_Storage\gonggandawon\Provision\{Terms\|PrivacyPolicy\|PrivacyConsent\|MarketingConsent}` | 약관 4종 워드 원본, 파일명 끝 `_v{버전}`. 푸터 "약관 조회"에서 서버가 읽어 표시 |
| 일정 증빙 (2027-01-01, D-63) | `C:\GongGanDaWon_Storage\gonggandawon\Task\Evidence\{YYYYMM}` | 일정·업무 증빙 사진과 파일. 파일 이름은 임의 32자리, 15일 뒤 자동 영구 삭제 |
| 공간다원 로고 | `C:\GongGanDaWon_Storage\gonggandawon\Article\Logo` | `공간다원_로고만.png`, `공간다원_로고전체.png` (`DESIGN_SYSTEM.md` §5.1) |
| 플랫폼 로고 | `C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID}` | 플랫폼별 로고 이미지 (`TB_HOM_PLATFORM.LOGO_SAVE_PATH`·`LOGO_SAVE_FILE_NM`, 저장 파일명 `{PLATFORM_ID}_LOGO.{확장자}`, 결정 D-28). 플랫폼 등록 시 서버가 폴더를 만들고, 로고 갱신 시 같은 폴더·파일명으로 교체. 화면에는 서버가 읽어 전달 |
| 공간다원 QR 코드 | `C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code` | 플랫폼별 Google Play QR 이미지 (`TB_HOM_PLATFORM.QR_SAVE_PATH`·`QR_SAVE_FILE_NM`, 저장 파일명 `{PLATFORM_ID}_QR.{확장자}`, 결정 D-27). 화면에는 서버가 읽어 전달 |
| 공간톡 심볼 | `C:\GongGanDaWon_Storage\gonggandawon\Article\Logo\공간톡_심볼.webp` | 공간톡 마스코트·앱 아이콘 원본 (`DESIGN_SYSTEM.md` §5, D-29). 웹용 가공본은 `Web/Dawon/public/brand/`. `C:\GongGanDaWon_Storage\meerkat` 폴더는 2026-12-21 삭제 |
| 공간톡 상황 심볼 (2026-12-25) | `C:\GongGanDaWon_Storage\gonggandawon\Article\Logo\무언.png`, `C:\GongGanDaWon_Storage\gonggandawon\Article\Logo\무화면.png`, `C:\GongGanDaWon_Storage\gonggandawon\Article\Logo\않돼.png` | 대화 없음·거래 화면 없음·안돼(경고) 심볼 원본 (2048×2048, `DESIGN_SYSTEM.md` §5.2, D-30). 웹용 가공본은 `Web/Dawon/public/brand/gonggantalk-no-talk.png`·`gonggantalk-no-screen.png`·`gonggantalk-no-way.png` |
| 공간톡 심볼 관리 저장 폴더 (2026-12-25) | `C:\GongGanDaWon_Storage\gonggandawon\Article\Symbol\{SYMBOL_ID}` | `TB_SYMBOL` 심볼별 원본(`{SYMBOL_ID}_ORG.{png\|webp}`)·웹용 가공본(`{SYMBOL_ID}_WEB.png`). 관리 화면 `W_Dawon_SYS_SYM_MNG_530000`이 저장·교체, 공개 경로가 읽어 전달(D-31). `Article\Logo`의 원본은 최초 등록용 |

- 저장소 폴더는 개발 PC의 원본 보관 위치입니다. 저장소(git)에 넣지 않고, 화면에 쓰는 가공본만 각 앱의 `public/brand/`에 둡니다.
- 서비스 운영 중 사용자가 올리는 파일도 이 저장소 폴더에서 시작하고, 나중에 Cloudflare R2로 옮깁니다(D-55).

## 8.1 관리자 운영 원칙

| 항목 | 원칙 |
|---|---|
| 개인정보 | 관리자 화면은 **대화 메시지 본문을 조회하지 않습니다**(건수·일시만). 휴대전화·이메일은 마스킹합니다. |
| 변경 사유 | 관리자 변경 작업(상태·권한 변경, 그룹 제외, 대화방 종료·강제 퇴장, 증빙 삭제)은 사유 10~500자 필수입니다. 사유는 대상자 알림으로 기록하고, 변경 행의 `MOD_USER_ID`에 관리자ID를 남깁니다. |
| 대리 작업 범위 | 관리자는 1:1 대화방을 대신 만들지 않고, 업무 상태를 대신 바꾸지 않습니다. |
| 자기 보호 | 자기 권한 해제 금지, 마지막 관리자 권한 해제 금지 |
| 최초 관리자 | `CREATE_TABLES.sql` 하단 주석의 UPDATE 문으로 운영자가 직접 지정 |

## 9. 환경 변수 (`.env`, 커밋 금지)

> 주요 키와 비밀번호는 `.env`에만 두고 필요할 때 환경 변수로 읽습니다. git에는 이름만 `.env.example`로 올립니다(D-57, `docs/Design/15_COMMON_POLICY.md` §3).

| 변수 | 용도 |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | DB 접속 |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | 인증 |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Cloudflare R2 |
| `CORS_ORIGIN`, `PORT` | 서버 설정 |
| `TRUST_PROXY` | 앞단 프록시가 다른 서버일 때 그 주소 (쉼표로 이은 IP·CIDR, 기본 `loopback`, 비밀 값 아님, D-69) |
| `BACKUP_DB_USER`, `BACKUP_DB_PASSWORD`, `BACKUP_PASSWORD`, `BACKUP_COPY_DIR`, `BACKUP_KEEP_DAYS` | 운영 백업 계정, 백업 암호, 복사할 외장 디스크 폴더, 보관 일수 (D-71). `BACKUP_PASSWORD`는 PC 밖에도 보관 |
| `ANTHROPIC_API_KEY`, `BIZ_DOC_PARSER_MODEL` | 사업자등록증 AI 읽기 (기본 모델 `claude-opus-5-5`) |
| `USER_DATA_ENC_KEY`, `USER_DATA_HASH_KEY`, `PWD_PEPPER` | 개인정보 암호화 키·검색 해시 키·비밀번호 페퍼 (운영은 KMS 보관 권장) |
| `SMS_PROVIDER`(=`ALIGO`), `SMS_API_KEY`, `SMS_USER_ID`, `SMS_SENDER_NO` | 휴대전화 인증번호·앱 링크 문자 발송 (알리고 API 키·계정 ID·사전 등록 발신번호) |
| `SMS_TEST_MODE` | 알리고 테스트 모드 (`Y`: 실제 발송 없음·요금 없음 / `N`: 실제 발송, 2026-12-23). 비밀 값 아님 |
| `HOM_SMS_ENABLED` | 홈페이지 앱 링크 문자 발송 여부 (기본 `false`, 법무 확인 후 `true`) |
| `TURNSTILE_SECRET_KEY` | 홈페이지 공개 API 봇 확인 (Cloudflare Turnstile, `common/botGuard.js`) |
| `STORAGE_ROOT` | 저장소 밖 자료 폴더 (`C:\GongGanDaWon_Storage`, §8.6). 서버는 이 폴더 안의 로고·QR 이미지만 읽어 전달 (비밀 값 아님) |
| `TERMS_DRAFT_VISIBLE` | 약관 초안 보이기 (`true`는 개발 PC 전용, 운영은 반드시 `false`. 비밀 값 아님, D-61) |
| `SITE_SECRET_ENC_KEY` | 사이트·키 관리 비밀값 암호화 키 (회원 개인정보 키와 분리, 운영은 KMS 보관 + 별도 백업 필수 — 잃으면 복구 불가) |

## 10. 미결 사항

| 항목 | 상태 |
|---|---|
| 로그인·회원가입 화면 ID (`AUT` 대분류) | 2026-12-20 채번·거래별 MD 작성 완료 — `AUT` 12개 + `MBR` 초대·친구 9개 = 21개, Query 214개 (`PROGRAM_LIST.md` §4.7~4.9) |
| WEB 일반 사용자·관리자 화면 | 2026-12-20 정의 완료 (각 8개, `docs/Web/README.md`) |
| 관리자 전용 운영 화면 | 2026-12-21 `SYS` 신설: 회원 구분별 화면 권한·회원별 권한 예외·사이트·키 관리 3개 MD 작성(Query 29개). 공통 코드·알림 관리 화면은 미채번 |
| 공간다원 홈페이지 (`HOM`) | **WEB 화면 개발 완료 (2027-01-01, D-65, 약관 관리 제외)**. 2026-12-21 12개 거래별 MD·테이블 4종 작성 완료(D-25, Query 74개, 합계 948개). 남은 것: 앱 링크 문자 문구 법무 확인 후 `HOM_SMS_ENABLED` 켜기, Turnstile 등록, App Store 배포 여부, DNS·리다이렉트 설정(운영자), `common/botGuard.js` 구현 |
| 회원 구분·화면 권한 공통 인프라 | **완료 (2027-01-01, D-66 — 사이트 키 함수·만료 배치까지. 권한 캐시는 두지 않음, D-60)**. 이전 기록: `requirePgmAuth`·권한 캐시, `common/crypto.js` 사이트 전용 함수, `usertype:*` 소켓 채널, `batch/siteKeyExpireBatch.js` — 코드 작성 시 구현 |
| 대화방 종료·퇴장 이벤트 반영 | APP·WEB 일반 사용자 대화 화면 후속 수정 필요 (`docs/Web/README.md` §7) |
| 관리자 작업 전용 감사 테이블 | 미정 (현재 `MOD_USER_ID` + 알림으로 기록) |
| 마스코트 최종 이름 | 공간톡 심볼(言 말풍선) 이미지는 확정(D-29), 부를 이름은 미정 |
| 앱 개발 (2027-01-01, D-72) | React Native + Expo로 확정. 두 앱의 화면 26개씩 개발 완료 (2027-01-02). 남은 것: 실제 휴대전화 확인, 알림·앱 아이콘·스토어 준비(9-6), 구글·애플 개발자 계정, iOS 앱을 만들 맥 또는 Expo 클라우드 — `docs/Design/18_APP.md` §6 |
| 배송·팀 일정 거래별 MD 42개 | 2026-12-20 작성 완료 (Query 355개, `PROGRAM_LIST.md` §5.5~5.7·§6.5~6.7). `requireCompanyRole`(승인 대기 예외 포함)은 2026-12-26 구현(D-35). 남은 것: 관리자 사이드바 "배송 관리" 메뉴(공통 인프라) |
| AI 분석 비용 상한, 거래처 셀프 가입 | 미정 (`docs/Design/09_EXTENSION_ROADMAP.md` §5) |
| 프로젝트 관리 (2027-01-01) | WEB 4개 화면 개발 완료. 남은 것: 직원 관리자 2명 이상 지정(본인 요청은 본인이 승인 불가), 메시지 관리 화면, 기존 화면 문구를 `TB_MESSAGE_MASTER`로 이전 |
| 개발 일정 (2027-01-01, D-59) | 공통정보부터 APP까지 9단계 — `docs/Design/16_DEV_SCHEDULE.md` |
| 약관 게시 (2027-01-01, D-56·D-61) | 조회·가입 연결과 게시 화면(D-66) 완료, 4종은 초안. 게시 전에는 운영 서버에서 회원가입이 열리지 않음. 법무 확인, 시행일, 본문의 "초안" 표시 정리, 기존 회원 다시 동의 여부, 탈퇴 뒤 남는 기록의 보관 기간이 남음 — `docs/Design/15_COMMON_POLICY.md` §2 |
| 배송 이관 (2027-01-01, D-53) | 새 프로젝트가 정해지면 git 태그 `delivery-split-base`의 코드와 `TB_DLV_*` 데이터를 넘기고, 그 뒤 이 DB의 테이블 삭제 여부를 결정(별도 승인) |
| 회원·친구 후속 수정 F-07~F-13 | 2026-12-20 거래별 MD 반영 완료(기존 44개 수정 + 신규 3개, Query 합계 779개). F-14 소속 수락 조건 보완도 반영 완료(18개). 남은 것: F-01~F-06 (`09_EXTENSION_ROADMAP.md` §4) |
| 문자 발송·운영 DB 이관 | 문자 발송 업체 알리고 확정(발신번호·서버 IP 등록, 처리 위탁 고지 남음). 회원번호·암호화 컬럼 이관 스크립트 (별도 승인) |
| 메일 발송 | 비밀번호 변경·번호 해제 안내 메일 어댑터 미정(현재 알림·푸시). 회원 탈퇴는 2027-01-01 완료(D-70) |
