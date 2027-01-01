# PROMPT_TEMPLATES — 공간다원(GongganDawon) 표준 요청 템플릿

> Claude Code / Cursor / Stitch AI에 작업을 요청할 때 아래 템플릿을 복사해 `{ }` 부분만 채워 사용합니다.
> 모든 요청은 **1단계 분석 보고 → 승인(`프롬프트를 실행해줘`) → 2단계 실행** 순서로 진행됩니다.

---

## 1. 신규 화면·거래 생성

```
[신규 요청]
- 채널: {APP(안드로이드 A + iOS I, D-72) | WEB(W)}
- 제품: Dawon (공간다원 하나 — HOM·AUT·SYS + 공간톡 CHT·TSK·MBR + 프로젝트 관리 PRJ, D-29·D-50)
- WEB 영역: {일반 사용자 | 관리자 | APP 신규 시 자동으로 둘 다}
- 대/중/소 분류: {예: TSK / STS / UPD}
- 상위 화면 ID: {예: A_Dawon_TSK_SHR_REG_010000 | 없음}
- 화면명: {예: 업무 상태 수정}
- 화면 목적: {무엇을 하는 화면인지 2~3줄}
- 입력 항목: {필드명, 필수 여부}
- 출력 항목: {필드명}
- 연관 테이블: {예: TB_TASK_ITEM, TB_TASK_STATUS_LOG}
- 실시간 처리: {소켓 이벤트 필요 여부 / R2 업로드 여부}
- 근거 설계서: {확장 기능이면 docs/Design/ 장 번호, 예: 05_DLV_PARSER.md §3 | 없음}

[처리 지시]
1. CLAUDE.md와 .claude/rules를 따르고 docs/Program/PROGRAM_LIST.md에서 다음 일련번호를 확인해 신규 ID를 채번하세요.
   ID 형식은 {W|A}_Dawon_대_중_소_일련번호입니다(PROJECT_GUIDE.md §5.1.1).
   APP 화면이면 대응 WEB 일반 사용자(같은 번호, A_ → W_)·WEB 관리자(Root +50) ID도 함께 채번하세요.
   웹은 Web/Dawon/src/pages/와 backend/src/{routes|services|queries}/…/dawon/{대}/, 앱은 App/Dawon/{android|ios}/{frontend|router|restAPI|service|Query}/에 둡니다.
   앱 화면은 docs/Design/18_APP.md(작은 화면 기준)를 먼저 읽고, iOS ID(A_ → I_, 같은 번호)도 함께 채번하세요.
2. FE/BE/Route/Service/Query ID 매핑, 생성 파일 목록, 영향도, 주의사항을 표로 보고하세요.
3. 파일은 아직 만들지 말고, 마지막 줄에 "프롬프트를 실행해줘" 승인 대기 문구를 출력하세요.
4. 승인 후 PROGRAM_LIST.md 등록 → 거래별 MD 작성 → 코드 작성 순서로 진행하세요.
```

## 2. 기존 화면·거래 수정

```
[수정 요청]
- 대상 ID: {예: A_Dawon_CHT_ROM_DTL_020000}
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
- 대상 ID: {예: A_Dawon_TSK_STS_DSH_020000}
- 삭제 사유: {사유}

[처리 지시]
1. 대상 ID 문자열로 저장소 전체를 검색해 참조하는 FE, BE, 소켓 이벤트, 메뉴(TB_PGM_MGMT), 문서를 전수 조사하세요.
2. 연관 테이블과 데이터 영향, 다른 화면의 이동 링크 영향을 표로 보고하고 "프롬프트를 실행해줘" 승인을 기다리세요.
3. 승인 후 코드를 삭제하고, PROGRAM_LIST.md의 상태를 "삭제"로 바꾸세요(행 삭제 금지, ID 재사용 금지).
4. 거래별 MD "수정·삭제 이력"에 삭제 내역을 기록하세요.
```

## 4. Stitch AI 화면 시안

```
Design a mobile screen (Android 360x800; iOS 390x844 — must not clip at 320 wide) for "GongganTalk (공간톡)", the chat + schedule-sharing feature of the GongganDawon (공간다원) app.

Screen ID: {FE_ID}
Screen name: {화면명}
Purpose: {화면 목적}

Fixed design tokens (use ONLY these colors):
- Primary (gonggan gold): #D99B52 — primary buttons, highlights, "Delayed" status
- Text (burrow brown): #3D2B1F — body text, icons, "Pending" status
- Alert (coral): #FF5A5F — notification badges, errors, "Incomplete" status
- Success (green): #10B981 — "Done" status
- Background: #FFF8EE
- Card: #FFFFFF with 1px border #F0E4D4, 16px radius
Font: Pretendard (Title 20/700, Body 15/400, Caption 13/400)

Layout requirements:
- {예: Fixed status summary bar at the top: Done / Delayed / Incomplete / Pending counts}
- {화면별 구성 요소}
- Mascot: the "GongganTalk symbol" image as-is (yellow speech bubble with a navy brush outline and the Hanja 言 filled with Korean folk-painting flower/cloud patterns). Never redraw or recolor it; it has no expressions — show task status only with the status colors and icons
- Situation symbols (same art style, use as-is, never recolor): "No talk" bubble with the Hanja 無言 for empty chat/friend/invite lists; "No screen" bubble with 無畫面 for not-yet-built screens and 404; "No way" bubble with the Korean "안돼" and a lightning bolt for no-permission/blocked/dangerous-action warnings (pair with coral #FF5A5F text). 96px on empty screens, 64–96px in warning cards
- Touch targets at least 44x44, contrast 4.5:1
- (WEB screens only) Always-visible company logo at the TOP-LEFT: the horizontal "공간다원" full logo
  (red square seal + "공간다원 / GONGGAN DAWON / PLATFORM & DEVELOPMENT"), 32px high in the fixed header/sidebar,
  24px high at the top-left of every modal and slide panel. Use the logo image as-is (do not recolor);
  its red/navy colors appear ONLY inside the logo, never in other UI.
```

> 로고 규칙 원본: `DESIGN_SYSTEM.md` §5.1. 시안의 로고 자리는 자리표시자로 두고, 실제 화면에는 `frontend/public/brand/`의 가공본을 넣습니다.

### 4.1 공간다원 홈페이지 — 기본 Web 화면 (`W_Dawon_HOM_PLT_LST_010000`, 2026-12-21)

> 설계: `docs/Design/12_GONGGAN_HOMEPAGE.md` · 플랫폼이 늘어나도 구조를 유지하는 확장형 시안입니다. 결과 HEX는 반영 전에 `tokens.css` 변수로 바꿉니다(`DESIGN_SYSTEM.md` §6). 문자 받기 문구는 법무 확인 전 임시 문구입니다.

```
Design a desktop web homepage (1440x900 base, min width 1024, responsive) for "GongGanDawon (공간다원)",
a Korean platform company that builds and runs multiple web/app services. All UI copy in Korean.

Screen ID: W_Dawon_HOM_PLT_LST_010000
Screen name: 공간다원 홈 (기본 Web 화면)
Domain: gonggandawon.kr (logged-in app: app.gonggandawon.kr)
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
- Primary (gonggan gold): #D99B52 — primary buttons, selected chip, play icon, highlights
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
   left = the horizontal "공간다원" full logo image (red seal + navy text, 32px high, used as-is — the only
   place non-token colors may appear), fixed at the top-left while scrolling; menu "플랫폼 · 영상 · 앱 다운로드 · 회사 소개";
   right "로그인" primary button. Every modal (e.g. SMS link) also shows the full logo 24px high at its top-left.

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
      - Empty state when a platform has no videos: GongganTalk symbol image (96px, as-is) + "준비 중인 영상입니다".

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
   - 공간톡 / 일정·대화 공유: 시·분 단위 일정을 팀·회원·모임 대화방에서 실시간으로 공유하고, 실행 여부와 사진·파일로 확인합니다.
   - (dashed placeholder card) "새 플랫폼 자리"

6. Footer: white, top 1px #F0E4D4, company info, "개인정보처리방침 · 이용약관", gonggandawon.kr, Caption size.

Responsive rules:
- 1024–1279px: video section stays 2 columns (player 2 : list 1); platform grid shows 3 per row.
- Below 1024px: video list moves under the player; platform grid 2 per row; SMS bar wraps into 2 rows.
```

- 로그인 후 화면(회원 홈 `W_Dawon_HOM_MYP_DSH_020000`, 직원 전용 홈 `W_Dawon_HOM_STF_DSH_030000`)은 같은 토큰·헤더를 쓰고, 직원 전용 영역에 배지(배경 `#3D2B1F`, 흰 글자, 11px 600, pill)를 붙입니다. 비밀번호·API Key 값은 어떤 시안에도 넣지 않습니다(`••••1234` 마스킹만).
- 모바일(390×844) 시안이 필요하면 같은 토큰으로 영상 목록을 플레이어 아래로, 플랫폼 카드를 1열로, 문자 받기를 하단 시트로 바꿉니다.

### 4.2 공간다원 회원 가입 — 모달 Web 화면 (`W_Dawon_AUT_SGN_REG_010000`, 2026-12-21)

> 근거: 거래별 MD `docs/Web/Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md` §1·§3, 설계 `docs/Design/10_AUTH_MEMBER.md` §2·§3. 결과 HEX는 반영 전에 `tokens.css` 변수로 바꿉니다(`DESIGN_SYSTEM.md` §6).
> **주의**: 거래별 MD는 이 화면을 별도 페이지(가운데 정렬 카드 480px)로 설계했습니다. 이 시안은 **모달** 형태이므로, 모달로 확정하면 화면 작성 요청(§8) 때 MD 화면 구성을 함께 고칩니다. 가입 후 이동 화면(MD: 공간톡 친구 탭 `W_Dawon_MBR_FRD_LST_030000` / 제안: 회원 홈 `W_Dawon_HOM_MYP_DSH_020000`)은 미정입니다.

```
Design a sign-up MODAL for the "GongGanDawon (공간다원)" Korean desktop website (1440x900 base, min width 1024).
All UI copy in Korean. Show the modal open over the homepage (dimmed background), plus each step as a separate frame.

Screen ID: W_Dawon_AUT_SGN_REG_010000
Screen name: 회원 가입 (모달)
Purpose: A visitor agrees to terms, verifies their own mobile phone by SMS code, then enters
email (= login ID), password and name to create an account, and is logged in right away.

Fixed design tokens (use ONLY these 7 colors; no gradients, no other colors):
- Primary (gonggan gold): #D99B52 — primary buttons, active step, focus border, links
- Text (burrow brown): #3D2B1F — body text, icons, headers; secondary = #3D2B1F 60%, disabled = 40%
- Alert (coral): #FF5A5F — error text, timer under 1 minute
- Success (green): #10B981 — success / "verified" text and check icon
- Background: #FFF8EE (page behind the modal)
- Card/modal: #FFFFFF, border #F0E4D4
- Divider: #F0E4D4
Font: Pretendard only (H1 20/28 700, H2 18/26 700, Body 15/22 400, Body strong 15 600, Caption 13/18 400, Micro 11/14 600)
Buttons: primary = #D99B52 bg + white text, height 48, radius 12, full width; secondary = white + 1px #D99B52 border + #D99B52 text;
text button = #D99B52 text only. Inputs: white, 1px #F0E4D4, radius 12, height 48, focus border #D99B52.
Click targets at least 44x44, text contrast at least 4.5:1.

Modal frame:
- Width 480, radius 16, padding 24, shadow 0 8px 24px rgba(61,43,31,0.12), dim overlay rgba(61,43,31,0.4).
- Top-left of the modal: the horizontal "공간다원" full logo image (red seal + navy text) 24px high, used as-is
  (the only place non-token colors may appear; never recolor it). Title "회원 가입" (H2) next to or below the logo.
  Close (X) icon button at top-right.
- Step indicator under the title: 1 약관 동의 → 2 휴대전화 인증 → 3 계정 정보.
  Current step = #D99B52 filled circle + Body strong label; done = #10B981 check; upcoming = #3D2B1F 40%.
- Bottom of every step: caption "이미 계정이 있나요?" + text button "로그인".

Step 1 — 약관 동의:
- "전체 동의" checkbox row (Body strong), divider, then 4 rows each with a checkbox, label and a "보기" text link:
  [필수] 서비스 이용약관 / [필수] 개인정보 수집·이용 / [필수] 만 14세 이상입니다 / [선택] 마케팅 정보 수신
- Checkbox checked = #D99B52. Primary button "다음" is disabled (40% opacity) until all 3 required items are checked.

Step 2 — 휴대전화 인증:
- Phone input (placeholder "휴대전화 번호 (- 없이 입력)") + secondary button "인증번호 받기" on the same row.
- After sending: caption "인증번호를 보냈습니다" and a 6-box code input (each box 48x56, centered digits),
  countdown caption "남은 시간 02:59" on the right (turns #FF5A5F under 1 minute),
  text button "다시 받기" disabled for 60 seconds ("다시 받기 (52초)").
- Error example under the code boxes in #FF5A5F: "인증번호가 맞지 않습니다 (남은 횟수 4회)".
- Verified state: #10B981 check + "인증되었습니다", phone input becomes read-only. Primary button "다음".

Step 3 — 계정 정보:
- 이메일 (login ID) input + secondary button "중복 확인"; result caption in #10B981 "사용할 수 있는 이메일입니다"
  or #FF5A5F "이미 가입된 이메일입니다".
- 비밀번호 input with show/hide eye icon; rule caption "8~64자, 영문과 숫자를 함께 사용" that turns #10B981 when met.
- 비밀번호 확인 input; mismatch error in #FF5A5F.
- 이름 input (max 50).
- If the visitor came from an invite link: an info card (#FFF8EE bg, 1px #F0E4D4) "OOO님의 초대로 가입합니다"
  with a checkbox "OOO님과 친구 되기" (checked by default).
- Primary button "가입하기"; loading state "가입하는 중".

Completion frame:
- GongganTalk symbol image (96px, as-is, no recolor), H2 "가입을 환영합니다",
  body "OOO님, 공간다원 회원이 되었습니다", primary button "시작하기".

Rules:
- Never show a real phone number, email or password in the design; use placeholders.
- Do not use any brand color other than the logo image; no social-login buttons.
```

- 시안 HTML은 파일로 저장한 뒤 §8 형식(`신규 : W_Dawon_AUT_SGN_REG_010000 … HTML 파일: {경로}`)으로 React 화면 작성을 요청합니다.
- 입력 규칙 원본: 인증번호 6자리·유효 3분·입력 5회, 재발송 60초, 비밀번호 8~64자 영문·숫자 포함(이메일·휴대전화와 같은 문자열 금지), 필수 약관 `TERMS`·`PRIVACY`·`AGE14` + 선택 `MARKETING`.

### 4.3 공간톡 대화 — 직원 대화방·대화명·배송 약속어 Web 화면 (`W_Dawon_CHT_ROM_LST_010000` + `DTL_020000` + `REG_010100`, 2026-12-25)

> **기록용 (2027-01-01, D-53)**: 배송 탭·확인 카드·요약어·취소 조회 부분은 쓰지 않습니다.

> 근거: 결정 D-32, 거래별 MD 3개(F-16), `docs/Design/05_DLV_PARSER.md`(약속어). 1단계(대화·대화명)는 개발 완료, 배송 탭·요약어 관리·3개월 취소 조회는 2단계 시안입니다. 결과 HEX는 반영 전에 `tokens.css` 변수로 바꿉니다(`DESIGN_SYSTEM.md` §6).

```
Design a desktop web chat page (1440x900 base, min width 1024) for "GongganTalk (공간톡)" inside the
"GongGanDawon (공간다원)" Korean web app. All UI copy in Korean. Show 5 frames: main chat, new-room modal,
nickname edit, delivery confirm card in chat, and the 3-month cancel lookup modal.

Screen IDs: W_Dawon_CHT_ROM_LST_010000 (room list) + W_Dawon_CHT_ROM_DTL_020000 (chat main) +
W_Dawon_CHT_ROM_REG_010100 (new room modal). Users: GongGanDawon staff and members chat 1:1 or 1:N.

Fixed design tokens (use ONLY these 7 colors; no gradients):
- Primary #D99B52 (buttons, my bubble, selected room bar, focus), Text #3D2B1F (secondary 60%, disabled 40%)
- Alert #FF5A5F (unread badge, errors, danger), Success #10B981 (delivered, success toast)
- Background #FFF8EE, Card #FFFFFF, Border #F0E4D4
Font: Pretendard only (H1 20/700, H2 18/700, Body 15/400, Body strong 15/600, Caption 13/400, Micro 11/600).
Buttons: primary #D99B52 + white text, height 48 (sm 36), radius 12; secondary white + 1px #D99B52; danger #FF5A5F.
Cards: white, 1px #F0E4D4, radius 16. Click targets >= 44x44, contrast >= 4.5:1.

Global: fixed header 64px, white, bottom 1px #F0E4D4. TOP-LEFT: the horizontal "공간다원" full logo image,
32px high, used as-is (only place non-token colors may appear). Right side: "받은 초대", user name, "로그아웃".
Every modal shows the same logo 24px high at its top-left.

Main layout (3 columns, full height under header, background #FFF8EE):
1. LEFT room list 360px (white, right border #F0E4D4):
   - Top: H2 "대화", search input, primary button "+ 새 대화".
   - Tabs: 전체 / 상담 / 친구·그룹 / 거래처·업체 (selected tab: 2px #D99B52 underline) with #FF5A5F count badges.
   - Room rows (72px): circle avatar or group icon, room name (Body strong, 1 line), last message preview
     (Caption 60%, 1 line), time (Micro, right), unread badge (#FF5A5F pill, white Micro text, "99+" max).
     Selected row: bg #FFF8EE + left 4px #D99B52 bar. Room-type chip on staff rooms: "상담" (white, 1px #3D2B1F, Micro).
2. CENTER chat:
   - Chat header 56px: room name, "상담" chip, member count ("참여자 3"), right icon button to collapse the right panel.
   - Fixed status summary bar 44px (white, bottom border): chips 완료 3 / 지연 1 / 미완료 1 / 대기 4
     (done #10B981, delayed #D99B52, incomplete #FF5A5F, pending #3D2B1F; chip = 10% bg + 100% text; incomplete first when > 0).
   - Messages: date divider caption; other's bubble white + 1px #F0E4D4 + radius 18 with the sender's NICKNAME above
     (Caption, e.g. "강남슈즈 실장"); my bubble #D99B52 + white text, right aligned; time + unread-reader count
     (Micro #D99B52) beside bubbles; system message centered caption 60%; "새 메시지 3" floating pill when scrolled up;
     "다시 연결 중…" thin band (#D99B52 10% bg) when the socket is reconnecting.
   - Delivery confirm card in chat (only visible to sender and company managers): card with top 1px #D99B52 bar,
     title "배송 요청 확인" + small GongganTalk symbol (20px, as-is), rows: type badge (배송 → / 반품 ↩ / 취소 ✕),
     출발 → 도착, 일시 (즉시 / 예약 12/26 10:00), bag badges [대 2][중 1][소 1] (white, 1px #F0E4D4), product chips
     (여성·신발), classification caption "1226-0015 · 소매점 강남슈즈 묶음 대상". Uncertain value: 2px #D99B52 underline
     + caption "확인 필요". Buttons: "요청 등록" (primary) / "수정" (secondary) / "무시" (text). Checkbox "다음부터 이렇게 인식".
   - Input bar (white, top border): "+" menu button, multi-line textarea (placeholder "메시지 입력 · 배송은 1.출발>도착>대1>신발"),
     symbol button, primary "전송", counter "0/2000". Enter = send, Shift+Enter = new line.
3. RIGHT panel 320px (white, left border, collapsible):
   - Tabs: 참여자 / 배송.
   - 참여자 tab: "내 대화명" card (current nickname + "수정" text button; caption "이 방에서만 쓰는 이름"),
     participant rows: avatar, NICKNAME (Body strong), for staff viewers the real name in caption ("실명 김OO"),
     chips 방장 (outline #D99B52) / 직원 (#3D2B1F bg, white text), "나" tag; bottom secondary button "대화방 나가기".
   - 배송 tab: 약속어 help box (#FFF8EE bg): "[번호.] 출발>도착>수량>종류 [@일시] [#메모]" with 3 examples
     (1 배송 · 2 취소 · 3 반품); buttons "요약어 관리" (secondary) and "취소 등록" (secondary); today's mini stats (요청 / 수거 / 완료).

Modals:
A) "새 대화" (720px): for staff a "회원 찾기" search (name/nickname 2+ chars, or full email / phone) with a "직원" badge and the
   note "직원이 여는 방은 상담방으로 열리며 친구가 아니어도 대화할 수 있습니다"; results show masked email like "kim***@example.com";
   friend list with checkboxes; right column: selected member chips, room kind label (1:1 상담 / 상담 그룹), room name input
   (2+ members), "이 방에서 쓸 내 대화명" input with 0/20 counter; footer "취소" / "대화 시작".
B) "대화명 수정": two inputs — "기본 대화명 (모든 방)" and "이 방 대화명", caption "비우면 이 방 대화명 → 기본 대화명 → 실명 순으로
   보입니다", 1–20 chars counter, primary "저장".
C) "요약어 관리" slide panel (right, 480px, logo 24px top-left): tabs 키워드 / 거래처 별칭. Keyword table:
   유형(크기·종류·동작·시간) / 입력어 / 값 / 구분(기본·업체) / 삭제; add row form. Alias table: 거래처 / 별칭 / 삭제.
D) "배송 요청 취소 등록" modal (880px): filters — 기간 (date range, default last 7 days, max 3 months back, caption
   "오늘부터 최대 3개월 전까지"), 거래처 select, 전표번호 input, 상태 select; result table (header #FFF8EE, row 48px):
   선택(radio) / 전표 MMDD-0000 / 배송일 / 유형 / 출발→도착 / 봉투 배지 / 상태 chip / 요청자 대화명.
   Delivered rows: disabled radio + caption "취소 불가 · 반품 요청" text button. Below: 취소 사유 textarea (10–500 chars, counter),
   danger button "취소 등록" disabled until a row and reason are chosen.

Empty states: no rooms → the "No talk" symbol image (speech bubble with Hanja 無言, used as-is, 96px) + "아직 대화가 없어요"
+ primary "새 대화". Not logged in → the "No way" symbol (안돼 + lightning) + "로그인이 필요합니다" in #FF5A5F.
Never redraw or recolor symbol images. Never show member IDs; show masked email/phone only in search results.
```

### 4.4 공간톡 배송 — 배송업체 개설·설정 Web 화면 (`W_Dawon_DLV_CMP_REG_070000`, 2026-12-26)

> **기록용 (2027-01-01, D-53)**: 배송 기능을 다른 프로젝트로 분리해 이 저장소에서는 쓰지 않습니다.

> 근거: 거래별 MD `docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md` §1·§3, 설계 `docs/Design/02_DOMAIN_ROLE.md` §3~§5, `04_DLV_GROUP_DISPATCH.md` §1, 결정 D-34. 결과 HEX는 반영 전에 `tokens.css` 변수로 바꿉니다(`DESIGN_SYSTEM.md` §6).
> **2026-12-26 개발 완료(D-35)**: 시안 없이 이 구성으로 개발했습니다. 사업자등록번호는 회원 정보 값을 읽기 전용으로 보이고, "주소 찾기"와 "초대 코드 보내기" 버튼은 넣지 않았습니다. 다시 시안을 만들 때 쓰도록 아래 프롬프트도 맞췄습니다.

```
Design a desktop web page (1440x900 base, min width 1024) for "GongganTalk (공간톡)" inside the
"GongGanDawon (공간다원)" Korean web app. All UI copy in Korean.

Screen ID: W_Dawon_DLV_CMP_REG_070000
Screen name: 배송업체 개설·설정
User: the owner (사장) of a delivery company.
Purpose: Open a delivery company (it then waits for operator approval), and manage its basic info,
delivery settings, managers and delivery zones.

Show 7 separate frames:
 1) Open a company (개설 form)      2) Tab "기본 정보", approval pending
 3) Tab "설정"                      4) Tab "구성원"
 5) "관리자 초대" modal             6) Tab "권역" with the edit panel
 7) First visit, no company yet

FIXED DESIGN TOKENS (use ONLY these 7 colors; no gradients, no other colors):
- Primary #D99B52: primary buttons, selected tab, focus border, switch ON
- Text #3D2B1F: body and icons (secondary text 60% opacity, disabled 40%)
- Alert #FF5A5F: errors, suspended status, danger buttons
- Success #10B981: active status, success messages
- Background #FFF8EE / Card #FFFFFF / Border and divider #F0E4D4
Font: Pretendard only. H1 20/28 700, H2 18/26 700, Body 15/22 400, Strong 15/22 600,
Caption 13/18 400, Micro 11/14 600.
Card: white, 1px #F0E4D4, radius 16, padding 16-24.
Buttons (height 48, radius 12): primary = #D99B52 + white text; secondary = white + 1px #D99B52 +
#D99B52 text; danger = #FF5A5F + white text.
Inputs: white, 1px #F0E4D4, radius 12, height 48, focus border #D99B52, label above, helper or error
caption below. Required fields have "*". Click targets at least 44x44. Body text contrast at least 4.5:1.

GLOBAL LAYOUT
- Fixed header, 64px, white, bottom 1px #F0E4D4. TOP-LEFT: the horizontal "공간다원" full logo image,
  32px high, used as-is (never recolor; its red and navy may appear only inside the logo).
  Menu: 친구 · 대화 · 일정 · 배송 (배송 selected). Right: 받은 초대, user name, 로그아웃.
- Page background #FFF8EE. Content centered, max width 960px.
- Every modal and slide panel shows the same logo, 24px high, at its top-left, without a link.

PAGE TOP (frames 2, 3, 4, 6)
- H1 "배송업체 설정". On the right: company dropdown (company name + my role chip 사장 / 관리자;
  last item "+ 업체 개설").
- Company summary row: company name (H2) + status chip:
  승인 대기 = #3D2B1F 10% background + #3D2B1F text / 운영 = #10B981 10% + #10B981 text /
  정지 = #FF5A5F 10% + #FF5A5F text.
- When pending, show an info band (#D99B52 10% background, clock icon):
  "승인 대기 중입니다. 승인되면 배송 요청을 받을 수 있어요. 설정·구성원·권역은 지금 준비할 수 있습니다."
- 4 tabs: 기본 정보 / 설정 / 구성원 / 권역. Selected tab = #D99B52 text + 2px underline.

FRAME 1: 업체 개설 (no tabs, one centered card, 640px wide)
- H1 "배송업체 개설", caption "개설하면 공간다원 확인 후 배송 업무를 시작할 수 있습니다".
- Fields: 업체명* (max 100 chars) / 사업자등록번호 (000-00-00000, read-only, filled from the member profile) /
  대표 전화 / 주소.
- Caption under 사업자등록번호: "회원 정보에서 확인된 번호를 씁니다. 이 번호로 대화방 배송과 연결됩니다".
- Info box (#FFF8EE): "개설하면 업체 공지 대화방이 자동으로 만들어집니다".
- Bottom right: "취소" (secondary), "업체 개설" (primary, disabled until 업체명 is filled).

FRAME 2: 기본 정보
- One card, two-column form: 업체명*, 사업자등록번호 (read-only, lock icon), 대표 전화, 주소 (full width).
- Read-only row "업체 공지 대화방" with text link "대화방 열기".
- Bottom right primary button "저장", disabled until something changes.

FRAME 3: 설정 (three cards, one shared "저장" button at the bottom right)
- Card "접수": 당일 접수 마감 시각 (time input, default 18:00; caption "마감 뒤 요청도 오늘 요청으로 받고
  '마감 후 요청'으로 표시합니다"), 자동 접수 (switch, default OFF; caption "요청이 오면 바로 접수 상태로 바꿉니다").
- Card "배송 묶음": 자동 묶음 반경 (number, unit m, default 2000, range 100~20000),
  묶음 최대 봉투 수 (number, unit 개, default 60, range 1~999).
- Card "문구 분석·파일": AI 문구 분석 (switch, default ON; caption "약속어로 읽지 못한 문장을 AI가 도와 읽습니다"),
  배송 파일 보관 일수 (number, unit 일, default 15, range 1~90; caption "바꾼 값은 이후 올리는 파일부터 적용됩니다").
- Show one out-of-range error example in #FF5A5F: "100~20000 사이로 입력해 주세요".

FRAME 4: 구성원
- Title row: H2 "사장·관리자", caption "기사는 기사 메뉴에서 관리합니다", right primary button "+ 관리자 초대".
- Table (header background #FFF8EE, 13px 600; row 48px; row divider #F0E4D4):
  이름 / 휴대전화 (masked, e.g. 010-****-1234) / 역할 / 상태 / 합류일 / 관리.
- 역할: dropdown 사장 / 관리자. 상태 chips: 활동 (#10B981 10%), 수락 대기 (#3D2B1F 10%), 해제 (#3D2B1F 40% text).
- 관리: active member = "활동 해제" text button in #FF5A5F; waiting member = "요청 취소" text button.
- My own row: "나" tag, role dropdown and "활동 해제" disabled, caption "본인 역할은 바꿀 수 없습니다".

FRAME 5: "관리자 초대" modal
- 480px, radius 16, shadow 0 8px 24px rgba(61,43,31,0.12), dim rgba(61,43,31,0.4), page behind it.
- Fields: 휴대전화 번호*, 역할* (radio cards: 관리자 = default / 사장).
- Info text: "상대방이 받은 초대에서 수락해야 구성원이 됩니다".
- Also show the not-a-member state inside the modal: "아직 가입하지 않은 번호입니다" (#FF5A5F caption).
- Footer: "취소" / "초대하기".

FRAME 6: 권역 (two columns: table left, edit panel card right, 320px)
- Title row: H2 "배송 권역", caption "거래처를 가까운 지역끼리 묶는 기준입니다", right primary button "+ 권역 추가".
- Table: 순서 / 권역명 / 반경 / 거래처 수 / 위치 / 상태. Example rows: 동대문권 2,000m 12곳, 강남권 3,000m 8곳,
  홍대권 1,500m 5곳. 위치 chip: 확인됨 (#10B981 10%) or 위치 확인 필요 (#D99B52 10%).
  상태: 사용 / 사용 중지 (whole row at 40% opacity). Selected row: #FFF8EE background + left 4px #D99B52 bar.
- Edit panel "권역 수정": 권역명*, 중심 주소, 반경 (m), 순서, primary "저장",
  and at the bottom a danger text button "사용 중지" with caption
  "중지해도 거래처의 권역은 그대로 남고, 자동 묶음에서만 빠집니다".
- No map in this version.

FRAME 7: First visit, no company
- Centered empty state: 96px "No talk" symbol image (yellow speech bubble with the Hanja 無言, use as-is, never
  redraw or recolor), text "아직 등록된 배송업체가 없어요", primary button "업체 개설".

RULES
- Status is shown only by chip color, icon and text, never by changing the symbol image.
- Never show member IDs, company IDs or full phone numbers. Use placeholder data only.
- A user with the 관리자 role sees all tabs read-only: inputs disabled, no save, invite or edit buttons.
- 1024-1279px: keep the same layout; the zone edit panel moves below the table.
```

- 시안 HTML은 파일로 저장한 뒤 §8 형식(`신규 : W_Dawon_DLV_CMP_REG_070000 … HTML 파일: {경로}`)으로 React 화면 작성을 요청합니다.

### 4.5 공간다원 관리 — AI 프롬프트 생성 마법사 (`W_Dawon_PRJ_AIP_WIZ_010100`, 2027-01-01)

> 사용자가 제공한 요청서 **원문**입니다(고치지 않음). 방향 전환 D-50의 기준이며, 항목별 반영 결과는 `docs/Design/14_PRJ_MANAGEMENT.md` §9에 있습니다.
> 원문의 `w_PRJ_AI_WIZ_010100`은 `W_Dawon_PRJ_AIP_WIZ_010100`, `w_PRJ_INF_REG_010150`은 `W_Dawon_PRJ_INF_REG_010150`입니다(기존 ID 규칙).

```
Create a high-density Korean enterprise B2B SaaS desktop web UI for "공간다원 관리 (Gonggandawon Management)" — Frontend ID `w_PRJ_AI_WIZ_010100` (linked to `w_PRJ_INF_REG_010150`), focused on platform concept input, domain/subdomain development direction matrix, and one-click generation-prompt injection.

Layout & Visual System:
- Light enterprise surface (#F8FAFC canvas, #FFFFFF cards, #E2E8F0 borders), slate/indigo primary (#1E293B / #2563EB), status chips (DRAFT, LOCKED, READY, PASSED, CRIT).
- Left rail (240px): 공간다원 fixed logo, active project selector, step jump links.
- Top bar (56px): Breadcrumb, `DB: MySQL 단일` badge, `초안 저장`, `승인 요청`.
- 3-step horizontal stepper + split workspace (left 65% form & matrix / right 35% live Generated AI Prompt & Governance Preview).

Step 1 — 기본 개념 & 대분류·중분류 방향 입력:
- Card 1 (기본 개념): 플랫폼명, Git 스코프(`gdw-mgmt`), 유형(OWN/ORDER/PLAN), 루트/스토리지 경로, 핵심 개념·방향 textarea.
- Card 2 (스택·DB·URL 요약): Web(`React + Next.js + TS`), App(`React Native / Expo + TS`, `app`/`ios` 분리), Backend(`Node.js` / `Java·Spring`), DB 택1(`MySQL` | `MariaDB`), `.env` 키 참조 안내.
- Card 3 (업무 대분류·중분류 개발 방향 & 중점 관리 테이블):
  Add/remove/reorder rows with columns:
  `대분류(COM/MBR/ADM/PRJ/SCH/CHT/DEV/MNT)` | `중분류` | `개발 방향` | `중점 관리 내용(UT 게이트·OS 분리·보안)` | `프롬프트 반영(토글)`.
  Include quick preset buttons (`공통·인증`, `프로젝트·스택`, `일정·대화`, `유지보수·영향도`).

Step 2 — 채널·폴더·인증·선행 UT 게이트:
- `project_gonggandawon/{frontend,backend,router,service,restapi,query}/{web,app,ios}/{업무구분}` folder preview.
- Auth split: 공통/웹(이메일·SNS·약관) vs 앱 전용(iOS/Android 분리 생체·6자리 인증).
- Priority & UT gate table (`1순위 공통코드·메시지` -> `2순위 회원등록` -> `3순위 로그인` -> `4순위 코어` -> `5순위 협업·유지보수`).

Step 3 — 생성 프롬프트 조립 & 승인 게이트:
- Live assembled prompt box for Claude Code / Antigravity AI showing the injected `[기본 개념]` and `[대분류·중분류 중점 관리]` sections, with a red/amber guard badge: "시크릿·.env 원문 자동 제외 / TB_MESSAGE_MASTER 기준".
- Buttons: `프롬프트 복사`, `초안 저장`, `승인 요청(ADM)`.

All labels in natural Korean; no production mock data.
```

## 5. Claude Code 실행 요청 (일괄 작업)

```
당신은 공간다원(GongganDawon) 프로젝트의 수석 아키텍트입니다.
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

## 7. 프로젝트 구성·ID 채번 체계·관리 폴더 일괄 변경 (2026-12-21)

> **기록용 (D-26 당시 요청)**: 이 절은 2026-12-21 D-26 작업에 쓴 요청 원문입니다. 같은 날 D-29로 제품이 공간다원(`Dawon`) 하나로 통합되어 `MeerKat` 제품·`Web/MeerKat`·`App/MeerKat`·`meerkat.kr` 내용은 더 이상 쓰지 않습니다. 현재 규칙은 `PROJECT_GUIDE.md` §5.1.1을 따릅니다. 아래 경로의 `Project_Meerkat` 폴더는 2026-12-21 `Project_GongGanDawon`으로 이름이 바뀌었고, 현재 관리 폴더(앱 2개 `Web/Dawon`·`App/Dawon` + `backend`)는 `PROJECT_GUIDE.md` §8.6을 따릅니다.

> 기술 구성(React Web/App + Node.js Router·Service·REST API), 제품별 FE ID(`W_`/`A_` + `Dawon`/`MeerKat`), 관리 폴더, 저장소·로고 경로를 한 번에 바꾸는 일괄 변경 요청입니다. 같은 성격의 체계 변경이 다시 생기면 이 템플릿의 값만 바꿔 씁니다.

```
[수정 요청] 프로젝트 구성·ID 채번 체계·관리 폴더·로고 경로 일괄 변경

■ 1. 기술 구성
- FrontEnd: React
  · Web: React Web (공간다원 Web, 미어캣 Web — 일반 사용자 영역 + 관리자 영역)
  · App: React App (공간다원 App, 미어캣 App)
- BackEnd: Node.js 1개 서버 (Express)
  · Router: URL 매핑, 입력 검증, 인증·권한 미들웨어
  · Service: 업무 로직, 트랜잭션, 소켓 emit, R2 처리
  · REST API: 응답 형식 { success, code, message, data }
  · Query: 이름 있는 SQL 상수 (Query ID 1개 = SQL 1개, Placeholder 바인딩)
  · 실시간은 기존대로 Socket.IO
- DB: MySQL/MariaDB (기존 유지), 파일: Cloudflare R2 (기존 유지)

■ 2. 관리 폴더
- 공간다원 Web : C:\GongGanDaWon_Full_Project\Project_Meerkat\Web\Dawon
- 미어캣 Web   : C:\GongGanDaWon_Full_Project\Project_Meerkat\Web\MeerKat
- 공간다원 App : C:\GongGanDaWon_Full_Project\Project_Meerkat\App\Dawon
- 미어캣 App   : C:\GongGanDaWon_Full_Project\Project_Meerkat\App\MeerKat
- 4개 폴더에는 화면(FE, React)만 둔다. 앱 4개는 각각 따로 빌드하며, 공통 인프라
  (layouts, components/common, socket, styles, router, public/brand)는 각 폴더의 src/에 둔다.
- BackEnd는 C:\GongGanDaWon_Full_Project\Project_Meerkat\backend 하나에 모든 Router·Service·Query를 둔다.
  · backend/src/routes/{app|web/user|web/admin}/dawon/{대}/Route_{BE_ID}.js
  · backend/src/services/{app|web/user|web/admin}/dawon/{대}/Service_{BE_ID}.js
  · backend/src/queries/{app|web/user|web/admin}/dawon/{대}/Query_{BE_ID}.js
- 화면 파일 위치
  · App: App/Dawon/src/pages/{대}/{FE_ID}.jsx
  · Web: Web/Dawon/src/pages/{user|admin}/{대}/{FE_ID}.jsx
  · 로고 가공본: Web/Dawon/public/brand/

■ 3. 저장소(파일·약관 동의 등) 폴더 — 하위 폴더 이름은 진행하면서 정함
- 기본: C:\GongGanDaWon_Storage\  (공간다원 C:\GongGanDaWon_Storage\gonggandawon, 미어캣 C:\GongGanDaWon_Storage\meerkat)
- 공간다원 로고 폴더: C:\GongGanDaWon_Storage\gonggandawon\Article\Logo
  · C:\GongGanDaWon_Storage\gonggandawon\Article\Logo\공간다원_로고만.png
  · C:\GongGanDaWon_Storage\gonggandawon\Article\Logo\공간다원_로고전체.png
- 미어캣 로고 폴더: C:\GongGanDaWon_Storage\meerkat\Article\Logo (미어캣 전용 로고는 미정)
- 기존 문서의 C:\Meerkat_Storage\gonggandawon_page\Article\Logo 경로는 모두 위 경로로 바꾼다.

■ 4. FrontEnd ID 채번 규칙 (변경)
- Web 공간다원 : W_Dawon_{대3}_{중3}_{소3}_{일련번호6}
- Web 미어캣   : W_Dawon_{대3}_{중3}_{소3}_{일련번호6}
- App 공간다원 : A_Dawon_{대3}_{중3}_{소3}_{일련번호6}
- App 미어캣   : A_Dawon_{대3}_{중3}_{소3}_{일련번호6}
- 일련번호 6자리 = Root2 + Child2 + 분기Seq2 (왼쪽 0 패딩). 기존 번호는 그대로 쓰고 앞부분만 바꾼다.
- WEB 관리자 영역은 기존대로 Root + 50 (예: W_Dawon_CHT_ROM_LST_510000).
- 제품 구분
  · Dawon  : HOM(홈페이지), AUT(가입·로그인), SYS(시스템 관리)
  · MeerKat: CHT(대화), TSK(일정·업무), DLV(배송), MBR(회원·친구·초대)
- BackEnd ID = FE ID와 같은 문자열, Route_{BE_ID}, Service_{BE_ID}, Query_{BE_ID}_{000001~}
  예) APP_CHT_ROM_LST_010000 → A_Dawon_CHT_ROM_LST_010000
      Route_A_Dawon_CHT_ROM_LST_010000 / Service_A_Dawon_CHT_ROM_LST_010000
      Query_A_Dawon_CHT_ROM_LST_010000_000001
- REST API URL(소문자)
  · /api/app/dawon/{대}/{중}/{소}/{일련번호}
  · /api/web/dawon/{대}/{중}/{소}/{일련번호}
  · /api/web/admin/dawon/{대}/{중}/{소}/{일련번호}
  · 화면 URL도 같은 방식: /app/dawon/…, /web/dawon/…, /web/admin/dawon/…
- 변하지 않는 것: 소켓 이벤트 이름, 테이블·컬럼, Query 순번, 관리자 Root+50 규칙,
  "*_CHT_ROM_DTL_020000"처럼 3채널 모두를 뜻하는 표기

■ 5. 재채번·변경 대상
- 현재 채번된 FE ID 105개(App 34, Web 71)를 위 규칙으로 다시 채번한다.
  (Dawon 27개: App 8·Web 19 / MeerKat 78개: App 26·Web 52, BE 105개, Query 948개)
- 관련된 BE·Route·Service·Query ID와 URL·파일 경로를 저장소의 모든 파일에서 바꾼다.
- 거래별 MD는 docs/App/Dawon/, docs/Web/Dawon/로 옮기고(git mv로 이력 유지)
  파일명을 새 ID로 바꾼다. docs/WEB/README.md → docs/Web/README.md
- DB: TB_PGM_MGMT 프로그램 210행의 PGM_ID·PARENT_PGM_ID·URL_PATH·DOC_PATH를 바꾸고,
  제품 구분 컬럼 SVC_CD(DAWON/MEERKAT)와 공통 코드 그룹 SVC를 추가한다.

■ 6. 수정 순서
0. 직전 로고 규칙 수정 7개 파일을 먼저 따로 커밋
1. PROJECT_GUIDE.md (원본) — 기술 구성, 폴더 구조, 채번 규칙·제품 코드 표, URL 규칙, 저장소 폴더
2. DESIGN_SYSTEM.md (원본) — 로고 경로·가공본 위치, 화면 ID 표기
3. docs/Table/CREATE_TABLES.sql — 프로그램 210행, SVC_CD 컬럼, 공통 코드 SVC
4. docs/Table/TABLE_LIST.md
5. docs/Program/PROGRAM_LIST.md — 채번 규칙, 제품별 사용 현황, 대응표·목록·API·Query, 변경 이력
6. 거래별 MD 105개 — 이동·파일명·본문 ID·경로·URL, 각 §6에 2026-12-21 이력 행 추가
7. docs/Design/*.md 9개 + README.md — 결정 사항 D-26(기술 구성·ID·폴더 체계 변경) 추가
8. CLAUDE.md, .claude/rules/01·02·03, .cursor/rules/*.mdc 3개 — 요약본 동기화
9. docs/PROMPT_TEMPLATES.md, docs/Web/README.md
10. tools/verify_all.py — ID 정규식 (A|W)_(Dawon|MeerKat)_, 새 문서 폴더 경로

■ 처리 지시
1. CLAUDE.md와 .claude/rules를 따르고, 위 순서대로 모든 대상 파일의 내용을 먼저 전부 읽고 기억하세요.
2. 파일마다 옛 ID → 새 ID 대응표(105개)로 긴 ID부터 단어 경계로 바꾼 뒤,
   파일 내용 전체를 다시 작성해서 저장하세요. 줄바꿈(CRLF)은 유지하세요.
   규칙을 설명하는 문장(채번 규칙·폴더 구조·기술 구성)은 새 내용에 맞게 직접 고쳐 쓰세요.
3. 옛 ID는 재사용하지 않고, PROGRAM_LIST.md 변경 이력에 "옛 ID → 새 ID" 대응표를 남기세요.
4. 다른 ID 영역은 이번 일괄 변경 범위 밖으로 수정하지 마세요.
5. 수정 후 검증: ① 옛 형식 ID(APP_·WEB_) 0건 ② 거래별 MD 105개의 Query 948개가 등록부와 일치
   ③ 프로그램 210행의 문서 경로가 실제로 있음 ④ 로고 경로가 새 경로로만 남음
6. 먼저 생성·수정·이동할 파일 목록, ID 매핑, 영향도, 주의사항을 표로 보고하고
   마지막 줄에 "프롬프트를 실행해줘" 승인 대기 문구를 출력하세요. 승인 전에는 파일을 바꾸지 마세요.
7. 실행 후 변경한 파일 경로 전체, 갱신한 ID, 미처리 항목을 보고하세요.
```

## 8. 신규 화면 — HTML 시안을 React 페이지로 작성 (2026-12-21)

> Stitch AI 등으로 만든 HTML 시안을 React Web(또는 App) 페이지 1개로 옮기는 요청입니다. 짧게 `신규 : {FE_ID} 아래 HTML을 React Web 페이지로 작성해줘`라고 요청하면 아래 형식으로 펼쳐 진행합니다.
> 시안 HTML은 대화창에 붙여 넣지 말고 **파일로 저장해 경로만** 전달합니다(시안에 base64 이미지가 들어 있으면 수십만 자가 되어 대화 맥락을 넘깁니다).
> 공통 인프라(앱 골격·`router/`·`layouts/`·`styles/tokens.css`·`components/common/`)가 아직 없으면 이 요청 전에 골격 생성 요청을 먼저 진행합니다.

```
신규 : {FE_ID} ({화면명})
아래 HTML 시안을 React {Web|App} 페이지로 작성해줘.

[대상]
- FE ID     : {FE_ID} ({WEB 일반 사용자|WEB 관리자|APP}, {공개|로그인|직원|관리자} 화면, 상위 ID {상위 ID 또는 없음})
- 대응 ID   : {대응 APP ID} / {대응 WEB 관리자 ID} — 이번 범위 아님
- 거래별 MD : docs/{Web|App}/Dawon/{FE_ID} ({화면명}).md  ← 먼저 읽고 입출력 스펙을 따를 것
- 화면 URL  : /{web|web/admin|app}/dawon/{대}/{중}/{소}/{일련번호}

[시안]
- HTML 파일: {시안 HTML 경로}
- 시안은 레이아웃·문구 참고용. 아래 프로젝트 규칙이 시안보다 우선

[생성 파일]
- {Web|App}/Dawon/src/pages/{user/|admin/|}{대}/{FE_ID}.jsx  (컴포넌트명 = FE ID)
- {Web|App}/Dawon/src/api/{FE_ID}.api.js                    (이 화면의 API 호출만)
- 공통 인프라(레이아웃·tokens.css·router·모달)가 없으면 따로 보고하고, 이 화면 파일에 만들지 말 것

[시안 → 프로젝트 규칙 변환]
1. Tailwind CDN·인라인 config 제거 → tokens.css CSS 변수만 사용 (HEX 하드코딩 금지, 고정 7색 외 금지)
2. 시안 글꼴 → Pretendard, 크기 20/18/15/13/11px (시안의 다른 크기는 가까운 값으로)
3. (WEB) 헤더·로고·푸터·사이드바는 WebUserLayout / WebAdminLayout 담당 → 화면은 본문만 작성
   (공간다원 로고 전체 왼쪽 위 고정은 레이아웃·공통 모달이 처리, DESIGN_SYSTEM.md §5.1)
4. 시안 안의 임시 데이터 제거 → 거래별 MD의 API 응답으로 그림
5. 시안 안의 base64 이미지 제거 → 실제 자원(public/brand/, API 주소, 화면 생성 QR 등)으로 대체
6. 폼은 거래별 MD의 요청 본문·검증·응답 코드별 안내를 따름 (개인정보는 요청 본문으로만, URL·로그·저장소 금지)
7. 상태 색상·칩·카드·버튼 규격은 DESIGN_SYSTEM.md §3~§8, 터치 영역 44px 이상, 대비 4.5:1 이상
8. (WEB) 최소 너비 1024px, 관리자 화면은 표·검색 바·페이지네이션·사유 입력 모달 규격(§7.2)
9. {화면별 추가 규칙}

[범위 밖]
- Backend(Route/Service/Query), 대응 채널 화면, 공통 인프라 신규 작성 — 필요하면 영향 ID와 변경안으로 보고만

[절차]
- 1단계 분석 보고 (생성 파일, 시안과 규칙이 충돌하는 지점, 누락된 공통 인프라) → "프롬프트를 실행해줘" 후 실행
- 실행 후 거래별 MD 수정·삭제 이력 기록, PROGRAM_LIST 갱신 필요 여부 보고
```

### 8.1 작성 예 — 공간다원 홈 (`W_Dawon_HOM_PLT_LST_010000`)

| 항목 | 값 |
|---|---|
| FE ID | `W_Dawon_HOM_PLT_LST_010000` (WEB 일반 사용자, 공개, 상위 ID 없음) |
| 대응 ID | `A_Dawon_HOM_PLT_LST_010000` / `W_Dawon_HOM_PLT_LST_510000` |
| 거래별 MD | `docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md` |
| 화면 URL | `/web/dawon/hom/plt/lst/010000` (`gonggandawon.kr` 첫 화면) |
| 생성 파일 | `Web/Dawon/src/pages/user/hom/W_Dawon_HOM_PLT_LST_010000.jsx`, `Web/Dawon/src/api/W_Dawon_HOM_PLT_LST_010000.api.js` |
| 화면별 추가 규칙 | 플랫폼 데이터는 `GET /api/web/dawon/hom/plt/lst/010000?platformId=`, 문자 받기는 `POST .../sms`(Turnstile 토큰·수신 동의 필수, `HOM_SMS_ENABLED=false`·한도 초과·봇 차단 안내), QR은 Google Play 주소로 화면에서 생성, 플랫폼은 아이콘 + 이름으로 구분(카드 `repeat(auto-fill, minmax(240px, 1fr))`), 유튜브 자리표시자 `#3D2B1F` 10% + 재생 아이콘 `#D99B52`, 최대 콘텐츠 폭 1200px (§4.1, `DESIGN_SYSTEM.md` §8) |
