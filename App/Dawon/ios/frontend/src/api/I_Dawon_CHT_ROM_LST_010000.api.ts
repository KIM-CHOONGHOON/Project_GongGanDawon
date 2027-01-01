// I_Dawon_CHT_ROM_LST_010000 (대화방 목록) — 이 화면의 API
import { http } from './http';

export type RoomTab = 'ALL' | 'PERSONAL' | 'STAFF';
export type RoomRow = { roomId: string; roomTypeCd: string; roomNm: string; oneToOneYn: 'Y' | 'N'; peerLeftYn: 'Y' | 'N'; mbrCnt: number; lastMsgCn: string; lastMsgDt: string; unreadCnt: number; alertTaskCnt: number; notiLevelCd: string };
export type RoomList = { tabCd: RoomTab; rooms: RoomRow[]; tabUnread: Record<RoomTab, number>; totalUnreadMsgCnt: number };

export const fetchRooms = (tabCd: RoomTab, keyword?: string) => http.get<RoomList>('/cht/rom/lst/010000', { tabCd, keyword });
