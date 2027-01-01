// 영역별 첫 화면 경로 — 공통 인프라 (로고 링크 대상, DESIGN_SYSTEM.md §5.1)
export const HOME_PATH = '/web/dawon/hom/plt/lst/010000';            // W_Dawon_HOM_PLT_LST_010000 공간다원 홈
export const MEMBER_HOME_PATH = '/web/dawon/hom/myp/dsh/020000';     // W_Dawon_HOM_MYP_DSH_020000 회원 홈
export const PLATFORM_DETAIL_PATH = '/web/dawon/hom/plt/dtl/010100'; // W_Dawon_HOM_PLT_DTL_010100 플랫폼 상세 (?platformId=, 2027-01-01, D-65)
export const STAFF_HOME_PATH = '/web/dawon/hom/stf/dsh/030000';      // W_Dawon_HOM_STF_DSH_030000 직원 전용 홈
export const PROJECT_PATH = '/web/dawon/prj/inf/lst/010000';         // W_Dawon_PRJ_INF_LST_010000 프로젝트 목록 (2027-01-01, D-50)
export const PROJECT_REG_PATH = '/web/dawon/prj/inf/reg/010150';     // W_Dawon_PRJ_INF_REG_010150 프로젝트 기본정보 등록 (?prjId= 수정)
export const PROMPT_WIZARD_PATH = '/web/dawon/prj/aip/wiz/010100';   // W_Dawon_PRJ_AIP_WIZ_010100 AI 프롬프트 생성 마법사 (?prjId=)
export const PROMPT_APPROVAL_PATH = '/web/admin/dawon/prj/aip/apr/510100'; // W_Dawon_PRJ_AIP_APR_510100 프롬프트 승인·반려
export const INVITE_INBOX_PATH = '/web/dawon/mbr/inv/lst/020100';    // W_Dawon_MBR_INV_LST_020100 받은 초대·소속 수락 (2026-12-25)
export const FRIEND_PATH = '/web/dawon/mbr/frd/lst/030000';          // W_Dawon_MBR_FRD_LST_030000 친구 목록 (2027-01-01, D-64)
export const FRIEND_FIND_PATH = '/web/dawon/mbr/frd/reg/030100';     // W_Dawon_MBR_FRD_REG_030100 친구 찾기·요청 (?code=)
export const GROUP_PATH = '/web/dawon/mbr/grp/lst/010000';           // W_Dawon_MBR_GRP_LST_010000 회원 그룹 목록 (?grpId=)
export const GROUP_REG_PATH = '/web/dawon/mbr/grp/reg/010100';       // W_Dawon_MBR_GRP_REG_010100 그룹 만들기·회원 추가 (?grpId=&edit=Y)
export const INVITE_PATH = '/web/dawon/mbr/inv/reg/020000';          // W_Dawon_MBR_INV_REG_020000 회원 초대 (?grpId=)
export const NOTICE_PATH = '/web/dawon/mbr/ntc/lst/050000';          // W_Dawon_MBR_NTC_LST_050000 알림함 (2027-01-01, D-60)
export const PROFILE_PATH = '/web/dawon/mbr/prf/upd/040000';      // W_Dawon_MBR_PRF_UPD_040000 회원 정보·사업자 정보 (2026-12-25, D-34)
export const WITHDRAW_PATH = '/web/dawon/mbr/prf/del/040100';     // W_Dawon_MBR_PRF_DEL_040100 회원 탈퇴 (2027-01-01, D-70)
export const CHAT_PATH = '/web/dawon/cht/rom/lst/010000';            // W_Dawon_CHT_ROM_LST_010000 대화방 목록 (+ /:roomId 대화방 메인, 2026-12-25)
export const CALENDAR_PATH = '/web/dawon/tsk/cal/lst/040000';        // W_Dawon_TSK_CAL_LST_040000 팀 일정 달력 (?roomId=, 2027-01-01, D-63)
export const TASK_DASH_PATH = '/web/dawon/tsk/sts/dsh/020000';       // W_Dawon_TSK_STS_DSH_020000 대화방 현황 (?roomId=)
export const TASK_DETAIL_PATH = '/web/dawon/tsk/sts/reg/010200';     // W_Dawon_TSK_STS_REG_010200 일정 상세 (?taskId=) — 달력 위에 창으로 열림
export const TASK_FORM_PATH = '/web/dawon/tsk/shr/reg/010000';       // W_Dawon_TSK_SHR_REG_010000 일정 등록 (?roomId=)
export const TEAM_PATH = '/web/dawon/tsk/tem/reg/030000';            // W_Dawon_TSK_TEM_REG_030000 대화방 팀 (?roomId=)
export const NEW_CHAT_PATH = '/web/dawon/cht/rom/reg/010100';        // W_Dawon_CHT_ROM_REG_010100 대화방 개설 (모달)
export const TERMS_PATH = '/web/dawon/hom/trm/lst/040000';           // W_Dawon_HOM_TRM_LST_040000 약관 조회 (?type=&ver=, 2027-01-01, D-61)
export const SIGNUP_PATH = '/web/dawon/aut/sgn/reg/010000';          // W_Dawon_AUT_SGN_REG_010000 회원 가입 (모달)
export const LOGIN_PATH = '/web/dawon/aut/lgn/dtl/020000';           // W_Dawon_AUT_LGN_DTL_020000 로그인 (모달)
export const FIND_ACCOUNT_PATH = '/web/dawon/aut/lgn/upd/020100';    // W_Dawon_AUT_LGN_UPD_020100 이메일 찾기·비밀번호 변경 (?tab=find|reset|change|mobile)
export const DEVICE_PATH = '/web/dawon/aut/dev/lst/030000';          // W_Dawon_AUT_DEV_LST_030000 로그인 기기 관리 (2027-01-01, D-62)
/** WEB 화면 ID → 화면 경로 (Root 51 이상은 관리자 영역). 알림의 이동 화면(LINK_PGM_ID)에 씁니다. WEB 화면이 아니면 null */
export function pgmPath(pgmId) {
  const m = /^W_Dawon_([A-Z]{3})_([A-Z]{3})_([A-Z]{3})_(\d{6})$/.exec(pgmId ?? '');
  if (!m) return null;
  const admin = Number(m[4].slice(0, 2)) > 50 ? '/admin' : '';
  return `/web${admin}/dawon/${m[1]}/${m[2]}/${m[3]}/${m[4]}`.toLowerCase();
}
export const ADMIN_HOME_PATH = '/web/admin/dawon/hom/plt/lst/510000'; // W_Dawon_HOM_PLT_LST_510000 (관리자 첫 화면)
