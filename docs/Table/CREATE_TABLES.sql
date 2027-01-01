-- =====================================================================
-- 공간다원(GongganDawon) DDL — MySQL 8.0 / MariaDB 10.6+
-- 엔진 InnoDB / 문자셋 utf8mb4 / 콜레이션 utf8mb4_unicode_ci
-- 최초 작성: 2026-12-20
-- 테이블 54종 (기본 10종 + TB_CHAT_MSG + 2026-12-20 확장 17종 + 회원·인증·친구 확장 8종 + 2026-12-21 권한·사이트 5종 + 홈페이지 4종) — TB_TASK_FILE은 2026-12-20 삭제(TB_COMM_FILE로 전환)
-- 2026-12-20 변경: TB_USER.USER_ROLE_CD, TB_PGM_MGMT.PGM_AREA_CD 추가 (WEB 관리자/일반 사용자 구분)
--                  공통 코드 USER_ROLE, PGM_AREA 추가, WEB 프로그램 등록 32행 추가
-- 2026-12-20 확장: 배송(DLV) 13종 + 팀 일정 3종 + 공통 파일 TB_COMM_FILE, TB_TASK_ITEM.TEAM_ID·ALL_DAY_YN 추가,
--                  공통 코드 20종 추가, 신규 프로그램 42개(84행) 등록 — 설계서 docs/Design/
-- 2026-12-20 회원·인증·친구 확장: TB_USER 회원번호 15자리 숫자·개인정보 암호화 컬럼, 회원 참조 컬럼 CHAR(15),
--                  신규 7종(TB_AUTH_SMS·TB_USER_AGREE·TB_USER_SESSION·TB_USER_PWD_HIST·TB_USER_INVITE·TB_USER_FRIEND·TB_DLV_REQ_PRODUCT) → 36종,
--                  TB_DLV_REQ.SLIP_NO, 공통 코드 9그룹·44건, 키워드 8건, 신규 프로그램 21개(42행, PLANNED) — 설계서 docs/Design/10·11
-- 2026-12-20 회원·인증·친구 거래별 MD 21개 작성: TB_USER.MOBILE_RELEASE_DT·FRIEND_REQ_LIMIT_DT 추가, TB_USER_REPORT(신고) 추가 → 37종,
--                  공통 코드 REPORT_REASON·REPORT_STS(2그룹·7건), 프로그램 42행 PLANNED → ACTIVE
-- 2026-12-20 후속 수정 F-07~F-13: TB_MEMBER_GROUP·TB_DLV_COMPANY_MBR·TB_DLV_PARTNER_MBR 소속 수락(JOIN_STS_CD·ACCEPT_DT),
--                  TB_CHAT_ROOM_MBR.NOTI_LEVEL_CD(방별 알림 3단계), 공통 코드 JOIN_STS·ROOM_NOTI(2그룹·7건), 신규 프로그램 3개(6행)
-- 2026-12-20 후속 수정 F-01~F-06: TB_TASK_FILE 삭제(→ 36종), TB_CHAT_MSG.FILE_ID FK → TB_COMM_FILE (개발 DB 생성 전이라 이관 없음)
-- 2026-12-21 회원 구분·화면 권한·사이트 관리(D-24): TB_USER.USER_TYPE_CD, 신규 5종(TB_PGM_AUTH·TB_USER_PGM_AUTH·TB_SITE·TB_SITE_KEY·TB_SITE_KEY_LOG) → 41종,
--                  공통 코드 7그룹·32건, 프로그램 SYS 3개(6행 ACTIVE)·홈페이지 HOM 12개(24행 PLANNED), 회원 구분별 초기 화면 권한 — 설계서 docs/Design/12·13
-- 2026-12-21 공간다원 홈페이지(HOM, D-25): 신규 4종(TB_HOM_PLATFORM·TB_HOM_VIDEO·TB_HOM_NOTICE·TB_HOM_SMS_LOG) → 45종,
--                  공통 코드 NOTICE_TARGET·HOM_SMS_STS(2그룹·6건), 홈페이지 프로그램 24행 PLANNED → ACTIVE, 플랫폼 5종 초기 데이터
-- 2026-12-21 ID 채번 체계 변경(D-26): 프로그램ID를 {W|A}_Dawon_대_중_소_일련번호로 다시 채번(210행, 일련번호 유지),
--                  URL_PATH에 제품(dawon/meerkat), DOC_PATH를 docs/{App|Web}/Dawon/로 변경,
--                  TB_PGM_MGMT.SVC_CD(제품) 추가, 공통 코드 SVC(1그룹·2건, CG000058·CD00000202~203)
-- 2026-12-21 플랫폼 QR 저장 파일(D-27): TB_HOM_PLATFORM에 QR_SAVE_PATH·QR_ORG_FILE_NM·QR_FILE_EXT·QR_SAVE_FILE_NM,
--                  CK_HOM_PLATFORM_01(확장자) 추가 — 개발 DB는 DROP 후 CREATE + 플랫폼 5행 재등록 (45종 유지)
-- 2026-12-21 플랫폼 로고 저장 파일(D-28): TB_HOM_PLATFORM에 LOGO_SAVE_PATH·LOGO_ORG_FILE_NM·LOGO_FILE_EXT·LOGO_SAVE_FILE_NM,
--                  CK_HOM_PLATFORM_02(확장자) 추가, 초기 5행 LOGO_SAVE_PATH = 플랫폼별 폴더 — 개발 DB는 DROP 후 CREATE (45종 유지)
-- 2026-12-21 플랫폼 데이터: HP00000003 버스탐스 → '버스탐스 (BUSTAAMS)', Google Play 주소·로고·QR 저장 파일 입력 (플랫폼 초기 데이터 아래 UPDATE)
-- 2026-12-21 영상 데이터: TB_HOM_VIDEO 버스탐스 유튜브 영상 3건(HV0000000001~003)
-- 2026-12-21 공간다원 단일 제품·공간톡 통합(D-29): 프로그램ID _MeerKat_ 78개(156행) → _Dawon_ (URL /meerkat/ → /dawon/, DOC_PATH docs/{App|Web}/Dawon/),
--                  SVC_CD는 DAWON만(DEFAULT 'DAWON', CK_PGM_MGMT_01), 코드 SVC.MEERKAT(CD00000203) 사용 중지,
--                  영역 PGM_AREA에 STAFF(직원 전용, CD00000204) 추가 — 직원 전용 홈(HOM_STF) 4행 PGM_AREA_CD = 'STAFF',
--                  플랫폼 HP00000005 미어캣 → 공간톡(아이콘·웹 주소·로고 저장 파일)
-- 2026-12-25 공간톡 심볼(D-31): TB_SYMBOL 신규(47번, 46종), 공통 코드 SYMBOL_TONE(CG000059·CD00000205~206), 심볼 4행,
--                  프로그램 W_Dawon_SYS_SYM_MNG_530000 2행 + 화면 권한 STAFF
-- 2026-12-25 대화 배송 처리(D-33): TB_CHAT_ROOM.DLV_COMPANY_ID(직원 상담방의 배송업체, FK는 TB_DLV_COMPANY 생성 뒤 ALTER), TB_DLV_REQ.ORG_DLV_REQ_ID(반품의 원 요청)
-- 2026-12-25 회원 사업자 정보·당일 배송·중복 요청(D-34): TB_USER 사업자 컬럼 12개(USER_BIZ_TYPE_CD~BIZ_FILE_EXT, IX_USER_07~08, CK_USER_02~04),
--                  TB_DLV_REQ.REQ_SIDE_CD·CONFIRM_SIDE_DT(IX_DLV_REQ_09), 코드 CG000060~062·CD00000208~217, 프로그램 MBR_PRF 6행
--                  (이미 만든 DB는 백업 → Drop → Create → 원복 절차 — 파일 맨 아래 "변경분" 참고)
-- 2026-12-25 대화방 배송 회원 기준(D-34 보완): TB_DLV_REQ.FROM_USER_ID·TO_USER_ID(출발·도착 회원, FK_DLV_REQ_10~11, IX_DLV_REQ_10~11)
--                  (이미 만든 DB: ALTER TABLE TB_DLV_REQ ADD COLUMN … AFTER REQ_USER_ID — 컬럼 순서는 이 파일과 같음)
-- 2026-12-25 직원 상담방·대화명(D-32): TB_CHAT_ROOM_MBR.ROOM_NICK_NM(대화방별 대화명), 대화방 유형 ROOM_TYPE에 STAFF(직원 상담방, CD00000207)
-- 2026-12-27 매입·조회(D-45): 코드 DLV_TYPE.PURCHASE(CD00000218)·DLV_STS.WAIT_SELLER(CD00000219), 키워드 W000000035~037
-- 2026-12-27 배송 담당·담당 권역(D-46): TB_DLV_COMPANY_MBR.DRIVE_YN, TB_DLV_ZONE_MBR 신규(48번)
-- 2026-12-27 증빙 사진(D-47): TB_DLV_FILE의 R2_OBJECT_KEY 삭제 → SAVE_PATH·SAVE_FILE_NM (로컬 저장소)
-- 2026-12-27 좌표(D-48): TB_DLV_PARTNER·TB_DLV_ZONE.GEO_TRY_DT
-- 2026-12-27 배송 알림(D-49): TB_DLV_COMPANY.SMS_NOTI_YN·SMS_DAY_LIMIT, TB_USER_SESSION.PUSH_TOKEN 1000자, TB_DLV_NOTI_LOG 신규(49번) → 48종
-- 2027-01-01 배송 분리(D-53): TB_DLV_* 16종은 남겨 두고 쓰지 않음, 프로그램 DLV 72행 PGM_STS_CD = DELETED
--                  (이미 만든 DB: UPDATE TB_PGM_MGMT SET PGM_STS_CD = 'DELETED', MOD_USER_ID = 'SYSTEM' WHERE LRG_CD = 'DLV')
-- 2027-01-01 프로젝트 관리(D-50~D-52): TB_MESSAGE_MASTER·TB_PRJ·TB_PRJ_DOMAIN·TB_PRJ_GATE·TB_PRJ_PROMPT·TB_PRJ_APPR 신규(50~55번) → 54종,
--                  공통 코드 13그룹(CG000063~075)·CD00000220~00000262, 메시지 28건, 프로그램 PRJ 8행 + 화면 권한 STAFF
-- 원본 문서입니다. 변경 시 docs/Table/TABLE_LIST.md 와 영향 거래별 MD를 함께 갱신하세요.
-- =====================================================================

-- CREATE DATABASE IF NOT EXISTS gonggandawon DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE gonggandawon;

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- 01. TB_COMM_CODE_GRP : 공통 코드 그룹
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_COMM_CODE_GRP (
    CODE_GRP_ID   CHAR(8)       NOT NULL COMMENT '코드그룹ID (CG + 6자리)',
    GRP_CD        VARCHAR(30)   NOT NULL COMMENT '그룹코드 (예: TASK_STS)',
    GRP_NM        VARCHAR(100)  NOT NULL COMMENT '그룹명',
    GRP_DESC      VARCHAR(500)  NULL     COMMENT '설명',
    EXT_YN        CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '화면에서 항목 추가·사용 중지 허용 여부 (Y: 서버 규칙에 쓰지 않는 목록만)',
    USE_YN        CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용여부',
    REG_USER_ID   VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID   VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (CODE_GRP_ID),
    UNIQUE KEY UK_COMM_CODE_GRP_01 (GRP_CD)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공통 코드 그룹';

-- ---------------------------------------------------------------------
-- 02. TB_COMM_CODE_DTL : 공통 코드 상세
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_COMM_CODE_DTL (
    CODE_DTL_ID   CHAR(10)      NOT NULL COMMENT '코드상세ID (CD + 8자리)',
    CODE_GRP_ID   CHAR(8)       NOT NULL COMMENT '코드그룹ID',
    DTL_CD        VARCHAR(30)   NOT NULL COMMENT '상세코드 (예: DONE)',
    DTL_NM        VARCHAR(100)  NOT NULL COMMENT '상세코드명',
    SORT_ORD      INT           NOT NULL DEFAULT 0 COMMENT '정렬순서',
    ATTR1         VARCHAR(100)  NULL     COMMENT '부가속성1 (예: 상태 색상 HEX)',
    ATTR2         VARCHAR(100)  NULL     COMMENT '부가속성2',
    USE_YN        CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용여부',
    REG_USER_ID   VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID   VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (CODE_DTL_ID),
    UNIQUE KEY UK_COMM_CODE_DTL_01 (CODE_GRP_ID, DTL_CD),
    CONSTRAINT FK_COMM_CODE_DTL_01 FOREIGN KEY (CODE_GRP_ID) REFERENCES TB_COMM_CODE_GRP (CODE_GRP_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공통 코드 상세';

-- ---------------------------------------------------------------------
-- 03. TB_USER : 사용자(회원) — 설계: docs/Design/10_AUTH_MEMBER.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER (
    USER_ID          CHAR(15)      NOT NULL COMMENT '회원번호 (숫자 15자리, 왼쪽 0 패딩, 000000000000001부터)',
    EMAIL_ENC        VARCHAR(512)  NOT NULL COMMENT '이메일 암호문 (AES-256-GCM) — 로그인 ID',
    EMAIL_HASH       CHAR(64)      NOT NULL COMMENT '이메일 검색 해시 (정규화 후 HMAC-SHA256)',
    MOBILE_ENC       VARCHAR(512)  NULL     COMMENT '휴대전화 암호문 (AES-256-GCM)',
    MOBILE_HASH      CHAR(64)      NULL     COMMENT '휴대전화 검색 해시 (번호 재사용 처리·탈퇴 시 NULL)',
    MOBILE_VERIFY_DT DATETIME      NULL     COMMENT '휴대전화 인증일시',
    MOBILE_RELEASE_DT DATETIME     NULL     COMMENT '휴대전화 번호 해제일시 (다른 회원이 같은 번호로 인증 → 번호 재인증 필요)',
    ENC_KEY_VER      SMALLINT      NOT NULL DEFAULT 1 COMMENT '암호화 키 버전',
    PWD_HASH         VARCHAR(255)  NOT NULL COMMENT '비밀번호 해시 (Argon2id, 이전 bcrypt는 로그인 시 재해시)',
    PWD_CHG_DT       DATETIME      NULL     COMMENT '최종 비밀번호 변경일시',
    LOGIN_FAIL_CNT   INT           NOT NULL DEFAULT 0 COMMENT '연속 로그인 실패 횟수',
    LOCK_UNTIL_DT    DATETIME      NULL     COMMENT '로그인 잠금 해제 일시 (5회 실패 시 10분)',
    USER_NM          VARCHAR(50)   NOT NULL COMMENT '이름',
    NICK_NM          VARCHAR(50)   NULL     COMMENT '닉네임',
    PROFILE_IMG_KEY  VARCHAR(300)  NULL     COMMENT '프로필 이미지 R2 객체키',
    FRIEND_CD        CHAR(8)       NULL     COMMENT '친구 코드 (QR·코드로 친구 찾기, 고정값)',
    PHONE_SEARCH_YN  CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '휴대전화 번호로 나를 찾기 허용',
    FRIEND_REQ_LIMIT_DT DATETIME   NULL     COMMENT '친구 요청 제한 종료일시 (관리자 제한, NULL = 제한 없음)',
    INVITE_ID        CHAR(12)      NULL     COMMENT '가입 시 사용한 초대ID (FK 없음: 순환 참조 방지)',
    USER_STS_CD      VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE' COMMENT '사용자상태 (USER_STS: ACTIVE/INACTIVE, INVITED 사용 중지)',
    USER_ROLE_CD     VARCHAR(30)   NOT NULL DEFAULT 'USER' COMMENT '사용자권한 (USER_ROLE: USER/ADMIN) — WEB 관리자 화면 접근 기준',
    USER_TYPE_CD     VARCHAR(30)   NOT NULL DEFAULT 'GENERAL' COMMENT '회원 구분 (USER_TYPE: GENERAL 일반 회원 / STAFF 공간다원 직원 / PLATFORM_PARTNER 플랫폼 거래처) — 화면 권한 기준',
    USER_BIZ_TYPE_CD VARCHAR(30)   NOT NULL DEFAULT 'NONE' COMMENT '회원상세구분 (USER_BIZ_TYPE: NONE 없음 / SELLER 판매점=도매점 / BUYER 구매점=소매점 / CARRIER 배송사, D-34)',
    BIZ_REG_NO       CHAR(10)      NULL     COMMENT '사업자등록번호 (숫자 10자리, 회원상세구분이 NONE이 아니면 필수)',
    CEO_NM           VARCHAR(50)   NULL     COMMENT '대표자',
    BIZ_ADDR         VARCHAR(300)  NULL     COMMENT '업장 주소',
    BIZ_ADDR_DTL     VARCHAR(200)  NULL     COMMENT '업장 상세 주소',
    BIZ_COND_NM      VARCHAR(100)  NULL     COMMENT '업태',
    BIZ_ITEM_NM      VARCHAR(100)  NULL     COMMENT '업종(종목)',
    BIZ_VERIFY_STS_CD VARCHAR(30)  NULL     COMMENT '사업자 정보 확인 상태 (BIZ_VERIFY_STS: WAIT/VERIFIED/REJECTED, 회원상세구분 NONE이면 NULL)',
    BIZ_VERIFY_DT    DATETIME      NULL     COMMENT '사업자 정보 확인·반려 일시',
    BIZ_FILE_SAVE_PATH VARCHAR(300) NULL    COMMENT '사업자등록증 저장 폴더 (STORAGE_ROOT\\gonggandawon\\Member\\Biz\\{USER_ID})',
    BIZ_FILE_ORG_NM  VARCHAR(200)  NULL     COMMENT '사업자등록증 원본 파일명 (확장자 제외)',
    BIZ_FILE_EXT     VARCHAR(10)   NULL     COMMENT '사업자등록증 확장자 (png/jpg/jpeg/webp/pdf) — 저장 파일명 {USER_ID}_BIZ.{확장자}',
    LAST_LOGIN_DT    DATETIME      NULL     COMMENT '최종로그인일시',
    WITHDRAW_DT      DATETIME      NULL     COMMENT '탈퇴일시 (2027-01-01 D-70, 이때 개인정보를 모두 지움)',
    WITHDRAW_REASON_CD VARCHAR(30) NULL     COMMENT '탈퇴 이유 (WITHDRAW_REASON, 본인이 고른 경우만)',
    WITHDRAW_PROC_CN VARCHAR(500)  NULL     COMMENT '관리자가 대신 처리한 사유 (본인 탈퇴는 NULL, 처리자는 MOD_USER_ID)',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부 (탈퇴 시 EMAIL_HASH 재계산 불가 값으로 치환·MOBILE_HASH NULL)',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (USER_ID),
    UNIQUE KEY UK_USER_01 (EMAIL_HASH),
    UNIQUE KEY UK_USER_02 (MOBILE_HASH),
    UNIQUE KEY UK_USER_03 (FRIEND_CD),
    KEY IX_USER_03 (USER_ROLE_CD, USER_STS_CD),
    KEY IX_USER_04 (USER_NM),
    KEY IX_USER_05 (MOBILE_RELEASE_DT),
    KEY IX_USER_06 (USER_TYPE_CD, USER_STS_CD),
    KEY IX_USER_07 (BIZ_REG_NO),
    KEY IX_USER_08 (USER_BIZ_TYPE_CD, BIZ_VERIFY_STS_CD),
    KEY IX_USER_09 (WITHDRAW_DT),
    CONSTRAINT CK_USER_01 CHECK (USER_ID REGEXP '^[0-9]{15}$'),
    CONSTRAINT CK_USER_02 CHECK (USER_BIZ_TYPE_CD IN ('NONE', 'SELLER', 'BUYER', 'CARRIER')),
    CONSTRAINT CK_USER_03 CHECK (BIZ_REG_NO IS NULL OR BIZ_REG_NO REGEXP '^[0-9]{10}$'),
    CONSTRAINT CK_USER_04 CHECK (BIZ_FILE_EXT IS NULL OR BIZ_FILE_EXT IN ('png', 'jpg', 'jpeg', 'webp', 'pdf'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사용자(회원) — 이메일·휴대전화 암호화, 비밀번호 Argon2id';

-- ---------------------------------------------------------------------
-- 04. TB_PGM_MGMT : 프로그램 관리 (FE/BE ID 등록부)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_PGM_MGMT (
    PGM_ID          VARCHAR(40)   NOT NULL COMMENT '프로그램ID (예: A_Dawon_CHT_ROM_LST_010000)',
    PGM_TYPE_CD     VARCHAR(30)   NOT NULL COMMENT '프로그램유형 (PGM_TYPE: FE/BE)',
    PGM_NM          VARCHAR(100)  NOT NULL COMMENT '프로그램명',
    CHANNEL_CD      VARCHAR(30)   NOT NULL COMMENT '채널 (CHANNEL: WEB/ANDROID/IOS)',
    PGM_AREA_CD     VARCHAR(30)   NOT NULL DEFAULT 'USER' COMMENT '영역 (PGM_AREA: USER 일반사용자 / ADMIN 관리자 / STAFF 직원 전용)',
    SVC_CD          VARCHAR(30)   NOT NULL DEFAULT 'DAWON' COMMENT '제품 (SVC: DAWON 공간다원 — 제품 하나, D-29)',
    LRG_CD          CHAR(3)       NOT NULL COMMENT '대분류',
    MID_CD          CHAR(3)       NOT NULL COMMENT '중분류',
    SML_CD          CHAR(3)       NOT NULL COMMENT '소분류',
    PGM_SEQ         CHAR(6)       NOT NULL COMMENT '일련번호 (Root2+Child2+분기Seq2)',
    PARENT_PGM_ID   VARCHAR(40)   NULL     COMMENT '상위 프로그램ID',
    URL_PATH        VARCHAR(200)  NULL     COMMENT 'FE 경로 또는 BE API 경로',
    DOC_PATH        VARCHAR(300)  NULL     COMMENT '거래별 MD 경로',
    PGM_STS_CD      VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE' COMMENT '상태 (PGM_STS)',
    REG_USER_ID     VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID     VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PGM_ID, PGM_TYPE_CD),
    KEY IX_PGM_MGMT_01 (CHANNEL_CD, LRG_CD, PGM_SEQ),
    KEY IX_PGM_MGMT_02 (CHANNEL_CD, PGM_AREA_CD),
    KEY IX_PGM_MGMT_03 (SVC_CD, CHANNEL_CD, PGM_AREA_CD),
    CONSTRAINT CK_PGM_MGMT_01 CHECK (SVC_CD IN ('DAWON'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='프로그램 관리';

-- ---------------------------------------------------------------------
-- 05. TB_NOTICE_MSG : 알림 메시지
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_NOTICE_MSG (
    NOTICE_ID       CHAR(12)      NOT NULL COMMENT '알림ID (N + 11자리)',
    RCV_USER_ID     CHAR(15)      NOT NULL COMMENT '수신자ID',
    NOTICE_TYPE_CD  VARCHAR(30)   NOT NULL COMMENT '알림유형 (NOTICE_TYPE)',
    NOTICE_TITLE    VARCHAR(200)  NOT NULL COMMENT '알림제목',
    NOTICE_CN       VARCHAR(1000) NULL     COMMENT '알림내용',
    LINK_PGM_ID     VARCHAR(40)   NULL     COMMENT '이동할 FE 프로그램ID',
    REF_ID          VARCHAR(20)   NULL     COMMENT '참조ID (ROOM_ID, TASK_ID 등)',
    READ_YN         CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '읽음여부',
    READ_DT         DATETIME      NULL     COMMENT '읽은일시',
    REG_USER_ID     VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID     VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (NOTICE_ID),
    KEY IX_NOTICE_MSG_01 (RCV_USER_ID, READ_YN),
    CONSTRAINT FK_NOTICE_MSG_01 FOREIGN KEY (RCV_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='알림 메시지';

-- ---------------------------------------------------------------------
-- 06. TB_MEMBER_GROUP : 회원 그룹 (그룹 마스터 + 그룹-회원 매핑 겸용)
--     같은 GRP_ID의 행마다 GRP_NM/GRP_TYPE_CD가 반복 저장됩니다.
--     그룹명 변경 시 해당 GRP_ID의 모든 행을 함께 수정하세요.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_MEMBER_GROUP (
    GRP_ID          CHAR(10)      NOT NULL COMMENT '그룹ID (G + 9자리)',
    USER_ID         CHAR(15)      NOT NULL COMMENT '회원ID',
    GRP_NM          VARCHAR(100)  NOT NULL COMMENT '그룹명',
    GRP_TYPE_CD     VARCHAR(30)   NOT NULL COMMENT '그룹유형 (GRP_TYPE: COMPANY/FRIEND/CLUB)',
    GRP_DESC        VARCHAR(500)  NULL     COMMENT '그룹설명',
    GRP_ROLE_CD     VARCHAR(30)   NOT NULL DEFAULT 'MEMBER' COMMENT '그룹역할 (GRP_ROLE)',
    MBR_ALIAS_NM    VARCHAR(50)   NULL     COMMENT '그룹 내 표시명 (직함·별칭)',
    JOIN_STS_CD     VARCHAR(30)   NOT NULL DEFAULT 'ACCEPTED' COMMENT '가입 수락 상태 (JOIN_STS: REQUESTED/ACCEPTED/REJECTED/CANCELED, F-07)',
    ACCEPT_DT       DATETIME      NULL     COMMENT '본인 수락일시',
    DEL_YN          CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID     VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID     VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (GRP_ID, USER_ID),
    KEY IX_MEMBER_GROUP_01 (USER_ID),
    KEY IX_MEMBER_GROUP_02 (USER_ID, JOIN_STS_CD),
    CONSTRAINT FK_MEMBER_GROUP_01 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='회원 그룹';

-- ---------------------------------------------------------------------
-- 07. TB_CHAT_ROOM : 대화방
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_CHAT_ROOM (
    ROOM_ID         CHAR(10)      NOT NULL COMMENT '대화방ID (R + 9자리)',
    ROOM_TYPE_CD    VARCHAR(30)   NOT NULL COMMENT '대화방유형 (ROOM_TYPE: DIRECT/GROUP/PARTNER/COMPANY/STAFF, STAFF는 직원 상담방 D-32)',
    ROOM_NM         VARCHAR(100)  NULL     COMMENT '대화방명 (1:1은 NULL, 상대 이름 표시)',
    DIRECT_KEY      VARCHAR(31)   NULL     COMMENT '1:1 중복방지키 (작은 회원번호_큰 회원번호, 15+1+15)',
    GRP_ID          CHAR(10)      NULL     COMMENT '그룹에서 개설한 경우 그룹ID',
    DLV_COMPANY_ID  CHAR(10)      NULL     COMMENT '배송업체ID (직원 상담방의 배송 처리 업체, D-33)',
    LAST_MSG_ID     CHAR(13)      NULL     COMMENT '최근 메시지ID (FK 없음: 순환 참조 방지)',
    LAST_MSG_DT     DATETIME      NULL     COMMENT '최근 메시지일시',
    DEL_YN          CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID     VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID     VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (ROOM_ID),
    UNIQUE KEY UK_CHAT_ROOM_01 (DIRECT_KEY),
    KEY IX_CHAT_ROOM_01 (LAST_MSG_DT),
    KEY IX_CHAT_ROOM_02 (DLV_COMPANY_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='대화방';

-- ---------------------------------------------------------------------
-- 08. TB_CHAT_ROOM_MBR : 대화방 참여자
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_CHAT_ROOM_MBR (
    ROOM_ID           CHAR(10)    NOT NULL COMMENT '대화방ID',
    USER_ID           CHAR(15)    NOT NULL COMMENT '참여자ID',
    ROOM_ROLE_CD      VARCHAR(30) NOT NULL DEFAULT 'MEMBER' COMMENT '대화방역할 (ROOM_ROLE)',
    ROOM_NICK_NM      VARCHAR(30) NULL COMMENT '대화방별 대화명 (비우면 회원 대화명 NICK_NM → 실명, D-32)',
    LAST_READ_MSG_ID  CHAR(13)    NULL     COMMENT '마지막으로 읽은 메시지ID',
    NOTI_YN           CHAR(1)     NOT NULL DEFAULT 'Y' COMMENT '알림수신여부 (NOTI_LEVEL_CD=OFF이면 N, 호환용)',
    NOTI_LEVEL_CD     VARCHAR(30) NOT NULL DEFAULT 'ALL' COMMENT '방별 알림 단계 (ROOM_NOTI: ALL/IMPORTANT/OFF, F-11)',
    JOIN_DT           DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '입장일시',
    LEAVE_YN          CHAR(1)     NOT NULL DEFAULT 'N' COMMENT '퇴장여부',
    LEAVE_DT          DATETIME    NULL     COMMENT '퇴장일시',
    REG_USER_ID       VARCHAR(20) NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20) NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (ROOM_ID, USER_ID),
    KEY IX_CHAT_ROOM_MBR_01 (USER_ID, LEAVE_YN),
    CONSTRAINT FK_CHAT_ROOM_MBR_01 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID),
    CONSTRAINT FK_CHAT_ROOM_MBR_02 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='대화방 참여자';

-- ---------------------------------------------------------------------
-- 09. TB_TASK_ITEM : 일정·약속·업무
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_TASK_ITEM (
    TASK_ID           CHAR(10)      NOT NULL COMMENT '업무ID (T + 9자리)',
    ROOM_ID           CHAR(10)      NOT NULL COMMENT '공유 대화방ID',
    TEAM_ID           CHAR(10)      NULL     COMMENT '팀ID (NULL = 대화방 전체 일정) — 2026-12-20 추가',
    TASK_TYPE_CD      VARCHAR(30)   NOT NULL COMMENT '유형 (TASK_TYPE: SCHEDULE/APPOINTMENT/WORK)',
    TASK_TITLE        VARCHAR(200)  NOT NULL COMMENT '제목',
    TASK_CN           TEXT          NULL     COMMENT '내용',
    PLACE_NM          VARCHAR(200)  NULL     COMMENT '장소 (약속)',
    START_DT          DATETIME      NULL     COMMENT '시작일시',
    DUE_DT            DATETIME      NOT NULL COMMENT '마감(약속)일시',
    ALL_DAY_YN        CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '종일 일정 여부 — 2026-12-20 추가',
    ASSIGNEE_USER_ID  CHAR(15)      NOT NULL COMMENT '대표 담당자ID (여러 명은 TB_TASK_MBR)',
    TASK_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'PENDING' COMMENT '상태 (TASK_STS)',
    CHANGED_DUE_DT    DATETIME      NULL     COMMENT '지연 시 변경 예정일시',
    DONE_DT           DATETIME      NULL     COMMENT '완료일시',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (TASK_ID),
    KEY IX_TASK_ITEM_01 (ROOM_ID, TASK_STS_CD, DEL_YN),
    KEY IX_TASK_ITEM_02 (ASSIGNEE_USER_ID, TASK_STS_CD),
    KEY IX_TASK_ITEM_03 (DUE_DT),
    KEY IX_TASK_ITEM_04 (ROOM_ID, TEAM_ID, START_DT),
    CONSTRAINT FK_TASK_ITEM_01 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID),
    CONSTRAINT FK_TASK_ITEM_02 FOREIGN KEY (ASSIGNEE_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='일정·약속·업무';

-- ---------------------------------------------------------------------
-- 10. TB_TASK_STATUS_LOG : 업무 상태 변경 이력 (사유 포함)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_TASK_STATUS_LOG (
    STS_LOG_ID        CHAR(12)      NOT NULL COMMENT '상태이력ID (S + 11자리)',
    TASK_ID           CHAR(10)      NOT NULL COMMENT '업무ID',
    BEFORE_STS_CD     VARCHAR(30)   NOT NULL COMMENT '변경 전 상태',
    AFTER_STS_CD      VARCHAR(30)   NOT NULL COMMENT '변경 후 상태',
    REASON_CD         VARCHAR(30)   NULL     COMMENT '사유코드 (STS_REASON) — 지연·미완료 시 필수',
    REASON_CN         VARCHAR(1000) NULL     COMMENT '사유 상세',
    CHANGED_DUE_DT    DATETIME      NULL     COMMENT '지연 시 변경 예정일시',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (STS_LOG_ID),
    KEY IX_TASK_STATUS_LOG_01 (TASK_ID, REG_DT),
    CONSTRAINT FK_TASK_STATUS_LOG_01 FOREIGN KEY (TASK_ID) REFERENCES TB_TASK_ITEM (TASK_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='업무 상태 변경 이력';

-- ---------------------------------------------------------------------
-- 11. (삭제 2026-12-20) TB_TASK_FILE — 후속 수정 F-05에서 TB_COMM_FILE(13)로 전환 완료, 개발 DB 생성 전이라 이관 없이 삭제
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- 12. TB_CHAT_MSG : 대화 메시지 (2026-12-20 추가 — 실시간 대화 저장용)
--     MSG_ID는 제로패딩이므로 문자열 비교로 순서·안 읽은 수 계산이 가능합니다.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_CHAT_MSG (
    MSG_ID            CHAR(13)      NOT NULL COMMENT '메시지ID (M + 12자리)',
    ROOM_ID           CHAR(10)      NOT NULL COMMENT '대화방ID',
    SEND_USER_ID      CHAR(15)      NOT NULL COMMENT '발신자ID (시스템 메시지는 발신 트리거 사용자)',
    MSG_TYPE_CD       VARCHAR(30)   NOT NULL DEFAULT 'TEXT' COMMENT '메시지유형 (MSG_TYPE)',
    MSG_CN            TEXT          NULL     COMMENT '메시지내용',
    TASK_ID           CHAR(10)      NULL     COMMENT '업무 카드 메시지인 경우 업무ID',
    FILE_ID           CHAR(12)      NULL     COMMENT '파일 메시지인 경우 파일ID (TB_COMM_FILE, REF_TYPE=CHAT)',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (MSG_ID),
    KEY IX_CHAT_MSG_01 (ROOM_ID, MSG_ID),
    CONSTRAINT FK_CHAT_MSG_01 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID),
    CONSTRAINT FK_CHAT_MSG_02 FOREIGN KEY (SEND_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_CHAT_MSG_03 FOREIGN KEY (TASK_ID) REFERENCES TB_TASK_ITEM (TASK_ID)
    -- FK_CHAT_MSG_04 (FILE_ID → TB_COMM_FILE)는 TB_COMM_FILE 생성 뒤 ALTER로 추가 (13번 아래)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='대화 메시지';


-- =====================================================================
-- 2026-12-20 확장: 배송(DLV) · 팀 일정 · 공통 파일 (설계서 docs/Design/)
-- 신규 17종 (13~29). FK 순서상 부모 테이블부터 생성합니다.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 13. TB_COMM_FILE : 공통 파일 (대화·업무 첨부, 15일 보관) — TB_TASK_FILE 대체(전환 완료)
--     설계: docs/Design/07_FILE_RETENTION.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_COMM_FILE (
    FILE_ID           CHAR(12)      NOT NULL COMMENT '파일ID (C + 11자리)',
    REF_TYPE_CD       VARCHAR(30)   NOT NULL COMMENT '참조유형 (FILE_REF_TYPE: CHAT/TASK)',
    REF_ID            VARCHAR(20)   NOT NULL COMMENT '참조ID (CHAT=ROOM_ID, TASK=TASK_ID)',
    ROOM_ID           CHAR(10)      NULL     COMMENT '대화방ID (조회·권한 확인용)',
    STS_LOG_ID        CHAR(12)      NULL     COMMENT '업무 상태이력ID (상태 변경과 함께 올린 증빙)',
    FILE_TYPE_CD      VARCHAR(30)   NOT NULL COMMENT '파일유형 (FILE_TYPE: IMAGE/DOC)',
    ORG_FILE_NM       VARCHAR(255)  NOT NULL COMMENT '원본파일명',
    FILE_EXT          VARCHAR(10)   NOT NULL COMMENT '확장자',
    SAVE_KEY          VARCHAR(300)  NOT NULL COMMENT '저장 키 (STORAGE_ROOT/gonggandawon 아래 상대 경로, R2 객체 키로도 같은 값)',
    FILE_STORE_CD     VARCHAR(30)   NOT NULL DEFAULT 'LOCAL' COMMENT '저장 위치 (FILE_STORE: LOCAL 서버 저장소 / R2)',
    MIME_TYPE         VARCHAR(100)  NOT NULL COMMENT 'MIME 타입',
    FILE_SIZE         BIGINT        NOT NULL COMMENT '파일크기(byte)',
    EXPIRE_DT         DATETIME      NOT NULL COMMENT '만료일시 (등록일시 + 15일, 서버 계산)',
    FILE_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE' COMMENT '파일상태 (FILE_STS: ACTIVE/EXPIRED/DELETED)',
    PURGE_DT          DATETIME      NULL     COMMENT '저장 파일 삭제일시',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (FILE_ID),
    UNIQUE KEY UK_COMM_FILE_01 (SAVE_KEY),
    KEY IX_COMM_FILE_01 (REF_TYPE_CD, REF_ID, DEL_YN),
    KEY IX_COMM_FILE_02 (FILE_STS_CD, EXPIRE_DT),
    KEY IX_COMM_FILE_03 (ROOM_ID, REG_DT),
    CONSTRAINT FK_COMM_FILE_01 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID),
    CONSTRAINT FK_COMM_FILE_02 FOREIGN KEY (STS_LOG_ID) REFERENCES TB_TASK_STATUS_LOG (STS_LOG_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공통 파일 (15일 보관)';

ALTER TABLE TB_CHAT_MSG ADD CONSTRAINT FK_CHAT_MSG_04 FOREIGN KEY (FILE_ID) REFERENCES TB_COMM_FILE (FILE_ID);

-- ---------------------------------------------------------------------
-- 14. TB_CHAT_ROOM_TEAM : 대화방 팀 — 설계: docs/Design/08_TEAM_SCHEDULE.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_CHAT_ROOM_TEAM (
    TEAM_ID           CHAR(10)      NOT NULL COMMENT '팀ID (TM + 8자리)',
    ROOM_ID           CHAR(10)      NOT NULL COMMENT '대화방ID',
    TEAM_NM           VARCHAR(100)  NOT NULL COMMENT '팀명',
    TEAM_DESC         VARCHAR(500)  NULL     COMMENT '팀 설명',
    SORT_ORD          INT           NOT NULL DEFAULT 0 COMMENT '정렬순서',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID (대화방 개설자)',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (TEAM_ID),
    KEY IX_CHAT_ROOM_TEAM_01 (ROOM_ID, DEL_YN, SORT_ORD),
    CONSTRAINT FK_CHAT_ROOM_TEAM_01 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='대화방 팀';

-- ---------------------------------------------------------------------
-- 15. TB_CHAT_ROOM_TEAM_MBR : 대화방 팀원
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_CHAT_ROOM_TEAM_MBR (
    TEAM_ID           CHAR(10)      NOT NULL COMMENT '팀ID',
    USER_ID           CHAR(15)      NOT NULL COMMENT '사용자ID (대화방 참여자)',
    TEAM_ROLE_CD      VARCHAR(30)   NOT NULL DEFAULT 'MEMBER' COMMENT '팀역할 (TEAM_ROLE: LEADER/MEMBER)',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (TEAM_ID, USER_ID),
    KEY IX_CHAT_ROOM_TEAM_MBR_01 (USER_ID, DEL_YN),
    CONSTRAINT FK_CHAT_ROOM_TEAM_MBR_01 FOREIGN KEY (TEAM_ID) REFERENCES TB_CHAT_ROOM_TEAM (TEAM_ID),
    CONSTRAINT FK_CHAT_ROOM_TEAM_MBR_02 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='대화방 팀원';

-- TB_TASK_ITEM.TEAM_ID FK (팀 테이블 생성 후 연결)
ALTER TABLE TB_TASK_ITEM ADD CONSTRAINT FK_TASK_ITEM_03 FOREIGN KEY (TEAM_ID) REFERENCES TB_CHAT_ROOM_TEAM (TEAM_ID);

-- ---------------------------------------------------------------------
-- 16. TB_TASK_MBR : 일정별 참석자·담당자 확인·완료
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_TASK_MBR (
    TASK_ID           CHAR(10)      NOT NULL COMMENT '업무ID',
    USER_ID           CHAR(15)      NOT NULL COMMENT '참석자·담당자ID',
    TASK_MBR_ROLE_CD  VARCHAR(30)   NOT NULL COMMENT '역할 (TASK_MBR_ROLE: ATTENDEE/ASSIGNEE)',
    CONFIRM_STS_CD    VARCHAR(30)   NOT NULL DEFAULT 'WAIT' COMMENT '확인상태 (CONFIRM_STS: WAIT/ACCEPT/DECLINE)',
    CONFIRM_DT        DATETIME      NULL     COMMENT '확인일시',
    TASK_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'PENDING' COMMENT '개인별 진행상태 (TASK_STS)',
    DONE_DT           DATETIME      NULL     COMMENT '완료일시',
    STS_REASON_CD     VARCHAR(30)   NULL     COMMENT '지연·미완료 사유코드 (STS_REASON)',
    STS_REASON_CN     VARCHAR(1000) NULL     COMMENT '사유 상세',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (TASK_ID, USER_ID),
    KEY IX_TASK_MBR_01 (USER_ID, TASK_STS_CD, DEL_YN),
    CONSTRAINT FK_TASK_MBR_01 FOREIGN KEY (TASK_ID) REFERENCES TB_TASK_ITEM (TASK_ID),
    CONSTRAINT FK_TASK_MBR_02 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='일정 참석자·담당자';

-- ---------------------------------------------------------------------
-- 17. TB_DLV_COMPANY : 배송업체 (업체 설정 포함) — 설계: docs/Design/02_DOMAIN_ROLE.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_COMPANY (
    COMPANY_ID          CHAR(10)      NOT NULL COMMENT '배송업체ID (B + 9자리)',
    COMPANY_NM          VARCHAR(100)  NOT NULL COMMENT '업체명',
    BIZ_REG_NO          VARCHAR(20)   NULL     COMMENT '사업자등록번호',
    TEL_NO              VARCHAR(20)   NULL     COMMENT '대표 전화',
    ADDR                VARCHAR(300)  NULL     COMMENT '주소',
    COMPANY_STS_CD      VARCHAR(30)   NOT NULL DEFAULT 'PENDING' COMMENT '업체상태 (COMPANY_STS: PENDING/ACTIVE/SUSPENDED)',
    STS_REASON_CN       VARCHAR(500)  NULL     COMMENT '업체상태 변경·보완 요청 사유 (사장 화면에 표시, D-36)',
    STS_CHG_DT          DATETIME      NULL     COMMENT '업체상태 변경·보완 요청 일시',
    STS_CHG_USER_ID     VARCHAR(20)   NULL     COMMENT '업체상태 처리 관리자ID',
    CUTOFF_TM           CHAR(5)       NOT NULL DEFAULT '18:00' COMMENT '당일 접수 마감시각 (HH:mm)',
    AUTO_ACCEPT_YN      CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '자동 접수 여부',
    GROUP_RADIUS_M      INT           NOT NULL DEFAULT 2000 COMMENT '자동 묶음 합류 반경(m)',
    GROUP_MAX_BAG       INT           NOT NULL DEFAULT 60 COMMENT '묶음 최대 봉투 수',
    FILE_RETENTION_DAYS INT           NOT NULL DEFAULT 15 COMMENT '배송 파일 보관 일수 (1~90)',
    PARSE_LLM_YN        CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT 'AI 문구 분석 사용 여부',
    SMS_NOTI_YN         CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '푸시를 못 받는 직원에게 배송 문자 발송 여부 (요금 발생, D-49)',
    SMS_DAY_LIMIT       INT           NOT NULL DEFAULT 100 COMMENT '하루 배송 문자 한도 (1~1000)',
    ROOM_ID             CHAR(10)      NULL     COMMENT '업체 공지 대화방ID (업체 개설 시 자동 생성)',
    DEL_YN              CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID         VARCHAR(20)   NOT NULL COMMENT '등록자ID (개설 사장)',
    REG_DT              DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID         VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT              DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (COMPANY_ID),
    KEY IX_DLV_COMPANY_01 (COMPANY_STS_CD, DEL_YN),
    KEY IX_DLV_COMPANY_02 (BIZ_REG_NO),
    CONSTRAINT FK_DLV_COMPANY_01 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송업체';

-- ---------------------------------------------------------------------
-- 18. TB_DLV_COMPANY_MBR : 배송업체 구성원 (사장·관리자·기사)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_COMPANY_MBR (
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    USER_ID           CHAR(15)      NOT NULL COMMENT '사용자ID',
    COMPANY_ROLE_CD   VARCHAR(30)   NOT NULL COMMENT '업체역할 (COMPANY_ROLE: OWNER/MANAGER/DRIVER)',
    VEHICLE_NO        VARCHAR(20)   NULL     COMMENT '차량번호 (기사)',
    DRIVE_YN          CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '사장·관리자도 배송을 맡는지 (기사는 항상 맡음, D-46)',
    ACTIVE_YN         CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '활동여부',
    JOIN_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '합류일시 (초대 등록일시)',
    JOIN_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'ACCEPTED' COMMENT '소속 수락 상태 (JOIN_STS, F-10). REQUESTED 동안 ACTIVE_YN=N',
    ACCEPT_DT         DATETIME      NULL     COMMENT '본인 수락일시',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (COMPANY_ID, USER_ID),
    KEY IX_DLV_COMPANY_MBR_01 (USER_ID, ACTIVE_YN),
    KEY IX_DLV_COMPANY_MBR_02 (COMPANY_ID, COMPANY_ROLE_CD, ACTIVE_YN),
    KEY IX_DLV_COMPANY_MBR_03 (USER_ID, JOIN_STS_CD),
    CONSTRAINT FK_DLV_COMPANY_MBR_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_COMPANY_MBR_02 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송업체 구성원';

-- ---------------------------------------------------------------------
-- 19. TB_DLV_ZONE : 배송 권역 — 설계: docs/Design/04_DLV_GROUP_DISPATCH.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_ZONE (
    ZONE_ID           CHAR(10)      NOT NULL COMMENT '권역ID (Z + 9자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    ZONE_NM           VARCHAR(100)  NOT NULL COMMENT '권역명',
    CENTER_ADDR       VARCHAR(300)  NULL     COMMENT '중심 주소 (좌표 변환 원본, D-35)',
    CENTER_LAT        DECIMAL(10,7) NULL     COMMENT '중심 위도',
    CENTER_LNG        DECIMAL(10,7) NULL     COMMENT '중심 경도',
    GEO_TRY_DT        DATETIME      NULL     COMMENT '좌표 변환을 마지막으로 시도한 일시 (D-48)',
    RADIUS_M          INT           NULL     COMMENT '반경(m)',
    SORT_ORD          INT           NOT NULL DEFAULT 0 COMMENT '정렬순서',
    USE_YN            CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (ZONE_ID),
    KEY IX_DLV_ZONE_01 (COMPANY_ID, USE_YN, SORT_ORD),
    CONSTRAINT FK_DLV_ZONE_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 권역';

-- ---------------------------------------------------------------------
-- 20. TB_DLV_PARTNER : 거래처 (소매점·도매점, 업체별 레코드)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_PARTNER (
    PARTNER_ID        CHAR(10)      NOT NULL COMMENT '거래처ID (P + 9자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    PARTNER_TYPE_CD   VARCHAR(30)   NOT NULL COMMENT '거래처유형 (PARTNER_TYPE: RETAIL/WHOLESALE)',
    PARTNER_NM        VARCHAR(100)  NOT NULL COMMENT '거래처명 (상호)',
    BIZ_REG_NO        VARCHAR(20)   NULL     COMMENT '사업자등록번호 (업체 간 동일 매장 식별)',
    TEL_NO            VARCHAR(20)   NULL     COMMENT '전화번호',
    ADDR              VARCHAR(300)  NOT NULL COMMENT '도로명 주소',
    ADDR_DTL          VARCHAR(200)  NULL     COMMENT '상세 주소 (상가·호수)',
    LAT               DECIMAL(10,7) NULL     COMMENT '위도 (지오코딩, 실패 시 NULL)',
    LNG               DECIMAL(10,7) NULL     COMMENT '경도',
    GEO_TRY_DT        DATETIME      NULL     COMMENT '좌표 변환을 마지막으로 시도한 일시 (주소를 바꾸면 NULL, D-48)',
    ZONE_ID           CHAR(10)      NULL     COMMENT '기본 권역ID',
    ROOM_ID           CHAR(10)      NULL     COMMENT '거래 대화방ID',
    PARTNER_MEMO      VARCHAR(500)  NULL     COMMENT '메모 (출입 방법 등)',
    USE_YN            CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용여부',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PARTNER_ID),
    KEY IX_DLV_PARTNER_01 (COMPANY_ID, PARTNER_TYPE_CD, DEL_YN),
    KEY IX_DLV_PARTNER_02 (COMPANY_ID, PARTNER_NM),
    KEY IX_DLV_PARTNER_03 (COMPANY_ID, ZONE_ID),
    KEY IX_DLV_PARTNER_04 (ROOM_ID),
    CONSTRAINT FK_DLV_PARTNER_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_PARTNER_02 FOREIGN KEY (ZONE_ID) REFERENCES TB_DLV_ZONE (ZONE_ID),
    CONSTRAINT FK_DLV_PARTNER_03 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 거래처';

-- ---------------------------------------------------------------------
-- 21. TB_DLV_PARTNER_ALIAS : 거래처 별칭 (문구 분석 매칭용)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_PARTNER_ALIAS (
    ALIAS_ID          CHAR(12)      NOT NULL COMMENT '별칭ID (A + 11자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    PARTNER_ID        CHAR(10)      NOT NULL COMMENT '거래처ID',
    ALIAS_NM          VARCHAR(100)  NOT NULL COMMENT '별칭 (예: 동대문A, 강남슈즈)',
    NORM_ALIAS_NM     VARCHAR(100)  NOT NULL COMMENT '정규화 별칭 (공백 제거·소문자)',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (ALIAS_ID),
    UNIQUE KEY UK_DLV_PARTNER_ALIAS_01 (COMPANY_ID, NORM_ALIAS_NM, PARTNER_ID),
    KEY IX_DLV_PARTNER_ALIAS_01 (PARTNER_ID, DEL_YN),
    CONSTRAINT FK_DLV_PARTNER_ALIAS_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_PARTNER_ALIAS_02 FOREIGN KEY (PARTNER_ID) REFERENCES TB_DLV_PARTNER (PARTNER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='거래처 별칭';

-- ---------------------------------------------------------------------
-- 22. TB_DLV_PARTNER_MBR : 거래처 소속 사용자 (소매점·도매점 직원)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_PARTNER_MBR (
    PARTNER_ID        CHAR(10)      NOT NULL COMMENT '거래처ID',
    USER_ID           CHAR(15)      NOT NULL COMMENT '사용자ID',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID (분리 키)',
    PARTNER_ROLE_CD   VARCHAR(30)   NOT NULL DEFAULT 'STAFF' COMMENT '거래처 역할 (PARTNER_ROLE: OWNER/STAFF)',
    ACTIVE_YN         CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '활동여부',
    JOIN_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'ACCEPTED' COMMENT '소속 수락 상태 (JOIN_STS, F-10). REQUESTED 동안 ACTIVE_YN=N',
    ACCEPT_DT         DATETIME      NULL     COMMENT '본인 수락일시',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PARTNER_ID, USER_ID),
    KEY IX_DLV_PARTNER_MBR_01 (USER_ID, ACTIVE_YN),
    KEY IX_DLV_PARTNER_MBR_02 (COMPANY_ID, USER_ID),
    KEY IX_DLV_PARTNER_MBR_03 (USER_ID, JOIN_STS_CD),
    CONSTRAINT FK_DLV_PARTNER_MBR_01 FOREIGN KEY (PARTNER_ID) REFERENCES TB_DLV_PARTNER (PARTNER_ID),
    CONSTRAINT FK_DLV_PARTNER_MBR_02 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_DLV_PARTNER_MBR_03 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='거래처 소속 사용자';

-- ---------------------------------------------------------------------
-- 23. TB_DLV_GROUP : 일자별 배송 묶음·기사 배정 — 설계: docs/Design/04_DLV_GROUP_DISPATCH.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_GROUP (
    DLV_GROUP_ID      CHAR(12)      NOT NULL COMMENT '묶음ID (K + 11자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    DLV_DT            DATE          NOT NULL COMMENT '배송일자',
    GROUP_NM          VARCHAR(100)  NOT NULL COMMENT '묶음명 (기본: 권역명)',
    ZONE_ID           CHAR(10)      NULL     COMMENT '기준 권역ID',
    CENTER_LAT        DECIMAL(10,7) NULL     COMMENT '묶음 중심 위도',
    CENTER_LNG        DECIMAL(10,7) NULL     COMMENT '묶음 중심 경도',
    DRIVER_USER_ID    CHAR(15)      NULL     COMMENT '배정 기사ID',
    GROUP_STS_CD      VARCHAR(30)   NOT NULL DEFAULT 'DRAFT' COMMENT '묶음상태 (DLV_GROUP_STS: DRAFT/DISPATCHED/CLOSED)',
    DISPATCH_DT       DATETIME      NULL     COMMENT '배차 확정일시',
    SORT_ORD          INT           NOT NULL DEFAULT 0 COMMENT '정렬순서',
    VERSION_NO        INT           NOT NULL DEFAULT 1 COMMENT '동시 편집 버전',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID (자동 묶음 시 SYSTEM)',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (DLV_GROUP_ID),
    KEY IX_DLV_GROUP_01 (COMPANY_ID, DLV_DT, DEL_YN),
    KEY IX_DLV_GROUP_02 (DRIVER_USER_ID, DLV_DT),
    CONSTRAINT FK_DLV_GROUP_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_GROUP_02 FOREIGN KEY (ZONE_ID) REFERENCES TB_DLV_ZONE (ZONE_ID),
    CONSTRAINT FK_DLV_GROUP_03 FOREIGN KEY (DRIVER_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 묶음';

-- ---------------------------------------------------------------------
-- 24. TB_DLV_PARSE_LOG : 문구 분석 이력 — 설계: docs/Design/05_DLV_PARSER.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_PARSE_LOG (
    PARSE_LOG_ID      CHAR(12)      NOT NULL COMMENT '분석이력ID (X + 11자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    ROOM_ID           CHAR(10)      NULL     COMMENT '출처 대화방ID',
    MSG_ID            CHAR(13)      NULL     COMMENT '출처 메시지ID',
    SENDER_PARTNER_ID CHAR(10)      NULL     COMMENT '보낸 사람 소속 거래처ID',
    RAW_TEXT          VARCHAR(2000) NOT NULL COMMENT '원문',
    PARSE_METHOD_CD   VARCHAR(30)   NOT NULL COMMENT '분석방법 (PARSE_METHOD: RULE/LLM/MANUAL)',
    PARSER_VER        VARCHAR(20)   NOT NULL COMMENT '규칙 버전',
    MODEL_ID          VARCHAR(60)   NULL     COMMENT 'AI 모델ID (LLM 사용 시)',
    RESULT_JSON       JSON          NULL     COMMENT '분석 결과',
    FINAL_JSON        JSON          NULL     COMMENT '사용자 확정 값',
    CONFIDENCE        DECIMAL(4,3)  NULL     COMMENT '신뢰도 0~1',
    ELAPSED_MS        INT           NULL     COMMENT '처리시간(ms)',
    INPUT_TOKENS      INT           NULL     COMMENT 'AI 입력 토큰',
    OUTPUT_TOKENS     INT           NULL     COMMENT 'AI 출력 토큰',
    PARSE_STS_CD      VARCHAR(30)   NOT NULL DEFAULT 'PARSED' COMMENT '분석상태 (PARSE_STS: PARSED/CONFIRMED/REJECTED/FAILED)',
    ERROR_CN          VARCHAR(1000) NULL     COMMENT '실패 사유',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID (입력자)',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PARSE_LOG_ID),
    KEY IX_DLV_PARSE_LOG_01 (COMPANY_ID, REG_DT),
    KEY IX_DLV_PARSE_LOG_02 (ROOM_ID, MSG_ID),
    KEY IX_DLV_PARSE_LOG_03 (COMPANY_ID, PARSE_STS_CD, PARSE_METHOD_CD),
    CONSTRAINT FK_DLV_PARSE_LOG_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_PARSE_LOG_02 FOREIGN KEY (MSG_ID) REFERENCES TB_CHAT_MSG (MSG_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 문구 분석 이력';

-- ---------------------------------------------------------------------
-- 25. TB_DLV_REQ : 배송·반품 요청 — 설계: docs/Design/03_DLV_FLOW.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_REQ (
    DLV_REQ_ID            CHAR(12)      NOT NULL COMMENT '배송요청ID (D + 11자리)',
    COMPANY_ID            CHAR(10)      NOT NULL COMMENT '배송업체ID',
    SLIP_NO               CHAR(4)       NOT NULL COMMENT '전표번호 (업체·배송일자별 0001~9999, 표시 MMDD-0000)',
    DLV_TYPE_CD           VARCHAR(30)   NOT NULL COMMENT '유형 (DLV_TYPE: DELIVERY 배송 / PURCHASE 매입 / RETURN 반품, D-45)',
    DLV_MODE_CD           VARCHAR(30)   NOT NULL COMMENT '방식 (DLV_MODE: IMMEDIATE/RESERVED)',
    DLV_STS_CD            VARCHAR(30)   NOT NULL DEFAULT 'REQUESTED' COMMENT '상태 (DLV_STS, WAIT_SELLER 는 매입의 판매점 확인 대기 D-45)',
    FROM_PARTNER_ID       CHAR(10)      NOT NULL COMMENT '출발지 거래처ID',
    TO_PARTNER_ID         CHAR(10)      NOT NULL COMMENT '도착지 거래처ID',
    GROUP_BASE_PARTNER_ID CHAR(10)      NOT NULL COMMENT '묶음 기준 거래처ID (소매점)',
    DLV_DT                DATE          NOT NULL COMMENT '배송일자',
    HOPE_DT               DATETIME      NULL     COMMENT '예약 희망일시',
    DLV_GROUP_ID          CHAR(12)      NULL     COMMENT '묶음ID',
    DRIVER_USER_ID        CHAR(15)      NULL     COMMENT '배정 기사ID',
    REQ_USER_ID           CHAR(15)      NULL     COMMENT '실제 요청자ID (대리 등록 시 NULL 가능)',
    FROM_USER_ID          CHAR(15)      NULL     COMMENT '출발 회원ID (대화방 참여자 중 출발 거래처의 사업자 회원, D-34 보완)',
    TO_USER_ID            CHAR(15)      NULL     COMMENT '도착 회원ID (대화방 참여자 중 도착 거래처의 사업자 회원, D-34 보완)',
    ROOM_ID               CHAR(10)      NULL     COMMENT '출처 대화방ID',
    SRC_MSG_ID            CHAR(13)      NULL     COMMENT '출처 메시지ID',
    PARSE_LOG_ID          CHAR(12)      NULL     COMMENT '분석이력ID',
    TOTAL_BAG_QTY         INT           NOT NULL DEFAULT 0 COMMENT '봉투 수량 합계 (비정규화)',
    REQ_MEMO              VARCHAR(500)  NULL     COMMENT '요청 메모',
    ACCEPT_DT             DATETIME      NULL     COMMENT '접수일시',
    ASSIGN_DT             DATETIME      NULL     COMMENT '배차일시',
    PICKUP_DT             DATETIME      NULL     COMMENT '수거일시',
    DELIVERED_DT          DATETIME      NULL     COMMENT '배송완료일시',
    CANCEL_DT             DATETIME      NULL     COMMENT '취소일시',
    CANCEL_REASON         VARCHAR(500)  NULL     COMMENT '취소 사유',
    ORG_DLV_REQ_ID        CHAR(12)      NULL     COMMENT '반품의 원 배송 요청ID (D-33)',
    REQ_SIDE_CD           VARCHAR(30)   NULL     COMMENT '요청한 쪽 (DLV_REQ_SIDE: RETAIL 소매점 / WHOLESALE 도매점 / COMPANY 배송업체, D-34)',
    CONFIRM_SIDE_DT       DATETIME      NULL     COMMENT '상대 쪽이 같은 건이라고 확인한 일시 (중복 요청 걸러내기, D-34)',
    VERSION_NO            INT           NOT NULL DEFAULT 1 COMMENT '동시 변경 버전',
    DEL_YN                CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID           VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT                DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID           VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT                DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (DLV_REQ_ID),
    UNIQUE KEY UK_DLV_REQ_01 (COMPANY_ID, DLV_DT, SLIP_NO),
    KEY IX_DLV_REQ_01 (COMPANY_ID, DLV_DT, DLV_STS_CD),
    KEY IX_DLV_REQ_02 (COMPANY_ID, GROUP_BASE_PARTNER_ID, DLV_DT),
    KEY IX_DLV_REQ_03 (COMPANY_ID, FROM_PARTNER_ID, DLV_DT),
    KEY IX_DLV_REQ_04 (COMPANY_ID, TO_PARTNER_ID, DLV_DT),
    KEY IX_DLV_REQ_05 (DLV_GROUP_ID),
    KEY IX_DLV_REQ_06 (DRIVER_USER_ID, DLV_DT, DLV_STS_CD),
    KEY IX_DLV_REQ_07 (REQ_USER_ID, REG_DT),
    KEY IX_DLV_REQ_08 (ORG_DLV_REQ_ID),
    KEY IX_DLV_REQ_09 (COMPANY_ID, DLV_DT, FROM_PARTNER_ID, TO_PARTNER_ID),
    KEY IX_DLV_REQ_10 (FROM_USER_ID, DLV_DT),
    KEY IX_DLV_REQ_11 (TO_USER_ID, DLV_DT),
    CONSTRAINT FK_DLV_REQ_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_REQ_02 FOREIGN KEY (FROM_PARTNER_ID) REFERENCES TB_DLV_PARTNER (PARTNER_ID),
    CONSTRAINT FK_DLV_REQ_03 FOREIGN KEY (TO_PARTNER_ID) REFERENCES TB_DLV_PARTNER (PARTNER_ID),
    CONSTRAINT FK_DLV_REQ_04 FOREIGN KEY (GROUP_BASE_PARTNER_ID) REFERENCES TB_DLV_PARTNER (PARTNER_ID),
    CONSTRAINT FK_DLV_REQ_05 FOREIGN KEY (DLV_GROUP_ID) REFERENCES TB_DLV_GROUP (DLV_GROUP_ID),
    CONSTRAINT FK_DLV_REQ_06 FOREIGN KEY (DRIVER_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_DLV_REQ_07 FOREIGN KEY (REQ_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_DLV_REQ_08 FOREIGN KEY (PARSE_LOG_ID) REFERENCES TB_DLV_PARSE_LOG (PARSE_LOG_ID),
    CONSTRAINT FK_DLV_REQ_09 FOREIGN KEY (ORG_DLV_REQ_ID) REFERENCES TB_DLV_REQ (DLV_REQ_ID),
    CONSTRAINT FK_DLV_REQ_10 FOREIGN KEY (FROM_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_DLV_REQ_11 FOREIGN KEY (TO_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송·반품 요청';

-- 직원 상담방의 배송업체 (D-33) — TB_DLV_COMPANY 생성 뒤에 FK 추가
ALTER TABLE TB_CHAT_ROOM ADD CONSTRAINT FK_CHAT_ROOM_01 FOREIGN KEY (DLV_COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID);

-- ---------------------------------------------------------------------
-- 26. TB_DLV_REQ_ITEM : 요청 품목 (봉투 크기·수량, 종류는 선택)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_REQ_ITEM (
    DLV_REQ_ID        CHAR(12)      NOT NULL COMMENT '배송요청ID',
    ITEM_SEQ          INT           NOT NULL COMMENT '품목 순번 (1부터)',
    BAG_SIZE_CD       VARCHAR(30)   NOT NULL COMMENT '봉투 크기 (BAG_SIZE: L/M/S)',
    BAG_QTY           INT           NOT NULL COMMENT '수량 (1~999)',
    PRODUCT_TYPE_CD   VARCHAR(30)   NULL     COMMENT '봉투별 제품 종류 (선택, PRODUCT_TYPE) — 요청 단위 종류는 TB_DLV_REQ_PRODUCT',
    ITEM_MEMO         VARCHAR(200)  NULL     COMMENT '품목 메모',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (DLV_REQ_ID, ITEM_SEQ),
    CONSTRAINT FK_DLV_REQ_ITEM_01 FOREIGN KEY (DLV_REQ_ID) REFERENCES TB_DLV_REQ (DLV_REQ_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 요청 품목';

-- ---------------------------------------------------------------------
-- 27. TB_DLV_STATUS_LOG : 배송 상태·기사 확인 이력
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_STATUS_LOG (
    DLV_STS_LOG_ID    CHAR(12)      NOT NULL COMMENT '배송상태이력ID (L + 11자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    DLV_REQ_ID        CHAR(12)      NOT NULL COMMENT '배송요청ID',
    BEFORE_STS_CD     VARCHAR(30)   NULL     COMMENT '변경 전 상태 (등록 시 NULL)',
    AFTER_STS_CD      VARCHAR(30)   NOT NULL COMMENT '변경 후 상태',
    DLV_GROUP_ID      CHAR(12)      NULL     COMMENT '당시 묶음ID',
    DRIVER_USER_ID    CHAR(15)      NULL     COMMENT '당시 기사ID',
    LAT               DECIMAL(10,7) NULL     COMMENT '확인 위치 위도',
    LNG               DECIMAL(10,7) NULL     COMMENT '확인 위치 경도',
    DEVICE_DT         DATETIME      NULL     COMMENT '기기 기준 확인일시 (오프라인 재전송)',
    STS_MEMO          VARCHAR(500)  NULL     COMMENT '메모·취소 사유·회수 메모',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID (수행자)',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (DLV_STS_LOG_ID),
    KEY IX_DLV_STATUS_LOG_01 (DLV_REQ_ID, REG_DT),
    KEY IX_DLV_STATUS_LOG_02 (COMPANY_ID, REG_DT),
    CONSTRAINT FK_DLV_STATUS_LOG_01 FOREIGN KEY (DLV_REQ_ID) REFERENCES TB_DLV_REQ (DLV_REQ_ID),
    CONSTRAINT FK_DLV_STATUS_LOG_02 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 상태·확인 이력';

-- ---------------------------------------------------------------------
-- 28. TB_DLV_FILE : 배송 증빙 파일 (업체 설정 보관 기간) — 설계: docs/Design/07_FILE_RETENTION.md
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_FILE (
    DLV_FILE_ID       CHAR(12)      NOT NULL COMMENT '배송파일ID (E + 11자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    DLV_REQ_ID        CHAR(12)      NOT NULL COMMENT '배송요청ID',
    DLV_STS_LOG_ID    CHAR(12)      NULL     COMMENT '배송상태이력ID (확인과 함께 올린 사진)',
    DLV_FILE_TYPE_CD  VARCHAR(30)   NOT NULL COMMENT '용도 (DLV_FILE_TYPE: PICKUP_PROOF/DELIVERY_PROOF/RETURN_PHOTO/ETC)',
    FILE_TYPE_CD      VARCHAR(30)   NOT NULL DEFAULT 'IMAGE' COMMENT '파일유형 (FILE_TYPE)',
    ORG_FILE_NM       VARCHAR(255)  NOT NULL COMMENT '원본파일명',
    FILE_EXT          VARCHAR(10)   NOT NULL COMMENT '확장자',
    SAVE_PATH         VARCHAR(300)  NOT NULL COMMENT '저장 폴더 (STORAGE_ROOT\\shipping\\{COMPANY_ID}\\{배송일자 YYYYMMDD}, D-47)',
    SAVE_FILE_NM      VARCHAR(100)  NOT NULL COMMENT '저장 파일명 (임의 이름.jpg, 한 번에 확인한 요청들은 같은 파일을 함께 가리킴)',
    MIME_TYPE         VARCHAR(100)  NOT NULL COMMENT 'MIME 타입',
    FILE_SIZE         BIGINT        NOT NULL COMMENT '파일크기(byte)',
    EXPIRE_DT         DATETIME      NOT NULL COMMENT '만료일시 (등록일시 + 업체 FILE_RETENTION_DAYS)',
    FILE_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE' COMMENT '파일상태 (FILE_STS)',
    PURGE_DT          DATETIME      NULL     COMMENT '저장 파일을 지운 일시',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (DLV_FILE_ID),
    KEY IX_DLV_FILE_04 (SAVE_FILE_NM),
    KEY IX_DLV_FILE_01 (DLV_REQ_ID, DEL_YN),
    KEY IX_DLV_FILE_02 (FILE_STS_CD, EXPIRE_DT),
    KEY IX_DLV_FILE_03 (COMPANY_ID, REG_DT),
    CONSTRAINT FK_DLV_FILE_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_FILE_02 FOREIGN KEY (DLV_REQ_ID) REFERENCES TB_DLV_REQ (DLV_REQ_ID),
    CONSTRAINT FK_DLV_FILE_03 FOREIGN KEY (DLV_STS_LOG_ID) REFERENCES TB_DLV_STATUS_LOG (DLV_STS_LOG_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 증빙 파일';

-- ---------------------------------------------------------------------
-- 29. TB_DLV_KEYWORD : 약속어 키워드 사전 (COMPANY_ID NULL = 시스템 기본)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_KEYWORD (
    KEYWORD_ID        CHAR(10)      NOT NULL COMMENT '키워드ID (W + 9자리)',
    COMPANY_ID        CHAR(10)      NULL     COMMENT '배송업체ID (NULL = 시스템 기본)',
    KEYWORD_TYPE_CD   VARCHAR(30)   NOT NULL COMMENT '키워드유형 (KEYWORD_TYPE: SIZE/PRODUCT/ACTION/TIME)',
    KEYWORD           VARCHAR(50)   NOT NULL COMMENT '키워드 (입력 표현)',
    MAP_VALUE         VARCHAR(30)   NOT NULL COMMENT '해석 값 (예: L, SHOES, RETURN, +1D)',
    USE_YN            CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (KEYWORD_ID),
    KEY IX_DLV_KEYWORD_01 (COMPANY_ID, KEYWORD_TYPE_CD, USE_YN),
    KEY IX_DLV_KEYWORD_02 (KEYWORD),
    CONSTRAINT FK_DLV_KEYWORD_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='약속어 키워드 사전';


-- =====================================================================
-- 2026-12-20 회원·인증·친구 확장 (30~36) — 설계서 docs/Design/10_AUTH_MEMBER.md, 11_FRIEND_CHAT.md
-- =====================================================================

-- ---------------------------------------------------------------------
-- 30. TB_AUTH_SMS : 휴대전화 인증번호 발송·확인 — 설계: docs/Design/10_AUTH_MEMBER.md §3
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_AUTH_SMS (
    SMS_AUTH_ID       CHAR(12)      NOT NULL COMMENT '인증ID (SA + 10자리)',
    MOBILE_HASH       CHAR(64)      NOT NULL COMMENT '휴대전화 검색 해시 (원문 미저장)',
    SMS_PURPOSE_CD    VARCHAR(30)   NOT NULL COMMENT '용도 (SMS_PURPOSE: JOIN/FIND_EMAIL/RESET_PWD/CHANGE_MOBILE)',
    CODE_HASH         CHAR(64)      NOT NULL COMMENT '인증번호 해시 (HMAC-SHA256)',
    EXPIRE_DT         DATETIME      NOT NULL COMMENT '만료일시 (발송 + 3분)',
    TRY_CNT           INT           NOT NULL DEFAULT 0 COMMENT '입력 시도 횟수 (5회 초과 시 무효)',
    VERIFY_DT         DATETIME      NULL     COMMENT '인증 성공일시',
    VERIFY_TOKEN_HASH CHAR(64)      NULL     COMMENT '인증 토큰 해시 (10분 1회용)',
    USED_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '인증 토큰 사용 여부',
    REQ_IP_ENC        VARCHAR(256)  NULL     COMMENT '요청 IP 암호문',
    REQ_IP_HASH       CHAR(64)      NULL     COMMENT '요청 IP 해시 (IP별 발송 한도)',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (SMS_AUTH_ID),
    KEY IX_AUTH_SMS_01 (MOBILE_HASH, REG_DT),
    KEY IX_AUTH_SMS_02 (REQ_IP_HASH, REG_DT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='휴대전화 인증번호';

-- ---------------------------------------------------------------------
-- 31. TB_USER_AGREE : 약관 동의 이력 — 설계: docs/Design/10_AUTH_MEMBER.md §3
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER_AGREE (
    AGREE_ID          CHAR(12)      NOT NULL COMMENT '동의ID (AG + 10자리)',
    USER_ID           CHAR(15)      NOT NULL COMMENT '회원번호',
    AGREE_TYPE_CD     VARCHAR(30)   NOT NULL COMMENT '약관 유형 (AGREE_TYPE: TERMS/PRIVACY/AGE14/MARKETING)',
    AGREE_VER         VARCHAR(20)   NOT NULL COMMENT '약관 버전 (예: 2026-12-20)',
    AGREE_YN          CHAR(1)       NOT NULL COMMENT '동의 여부 (선택 약관 철회 시 N 행 추가)',
    AGREE_DT          DATETIME      NOT NULL COMMENT '동의·철회 일시',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (AGREE_ID),
    KEY IX_USER_AGREE_01 (USER_ID, AGREE_TYPE_CD, AGREE_DT),
    CONSTRAINT FK_USER_AGREE_01 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='약관 동의 이력';

-- ---------------------------------------------------------------------
-- 32. TB_USER_SESSION : 로그인 세션·기기 (1인 최대 4대) — 설계: docs/Design/10_AUTH_MEMBER.md §7
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER_SESSION (
    SESSION_ID        CHAR(14)      NOT NULL COMMENT '세션ID (SS + 12자리)',
    USER_ID           CHAR(15)      NOT NULL COMMENT '회원번호',
    DEVICE_TYPE_CD    VARCHAR(30)   NOT NULL COMMENT '기기 유형 (DEVICE_TYPE: PHONE/TABLET/PC)',
    DEVICE_UUID       VARCHAR(64)   NOT NULL COMMENT '기기 고유값 (앱 설치·브라우저별 생성)',
    DEVICE_NM         VARCHAR(100)  NULL     COMMENT '기기 이름 (예: iPhone 17)',
    OS_NM             VARCHAR(50)   NULL     COMMENT '운영체제·브라우저',
    APP_VER           VARCHAR(20)   NULL     COMMENT '앱 버전',
    REFRESH_HASH      CHAR(64)      NOT NULL COMMENT '현재 Refresh 토큰 해시',
    PREV_REFRESH_HASH CHAR(64)      NULL     COMMENT '직전 Refresh 토큰 해시 (재사용 감지)',
    REFRESH_EXPIRE_DT DATETIME      NOT NULL COMMENT 'Refresh 만료일시 (사용 시 90일 연장)',
    PUSH_TOKEN        VARCHAR(1000) NULL     COMMENT '푸시 토큰 (APP FCM·APNs / WEB 웹 푸시 구독 JSON, D-49)',
    LOGIN_DT          DATETIME      NOT NULL COMMENT '로그인일시',
    LAST_USE_DT       DATETIME      NOT NULL COMMENT '최근 사용일시',
    LAST_IP_ENC       VARCHAR(256)  NULL     COMMENT '최근 접속 IP 암호문',
    SESSION_STS_CD    VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE' COMMENT '세션 상태 (SESSION_STS: ACTIVE/LOGOUT/REVOKED/EXPIRED)',
    END_DT            DATETIME      NULL     COMMENT '종료일시',
    END_REASON        VARCHAR(200)  NULL     COMMENT '종료 사유 (기기 한도·비밀번호 변경·관리자 사유)',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (SESSION_ID),
    UNIQUE KEY UK_USER_SESSION_01 (REFRESH_HASH),
    KEY IX_USER_SESSION_01 (USER_ID, SESSION_STS_CD, DEVICE_TYPE_CD),
    KEY IX_USER_SESSION_02 (USER_ID, DEVICE_UUID),
    KEY IX_USER_SESSION_03 (REFRESH_EXPIRE_DT),
    CONSTRAINT FK_USER_SESSION_01 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='로그인 세션·기기';

-- ---------------------------------------------------------------------
-- 33. TB_USER_PWD_HIST : 비밀번호 변경 이력 (일시·기기) — 설계: docs/Design/10_AUTH_MEMBER.md §6
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER_PWD_HIST (
    PWD_HIST_ID       CHAR(12)      NOT NULL COMMENT '비밀번호이력ID (PH + 10자리)',
    USER_ID           CHAR(15)      NOT NULL COMMENT '회원번호',
    PWD_CHG_TYPE_CD   VARCHAR(30)   NOT NULL COMMENT '변경 유형 (PWD_CHG_TYPE: JOIN/CHANGE/RESET/REHASH)',
    PWD_HASH          VARCHAR(255)  NULL     COMMENT '그 시점 해시 (최근 3개 재사용 금지 검사, 1년 후 NULL)',
    CHG_DT            DATETIME      NOT NULL COMMENT '변경일시',
    SESSION_ID        CHAR(14)      NULL     COMMENT '변경한 세션 (재설정은 NULL 가능)',
    DEVICE_TYPE_CD    VARCHAR(30)   NULL     COMMENT '변경 기기 유형 (DEVICE_TYPE)',
    DEVICE_NM         VARCHAR(100)  NULL     COMMENT '변경 기기 이름',
    OS_NM             VARCHAR(50)   NULL     COMMENT '운영체제·브라우저',
    APP_VER           VARCHAR(20)   NULL     COMMENT '앱 버전',
    CHG_IP_ENC        VARCHAR(256)  NULL     COMMENT '변경 IP 암호문',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PWD_HIST_ID),
    KEY IX_USER_PWD_HIST_01 (USER_ID, CHG_DT),
    CONSTRAINT FK_USER_PWD_HIST_01 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_USER_PWD_HIST_02 FOREIGN KEY (SESSION_ID) REFERENCES TB_USER_SESSION (SESSION_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='비밀번호 변경 이력';

-- ---------------------------------------------------------------------
-- 34. TB_USER_INVITE : 회원 초대 코드 (받는 사람 번호 미저장) — 설계: docs/Design/10_AUTH_MEMBER.md §8
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER_INVITE (
    INVITE_ID         CHAR(12)      NOT NULL COMMENT '초대ID (IV + 10자리)',
    INVITE_CD         CHAR(8)       NOT NULL COMMENT '초대 코드 (영문 대문자·숫자 8자리)',
    INVITER_USER_ID   CHAR(15)      NOT NULL COMMENT '초대한 회원번호',
    INVITE_TYPE_CD    VARCHAR(30)   NOT NULL COMMENT '초대 유형 (INVITE_TYPE: FRIEND/GROUP/PARTNER/COMPANY)',
    REF_ID            VARCHAR(20)   NULL     COMMENT '대상 그룹·거래처·업체ID',
    EXPIRE_DT         DATETIME      NOT NULL COMMENT '만료일시 (발급 + 7일)',
    INVITE_STS_CD     VARCHAR(30)   NOT NULL DEFAULT 'ISSUED' COMMENT '상태 (INVITE_STS: ISSUED/JOINED/EXPIRED/CANCELED)',
    JOIN_USER_ID      CHAR(15)      NULL     COMMENT '가입한 회원번호 (1회용 초대)',
    JOIN_DT           DATETIME      NULL     COMMENT '가입일시',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (INVITE_ID),
    UNIQUE KEY UK_USER_INVITE_01 (INVITE_CD),
    KEY IX_USER_INVITE_01 (INVITER_USER_ID, REG_DT),
    CONSTRAINT FK_USER_INVITE_01 FOREIGN KEY (INVITER_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_USER_INVITE_02 FOREIGN KEY (JOIN_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='회원 초대';

-- ---------------------------------------------------------------------
-- 35. TB_USER_FRIEND : 친구 관계 (한 관계 = 두 행) — 설계: docs/Design/11_FRIEND_CHAT.md §2
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER_FRIEND (
    USER_ID           CHAR(15)      NOT NULL COMMENT '회원번호 (나)',
    FRIEND_USER_ID    CHAR(15)      NOT NULL COMMENT '상대 회원번호',
    FRIEND_STS_CD     VARCHAR(30)   NOT NULL COMMENT '상태 (FRIEND_STS: REQUESTED/RECEIVED/ACCEPTED/REJECTED/BLOCKED)',
    FRIEND_SRC_CD     VARCHAR(30)   NOT NULL COMMENT '경로 (FRIEND_SRC: PHONE/EMAIL/INVITE/ROOM/CODE/GROUP)',
    REQ_MSG           VARCHAR(50)   NULL     COMMENT '요청 인사말',
    REQ_DT            DATETIME      NOT NULL COMMENT '요청일시',
    ACCEPT_DT         DATETIME      NULL     COMMENT '수락일시',
    FRIEND_NICK_NM    VARCHAR(50)   NULL     COMMENT '내가 붙인 이름',
    FAVORITE_YN       CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '즐겨찾기',
    HIDE_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '숨김',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부 (요청 취소·친구 삭제)',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (USER_ID, FRIEND_USER_ID),
    KEY IX_USER_FRIEND_01 (USER_ID, FRIEND_STS_CD, DEL_YN),
    KEY IX_USER_FRIEND_02 (FRIEND_USER_ID, FRIEND_STS_CD),
    CONSTRAINT FK_USER_FRIEND_01 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_USER_FRIEND_02 FOREIGN KEY (FRIEND_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT CK_USER_FRIEND_01 CHECK (USER_ID <> FRIEND_USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='친구 관계';

-- ---------------------------------------------------------------------
-- 36. TB_DLV_REQ_PRODUCT : 배송 요청 단위 제품 종류 (여러 개) — 설계: docs/Design/05_DLV_PARSER.md §3
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_REQ_PRODUCT (
    DLV_REQ_ID        CHAR(12)      NOT NULL COMMENT '배송요청ID',
    PRODUCT_TYPE_CD   VARCHAR(30)   NOT NULL COMMENT '제품 종류 (PRODUCT_TYPE)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID (업체 조건용 비정규화)',
    SORT_ORD          INT           NOT NULL DEFAULT 1 COMMENT '입력 순서',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (DLV_REQ_ID, PRODUCT_TYPE_CD),
    KEY IX_DLV_REQ_PRODUCT_01 (COMPANY_ID, PRODUCT_TYPE_CD),
    CONSTRAINT FK_DLV_REQ_PRODUCT_01 FOREIGN KEY (DLV_REQ_ID) REFERENCES TB_DLV_REQ (DLV_REQ_ID),
    CONSTRAINT FK_DLV_REQ_PRODUCT_02 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 요청 제품 종류';

-- ---------------------------------------------------------------------
-- 37. TB_USER_REPORT : 회원 신고 — 설계: docs/Design/11_FRIEND_CHAT.md §5
--     등록: *_MBR_FRD_LST_030000 / 처리: W_Dawon_MBR_FRD_LST_530000
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER_REPORT (
    REPORT_ID         CHAR(12)      NOT NULL COMMENT '신고ID (RP + 10자리)',
    REPORTER_USER_ID  CHAR(15)      NOT NULL COMMENT '신고한 회원번호',
    TARGET_USER_ID    CHAR(15)      NOT NULL COMMENT '신고 대상 회원번호',
    ROOM_ID           CHAR(10)      NULL     COMMENT '신고한 대화방 (1:1 방 등, 선택)',
    REPORT_REASON_CD  VARCHAR(30)   NOT NULL COMMENT '신고 사유 (REPORT_REASON: SPAM/ABUSE/FRAUD/ETC)',
    REPORT_CN         VARCHAR(200)  NULL     COMMENT '신고 내용 (신고자 작성)',
    REPORT_STS_CD     VARCHAR(30)   NOT NULL DEFAULT 'RECEIVED' COMMENT '처리 상태 (REPORT_STS: RECEIVED/REVIEWED/DISMISSED)',
    PROC_DT           DATETIME      NULL     COMMENT '처리일시 (처리 관리자는 MOD_USER_ID)',
    PROC_CN           VARCHAR(500)  NULL     COMMENT '처리 사유 (관리자만 봄, 2027-01-01 D-68)',
    DEL_YN            CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (REPORT_ID),
    KEY IX_USER_REPORT_01 (REPORT_STS_CD, REG_DT),
    KEY IX_USER_REPORT_02 (TARGET_USER_ID, REG_DT),
    KEY IX_USER_REPORT_03 (REPORTER_USER_ID, REG_DT),
    CONSTRAINT FK_USER_REPORT_01 FOREIGN KEY (REPORTER_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_USER_REPORT_02 FOREIGN KEY (TARGET_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_USER_REPORT_03 FOREIGN KEY (ROOM_ID) REFERENCES TB_CHAT_ROOM (ROOM_ID),
    CONSTRAINT CK_USER_REPORT_01 CHECK (REPORTER_USER_ID <> TARGET_USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='회원 신고';

-- ---------------------------------------------------------------------
-- 38. TB_PGM_AUTH : 회원 구분별 화면 권한 — 설계: docs/Design/13_SYS_AUTH_SITE.md §3
--     관리: W_Dawon_SYS_PGM_MNG_510000 / 판정: 공통 인프라 common/auth.js requirePgmAuth (행이 없으면 차단)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_PGM_AUTH (
    USER_TYPE_CD     VARCHAR(30)   NOT NULL COMMENT '회원 구분 (USER_TYPE)',
    PGM_ID           VARCHAR(40)   NOT NULL COMMENT '프로그램ID (FE 화면)',
    PGM_TYPE_CD      VARCHAR(30)   NOT NULL DEFAULT 'FE' COMMENT '프로그램유형 (FE 고정 — TB_PGM_MGMT FK용)',
    AUTH_EFFECT_CD   VARCHAR(30)   NOT NULL DEFAULT 'ALLOW' COMMENT '권한 효과 (AUTH_EFFECT: ALLOW/DENY)',
    USE_YN           CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (USER_TYPE_CD, PGM_ID),
    KEY IX_PGM_AUTH_01 (PGM_ID, PGM_TYPE_CD),
    CONSTRAINT FK_PGM_AUTH_01 FOREIGN KEY (PGM_ID, PGM_TYPE_CD) REFERENCES TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD),
    CONSTRAINT CK_PGM_AUTH_01 CHECK (PGM_TYPE_CD = 'FE')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='회원 구분별 화면 권한';

-- ---------------------------------------------------------------------
-- 39. TB_USER_PGM_AUTH : 회원별 화면 권한 예외 — 설계: docs/Design/13_SYS_AUTH_SITE.md §3
--     관리: W_Dawon_SYS_PGM_MNG_510100 / 회원별 예외가 구분별 권한보다 우선, 같은 화면에 DENY가 있으면 차단
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_USER_PGM_AUTH (
    USER_ID          CHAR(15)      NOT NULL COMMENT '회원번호',
    PGM_ID           VARCHAR(40)   NOT NULL COMMENT '프로그램ID (FE 화면)',
    PGM_TYPE_CD      VARCHAR(30)   NOT NULL DEFAULT 'FE' COMMENT '프로그램유형 (FE 고정)',
    AUTH_EFFECT_CD   VARCHAR(30)   NOT NULL COMMENT '권한 효과 (AUTH_EFFECT: ALLOW/DENY)',
    START_DT         DATETIME      NULL     COMMENT '적용 시작일시 (NULL = 즉시)',
    END_DT           DATETIME      NULL     COMMENT '적용 종료일시 (NULL = 해제 전까지)',
    REASON_CN        VARCHAR(500)  NOT NULL COMMENT '지정 사유 (10~500자)',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부 (예외 해제)',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (USER_ID, PGM_ID),
    KEY IX_USER_PGM_AUTH_01 (PGM_ID, PGM_TYPE_CD),
    KEY IX_USER_PGM_AUTH_02 (END_DT),
    CONSTRAINT FK_USER_PGM_AUTH_01 FOREIGN KEY (USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_USER_PGM_AUTH_02 FOREIGN KEY (PGM_ID, PGM_TYPE_CD) REFERENCES TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD),
    CONSTRAINT CK_USER_PGM_AUTH_01 CHECK (PGM_TYPE_CD = 'FE')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='회원별 화면 권한 예외';

-- ---------------------------------------------------------------------
-- 40. TB_SITE : 사이트 (공간다원·플랫폼별 가입 웹사이트·외부 서비스) — 설계: docs/Design/13_SYS_AUTH_SITE.md §4
--     관리: W_Dawon_SYS_SIT_MNG_520000 (USER_ROLE_CD='ADMIN' AND USER_TYPE_CD='STAFF'만)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_SITE (
    SITE_ID          CHAR(10)      NOT NULL COMMENT '사이트ID (ST + 8자리)',
    SITE_OWNER_CD    VARCHAR(30)   NOT NULL COMMENT '소유 (SITE_OWNER: GONGGAN 공간다원 / PLATFORM 서비스 플랫폼)',
    PLATFORM_NM      VARCHAR(50)   NULL     COMMENT '플랫폼명 (예: 공간톡, 하늘꽃송이 — PLATFORM일 때)',
    SITE_TYPE_CD     VARCHAR(30)   NOT NULL COMMENT '사이트 유형 (SITE_TYPE)',
    SITE_NM          VARCHAR(100)  NOT NULL COMMENT '사이트명',
    SITE_URL         VARCHAR(300)  NULL     COMMENT '사이트 주소 (로그인·콘솔 URL)',
    MGR_USER_ID      CHAR(15)      NULL     COMMENT '담당 직원 회원번호',
    MEMO_CN          VARCHAR(1000) NULL     COMMENT '메모 (비밀번호·키 등 비밀값 기재 금지)',
    SORT_ORD         INT           NOT NULL DEFAULT 0 COMMENT '정렬순서',
    USE_YN           CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용여부',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (SITE_ID),
    KEY IX_SITE_01 (SITE_OWNER_CD, SITE_TYPE_CD, SORT_ORD),
    KEY IX_SITE_02 (SITE_NM),
    CONSTRAINT FK_SITE_01 FOREIGN KEY (MGR_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사이트 (가입 웹사이트·외부 서비스)';

-- ---------------------------------------------------------------------
-- 41. TB_SITE_KEY : 사이트 계정·키 (ID·비밀번호·API Key·토큰·인증서 등)
--     비밀값은 common/crypto.js로 AES-256-GCM 암호화(SITE_SECRET_ENC_KEY, 회원 개인정보 키와 분리)한 암호문만 저장
--     서버 실행용 비밀값(DB 비밀번호·JWT·암호화 키 자체)은 저장하지 않음 — .env/KMS 유지
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_SITE_KEY (
    SITE_KEY_ID      CHAR(12)      NOT NULL COMMENT '사이트 키ID (SK + 10자리)',
    SITE_ID          CHAR(10)      NOT NULL COMMENT '사이트ID',
    KEY_TYPE_CD      VARCHAR(30)   NOT NULL COMMENT '키 유형 (SITE_KEY_TYPE)',
    KEY_NM           VARCHAR(100)  NOT NULL COMMENT '키 이름 (예: 운영 API Key, 관리자 계정)',
    LOGIN_ID_ENC     VARCHAR(512)  NULL     COMMENT '로그인 ID 암호문 (AES-256-GCM)',
    SECRET_ENC       TEXT          NULL     COMMENT '비밀번호·API Key·토큰·인증서 암호문 (AES-256-GCM)',
    SECRET_TAIL      VARCHAR(8)    NULL     COMMENT '마스킹 표시용 뒤 4자리 (원문 4자리 이하면 NULL)',
    ENC_KEY_VER      SMALLINT      NOT NULL DEFAULT 1 COMMENT '암호화 키 버전',
    ENV_VAR_NM       VARCHAR(100)  NULL     COMMENT '대응 .env 변수 이름 (값 아님, 예: SMS_API_KEY)',
    USE_PLACE_CN     VARCHAR(300)  NULL     COMMENT '사용처 (서버·앱·배치 등)',
    ISSUE_DT         DATE          NULL     COMMENT '발급일',
    EXPIRE_DT        DATETIME      NULL     COMMENT '유효기간 만료일시 (NULL = 만료 없음)',
    ALERT_DAYS       INT           NOT NULL DEFAULT 30 COMMENT '만료 알림 시작 일수 (30·7·1일 전 알림)',
    LAST_ALERT_DT    DATETIME      NULL     COMMENT '최근 만료 알림 일시 (batch/siteKeyExpireBatch.js)',
    LAST_ROTATE_DT   DATETIME      NULL     COMMENT '최근 교체 일시',
    KEY_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE' COMMENT '키 상태 (SITE_KEY_STS: ACTIVE/EXPIRED/REVOKED)',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (SITE_KEY_ID),
    KEY IX_SITE_KEY_01 (SITE_ID, DEL_YN),
    KEY IX_SITE_KEY_02 (KEY_STS_CD, EXPIRE_DT),
    CONSTRAINT FK_SITE_KEY_01 FOREIGN KEY (SITE_ID) REFERENCES TB_SITE (SITE_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사이트 계정·키 (암호문만 저장)';

-- ---------------------------------------------------------------------
-- 42. TB_SITE_KEY_LOG : 사이트 키 열람·변경 이력 (삭제하지 않음)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_SITE_KEY_LOG (
    SITE_LOG_ID      CHAR(14)      NOT NULL COMMENT '이력ID (SL + 12자리)',
    SITE_KEY_ID      CHAR(12)      NULL     COMMENT '사이트 키ID (사이트 단위 이력이면 NULL)',
    SITE_ID          CHAR(10)      NOT NULL COMMENT '사이트ID',
    LOG_TYPE_CD      VARCHAR(30)   NOT NULL COMMENT '이력 유형 (SITE_LOG_TYPE: CREATE/UPDATE/VIEW/COPY/ROTATE/DELETE)',
    REASON_CN        VARCHAR(500)  NULL     COMMENT '사유 (보기·복사·교체·삭제는 필수)',
    ACCESS_IP_ENC    VARCHAR(512)  NULL     COMMENT '접속 IP 암호문',
    ACCESS_IP_HASH   CHAR(64)      NULL     COMMENT '접속 IP 검색 해시',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (SITE_LOG_ID),
    KEY IX_SITE_KEY_LOG_01 (SITE_KEY_ID, REG_DT),
    KEY IX_SITE_KEY_LOG_02 (SITE_ID, REG_DT),
    KEY IX_SITE_KEY_LOG_03 (REG_USER_ID, REG_DT),
    CONSTRAINT FK_SITE_KEY_LOG_01 FOREIGN KEY (SITE_KEY_ID) REFERENCES TB_SITE_KEY (SITE_KEY_ID),
    CONSTRAINT FK_SITE_KEY_LOG_02 FOREIGN KEY (SITE_ID) REFERENCES TB_SITE (SITE_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사이트 키 열람·변경 이력';

-- ---------------------------------------------------------------------
-- 43. TB_HOM_PLATFORM : 공간다원 플랫폼 (홈페이지 노출) — 설계: docs/Design/12_GONGGAN_HOMEPAGE.md §6
--     관리: W_Dawon_HOM_PLT_LST_510000 / 플랫폼이 늘면 행만 추가 (화면 구조 불변)
--     QR 저장 파일(D-27): 저장 폴더 C:\GongGanDaWon_Storage\gonggandawon\Article\QR_Code (PROJECT_GUIDE.md §8.6),
--     저장 파일명 {PLATFORM_ID}_QR.{확장자}. 파일이 없으면 화면이 PLAY_STORE_URL로 QR을 그림
--     로고 저장 파일(D-28): 플랫폼별 폴더 C:\GongGanDaWon_Storage\gonggandawon\Platform\Logo\{PLATFORM_ID} — 플랫폼 등록 시 서버가 폴더 생성,
--     로고 갱신 시 같은 폴더·같은 저장 파일명 {PLATFORM_ID}_LOGO.{확장자}로 교체. 파일이 없으면 화면은 ICON_NM(Tabler 아이콘) 표시
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_HOM_PLATFORM (
    PLATFORM_ID      CHAR(10)      NOT NULL COMMENT '플랫폼ID (HP + 8자리)',
    PLATFORM_NM      VARCHAR(50)   NOT NULL COMMENT '플랫폼명',
    ICON_NM          VARCHAR(50)   NOT NULL COMMENT '아이콘 이름 (Tabler outline, 예: ti-calendar-event, 로고 파일이 없을 때 표시)',
    LOGO_SAVE_PATH   VARCHAR(300)  NULL     COMMENT '로고 파일 저장 폴더 위치 (예: C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\Logo\\HP00000001)',
    LOGO_ORG_FILE_NM VARCHAR(255)  NULL     COMMENT '로고 원본 파일명 (확장자 제외)',
    LOGO_FILE_EXT    VARCHAR(10)   NULL     COMMENT '로고 원본 확장자 (png/jpg/jpeg/webp/svg, 소문자)',
    LOGO_SAVE_FILE_NM VARCHAR(100) NULL     COMMENT '로고 저장 파일명 ({PLATFORM_ID}_LOGO.{확장자})',
    SUMMARY_CN       VARCHAR(50)   NOT NULL COMMENT '한 줄 소개',
    DESC_CN          VARCHAR(1000) NOT NULL COMMENT '설명 (2~3줄)',
    PLAY_STORE_URL   VARCHAR(300)  NULL     COMMENT 'Google Play 주소 (QR 저장 파일이 없으면 이 주소로 화면에서 QR 생성)',
    QR_SAVE_PATH     VARCHAR(300)  NULL     COMMENT 'QR 파일 저장 폴더 위치 (예: C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\QR_Code)',
    QR_ORG_FILE_NM   VARCHAR(255)  NULL     COMMENT 'QR 원본 파일명 (확장자 제외)',
    QR_FILE_EXT      VARCHAR(10)   NULL     COMMENT 'QR 원본 확장자 (png/jpg/jpeg/webp/svg, 소문자)',
    QR_SAVE_FILE_NM  VARCHAR(100)  NULL     COMMENT 'QR 저장 파일명 ({PLATFORM_ID}_QR.{확장자})',
    WEB_URL          VARCHAR(300)  NULL     COMMENT '웹 서비스 주소',
    SORT_ORD         INT           NOT NULL DEFAULT 0 COMMENT '노출 순서',
    DISP_YN          CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '홈페이지 노출 여부',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PLATFORM_ID),
    KEY IX_HOM_PLATFORM_01 (DISP_YN, DEL_YN, SORT_ORD),
    UNIQUE KEY UK_HOM_PLATFORM_01 (PLATFORM_NM),
    CONSTRAINT CK_HOM_PLATFORM_01 CHECK (QR_FILE_EXT IS NULL OR QR_FILE_EXT IN ('png', 'jpg', 'jpeg', 'webp', 'svg')),
    CONSTRAINT CK_HOM_PLATFORM_02 CHECK (LOGO_FILE_EXT IS NULL OR LOGO_FILE_EXT IN ('png', 'jpg', 'jpeg', 'webp', 'svg'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공간다원 플랫폼 (홈페이지)';

-- ---------------------------------------------------------------------
-- 44. TB_HOM_VIDEO : 플랫폼별 유튜브 영상 — 관리: W_Dawon_HOM_PLT_DTL_510100 (재생: youtube-nocookie.com 임베드)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_HOM_VIDEO (
    VIDEO_ID         CHAR(12)      NOT NULL COMMENT '영상ID (HV + 10자리)',
    PLATFORM_ID      CHAR(10)      NOT NULL COMMENT '플랫폼ID',
    YOUTUBE_VIDEO_ID VARCHAR(20)   NOT NULL COMMENT '유튜브 영상 ID (11자)',
    VIDEO_TITLE      VARCHAR(100)  NOT NULL COMMENT '영상 제목',
    DURATION_SEC     INT           NULL     COMMENT '재생 시간(초)',
    SORT_ORD         INT           NOT NULL DEFAULT 0 COMMENT '노출 순서',
    DISP_YN          CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '노출 여부',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (VIDEO_ID),
    UNIQUE KEY UK_HOM_VIDEO_01 (PLATFORM_ID, YOUTUBE_VIDEO_ID),
    KEY IX_HOM_VIDEO_01 (PLATFORM_ID, DISP_YN, DEL_YN, SORT_ORD),
    CONSTRAINT FK_HOM_VIDEO_01 FOREIGN KEY (PLATFORM_ID) REFERENCES TB_HOM_PLATFORM (PLATFORM_ID),
    CONSTRAINT CK_HOM_VIDEO_01 CHECK (YOUTUBE_VIDEO_ID REGEXP '^[A-Za-z0-9_-]{11}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='플랫폼별 유튜브 영상';

-- ---------------------------------------------------------------------
-- 45. TB_HOM_NOTICE : 홈페이지 공지 (대상: 전체 / 회원 / 직원) — 관리: W_Dawon_HOM_MYP_DSH_520000
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_HOM_NOTICE (
    HOM_NOTICE_ID    CHAR(12)      NOT NULL COMMENT '홈페이지 공지ID (HN + 10자리)',
    NOTICE_TARGET_CD VARCHAR(30)   NOT NULL DEFAULT 'ALL' COMMENT '공지 대상 (NOTICE_TARGET: ALL/MEMBER/STAFF)',
    NOTICE_TITLE     VARCHAR(100)  NOT NULL COMMENT '제목',
    NOTICE_CN        TEXT          NOT NULL COMMENT '내용',
    POST_START_DT    DATETIME      NOT NULL COMMENT '게시 시작일시',
    POST_END_DT      DATETIME      NULL     COMMENT '게시 종료일시 (NULL = 계속)',
    PIN_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '상단 고정',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (HOM_NOTICE_ID),
    KEY IX_HOM_NOTICE_01 (NOTICE_TARGET_CD, DEL_YN, POST_START_DT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='홈페이지 공지';

-- ---------------------------------------------------------------------
-- 46. TB_HOM_SMS_LOG : 앱 링크 문자 발송 이력 — 번호 원문·암호문 저장 금지 (요청 한도용 해시만)
--     등록: *_HOM_PLT_LST_010000·*_HOM_PLT_DTL_010100 / 조회: W_Dawon_HOM_STF_DSH_530000
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_HOM_SMS_LOG (
    HOM_SMS_LOG_ID   CHAR(14)      NOT NULL COMMENT '문자 이력ID (HS + 12자리)',
    PLATFORM_ID      CHAR(10)      NOT NULL COMMENT '플랫폼ID',
    CHANNEL_CD       VARCHAR(30)   NOT NULL COMMENT '채널 (CHANNEL: WEB/ANDROID/IOS)',
    MOBILE_HASH      CHAR(64)      NOT NULL COMMENT '휴대전화 검색 해시 (요청 한도 확인용)',
    REQ_IP_HASH      CHAR(64)      NOT NULL COMMENT '요청 IP 해시',
    AGREE_YN         CHAR(1)       NOT NULL COMMENT '수신 동의 (Y만 발송)',
    SEND_STS_CD      VARCHAR(30)   NOT NULL COMMENT '발송 결과 (HOM_SMS_STS: SENT/FAILED/BLOCKED)',
    FAIL_CD          VARCHAR(30)   NULL     COMMENT '실패·차단 사유 (LIMIT_MOBILE/LIMIT_IP/BOT/DISABLED/PROVIDER 등)',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (HOM_SMS_LOG_ID),
    KEY IX_HOM_SMS_LOG_01 (MOBILE_HASH, REG_DT),
    KEY IX_HOM_SMS_LOG_02 (REQ_IP_HASH, REG_DT),
    KEY IX_HOM_SMS_LOG_03 (PLATFORM_ID, REG_DT),
    CONSTRAINT FK_HOM_SMS_LOG_01 FOREIGN KEY (PLATFORM_ID) REFERENCES TB_HOM_PLATFORM (PLATFORM_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='앱 링크 문자 발송 이력 (번호 미저장)';

-- ---------------------------------------------------------------------
-- 47. TB_SYMBOL : 공간톡 심볼 (대표 言·상황 심볼 무언·무화면·안돼, D-30·D-31) — 관리: W_Dawon_SYS_SYM_MNG_530000
--     이미지 원본·웹용 가공본은 저장소 밖 C:\GongGanDaWon_Storage\gonggandawon\Article\Symbol\{SYMBOL_ID}\ (서버가 읽어 전달)
--     화면은 SYMBOL_CD 로 공개 경로 GET /api/common/dawon/symbol/{SYMBOL_CD} 를 부름 (공통 인프라 common/symbol.js)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_SYMBOL (
    SYMBOL_ID        CHAR(10)      NOT NULL COMMENT '심볼ID (SY + 8자리)',
    SYMBOL_CD        VARCHAR(30)   NOT NULL COMMENT '심볼 코드 (화면이 부르는 값, 영문 대문자·밑줄, 등록 후 변경 불가. 예: DEFAULT/NO_TALK/NO_SCREEN/NO_WAY)',
    SYMBOL_NM        VARCHAR(50)   NOT NULL COMMENT '심볼 이름 (예: 무언)',
    SYMBOL_TXT       VARCHAR(20)   NULL     COMMENT '그림 속 글자 (예: 無言)',
    MEANING_CN       VARCHAR(200)  NOT NULL COMMENT '의미',
    USE_SITU_CN      VARCHAR(500)  NOT NULL COMMENT '쓰는 상황',
    ALT_TXT          VARCHAR(50)   NOT NULL COMMENT '화면 대체 문구 (img alt)',
    TONE_CD          VARCHAR(30)   NOT NULL DEFAULT 'NORMAL' COMMENT '안내 문구 색 (SYMBOL_TONE: NORMAL/ALERT — ALERT 는 제목 #FF5A5F)',
    SAVE_PATH        VARCHAR(300)  NULL     COMMENT '이미지 저장 폴더 위치 (STORAGE_ROOT 안)',
    ORG_FILE_NM      VARCHAR(255)  NULL     COMMENT '원본 파일명 (확장자 제외)',
    FILE_EXT         VARCHAR(10)   NULL     COMMENT '원본 확장자 (png/webp, 소문자)',
    SAVE_FILE_NM     VARCHAR(100)  NULL     COMMENT '원본 저장 파일명 ({SYMBOL_ID}_ORG.{확장자})',
    WEB_FILE_NM      VARCHAR(100)  NULL     COMMENT '웹용 가공본 파일명 ({SYMBOL_ID}_WEB.png, 투명 배경 256×256)',
    IMG_VER          INT           NOT NULL DEFAULT 1 COMMENT '이미지 갱신 번호 (교체 시 +1, 화면 캐시 무효화)',
    SORT_ORD         INT           NOT NULL DEFAULT 0 COMMENT '정렬 순서',
    USE_YN           CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용 여부 (N 이면 공개 경로가 대표 심볼로 대신 전달)',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (SYMBOL_ID),
    UNIQUE KEY UK_SYMBOL_01 (SYMBOL_CD),
    KEY IX_SYMBOL_01 (USE_YN, DEL_YN, SORT_ORD),
    CONSTRAINT CK_SYMBOL_01 CHECK (FILE_EXT IS NULL OR FILE_EXT IN ('png', 'webp')),
    CONSTRAINT CK_SYMBOL_02 CHECK (SYMBOL_CD REGEXP '^[A-Z][A-Z0-9_]{1,29}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공간톡 심볼 (상황별 이미지, 2026-12-25)';

-- ---------------------------------------------------------------------
-- 48. TB_DLV_ZONE_MBR : 배송 권역 담당 직원 (D-46)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_ZONE_MBR (
    ZONE_ID           CHAR(10)      NOT NULL COMMENT '권역ID',
    USER_ID           CHAR(15)      NOT NULL COMMENT '담당 직원ID (업체 구성원)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (ZONE_ID, USER_ID),
    KEY IX_DLV_ZONE_MBR_01 (COMPANY_ID, USER_ID),
    CONSTRAINT FK_DLV_ZONE_MBR_01 FOREIGN KEY (ZONE_ID) REFERENCES TB_DLV_ZONE (ZONE_ID),
    CONSTRAINT FK_DLV_ZONE_MBR_02 FOREIGN KEY (COMPANY_ID, USER_ID) REFERENCES TB_DLV_COMPANY_MBR (COMPANY_ID, USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 권역 담당 직원';

-- ---------------------------------------------------------------------
-- 49. TB_DLV_NOTI_LOG : 배송 알림 전달 이력 — 푸시·문자 (D-49)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_DLV_NOTI_LOG (
    NOTI_LOG_ID       CHAR(14)      NOT NULL COMMENT '전달이력ID (NL + 12자리)',
    COMPANY_ID        CHAR(10)      NOT NULL COMMENT '배송업체ID',
    RCV_USER_ID       CHAR(15)      NOT NULL COMMENT '받는 직원ID',
    DLV_GROUP_ID      CHAR(12)      NULL     COMMENT '묶음ID',
    CHANNEL_CD        VARCHAR(30)   NOT NULL COMMENT '전달 수단 (PUSH 푸시 / SMS 문자 / NONE 보낼 수단 없음)',
    SEND_STS_CD       VARCHAR(30)   NOT NULL COMMENT '결과 (SENT 발송 / FAILED 실패)',
    FAIL_REASON_CD    VARCHAR(30)   NULL     COMMENT '실패 사유 (NO_CHANNEL/SMS_OFF/DAY_LIMIT/NO_MOBILE/NOT_CONFIGURED/PROVIDER)',
    NOTI_TITLE        VARCHAR(200)  NOT NULL COMMENT '제목 (주소·전화번호를 넣지 않음)',
    NOTI_CN           VARCHAR(500)  NOT NULL COMMENT '내용 (전표·건수만)',
    REG_USER_ID       VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID       VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (NOTI_LOG_ID),
    KEY IX_DLV_NOTI_LOG_01 (COMPANY_ID, CHANNEL_CD, REG_DT),
    KEY IX_DLV_NOTI_LOG_02 (DLV_GROUP_ID, NOTI_LOG_ID),
    CONSTRAINT FK_DLV_NOTI_LOG_01 FOREIGN KEY (COMPANY_ID) REFERENCES TB_DLV_COMPANY (COMPANY_ID),
    CONSTRAINT FK_DLV_NOTI_LOG_02 FOREIGN KEY (RCV_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='배송 알림 전달 이력 (번호 미저장)';

-- ---------------------------------------------------------------------
-- 50. TB_MESSAGE_MASTER : 공통 메시지 (D-51) — 읽기는 공통 인프라 common/message.js 만
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_MESSAGE_MASTER (
    MSG_CD           VARCHAR(20)   NOT NULL COMMENT '메시지 코드 ({대분류}_{E|W|I}_{4자리}, 예: PRJ_E_0001)',
    MSG_LVL_CD       VARCHAR(30)   NOT NULL COMMENT '메시지 구분 (MSG_LVL: ERROR/WARN/INFO)',
    LRG_CD           CHAR(3)       NOT NULL COMMENT '업무 대분류 (COM 공통, PRJ 등)',
    MSG_CN           VARCHAR(500)  NOT NULL COMMENT '문구 ({0}, {1} 자리는 서버가 채움)',
    USE_YN           CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '사용 여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (MSG_CD),
    KEY IX_MESSAGE_MASTER_01 (LRG_CD, MSG_LVL_CD),
    CONSTRAINT CK_MESSAGE_MASTER_01 CHECK (MSG_CD REGEXP '^[A-Z]{3}_[EWI]_[0-9]{4}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공통 메시지 (2027-01-01)';

-- ---------------------------------------------------------------------
-- 51. TB_PRJ : 프로젝트 (공간다원이 기획·개발·유지보수하는 플랫폼) — 설계: docs/Design/14_PRJ_MANAGEMENT.md
--     비밀값은 저장 금지. 환경 변수는 이름만(ENV_KEY_CN).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_PRJ (
    PRJ_ID           CHAR(10)      NOT NULL COMMENT '프로젝트ID (PJ + 8자리)',
    PRJ_CD           VARCHAR(30)   NOT NULL COMMENT 'Git 스코프 (소문자·숫자·하이픈, 등록 후 변경 불가. 예: gdw-mgmt)',
    PRJ_NM           VARCHAR(100)  NOT NULL COMMENT '프로젝트(플랫폼) 이름',
    PRJ_TYPE_CD      VARCHAR(30)   NOT NULL COMMENT '유형 (PRJ_TYPE: OWN 자체/ORDER 외주/PLAN 기획)',
    PRJ_STS_CD       VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE' COMMENT '진행 상태 (PRJ_STS: ACTIVE/HOLD/CLOSED)',
    PLATFORM_ID      CHAR(10)      NULL     COMMENT '연결한 홈페이지 플랫폼ID',
    CLIENT_NM        VARCHAR(100)  NULL     COMMENT '발주처 이름 (ORDER 필수, 생성 프롬프트에는 넣지 않음)',
    PM_USER_ID       CHAR(15)      NULL     COMMENT '담당 직원ID',
    ROOT_PATH        VARCHAR(300)  NULL     COMMENT '프로젝트 루트 경로',
    STORAGE_PATH     VARCHAR(300)  NULL     COMMENT '자료 저장소 경로',
    WEB_URL          VARCHAR(300)  NULL     COMMENT '화면 주소',
    API_URL          VARCHAR(300)  NULL     COMMENT 'API 주소',
    CONCEPT_CN       TEXT          NULL     COMMENT '핵심 개념·방향',
    WEB_YN           CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '웹 채널 개발',
    APP_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT 'Android 앱 채널 개발 (폴더 app)',
    IOS_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT 'iOS 앱 채널 개발 (폴더 ios)',
    WEB_STACK_CD     VARCHAR(30)   NULL     COMMENT '웹 기술 (STACK_WEB)',
    APP_STACK_CD     VARCHAR(30)   NULL     COMMENT '앱 기술 (STACK_APP)',
    BACK_STACK_CD    VARCHAR(30)   NULL     COMMENT '서버 기술 (STACK_BACK)',
    DB_CD            VARCHAR(30)   NULL     COMMENT '데이터베이스 1종 (STACK_DB)',
    ENV_KEY_CN       VARCHAR(1000) NULL     COMMENT '환경 변수 이름 목록 (쉼표 구분, 값 저장 금지)',
    AUTH_WEB_CDS     VARCHAR(200)  NULL     COMMENT '공통·웹 인증 방식 (AUTH_WEB, 쉼표 구분)',
    AUTH_APP_CDS     VARCHAR(200)  NULL     COMMENT '앱 전용 인증 방식 (AUTH_APP, 쉼표 구분)',
    VERSION_NO       INT           NOT NULL DEFAULT 1 COMMENT '버전 (낙관적 잠금)',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PRJ_ID),
    UNIQUE KEY UK_PRJ_01 (PRJ_CD),
    KEY IX_PRJ_01 (DEL_YN, PRJ_STS_CD, PRJ_NM),
    CONSTRAINT FK_PRJ_01 FOREIGN KEY (PLATFORM_ID) REFERENCES TB_HOM_PLATFORM (PLATFORM_ID),
    CONSTRAINT FK_PRJ_02 FOREIGN KEY (PM_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT CK_PRJ_01 CHECK (PRJ_CD REGEXP '^[a-z][a-z0-9-]{1,29}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='프로젝트 (2027-01-01)';

-- ---------------------------------------------------------------------
-- 52. TB_PRJ_DOMAIN : 프로젝트 업무 대분류·중분류별 개발 방향과 중점 관리
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_PRJ_DOMAIN (
    PRJ_ID           CHAR(10)      NOT NULL COMMENT '프로젝트ID',
    DOMAIN_SEQ       INT           NOT NULL COMMENT '순서 (1부터, 화면 순서와 같음)',
    LRG_CD           VARCHAR(30)   NOT NULL COMMENT '업무 대분류 (PRJ_LRG)',
    MID_NM           VARCHAR(100)  NOT NULL COMMENT '중분류',
    DIRECTION_CN     VARCHAR(1000) NULL     COMMENT '개발 방향',
    FOCUS_CN         VARCHAR(1000) NULL     COMMENT '중점 관리 내용 (시험 통과 기준·OS 분리·보안)',
    PROMPT_YN        CHAR(1)       NOT NULL DEFAULT 'Y' COMMENT '생성 프롬프트 반영 여부',
    DEL_YN           CHAR(1)       NOT NULL DEFAULT 'N' COMMENT '삭제여부',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PRJ_ID, DOMAIN_SEQ),
    CONSTRAINT FK_PRJ_DOMAIN_01 FOREIGN KEY (PRJ_ID) REFERENCES TB_PRJ (PRJ_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='프로젝트 업무 분류별 개발 방향 (2027-01-01)';

-- ---------------------------------------------------------------------
-- 53. TB_PRJ_GATE : 프로젝트 개발 우선순위와 시험(UT) 통과 상태
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_PRJ_GATE (
    PRJ_ID           CHAR(10)      NOT NULL COMMENT '프로젝트ID',
    GATE_SEQ         INT           NOT NULL COMMENT '우선순위 (1~5)',
    GATE_NM          VARCHAR(100)  NOT NULL COMMENT '단계 이름',
    TARGET_CN        VARCHAR(500)  NULL     COMMENT '통과 기준',
    UT_STS_CD        VARCHAR(30)   NOT NULL DEFAULT 'WAIT' COMMENT '시험 상태 (UT_STS: WAIT/PASSED/CRIT)',
    EVIDENCE_CN      VARCHAR(1000) NULL     COMMENT '증빙 (실행한 시험과 결과)',
    CHECK_USER_ID    CHAR(15)      NULL     COMMENT '확인한 직원ID',
    CHECK_DT         DATETIME      NULL     COMMENT '확인일시',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PRJ_ID, GATE_SEQ),
    CONSTRAINT FK_PRJ_GATE_01 FOREIGN KEY (PRJ_ID) REFERENCES TB_PRJ (PRJ_ID),
    CONSTRAINT FK_PRJ_GATE_02 FOREIGN KEY (CHECK_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='프로젝트 우선순위·시험 통과 상태 (2027-01-01)';

-- ---------------------------------------------------------------------
-- 54. TB_PRJ_PROMPT : 생성 프롬프트 버전 — 승인(LOCKED)된 행은 바꾸지 않고, 고치면 새 버전
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_PRJ_PROMPT (
    PROMPT_ID        CHAR(12)      NOT NULL COMMENT '프롬프트ID (PP + 10자리)',
    PRJ_ID           CHAR(10)      NOT NULL COMMENT '프로젝트ID',
    VER_NO           INT           NOT NULL COMMENT '버전 번호 (프로젝트별 1부터)',
    PROMPT_STS_CD    VARCHAR(30)   NOT NULL DEFAULT 'DRAFT' COMMENT '상태 (PROMPT_STS: DRAFT 초안/READY 승인 요청/LOCKED 승인·잠금/REJECTED 반려)',
    PROMPT_CN        MEDIUMTEXT    NOT NULL COMMENT '생성 프롬프트 전문',
    REQ_USER_ID      CHAR(15)      NULL     COMMENT '승인 요청자ID',
    REQ_DT           DATETIME      NULL     COMMENT '승인 요청일시',
    APPR_USER_ID     CHAR(15)      NULL     COMMENT '처리한 관리자ID',
    APPR_DT          DATETIME      NULL     COMMENT '처리일시',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (PROMPT_ID),
    UNIQUE KEY UK_PRJ_PROMPT_01 (PRJ_ID, VER_NO),
    KEY IX_PRJ_PROMPT_01 (PROMPT_STS_CD, REQ_DT),
    CONSTRAINT FK_PRJ_PROMPT_01 FOREIGN KEY (PRJ_ID) REFERENCES TB_PRJ (PRJ_ID),
    CONSTRAINT FK_PRJ_PROMPT_02 FOREIGN KEY (REQ_USER_ID) REFERENCES TB_USER (USER_ID),
    CONSTRAINT FK_PRJ_PROMPT_03 FOREIGN KEY (APPR_USER_ID) REFERENCES TB_USER (USER_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='프로젝트 생성 프롬프트 버전 (2027-01-01)';

-- ---------------------------------------------------------------------
-- 55. TB_PRJ_APPR : 프롬프트 승인 요청·승인·반려·취소 이력 (삭제하지 않음)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_PRJ_APPR (
    APPR_ID          CHAR(12)      NOT NULL COMMENT '승인 이력ID (PA + 10자리)',
    PROMPT_ID        CHAR(12)      NOT NULL COMMENT '프롬프트ID',
    APPR_ACT_CD      VARCHAR(30)   NOT NULL COMMENT '처리 (APPR_ACT: REQUEST/CANCEL/APPROVE/REJECT)',
    REASON_CN        VARCHAR(500)  NULL     COMMENT '사유 (승인·반려 필수)',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '처리자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '처리일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (APPR_ID),
    KEY IX_PRJ_APPR_01 (PROMPT_ID, APPR_ID),
    CONSTRAINT FK_PRJ_APPR_01 FOREIGN KEY (PROMPT_ID) REFERENCES TB_PRJ_PROMPT (PROMPT_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='프로젝트 프롬프트 승인 이력 (2027-01-01)';

-- ---------------------------------------------------------------------
-- 56. TB_TERMS : 약관 버전 (원본은 워드 파일, 지난 버전도 남김)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS TB_TERMS (
    TERMS_ID         CHAR(10)      NOT NULL COMMENT '약관ID (TR + 8자리)',
    TERMS_TYPE_CD    VARCHAR(30)   NOT NULL COMMENT '약관 종류 (TERMS_TYPE: TERMS/PRIVACY_POLICY/PRIVACY/MARKETING)',
    TERMS_VER        VARCHAR(20)   NOT NULL COMMENT '버전 (예: 1.0, 동의 이력 AGREE_VER 와 같은 값)',
    TERMS_STS_CD     VARCHAR(30)   NOT NULL DEFAULT 'DRAFT' COMMENT '상태 (TERMS_STS: DRAFT 초안 / PUBLISHED 게시)',
    EFFECT_DT        DATE          NULL     COMMENT '시행일 (게시하면 필수)',
    SAVE_PATH        VARCHAR(200)  NOT NULL COMMENT '저장 폴더 (STORAGE_ROOT/gonggandawon 아래 상대 경로, / 구분)',
    SAVE_FILE_NM     VARCHAR(200)  NOT NULL COMMENT '원본 파일명 (docx)',
    FILE_HASH        CHAR(64)      NULL     COMMENT '게시할 때 원본 파일의 SHA-256 (게시 뒤 파일이 바뀌면 보여 주지 않음)',
    REG_USER_ID      VARCHAR(20)   NOT NULL COMMENT '등록자ID',
    REG_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '등록일시',
    MOD_USER_ID      VARCHAR(20)   NOT NULL COMMENT '수정자ID',
    MOD_DT           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    PRIMARY KEY (TERMS_ID),
    UNIQUE KEY UK_TERMS_01 (TERMS_TYPE_CD, TERMS_VER),
    CONSTRAINT CK_TERMS_01 CHECK (TERMS_STS_CD = 'DRAFT' OR (EFFECT_DT IS NOT NULL AND FILE_HASH IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='약관 (2027-01-01)';

-- =====================================================================
-- 초기 데이터 (공통 코드)
-- =====================================================================
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000001', 'USER_STS',    '사용자 상태',       'SYSTEM', 'SYSTEM'),
('CG000002', 'GRP_TYPE',    '그룹 유형',         'SYSTEM', 'SYSTEM'),
('CG000003', 'GRP_ROLE',    '그룹 역할',         'SYSTEM', 'SYSTEM'),
('CG000004', 'ROOM_TYPE',   '대화방 유형',       'SYSTEM', 'SYSTEM'),
('CG000005', 'ROOM_ROLE',   '대화방 역할',       'SYSTEM', 'SYSTEM'),
('CG000006', 'MSG_TYPE',    '메시지 유형',       'SYSTEM', 'SYSTEM'),
('CG000007', 'TASK_TYPE',   '업무 유형',         'SYSTEM', 'SYSTEM'),
('CG000008', 'TASK_STS',    '업무 상태',         'SYSTEM', 'SYSTEM'),
('CG000009', 'STS_REASON',  '지연·미완료 사유',  'SYSTEM', 'SYSTEM'),
('CG000010', 'NOTICE_TYPE', '알림 유형',         'SYSTEM', 'SYSTEM'),
('CG000011', 'FILE_TYPE',   '파일 유형',         'SYSTEM', 'SYSTEM'),
('CG000012', 'CHANNEL',     '채널',              'SYSTEM', 'SYSTEM'),
('CG000013', 'PGM_TYPE',    '프로그램 유형',     'SYSTEM', 'SYSTEM'),
('CG000014', 'PGM_STS',     '프로그램 상태',     'SYSTEM', 'SYSTEM'),
('CG000015', 'USER_ROLE',   '사용자 권한',       'SYSTEM', 'SYSTEM'),
('CG000016', 'PGM_AREA',    '프로그램 영역',     'SYSTEM', 'SYSTEM');

INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000001', 'CG000001', 'INVITED',           '초대됨',          1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000002', 'CG000001', 'ACTIVE',            '활성',            2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000003', 'CG000001', 'INACTIVE',          '비활성',          3, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000004', 'CG000002', 'COMPANY',           '회사',            1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000005', 'CG000002', 'FRIEND',            '친구',            2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000006', 'CG000002', 'CLUB',              '동호회',          3, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000007', 'CG000003', 'OWNER',             '그룹장',          1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000008', 'CG000003', 'ADMIN',             '관리자',          2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000009', 'CG000003', 'MEMBER',            '회원',            3, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000010', 'CG000004', 'DIRECT',            '1:1 대화',        1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000011', 'CG000004', 'GROUP',             'N:N 대화',        2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000012', 'CG000005', 'OWNER',             '방장',            1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000013', 'CG000005', 'MEMBER',            '참여자',          2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000014', 'CG000006', 'TEXT',              '텍스트',          1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000015', 'CG000006', 'FILE',              '파일',            2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000016', 'CG000006', 'TASK',              '업무 카드',       3, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000017', 'CG000006', 'SYSTEM',            '시스템',          4, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000018', 'CG000007', 'SCHEDULE',          '일정',            1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000019', 'CG000007', 'APPOINTMENT',       '약속',            2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000020', 'CG000007', 'WORK',              '업무',            3, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000021', 'CG000008', 'PENDING',           '대기·진행중',     1, '#3D2B1F', 'SYSTEM', 'SYSTEM'),
('CD00000022', 'CG000008', 'DONE',              '완료',            2, '#10B981', 'SYSTEM', 'SYSTEM'),
('CD00000023', 'CG000008', 'DELAYED',           '지연',            3, '#D99B52', 'SYSTEM', 'SYSTEM'),
('CD00000024', 'CG000008', 'INCOMPLETE',        '미완료',          4, '#FF5A5F', 'SYSTEM', 'SYSTEM'),
('CD00000025', 'CG000009', 'SCHEDULE_CONFLICT', '일정 충돌',       1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000026', 'CG000009', 'RESOURCE_LACK',     '자원·인력 부족',  2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000027', 'CG000009', 'EXTERNAL',          '외부 요인',       3, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000028', 'CG000009', 'PERSONAL',          '개인 사정',       4, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000029', 'CG000009', 'ETC',               '기타',            5, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000030', 'CG000010', 'CHAT',              '대화',            1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000031', 'CG000010', 'TASK',              '업무',            2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000032', 'CG000010', 'SYSTEM',            '시스템',          3, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000033', 'CG000011', 'IMAGE',             '이미지',          1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000034', 'CG000011', 'DOC',               '문서',            2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000035', 'CG000012', 'WEB',               '웹',              1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000036', 'CG000012', 'APP',               '앱',              2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000037', 'CG000013', 'FE',                '프론트엔드',      1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000038', 'CG000013', 'BE',                '백엔드',          2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000039', 'CG000014', 'ACTIVE',            '사용',            1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000040', 'CG000014', 'DELETED',           '삭제',            2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000041', 'CG000015', 'USER',              '일반 사용자',     1, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000042', 'CG000015', 'ADMIN',             '관리자',          2, NULL,      'SYSTEM', 'SYSTEM'),
('CD00000043', 'CG000016', 'USER',              '일반 사용자 영역', 1, '01-50',   'SYSTEM', 'SYSTEM'),
('CD00000044', 'CG000016', 'ADMIN',             '관리자 영역',     2, '51-99',   'SYSTEM', 'SYSTEM');
-- 2026-12-21 (D-29) 직원 전용 영역: 일반 사용자 Root 01~50 중 공간다원 직원만 쓰는 화면
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000204', 'CG000016', 'STAFF',             '직원 전용 영역',  3, '01-50',   'SYSTEM', 'SYSTEM');

-- 2026-12-20 확장 공통 코드 (배송·팀 일정·파일) — docs/Design/
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000017', 'COMPANY_ROLE', '배송업체 역할', 'SYSTEM', 'SYSTEM'),
('CG000018', 'COMPANY_STS', '배송업체 상태', 'SYSTEM', 'SYSTEM'),
('CG000019', 'PARTNER_TYPE', '거래처 유형', 'SYSTEM', 'SYSTEM'),
('CG000020', 'PARTNER_ROLE', '거래처 소속 역할', 'SYSTEM', 'SYSTEM'),
('CG000021', 'DLV_TYPE', '배송 유형', 'SYSTEM', 'SYSTEM'),
('CG000022', 'DLV_MODE', '배송 요청 방식', 'SYSTEM', 'SYSTEM'),
('CG000023', 'DLV_STS', '배송 상태', 'SYSTEM', 'SYSTEM'),
('CG000024', 'BAG_SIZE', '봉투 크기', 'SYSTEM', 'SYSTEM'),
('CG000025', 'PRODUCT_TYPE', '제품 종류', 'SYSTEM', 'SYSTEM'),
('CG000026', 'DLV_GROUP_STS', '배송 묶음 상태', 'SYSTEM', 'SYSTEM'),
('CG000027', 'PARSE_METHOD', '문구 분석 방법', 'SYSTEM', 'SYSTEM'),
('CG000028', 'PARSE_STS', '문구 분석 상태', 'SYSTEM', 'SYSTEM'),
('CG000029', 'KEYWORD_TYPE', '약속어 키워드 유형', 'SYSTEM', 'SYSTEM'),
('CG000030', 'DLV_FILE_TYPE', '배송 파일 용도', 'SYSTEM', 'SYSTEM'),
('CG000031', 'FILE_STS', '파일 상태', 'SYSTEM', 'SYSTEM'),
('CG000032', 'FILE_REF_TYPE', '공통 파일 참조 유형', 'SYSTEM', 'SYSTEM'),
('CG000033', 'TEAM_ROLE', '팀 역할', 'SYSTEM', 'SYSTEM'),
('CG000034', 'TASK_MBR_ROLE', '일정 참여 역할', 'SYSTEM', 'SYSTEM'),
('CG000035', 'CONFIRM_STS', '참석 확인 상태', 'SYSTEM', 'SYSTEM'),
('CG000036', 'DEVICE_TYPE', '로그인 기기 유형', 'SYSTEM', 'SYSTEM'),
('CG000037', 'PWD_CHG_TYPE', '비밀번호 변경 유형', 'SYSTEM', 'SYSTEM'),
('CG000038', 'AGREE_TYPE', '약관 유형', 'SYSTEM', 'SYSTEM'),
('CG000039', 'SMS_PURPOSE', '인증 문자 용도', 'SYSTEM', 'SYSTEM'),
('CG000040', 'SESSION_STS', '로그인 세션 상태', 'SYSTEM', 'SYSTEM'),
('CG000041', 'INVITE_TYPE', '초대 유형', 'SYSTEM', 'SYSTEM'),
('CG000042', 'INVITE_STS', '초대 상태', 'SYSTEM', 'SYSTEM'),
('CG000043', 'FRIEND_STS', '친구 상태', 'SYSTEM', 'SYSTEM'),
('CG000044', 'FRIEND_SRC', '친구 경로', 'SYSTEM', 'SYSTEM'),
('CG000045', 'REPORT_REASON', '신고 사유', 'SYSTEM', 'SYSTEM'),
('CG000046', 'REPORT_STS', '신고 처리 상태', 'SYSTEM', 'SYSTEM'),
('CG000047', 'JOIN_STS', '소속 수락 상태 (그룹·업체·거래처)', 'SYSTEM', 'SYSTEM'),
('CG000048', 'ROOM_NOTI', '방별 알림 단계', 'SYSTEM', 'SYSTEM');

INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000045', 'CG000010', 'DLV', '배송', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000046', 'CG000006', 'DLV', '배송 카드', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000047', 'CG000014', 'PLANNED', '채번(MD 대기)', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000048', 'CG000017', 'OWNER', '사장', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000049', 'CG000017', 'MANAGER', '관리자', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000050', 'CG000017', 'DRIVER', '기사', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000051', 'CG000018', 'PENDING', '승인 대기', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000052', 'CG000018', 'ACTIVE', '운영', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000053', 'CG000018', 'SUSPENDED', '정지', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000054', 'CG000019', 'RETAIL', '소매점', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000055', 'CG000019', 'WHOLESALE', '도매점', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000056', 'CG000020', 'OWNER', '대표', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000057', 'CG000020', 'STAFF', '직원', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000058', 'CG000021', 'DELIVERY', '배송', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000059', 'CG000021', 'RETURN', '반품', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000060', 'CG000022', 'IMMEDIATE', '실시간', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000061', 'CG000022', 'RESERVED', '예약', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000062', 'CG000023', 'REQUESTED', '요청', 1, '#3D2B1F', 'SYSTEM', 'SYSTEM'),
('CD00000063', 'CG000023', 'ACCEPTED', '접수', 2, '#3D2B1F', 'SYSTEM', 'SYSTEM'),
('CD00000064', 'CG000023', 'ASSIGNED', '배차', 3, '#D99B52', 'SYSTEM', 'SYSTEM'),
('CD00000065', 'CG000023', 'PICKED_UP', '수거', 4, '#D99B52', 'SYSTEM', 'SYSTEM'),
('CD00000066', 'CG000023', 'DELIVERED', '배송 완료', 5, '#10B981', 'SYSTEM', 'SYSTEM'),
('CD00000067', 'CG000023', 'CANCELED', '취소', 6, '#FF5A5F', 'SYSTEM', 'SYSTEM'),
('CD00000068', 'CG000024', 'L', '대', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000069', 'CG000024', 'M', '중', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000070', 'CG000024', 'S', '소', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000071', 'CG000025', 'CLOTHES', '의류', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000072', 'CG000025', 'SHOES', '신발', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000073', 'CG000025', 'BAG', '가방', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000074', 'CG000025', 'ACC', '잡화', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000075', 'CG000025', 'ETC', '기타', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000076', 'CG000026', 'DRAFT', '편성 중', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000077', 'CG000026', 'DISPATCHED', '배차 완료', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000078', 'CG000026', 'CLOSED', '마감', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000079', 'CG000027', 'RULE', '약속어 규칙', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000080', 'CG000027', 'LLM', 'AI 분석', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000081', 'CG000027', 'MANUAL', '직접 입력', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000082', 'CG000028', 'PARSED', '분석됨', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000083', 'CG000028', 'CONFIRMED', '확정', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000084', 'CG000028', 'REJECTED', '거절', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000085', 'CG000028', 'FAILED', '실패', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000086', 'CG000029', 'SIZE', '봉투 크기', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000087', 'CG000029', 'PRODUCT', '제품 종류', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000088', 'CG000029', 'ACTION', '동작', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000089', 'CG000029', 'TIME', '시간', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000090', 'CG000030', 'PICKUP_PROOF', '수거 증빙', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000091', 'CG000030', 'DELIVERY_PROOF', '배송 증빙', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000092', 'CG000030', 'RETURN_PHOTO', '반품 사진', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000093', 'CG000030', 'ETC', '기타', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000094', 'CG000031', 'ACTIVE', '다운로드 가능', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000095', 'CG000031', 'EXPIRED', '보관 기간 만료', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000096', 'CG000031', 'DELETED', '삭제', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000097', 'CG000032', 'CHAT', '대화방 첨부', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000098', 'CG000032', 'TASK', '업무 증빙', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000099', 'CG000033', 'LEADER', '팀장', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000100', 'CG000033', 'MEMBER', '팀원', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000101', 'CG000034', 'ATTENDEE', '참석자', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000102', 'CG000034', 'ASSIGNEE', '담당자', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000103', 'CG000035', 'WAIT', '미확인', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000104', 'CG000035', 'ACCEPT', '참석·수락', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000105', 'CG000035', 'DECLINE', '불참', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000106', 'CG000036', 'PHONE', '휴대전화', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000107', 'CG000036', 'TABLET', '태블릿', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000108', 'CG000036', 'PC', 'PC', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000109', 'CG000037', 'JOIN', '가입', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000110', 'CG000037', 'CHANGE', '본인 변경', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000111', 'CG000037', 'RESET', '재설정', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000112', 'CG000037', 'REHASH', '알고리즘 갱신', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000113', 'CG000038', 'TERMS', '이용약관(필수)', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000114', 'CG000038', 'PRIVACY', '개인정보 수집·이용(필수)', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000115', 'CG000038', 'AGE14', '만 14세 이상(필수)', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000116', 'CG000038', 'MARKETING', '마케팅 수신(선택)', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000117', 'CG000039', 'JOIN', '회원 가입', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000118', 'CG000039', 'FIND_EMAIL', '이메일 찾기', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000119', 'CG000039', 'RESET_PWD', '비밀번호 재설정', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000120', 'CG000039', 'CHANGE_MOBILE', '휴대전화 변경', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000121', 'CG000040', 'ACTIVE', '사용 중', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000122', 'CG000040', 'LOGOUT', '로그아웃', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000123', 'CG000040', 'REVOKED', '강제 종료', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000124', 'CG000040', 'EXPIRED', '만료', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000125', 'CG000041', 'FRIEND', '친구', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000126', 'CG000041', 'GROUP', '회원 그룹', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000127', 'CG000041', 'PARTNER', '거래처 직원', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000128', 'CG000041', 'COMPANY', '업체 구성원', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000129', 'CG000042', 'ISSUED', '발급', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000130', 'CG000042', 'JOINED', '가입 완료', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000131', 'CG000042', 'EXPIRED', '만료', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000132', 'CG000042', 'CANCELED', '취소', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000133', 'CG000043', 'REQUESTED', '요청 보냄', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000134', 'CG000043', 'RECEIVED', '요청 받음', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000135', 'CG000043', 'ACCEPTED', '친구', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000136', 'CG000043', 'REJECTED', '거절', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000137', 'CG000043', 'BLOCKED', '차단', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000138', 'CG000044', 'PHONE', '휴대전화 번호', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000139', 'CG000044', 'EMAIL', '이메일', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000140', 'CG000044', 'INVITE', '초대 가입', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000141', 'CG000044', 'ROOM', '같은 대화방', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000142', 'CG000044', 'CODE', '친구 코드·QR', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000143', 'CG000004', 'PARTNER', '거래처 방', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000144', 'CG000004', 'COMPANY', '업체 공지방', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000145', 'CG000010', 'FRIEND', '친구', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000146', 'CG000010', 'AUTH', '계정·보안', 6, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000147', 'CG000025', 'WOMEN', '여성의류', 6, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000148', 'CG000025', 'MEN', '남성의류', 7, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000149', 'CG000025', 'KIDS', '아동복', 8, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000150', 'CG000045', 'SPAM', '스팸·광고', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000151', 'CG000045', 'ABUSE', '욕설·괴롭힘', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000152', 'CG000045', 'FRAUD', '사기·사칭', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000153', 'CG000045', 'ETC', '기타', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000154', 'CG000046', 'RECEIVED', '접수', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000155', 'CG000046', 'REVIEWED', '처리 완료', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000156', 'CG000046', 'DISMISSED', '기각', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000157', 'CG000047', 'REQUESTED', '수락 대기', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000158', 'CG000047', 'ACCEPTED', '수락', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000159', 'CG000047', 'REJECTED', '거절', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000160', 'CG000047', 'CANCELED', '요청 취소', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000161', 'CG000048', 'ALL', '모두', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000162', 'CG000048', 'IMPORTANT', '배송·멘션만', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000163', 'CG000048', 'OFF', '끔', 3, NULL, 'SYSTEM', 'SYSTEM');

-- 2026-12-21 회원 구분·화면 권한·사이트 관리 공통 코드 (D-24) — docs/Design/13_SYS_AUTH_SITE.md
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000049', 'USER_TYPE', '회원 구분', 'SYSTEM', 'SYSTEM'),
('CG000050', 'SITE_OWNER', '사이트 소유', 'SYSTEM', 'SYSTEM'),
('CG000051', 'SITE_TYPE', '사이트 유형', 'SYSTEM', 'SYSTEM'),
('CG000052', 'SITE_KEY_TYPE', '사이트 키 유형', 'SYSTEM', 'SYSTEM'),
('CG000053', 'SITE_KEY_STS', '사이트 키 상태', 'SYSTEM', 'SYSTEM'),
('CG000054', 'SITE_LOG_TYPE', '사이트 키 이력 유형', 'SYSTEM', 'SYSTEM'),
('CG000055', 'AUTH_EFFECT', '권한 효과', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000164', 'CG000049', 'GENERAL', '일반 회원', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000165', 'CG000049', 'STAFF', '공간다원 직원', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000166', 'CG000049', 'PLATFORM_PARTNER', '플랫폼 거래처', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000167', 'CG000050', 'GONGGAN', '공간다원', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000168', 'CG000050', 'PLATFORM', '서비스 플랫폼', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000169', 'CG000051', 'DEV_PLATFORM', '개발 플랫폼', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000170', 'CG000051', 'CLOUD', '클라우드·호스팅', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000171', 'CG000051', 'DOMAIN', '도메인·DNS', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000172', 'CG000051', 'PAYMENT', '결제', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000173', 'CG000051', 'MESSAGE', '문자·메일', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000174', 'CG000051', 'AI', 'AI·외부 API', 6, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000175', 'CG000051', 'APP_STORE', '앱 스토어', 7, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000176', 'CG000051', 'SAAS', '업무 서비스', 8, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000177', 'CG000051', 'ETC', '기타', 9, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000178', 'CG000052', 'LOGIN_ACCOUNT', '로그인 계정', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000179', 'CG000052', 'API_KEY', 'API Key', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000180', 'CG000052', 'API_SECRET', 'API Secret', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000181', 'CG000052', 'ACCESS_TOKEN', '접근 토큰', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000182', 'CG000052', 'CERT', '인증서', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000183', 'CG000052', 'SSH_KEY', 'SSH 키', 6, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000184', 'CG000052', 'ETC', '기타', 7, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000185', 'CG000053', 'ACTIVE', '사용', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000186', 'CG000053', 'EXPIRED', '만료', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000187', 'CG000053', 'REVOKED', '폐기', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000188', 'CG000054', 'CREATE', '등록', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000189', 'CG000054', 'UPDATE', '수정', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000190', 'CG000054', 'VIEW', '원문 보기', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000191', 'CG000054', 'COPY', '복사', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000192', 'CG000054', 'ROTATE', '교체', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000193', 'CG000054', 'DELETE', '삭제', 6, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000194', 'CG000055', 'ALLOW', '허용', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000195', 'CG000055', 'DENY', '차단', 2, NULL, 'SYSTEM', 'SYSTEM');

-- 2026-12-21 공간다원 홈페이지 공통 코드 (D-25) — docs/Design/12_GONGGAN_HOMEPAGE.md
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000056', 'NOTICE_TARGET', '홈페이지 공지 대상', 'SYSTEM', 'SYSTEM'),
('CG000057', 'HOM_SMS_STS', '앱 링크 문자 발송 결과', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000196', 'CG000056', 'ALL', '전체', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000197', 'CG000056', 'MEMBER', '회원', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000198', 'CG000056', 'STAFF', '공간다원 직원', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000199', 'CG000057', 'SENT', '발송', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000200', 'CG000057', 'FAILED', '실패', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000201', 'CG000057', 'BLOCKED', '차단 (한도·봇·발송 중지)', 3, NULL, 'SYSTEM', 'SYSTEM');

-- 2026-12-21 제품 구분 (D-26) — PROJECT_GUIDE.md §5.1.1
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000058', 'SVC', '제품 구분', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000202', 'CG000058', 'DAWON', '공간다원 (HOM·AUT·SYS·CHT·TSK·DLV·MBR)', 1, 'Dawon', 'SYSTEM', 'SYSTEM'),
('CD00000203', 'CG000058', 'MEERKAT', '(사용 중지 D-29) 미어캣 → 공간다원 통합', 2, 'MeerKat', 'SYSTEM', 'SYSTEM');
UPDATE TB_COMM_CODE_DTL SET USE_YN = 'N', MOD_USER_ID = 'SYSTEM' WHERE CODE_DTL_ID = 'CD00000203';

-- 2026-12-25 공간톡 심볼 (D-31) — DESIGN_SYSTEM.md §5.2
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000059', 'SYMBOL_TONE', '심볼 안내 문구 색', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000205', 'CG000059', 'NORMAL', '기본 (#3D2B1F)', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000206', 'CG000059', 'ALERT', '경고 (#FF5A5F)', 2, NULL, 'SYSTEM', 'SYSTEM');

-- 직원 상담방 (2026-12-25, D-32): 공간다원 직원이 회원과 여는 1:1·1:N 방 — 친구 조건 면제
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000207', 'CG000004', 'STAFF', '직원 상담방', 5, NULL, 'SYSTEM', 'SYSTEM');

-- 회원 사업자 정보·배송 요청한 쪽 (2026-12-25, D-34)
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000060', 'USER_BIZ_TYPE', '회원상세구분', 'SYSTEM', 'SYSTEM'),
('CG000061', 'BIZ_VERIFY_STS', '사업자 정보 확인 상태', 'SYSTEM', 'SYSTEM'),
('CG000062', 'DLV_REQ_SIDE', '배송 요청한 쪽', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000208', 'CG000060', 'NONE', '없음', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000209', 'CG000060', 'SELLER', '판매점 (도매점)', 2, 'WHOLESALE', 'SYSTEM', 'SYSTEM'),
('CD00000210', 'CG000060', 'BUYER', '구매점 (소매점)', 3, 'RETAIL', 'SYSTEM', 'SYSTEM'),
('CD00000211', 'CG000060', 'CARRIER', '배송사', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000212', 'CG000061', 'WAIT', '확인 대기', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000213', 'CG000061', 'VERIFIED', '확인 완료', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000214', 'CG000061', 'REJECTED', '반려', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000215', 'CG000062', 'RETAIL', '소매점', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000216', 'CG000062', 'WHOLESALE', '도매점', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000217', 'CG000062', 'COMPANY', '배송업체', 3, NULL, 'SYSTEM', 'SYSTEM'),
-- 2026-12-27 매입·판매점 확인 (D-45)
('CD00000218', 'CG000021', 'PURCHASE', '매입', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000219', 'CG000023', 'WAIT_SELLER', '판매점 확인 대기', 0, '#3D2B1F', 'SYSTEM', 'SYSTEM');

-- 2027-01-01 프로젝트 관리 (D-50~D-52) — docs/Design/14_PRJ_MANAGEMENT.md
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000063', 'MSG_LVL', '메시지 구분', 'SYSTEM', 'SYSTEM'),
('CG000064', 'PRJ_TYPE', '프로젝트 유형', 'SYSTEM', 'SYSTEM'),
('CG000065', 'PRJ_STS', '프로젝트 진행 상태', 'SYSTEM', 'SYSTEM'),
('CG000066', 'PRJ_LRG', '프로젝트 업무 대분류', 'SYSTEM', 'SYSTEM'),
('CG000067', 'STACK_WEB', '웹 기술', 'SYSTEM', 'SYSTEM'),
('CG000068', 'STACK_APP', '앱 기술', 'SYSTEM', 'SYSTEM'),
('CG000069', 'STACK_BACK', '서버 기술', 'SYSTEM', 'SYSTEM'),
('CG000070', 'STACK_DB', '데이터베이스', 'SYSTEM', 'SYSTEM'),
('CG000071', 'AUTH_WEB', '공통·웹 인증', 'SYSTEM', 'SYSTEM'),
('CG000072', 'AUTH_APP', '앱 전용 인증', 'SYSTEM', 'SYSTEM'),
('CG000073', 'UT_STS', '시험 상태', 'SYSTEM', 'SYSTEM'),
('CG000074', 'PROMPT_STS', '프롬프트 상태', 'SYSTEM', 'SYSTEM'),
('CG000075', 'APPR_ACT', '승인 처리', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000220', 'CG000063', 'ERROR', '오류', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000221', 'CG000063', 'WARN', '경고', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000222', 'CG000063', 'INFO', '안내', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000223', 'CG000064', 'OWN', '자체 플랫폼', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000224', 'CG000064', 'ORDER', '외주 개발', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000225', 'CG000064', 'PLAN', '기획', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000226', 'CG000065', 'ACTIVE', '진행', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000227', 'CG000065', 'HOLD', '보류', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000228', 'CG000065', 'CLOSED', '종료', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000229', 'CG000066', 'COM', '공통·인증', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000230', 'CG000066', 'MBR', '회원', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000231', 'CG000066', 'ADM', '관리자·시스템', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000232', 'CG000066', 'PRJ', '프로젝트', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000233', 'CG000066', 'SCH', '일정', 5, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000234', 'CG000066', 'CHT', '대화', 6, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000235', 'CG000066', 'DLV', '배송', 7, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000236', 'CG000066', 'HOM', '홈페이지', 8, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000237', 'CG000066', 'DEV', '개발', 9, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000238', 'CG000066', 'MNT', '유지보수', 10, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000239', 'CG000067', 'NEXT_TS', 'React + Next.js + TypeScript', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000240', 'CG000067', 'VITE_JS', 'React + Vite + JavaScript', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000241', 'CG000068', 'RN_EXPO_TS', 'React Native / Expo + TypeScript', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000242', 'CG000069', 'NODE', 'Node.js', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000243', 'CG000069', 'JAVA_SPRING', 'Java · Spring', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000244', 'CG000070', 'MYSQL', 'MySQL', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000245', 'CG000070', 'MARIADB', 'MariaDB', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000246', 'CG000071', 'EMAIL', '이메일', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000247', 'CG000071', 'SNS', 'SNS 로그인', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000248', 'CG000071', 'TERMS', '약관 동의', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000249', 'CG000072', 'BIO_IOS', 'iOS 생체 인증', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000250', 'CG000072', 'BIO_AOS', 'Android 생체 인증', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000251', 'CG000072', 'PIN6', '6자리 인증', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000252', 'CG000073', 'WAIT', '대기', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000253', 'CG000073', 'PASSED', '통과', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000254', 'CG000073', 'CRIT', '실패', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000255', 'CG000074', 'DRAFT', '초안', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000256', 'CG000074', 'READY', '승인 요청', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000257', 'CG000074', 'LOCKED', '승인·잠금', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000258', 'CG000074', 'REJECTED', '반려', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000259', 'CG000075', 'REQUEST', '승인 요청', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000260', 'CG000075', 'CANCEL', '요청 취소', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000261', 'CG000075', 'APPROVE', '승인', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000262', 'CG000075', 'REJECT', '반려', 4, NULL, 'SYSTEM', 'SYSTEM');
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('COM_E_0001', 'ERROR', 'COM', '{0}을(를) 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0002', 'ERROR', 'COM', '{0}은(는) {1}자 이하로 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0003', 'ERROR', 'COM', '{0} 값이 올바르지 않습니다.', 'SYSTEM', 'SYSTEM'),
('COM_E_0004', 'ERROR', 'COM', '사유는 10~500자로 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0005', 'ERROR', 'COM', '다른 직원이 먼저 바꿨습니다. 다시 불러온 뒤 저장해 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0006', 'ERROR', 'COM', '공간다원 직원만 사용할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0001', 'ERROR', 'PRJ', '프로젝트를 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0002', 'ERROR', 'PRJ', '이미 쓰고 있는 Git 스코프입니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0003', 'ERROR', 'PRJ', 'Git 스코프는 영문 소문자로 시작하는 소문자·숫자·하이픈 2~30자입니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0004', 'ERROR', 'PRJ', '승인 요청 중에는 바꿀 수 없습니다. 요청을 취소한 뒤 수정해 주세요.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0005', 'ERROR', 'PRJ', '비밀값이나 개인정보로 보이는 내용이 있습니다: {0}', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0006', 'ERROR', 'PRJ', '승인을 요청하기 전에 채워야 할 내용이 있습니다: {0}', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0007', 'ERROR', 'PRJ', '앞 순위 시험을 먼저 통과해야 합니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0008', 'ERROR', 'PRJ', '시험 결과를 남기려면 증빙을 10자 이상 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0009', 'ERROR', 'PRJ', '본인이 요청한 건은 승인하거나 반려할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0010', 'ERROR', 'PRJ', '승인 요청 상태가 아닙니다. 목록을 다시 불러와 주세요.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0011', 'ERROR', 'PRJ', '외주 프로젝트는 발주처를 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0012', 'ERROR', 'PRJ', '종료된 프로젝트는 바꿀 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0013', 'ERROR', 'PRJ', '환경 변수는 이름만 적어 주세요. 값은 적을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_E_0014', 'ERROR', 'PRJ', '요청한 직원이나 직원 관리자만 취소할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0001', 'INFO', 'PRJ', '프로젝트를 등록했습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0002', 'INFO', 'PRJ', '초안을 저장했습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0003', 'INFO', 'PRJ', '승인을 요청했습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0004', 'INFO', 'PRJ', '승인 요청을 취소했습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0005', 'INFO', 'PRJ', '시험 결과를 저장했습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0006', 'INFO', 'PRJ', '승인했습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0007', 'INFO', 'PRJ', '반려했습니다.', 'SYSTEM', 'SYSTEM'),
('PRJ_I_0008', 'INFO', 'PRJ', '프로젝트 정보를 저장했습니다.', 'SYSTEM', 'SYSTEM');

-- [2027-01-01 공통 코드·메시지 관리, 알림함 (D-60)]
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('COM_E_0007', 'ERROR', 'COM', '바뀐 내용이 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0001', 'ERROR', 'SYS', '공통 코드를 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0002', 'ERROR', 'SYS', '이 코드 그룹은 항목을 추가하거나 사용 중지할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0003', 'ERROR', 'SYS', '이미 있는 코드입니다: {0}', 'SYSTEM', 'SYSTEM'),
('SYS_E_0004', 'ERROR', 'SYS', '코드는 영문 대문자로 시작하는 대문자·숫자·밑줄 2~30자로 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0005', 'ERROR', 'SYS', '이 그룹의 코드는 영문 대문자 {0}자로 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0006', 'ERROR', 'SYS', '마지막으로 남은 사용 항목은 사용 중지할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0007', 'ERROR', 'SYS', '메시지를 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0008', 'ERROR', 'SYS', '값이 들어가는 자리를 그대로 두어 주세요. 필요한 자리: {0}', 'SYSTEM', 'SYSTEM'),
('SYS_I_0001', 'INFO', 'SYS', '코드 정보를 저장했습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_I_0002', 'INFO', 'SYS', '코드 항목을 추가했습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_I_0003', 'INFO', 'SYS', '메시지를 저장했습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0001', 'ERROR', 'MBR', '알림을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0001', 'INFO', 'MBR', '모든 알림을 읽음으로 표시했습니다.', 'SYSTEM', 'SYSTEM');
-- 화면에서 항목을 더할 수 있는 그룹 — 서버 규칙이 값을 직접 비교하지 않는 목록만
UPDATE TB_COMM_CODE_GRP SET EXT_YN = 'Y' WHERE GRP_CD IN ('STS_REASON', 'REPORT_REASON', 'SITE_TYPE', 'PRJ_LRG', 'STACK_WEB', 'STACK_APP', 'STACK_BACK', 'STACK_DB');

-- [2027-01-01 약관 조회·회원가입 연결 (D-61)]
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000076', 'TERMS_TYPE', '약관 종류', 'SYSTEM', 'SYSTEM'),
('CG000077', 'TERMS_STS', '약관 상태', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000263', 'CG000076', 'TERMS', '서비스 이용약관', 1, 'TERMS', 'SYSTEM', 'SYSTEM'),
('CD00000264', 'CG000076', 'PRIVACY_POLICY', '개인정보처리방침', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000265', 'CG000076', 'PRIVACY', '개인정보 수집·이용 동의서', 3, 'PRIVACY', 'SYSTEM', 'SYSTEM'),
('CD00000266', 'CG000076', 'MARKETING', '마케팅 정보 수신 동의서', 4, 'MARKETING', 'SYSTEM', 'SYSTEM'),
('CD00000267', 'CG000077', 'DRAFT', '초안', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000268', 'CG000077', 'PUBLISHED', '게시', 2, NULL, 'SYSTEM', 'SYSTEM');
INSERT INTO TB_TERMS (TERMS_ID, TERMS_TYPE_CD, TERMS_VER, TERMS_STS_CD, SAVE_PATH, SAVE_FILE_NM, REG_USER_ID, MOD_USER_ID) VALUES
('TR00000001', 'TERMS', '1.0', 'DRAFT', 'Provision/Terms', '공간다원_이용약관_v1.0.docx', 'SYSTEM', 'SYSTEM'),
('TR00000002', 'PRIVACY_POLICY', '1.0', 'DRAFT', 'Provision/PrivacyPolicy', '공간다원_개인정보처리방침_v1.0.docx', 'SYSTEM', 'SYSTEM'),
('TR00000003', 'PRIVACY', '1.0', 'DRAFT', 'Provision/PrivacyConsent', '공간다원_개인정보_수집이용_동의서_v1.0.docx', 'SYSTEM', 'SYSTEM'),
('TR00000004', 'MARKETING', '1.0', 'DRAFT', 'Provision/MarketingConsent', '공간다원_마케팅_정보_수신_동의서_v1.0.docx', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('COM_E_0008', 'ERROR', 'COM', '잠시 후 다시 시도해 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0001', 'ERROR', 'HOM', '약관을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0001', 'ERROR', 'AUT', '휴대전화 번호를 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0002', 'ERROR', 'AUT', '인증번호를 다시 받아 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0003', 'ERROR', 'AUT', '인증번호 6자리를 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0004', 'ERROR', 'AUT', '이메일 형식을 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0005', 'ERROR', 'AUT', '초대 코드 형식이 올바르지 않습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0006', 'ERROR', 'AUT', '휴대전화 인증을 먼저 해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0007', 'ERROR', 'AUT', '비밀번호는 8~64자, 영문과 숫자를 함께 쓰고 이메일·휴대전화 번호와 달라야 합니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0008', 'ERROR', 'AUT', '필수 약관에 모두 동의해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0009', 'ERROR', 'AUT', '{0}초 후에 다시 받을 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0010', 'ERROR', 'AUT', '오늘 받을 수 있는 인증번호 횟수를 넘었습니다. 내일 다시 시도해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0011', 'ERROR', 'AUT', '인증번호를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0012', 'ERROR', 'AUT', '인증번호가 만료되었거나 사용할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0013', 'ERROR', 'AUT', '입력 횟수를 넘었습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0014', 'ERROR', 'AUT', '인증번호가 맞지 않습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0015', 'ERROR', 'AUT', '초대 코드가 없거나 만료되었습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0016', 'ERROR', 'AUT', '휴대전화 인증이 만료되었습니다. 인증을 다시 해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0017', 'ERROR', 'AUT', '이미 가입된 이메일입니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0018', 'ERROR', 'AUT', '이미 가입된 이메일이거나 처리 중인 요청입니다. 다시 시도해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0019', 'ERROR', 'AUT', '약관이 바뀌었습니다. 다시 읽고 동의해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0020', 'ERROR', 'AUT', '약관을 준비하고 있어 지금은 가입할 수 없습니다.', 'SYSTEM', 'SYSTEM');

-- [2027-01-01 로그인·비밀번호·기기 관리 (D-62)] 로그인 화면 문구 이전 포함
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('AUT_E_0021', 'ERROR', 'AUT', '현재 비밀번호가 맞지 않습니다. (남은 횟수 {0}회)', 'SYSTEM', 'SYSTEM'),
('AUT_E_0022', 'ERROR', 'AUT', '비밀번호를 여러 번 틀려 잠겼습니다. {0}분 뒤에 다시 시도해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0023', 'ERROR', 'AUT', '지금 비밀번호나 최근에 쓴 비밀번호 3개와 다른 비밀번호를 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0024', 'ERROR', 'AUT', '입력한 정보와 맞는 계정을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0025', 'ERROR', 'AUT', '로그아웃할 기기를 다시 골라 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0026', 'ERROR', 'AUT', '지금 쓰는 기기는 여기에서 로그아웃할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0027', 'ERROR', 'AUT', '이메일과 비밀번호를 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0028', 'ERROR', 'AUT', '이메일 또는 비밀번호가 맞지 않습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0029', 'ERROR', 'AUT', '비밀번호를 5번 틀려 {0}분 동안 로그인할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0030', 'ERROR', 'AUT', '로그인이 잠겨 있습니다. {0}분 뒤에 다시 시도해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0031', 'ERROR', 'AUT', '이용이 중지된 계정입니다. 고객센터에 문의해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0032', 'ERROR', 'AUT', '로그인할 기기를 정해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0033', 'ERROR', 'AUT', '로그인이 필요합니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0034', 'ERROR', 'AUT', '로그인이 끝났습니다. 다시 로그인해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_I_0001', 'INFO', 'AUT', '비밀번호가 변경되었습니다', 'SYSTEM', 'SYSTEM'),
('AUT_I_0002', 'INFO', 'AUT', '{0}에서 비밀번호를 바꿨습니다. 그 전에 로그인한 다른 기기는 모두 로그아웃했습니다. 본인이 바꾸지 않았다면 바로 비밀번호를 재설정해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_I_0003', 'INFO', 'AUT', '휴대전화 번호가 변경되었습니다', 'SYSTEM', 'SYSTEM'),
('AUT_I_0004', 'INFO', 'AUT', '이 계정의 휴대전화 번호가 {0} 번호로 바뀌었습니다. 본인이 바꾸지 않았다면 바로 비밀번호를 바꾸고 고객센터에 문의해 주세요.', 'SYSTEM', 'SYSTEM'),
('AUT_I_0005', 'INFO', 'AUT', '휴대전화 번호가 해제되었습니다', 'SYSTEM', 'SYSTEM'),
('AUT_I_0006', 'INFO', 'AUT', '다른 회원이 같은 휴대전화 번호로 인증해 이 계정의 번호가 해제되었습니다. 번호를 다시 인증해 주세요.', 'SYSTEM', 'SYSTEM');

-- [2027-01-01 일정등록·파일 저장 (D-63)]
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000078', 'FILE_STORE', '파일 저장 위치', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000269', 'CG000078', 'LOCAL', '서버 저장소', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000270', 'CG000078', 'R2', 'Cloudflare R2', 2, NULL, 'SYSTEM', 'SYSTEM');
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('COM_E_0009', 'ERROR', 'COM', '파일은 한 번에 10개, 하나에 20MB까지 올릴 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('COM_E_0010', 'ERROR', 'COM', '''{0}'' 파일은 올릴 수 없습니다. 사진(JPG·PNG·WEBP), PDF, 엑셀, 워드, 파워포인트, 한글, 텍스트 파일만 올려 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0011', 'ERROR', 'COM', 'HEIC 사진은 올릴 수 없습니다. JPG로 바꿔서 올려 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0012', 'ERROR', 'COM', '파일을 저장하지 못했습니다. 관리자에게 알려 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0013', 'ERROR', 'COM', '보관 기간(15일)이 지나 내려받을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('COM_E_0014', 'ERROR', 'COM', '파일을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0001', 'ERROR', 'TSK', '이 대화방에 참여 중인 사람만 볼 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0002', 'ERROR', 'TSK', '일정을 찾을 수 없습니다. 취소되었을 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0003', 'ERROR', 'TSK', '운영이 종료된 대화방입니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0004', 'ERROR', 'TSK', '친구가 아니어서 이 대화방에는 일정을 등록하거나 바꿀 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0005', 'ERROR', 'TSK', '마감 일시는 시작 일시와 같거나 뒤여야 합니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0006', 'ERROR', 'TSK', '담당자를 한 명 이상 골라 주세요.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0007', 'ERROR', 'TSK', '참석자와 담당자는 지금 대화방에 있는 사람만 고를 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0008', 'ERROR', 'TSK', '팀을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0009', 'ERROR', 'TSK', '일정을 등록한 사람만 수정하거나 취소할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0010', 'ERROR', 'TSK', '이 일정의 참석자나 담당자만 할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0011', 'ERROR', 'TSK', '지연·미완료는 사유를 골라 주세요.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0012', 'ERROR', 'TSK', '미완료는 상세 사유를 적어 주세요.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0013', 'ERROR', 'TSK', '변경 예정일은 원래 마감보다 뒤여야 합니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0014', 'ERROR', 'TSK', '이미 진행 중입니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0015', 'ERROR', 'TSK', '방장만 팀을 관리할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0016', 'ERROR', 'TSK', '같은 이름의 팀이 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0017', 'ERROR', 'TSK', '팀원을 한 명 이상 고르고 팀장을 한 명 정해 주세요.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0018', 'ERROR', 'TSK', '1:1 대화방에는 팀을 만들 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0001', 'INFO', 'TSK', '새 일정이 등록되었습니다', 'SYSTEM', 'SYSTEM'),
('TSK_I_0002', 'INFO', 'TSK', '일정이 바뀌었습니다', 'SYSTEM', 'SYSTEM'),
('TSK_I_0003', 'INFO', 'TSK', '일정이 취소되었습니다', 'SYSTEM', 'SYSTEM'),
('TSK_I_0004', 'INFO', 'TSK', '{0} · {1} · {2}', 'SYSTEM', 'SYSTEM'),
('TSK_I_0005', 'INFO', 'TSK', '참석이 어렵다는 응답이 왔습니다', 'SYSTEM', 'SYSTEM'),
('TSK_I_0006', 'INFO', 'TSK', '{0}님 · {1}', 'SYSTEM', 'SYSTEM'),
('TSK_I_0007', 'INFO', 'TSK', '{0}님이 ''{1}'' 일정을 수정했습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0008', 'INFO', 'TSK', '{0}님이 ''{1}'' 일정을 취소했습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0009', 'INFO', 'TSK', '{0}님이 ''{1}'' 일정을 {2}(으)로 바꿨습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0010', 'INFO', 'TSK', '''{0}'' 팀을 만들었습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0011', 'INFO', 'TSK', '''{0}'' 팀을 없앴습니다.', 'SYSTEM', 'SYSTEM');

-- 친구·그룹·초대 (2027-01-01, D-64)
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000271', 'CG000044', 'GROUP', '같은 그룹', 6, NULL, 'SYSTEM', 'SYSTEM');
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('MBR_E_0002', 'ERROR', 'MBR', '회원을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0003', 'ERROR', 'MBR', '내 계정입니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0004', 'ERROR', 'MBR', '찾은 지 10분이 지났습니다. 다시 찾아 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0005', 'ERROR', 'MBR', '지금은 친구 요청을 보낼 수 없습니다. {0}부터 보낼 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0006', 'ERROR', 'MBR', '친구 요청은 하루 50건까지 보낼 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0007', 'ERROR', 'MBR', '답을 기다리는 친구 요청이 200건입니다. 보낸 요청을 정리해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0008', 'ERROR', 'MBR', '이미 친구입니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0009', 'ERROR', 'MBR', '이미 친구 요청을 보냈습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0010', 'ERROR', 'MBR', '내가 차단한 회원입니다. 차단을 풀고 요청해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0011', 'ERROR', 'MBR', '이미 처리되었거나 바뀐 내용입니다. 목록을 다시 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0012', 'ERROR', 'MBR', '같은 회원은 24시간에 한 번만 신고할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0013', 'ERROR', 'MBR', '신고는 하루 10건까지 할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0014', 'ERROR', 'MBR', '같은 대화방이나 그룹에 있는 회원에게만 요청할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0015', 'ERROR', 'MBR', '그룹을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0016', 'ERROR', 'MBR', '그룹장과 그룹 관리자만 할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0017', 'ERROR', 'MBR', '그룹장만 할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0018', 'ERROR', 'MBR', '그룹장은 나갈 수 없습니다. 그룹장을 넘기거나 그룹을 삭제해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0019', 'ERROR', 'MBR', '그룹 회원을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0020', 'ERROR', 'MBR', '회원을 한 명 이상, 한 번에 100명까지 골라 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0021', 'ERROR', 'MBR', '초대는 하루 30건까지 만들 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0022', 'ERROR', 'MBR', '취소할 수 있는 초대가 아닙니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0023', 'ERROR', 'MBR', '친구이거나 방금 찾은 회원만 추가할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0002', 'INFO', 'MBR', '{0}님이 친구 요청을 보냈습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0003', 'INFO', 'MBR', '{0}님과 친구가 되었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0004', 'INFO', 'MBR', '그룹 가입 요청이 왔습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0005', 'INFO', 'MBR', '{0}님이 ''{1}'' 그룹에 초대했습니다. 받은 초대에서 수락하면 그룹에 들어갑니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0006', 'INFO', 'MBR', '그룹에서 제외되었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0007', 'INFO', 'MBR', '그룹 역할이 {0}(으)로 바뀌었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0008', 'INFO', 'MBR', '그룹이 삭제되었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0009', 'INFO', 'MBR', '{0}님이 그룹을 나갔습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0010', 'INFO', 'MBR', '[공간다원] {0}님이 공간톡에 초대했습니다. 7일 안에 아래 주소에서 가입해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0011', 'INFO', 'MBR', '{0}님을 ''{1}'' 그룹에 초대했습니다. 수락하면 그룹 회원이 됩니다.', 'SYSTEM', 'SYSTEM');
-- 홈페이지 관리·회원 홈 (2027-01-01, D-65)
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('HOM_E_0002', 'ERROR', 'HOM', '플랫폼을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0003', 'ERROR', 'HOM', '이미 등록된 플랫폼 이름입니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0004', 'ERROR', 'HOM', '이 플랫폼을 쓰는 프로젝트가 {0}개 있어 삭제할 수 없습니다. 홈페이지에서 빼려면 숨김으로 바꿔 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0005', 'ERROR', 'HOM', '{0}은(는) https://로 시작하는 주소로 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0006', 'ERROR', 'HOM', 'Google Play 주소는 https://play.google.com/store/apps/로 시작해야 합니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0007', 'ERROR', 'HOM', '목록이 바뀌었습니다. 다시 불러온 뒤 순서를 저장해 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0008', 'ERROR', 'HOM', '이미지는 PNG·JPG·WEBP 파일로 5MB까지 올릴 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0009', 'ERROR', 'HOM', '이미지가 없습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0010', 'ERROR', 'HOM', '유튜브 영상 주소나 영상 ID를 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0011', 'ERROR', 'HOM', '이 플랫폼에 이미 등록된 영상입니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0012', 'ERROR', 'HOM', '영상을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0013', 'ERROR', 'HOM', '공지를 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0014', 'ERROR', 'HOM', '게시 종료는 게시 시작보다 뒤여야 합니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0015', 'ERROR', 'HOM', '기간은 최대 {0}일까지 조회할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_I_0001', 'INFO', 'HOM', '저장했습니다. 홈페이지에는 5분 안에 반영됩니다.', 'SYSTEM', 'SYSTEM'),
('HOM_I_0002', 'INFO', 'HOM', '삭제했습니다. 홈페이지에는 5분 안에 반영됩니다.', 'SYSTEM', 'SYSTEM'),
('HOM_I_0003', 'INFO', 'HOM', '순서를 저장했습니다. 홈페이지에는 5분 안에 반영됩니다.', 'SYSTEM', 'SYSTEM');

-- 관리자 운영 7-1 (2027-01-01, D-66): 약관 등록·게시, 사이트·키, 인증 관리, 알림 발송 현황 메시지 33건
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('COM_E_0015', 'ERROR', 'COM', '대상을 찾을 수 없습니다. 목록을 다시 불러와 주세요.', 'SYSTEM', 'SYSTEM'),
('COM_E_0016', 'ERROR', 'COM', '기간은 최대 {0}일까지 조회할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_E_0035', 'ERROR', 'AUT', '지금은 로그인이 잠겨 있지 않은 회원입니다.', 'SYSTEM', 'SYSTEM'),
('AUT_I_0007', 'INFO', 'AUT', '로그인 잠금이 해제되었습니다', 'SYSTEM', 'SYSTEM'),
('AUT_I_0008', 'INFO', 'AUT', '관리자가 로그인 잠금을 풀었습니다. 사유: {0}', 'SYSTEM', 'SYSTEM'),
('AUT_I_0009', 'INFO', 'AUT', '관리자가 로그인 기기를 로그아웃했습니다', 'SYSTEM', 'SYSTEM'),
('AUT_I_0010', 'INFO', 'AUT', '로그인 기기 {0}대를 로그아웃했습니다. 사유: {1}', 'SYSTEM', 'SYSTEM'),
('AUT_I_0011', 'INFO', 'AUT', '잠금을 해제하고 회원에게 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('AUT_I_0012', 'INFO', 'AUT', '기기 {0}대를 로그아웃하고 회원에게 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0016', 'ERROR', 'HOM', '워드 파일(docx, 20MB 이하)만 올릴 수 있습니다. 내용이 비어 있지 않은지도 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0017', 'ERROR', 'HOM', '이미 있는 버전입니다. 다른 버전을 입력해 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0018', 'ERROR', 'HOM', '게시한 약관은 바꿀 수 없습니다. 바꾸려면 새 버전을 올려 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0019', 'ERROR', 'HOM', '본문에 게시 전에 정해야 할 글자가 남아 있습니다: {0}. 파일을 고쳐 다시 올려 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0020', 'ERROR', 'HOM', '시행일은 {0} 이후로 정해 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0021', 'ERROR', 'HOM', '게시한 버전({0})보다 높은 버전만 게시할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0022', 'ERROR', 'HOM', '약관 원본 파일을 읽을 수 없습니다. 파일을 다시 올려 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_E_0023', 'ERROR', 'HOM', '저장 폴더에 같은 이름의 파일이 이미 있습니다. 파일을 확인한 뒤 다른 버전으로 올려 주세요.', 'SYSTEM', 'SYSTEM'),
('HOM_I_0004', 'INFO', 'HOM', '초안을 저장했습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_I_0005', 'INFO', 'HOM', '약관을 게시했습니다.', 'SYSTEM', 'SYSTEM'),
('HOM_I_0006', 'INFO', 'HOM', '[약관] {0} 버전 {1} 초안을 올렸습니다', 'SYSTEM', 'SYSTEM'),
('HOM_I_0007', 'INFO', 'HOM', '[약관] {0} 버전 {1}을 게시했습니다', 'SYSTEM', 'SYSTEM'),
('SYS_E_0009', 'ERROR', 'SYS', '사이트를 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0010', 'ERROR', 'SYS', '키를 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0011', 'ERROR', 'SYS', '{0}에 비밀번호나 키, 연락처로 보이는 내용이 있습니다({1}). 비밀값은 키로 등록해 주세요.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0013', 'ERROR', 'SYS', '비밀값을 읽거나 저장할 수 없습니다. 서버의 사이트 키 암호화 설정을 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('SYS_E_0014', 'ERROR', 'SYS', '등록된 비밀값이 없습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_I_0004', 'INFO', 'SYS', '사이트를 저장했습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_I_0005', 'INFO', 'SYS', '사이트와 등록된 키를 삭제했습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_I_0006', 'INFO', 'SYS', '키를 저장했습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_I_0007', 'INFO', 'SYS', '키를 폐기했습니다.', 'SYSTEM', 'SYSTEM'),
('SYS_I_0008', 'INFO', 'SYS', '[사이트 키] {0} 키가 {1}일 안에 만료됩니다', 'SYSTEM', 'SYSTEM'),
('SYS_I_0009', 'INFO', 'SYS', '[사이트 키] {0} 키가 만료되었습니다', 'SYSTEM', 'SYSTEM'),
('SYS_I_0010', 'INFO', 'SYS', '사이트: {0} / 키: {1} / 만료 일시: {2}. 사이트·키 관리에서 새 키로 바꿔 주세요.', 'SYSTEM', 'SYSTEM');

-- 관리자 운영 7-2 (2027-01-01, D-67): 대화방·일정 관리 메시지 29건
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('CHT_E_0001', 'ERROR', 'CHT', '대화방을 찾을 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_E_0002', 'ERROR', 'CHT', '이미 종료된 대화방입니다.', 'SYSTEM', 'SYSTEM'),
('CHT_E_0003', 'ERROR', 'CHT', '1:1 대화방에서는 회원을 내보낼 수 없습니다. 대화방 종료만 할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_E_0004', 'ERROR', 'CHT', '지금 대화방에 있는 회원만 고를 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_E_0005', 'ERROR', 'CHT', '그룹은 한 번에 1개부터 50개까지 고를 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_I_0001', 'INFO', 'CHT', '관리자가 대화방을 종료했습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_I_0002', 'INFO', 'CHT', '{0}님이 관리자에 의해 대화방에서 나갔습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_I_0003', 'INFO', 'CHT', '{0}님이 관리자에 의해 대화방에서 나갔습니다. 새 방장은 {1}님입니다.', 'SYSTEM', 'SYSTEM'),
('CHT_I_0004', 'INFO', 'CHT', '대화방이 종료되었습니다', 'SYSTEM', 'SYSTEM'),
('CHT_I_0005', 'INFO', 'CHT', '''{0}'' 대화방을 관리자가 종료했습니다. 사유: {1}', 'SYSTEM', 'SYSTEM'),
('CHT_I_0006', 'INFO', 'CHT', '관리자가 대화방에서 내보냈습니다', 'SYSTEM', 'SYSTEM'),
('CHT_I_0007', 'INFO', 'CHT', '''{0}'' 대화방에서 나가게 되었습니다. 사유: {1}', 'SYSTEM', 'SYSTEM'),
('CHT_I_0008', 'INFO', 'CHT', '관리자가 공지 대화방을 열었습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_I_0009', 'INFO', 'CHT', '대화방을 종료하고 참여자에게 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('CHT_I_0010', 'INFO', 'CHT', '회원 {0}명을 내보내고 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0019', 'ERROR', 'TSK', '업무는 그룹 대화방과 직원 상담방에만 배정할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0020', 'ERROR', 'TSK', '담당자는 1명부터 50명까지 고를 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0021', 'ERROR', 'TSK', '마감 일시는 지금보다 뒤여야 합니다.', 'SYSTEM', 'SYSTEM'),
('TSK_E_0022', 'ERROR', 'TSK', '지울 수 있는 증빙 파일이 없습니다. 이미 지웠거나 보관 기간이 지났습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0012', 'INFO', 'TSK', '관리자가 업무를 배정했습니다', 'SYSTEM', 'SYSTEM'),
('TSK_I_0013', 'INFO', 'TSK', '관리자가 ''{0}'' 일정의 증빙 파일 {1}개를 삭제했습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0014', 'INFO', 'TSK', '올린 증빙 파일이 삭제되었습니다', 'SYSTEM', 'SYSTEM'),
('TSK_I_0015', 'INFO', 'TSK', '''{0}'' 일정에 올린 파일 {1}개를 관리자가 삭제했습니다. 사유: {2}', 'SYSTEM', 'SYSTEM'),
('TSK_I_0016', 'INFO', 'TSK', '관리자가 ''{0}'' 팀을 정리했습니다. 팀 일정은 대화방 전체 일정으로 남습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0017', 'INFO', 'TSK', '팀이 정리되었습니다', 'SYSTEM', 'SYSTEM'),
('TSK_I_0018', 'INFO', 'TSK', '''{0}'' 대화방의 ''{1}'' 팀을 관리자가 정리했습니다. 사유: {2}', 'SYSTEM', 'SYSTEM'),
('TSK_I_0019', 'INFO', 'TSK', '업무 {0}건을 배정했습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0020', 'INFO', 'TSK', '증빙 파일 {0}개를 삭제하고 올린 회원에게 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('TSK_I_0021', 'INFO', 'TSK', '팀을 정리하고 방장에게 알렸습니다.', 'SYSTEM', 'SYSTEM');

-- 관리자 운영 7-3 (2027-01-01, D-68): 초대·친구·신고 관리 메시지 25건
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('MBR_E_0024', 'ERROR', 'MBR', '{0}까지 친구가 아닌 회원을 그룹에 초대할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0025', 'ERROR', 'MBR', '취소할 수 있는 유효한 초대가 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0026', 'ERROR', 'MBR', '그만큼 오래 기다린 가입 요청이 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0027', 'ERROR', 'MBR', '이미 처리한 신고입니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0028', 'ERROR', 'MBR', '본인이 신고했거나 신고당한 건은 처리할 수 없습니다. 다른 직원 관리자가 처리해야 합니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0029', 'ERROR', 'MBR', '본인의 친구 요청은 제한하거나 해제할 수 없습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0030', 'ERROR', 'MBR', '지금 친구 요청이 제한된 회원이 아닙니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0012', 'INFO', 'MBR', '새 회원 신고가 들어왔습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0013', 'INFO', 'MBR', '보낸 초대가 취소되었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0014', 'INFO', 'MBR', '아직 쓰지 않은 초대 {0}건을 관리자가 취소했습니다. 사유: {1}', 'SYSTEM', 'SYSTEM'),
('MBR_I_0015', 'INFO', 'MBR', '그룹 가입 요청이 취소되었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0016', 'INFO', 'MBR', '''{0}'' 그룹 가입 요청을 관리자가 취소했습니다. 사유: {1}', 'SYSTEM', 'SYSTEM'),
('MBR_I_0017', 'INFO', 'MBR', '답이 없던 그룹 가입 요청 {0}건을 관리자가 취소했습니다. 사유: {1}', 'SYSTEM', 'SYSTEM'),
('MBR_I_0018', 'INFO', 'MBR', '신고 처리 결과를 알려 드립니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0019', 'INFO', 'MBR', '보내 주신 신고를 확인하고 처리했습니다. 알려 주셔서 고맙습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0020', 'INFO', 'MBR', '보내 주신 신고를 확인했지만 운영 기준에 어긋나는 점을 찾지 못했습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0021', 'INFO', 'MBR', '친구 요청이 제한되었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0022', 'INFO', 'MBR', '{0}까지 친구 요청을 보내거나 친구가 아닌 회원을 그룹에 초대할 수 없습니다. 기존 친구와 대화는 그대로 쓸 수 있습니다. 사유: {1}', 'SYSTEM', 'SYSTEM'),
('MBR_I_0023', 'INFO', 'MBR', '친구 요청 제한이 풀렸습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0024', 'INFO', 'MBR', '이제 친구 요청을 다시 보낼 수 있습니다. 사유: {0}', 'SYSTEM', 'SYSTEM'),
('MBR_I_0025', 'INFO', 'MBR', '초대 {0}건을 취소하고 초대한 회원에게 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0026', 'INFO', 'MBR', '가입 요청 {0}건을 취소하고 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0027', 'INFO', 'MBR', '신고를 처리하고 신고한 회원에게 결과를 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0028', 'INFO', 'MBR', '친구 요청을 제한하고 회원에게 알렸습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0029', 'INFO', 'MBR', '제한을 풀고 회원에게 알렸습니다.', 'SYSTEM', 'SYSTEM');

-- 회원 탈퇴 (2027-01-01, D-70) — 탈퇴 이유 코드와 메시지
INSERT INTO TB_COMM_CODE_GRP (CODE_GRP_ID, GRP_CD, GRP_NM, REG_USER_ID, MOD_USER_ID) VALUES
('CG000079', 'WITHDRAW_REASON', '탈퇴 이유', 'SYSTEM', 'SYSTEM');
INSERT INTO TB_COMM_CODE_DTL (CODE_DTL_ID, CODE_GRP_ID, DTL_CD, DTL_NM, SORT_ORD, ATTR1, REG_USER_ID, MOD_USER_ID) VALUES
('CD00000272', 'CG000079', 'LOW_USE', '자주 쓰지 않음', 1, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000273', 'CG000079', 'HARD_USE', '쓰기 불편함', 2, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000274', 'CG000079', 'PRIVACY', '개인정보가 걱정됨', 3, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000275', 'CG000079', 'OTHER_SVC', '다른 서비스를 씀', 4, NULL, 'SYSTEM', 'SYSTEM'),
('CD00000276', 'CG000079', 'ETC', '기타', 5, NULL, 'SYSTEM', 'SYSTEM'),
-- 앱 채널 (2027-01-01, D-72) — 옛 값 APP(CD00000036)은 쓰지 않음
('CD00000277', 'CG000012', 'ANDROID', '안드로이드 앱', 3, 'A', 'SYSTEM', 'SYSTEM'),
('CD00000278', 'CG000012', 'IOS', 'iOS 앱', 4, 'I', 'SYSTEM', 'SYSTEM');
UPDATE TB_COMM_CODE_DTL SET USE_YN = 'N', MOD_USER_ID = 'SYSTEM' WHERE CODE_DTL_ID = 'CD00000036';
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('MBR_E_0031', 'ERROR', 'MBR', '공간다원 직원은 바로 탈퇴할 수 없습니다. 다른 직원 관리자가 일반 회원으로 바꾼 뒤 탈퇴할 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0032', 'ERROR', 'MBR', '''{0}'' 그룹의 그룹장입니다. 그룹장을 넘기거나 그룹을 삭제한 뒤 탈퇴해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0033', 'ERROR', 'MBR', '탈퇴하면 되돌릴 수 없다는 안내를 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0030', 'INFO', 'MBR', '탈퇴한 회원이 대화방에서 나갔습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0031', 'INFO', 'MBR', '탈퇴가 끝났습니다. 그동안 이용해 주셔서 고맙습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0032', 'INFO', 'MBR', '회원 탈퇴를 처리했습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0033', 'INFO', 'MBR', '새 그룹장이 되었습니다', 'SYSTEM', 'SYSTEM'),
('MBR_I_0034', 'INFO', 'MBR', '''{0}'' 그룹의 그룹장이 탈퇴하여 그룹장이 되었습니다.', 'SYSTEM', 'SYSTEM');

-- 운영 도구 (2027-01-01, D-71)
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('SYS_I_0011', 'INFO', 'SYS', '백업에 실패했습니다', 'SYSTEM', 'SYSTEM'),
('SYS_I_0012', 'INFO', 'SYS', '서버 PC에서 backend 폴더의 npm run ops:check 로 확인해 주세요. 내용: {0}', 'SYSTEM', 'SYSTEM');

-- 앱 회원 정보 (2027-01-02, D-72)
INSERT INTO TB_MESSAGE_MASTER (MSG_CD, MSG_LVL_CD, LRG_CD, MSG_CN, REG_USER_ID, MOD_USER_ID) VALUES
('MBR_E_0034', 'ERROR', 'MBR', '사업자등록번호가 올바르지 않습니다. 숫자 10자리를 확인해 주세요.', 'SYSTEM', 'SYSTEM'),
('MBR_E_0035', 'ERROR', 'MBR', '사업자등록증은 사진(PNG·JPG·WEBP)이나 PDF로 10MB까지 올릴 수 있습니다.', 'SYSTEM', 'SYSTEM'),
('MBR_I_0035', 'INFO', 'MBR', '사업자 정보 확인 요청', 'SYSTEM', 'SYSTEM'),
('MBR_I_0036', 'INFO', 'MBR', '{0} 회원이 사업자 정보를 저장했습니다. 확인해 주세요.', 'SYSTEM', 'SYSTEM');

-- 공간톡 심볼 초기 8종 (2026-12-25 이봐요들·모여봐·출발·싫어싫어 추가) (원본: C:\GongGanDaWon_Storage\gonggandawon\Article\Logo → 심볼별 폴더로 복사·가공)
INSERT INTO TB_SYMBOL (SYMBOL_ID, SYMBOL_CD, SYMBOL_NM, SYMBOL_TXT, MEANING_CN, USE_SITU_CN, ALT_TXT, TONE_CD, SAVE_PATH, ORG_FILE_NM, FILE_EXT, SAVE_FILE_NM, WEB_FILE_NM, SORT_ORD, REG_USER_ID, MOD_USER_ID) VALUES
('SY00000001', 'DEFAULT', '대표 심볼', '言', '공간톡', '앱 아이콘·파비콘 후보, 로딩, 완료·축하, 토스트·확인 카드 미니 이미지', '공간톡 심볼', 'NORMAL', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000001', '공간톡_심볼', 'webp', 'SY00000001_ORG.webp', 'SY00000001_WEB.png', 1, 'SYSTEM', 'SYSTEM'),
('SY00000002', 'NO_TALK', '무언', '無言', '대화가 없다', '대화방 목록·메시지·친구·받은 초대 등 대화·관계 데이터가 0건인 빈 목록, 검색 결과 없음', '대화 없음 심볼', 'NORMAL', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000002', '무언', 'png', 'SY00000002_ORG.png', 'SY00000002_WEB.png', 2, 'SYSTEM', 'SYSTEM'),
('SY00000003', 'NO_SCREEN', '무화면', '無畫面', '거래 화면이 없다', '아직 개발되지 않은 화면(준비 중), 없는 주소(404), 허용된 화면이 하나도 없는 메뉴', '화면 없음 심볼', 'NORMAL', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000003', '무화면', 'png', 'SY00000003_ORG.png', 'SY00000003_WEB.png', 3, 'SYSTEM', 'SYSTEM'),
('SY00000004', 'NO_WAY', '안돼', '안돼', '안돼! 경고', '권한 없음(4030), 차단·정지(정지 업체·잠긴 계정·친구 아님), 되돌릴 수 없는 위험 작업 확인', '경고 심볼', 'ALERT', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000004', '않돼', 'png', 'SY00000004_ORG.png', 'SY00000004_WEB.png', 4, 'SYSTEM', 'SYSTEM'),
('SY00000005', 'HEY_ALL', '이봐요들', '이봐요! 들~~', '이봐요들 하며 눈치 보는', '다 같이 봐 주길 바라는 알림·공지, 응답이 없는 대화방에 반응 요청, 확인하지 않은 사람에게 다시 알림', '이봐요들 심볼', 'NORMAL', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000005', '이봐요들', 'png', 'SY00000005_ORG.png', 'SY00000005_WEB.png', 5, 'SYSTEM', 'SYSTEM'),
('SY00000006', 'GATHER', '모여봐', '모여봐아~', '모임 장소 공지 전 모이라는 뜻', '모임·약속 장소를 알리기 전 참석 요청, 팀 일정 참석 확인 요청, 단체 공지 직전 안내', '모여봐 심볼', 'NORMAL', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000006', '모여봐', 'png', 'SY00000006_ORG.png', 'SY00000006_WEB.png', 6, 'SYSTEM', 'SYSTEM'),
('SY00000007', 'DEPART', '출발', '출발~~', '모임·약속 장소로 출발하라는 뜻', '약속·일정 시작 알림, 출발 시각 안내, 배송 출발(수거 완료 후 배송 시작) 안내', '출발 심볼', 'NORMAL', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000007', '출발', 'png', 'SY00000007_ORG.png', 'SY00000007_WEB.png', 7, 'SYSTEM', 'SYSTEM'),
('SY00000008', 'HATE_IT', '싫어싫어', '싫어! 싫어!', '너무너무 싫다는 경고', '거절·불참 응답, 강한 반대·되돌릴 수 없는 작업의 두 번째 경고, 반복된 차단', '싫어싫어 심볼', 'ALERT', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\Symbol\\SY00000008', '싫어싫어', 'png', 'SY00000008_ORG.png', 'SY00000008_WEB.png', 8, 'SYSTEM', 'SYSTEM');

-- 공간다원 플랫폼 초기 데이터 (Google Play 주소는 운영자가 관리자 화면에서 입력) — docs/Design/12 §2
INSERT INTO TB_HOM_PLATFORM (PLATFORM_ID, PLATFORM_NM, ICON_NM, LOGO_SAVE_PATH, SUMMARY_CN, DESC_CN, PLAY_STORE_URL, WEB_URL, SORT_ORD, REG_USER_ID, MOD_USER_ID) VALUES
('HP00000001', '하늘꽃송이', 'ti-flower', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\Logo\\HP00000001', '장례 역경매', '유가족이 장례식장과 장례 방법(무빈소·3일장·4일장)을 입력하면 장례 업체가 역경매로 비용을 제출하고, 유가족이 업체를 선택합니다.', NULL, NULL, 1, 'SYSTEM', 'SYSTEM'),
('HP00000002', '쓸고딱고', 'ti-spray', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\Logo\\HP00000002', '청소 청약', '정기·입주·단기임대숙소·계절 가전 청소를 원하는 일자와 금액으로 올리면 시공사가 청약하고, 별점과 댓글을 보고 확정합니다.', NULL, NULL, 2, 'SYSTEM', 'SYSTEM'),
('HP00000003', '버스탐스', 'ti-bus', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\Logo\\HP00000003', '버스 임대 청약', '출발지·목적지·도착지·일자·출발 시간·일일 임대료를 올리면 버스 기사님이 청약하고 여행을 확정합니다.', NULL, NULL, 3, 'SYSTEM', 'SYSTEM'),
('HP00000004', '온암공간갤러리', 'ti-palette', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\Logo\\HP00000004', '작품 미리 걸기', '알려지지 않은 화가의 작품을 화풍·종류별로 보고, 내 공간 사진에 작품을 미리 걸어 본 뒤 구매합니다. 작은 소품도 살 수 있습니다.', NULL, NULL, 4, 'SYSTEM', 'SYSTEM'),
('HP00000005', '공간톡', 'ti-message-circle', 'C:\\GongGanDaWon_Storage\\gonggandawon\\Platform\\Logo\\HP00000005', '일정·대화 공유', '시·분 단위 일정을 팀·회원·모임 대화방에서 실시간으로 공유하고, 실행 여부와 사진·파일로 확인합니다. 공간다원 회원이면 누구나 쓸 수 있습니다.', NULL, 'https://app.gonggandawon.kr', 5, 'SYSTEM', 'SYSTEM');
-- 플랫폼 운영 데이터 (2026-12-21): 버스탐스 이름·Google Play 주소·로고·QR 저장 파일
--   파일: Platform\Logo\HP00000003\HP00000003_LOGO.png (원본 버스탐스_로고_가로형_Desktop.png), Article\QR_Code\HP00000003_QR.png (원본 버스탐스_회원가입_QR.png)
UPDATE TB_HOM_PLATFORM
   SET PLATFORM_NM = '버스탐스 (BUSTAAMS)',
       PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.bustaams.app&pcampaignid=web_share',
       LOGO_ORG_FILE_NM = '버스탐스_로고_가로형_Desktop', LOGO_FILE_EXT = 'png', LOGO_SAVE_FILE_NM = 'HP00000003_LOGO.png',
       QR_SAVE_PATH = 'C:\\GongGanDaWon_Storage\\gonggandawon\\Article\\QR_Code',
       QR_ORG_FILE_NM = '버스탐스_회원가입_QR', QR_FILE_EXT = 'png', QR_SAVE_FILE_NM = 'HP00000003_QR.png',
       MOD_USER_ID = 'SYSTEM'
 WHERE PLATFORM_ID = 'HP00000003';
-- 플랫폼 운영 데이터 (2026-12-21, D-29): 공간톡 로고 = 공간톡 심볼 (원본 Article\Logo\공간톡_심볼.webp 복사)
UPDATE TB_HOM_PLATFORM
   SET LOGO_ORG_FILE_NM = '공간톡_심볼', LOGO_FILE_EXT = 'webp', LOGO_SAVE_FILE_NM = 'HP00000005_LOGO.webp',
       MOD_USER_ID = 'SYSTEM'
 WHERE PLATFORM_ID = 'HP00000005';
-- 플랫폼 영상 운영 데이터 (2026-12-21): 버스탐스 유튜브 영상 3건 (YOUTUBE_VIDEO_ID = youtu.be/ 뒤 11자)
INSERT INTO TB_HOM_VIDEO (VIDEO_ID, PLATFORM_ID, YOUTUBE_VIDEO_ID, VIDEO_TITLE, DURATION_SEC, SORT_ORD, REG_USER_ID, MOD_USER_ID) VALUES
('HV0000000001', 'HP00000003', 'zIlNniDIbvw', '버스탐스 (안내)', NULL, 1, 'SYSTEM', 'SYSTEM'),
('HV0000000002', 'HP00000003', 'S8XN38SkTWM', '버스탐스 (여행자)', NULL, 2, 'SYSTEM', 'SYSTEM'),
('HV0000000003', 'HP00000003', 'zTO9pPTOfQs', '버스탐스 (버스기사님)', NULL, 3, 'SYSTEM', 'SYSTEM');
-- 미가입자 사전 등록 폐지 (docs/Design/10_AUTH_MEMBER.md §3)
UPDATE TB_COMM_CODE_DTL SET USE_YN = 'N', MOD_USER_ID = 'SYSTEM' WHERE CODE_DTL_ID = 'CD00000001';

-- 약속어 시스템 기본 키워드 (COMPANY_ID NULL) — docs/Design/05_DLV_PARSER.md §4 (W000000027~034: v1.1 추가)
INSERT INTO TB_DLV_KEYWORD (KEYWORD_ID, COMPANY_ID, KEYWORD_TYPE_CD, KEYWORD, MAP_VALUE, REG_USER_ID, MOD_USER_ID) VALUES
('W000000001', NULL, 'SIZE', '대', 'L', 'SYSTEM', 'SYSTEM'),
('W000000002', NULL, 'SIZE', '큰봉', 'L', 'SYSTEM', 'SYSTEM'),
('W000000003', NULL, 'SIZE', 'L', 'L', 'SYSTEM', 'SYSTEM'),
('W000000004', NULL, 'SIZE', '중', 'M', 'SYSTEM', 'SYSTEM'),
('W000000005', NULL, 'SIZE', '중봉', 'M', 'SYSTEM', 'SYSTEM'),
('W000000006', NULL, 'SIZE', 'M', 'M', 'SYSTEM', 'SYSTEM'),
('W000000007', NULL, 'SIZE', '소', 'S', 'SYSTEM', 'SYSTEM'),
('W000000008', NULL, 'SIZE', '작은봉', 'S', 'SYSTEM', 'SYSTEM'),
('W000000009', NULL, 'SIZE', 'S', 'S', 'SYSTEM', 'SYSTEM'),
('W000000010', NULL, 'PRODUCT', '옷', 'CLOTHES', 'SYSTEM', 'SYSTEM'),
('W000000011', NULL, 'PRODUCT', '의류', 'CLOTHES', 'SYSTEM', 'SYSTEM'),
('W000000012', NULL, 'PRODUCT', '신발', 'SHOES', 'SYSTEM', 'SYSTEM'),
('W000000013', NULL, 'PRODUCT', '슈즈', 'SHOES', 'SYSTEM', 'SYSTEM'),
('W000000014', NULL, 'PRODUCT', '구두', 'SHOES', 'SYSTEM', 'SYSTEM'),
('W000000015', NULL, 'PRODUCT', '가방', 'BAG', 'SYSTEM', 'SYSTEM'),
('W000000016', NULL, 'PRODUCT', '잡화', 'ACC', 'SYSTEM', 'SYSTEM'),
('W000000017', NULL, 'PRODUCT', '악세', 'ACC', 'SYSTEM', 'SYSTEM'),
('W000000018', NULL, 'ACTION', '반품', 'RETURN', 'SYSTEM', 'SYSTEM'),
('W000000019', NULL, 'ACTION', '리턴', 'RETURN', 'SYSTEM', 'SYSTEM'),
('W000000020', NULL, 'ACTION', '취소', 'CANCEL', 'SYSTEM', 'SYSTEM'),
('W000000021', NULL, 'ACTION', '캔슬', 'CANCEL', 'SYSTEM', 'SYSTEM'),
('W000000022', NULL, 'TIME', '오늘', 'IMMEDIATE', 'SYSTEM', 'SYSTEM'),
('W000000023', NULL, 'TIME', '지금', 'IMMEDIATE', 'SYSTEM', 'SYSTEM'),
('W000000024', NULL, 'TIME', '바로', 'IMMEDIATE', 'SYSTEM', 'SYSTEM'),
('W000000025', NULL, 'TIME', '내일', '+1D', 'SYSTEM', 'SYSTEM'),
('W000000026', NULL, 'TIME', '모레', '+2D', 'SYSTEM', 'SYSTEM'),
('W000000027', NULL, 'PRODUCT', '여성의류', 'WOMEN', 'SYSTEM', 'SYSTEM'),
('W000000028', NULL, 'PRODUCT', '여성', 'WOMEN', 'SYSTEM', 'SYSTEM'),
('W000000029', NULL, 'PRODUCT', '남성의류', 'MEN', 'SYSTEM', 'SYSTEM'),
('W000000030', NULL, 'PRODUCT', '남성', 'MEN', 'SYSTEM', 'SYSTEM'),
('W000000031', NULL, 'PRODUCT', '아동복', 'KIDS', 'SYSTEM', 'SYSTEM'),
('W000000032', NULL, 'PRODUCT', '아동', 'KIDS', 'SYSTEM', 'SYSTEM'),
('W000000033', NULL, 'PRODUCT', '키즈', 'KIDS', 'SYSTEM', 'SYSTEM'),
('W000000034', NULL, 'ACTION', '배송', 'DELIVERY', 'SYSTEM', 'SYSTEM'),
('W000000035', NULL, 'ACTION', '매입', 'PURCHASE', 'SYSTEM', 'SYSTEM'),
('W000000036', NULL, 'ACTION', '사입', 'PURCHASE', 'SYSTEM', 'SYSTEM'),
('W000000037', NULL, 'ACTION', '조회', 'INQUIRY', 'SYSTEM', 'SYSTEM');

-- =====================================================================
-- 초기 데이터 (프로그램 등록부) — docs/Program/PROGRAM_LIST.md 와 동일하게 유지
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, REG_USER_ID, MOD_USER_ID) VALUES
('A_Dawon_MBR_GRP_LST_010000', 'FE', '회원 그룹 목록',                    'ANDROID', 'MBR', 'GRP', 'LST', '010000', NULL,                     '/android/dawon/mbr/grp/lst/010000',     'docs/App/Dawon/android/A_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md',                  'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_GRP_LST_010000', 'BE', '회원 그룹 목록',                    'ANDROID', 'MBR', 'GRP', 'LST', '010000', NULL,                     '/api/android/dawon/mbr/grp/lst/010000', 'docs/App/Dawon/android/A_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md',                  'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_GRP_REG_010100', 'FE', '회원 및 그룹 등록',                 'ANDROID', 'MBR', 'GRP', 'REG', '010100', 'A_Dawon_MBR_GRP_LST_010000', '/android/dawon/mbr/grp/reg/010100',     'docs/App/Dawon/android/A_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md',               'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_GRP_REG_010100', 'BE', '회원 및 그룹 등록',                 'ANDROID', 'MBR', 'GRP', 'REG', '010100', 'A_Dawon_MBR_GRP_LST_010000', '/api/android/dawon/mbr/grp/reg/010100', 'docs/App/Dawon/android/A_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md',               'SYSTEM', 'SYSTEM'),
('A_Dawon_CHT_ROM_LST_010000', 'FE', '대화방 목록',                       'ANDROID', 'CHT', 'ROM', 'LST', '010000', NULL,                     '/android/dawon/cht/rom/lst/010000',     'docs/App/Dawon/android/A_Dawon_CHT_ROM_LST_010000 (대화방 목록).md',                     'SYSTEM', 'SYSTEM'),
('A_Dawon_CHT_ROM_LST_010000', 'BE', '대화방 목록',                       'ANDROID', 'CHT', 'ROM', 'LST', '010000', NULL,                     '/api/android/dawon/cht/rom/lst/010000', 'docs/App/Dawon/android/A_Dawon_CHT_ROM_LST_010000 (대화방 목록).md',                     'SYSTEM', 'SYSTEM'),
('A_Dawon_CHT_ROM_REG_010100', 'FE', '1대1 및 N대N 대화방 개설',          'ANDROID', 'CHT', 'ROM', 'REG', '010100', 'A_Dawon_CHT_ROM_LST_010000', '/android/dawon/cht/rom/reg/010100',     'docs/App/Dawon/android/A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md',        'SYSTEM', 'SYSTEM'),
('A_Dawon_CHT_ROM_REG_010100', 'BE', '1대1 및 N대N 대화방 개설',          'ANDROID', 'CHT', 'ROM', 'REG', '010100', 'A_Dawon_CHT_ROM_LST_010000', '/api/android/dawon/cht/rom/reg/010100', 'docs/App/Dawon/android/A_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md',        'SYSTEM', 'SYSTEM'),
('A_Dawon_CHT_ROM_DTL_020000', 'FE', '실시간 대화방 메인',                'ANDROID', 'CHT', 'ROM', 'DTL', '020000', NULL,                     '/android/dawon/cht/rom/dtl/020000',     'docs/App/Dawon/android/A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md',              'SYSTEM', 'SYSTEM'),
('A_Dawon_CHT_ROM_DTL_020000', 'BE', '실시간 대화방 메인',                'ANDROID', 'CHT', 'ROM', 'DTL', '020000', NULL,                     '/api/android/dawon/cht/rom/dtl/020000', 'docs/App/Dawon/android/A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md',              'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_SHR_REG_010000', 'FE', '일정·약속·업무 공유 등록',          'ANDROID', 'TSK', 'SHR', 'REG', '010000', NULL,                     '/android/dawon/tsk/shr/reg/010000',     'docs/App/Dawon/android/A_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md',        'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_SHR_REG_010000', 'BE', '일정·약속·업무 공유 등록',          'ANDROID', 'TSK', 'SHR', 'REG', '010000', NULL,                     '/api/android/dawon/tsk/shr/reg/010000', 'docs/App/Dawon/android/A_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md',        'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_STS_REG_010200', 'FE', '완료·지연·미완료 사유 및 증빙 등록', 'ANDROID', 'TSK', 'STS', 'REG', '010200', 'A_Dawon_TSK_SHR_REG_010000', '/android/dawon/tsk/sts/reg/010200',     'docs/App/Dawon/android/A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md', 'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_STS_REG_010200', 'BE', '완료·지연·미완료 사유 및 증빙 등록', 'ANDROID', 'TSK', 'STS', 'REG', '010200', 'A_Dawon_TSK_SHR_REG_010000', '/api/android/dawon/tsk/sts/reg/010200', 'docs/App/Dawon/android/A_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md', 'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_STS_DSH_020000', 'FE', '대화방 실시간 현황 대시보드',       'ANDROID', 'TSK', 'STS', 'DSH', '020000', NULL,                     '/android/dawon/tsk/sts/dsh/020000',     'docs/App/Dawon/android/A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md',     'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_STS_DSH_020000', 'BE', '대화방 실시간 현황 대시보드',       'ANDROID', 'TSK', 'STS', 'DSH', '020000', NULL,                     '/api/android/dawon/tsk/sts/dsh/020000', 'docs/App/Dawon/android/A_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md',     'SYSTEM', 'SYSTEM');

-- =====================================================================
-- WEB 프로그램 등록부 (일반 사용자 Root 01~50 / 관리자 Root 51~99) — 2026-12-20 추가
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, REG_USER_ID, MOD_USER_ID) VALUES
('W_Dawon_MBR_GRP_LST_010000', 'FE', '회원 그룹 목록', 'WEB', 'USER', 'MBR', 'GRP', 'LST', '010000', NULL, '/web/dawon/mbr/grp/lst/010000', 'docs/Web/Dawon/W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_GRP_LST_010000', 'BE', '회원 그룹 목록', 'WEB', 'USER', 'MBR', 'GRP', 'LST', '010000', NULL, '/api/web/dawon/mbr/grp/lst/010000', 'docs/Web/Dawon/W_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_GRP_REG_010100', 'FE', '회원 및 그룹 등록', 'WEB', 'USER', 'MBR', 'GRP', 'REG', '010100', 'W_Dawon_MBR_GRP_LST_010000', '/web/dawon/mbr/grp/reg/010100', 'docs/Web/Dawon/W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_GRP_REG_010100', 'BE', '회원 및 그룹 등록', 'WEB', 'USER', 'MBR', 'GRP', 'REG', '010100', 'W_Dawon_MBR_GRP_LST_010000', '/api/web/dawon/mbr/grp/reg/010100', 'docs/Web/Dawon/W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_LST_010000', 'FE', '대화방 목록', 'WEB', 'USER', 'CHT', 'ROM', 'LST', '010000', NULL, '/web/dawon/cht/rom/lst/010000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_LST_010000', 'BE', '대화방 목록', 'WEB', 'USER', 'CHT', 'ROM', 'LST', '010000', NULL, '/api/web/dawon/cht/rom/lst/010000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_REG_010100', 'FE', '1대1 및 N대N 대화방 개설', 'WEB', 'USER', 'CHT', 'ROM', 'REG', '010100', 'W_Dawon_CHT_ROM_LST_010000', '/web/dawon/cht/rom/reg/010100', 'docs/Web/Dawon/W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_REG_010100', 'BE', '1대1 및 N대N 대화방 개설', 'WEB', 'USER', 'CHT', 'ROM', 'REG', '010100', 'W_Dawon_CHT_ROM_LST_010000', '/api/web/dawon/cht/rom/reg/010100', 'docs/Web/Dawon/W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_DTL_020000', 'FE', '실시간 대화방 메인', 'WEB', 'USER', 'CHT', 'ROM', 'DTL', '020000', NULL, '/web/dawon/cht/rom/dtl/020000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_DTL_020000', 'BE', '실시간 대화방 메인', 'WEB', 'USER', 'CHT', 'ROM', 'DTL', '020000', NULL, '/api/web/dawon/cht/rom/dtl/020000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_SHR_REG_010000', 'FE', '일정·약속·업무 공유 등록', 'WEB', 'USER', 'TSK', 'SHR', 'REG', '010000', NULL, '/web/dawon/tsk/shr/reg/010000', 'docs/Web/Dawon/W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_SHR_REG_010000', 'BE', '일정·약속·업무 공유 등록', 'WEB', 'USER', 'TSK', 'SHR', 'REG', '010000', NULL, '/api/web/dawon/tsk/shr/reg/010000', 'docs/Web/Dawon/W_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_REG_010200', 'FE', '완료·지연·미완료 사유 및 증빙 등록', 'WEB', 'USER', 'TSK', 'STS', 'REG', '010200', 'W_Dawon_TSK_SHR_REG_010000', '/web/dawon/tsk/sts/reg/010200', 'docs/Web/Dawon/W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_REG_010200', 'BE', '완료·지연·미완료 사유 및 증빙 등록', 'WEB', 'USER', 'TSK', 'STS', 'REG', '010200', 'W_Dawon_TSK_SHR_REG_010000', '/api/web/dawon/tsk/sts/reg/010200', 'docs/Web/Dawon/W_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_DSH_020000', 'FE', '대화방 실시간 현황 대시보드', 'WEB', 'USER', 'TSK', 'STS', 'DSH', '020000', NULL, '/web/dawon/tsk/sts/dsh/020000', 'docs/Web/Dawon/W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_DSH_020000', 'BE', '대화방 실시간 현황 대시보드', 'WEB', 'USER', 'TSK', 'STS', 'DSH', '020000', NULL, '/api/web/dawon/tsk/sts/dsh/020000', 'docs/Web/Dawon/W_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_GRP_LST_510000', 'FE', '전체 그룹·회원 관리 목록', 'WEB', 'ADMIN', 'MBR', 'GRP', 'LST', '510000', NULL, '/web/admin/dawon/mbr/grp/lst/510000', 'docs/Web/Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_GRP_LST_510000', 'BE', '전체 그룹·회원 관리 목록', 'WEB', 'ADMIN', 'MBR', 'GRP', 'LST', '510000', NULL, '/api/web/admin/dawon/mbr/grp/lst/510000', 'docs/Web/Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_GRP_REG_510100', 'FE', '회원·그룹 대리 및 일괄 등록', 'WEB', 'ADMIN', 'MBR', 'GRP', 'REG', '510100', 'W_Dawon_MBR_GRP_LST_510000', '/web/admin/dawon/mbr/grp/reg/510100', 'docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_GRP_REG_510100', 'BE', '회원·그룹 대리 및 일괄 등록', 'WEB', 'ADMIN', 'MBR', 'GRP', 'REG', '510100', 'W_Dawon_MBR_GRP_LST_510000', '/api/web/admin/dawon/mbr/grp/reg/510100', 'docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_LST_510000', 'FE', '전체 대화방 목록', 'WEB', 'ADMIN', 'CHT', 'ROM', 'LST', '510000', NULL, '/web/admin/dawon/cht/rom/lst/510000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_LST_510000', 'BE', '전체 대화방 목록', 'WEB', 'ADMIN', 'CHT', 'ROM', 'LST', '510000', NULL, '/api/web/admin/dawon/cht/rom/lst/510000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_REG_510100', 'FE', '그룹 공지 대화방 일괄 개설', 'WEB', 'ADMIN', 'CHT', 'ROM', 'REG', '510100', 'W_Dawon_CHT_ROM_LST_510000', '/web/admin/dawon/cht/rom/reg/510100', 'docs/Web/Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_REG_510100', 'BE', '그룹 공지 대화방 일괄 개설', 'WEB', 'ADMIN', 'CHT', 'ROM', 'REG', '510100', 'W_Dawon_CHT_ROM_LST_510000', '/api/web/admin/dawon/cht/rom/reg/510100', 'docs/Web/Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_DTL_520000', 'FE', '대화방 운영 관리', 'WEB', 'ADMIN', 'CHT', 'ROM', 'DTL', '520000', NULL, '/web/admin/dawon/cht/rom/dtl/520000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_CHT_ROM_DTL_520000', 'BE', '대화방 운영 관리', 'WEB', 'ADMIN', 'CHT', 'ROM', 'DTL', '520000', NULL, '/api/web/admin/dawon/cht/rom/dtl/520000', 'docs/Web/Dawon/W_Dawon_CHT_ROM_DTL_520000 (대화방 운영 관리).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_SHR_REG_510000', 'FE', '관리자 업무 배정 등록', 'WEB', 'ADMIN', 'TSK', 'SHR', 'REG', '510000', NULL, '/web/admin/dawon/tsk/shr/reg/510000', 'docs/Web/Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_SHR_REG_510000', 'BE', '관리자 업무 배정 등록', 'WEB', 'ADMIN', 'TSK', 'SHR', 'REG', '510000', NULL, '/api/web/admin/dawon/tsk/shr/reg/510000', 'docs/Web/Dawon/W_Dawon_TSK_SHR_REG_510000 (관리자 업무 배정 등록).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_REG_510200', 'FE', '업무 상태 이력·증빙 관리', 'WEB', 'ADMIN', 'TSK', 'STS', 'REG', '510200', 'W_Dawon_TSK_SHR_REG_510000', '/web/admin/dawon/tsk/sts/reg/510200', 'docs/Web/Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_REG_510200', 'BE', '업무 상태 이력·증빙 관리', 'WEB', 'ADMIN', 'TSK', 'STS', 'REG', '510200', 'W_Dawon_TSK_SHR_REG_510000', '/api/web/admin/dawon/tsk/sts/reg/510200', 'docs/Web/Dawon/W_Dawon_TSK_STS_REG_510200 (업무 상태 이력·증빙 관리).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_DSH_520000', 'FE', '전체 업무 현황 대시보드', 'WEB', 'ADMIN', 'TSK', 'STS', 'DSH', '520000', NULL, '/web/admin/dawon/tsk/sts/dsh/520000', 'docs/Web/Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_STS_DSH_520000', 'BE', '전체 업무 현황 대시보드', 'WEB', 'ADMIN', 'TSK', 'STS', 'DSH', '520000', NULL, '/api/web/admin/dawon/tsk/sts/dsh/520000', 'docs/Web/Dawon/W_Dawon_TSK_STS_DSH_520000 (전체 업무 현황 대시보드).md', 'SYSTEM', 'SYSTEM');

-- =====================================================================
-- 2026-12-20 확장 프로그램 등록부 (APP 14 × 3벌 = 42개, 84행) — 거래별 MD 작성 완료, 상태 ACTIVE
-- DOC_PATH = 실제 거래별 MD 경로. (PGM_STS_CD = PLANNED는 이후 채번만 하고 MD가 없는 ID에 사용)
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('A_Dawon_DLV_PRT_LST_010000', 'FE', '거래처 목록', 'ANDROID', 'USER', 'DLV', 'PRT', 'LST', '010000', NULL, '/android/dawon/dlv/prt/lst/010000', 'docs/App/Dawon/android/A_Dawon_DLV_PRT_LST_010000 (거래처 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_PRT_LST_010000', 'BE', '거래처 목록', 'ANDROID', 'USER', 'DLV', 'PRT', 'LST', '010000', NULL, '/api/android/dawon/dlv/prt/lst/010000', 'docs/App/Dawon/android/A_Dawon_DLV_PRT_LST_010000 (거래처 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_LST_010000', 'FE', '거래처 목록', 'WEB', 'USER', 'DLV', 'PRT', 'LST', '010000', NULL, '/web/dawon/dlv/prt/lst/010000', 'docs/Web/Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_LST_010000', 'BE', '거래처 목록', 'WEB', 'USER', 'DLV', 'PRT', 'LST', '010000', NULL, '/api/web/dawon/dlv/prt/lst/010000', 'docs/Web/Dawon/W_Dawon_DLV_PRT_LST_010000 (거래처 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_LST_510000', 'FE', '전체 거래처 조회', 'WEB', 'ADMIN', 'DLV', 'PRT', 'LST', '510000', NULL, '/web/admin/dawon/dlv/prt/lst/510000', 'docs/Web/Dawon/W_Dawon_DLV_PRT_LST_510000 (전체 거래처 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_LST_510000', 'BE', '전체 거래처 조회', 'WEB', 'ADMIN', 'DLV', 'PRT', 'LST', '510000', NULL, '/api/web/admin/dawon/dlv/prt/lst/510000', 'docs/Web/Dawon/W_Dawon_DLV_PRT_LST_510000 (전체 거래처 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_PRT_REG_010100', 'FE', '거래처 등록', 'ANDROID', 'USER', 'DLV', 'PRT', 'REG', '010100', 'A_Dawon_DLV_PRT_LST_010000', '/android/dawon/dlv/prt/reg/010100', 'docs/App/Dawon/android/A_Dawon_DLV_PRT_REG_010100 (거래처 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_PRT_REG_010100', 'BE', '거래처 등록', 'ANDROID', 'USER', 'DLV', 'PRT', 'REG', '010100', 'A_Dawon_DLV_PRT_LST_010000', '/api/android/dawon/dlv/prt/reg/010100', 'docs/App/Dawon/android/A_Dawon_DLV_PRT_REG_010100 (거래처 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_REG_010100', 'FE', '거래처 등록', 'WEB', 'USER', 'DLV', 'PRT', 'REG', '010100', 'W_Dawon_DLV_PRT_LST_010000', '/web/dawon/dlv/prt/reg/010100', 'docs/Web/Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_REG_010100', 'BE', '거래처 등록', 'WEB', 'USER', 'DLV', 'PRT', 'REG', '010100', 'W_Dawon_DLV_PRT_LST_010000', '/api/web/dawon/dlv/prt/reg/010100', 'docs/Web/Dawon/W_Dawon_DLV_PRT_REG_010100 (거래처 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_REG_510100', 'FE', '거래처 정보 정정', 'WEB', 'ADMIN', 'DLV', 'PRT', 'REG', '510100', 'W_Dawon_DLV_PRT_LST_510000', '/web/admin/dawon/dlv/prt/reg/510100', 'docs/Web/Dawon/W_Dawon_DLV_PRT_REG_510100 (거래처 정보 정정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_PRT_REG_510100', 'BE', '거래처 정보 정정', 'WEB', 'ADMIN', 'DLV', 'PRT', 'REG', '510100', 'W_Dawon_DLV_PRT_LST_510000', '/api/web/admin/dawon/dlv/prt/reg/510100', 'docs/Web/Dawon/W_Dawon_DLV_PRT_REG_510100 (거래처 정보 정정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_DRV_LST_020000', 'FE', '기사 목록', 'ANDROID', 'USER', 'DLV', 'DRV', 'LST', '020000', NULL, '/android/dawon/dlv/drv/lst/020000', 'docs/App/Dawon/android/A_Dawon_DLV_DRV_LST_020000 (기사 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_DRV_LST_020000', 'BE', '기사 목록', 'ANDROID', 'USER', 'DLV', 'DRV', 'LST', '020000', NULL, '/api/android/dawon/dlv/drv/lst/020000', 'docs/App/Dawon/android/A_Dawon_DLV_DRV_LST_020000 (기사 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_LST_020000', 'FE', '기사 목록', 'WEB', 'USER', 'DLV', 'DRV', 'LST', '020000', NULL, '/web/dawon/dlv/drv/lst/020000', 'docs/Web/Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_LST_020000', 'BE', '기사 목록', 'WEB', 'USER', 'DLV', 'DRV', 'LST', '020000', NULL, '/api/web/dawon/dlv/drv/lst/020000', 'docs/Web/Dawon/W_Dawon_DLV_DRV_LST_020000 (기사 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_LST_520000', 'FE', '전체 기사 조회', 'WEB', 'ADMIN', 'DLV', 'DRV', 'LST', '520000', NULL, '/web/admin/dawon/dlv/drv/lst/520000', 'docs/Web/Dawon/W_Dawon_DLV_DRV_LST_520000 (전체 기사 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_LST_520000', 'BE', '전체 기사 조회', 'WEB', 'ADMIN', 'DLV', 'DRV', 'LST', '520000', NULL, '/api/web/admin/dawon/dlv/drv/lst/520000', 'docs/Web/Dawon/W_Dawon_DLV_DRV_LST_520000 (전체 기사 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_DRV_REG_020100', 'FE', '기사 등록', 'ANDROID', 'USER', 'DLV', 'DRV', 'REG', '020100', 'A_Dawon_DLV_DRV_LST_020000', '/android/dawon/dlv/drv/reg/020100', 'docs/App/Dawon/android/A_Dawon_DLV_DRV_REG_020100 (기사 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_DRV_REG_020100', 'BE', '기사 등록', 'ANDROID', 'USER', 'DLV', 'DRV', 'REG', '020100', 'A_Dawon_DLV_DRV_LST_020000', '/api/android/dawon/dlv/drv/reg/020100', 'docs/App/Dawon/android/A_Dawon_DLV_DRV_REG_020100 (기사 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_REG_020100', 'FE', '기사 등록', 'WEB', 'USER', 'DLV', 'DRV', 'REG', '020100', 'W_Dawon_DLV_DRV_LST_020000', '/web/dawon/dlv/drv/reg/020100', 'docs/Web/Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_REG_020100', 'BE', '기사 등록', 'WEB', 'USER', 'DLV', 'DRV', 'REG', '020100', 'W_Dawon_DLV_DRV_LST_020000', '/api/web/dawon/dlv/drv/reg/020100', 'docs/Web/Dawon/W_Dawon_DLV_DRV_REG_020100 (기사 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_REG_520100', 'FE', '기사 소속·상태 정정', 'WEB', 'ADMIN', 'DLV', 'DRV', 'REG', '520100', 'W_Dawon_DLV_DRV_LST_520000', '/web/admin/dawon/dlv/drv/reg/520100', 'docs/Web/Dawon/W_Dawon_DLV_DRV_REG_520100 (기사 소속·상태 정정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_DRV_REG_520100', 'BE', '기사 소속·상태 정정', 'WEB', 'ADMIN', 'DLV', 'DRV', 'REG', '520100', 'W_Dawon_DLV_DRV_LST_520000', '/api/web/admin/dawon/dlv/drv/reg/520100', 'docs/Web/Dawon/W_Dawon_DLV_DRV_REG_520100 (기사 소속·상태 정정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_REQ_LST_030000', 'FE', '배송 요청 통합 목록', 'ANDROID', 'USER', 'DLV', 'REQ', 'LST', '030000', NULL, '/android/dawon/dlv/req/lst/030000', 'docs/App/Dawon/android/A_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_REQ_LST_030000', 'BE', '배송 요청 통합 목록', 'ANDROID', 'USER', 'DLV', 'REQ', 'LST', '030000', NULL, '/api/android/dawon/dlv/req/lst/030000', 'docs/App/Dawon/android/A_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_LST_030000', 'FE', '배송 요청 통합 목록', 'WEB', 'USER', 'DLV', 'REQ', 'LST', '030000', NULL, '/web/dawon/dlv/req/lst/030000', 'docs/Web/Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_LST_030000', 'BE', '배송 요청 통합 목록', 'WEB', 'USER', 'DLV', 'REQ', 'LST', '030000', NULL, '/api/web/dawon/dlv/req/lst/030000', 'docs/Web/Dawon/W_Dawon_DLV_REQ_LST_030000 (배송 요청 통합 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_LST_530000', 'FE', '전체 배송 요청 조회', 'WEB', 'ADMIN', 'DLV', 'REQ', 'LST', '530000', NULL, '/web/admin/dawon/dlv/req/lst/530000', 'docs/Web/Dawon/W_Dawon_DLV_REQ_LST_530000 (전체 배송 요청 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_LST_530000', 'BE', '전체 배송 요청 조회', 'WEB', 'ADMIN', 'DLV', 'REQ', 'LST', '530000', NULL, '/api/web/admin/dawon/dlv/req/lst/530000', 'docs/Web/Dawon/W_Dawon_DLV_REQ_LST_530000 (전체 배송 요청 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_REQ_REG_030100', 'FE', '배송·반품 요청 등록', 'ANDROID', 'USER', 'DLV', 'REQ', 'REG', '030100', 'A_Dawon_DLV_REQ_LST_030000', '/android/dawon/dlv/req/reg/030100', 'docs/App/Dawon/android/A_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_REQ_REG_030100', 'BE', '배송·반품 요청 등록', 'ANDROID', 'USER', 'DLV', 'REQ', 'REG', '030100', 'A_Dawon_DLV_REQ_LST_030000', '/api/android/dawon/dlv/req/reg/030100', 'docs/App/Dawon/android/A_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_REG_030100', 'FE', '배송·반품 요청 등록', 'WEB', 'USER', 'DLV', 'REQ', 'REG', '030100', 'W_Dawon_DLV_REQ_LST_030000', '/web/dawon/dlv/req/reg/030100', 'docs/Web/Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_REG_030100', 'BE', '배송·반품 요청 등록', 'WEB', 'USER', 'DLV', 'REQ', 'REG', '030100', 'W_Dawon_DLV_REQ_LST_030000', '/api/web/dawon/dlv/req/reg/030100', 'docs/Web/Dawon/W_Dawon_DLV_REQ_REG_030100 (배송·반품 요청 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_REG_530100', 'FE', '배송 요청 장애 대응 대리 등록', 'WEB', 'ADMIN', 'DLV', 'REQ', 'REG', '530100', 'W_Dawon_DLV_REQ_LST_530000', '/web/admin/dawon/dlv/req/reg/530100', 'docs/Web/Dawon/W_Dawon_DLV_REQ_REG_530100 (배송 요청 장애 대응 대리 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_REG_530100', 'BE', '배송 요청 장애 대응 대리 등록', 'WEB', 'ADMIN', 'DLV', 'REQ', 'REG', '530100', 'W_Dawon_DLV_REQ_LST_530000', '/api/web/admin/dawon/dlv/req/reg/530100', 'docs/Web/Dawon/W_Dawon_DLV_REQ_REG_530100 (배송 요청 장애 대응 대리 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_REQ_DTL_030200', 'FE', '배송 요청 상세·취소', 'ANDROID', 'USER', 'DLV', 'REQ', 'DTL', '030200', 'A_Dawon_DLV_REQ_LST_030000', '/android/dawon/dlv/req/dtl/030200', 'docs/App/Dawon/android/A_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_REQ_DTL_030200', 'BE', '배송 요청 상세·취소', 'ANDROID', 'USER', 'DLV', 'REQ', 'DTL', '030200', 'A_Dawon_DLV_REQ_LST_030000', '/api/android/dawon/dlv/req/dtl/030200', 'docs/App/Dawon/android/A_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_DTL_030200', 'FE', '배송 요청 상세·취소', 'WEB', 'USER', 'DLV', 'REQ', 'DTL', '030200', 'W_Dawon_DLV_REQ_LST_030000', '/web/dawon/dlv/req/dtl/030200', 'docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_DTL_030200', 'BE', '배송 요청 상세·취소', 'WEB', 'USER', 'DLV', 'REQ', 'DTL', '030200', 'W_Dawon_DLV_REQ_LST_030000', '/api/web/dawon/dlv/req/dtl/030200', 'docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_030200 (배송 요청 상세·취소).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_DTL_530200', 'FE', '배송 요청 이력·강제 취소', 'WEB', 'ADMIN', 'DLV', 'REQ', 'DTL', '530200', 'W_Dawon_DLV_REQ_LST_530000', '/web/admin/dawon/dlv/req/dtl/530200', 'docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_530200 (배송 요청 이력·강제 취소).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_REQ_DTL_530200', 'BE', '배송 요청 이력·강제 취소', 'WEB', 'ADMIN', 'DLV', 'REQ', 'DTL', '530200', 'W_Dawon_DLV_REQ_LST_530000', '/api/web/admin/dawon/dlv/req/dtl/530200', 'docs/Web/Dawon/W_Dawon_DLV_REQ_DTL_530200 (배송 요청 이력·강제 취소).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_GRP_MNG_040000', 'FE', '배송 묶음 조정·기사 배정', 'ANDROID', 'USER', 'DLV', 'GRP', 'MNG', '040000', NULL, '/android/dawon/dlv/grp/mng/040000', 'docs/App/Dawon/android/A_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_GRP_MNG_040000', 'BE', '배송 묶음 조정·기사 배정', 'ANDROID', 'USER', 'DLV', 'GRP', 'MNG', '040000', NULL, '/api/android/dawon/dlv/grp/mng/040000', 'docs/App/Dawon/android/A_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_GRP_MNG_040000', 'FE', '배송 묶음 조정·기사 배정', 'WEB', 'USER', 'DLV', 'GRP', 'MNG', '040000', NULL, '/web/dawon/dlv/grp/mng/040000', 'docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_GRP_MNG_040000', 'BE', '배송 묶음 조정·기사 배정', 'WEB', 'USER', 'DLV', 'GRP', 'MNG', '040000', NULL, '/api/web/dawon/dlv/grp/mng/040000', 'docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_040000 (배송 묶음 조정·기사 배정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_GRP_MNG_540000', 'FE', '전체 묶음·배차 현황', 'WEB', 'ADMIN', 'DLV', 'GRP', 'MNG', '540000', NULL, '/web/admin/dawon/dlv/grp/mng/540000', 'docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_540000 (전체 묶음·배차 현황).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_GRP_MNG_540000', 'BE', '전체 묶음·배차 현황', 'WEB', 'ADMIN', 'DLV', 'GRP', 'MNG', '540000', NULL, '/api/web/admin/dawon/dlv/grp/mng/540000', 'docs/Web/Dawon/W_Dawon_DLV_GRP_MNG_540000 (전체 묶음·배차 현황).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_STS_DSH_050000', 'FE', '당일 실시간 배송 현황', 'ANDROID', 'USER', 'DLV', 'STS', 'DSH', '050000', NULL, '/android/dawon/dlv/sts/dsh/050000', 'docs/App/Dawon/android/A_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_STS_DSH_050000', 'BE', '당일 실시간 배송 현황', 'ANDROID', 'USER', 'DLV', 'STS', 'DSH', '050000', NULL, '/api/android/dawon/dlv/sts/dsh/050000', 'docs/App/Dawon/android/A_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_STS_DSH_050000', 'FE', '당일 실시간 배송 현황', 'WEB', 'USER', 'DLV', 'STS', 'DSH', '050000', NULL, '/web/dawon/dlv/sts/dsh/050000', 'docs/Web/Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_STS_DSH_050000', 'BE', '당일 실시간 배송 현황', 'WEB', 'USER', 'DLV', 'STS', 'DSH', '050000', NULL, '/api/web/dawon/dlv/sts/dsh/050000', 'docs/Web/Dawon/W_Dawon_DLV_STS_DSH_050000 (당일 실시간 배송 현황).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_STS_DSH_550000', 'FE', '전체 업체 배송 현황 대시보드', 'WEB', 'ADMIN', 'DLV', 'STS', 'DSH', '550000', NULL, '/web/admin/dawon/dlv/sts/dsh/550000', 'docs/Web/Dawon/W_Dawon_DLV_STS_DSH_550000 (전체 업체 배송 현황 대시보드).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_STS_DSH_550000', 'BE', '전체 업체 배송 현황 대시보드', 'WEB', 'ADMIN', 'DLV', 'STS', 'DSH', '550000', NULL, '/api/web/admin/dawon/dlv/sts/dsh/550000', 'docs/Web/Dawon/W_Dawon_DLV_STS_DSH_550000 (전체 업체 배송 현황 대시보드).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_WRK_LST_060000', 'FE', '기사 배차 목록', 'ANDROID', 'USER', 'DLV', 'WRK', 'LST', '060000', NULL, '/android/dawon/dlv/wrk/lst/060000', 'docs/App/Dawon/android/A_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_WRK_LST_060000', 'BE', '기사 배차 목록', 'ANDROID', 'USER', 'DLV', 'WRK', 'LST', '060000', NULL, '/api/android/dawon/dlv/wrk/lst/060000', 'docs/App/Dawon/android/A_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_LST_060000', 'FE', '기사 배차 목록', 'WEB', 'USER', 'DLV', 'WRK', 'LST', '060000', NULL, '/web/dawon/dlv/wrk/lst/060000', 'docs/Web/Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_LST_060000', 'BE', '기사 배차 목록', 'WEB', 'USER', 'DLV', 'WRK', 'LST', '060000', NULL, '/api/web/dawon/dlv/wrk/lst/060000', 'docs/Web/Dawon/W_Dawon_DLV_WRK_LST_060000 (기사 배차 목록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_LST_560000', 'FE', '기사 처리 이력 조회', 'WEB', 'ADMIN', 'DLV', 'WRK', 'LST', '560000', NULL, '/web/admin/dawon/dlv/wrk/lst/560000', 'docs/Web/Dawon/W_Dawon_DLV_WRK_LST_560000 (기사 처리 이력 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_LST_560000', 'BE', '기사 처리 이력 조회', 'WEB', 'ADMIN', 'DLV', 'WRK', 'LST', '560000', NULL, '/api/web/admin/dawon/dlv/wrk/lst/560000', 'docs/Web/Dawon/W_Dawon_DLV_WRK_LST_560000 (기사 처리 이력 조회).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_WRK_REG_060100', 'FE', '수거·배송 확인 등록', 'ANDROID', 'USER', 'DLV', 'WRK', 'REG', '060100', 'A_Dawon_DLV_WRK_LST_060000', '/android/dawon/dlv/wrk/reg/060100', 'docs/App/Dawon/android/A_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_WRK_REG_060100', 'BE', '수거·배송 확인 등록', 'ANDROID', 'USER', 'DLV', 'WRK', 'REG', '060100', 'A_Dawon_DLV_WRK_LST_060000', '/api/android/dawon/dlv/wrk/reg/060100', 'docs/App/Dawon/android/A_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_REG_060100', 'FE', '수거·배송 확인 등록', 'WEB', 'USER', 'DLV', 'WRK', 'REG', '060100', 'W_Dawon_DLV_WRK_LST_060000', '/web/dawon/dlv/wrk/reg/060100', 'docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_REG_060100', 'BE', '수거·배송 확인 등록', 'WEB', 'USER', 'DLV', 'WRK', 'REG', '060100', 'W_Dawon_DLV_WRK_LST_060000', '/api/web/dawon/dlv/wrk/reg/060100', 'docs/Web/Dawon/W_Dawon_DLV_WRK_REG_060100 (수거·배송 확인 등록).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_REG_560100', 'FE', '기사 확인 정정', 'WEB', 'ADMIN', 'DLV', 'WRK', 'REG', '560100', 'W_Dawon_DLV_WRK_LST_560000', '/web/admin/dawon/dlv/wrk/reg/560100', 'docs/Web/Dawon/W_Dawon_DLV_WRK_REG_560100 (기사 확인 정정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_WRK_REG_560100', 'BE', '기사 확인 정정', 'WEB', 'ADMIN', 'DLV', 'WRK', 'REG', '560100', 'W_Dawon_DLV_WRK_LST_560000', '/api/web/admin/dawon/dlv/wrk/reg/560100', 'docs/Web/Dawon/W_Dawon_DLV_WRK_REG_560100 (기사 확인 정정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_CMP_REG_070000', 'FE', '배송업체 개설·설정', 'ANDROID', 'USER', 'DLV', 'CMP', 'REG', '070000', NULL, '/android/dawon/dlv/cmp/reg/070000', 'docs/App/Dawon/android/A_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_DLV_CMP_REG_070000', 'BE', '배송업체 개설·설정', 'ANDROID', 'USER', 'DLV', 'CMP', 'REG', '070000', NULL, '/api/android/dawon/dlv/cmp/reg/070000', 'docs/App/Dawon/android/A_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_CMP_REG_070000', 'FE', '배송업체 개설·설정', 'WEB', 'USER', 'DLV', 'CMP', 'REG', '070000', NULL, '/web/dawon/dlv/cmp/reg/070000', 'docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_CMP_REG_070000', 'BE', '배송업체 개설·설정', 'WEB', 'USER', 'DLV', 'CMP', 'REG', '070000', NULL, '/api/web/dawon/dlv/cmp/reg/070000', 'docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_CMP_REG_570000', 'FE', '배송업체 승인·정지 관리', 'WEB', 'ADMIN', 'DLV', 'CMP', 'REG', '570000', NULL, '/web/admin/dawon/dlv/cmp/reg/570000', 'docs/Web/Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('W_Dawon_DLV_CMP_REG_570000', 'BE', '배송업체 승인·정지 관리', 'WEB', 'ADMIN', 'DLV', 'CMP', 'REG', '570000', NULL, '/api/web/admin/dawon/dlv/cmp/reg/570000', 'docs/Web/Dawon/W_Dawon_DLV_CMP_REG_570000 (배송업체 승인·정지 관리).md', 'DELETED', 'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_TEM_REG_030000', 'FE', '대화방 팀 등록', 'ANDROID', 'USER', 'TSK', 'TEM', 'REG', '030000', NULL, '/android/dawon/tsk/tem/reg/030000', 'docs/App/Dawon/android/A_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_TEM_REG_030000', 'BE', '대화방 팀 등록', 'ANDROID', 'USER', 'TSK', 'TEM', 'REG', '030000', NULL, '/api/android/dawon/tsk/tem/reg/030000', 'docs/App/Dawon/android/A_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_TEM_REG_030000', 'FE', '대화방 팀 등록', 'WEB', 'USER', 'TSK', 'TEM', 'REG', '030000', NULL, '/web/dawon/tsk/tem/reg/030000', 'docs/Web/Dawon/W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_TEM_REG_030000', 'BE', '대화방 팀 등록', 'WEB', 'USER', 'TSK', 'TEM', 'REG', '030000', NULL, '/api/web/dawon/tsk/tem/reg/030000', 'docs/Web/Dawon/W_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_TEM_REG_530000', 'FE', '전체 팀 관리', 'WEB', 'ADMIN', 'TSK', 'TEM', 'REG', '530000', NULL, '/web/admin/dawon/tsk/tem/reg/530000', 'docs/Web/Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_TEM_REG_530000', 'BE', '전체 팀 관리', 'WEB', 'ADMIN', 'TSK', 'TEM', 'REG', '530000', NULL, '/api/web/admin/dawon/tsk/tem/reg/530000', 'docs/Web/Dawon/W_Dawon_TSK_TEM_REG_530000 (전체 팀 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_CAL_LST_040000', 'FE', '팀 일정 달력', 'ANDROID', 'USER', 'TSK', 'CAL', 'LST', '040000', NULL, '/android/dawon/tsk/cal/lst/040000', 'docs/App/Dawon/android/A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_TSK_CAL_LST_040000', 'BE', '팀 일정 달력', 'ANDROID', 'USER', 'TSK', 'CAL', 'LST', '040000', NULL, '/api/android/dawon/tsk/cal/lst/040000', 'docs/App/Dawon/android/A_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_CAL_LST_040000', 'FE', '팀 일정 달력', 'WEB', 'USER', 'TSK', 'CAL', 'LST', '040000', NULL, '/web/dawon/tsk/cal/lst/040000', 'docs/Web/Dawon/W_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_CAL_LST_040000', 'BE', '팀 일정 달력', 'WEB', 'USER', 'TSK', 'CAL', 'LST', '040000', NULL, '/api/web/dawon/tsk/cal/lst/040000', 'docs/Web/Dawon/W_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_CAL_LST_540000', 'FE', '전체 팀 일정 현황', 'WEB', 'ADMIN', 'TSK', 'CAL', 'LST', '540000', NULL, '/web/admin/dawon/tsk/cal/lst/540000', 'docs/Web/Dawon/W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_TSK_CAL_LST_540000', 'BE', '전체 팀 일정 현황', 'WEB', 'ADMIN', 'TSK', 'CAL', 'LST', '540000', NULL, '/api/web/admin/dawon/tsk/cal/lst/540000', 'docs/Web/Dawon/W_Dawon_TSK_CAL_LST_540000 (전체 팀 일정 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- =====================================================================
-- 회원·인증·친구 확장 프로그램 등록부 (21개 × FE/BE = 42행, 2026-12-20) — 채번 완료, 거래별 MD 대기
-- DOC_PATH = 거래별 MD 경로 (2026-12-20 MD 작성 완료 → PGM_STS_CD = ACTIVE)
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('A_Dawon_AUT_SGN_REG_010000', 'FE', '회원 가입', 'ANDROID', 'USER', 'AUT', 'SGN', 'REG', '010000', NULL, '/android/dawon/aut/sgn/reg/010000', 'docs/App/Dawon/android/A_Dawon_AUT_SGN_REG_010000 (회원 가입).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_AUT_SGN_REG_010000', 'BE', '회원 가입', 'ANDROID', 'USER', 'AUT', 'SGN', 'REG', '010000', NULL, '/api/android/dawon/aut/sgn/reg/010000', 'docs/App/Dawon/android/A_Dawon_AUT_SGN_REG_010000 (회원 가입).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_SGN_REG_010000', 'FE', '회원 가입', 'WEB', 'USER', 'AUT', 'SGN', 'REG', '010000', NULL, '/web/dawon/aut/sgn/reg/010000', 'docs/Web/Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_SGN_REG_010000', 'BE', '회원 가입', 'WEB', 'USER', 'AUT', 'SGN', 'REG', '010000', NULL, '/api/web/dawon/aut/sgn/reg/010000', 'docs/Web/Dawon/W_Dawon_AUT_SGN_REG_010000 (회원 가입).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_SGN_REG_510000', 'FE', '가입·인증 현황', 'WEB', 'ADMIN', 'AUT', 'SGN', 'REG', '510000', NULL, '/web/admin/dawon/aut/sgn/reg/510000', 'docs/Web/Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_SGN_REG_510000', 'BE', '가입·인증 현황', 'WEB', 'ADMIN', 'AUT', 'SGN', 'REG', '510000', NULL, '/api/web/admin/dawon/aut/sgn/reg/510000', 'docs/Web/Dawon/W_Dawon_AUT_SGN_REG_510000 (가입·인증 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_AUT_LGN_DTL_020000', 'FE', '로그인', 'ANDROID', 'USER', 'AUT', 'LGN', 'DTL', '020000', NULL, '/android/dawon/aut/lgn/dtl/020000', 'docs/App/Dawon/android/A_Dawon_AUT_LGN_DTL_020000 (로그인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_AUT_LGN_DTL_020000', 'BE', '로그인', 'ANDROID', 'USER', 'AUT', 'LGN', 'DTL', '020000', NULL, '/api/android/dawon/aut/lgn/dtl/020000', 'docs/App/Dawon/android/A_Dawon_AUT_LGN_DTL_020000 (로그인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_DTL_020000', 'FE', '로그인', 'WEB', 'USER', 'AUT', 'LGN', 'DTL', '020000', NULL, '/web/dawon/aut/lgn/dtl/020000', 'docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_020000 (로그인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_DTL_020000', 'BE', '로그인', 'WEB', 'USER', 'AUT', 'LGN', 'DTL', '020000', NULL, '/api/web/dawon/aut/lgn/dtl/020000', 'docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_020000 (로그인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_DTL_520000', 'FE', '로그인 이력 조회·잠금 해제', 'WEB', 'ADMIN', 'AUT', 'LGN', 'DTL', '520000', NULL, '/web/admin/dawon/aut/lgn/dtl/520000', 'docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_DTL_520000', 'BE', '로그인 이력 조회·잠금 해제', 'WEB', 'ADMIN', 'AUT', 'LGN', 'DTL', '520000', NULL, '/api/web/admin/dawon/aut/lgn/dtl/520000', 'docs/Web/Dawon/W_Dawon_AUT_LGN_DTL_520000 (로그인 이력 조회·잠금 해제).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_AUT_LGN_UPD_020100', 'FE', '이메일 찾기·비밀번호 변경', 'ANDROID', 'USER', 'AUT', 'LGN', 'UPD', '020100', 'A_Dawon_AUT_LGN_DTL_020000', '/android/dawon/aut/lgn/upd/020100', 'docs/App/Dawon/android/A_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_AUT_LGN_UPD_020100', 'BE', '이메일 찾기·비밀번호 변경', 'ANDROID', 'USER', 'AUT', 'LGN', 'UPD', '020100', 'A_Dawon_AUT_LGN_DTL_020000', '/api/android/dawon/aut/lgn/upd/020100', 'docs/App/Dawon/android/A_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_UPD_020100', 'FE', '이메일 찾기·비밀번호 변경', 'WEB', 'USER', 'AUT', 'LGN', 'UPD', '020100', 'W_Dawon_AUT_LGN_DTL_020000', '/web/dawon/aut/lgn/upd/020100', 'docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_UPD_020100', 'BE', '이메일 찾기·비밀번호 변경', 'WEB', 'USER', 'AUT', 'LGN', 'UPD', '020100', 'W_Dawon_AUT_LGN_DTL_020000', '/api/web/dawon/aut/lgn/upd/020100', 'docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_UPD_520100', 'FE', '비밀번호 변경 이력 조회', 'WEB', 'ADMIN', 'AUT', 'LGN', 'UPD', '520100', 'W_Dawon_AUT_LGN_DTL_520000', '/web/admin/dawon/aut/lgn/upd/520100', 'docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_LGN_UPD_520100', 'BE', '비밀번호 변경 이력 조회', 'WEB', 'ADMIN', 'AUT', 'LGN', 'UPD', '520100', 'W_Dawon_AUT_LGN_DTL_520000', '/api/web/admin/dawon/aut/lgn/upd/520100', 'docs/Web/Dawon/W_Dawon_AUT_LGN_UPD_520100 (비밀번호 변경 이력 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_AUT_DEV_LST_030000', 'FE', '로그인 기기 관리', 'ANDROID', 'USER', 'AUT', 'DEV', 'LST', '030000', NULL, '/android/dawon/aut/dev/lst/030000', 'docs/App/Dawon/android/A_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_AUT_DEV_LST_030000', 'BE', '로그인 기기 관리', 'ANDROID', 'USER', 'AUT', 'DEV', 'LST', '030000', NULL, '/api/android/dawon/aut/dev/lst/030000', 'docs/App/Dawon/android/A_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_DEV_LST_030000', 'FE', '로그인 기기 관리', 'WEB', 'USER', 'AUT', 'DEV', 'LST', '030000', NULL, '/web/dawon/aut/dev/lst/030000', 'docs/Web/Dawon/W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_DEV_LST_030000', 'BE', '로그인 기기 관리', 'WEB', 'USER', 'AUT', 'DEV', 'LST', '030000', NULL, '/api/web/dawon/aut/dev/lst/030000', 'docs/Web/Dawon/W_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_DEV_LST_530000', 'FE', '회원 기기 조회·강제 로그아웃', 'WEB', 'ADMIN', 'AUT', 'DEV', 'LST', '530000', NULL, '/web/admin/dawon/aut/dev/lst/530000', 'docs/Web/Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_AUT_DEV_LST_530000', 'BE', '회원 기기 조회·강제 로그아웃', 'WEB', 'ADMIN', 'AUT', 'DEV', 'LST', '530000', NULL, '/api/web/admin/dawon/aut/dev/lst/530000', 'docs/Web/Dawon/W_Dawon_AUT_DEV_LST_530000 (회원 기기 조회·강제 로그아웃).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_INV_REG_020000', 'FE', '회원 초대', 'ANDROID', 'USER', 'MBR', 'INV', 'REG', '020000', NULL, '/android/dawon/mbr/inv/reg/020000', 'docs/App/Dawon/android/A_Dawon_MBR_INV_REG_020000 (회원 초대).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_INV_REG_020000', 'BE', '회원 초대', 'ANDROID', 'USER', 'MBR', 'INV', 'REG', '020000', NULL, '/api/android/dawon/mbr/inv/reg/020000', 'docs/App/Dawon/android/A_Dawon_MBR_INV_REG_020000 (회원 초대).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_REG_020000', 'FE', '회원 초대', 'WEB', 'USER', 'MBR', 'INV', 'REG', '020000', NULL, '/web/dawon/mbr/inv/reg/020000', 'docs/Web/Dawon/W_Dawon_MBR_INV_REG_020000 (회원 초대).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_REG_020000', 'BE', '회원 초대', 'WEB', 'USER', 'MBR', 'INV', 'REG', '020000', NULL, '/api/web/dawon/mbr/inv/reg/020000', 'docs/Web/Dawon/W_Dawon_MBR_INV_REG_020000 (회원 초대).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_REG_520000', 'FE', '초대 현황', 'WEB', 'ADMIN', 'MBR', 'INV', 'REG', '520000', NULL, '/web/admin/dawon/mbr/inv/reg/520000', 'docs/Web/Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_REG_520000', 'BE', '초대 현황', 'WEB', 'ADMIN', 'MBR', 'INV', 'REG', '520000', NULL, '/api/web/admin/dawon/mbr/inv/reg/520000', 'docs/Web/Dawon/W_Dawon_MBR_INV_REG_520000 (초대 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_FRD_LST_030000', 'FE', '친구 목록', 'ANDROID', 'USER', 'MBR', 'FRD', 'LST', '030000', NULL, '/android/dawon/mbr/frd/lst/030000', 'docs/App/Dawon/android/A_Dawon_MBR_FRD_LST_030000 (친구 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_FRD_LST_030000', 'BE', '친구 목록', 'ANDROID', 'USER', 'MBR', 'FRD', 'LST', '030000', NULL, '/api/android/dawon/mbr/frd/lst/030000', 'docs/App/Dawon/android/A_Dawon_MBR_FRD_LST_030000 (친구 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_LST_030000', 'FE', '친구 목록', 'WEB', 'USER', 'MBR', 'FRD', 'LST', '030000', NULL, '/web/dawon/mbr/frd/lst/030000', 'docs/Web/Dawon/W_Dawon_MBR_FRD_LST_030000 (친구 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_LST_030000', 'BE', '친구 목록', 'WEB', 'USER', 'MBR', 'FRD', 'LST', '030000', NULL, '/api/web/dawon/mbr/frd/lst/030000', 'docs/Web/Dawon/W_Dawon_MBR_FRD_LST_030000 (친구 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_LST_530000', 'FE', '친구 요청·신고 현황', 'WEB', 'ADMIN', 'MBR', 'FRD', 'LST', '530000', NULL, '/web/admin/dawon/mbr/frd/lst/530000', 'docs/Web/Dawon/W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_LST_530000', 'BE', '친구 요청·신고 현황', 'WEB', 'ADMIN', 'MBR', 'FRD', 'LST', '530000', NULL, '/api/web/admin/dawon/mbr/frd/lst/530000', 'docs/Web/Dawon/W_Dawon_MBR_FRD_LST_530000 (친구 요청·신고 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_FRD_REG_030100', 'FE', '친구 찾기·요청', 'ANDROID', 'USER', 'MBR', 'FRD', 'REG', '030100', 'A_Dawon_MBR_FRD_LST_030000', '/android/dawon/mbr/frd/reg/030100', 'docs/App/Dawon/android/A_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_FRD_REG_030100', 'BE', '친구 찾기·요청', 'ANDROID', 'USER', 'MBR', 'FRD', 'REG', '030100', 'A_Dawon_MBR_FRD_LST_030000', '/api/android/dawon/mbr/frd/reg/030100', 'docs/App/Dawon/android/A_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_REG_030100', 'FE', '친구 찾기·요청', 'WEB', 'USER', 'MBR', 'FRD', 'REG', '030100', 'W_Dawon_MBR_FRD_LST_030000', '/web/dawon/mbr/frd/reg/030100', 'docs/Web/Dawon/W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_REG_030100', 'BE', '친구 찾기·요청', 'WEB', 'USER', 'MBR', 'FRD', 'REG', '030100', 'W_Dawon_MBR_FRD_LST_030000', '/api/web/dawon/mbr/frd/reg/030100', 'docs/Web/Dawon/W_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_REG_530100', 'FE', '친구 요청 제한 관리', 'WEB', 'ADMIN', 'MBR', 'FRD', 'REG', '530100', 'W_Dawon_MBR_FRD_LST_530000', '/web/admin/dawon/mbr/frd/reg/530100', 'docs/Web/Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_FRD_REG_530100', 'BE', '친구 요청 제한 관리', 'WEB', 'ADMIN', 'MBR', 'FRD', 'REG', '530100', 'W_Dawon_MBR_FRD_LST_530000', '/api/web/admin/dawon/mbr/frd/reg/530100', 'docs/Web/Dawon/W_Dawon_MBR_FRD_REG_530100 (친구 요청 제한 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_INV_LST_020100', 'FE', '받은 초대·소속 수락', 'ANDROID', 'USER', 'MBR', 'INV', 'LST', '020100', 'A_Dawon_MBR_INV_REG_020000', '/android/dawon/mbr/inv/lst/020100', 'docs/App/Dawon/android/A_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_INV_LST_020100', 'BE', '받은 초대·소속 수락', 'ANDROID', 'USER', 'MBR', 'INV', 'LST', '020100', 'A_Dawon_MBR_INV_REG_020000', '/api/android/dawon/mbr/inv/lst/020100', 'docs/App/Dawon/android/A_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_LST_020100', 'FE', '받은 초대·소속 수락', 'WEB', 'USER', 'MBR', 'INV', 'LST', '020100', 'W_Dawon_MBR_INV_REG_020000', '/web/dawon/mbr/inv/lst/020100', 'docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_LST_020100', 'BE', '받은 초대·소속 수락', 'WEB', 'USER', 'MBR', 'INV', 'LST', '020100', 'W_Dawon_MBR_INV_REG_020000', '/api/web/dawon/mbr/inv/lst/020100', 'docs/Web/Dawon/W_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_LST_520100', 'FE', '소속 수락 현황', 'WEB', 'ADMIN', 'MBR', 'INV', 'LST', '520100', 'W_Dawon_MBR_INV_REG_520000', '/web/admin/dawon/mbr/inv/lst/520100', 'docs/Web/Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_INV_LST_520100', 'BE', '소속 수락 현황', 'WEB', 'ADMIN', 'MBR', 'INV', 'LST', '520100', 'W_Dawon_MBR_INV_REG_520000', '/api/web/admin/dawon/mbr/inv/lst/520100', 'docs/Web/Dawon/W_Dawon_MBR_INV_LST_520100 (소속 수락 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- =====================================================================
-- 2026-12-21 시스템 관리(SYS) 프로그램 등록부 (관리자 전용 4개 × FE/BE = 8행, 심볼 관리 2026-12-25 추가, 거래별 MD 작성 → ACTIVE) — docs/Design/13
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('W_Dawon_SYS_PGM_MNG_510000', 'FE', '회원 구분별 화면 권한 관리', 'WEB', 'ADMIN', 'SYS', 'PGM', 'MNG', '510000', NULL, '/web/admin/dawon/sys/pgm/mng/510000', 'docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_PGM_MNG_510000', 'BE', '회원 구분별 화면 권한 관리', 'WEB', 'ADMIN', 'SYS', 'PGM', 'MNG', '510000', NULL, '/api/web/admin/dawon/sys/pgm/mng/510000', 'docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510000 (회원 구분별 화면 권한 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_PGM_MNG_510100', 'FE', '회원별 권한 예외 관리', 'WEB', 'ADMIN', 'SYS', 'PGM', 'MNG', '510100', 'W_Dawon_SYS_PGM_MNG_510000', '/web/admin/dawon/sys/pgm/mng/510100', 'docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_PGM_MNG_510100', 'BE', '회원별 권한 예외 관리', 'WEB', 'ADMIN', 'SYS', 'PGM', 'MNG', '510100', 'W_Dawon_SYS_PGM_MNG_510000', '/api/web/admin/dawon/sys/pgm/mng/510100', 'docs/Web/Dawon/W_Dawon_SYS_PGM_MNG_510100 (회원별 권한 예외 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_SIT_MNG_520000', 'FE', '사이트·키 관리', 'WEB', 'ADMIN', 'SYS', 'SIT', 'MNG', '520000', NULL, '/web/admin/dawon/sys/sit/mng/520000', 'docs/Web/Dawon/W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_SIT_MNG_520000', 'BE', '사이트·키 관리', 'WEB', 'ADMIN', 'SYS', 'SIT', 'MNG', '520000', NULL, '/api/web/admin/dawon/sys/sit/mng/520000', 'docs/Web/Dawon/W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_SYM_MNG_530000', 'FE', '공간톡 심볼 관리', 'WEB', 'ADMIN', 'SYS', 'SYM', 'MNG', '530000', NULL, '/web/admin/dawon/sys/sym/mng/530000', 'docs/Web/Dawon/W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_SYM_MNG_530000', 'BE', '공간톡 심볼 관리', 'WEB', 'ADMIN', 'SYS', 'SYM', 'MNG', '530000', NULL, '/api/web/admin/dawon/sys/sym/mng/530000', 'docs/Web/Dawon/W_Dawon_SYS_SYM_MNG_530000 (공간톡 심볼 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- =====================================================================
-- 2026-12-21 공간다원 홈페이지(HOM) 프로그램 등록부 (APP 4 × 3벌 = 12개, 24행) — 거래별 MD 작성 완료(ACTIVE, D-25) — docs/Design/12
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('A_Dawon_HOM_PLT_LST_010000', 'FE', '공간다원 홈', 'ANDROID', 'USER', 'HOM', 'PLT', 'LST', '010000', NULL, '/android/dawon/hom/plt/lst/010000', 'docs/App/Dawon/android/A_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_PLT_LST_010000', 'BE', '공간다원 홈', 'ANDROID', 'USER', 'HOM', 'PLT', 'LST', '010000', NULL, '/api/android/dawon/hom/plt/lst/010000', 'docs/App/Dawon/android/A_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_LST_010000', 'FE', '공간다원 홈', 'WEB', 'USER', 'HOM', 'PLT', 'LST', '010000', NULL, '/web/dawon/hom/plt/lst/010000', 'docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_LST_010000', 'BE', '공간다원 홈', 'WEB', 'USER', 'HOM', 'PLT', 'LST', '010000', NULL, '/api/web/dawon/hom/plt/lst/010000', 'docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_LST_510000', 'FE', '홈페이지 플랫폼 노출 관리', 'WEB', 'ADMIN', 'HOM', 'PLT', 'LST', '510000', NULL, '/web/admin/dawon/hom/plt/lst/510000', 'docs/Web/Dawon/W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_LST_510000', 'BE', '홈페이지 플랫폼 노출 관리', 'WEB', 'ADMIN', 'HOM', 'PLT', 'LST', '510000', NULL, '/api/web/admin/dawon/hom/plt/lst/510000', 'docs/Web/Dawon/W_Dawon_HOM_PLT_LST_510000 (홈페이지 플랫폼 노출 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_PLT_DTL_010100', 'FE', '플랫폼 상세', 'ANDROID', 'USER', 'HOM', 'PLT', 'DTL', '010100', 'A_Dawon_HOM_PLT_LST_010000', '/android/dawon/hom/plt/dtl/010100', 'docs/App/Dawon/android/A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_PLT_DTL_010100', 'BE', '플랫폼 상세', 'ANDROID', 'USER', 'HOM', 'PLT', 'DTL', '010100', 'A_Dawon_HOM_PLT_LST_010000', '/api/android/dawon/hom/plt/dtl/010100', 'docs/App/Dawon/android/A_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_DTL_010100', 'FE', '플랫폼 상세', 'WEB', 'USER', 'HOM', 'PLT', 'DTL', '010100', 'W_Dawon_HOM_PLT_LST_010000', '/web/dawon/hom/plt/dtl/010100', 'docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_DTL_010100', 'BE', '플랫폼 상세', 'WEB', 'USER', 'HOM', 'PLT', 'DTL', '010100', 'W_Dawon_HOM_PLT_LST_010000', '/api/web/dawon/hom/plt/dtl/010100', 'docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_DTL_510100', 'FE', '플랫폼 영상 관리', 'WEB', 'ADMIN', 'HOM', 'PLT', 'DTL', '510100', 'W_Dawon_HOM_PLT_LST_510000', '/web/admin/dawon/hom/plt/dtl/510100', 'docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_PLT_DTL_510100', 'BE', '플랫폼 영상 관리', 'WEB', 'ADMIN', 'HOM', 'PLT', 'DTL', '510100', 'W_Dawon_HOM_PLT_LST_510000', '/api/web/admin/dawon/hom/plt/dtl/510100', 'docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_510100 (플랫폼 영상 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_MYP_DSH_020000', 'FE', '회원 홈', 'ANDROID', 'USER', 'HOM', 'MYP', 'DSH', '020000', NULL, '/android/dawon/hom/myp/dsh/020000', 'docs/App/Dawon/android/A_Dawon_HOM_MYP_DSH_020000 (회원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_MYP_DSH_020000', 'BE', '회원 홈', 'ANDROID', 'USER', 'HOM', 'MYP', 'DSH', '020000', NULL, '/api/android/dawon/hom/myp/dsh/020000', 'docs/App/Dawon/android/A_Dawon_HOM_MYP_DSH_020000 (회원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_MYP_DSH_020000', 'FE', '회원 홈', 'WEB', 'USER', 'HOM', 'MYP', 'DSH', '020000', NULL, '/web/dawon/hom/myp/dsh/020000', 'docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_020000 (회원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_MYP_DSH_020000', 'BE', '회원 홈', 'WEB', 'USER', 'HOM', 'MYP', 'DSH', '020000', NULL, '/api/web/dawon/hom/myp/dsh/020000', 'docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_020000 (회원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_MYP_DSH_520000', 'FE', '홈페이지 공지 관리', 'WEB', 'ADMIN', 'HOM', 'MYP', 'DSH', '520000', NULL, '/web/admin/dawon/hom/myp/dsh/520000', 'docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_MYP_DSH_520000', 'BE', '홈페이지 공지 관리', 'WEB', 'ADMIN', 'HOM', 'MYP', 'DSH', '520000', NULL, '/api/web/admin/dawon/hom/myp/dsh/520000', 'docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_520000 (홈페이지 공지 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_STF_DSH_030000', 'FE', '직원 전용 홈', 'ANDROID', 'STAFF', 'HOM', 'STF', 'DSH', '030000', NULL, '/android/dawon/hom/stf/dsh/030000', 'docs/App/Dawon/android/A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_STF_DSH_030000', 'BE', '직원 전용 홈', 'ANDROID', 'STAFF', 'HOM', 'STF', 'DSH', '030000', NULL, '/api/android/dawon/hom/stf/dsh/030000', 'docs/App/Dawon/android/A_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_STF_DSH_030000', 'FE', '직원 전용 홈', 'WEB', 'STAFF', 'HOM', 'STF', 'DSH', '030000', NULL, '/web/dawon/hom/stf/dsh/030000', 'docs/Web/Dawon/W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_STF_DSH_030000', 'BE', '직원 전용 홈', 'WEB', 'STAFF', 'HOM', 'STF', 'DSH', '030000', NULL, '/api/web/dawon/hom/stf/dsh/030000', 'docs/Web/Dawon/W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_STF_DSH_530000', 'FE', '앱 링크 문자 발송 현황', 'WEB', 'ADMIN', 'HOM', 'STF', 'DSH', '530000', NULL, '/web/admin/dawon/hom/stf/dsh/530000', 'docs/Web/Dawon/W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_STF_DSH_530000', 'BE', '앱 링크 문자 발송 현황', 'WEB', 'ADMIN', 'HOM', 'STF', 'DSH', '530000', NULL, '/api/web/admin/dawon/hom/stf/dsh/530000', 'docs/Web/Dawon/W_Dawon_HOM_STF_DSH_530000 (앱 링크 문자 발송 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- =====================================================================
-- 2026-12-25 회원 정보·사업자 정보 (MBR PRF, D-34) — APP 1 × 3벌 = 3개, 6행
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('A_Dawon_MBR_PRF_UPD_040000', 'FE', '회원 정보·사업자 정보', 'ANDROID', 'USER', 'MBR', 'PRF', 'UPD', '040000', NULL, '/android/dawon/mbr/prf/upd/040000', 'docs/App/Dawon/android/A_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_PRF_UPD_040000', 'BE', '회원 정보·사업자 정보', 'ANDROID', 'USER', 'MBR', 'PRF', 'UPD', '040000', NULL, '/api/android/dawon/mbr/prf/upd/040000', 'docs/App/Dawon/android/A_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_UPD_040000', 'FE', '회원 정보·사업자 정보', 'WEB', 'USER', 'MBR', 'PRF', 'UPD', '040000', NULL, '/web/dawon/mbr/prf/upd/040000', 'docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_UPD_040000', 'BE', '회원 정보·사업자 정보', 'WEB', 'USER', 'MBR', 'PRF', 'UPD', '040000', NULL, '/api/web/dawon/mbr/prf/upd/040000', 'docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_UPD_540000', 'FE', '사업자 정보 확인', 'WEB', 'ADMIN', 'MBR', 'PRF', 'UPD', '540000', NULL, '/web/admin/dawon/mbr/prf/upd/540000', 'docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_UPD_540000', 'BE', '사업자 정보 확인', 'WEB', 'ADMIN', 'MBR', 'PRF', 'UPD', '540000', NULL, '/api/web/admin/dawon/mbr/prf/upd/540000', 'docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_540000 (사업자 정보 확인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
-- 회원 탈퇴 (2027-01-01, D-70)
('A_Dawon_MBR_PRF_DEL_040100', 'FE', '회원 탈퇴', 'ANDROID', 'USER', 'MBR', 'PRF', 'DEL', '040100', 'A_Dawon_MBR_PRF_UPD_040000', '/android/dawon/mbr/prf/del/040100', 'docs/App/Dawon/android/A_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_PRF_DEL_040100', 'BE', '회원 탈퇴', 'ANDROID', 'USER', 'MBR', 'PRF', 'DEL', '040100', 'A_Dawon_MBR_PRF_UPD_040000', '/api/android/dawon/mbr/prf/del/040100', 'docs/App/Dawon/android/A_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_DEL_040100', 'FE', '회원 탈퇴', 'WEB', 'USER', 'MBR', 'PRF', 'DEL', '040100', 'W_Dawon_MBR_PRF_UPD_040000', '/web/dawon/mbr/prf/del/040100', 'docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_DEL_040100', 'BE', '회원 탈퇴', 'WEB', 'USER', 'MBR', 'PRF', 'DEL', '040100', 'W_Dawon_MBR_PRF_UPD_040000', '/api/web/dawon/mbr/prf/del/040100', 'docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_DEL_540100', 'FE', '탈퇴 현황·대신 처리', 'WEB', 'ADMIN', 'MBR', 'PRF', 'DEL', '540100', 'W_Dawon_MBR_PRF_UPD_540000', '/web/admin/dawon/mbr/prf/del/540100', 'docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_PRF_DEL_540100', 'BE', '탈퇴 현황·대신 처리', 'WEB', 'ADMIN', 'MBR', 'PRF', 'DEL', '540100', 'W_Dawon_MBR_PRF_UPD_540000', '/api/web/admin/dawon/mbr/prf/del/540100', 'docs/Web/Dawon/W_Dawon_MBR_PRF_DEL_540100 (탈퇴 현황·대신 처리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- =====================================================================
-- 2027-01-01 프로젝트 관리(PRJ) 프로그램 등록부 (WEB 직원 전용 3개 + 관리자 1개, 8행) — docs/Design/14
-- =====================================================================
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('W_Dawon_PRJ_INF_LST_010000', 'FE', '프로젝트 목록', 'WEB', 'STAFF', 'PRJ', 'INF', 'LST', '010000', NULL, '/web/dawon/prj/inf/lst/010000', 'docs/Web/Dawon/W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_PRJ_INF_LST_010000', 'BE', '프로젝트 목록', 'WEB', 'STAFF', 'PRJ', 'INF', 'LST', '010000', NULL, '/api/web/dawon/prj/inf/lst/010000', 'docs/Web/Dawon/W_Dawon_PRJ_INF_LST_010000 (프로젝트 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_PRJ_INF_REG_010150', 'FE', '프로젝트 기본정보 등록', 'WEB', 'STAFF', 'PRJ', 'INF', 'REG', '010150', 'W_Dawon_PRJ_INF_LST_010000', '/web/dawon/prj/inf/reg/010150', 'docs/Web/Dawon/W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_PRJ_INF_REG_010150', 'BE', '프로젝트 기본정보 등록', 'WEB', 'STAFF', 'PRJ', 'INF', 'REG', '010150', 'W_Dawon_PRJ_INF_LST_010000', '/api/web/dawon/prj/inf/reg/010150', 'docs/Web/Dawon/W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_PRJ_AIP_WIZ_010100', 'FE', 'AI 프롬프트 생성 마법사', 'WEB', 'STAFF', 'PRJ', 'AIP', 'WIZ', '010100', 'W_Dawon_PRJ_INF_LST_010000', '/web/dawon/prj/aip/wiz/010100', 'docs/Web/Dawon/W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_PRJ_AIP_WIZ_010100', 'BE', 'AI 프롬프트 생성 마법사', 'WEB', 'STAFF', 'PRJ', 'AIP', 'WIZ', '010100', 'W_Dawon_PRJ_INF_LST_010000', '/api/web/dawon/prj/aip/wiz/010100', 'docs/Web/Dawon/W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_PRJ_AIP_APR_510100', 'FE', '프롬프트 승인·반려', 'WEB', 'ADMIN', 'PRJ', 'AIP', 'APR', '510100', NULL, '/web/admin/dawon/prj/aip/apr/510100', 'docs/Web/Dawon/W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_PRJ_AIP_APR_510100', 'BE', '프롬프트 승인·반려', 'WEB', 'ADMIN', 'PRJ', 'AIP', 'APR', '510100', NULL, '/api/web/admin/dawon/prj/aip/apr/510100', 'docs/Web/Dawon/W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- 공통 코드·메시지 관리, 알림함 (2027-01-01, D-60)
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('A_Dawon_MBR_NTC_LST_050000', 'FE', '알림함', 'ANDROID', 'USER', 'MBR', 'NTC', 'LST', '050000', NULL, '/android/dawon/mbr/ntc/lst/050000', 'docs/App/Dawon/android/A_Dawon_MBR_NTC_LST_050000 (알림함).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_MBR_NTC_LST_050000', 'BE', '알림함', 'ANDROID', 'USER', 'MBR', 'NTC', 'LST', '050000', NULL, '/api/android/dawon/mbr/ntc/lst/050000', 'docs/App/Dawon/android/A_Dawon_MBR_NTC_LST_050000 (알림함).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_NTC_LST_050000', 'FE', '알림함', 'WEB', 'USER', 'MBR', 'NTC', 'LST', '050000', NULL, '/web/dawon/mbr/ntc/lst/050000', 'docs/Web/Dawon/W_Dawon_MBR_NTC_LST_050000 (알림함).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_NTC_LST_050000', 'BE', '알림함', 'WEB', 'USER', 'MBR', 'NTC', 'LST', '050000', NULL, '/api/web/dawon/mbr/ntc/lst/050000', 'docs/Web/Dawon/W_Dawon_MBR_NTC_LST_050000 (알림함).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_NTC_LST_550000', 'FE', '알림 발송 현황', 'WEB', 'ADMIN', 'MBR', 'NTC', 'LST', '550000', NULL, '/web/admin/dawon/mbr/ntc/lst/550000', 'docs/Web/Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_MBR_NTC_LST_550000', 'BE', '알림 발송 현황', 'WEB', 'ADMIN', 'MBR', 'NTC', 'LST', '550000', NULL, '/api/web/admin/dawon/mbr/ntc/lst/550000', 'docs/Web/Dawon/W_Dawon_MBR_NTC_LST_550000 (알림 발송 현황).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_COD_MNG_540000', 'FE', '공통 코드 관리', 'WEB', 'ADMIN', 'SYS', 'COD', 'MNG', '540000', NULL, '/web/admin/dawon/sys/cod/mng/540000', 'docs/Web/Dawon/W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_COD_MNG_540000', 'BE', '공통 코드 관리', 'WEB', 'ADMIN', 'SYS', 'COD', 'MNG', '540000', NULL, '/api/web/admin/dawon/sys/cod/mng/540000', 'docs/Web/Dawon/W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_MSG_MNG_550000', 'FE', '공통 메시지 관리', 'WEB', 'ADMIN', 'SYS', 'MSG', 'MNG', '550000', NULL, '/web/admin/dawon/sys/msg/mng/550000', 'docs/Web/Dawon/W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_SYS_MSG_MNG_550000', 'BE', '공통 메시지 관리', 'WEB', 'ADMIN', 'SYS', 'MSG', 'MNG', '550000', NULL, '/api/web/admin/dawon/sys/msg/mng/550000', 'docs/Web/Dawon/W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- 약관 조회 (2027-01-01, D-61)
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('A_Dawon_HOM_TRM_LST_040000', 'FE', '약관 조회', 'ANDROID', 'USER', 'HOM', 'TRM', 'LST', '040000', NULL, '/android/dawon/hom/trm/lst/040000', 'docs/App/Dawon/android/A_Dawon_HOM_TRM_LST_040000 (약관 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('A_Dawon_HOM_TRM_LST_040000', 'BE', '약관 조회', 'ANDROID', 'USER', 'HOM', 'TRM', 'LST', '040000', NULL, '/api/android/dawon/hom/trm/lst/040000', 'docs/App/Dawon/android/A_Dawon_HOM_TRM_LST_040000 (약관 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_TRM_LST_040000', 'FE', '약관 조회', 'WEB', 'USER', 'HOM', 'TRM', 'LST', '040000', NULL, '/web/dawon/hom/trm/lst/040000', 'docs/Web/Dawon/W_Dawon_HOM_TRM_LST_040000 (약관 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_TRM_LST_040000', 'BE', '약관 조회', 'WEB', 'USER', 'HOM', 'TRM', 'LST', '040000', NULL, '/api/web/dawon/hom/trm/lst/040000', 'docs/Web/Dawon/W_Dawon_HOM_TRM_LST_040000 (약관 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_TRM_LST_540000', 'FE', '약관 등록·게시 관리', 'WEB', 'ADMIN', 'HOM', 'TRM', 'LST', '540000', NULL, '/web/admin/dawon/hom/trm/lst/540000', 'docs/Web/Dawon/W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('W_Dawon_HOM_TRM_LST_540000', 'BE', '약관 등록·게시 관리', 'WEB', 'ADMIN', 'HOM', 'TRM', 'LST', '540000', NULL, '/api/web/admin/dawon/hom/trm/lst/540000', 'docs/Web/Dawon/W_Dawon_HOM_TRM_LST_540000 (약관 등록·게시 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- iOS 앱 (2027-01-01, D-72): 안드로이드(A_)와 같은 일련번호, 앞글자만 I_
INSERT INTO TB_PGM_MGMT (PGM_ID, PGM_TYPE_CD, PGM_NM, CHANNEL_CD, PGM_AREA_CD, LRG_CD, MID_CD, SML_CD, PGM_SEQ, PARENT_PGM_ID, URL_PATH, DOC_PATH, PGM_STS_CD, REG_USER_ID, MOD_USER_ID) VALUES
('I_Dawon_MBR_GRP_LST_010000', 'FE', '회원 그룹 목록', 'IOS', 'USER', 'MBR', 'GRP', 'LST', '010000', NULL, '/ios/dawon/mbr/grp/lst/010000', 'docs/App/Dawon/ios/I_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_GRP_LST_010000', 'BE', '회원 그룹 목록', 'IOS', 'USER', 'MBR', 'GRP', 'LST', '010000', NULL, '/api/ios/dawon/mbr/grp/lst/010000', 'docs/App/Dawon/ios/I_Dawon_MBR_GRP_LST_010000 (회원 그룹 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_GRP_REG_010100', 'FE', '회원 및 그룹 등록', 'IOS', 'USER', 'MBR', 'GRP', 'REG', '010100', 'I_Dawon_MBR_GRP_LST_010000', '/ios/dawon/mbr/grp/reg/010100', 'docs/App/Dawon/ios/I_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_GRP_REG_010100', 'BE', '회원 및 그룹 등록', 'IOS', 'USER', 'MBR', 'GRP', 'REG', '010100', 'I_Dawon_MBR_GRP_LST_010000', '/api/ios/dawon/mbr/grp/reg/010100', 'docs/App/Dawon/ios/I_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_CHT_ROM_LST_010000', 'FE', '대화방 목록', 'IOS', 'USER', 'CHT', 'ROM', 'LST', '010000', NULL, '/ios/dawon/cht/rom/lst/010000', 'docs/App/Dawon/ios/I_Dawon_CHT_ROM_LST_010000 (대화방 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_CHT_ROM_LST_010000', 'BE', '대화방 목록', 'IOS', 'USER', 'CHT', 'ROM', 'LST', '010000', NULL, '/api/ios/dawon/cht/rom/lst/010000', 'docs/App/Dawon/ios/I_Dawon_CHT_ROM_LST_010000 (대화방 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_CHT_ROM_REG_010100', 'FE', '1대1 및 N대N 대화방 개설', 'IOS', 'USER', 'CHT', 'ROM', 'REG', '010100', 'I_Dawon_CHT_ROM_LST_010000', '/ios/dawon/cht/rom/reg/010100', 'docs/App/Dawon/ios/I_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_CHT_ROM_REG_010100', 'BE', '1대1 및 N대N 대화방 개설', 'IOS', 'USER', 'CHT', 'ROM', 'REG', '010100', 'I_Dawon_CHT_ROM_LST_010000', '/api/ios/dawon/cht/rom/reg/010100', 'docs/App/Dawon/ios/I_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_CHT_ROM_DTL_020000', 'FE', '실시간 대화방 메인', 'IOS', 'USER', 'CHT', 'ROM', 'DTL', '020000', NULL, '/ios/dawon/cht/rom/dtl/020000', 'docs/App/Dawon/ios/I_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_CHT_ROM_DTL_020000', 'BE', '실시간 대화방 메인', 'IOS', 'USER', 'CHT', 'ROM', 'DTL', '020000', NULL, '/api/ios/dawon/cht/rom/dtl/020000', 'docs/App/Dawon/ios/I_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_SHR_REG_010000', 'FE', '일정·약속·업무 공유 등록', 'IOS', 'USER', 'TSK', 'SHR', 'REG', '010000', NULL, '/ios/dawon/tsk/shr/reg/010000', 'docs/App/Dawon/ios/I_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_SHR_REG_010000', 'BE', '일정·약속·업무 공유 등록', 'IOS', 'USER', 'TSK', 'SHR', 'REG', '010000', NULL, '/api/ios/dawon/tsk/shr/reg/010000', 'docs/App/Dawon/ios/I_Dawon_TSK_SHR_REG_010000 (일정·약속·업무 공유 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_STS_REG_010200', 'FE', '완료·지연·미완료 사유 및 증빙 등록', 'IOS', 'USER', 'TSK', 'STS', 'REG', '010200', 'I_Dawon_TSK_SHR_REG_010000', '/ios/dawon/tsk/sts/reg/010200', 'docs/App/Dawon/ios/I_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_STS_REG_010200', 'BE', '완료·지연·미완료 사유 및 증빙 등록', 'IOS', 'USER', 'TSK', 'STS', 'REG', '010200', 'I_Dawon_TSK_SHR_REG_010000', '/api/ios/dawon/tsk/sts/reg/010200', 'docs/App/Dawon/ios/I_Dawon_TSK_STS_REG_010200 (완료·지연·미완료 사유 및 증빙 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_STS_DSH_020000', 'FE', '대화방 실시간 현황 대시보드', 'IOS', 'USER', 'TSK', 'STS', 'DSH', '020000', NULL, '/ios/dawon/tsk/sts/dsh/020000', 'docs/App/Dawon/ios/I_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_STS_DSH_020000', 'BE', '대화방 실시간 현황 대시보드', 'IOS', 'USER', 'TSK', 'STS', 'DSH', '020000', NULL, '/api/ios/dawon/tsk/sts/dsh/020000', 'docs/App/Dawon/ios/I_Dawon_TSK_STS_DSH_020000 (대화방 실시간 현황 대시보드).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_TEM_REG_030000', 'FE', '대화방 팀 등록', 'IOS', 'USER', 'TSK', 'TEM', 'REG', '030000', NULL, '/ios/dawon/tsk/tem/reg/030000', 'docs/App/Dawon/ios/I_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_TEM_REG_030000', 'BE', '대화방 팀 등록', 'IOS', 'USER', 'TSK', 'TEM', 'REG', '030000', NULL, '/api/ios/dawon/tsk/tem/reg/030000', 'docs/App/Dawon/ios/I_Dawon_TSK_TEM_REG_030000 (대화방 팀 등록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_CAL_LST_040000', 'FE', '팀 일정 달력', 'IOS', 'USER', 'TSK', 'CAL', 'LST', '040000', NULL, '/ios/dawon/tsk/cal/lst/040000', 'docs/App/Dawon/ios/I_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_TSK_CAL_LST_040000', 'BE', '팀 일정 달력', 'IOS', 'USER', 'TSK', 'CAL', 'LST', '040000', NULL, '/api/ios/dawon/tsk/cal/lst/040000', 'docs/App/Dawon/ios/I_Dawon_TSK_CAL_LST_040000 (팀 일정 달력).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_SGN_REG_010000', 'FE', '회원 가입', 'IOS', 'USER', 'AUT', 'SGN', 'REG', '010000', NULL, '/ios/dawon/aut/sgn/reg/010000', 'docs/App/Dawon/ios/I_Dawon_AUT_SGN_REG_010000 (회원 가입).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_SGN_REG_010000', 'BE', '회원 가입', 'IOS', 'USER', 'AUT', 'SGN', 'REG', '010000', NULL, '/api/ios/dawon/aut/sgn/reg/010000', 'docs/App/Dawon/ios/I_Dawon_AUT_SGN_REG_010000 (회원 가입).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_LGN_DTL_020000', 'FE', '로그인', 'IOS', 'USER', 'AUT', 'LGN', 'DTL', '020000', NULL, '/ios/dawon/aut/lgn/dtl/020000', 'docs/App/Dawon/ios/I_Dawon_AUT_LGN_DTL_020000 (로그인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_LGN_DTL_020000', 'BE', '로그인', 'IOS', 'USER', 'AUT', 'LGN', 'DTL', '020000', NULL, '/api/ios/dawon/aut/lgn/dtl/020000', 'docs/App/Dawon/ios/I_Dawon_AUT_LGN_DTL_020000 (로그인).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_LGN_UPD_020100', 'FE', '이메일 찾기·비밀번호 변경', 'IOS', 'USER', 'AUT', 'LGN', 'UPD', '020100', 'I_Dawon_AUT_LGN_DTL_020000', '/ios/dawon/aut/lgn/upd/020100', 'docs/App/Dawon/ios/I_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_LGN_UPD_020100', 'BE', '이메일 찾기·비밀번호 변경', 'IOS', 'USER', 'AUT', 'LGN', 'UPD', '020100', 'I_Dawon_AUT_LGN_DTL_020000', '/api/ios/dawon/aut/lgn/upd/020100', 'docs/App/Dawon/ios/I_Dawon_AUT_LGN_UPD_020100 (이메일 찾기·비밀번호 변경).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_DEV_LST_030000', 'FE', '로그인 기기 관리', 'IOS', 'USER', 'AUT', 'DEV', 'LST', '030000', NULL, '/ios/dawon/aut/dev/lst/030000', 'docs/App/Dawon/ios/I_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_AUT_DEV_LST_030000', 'BE', '로그인 기기 관리', 'IOS', 'USER', 'AUT', 'DEV', 'LST', '030000', NULL, '/api/ios/dawon/aut/dev/lst/030000', 'docs/App/Dawon/ios/I_Dawon_AUT_DEV_LST_030000 (로그인 기기 관리).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_INV_REG_020000', 'FE', '회원 초대', 'IOS', 'USER', 'MBR', 'INV', 'REG', '020000', NULL, '/ios/dawon/mbr/inv/reg/020000', 'docs/App/Dawon/ios/I_Dawon_MBR_INV_REG_020000 (회원 초대).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_INV_REG_020000', 'BE', '회원 초대', 'IOS', 'USER', 'MBR', 'INV', 'REG', '020000', NULL, '/api/ios/dawon/mbr/inv/reg/020000', 'docs/App/Dawon/ios/I_Dawon_MBR_INV_REG_020000 (회원 초대).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_FRD_LST_030000', 'FE', '친구 목록', 'IOS', 'USER', 'MBR', 'FRD', 'LST', '030000', NULL, '/ios/dawon/mbr/frd/lst/030000', 'docs/App/Dawon/ios/I_Dawon_MBR_FRD_LST_030000 (친구 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_FRD_LST_030000', 'BE', '친구 목록', 'IOS', 'USER', 'MBR', 'FRD', 'LST', '030000', NULL, '/api/ios/dawon/mbr/frd/lst/030000', 'docs/App/Dawon/ios/I_Dawon_MBR_FRD_LST_030000 (친구 목록).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_FRD_REG_030100', 'FE', '친구 찾기·요청', 'IOS', 'USER', 'MBR', 'FRD', 'REG', '030100', 'I_Dawon_MBR_FRD_LST_030000', '/ios/dawon/mbr/frd/reg/030100', 'docs/App/Dawon/ios/I_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_FRD_REG_030100', 'BE', '친구 찾기·요청', 'IOS', 'USER', 'MBR', 'FRD', 'REG', '030100', 'I_Dawon_MBR_FRD_LST_030000', '/api/ios/dawon/mbr/frd/reg/030100', 'docs/App/Dawon/ios/I_Dawon_MBR_FRD_REG_030100 (친구 찾기·요청).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_INV_LST_020100', 'FE', '받은 초대·소속 수락', 'IOS', 'USER', 'MBR', 'INV', 'LST', '020100', 'I_Dawon_MBR_INV_REG_020000', '/ios/dawon/mbr/inv/lst/020100', 'docs/App/Dawon/ios/I_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_INV_LST_020100', 'BE', '받은 초대·소속 수락', 'IOS', 'USER', 'MBR', 'INV', 'LST', '020100', 'I_Dawon_MBR_INV_REG_020000', '/api/ios/dawon/mbr/inv/lst/020100', 'docs/App/Dawon/ios/I_Dawon_MBR_INV_LST_020100 (받은 초대·소속 수락).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_PLT_LST_010000', 'FE', '공간다원 홈', 'IOS', 'USER', 'HOM', 'PLT', 'LST', '010000', NULL, '/ios/dawon/hom/plt/lst/010000', 'docs/App/Dawon/ios/I_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_PLT_LST_010000', 'BE', '공간다원 홈', 'IOS', 'USER', 'HOM', 'PLT', 'LST', '010000', NULL, '/api/ios/dawon/hom/plt/lst/010000', 'docs/App/Dawon/ios/I_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_PLT_DTL_010100', 'FE', '플랫폼 상세', 'IOS', 'USER', 'HOM', 'PLT', 'DTL', '010100', 'I_Dawon_HOM_PLT_LST_010000', '/ios/dawon/hom/plt/dtl/010100', 'docs/App/Dawon/ios/I_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_PLT_DTL_010100', 'BE', '플랫폼 상세', 'IOS', 'USER', 'HOM', 'PLT', 'DTL', '010100', 'I_Dawon_HOM_PLT_LST_010000', '/api/ios/dawon/hom/plt/dtl/010100', 'docs/App/Dawon/ios/I_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_MYP_DSH_020000', 'FE', '회원 홈', 'IOS', 'USER', 'HOM', 'MYP', 'DSH', '020000', NULL, '/ios/dawon/hom/myp/dsh/020000', 'docs/App/Dawon/ios/I_Dawon_HOM_MYP_DSH_020000 (회원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_MYP_DSH_020000', 'BE', '회원 홈', 'IOS', 'USER', 'HOM', 'MYP', 'DSH', '020000', NULL, '/api/ios/dawon/hom/myp/dsh/020000', 'docs/App/Dawon/ios/I_Dawon_HOM_MYP_DSH_020000 (회원 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_STF_DSH_030000', 'FE', '직원 전용 홈', 'IOS', 'STAFF', 'HOM', 'STF', 'DSH', '030000', NULL, '/ios/dawon/hom/stf/dsh/030000', 'docs/App/Dawon/ios/I_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_STF_DSH_030000', 'BE', '직원 전용 홈', 'IOS', 'STAFF', 'HOM', 'STF', 'DSH', '030000', NULL, '/api/ios/dawon/hom/stf/dsh/030000', 'docs/App/Dawon/ios/I_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_PRF_UPD_040000', 'FE', '회원 정보·사업자 정보', 'IOS', 'USER', 'MBR', 'PRF', 'UPD', '040000', NULL, '/ios/dawon/mbr/prf/upd/040000', 'docs/App/Dawon/ios/I_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_PRF_UPD_040000', 'BE', '회원 정보·사업자 정보', 'IOS', 'USER', 'MBR', 'PRF', 'UPD', '040000', NULL, '/api/ios/dawon/mbr/prf/upd/040000', 'docs/App/Dawon/ios/I_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_PRF_DEL_040100', 'FE', '회원 탈퇴', 'IOS', 'USER', 'MBR', 'PRF', 'DEL', '040100', 'I_Dawon_MBR_PRF_UPD_040000', '/ios/dawon/mbr/prf/del/040100', 'docs/App/Dawon/ios/I_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_PRF_DEL_040100', 'BE', '회원 탈퇴', 'IOS', 'USER', 'MBR', 'PRF', 'DEL', '040100', 'I_Dawon_MBR_PRF_UPD_040000', '/api/ios/dawon/mbr/prf/del/040100', 'docs/App/Dawon/ios/I_Dawon_MBR_PRF_DEL_040100 (회원 탈퇴).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_NTC_LST_050000', 'FE', '알림함', 'IOS', 'USER', 'MBR', 'NTC', 'LST', '050000', NULL, '/ios/dawon/mbr/ntc/lst/050000', 'docs/App/Dawon/ios/I_Dawon_MBR_NTC_LST_050000 (알림함).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_MBR_NTC_LST_050000', 'BE', '알림함', 'IOS', 'USER', 'MBR', 'NTC', 'LST', '050000', NULL, '/api/ios/dawon/mbr/ntc/lst/050000', 'docs/App/Dawon/ios/I_Dawon_MBR_NTC_LST_050000 (알림함).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_TRM_LST_040000', 'FE', '약관 조회', 'IOS', 'USER', 'HOM', 'TRM', 'LST', '040000', NULL, '/ios/dawon/hom/trm/lst/040000', 'docs/App/Dawon/ios/I_Dawon_HOM_TRM_LST_040000 (약관 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM'),
('I_Dawon_HOM_TRM_LST_040000', 'BE', '약관 조회', 'IOS', 'USER', 'HOM', 'TRM', 'LST', '040000', NULL, '/api/ios/dawon/hom/trm/lst/040000', 'docs/App/Dawon/ios/I_Dawon_HOM_TRM_LST_040000 (약관 조회).md', 'ACTIVE', 'SYSTEM', 'SYSTEM');

-- 2026-12-21 제품 구분 (D-26 → D-29): 제품은 공간다원 하나 — 모든 프로그램 SVC_CD = 'DAWON' (DEFAULT)

-- =====================================================================
-- 2026-12-21 회원 구분별 초기 화면 권한 (TB_PGM_AUTH) — docs/Design/13_SYS_AUTH_SITE.md §3
--   ① 일반 사용자 영역 화면(직원 전용 STF 제외): 3개 구분 모두 허용 → 도입 시 기존 화면이 막히지 않음
--   ② 관리자 영역(ADMIN) 화면 + 직원 전용 영역(STAFF, D-29) 화면: STAFF만 허용 (관리자 화면은 requireAdmin을 함께 적용)
--   이후 화면을 채번하면 같은 규칙으로 행을 추가합니다.
-- =====================================================================
INSERT INTO TB_PGM_AUTH (USER_TYPE_CD, PGM_ID, PGM_TYPE_CD, AUTH_EFFECT_CD, REG_USER_ID, MOD_USER_ID)
SELECT T.USER_TYPE_CD, P.PGM_ID, 'FE', 'ALLOW', 'SYSTEM', 'SYSTEM'
  FROM TB_PGM_MGMT P
 CROSS JOIN (SELECT 'GENERAL' AS USER_TYPE_CD UNION ALL SELECT 'STAFF' UNION ALL SELECT 'PLATFORM_PARTNER') T
 WHERE P.PGM_TYPE_CD = 'FE' AND P.PGM_AREA_CD = 'USER';
INSERT INTO TB_PGM_AUTH (USER_TYPE_CD, PGM_ID, PGM_TYPE_CD, AUTH_EFFECT_CD, REG_USER_ID, MOD_USER_ID)
SELECT 'STAFF', P.PGM_ID, 'FE', 'ALLOW', 'SYSTEM', 'SYSTEM'
  FROM TB_PGM_MGMT P
 WHERE P.PGM_TYPE_CD = 'FE' AND P.PGM_AREA_CD IN ('ADMIN', 'STAFF');

-- =====================================================================
-- 이미 테이블을 만든 DB에 적용할 변경분 (최초 설치 시에는 실행하지 마세요)
-- =====================================================================
-- ALTER TABLE TB_USER     ADD COLUMN USER_ROLE_CD VARCHAR(30) NOT NULL DEFAULT 'USER' COMMENT '사용자권한 (USER_ROLE: USER/ADMIN)' AFTER USER_STS_CD;
-- ALTER TABLE TB_USER     ADD KEY IX_USER_03 (USER_ROLE_CD, USER_STS_CD);
-- ALTER TABLE TB_PGM_MGMT ADD COLUMN PGM_AREA_CD VARCHAR(30) NOT NULL DEFAULT 'USER' COMMENT '영역 (PGM_AREA: USER/ADMIN)' AFTER CHANNEL_CD;
-- ALTER TABLE TB_PGM_MGMT ADD KEY IX_PGM_MGMT_02 (CHANNEL_CD, PGM_AREA_CD);
-- [2026-12-20 확장] 아래 ALTER 실행 후, 이 파일의 13~29번 CREATE 문과 확장 INSERT 문을 실행하세요.
-- ALTER TABLE TB_TASK_ITEM ADD COLUMN TEAM_ID CHAR(10) NULL COMMENT '팀ID (NULL = 대화방 전체 일정)' AFTER ROOM_ID;
-- ALTER TABLE TB_TASK_ITEM ADD COLUMN ALL_DAY_YN CHAR(1) NOT NULL DEFAULT 'N' COMMENT '종일 일정 여부' AFTER DUE_DT;
-- ALTER TABLE TB_TASK_ITEM ADD KEY IX_TASK_ITEM_04 (ROOM_ID, TEAM_ID, START_DT);
-- [2026-12-20 회원·인증·친구 확장] 회원번호 형식(U + 9자리 → 숫자 15자리)과 TB_USER 개인정보 컬럼이 바뀌므로
--   운영 데이터가 있는 DB는 ALTER가 아니라 이관 스크립트로 전환합니다(별도 승인). 순서:
--   ① 회원 참조 FK 해제 → ② TB_USER.USER_ID 및 회원 참조 컬럼 13개 CHAR(15) 변경, 기존 'U000000001' → '000000000000001' 변환
--   ③ EMAIL·MOBILE_NO를 common/crypto.js로 암호화해 *_ENC·*_HASH에 저장 → 원문 컬럼·LOGIN_ID 삭제 → ④ FK 재생성
--   ⑤ TB_CHAT_ROOM.DIRECT_KEY VARCHAR(31) 재계산, TB_DLV_COMPANY.ROOM_ID, TB_DLV_REQ.SLIP_NO(기존 행은 일자별 순번 부여) 추가
--   ⑥ 30~36번 CREATE 문과 확장 INSERT 문 실행
-- [2026-12-20 회원·인증·친구 MD 작성] 이관 후 아래 ALTER와 37번 CREATE, 코드 CG000045~046·CD00000150~156 INSERT 실행
-- ALTER TABLE TB_USER ADD COLUMN MOBILE_RELEASE_DT DATETIME NULL COMMENT '휴대전화 번호 해제일시' AFTER MOBILE_VERIFY_DT;
-- ALTER TABLE TB_USER ADD COLUMN FRIEND_REQ_LIMIT_DT DATETIME NULL COMMENT '친구 요청 제한 종료일시' AFTER PHONE_SEARCH_YN;
-- ALTER TABLE TB_USER ADD KEY IX_USER_05 (MOBILE_RELEASE_DT);
-- UPDATE TB_PGM_MGMT SET PGM_STS_CD = 'ACTIVE', MOD_USER_ID = 'SYSTEM' WHERE LRG_CD IN ('AUT', 'MBR') AND MID_CD IN ('SGN', 'LGN', 'DEV', 'INV', 'FRD');
-- [2026-12-20 후속 수정 F-07~F-13] 아래 ALTER 실행 후 코드 CG000047~048·CD00000157~163, 프로그램 MBR_INV_LST 6행 INSERT 실행
--   (기존 소속 행은 DEFAULT 'ACCEPTED'로 수락 처리됨, ACCEPT_DT는 REG_DT로 채움)
-- ALTER TABLE TB_MEMBER_GROUP    ADD COLUMN JOIN_STS_CD VARCHAR(30) NOT NULL DEFAULT 'ACCEPTED' COMMENT '가입 수락 상태' AFTER MBR_ALIAS_NM, ADD COLUMN ACCEPT_DT DATETIME NULL COMMENT '본인 수락일시' AFTER JOIN_STS_CD, ADD KEY IX_MEMBER_GROUP_02 (USER_ID, JOIN_STS_CD);
-- ALTER TABLE TB_DLV_COMPANY_MBR ADD COLUMN JOIN_STS_CD VARCHAR(30) NOT NULL DEFAULT 'ACCEPTED' COMMENT '소속 수락 상태' AFTER JOIN_DT, ADD COLUMN ACCEPT_DT DATETIME NULL COMMENT '본인 수락일시' AFTER JOIN_STS_CD, ADD KEY IX_DLV_COMPANY_MBR_03 (USER_ID, JOIN_STS_CD);
-- ALTER TABLE TB_DLV_PARTNER_MBR ADD COLUMN JOIN_STS_CD VARCHAR(30) NOT NULL DEFAULT 'ACCEPTED' COMMENT '소속 수락 상태' AFTER ACTIVE_YN, ADD COLUMN ACCEPT_DT DATETIME NULL COMMENT '본인 수락일시' AFTER JOIN_STS_CD, ADD KEY IX_DLV_PARTNER_MBR_03 (USER_ID, JOIN_STS_CD);
-- ALTER TABLE TB_CHAT_ROOM_MBR   ADD COLUMN NOTI_LEVEL_CD VARCHAR(30) NOT NULL DEFAULT 'ALL' COMMENT '방별 알림 단계' AFTER NOTI_YN;
-- UPDATE TB_CHAT_ROOM_MBR SET NOTI_LEVEL_CD = 'OFF', MOD_USER_ID = 'SYSTEM' WHERE NOTI_YN = 'N';
-- UPDATE TB_MEMBER_GROUP SET ACCEPT_DT = REG_DT, MOD_USER_ID = 'SYSTEM' WHERE ACCEPT_DT IS NULL;  (TB_DLV_COMPANY_MBR·TB_DLV_PARTNER_MBR 동일)

-- [2026-12-21 회원 구분·화면 권한·사이트 관리 (D-24)] 아래 ALTER 실행 후 38~42번 CREATE, 코드 CG000049~055·CD00000164~195,
--   프로그램 SYS 6행·HOM 24행, TB_PGM_AUTH 초기 권한 INSERT 실행 (기존 회원은 DEFAULT 'GENERAL', 직원은 운영자가 STAFF로 지정)
-- ALTER TABLE TB_USER ADD COLUMN USER_TYPE_CD VARCHAR(30) NOT NULL DEFAULT 'GENERAL' COMMENT '회원 구분 (USER_TYPE)' AFTER USER_ROLE_CD;
-- ALTER TABLE TB_USER ADD KEY IX_USER_06 (USER_TYPE_CD, USER_STS_CD);

-- [2026-12-21 공간다원 홈페이지 (D-25)] 43~46번 CREATE, 코드 CG000056~057·CD00000196~201, 플랫폼 초기 데이터 INSERT 실행 후
-- UPDATE TB_PGM_MGMT SET PGM_STS_CD = 'ACTIVE', MOD_USER_ID = 'SYSTEM' WHERE LRG_CD = 'HOM';  (DOC_PATH는 위 INSERT와 같게)

-- [2026-12-21 ID 채번 체계 변경 (D-26)] 개발 DB 생성 전이라 위 INSERT를 새 ID로 다시 적재하면 됩니다. 이미 적재한 DB는:
--   ① TB_PGM_AUTH·TB_USER_PGM_AUTH FK 해제 → ② 아래 ALTER와 코드 CG000058·CD00000202~203 INSERT
--   ③ TB_PGM_MGMT·TB_PGM_AUTH·TB_USER_PGM_AUTH·TB_NOTICE_MSG.LINK_PGM_ID의 옛 ID를 PROGRAM_LIST.md §9 대응표로 UPDATE
--      (URL_PATH·DOC_PATH는 위 INSERT 값으로) → ④ FK 재생성 → ⑤ 위 SVC_CD UPDATE 실행
-- ALTER TABLE TB_PGM_MGMT ADD COLUMN SVC_CD VARCHAR(30) NOT NULL DEFAULT 'MEERKAT' COMMENT '제품 (SVC: DAWON/MEERKAT)' AFTER PGM_AREA_CD;
-- ALTER TABLE TB_PGM_MGMT ADD KEY IX_PGM_MGMT_03 (SVC_CD, CHANNEL_CD, PGM_AREA_CD), ADD CONSTRAINT CK_PGM_MGMT_01 CHECK (SVC_CD IN ('DAWON', 'MEERKAT'));

-- [2026-12-21 공간다원 단일 제품 (D-29)] 이미 적재한 DB는 (FK 확인을 끄고) 아래를 한 트랜잭션으로 실행합니다:
--   UPDATE TB_PGM_MGMT SET PGM_ID = REPLACE(PGM_ID, '_MeerKat_', '_Dawon_'), PARENT_PGM_ID = REPLACE(PARENT_PGM_ID, '_MeerKat_', '_Dawon_'),
--          URL_PATH = REPLACE(URL_PATH, '/meerkat/', '/dawon/'), DOC_PATH = REPLACE(REPLACE(DOC_PATH, '/MeerKat/', '/Dawon/'), '_MeerKat_', '_Dawon_'), SVC_CD = 'DAWON';
--   UPDATE TB_PGM_AUTH / TB_USER_PGM_AUTH SET PGM_ID = REPLACE(PGM_ID, '_MeerKat_', '_Dawon_'); TB_NOTICE_MSG.LINK_PGM_ID 도 같게
--   ALTER TABLE TB_PGM_MGMT ALTER SVC_CD SET DEFAULT 'DAWON', DROP CONSTRAINT CK_PGM_MGMT_01, ADD CONSTRAINT CK_PGM_MGMT_01 CHECK (SVC_CD IN ('DAWON'));
--   코드 CD00000204 INSERT, CD00000203 USE_YN = 'N', HOM_STF 4행 PGM_AREA_CD = 'STAFF', 플랫폼 HP00000005 UPDATE (위 초기 데이터와 같게)

-- [2026-12-25 회원 사업자 정보·중복 요청 (D-34)] 컬럼을 더하는 테이블(TB_USER·TB_DLV_REQ)은 ALTER 대신 아래 절차로 바꿉니다.
--   ① 데이터 백업: mysqldump 파일(STORAGE_ROOT\gonggandawon\Backup\) + CREATE TABLE {테이블}_BAK_{YYYYMMDD} AS SELECT * FROM {테이블}
--   ② SET FOREIGN_KEY_CHECKS = 0 → DROP TABLE {테이블} (다른 테이블의 FK 정의는 남아 다시 이어짐: TB_USER 23개, TB_DLV_REQ 5개)
--   ③ 이 파일의 새 CREATE TABLE 실행
--   ④ 원복: INSERT INTO {테이블} (기존 컬럼 목록) SELECT 기존 컬럼 목록 FROM {테이블}_BAK_… (새 컬럼은 기본값)
--   ⑤ 건수·기존 컬럼 값 비교, 참조 FK 수 확인 → SET FOREIGN_KEY_CHECKS = 1 → 백업 테이블 삭제(파일 백업은 보관)
--   이어서 코드 CG000060~062·CD00000208~217, 프로그램 MBR_PRF 6행, 화면 권한(사용자 화면 3구분 ALLOW·관리자 화면 STAFF) INSERT

-- [2027-01-01 공통 코드·메시지 관리, 알림함 (D-60)] 이미 적재한 DB는 아래 ALTER 뒤 D-60 메시지·프로그램 INSERT와 EXT_YN UPDATE,
--   새 화면 5개의 TB_PGM_AUTH(회원 화면 3구분·관리자 화면 STAFF) INSERT 실행
-- ALTER TABLE TB_COMM_CODE_GRP ADD COLUMN EXT_YN CHAR(1) NOT NULL DEFAULT 'N' COMMENT '화면에서 항목 추가·사용 중지 허용 여부 (Y: 서버 규칙에 쓰지 않는 목록만)' AFTER GRP_DESC;

-- [2027-01-01 공통 파일 저장 키 (D-63)] 이미 적재한 DB는 아래 ALTER 실행 (파일 행이 있으면 저장 키 값을 먼저 맞춤)
-- ALTER TABLE TB_COMM_FILE CHANGE R2_OBJECT_KEY SAVE_KEY VARCHAR(300) NOT NULL, ADD COLUMN FILE_STORE_CD VARCHAR(30) NOT NULL DEFAULT 'LOCAL' AFTER SAVE_KEY;

-- [2027-01-01 회원 탈퇴 (D-70)] 이미 적재한 DB는 아래 ALTER 뒤 D-70 코드·메시지·프로그램 6행과 화면 권한(회원 화면 3구분·관리자 화면 STAFF) INSERT
-- ALTER TABLE TB_USER ADD COLUMN WITHDRAW_DT DATETIME NULL COMMENT '탈퇴일시 (2027-01-01 D-70, 이때 개인정보를 모두 지움)' AFTER LAST_LOGIN_DT, ADD COLUMN WITHDRAW_REASON_CD VARCHAR(30) NULL COMMENT '탈퇴 이유 (WITHDRAW_REASON, 본인이 고른 경우만)' AFTER WITHDRAW_DT, ADD COLUMN WITHDRAW_PROC_CN VARCHAR(500) NULL COMMENT '관리자가 대신 처리한 사유 (본인 탈퇴는 NULL, 처리자는 MOD_USER_ID)' AFTER WITHDRAW_REASON_CD, ADD KEY IX_USER_09 (WITHDRAW_DT);

-- [2027-01-02 앱 회원 정보 (D-72)] 이미 적재한 DB는 메시지 MBR_E_0034·0035, MBR_I_0035·0036 INSERT만 실행
-- [2027-01-01 앱을 안드로이드와 iOS로 분리 (D-72)] 이미 적재한 DB는 CD00000277~278과 iOS 프로그램 52행 INSERT 뒤 아래를 실행하고, iOS 화면 26개의 TB_PGM_AUTH(회원 화면 3구분·직원 전용 홈 STAFF) INSERT
-- UPDATE TB_COMM_CODE_DTL SET USE_YN = 'N', MOD_USER_ID = 'SYSTEM' WHERE CODE_DTL_ID = 'CD00000036';
-- UPDATE TB_PGM_MGMT SET CHANNEL_CD = 'ANDROID', URL_PATH = REPLACE(URL_PATH, '/app/dawon', '/android/dawon'), DOC_PATH = REPLACE(DOC_PATH, 'docs/App/Dawon/A_', 'docs/App/Dawon/android/A_'), MOD_USER_ID = 'SYSTEM' WHERE CHANNEL_CD = 'APP';

-- =====================================================================
-- 최초 관리자 지정 (운영자가 직접 실행 — 회원가입 후 해당 USER_ID로 변경)
-- =====================================================================
-- UPDATE TB_USER SET USER_ROLE_CD = 'ADMIN', USER_TYPE_CD = 'STAFF', MOD_USER_ID = 'SYSTEM' WHERE USER_ID = '000000000000001';
--   (관리자 화면·사이트 관리는 USER_ROLE_CD = 'ADMIN' AND USER_TYPE_CD = 'STAFF' 회원만 사용)
