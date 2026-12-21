# PROMPT_TEMPLATES — 미어캣(Meerkat) 표준 요청 템플릿

> Claude Code / Cursor / Stitch AI에 작업을 요청할 때 아래 템플릿을 복사해 `{ }` 부분만 채워 사용합니다.
> 모든 요청은 **1단계 분석 보고 → 승인(`프롬프트를 실행해줘`) → 2단계 실행** 순서로 진행됩니다.

---

## 1. 신규 화면·거래 생성

```
[신규 요청]
- 채널: {APP | WEB}
- WEB 영역: {일반 사용자 | 관리자 | APP 신규 시 자동으로 둘 다}
- 대/중/소 분류: {예: TSK / STS / UPD}
- 상위 화면 ID: {예: APP_TSK_SHR_REG_010000 | 없음}
- 화면명: {예: 업무 상태 수정}
- 화면 목적: {무엇을 하는 화면인지 2~3줄}
- 입력 항목: {필드명, 필수 여부}
- 출력 항목: {필드명}
- 연관 테이블: {예: TB_TASK_ITEM, TB_TASK_STATUS_LOG}
- 실시간 처리: {소켓 이벤트 필요 여부 / R2 업로드 여부}
- 근거 설계서: {확장 기능이면 docs/Design/ 장 번호, 예: 05_DLV_PARSER.md §3 | 없음}

[처리 지시]
1. CLAUDE.md와 .claude/rules를 따르고 docs/Program/PROGRAM_LIST.md에서 다음 일련번호를 확인해 신규 ID를 채번하세요.
   APP 화면이면 대응 WEB 일반 사용자(같은 번호)·WEB 관리자(Root +50) ID도 함께 채번하세요.
2. FE/BE/Route/Service/Query ID 매핑, 생성 파일 목록, 영향도, 주의사항을 표로 보고하세요.
3. 파일은 아직 만들지 말고, 마지막 줄에 "프롬프트를 실행해줘" 승인 대기 문구를 출력하세요.
4. 승인 후 PROGRAM_LIST.md 등록 → 거래별 MD 작성 → 코드 작성 순서로 진행하세요.
```

## 2. 기존 화면·거래 수정

```
[수정 요청]
- 대상 ID: {예: APP_CHT_ROM_DTL_020000}
- 수정 내용: {변경하려는 동작}
- 수정 사유: {왜 바꾸는지}

[처리 지시]
1. 대상 ID의 거래별 MD와 FE/BE/Route/Service/Query 소스를 전부 먼저 읽고 분석하세요.
2. 다른 ID 영역은 수정하지 마세요. 다른 ID 변경이 필요하면 영향 ID와 변경안을 보고에 포함하세요.
3. 변경 파일, 변경 전/후 요약, 테이블·소켓 영향도를 표로 보고하고 "프롬프트를 실행해줘" 승인을 기다리세요.
4. 승인 후 수정하고 거래별 MD "수정·삭제 이력"과 PROGRAM_LIST.md를 갱신하세요.
```

## 3. 기존 화면·거래 삭제

```
[삭제 요청]
- 대상 ID: {예: APP_TSK_STS_DSH_020000}
- 삭제 사유: {사유}

[처리 지시]
1. 대상 ID 문자열로 저장소 전체를 검색해 참조하는 FE, BE, 소켓 이벤트, 메뉴(TB_PGM_MGMT), 문서를 전수 조사하세요.
2. 연관 테이블과 데이터 영향, 다른 화면의 이동 링크 영향을 표로 보고하고 "프롬프트를 실행해줘" 승인을 기다리세요.
3. 승인 후 코드를 삭제하고, PROGRAM_LIST.md의 상태를 "삭제"로 바꾸세요(행 삭제 금지, ID 재사용 금지).
4. 거래별 MD "수정·삭제 이력"에 삭제 내역을 기록하세요.
```

## 4. Stitch AI 화면 시안

```
Design a mobile screen (390x844) for "Meerkat", a chat + task-sharing app.

Screen ID: {FE_ID}
Screen name: {화면명}
Purpose: {화면 목적}

Fixed design tokens (use ONLY these colors):
- Primary (meerkat gold): #D99B52 — primary buttons, highlights, "Delayed" status
- Text (burrow brown): #3D2B1F — body text, icons, "Pending" status
- Alert (coral): #FF5A5F — notification badges, errors, "Incomplete" status
- Success (green): #10B981 — "Done" status
- Background: #FFF8EE
- Card: #FFFFFF with 1px border #F0E4D4, 16px radius
Font: Pretendard (Title 20/700, Body 15/400, Caption 13/400)

Layout requirements:
- {예: Fixed status summary bar at the top: Done / Delayed / Incomplete / Pending counts}
- {화면별 구성 요소}
- Mascot: a watchful meerkat standing upright (sentinel pose), {상태별 표정}
- Touch targets at least 44x44, contrast 4.5:1
```

### 4.1 공간다원 홈페이지 — 기본 Web 화면 (`WEB_HOM_PLT_LST_010000`, 2026-12-21)

> 설계: `docs/Design/12_GONGGAN_HOMEPAGE.md` · 플랫폼이 늘어나도 구조를 유지하는 확장형 시안입니다. 결과 HEX는 반영 전에 `tokens.css` 변수로 바꿉니다(`DESIGN_SYSTEM.md` §6). 문자 받기 문구는 법무 확인 전 임시 문구입니다.

```
Design a desktop web homepage (1440x900 base, min width 1024, responsive) for "GongGanDawon (공간다원)",
a Korean platform company that builds and runs multiple web/app services. All UI copy in Korean.

Screen ID: WEB_HOM_PLT_LST_010000
Screen name: 공간다원 홈 (기본 Web 화면)
Domain: gonggandawon.kr (meerkat.kr also redirects here)
Purpose: Promote the company's platforms, play each platform's YouTube videos,
and let visitors get the apps from Google Play (QR or a link sent by SMS to their own number).

IMPORTANT — extensible structure:
The number of platforms will grow (currently 5). Do NOT hard-code a fixed 5-column layout.
Every platform-dependent area (filter chips, video list, description cards) must be a repeated
component generated from one platform list, so adding a 6th, 7th... platform only adds one chip
and one card and wraps to a new row. Show one dashed "새 플랫폼 자리" placeholder card to indicate this.
Each platform item has: icon, name, one-line summary, short description (2-3 lines),
Google Play link, QR image, and a list of YouTube videos.

Fixed design tokens (use ONLY these 7 colors; no gradients, no other colors, no YouTube red):
- Primary (meerkat gold): #D99B52 — primary buttons, selected chip, play icon, highlights
- Text (burrow brown): #3D2B1F — body text, icons, headers; secondary = #3D2B1F 60%, disabled = 40%
- Alert (coral): #FF5A5F — errors and notification badges only
- Success (green): #10B981 — success messages only
- Background: #FFF8EE
- Card: #FFFFFF, 1px border #F0E4D4, radius 16, padding 16
- Divider: #F0E4D4
Font: Pretendard only (H1 20/28 700, H2 18/26 700, Body 15/22 400, Body strong 15 600, Caption 13/18 400, Micro 11/14 600)
Buttons: primary = #D99B52 bg + white text, height 48, radius 12; secondary = white + 1px #D99B52 border + #D99B52 text
Chips: default white + 1px #F0E4D4, selected #D99B52 bg + white text, pill radius
Click targets at least 44x44, text contrast at least 4.5:1. Max content width 1200, centered.

Layout (top to bottom):
1. Header 64px, white, bottom 1px #F0E4D4:
   left "공간다원" logo; menu "플랫폼 · 영상 · 앱 다운로드 · 회사 소개"; right "로그인" primary button.

2. Hero: small gold label "공간다원 플랫폼", H1 "생활의 빈칸을 잇는 공간다원의 플랫폼",
   one-line body, buttons "플랫폼 둘러보기" (primary) / "앱 링크 받기" (secondary).
   Right: white card with Google Play QR placeholder + caption "QR을 찍거나 문자로 링크 받기".

3. "앱 링크를 문자로 받기" bar (one full-width white card, single row):
   message icon (#D99B52), label "앱 링크를 문자로 받기", platform select dropdown,
   phone input (placeholder "본인 휴대전화 번호", focus border #D99B52),
   consent checkbox "수신 동의", primary button "받기".
   Caption under the bar: "입력한 번호는 저장하지 않습니다". Error text #FF5A5F, success text #10B981.

4. Video section — H2 "영상으로 보는 공간다원", caption "플랫폼을 고르면 해당 영상만 보여요".
   a) Platform filter chips in one row: "전체" + one chip per platform (generated from the platform list).
      When chips overflow, scroll horizontally with left/right arrow buttons; do not shrink text.
   b) Two columns below (2:1):
      - Left: video player card, 16:9 embedded YouTube player placeholder (#3D2B1F 10% bg,
        large play icon in #D99B52), below it video title (Body strong), platform name + duration (Caption 60%).
      - Right: video list card, same height as the player, vertical scroll inside.
        Each row: 16:9 thumbnail (96px wide), title (2 lines max), platform name, duration.
        Currently playing row: bg #FFF8EE + left 4px #D99B52 bar. Bottom text link "영상 더 보기".
      - Empty state when a platform has no videos: meerkat mascot (sentinel pose) + "준비 중인 영상입니다".

5. Platform description section — H2 "공간다원 플랫폼".
   Responsive card grid: repeat(auto-fill, minmax(240px, 1fr)), gap 16 — wraps automatically as platforms are added.
   Each small card: outline icon (#D99B52), platform name (Body strong), one-line summary (Caption 60%),
   2-3 line description, bottom row: "영상 보기" text link (selects that platform in the video section)
   and "Google Play" badge (white, 1px #3D2B1F border).
   Distinguish platforms by icon and name only, never by color.
   Cards (current data):
   - 하늘꽃송이 / 장례 역경매: 유가족이 장례식장과 장례 방법(무빈소·3일장·4일장)을 입력하면 장례 업체가 역경매로 비용을 제출하고, 유가족이 업체를 선택합니다.
   - 쓸고딱고 / 청소 청약: 정기·입주·단기임대숙소·계절 가전 청소를 원하는 일자와 금액으로 올리면 시공사가 청약하고, 별점과 댓글을 보고 확정합니다.
   - 버스탐스 / 버스 임대 청약: 출발지·목적지·도착지·일자·출발 시간·일일 임대료를 올리면 버스 기사님이 청약하고 여행을 확정합니다.
   - 온암공간갤러리 / 작품 미리 걸기: 알려지지 않은 화가의 작품을 화풍·종류별로 보고, 내 공간 사진에 작품을 미리 걸어 본 뒤 구매합니다. 작은 소품도 살 수 있습니다.
   - 미어캣 / 일정·대화 공유: 시·분 단위 일정을 팀·회원·모임 대화방에서 실시간으로 공유하고, 실행 여부와 사진·파일로 확인합니다.
   - (dashed placeholder card) "새 플랫폼 자리"

6. Footer: white, top 1px #F0E4D4, company info, "개인정보처리방침 · 이용약관", gonggandawon.kr, Caption size.

Responsive rules:
- 1024–1279px: video section stays 2 columns (player 2 : list 1); platform grid shows 3 per row.
- Below 1024px: video list moves under the player; platform grid 2 per row; SMS bar wraps into 2 rows.
```

- 로그인 후 화면(회원 홈 `WEB_HOM_MYP_DSH_020000`, 직원 전용 홈 `WEB_HOM_STF_DSH_030000`)은 같은 토큰·헤더를 쓰고, 직원 전용 영역에 배지(배경 `#3D2B1F`, 흰 글자, 11px 600, pill)를 붙입니다. 비밀번호·API Key 값은 어떤 시안에도 넣지 않습니다(`••••1234` 마스킹만).
- 모바일(390×844) 시안이 필요하면 같은 토큰으로 영상 목록을 플레이어 아래로, 플랫폼 카드를 1열로, 문자 받기를 하단 시트로 바꿉니다.

## 5. Claude Code 실행 요청 (일괄 작업)

```
당신은 공간다원(GongGnDawon) 미어캣(Meerkat) 프로젝트의 수석 아키텍트입니다.
CLAUDE.md → .claude/rules/*.md → PROJECT_GUIDE.md → DESIGN_SYSTEM.md
→ docs/Table/TABLE_LIST.md → docs/Program/PROGRAM_LIST.md 순서로 읽고 작업하세요.

[작업 내용]
{작업 목록}

[실행 전 안전 규칙]
1. 1단계: 파일 생성/수정/삭제 없이 대상 파일 목록, ID 매핑, 영향도, 누락·주의사항을 표로 보고하고
   마지막 줄에 "프롬프트를 실행해줘" 승인 대기 문구를 출력하세요.
2. 2단계: 승인 후 누락 없이 실행하고, 생성·수정·삭제한 파일 경로 전체를 보고하세요.
3. 격리 원칙: 타 ID 영역 코드 공유·임의 수정 금지.
```

## 6. 거래별 MD 신규 작성 양식

```markdown
# {FE_ID} ({화면명})

## 1. 화면 개요
## 2. ID 매핑 (FE / BE / Route / Service / Query)
## 3. 입출력 스펙
## 4. 연관 테이블
## 5. 소켓 이벤트 / R2 처리
## 6. 수정·삭제 이력
```
