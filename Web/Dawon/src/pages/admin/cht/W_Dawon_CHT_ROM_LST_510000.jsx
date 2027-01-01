// W_Dawon_CHT_ROM_LST_510000 — 전체 대화방 목록 (WEB 관리자, 조회만)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_510000 (전체 대화방 목록).md · 2027-01-01 작성 (D-67)
// 대화 내용은 받지 않습니다.
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import useFetch from '../../../components/common/useFetch.js';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { getMembers, getRooms } from '../../../api/W_Dawon_CHT_ROM_LST_510000.api.js';

const dt = (v) => (v ? v.slice(0, 16) : '-');
const EMPTY = { roomTypeCd: '', roomSts: 'OPEN', fromDt: '', toDt: '', keyword: '', sort: 'LAST_MSG_DT' };
const DETAIL = pgmPath('W_Dawon_CHT_ROM_DTL_520000');

export default function W_Dawon_CHT_ROM_LST_510000() {
  const [draft, setDraft] = useState(EMPTY);
  const [cond, setCond] = useState({ ...EMPTY, page: 1, size: 20 });
  const [room, setRoom] = useState(null);
  const { data, error } = useFetch(useCallback((signal) => getRooms(cond, { signal }), [cond]), { failText: '대화방을 불러오지 못했습니다.' });
  const roomId = room?.roomId;
  const loadMembers = useCallback((signal) => getMembers(roomId, { signal }).then((d) => ({ roomId, list: d.members })), [roomId]);
  const { data: mbr, error: mbrError } = useFetch(roomId ? loadMembers : null, { failText: '참여자를 불러오지 못했습니다.' });
  const members = mbr && mbr.roomId === roomId ? mbr.list : null;
  const search = (next) => { setDraft(next); setCond((c) => ({ ...next, page: 1, size: c.size })); };
  const field = (k) => ({ value: draft[k], onChange: (e) => setDraft({ ...draft, [k]: e.target.value }) });

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>유형</span><select className={ui.select} {...field('roomTypeCd')}><option value="">전체</option>{(data?.roomTypes ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>상태</span><select className={ui.select} {...field('roomSts')}><option value="OPEN">운영 중</option><option value="CLOSED">종료</option></select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>개설 시작일</span><input className={ui.input} type="date" max={draft.toDt || undefined} {...field('fromDt')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>개설 종료일</span><input className={ui.input} type="date" min={draft.fromDt || undefined} {...field('toDt')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>방 이름·참여자 이름</span><input className={ui.input} maxLength={50} {...field('keyword')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>정렬</span><select className={ui.select} {...field('sort')}><option value="LAST_MSG_DT">최근 대화순</option><option value="REG_DT">개설순</option><option value="MSG_CNT">메시지 많은 순</option></select></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search(EMPTY)}>초기화</Button></div>
      </Card>
      {error && <p className={ui.error} role="alert">{error}</p>}
      <Card>
        <p className={ui.caption}>전체 {(data?.totalCnt ?? 0).toLocaleString('ko-KR')}개</p>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>유형</th><th>방 이름</th><th className={ui.num}>참여자</th><th className={ui.num}>메시지</th><th className={ui.num}>진행 업무</th><th>최근 대화</th><th>개설일</th><th>상태</th><th>관리</th></tr></thead>
            <tbody>
              {(data?.rooms ?? []).map((r) => (
                <tr key={r.roomId}>
                  <td className={ui.nowrap}>{r.roomTypeNm}</td><td><button type="button" className={ui.rowButton} onClick={() => setRoom(r)}>{r.roomNm}</button></td>
                  <td className={ui.num}>{r.mbrCnt}</td><td className={ui.num}>{r.msgCnt.toLocaleString('ko-KR')}</td><td className={ui.num}>{r.openTaskCnt}</td><td className={ui.nowrap}>{dt(r.lastMsgDt)}</td><td className={ui.nowrap}>{r.regDt.slice(0, 10)}</td>
                  <td className={ui.nowrap}>{r.delYn === 'Y' ? <span className={ui.badge}>종료</span> : r.dormantYn === 'Y' ? <span className={`${ui.badge} ${ui.badgeWarn}`}>휴면</span> : <span className={`${ui.badge} ${ui.badgeOk}`}>운영 중</span>}</td>
                  <td className={ui.nowrap}><Link className={ui.rowButton} to={`${DETAIL}?roomId=${r.roomId}`}>운영 관리</Link></td>
                </tr>
              ))}
              {data && !data.rooms.length && <tr><td colSpan={9} className={ui.empty}>조건에 맞는 대화방이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
        <p className={ui.info}>방 이름을 누르면 참여자가 보입니다. 대화 내용은 관리자도 볼 수 없습니다. 휴면은 30일 넘게 대화가 없는 방입니다.</p>
      </Card>
      <SlidePanel open={Boolean(room)} title={room?.roomNm} onClose={() => setRoom(null)}>
        {mbrError && <p className={ui.error} role="alert">{mbrError}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>이름</th><th>역할</th><th>들어온 날</th><th>상태</th></tr></thead>
            <tbody>{(members ?? []).map((m) => <tr key={m.userId}><td>{m.userNm}</td><td>{m.roomRoleNm}</td><td className={ui.nowrap}>{(m.joinDt ?? '-').slice(0, 10)}</td><td className={ui.nowrap}>{m.leaveYn === 'Y' ? <span className={ui.muted}>나감 {(m.leaveDt ?? '').slice(0, 10)}</span> : '참여 중'}</td></tr>)}</tbody>
          </table>
        </div>
      </SlidePanel>
    </div>
  );
}
