// 알림의 이동 화면 — LINK_PGM_ID 는 늘 WEB ID(W_…)라 같은 번호의 앱 화면으로 바꿔 찾습니다. 화면 없이 시험할 수 있는 순수 함수.
import type { RootStack } from '../navigation/types';

export type Go = { [K in keyof RootStack]: { name: K; params?: RootStack[K] } }[keyof RootStack];
/** 갈 수 있는 화면. 없거나 권한이 없으면 null, 관리자 화면이면 'PC' */
export function noticeTarget(linkPgmId: string | null, taskId: string | null, can: (id: string) => boolean, needMobile = false): Go | 'PC' | null {
  const m = /^W_(Dawon_[A-Z]{3}_[A-Z]{3}_[A-Z]{3}_(\d{2})\d{4})$/.exec(linkPgmId ?? '');
  if (!m) return null;
  if (Number(m[2]) > 50 || m[1]!.startsWith('Dawon_PRJ_')) return 'PC';
  const id = `I_${m[1]}`;
  if (!can(id)) return null;
  switch (id) {
    case 'I_Dawon_MBR_FRD_LST_030000': return { name: 'Main', params: { screen: 'friends' } };
    case 'I_Dawon_CHT_ROM_LST_010000': return { name: 'Main', params: { screen: 'chats' } };
    case 'I_Dawon_TSK_CAL_LST_040000': return { name: 'Main', params: { screen: 'tasks' } };
    case 'I_Dawon_TSK_STS_REG_010200': return taskId ? { name: id, params: { taskId } } : null;
    case 'I_Dawon_AUT_LGN_UPD_020100': return { name: id, params: { mode: needMobile ? 'mobile' : 'change' } };
    case 'I_Dawon_AUT_DEV_LST_030000':
    case 'I_Dawon_MBR_GRP_LST_010000':
    case 'I_Dawon_MBR_INV_LST_020100':
    case 'I_Dawon_MBR_INV_REG_020000':
    case 'I_Dawon_MBR_PRF_UPD_040000': return { name: id };
    default: return null;
  }
}
