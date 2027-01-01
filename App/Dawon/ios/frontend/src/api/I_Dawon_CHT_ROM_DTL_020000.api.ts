// I_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인) — 이 화면의 API. 메시지는 소켓 message:send 로 보냅니다.
import { http } from './http';

const BASE = '/cht/rom/dtl/020000';
type Yn = 'Y' | 'N';
export type TaskSts = 'PENDING' | 'DONE' | 'DELAYED' | 'INCOMPLETE';
export type TaskCard = { taskId: string; taskTypeCd: string; taskTitle: string; startDt: string | null; dueDt: string | null; allDayYn: Yn; taskStsCd: TaskSts; cancelYn: Yn };
export type Msg = { msgId: string; sendUserId: string; sendDispNm: string | null; adminYn?: Yn; msgTypeCd: 'TEXT' | 'FILE' | 'TASK' | 'SYSTEM'; msgCn: string; regDt: string; task?: TaskCard };
export type RoomMember = { userId: string; dispNm: string; roomNickNm: string | null; userNm?: string; staffYn: Yn; roomRoleCd: string; lastReadMsgId: string | null; meYn: Yn; relationCd: string };
export type LockCd = 'NOT_FRIEND' | 'BLOCKED' | 'ROOM_CLOSED';
export type RoomInfo = { roomId: string; roomTypeCd: string; roomNm: string; oneToOneYn: Yn; closedYn: Yn; canSendYn: Yn; lockReasonCd: LockCd | null; canLeaveYn: Yn; myRoomRoleCd: string };
export type Summary = { doneCnt: number; delayedCnt: number; incompleteCnt: number; pendingCnt: number };
export type Me = { userId: string; roomNickNm: string | null; nickNm: string | null; userNm: string; staffYn: Yn };
export type RoomData = { room: RoomInfo; me: Me; members: RoomMember[]; summary: Summary; messages: Msg[]; hasMore: boolean; myLastReadMsgId: string | null };
export type TaskRow = { taskId: string; taskTypeCd: string; taskTitle: string; startDt: string | null; dueDt: string | null; allDayYn: Yn; taskStsCd: TaskSts; teamNm: string | null; soonYn: Yn };

export const fetchRoom = (roomId: string) => http.get<RoomData>(BASE, { roomId });
export const fetchMessages = (roomId: string, q: { beforeMsgId?: string; afterMsgId?: string }) => http.get<{ messages: Msg[]; hasMore: boolean }>(`${BASE}/messages`, { roomId, ...q });
export const fetchTasks = (roomId: string) => http.get<{ tasks: TaskRow[] }>(`${BASE}/tasks`, { roomId });
export const putRead = (roomId: string, lastReadMsgId: string) => http.put<object>(`${BASE}/read`, { roomId, lastReadMsgId });
export const putNick = (b: { roomId: string; roomNickNm: string | null }) => http.put<{ dispNm: string; roomNickNm: string | null }>(`${BASE}/nick`, b);
export const putRoomName = (roomId: string, roomNm: string) => http.put<object>(`${BASE}/room-name`, { roomId, roomNm });
export const putLeave = (roomId: string) => http.put<object>(`${BASE}/leave`, { roomId });
