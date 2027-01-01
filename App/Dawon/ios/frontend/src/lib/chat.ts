// 대화 줄 만들기 — 화면 없이 시험할 수 있는 순수 함수
import type { Msg } from '../api/I_Dawon_CHT_ROM_DTL_020000.api';

/** 보내는 중이거나 실패한 글. afterMsgId = 보낼 때 마지막으로 받은 글 */
export type Pending = { key: string; msgCn: string; afterMsgId: string; failed: string | null };
export type Line =
  | { type: 'date'; key: string; date: string }
  | { type: 'msg'; key: string; msg: Msg; me: boolean; head: boolean; tail: boolean }
  | { type: 'pending'; key: string; pending: Pending };

/** 겹치는 글은 한 번만, 번호 순서로 (번호 = 저장 순서) */
export function mergeMessages(prev: Msg[], more: Msg[]): Msg[] {
  const map = new Map(prev.map((m) => [m.msgId, m]));
  more.forEach((m) => map.set(m.msgId, { ...m, sendDispNm: m.sendDispNm ?? map.get(m.msgId)?.sendDispNm ?? null }));
  return [...map.values()].sort((a, b) => (a.msgId < b.msgId ? -1 : 1));
}
/** 답을 못 받은 글이 서버에는 저장됐는지 — 보낸 뒤에 생긴 내 글 가운데 내용이 같은 것 */
export const sentAlready = (all: Msg[], p: Pending, myId: string) => all.some((m) => m.msgId > p.afterMsgId && m.sendUserId === myId && m.msgTypeCd === 'TEXT' && m.msgCn === p.msgCn);

/** 거꾸로 그리는 목록용 — 최신이 앞. 같은 사람이 같은 분에 쓴 글은 이름과 시각을 한 번만 */
export function toLines(messages: Msg[], pending: Pending[], myId: string): Line[] {
  const out: Line[] = [];
  const same = (a: Msg | undefined, b: Msg | undefined) => Boolean(a && b && a.sendUserId === b.sendUserId && a.msgTypeCd !== 'SYSTEM' && b.msgTypeCd !== 'SYSTEM' && a.regDt.slice(0, 16) === b.regDt.slice(0, 16));
  messages.forEach((m, i) => {
    const before = messages[i - 1];
    if (before?.regDt.slice(0, 10) !== m.regDt.slice(0, 10)) out.push({ type: 'date', key: `d${m.msgId}`, date: m.regDt });
    out.push({ type: 'msg', key: m.msgId, msg: m, me: m.sendUserId === myId && m.adminYn !== 'Y', head: !same(before, m), tail: !same(m, messages[i + 1]) });
  });
  pending.forEach((p) => out.push({ type: 'pending', key: p.key, pending: p }));
  return out.reverse();
}
