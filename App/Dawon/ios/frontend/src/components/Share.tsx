import { Share } from 'react-native';
import { SITE_URL } from '../lib/config';
import { inTurn } from '../lib/modalGate';

export const friendLink = (cd: string) => `${SITE_URL}/f/${cd}`;
export const inviteLink = (cd: string) => `${SITE_URL}/i/${cd}`;
/** 휴대전화의 공유 창 — 회원이 고른 앱(문자·메신저)으로 보냅니다. 서버는 문자를 보내지 않습니다 */
export const shareText = (message: string) => inTurn(() => Share.share({ message })).catch(() => {});
