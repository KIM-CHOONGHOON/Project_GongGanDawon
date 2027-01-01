// 직원·관리자 메뉴 데이터 — 공통 인프라 (DESIGN_SYSTEM.md §7.2, PROGRAM_LIST.md §4.14)
// 대분류(category) → 중분류(group) → 화면(item) 3단계. 사이드바(WebAdminLayout)와
// 직원 전용 홈(W_Dawon_HOM_STF_DSH_030000)의 바로가기가 이 목록 하나로 그립니다.
// 화면이 늘면 이 파일에 항목만 추가합니다.
//   area: 'STAFF' = 직원 전용 영역(일반 경로) / 'ADMIN' = 관리자 영역(USER_ROLE_CD='ADMIN' 도 필요)
import {
  IconLayoutDashboard,
  IconUsers,
  IconLock,
  IconMessages,
  IconCalendarCheck,
  IconWorld,
  IconSettings,
  IconFolderCode,
} from '@tabler/icons-react';
import { CALENDAR_PATH, FRIEND_FIND_PATH, FRIEND_PATH, GROUP_PATH, GROUP_REG_PATH, INVITE_INBOX_PATH, INVITE_PATH, NOTICE_PATH, PROJECT_PATH, PROJECT_REG_PATH, PROMPT_WIZARD_PATH, STAFF_HOME_PATH } from '../router/paths.js';

const A = (pgmId, label) => {
  // W_Dawon_CHT_ROM_LST_510000 → /web/admin/dawon/cht/rom/lst/510000
  const [, , lrg, mid, sml, seq] = pgmId.split('_');
  return { pgmId, label, area: 'ADMIN', path: `/web/admin/dawon/${lrg}/${mid}/${sml}/${seq}`.toLowerCase() };
};

export const STAFF_MENU = [
  {
    id: 'dashboard', label: '현황', Icon: IconLayoutDashboard,
    groups: [
      { label: '홈', items: [{ pgmId: 'W_Dawon_HOM_STF_DSH_030000', label: '직원 전용 홈', area: 'STAFF', path: STAFF_HOME_PATH }] },
      // 회원과 함께 쓰는 화면을 직원 레이아웃에서 씀 (2027-01-01, D-60)
      { label: '알림', items: [{ pgmId: 'W_Dawon_MBR_NTC_LST_050000', label: '알림함', area: 'STAFF', path: NOTICE_PATH }] },
    ],
  },
  // 프로젝트 관리 (2027-01-01, D-50) — 공간다원이 기획·개발·유지보수하는 플랫폼을 관리하는 중심 메뉴
  {
    id: 'project', label: '프로젝트 관리', Icon: IconFolderCode,
    groups: [
      { label: '프로젝트', items: [
        { pgmId: 'W_Dawon_PRJ_INF_LST_010000', label: '프로젝트 목록', area: 'STAFF', path: PROJECT_PATH },
        { pgmId: 'W_Dawon_PRJ_INF_REG_010150', label: '프로젝트 기본정보 등록', area: 'STAFF', path: PROJECT_REG_PATH },
      ] },
      { label: 'AI 프롬프트', items: [
        { pgmId: 'W_Dawon_PRJ_AIP_WIZ_010100', label: 'AI 프롬프트 생성 마법사', area: 'STAFF', path: PROMPT_WIZARD_PATH },
        A('W_Dawon_PRJ_AIP_APR_510100', '프롬프트 승인·반려'),
      ] },
    ],
  },
  {
    id: 'member', label: '회원 관리', Icon: IconUsers,
    groups: [
      // 회원과 함께 쓰는 화면을 직원 레이아웃에서 씀 (2027-01-01, D-64)
      { label: '내 친구·그룹', items: [
        { pgmId: 'W_Dawon_MBR_FRD_LST_030000', label: '친구', area: 'STAFF', path: FRIEND_PATH },
        { pgmId: 'W_Dawon_MBR_FRD_REG_030100', label: '친구 찾기', area: 'STAFF', path: FRIEND_FIND_PATH },
        { pgmId: 'W_Dawon_MBR_GRP_LST_010000', label: '내 그룹', area: 'STAFF', path: GROUP_PATH },
        { pgmId: 'W_Dawon_MBR_GRP_REG_010100', label: '그룹 만들기', area: 'STAFF', path: GROUP_REG_PATH },
        { pgmId: 'W_Dawon_MBR_INV_LST_020100', label: '받은 초대', area: 'STAFF', path: INVITE_INBOX_PATH },
        { pgmId: 'W_Dawon_MBR_INV_REG_020000', label: '초대하기', area: 'STAFF', path: INVITE_PATH },
      ] },
      { label: '그룹·회원', items: [A('W_Dawon_MBR_GRP_LST_510000', '전체 그룹·회원 관리 목록'), A('W_Dawon_MBR_GRP_REG_510100', '회원·그룹 대리 및 일괄 등록'), A('W_Dawon_MBR_PRF_UPD_540000', '사업자 정보 확인'), A('W_Dawon_MBR_PRF_DEL_540100', '탈퇴 현황·대신 처리')] },
      { label: '초대·소속', items: [A('W_Dawon_MBR_INV_REG_520000', '초대 현황'), A('W_Dawon_MBR_INV_LST_520100', '소속 수락 현황')] },
      { label: '친구·신고', items: [A('W_Dawon_MBR_FRD_LST_530000', '친구 요청·신고 현황'), A('W_Dawon_MBR_FRD_REG_530100', '친구 요청 제한 관리')] },
      { label: '알림', items: [A('W_Dawon_MBR_NTC_LST_550000', '알림 발송 현황')] },
    ],
  },
  {
    id: 'auth', label: '인증·로그인 관리', Icon: IconLock,
    groups: [
      { label: '가입', items: [A('W_Dawon_AUT_SGN_REG_510000', '가입·인증 현황')] },
      { label: '로그인', items: [A('W_Dawon_AUT_LGN_DTL_520000', '로그인 이력 조회·잠금 해제'), A('W_Dawon_AUT_LGN_UPD_520100', '비밀번호 변경 이력 조회')] },
      { label: '기기', items: [A('W_Dawon_AUT_DEV_LST_530000', '회원 기기 조회·강제 로그아웃')] },
    ],
  },
  {
    id: 'chat', label: '대화방 관리', Icon: IconMessages,
    groups: [
      // 직원이 회원과 직접 대화하는 화면 — 일반 영역 화면을 직원 레이아웃에서 씀 (2026-12-25, D-32)
      { label: '직원 대화', items: [
        { pgmId: 'W_Dawon_CHT_ROM_LST_010000', label: '직원 대화방', area: 'STAFF', path: '/web/dawon/cht/rom/lst/010000' },
        { pgmId: 'W_Dawon_CHT_ROM_REG_010100', label: '새 대화 열기', area: 'STAFF', path: '/web/dawon/cht/rom/reg/010100' },
      ] },
      { label: '대화방', items: [A('W_Dawon_CHT_ROM_LST_510000', '전체 대화방 목록'), A('W_Dawon_CHT_ROM_REG_510100', '그룹 공지 대화방 일괄 개설'), A('W_Dawon_CHT_ROM_DTL_520000', '대화방 운영 관리')] },
    ],
  },
  {
    id: 'task', label: '업무·일정 관리', Icon: IconCalendarCheck,
    groups: [
      { label: '내 일정', items: [{ pgmId: 'W_Dawon_TSK_CAL_LST_040000', label: '일정 달력', area: 'STAFF', path: CALENDAR_PATH }] }, // 회원과 함께 쓰는 화면 (2027-01-01, D-63)
      { label: '업무 배정', items: [A('W_Dawon_TSK_SHR_REG_510000', '관리자 업무 배정 등록')] },
      { label: '업무 상태', items: [A('W_Dawon_TSK_STS_REG_510200', '업무 상태 이력·증빙 관리'), A('W_Dawon_TSK_STS_DSH_520000', '전체 업무 현황 대시보드')] },
      { label: '팀·일정', items: [A('W_Dawon_TSK_TEM_REG_530000', '전체 팀 관리'), A('W_Dawon_TSK_CAL_LST_540000', '전체 팀 일정 현황')] },
    ],
  },
  {
    id: 'homepage', label: '홈페이지 관리', Icon: IconWorld,
    groups: [
      { label: '플랫폼', items: [A('W_Dawon_HOM_PLT_LST_510000', '홈페이지 플랫폼 노출 관리'), A('W_Dawon_HOM_PLT_DTL_510100', '플랫폼 영상 관리')] },
      { label: '공지', items: [A('W_Dawon_HOM_MYP_DSH_520000', '홈페이지 공지 관리')] },
      { label: '약관', items: [A('W_Dawon_HOM_TRM_LST_540000', '약관 등록·게시 관리')] },
      { label: '문자', items: [A('W_Dawon_HOM_STF_DSH_530000', '앱 링크 문자 발송 현황')] },
    ],
  },
  {
    id: 'system', label: '시스템 관리', Icon: IconSettings,
    groups: [
      { label: '화면 권한', items: [A('W_Dawon_SYS_PGM_MNG_510000', '회원 구분별 화면 권한 관리'), A('W_Dawon_SYS_PGM_MNG_510100', '회원별 권한 예외 관리')] },
      { label: '사이트·키', items: [A('W_Dawon_SYS_SIT_MNG_520000', '사이트·키 관리')] },
      { label: '공통 기준', items: [A('W_Dawon_SYS_COD_MNG_540000', '공통 코드 관리'), A('W_Dawon_SYS_MSG_MNG_550000', '공통 메시지 관리')] },
      { label: '디자인', items: [A('W_Dawon_SYS_SYM_MNG_530000', '공간톡 심볼 관리')] },
    ],
  },
];

/**
 * 로그인한 사람이 볼 수 있는 메뉴만 남깁니다.
 * - 화면은 로그인 응답 pgmAuth[] 에 있어야 하고(서버가 다시 확인), 관리자 영역은 USER_ROLE_CD='ADMIN' 도 필요합니다.
 * - 화면이 하나도 없는 중분류·대분류는 뺍니다.
 */
export function visibleMenu(user, pgmAuth) {
  const allowed = new Set(Array.isArray(pgmAuth) ? pgmAuth : []);
  const isAdmin = user?.userRoleCd === 'ADMIN';
  return STAFF_MENU.map((cat) => {
    const groups = cat.groups
      .map((g) => ({ ...g, items: g.items.filter((i) => allowed.has(i.pgmId) && (i.area !== 'ADMIN' || isAdmin)) }))
      .filter((g) => g.items.length);
    return { ...cat, groups, screenCnt: groups.reduce((n, g) => n + g.items.length, 0) };
  }).filter((cat) => cat.screenCnt);
}

/** 경로로 메뉴 위치 찾기 — { cat, group, item } 또는 null */
export function findMenuByPath(pathname) {
  for (const cat of STAFF_MENU) {
    for (const group of cat.groups) {
      const item = group.items.find((i) => pathname === i.path || pathname.startsWith(`${i.path}/`));
      if (item) return { cat, group, item };
    }
  }
  return null;
}
