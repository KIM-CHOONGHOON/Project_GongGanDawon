// W_Dawon_CHT_ROM_REG_510100 — 그룹 공지 대화방 일괄 개설 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_510100 (그룹 공지 대화방 일괄 개설).md · 2027-01-01 작성 (D-67)
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import useFetch from '../../../components/common/useFetch.js';
import ui from '../../../components/common/AdminPage.module.css';
import { pgmPath } from '../../../router/paths.js';
import { getGroups, openRooms } from '../../../api/W_Dawon_CHT_ROM_REG_510100.api.js';

const MAX = 50;
const EMPTY = { grpTypeCd: '', keyword: '' };
const DETAIL = pgmPath('W_Dawon_CHT_ROM_DTL_520000');
const RESULT = { CREATED: ['만듦', ui.badgeOk], SKIPPED: ['건너뜀', ui.badgeWarn], FAILED: ['실패', ui.badgeAlert] };

export default function W_Dawon_CHT_ROM_REG_510100() {
  const [draft, setDraft] = useState(EMPTY);
  const [cond, setCond] = useState({ ...EMPTY, page: 1, size: 20 });
  const [picked, setPicked] = useState([]); // 쪽을 넘겨도 남도록 그룹 정보를 통째로 보관
  const [form, setForm] = useState({ roomNmPrefix: '', firstMsgCn: '', includeAdmin: false });
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const [results, setResults] = useState(null);
  const { data, error, reload } = useFetch(useCallback((signal) => getGroups(cond, { signal }), [cond]), { failText: '그룹을 불러오지 못했습니다.' });

  const search = (next) => { setDraft(next); setCond((c) => ({ ...next, page: 1, size: c.size })); };
  const has = (g) => picked.some((x) => x.grpId === g.grpId);
  const able = (g) => Boolean(g.ownerUserNm) && g.mbrCnt >= 2;
  const toggle = (g) => setPicked(has(g) ? picked.filter((x) => x.grpId !== g.grpId) : [...picked, g]);
  const again = picked.filter((g) => g.existingRoomCnt > 0).length;
  const nameOf = (g) => (form.roomNmPrefix.trim() ? `${form.roomNmPrefix.trim()} ${g.grpNm}` : `${g.grpNm} 공지방`);

  async function open() {
    setBusy(true);
    setFailed('');
    try {
      const d = await openRooms({ grpIds: picked.map((g) => g.grpId), roomNmPrefix: form.roomNmPrefix, firstMsgCn: form.firstMsgCn, includeAdminYn: form.includeAdmin ? 'Y' : 'N' });
      setResults(d.results);
      setPicked([]);
      setAsking(false);
      await reload();
    } catch (e) {
      setFailed(e.message || '대화방을 만들지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={ui.page}>
      {results && (
        <Card>
          <div className={ui.bar}><h2 className={`${ui.h2} ${ui.barText}`}>개설 결과 — {results.filter((r) => r.result === 'CREATED').length}개를 만들었습니다</h2><Button size="sm" variant="secondary" onClick={() => setResults(null)}>닫기</Button></div>
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead><tr><th>그룹</th><th>결과</th><th>대화방·이유</th><th className={ui.num}>참여자</th></tr></thead>
              <tbody>{results.map((r) => <tr key={r.grpId}><td>{r.grpNm || '-'}</td><td><span className={`${ui.badge} ${RESULT[r.result][1]}`}>{RESULT[r.result][0]}</span></td><td>{r.roomId ? <Link className={ui.rowButton} to={`${DETAIL}?roomId=${r.roomId}`}>{r.roomNm}</Link> : r.reason}</td><td className={ui.num}>{r.mbrCnt ?? '-'}</td></tr>)}</tbody>
            </table>
          </div>
        </Card>
      )}
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>그룹 유형</span><select className={ui.select} value={draft.grpTypeCd} onChange={(e) => setDraft({ ...draft, grpTypeCd: e.target.value })}><option value="">전체</option>{(data?.types ?? []).map((t) => <option key={t.dtlCd} value={t.dtlCd}>{t.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>그룹 이름</span><input className={ui.input} maxLength={50} value={draft.keyword} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">조회</Button><Button variant="secondary" size="sm" onClick={() => search(EMPTY)}>초기화</Button></div>
      </Card>
      {error && <p className={ui.error} role="alert">{error}</p>}
      <Card>
        <h2 className={ui.h2}>대화방을 만들 그룹</h2>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>고르기</th><th>그룹</th><th>유형</th><th>그룹장</th><th className={ui.num}>회원</th><th className={ui.num}>이미 있는 대화방</th></tr></thead>
            <tbody>
              {(data?.groups ?? []).map((g) => (
                <tr key={g.grpId} className={has(g) ? ui.selectedRow : undefined}>
                  <td><input type="checkbox" aria-label={`${g.grpNm} 고르기`} checked={has(g)} disabled={!able(g) || (!has(g) && picked.length >= MAX)} onChange={() => toggle(g)} /></td>
                  <td>{g.grpNm}</td><td>{g.grpTypeNm}</td><td>{g.ownerUserNm || <span className={ui.muted}>없음</span>}</td><td className={ui.num}>{g.mbrCnt}</td><td className={ui.num}>{g.existingRoomCnt ? <span className={`${ui.badge} ${ui.badgeWarn}`}>{g.existingRoomCnt}개</span> : 0}</td>
                </tr>
              ))}
              {data && !data.groups.length && <tr><td colSpan={6} className={ui.empty}>조건에 맞는 그룹이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={cond.page} size={cond.size} totalCnt={data?.totalCnt ?? 0} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />
        <p className={ui.info}>가입을 수락한 회원만 대화방에 들어갑니다. 그룹장이 없거나 회원이 2명보다 적은 그룹은 고를 수 없습니다.</p>
      </Card>
      <Card className={ui.form}>
        <div className={ui.bar}><h2 className={`${ui.h2} ${ui.barText}`}>개설 내용</h2><span className={ui.caption}>고른 그룹 {picked.length} / {MAX}</span>{picked.length > 0 && <Button size="sm" variant="secondary" onClick={() => setPicked([])}>모두 빼기</Button>}</div>
        <label className={ui.field}><span className={ui.fieldLabel}>방 이름 앞 글자 (비우면 "그룹 이름 공지방")</span><input className={ui.input} maxLength={50} placeholder="예: [공지]" value={form.roomNmPrefix} onChange={(e) => setForm({ ...form, roomNmPrefix: e.target.value })} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>첫 안내 글 (비우면 기본 안내 글)</span><textarea className={ui.textarea} maxLength={500} value={form.firstMsgCn} onChange={(e) => setForm({ ...form, firstMsgCn: e.target.value })} /></label>
        <label className={ui.check}><input type="checkbox" checked={form.includeAdmin} onChange={(e) => setForm({ ...form, includeAdmin: e.target.checked })} /> 나도 참여하기 — 참여하면 회원처럼 대화를 보고 쓸 수 있습니다</label>
        <div className={ui.bar}><span className={ui.barText} /><Button disabled={!picked.length} onClick={() => { setFailed(''); setAsking(true); }}>{picked.length ? `대화방 ${picked.length}개 만들기` : '대화방 만들기'}</Button></div>
      </Card>
      <Modal open={asking} title="대화방 일괄 개설" onClose={busy ? undefined : () => setAsking(false)} footer={<><Button variant="secondary" disabled={busy} onClick={() => setAsking(false)}>취소</Button><Button disabled={busy} onClick={open}>{busy ? '만드는 중' : '만들기'}</Button></>}>
        <div className={ui.stack}>
          <p className={ui.info}>대화방 {picked.length}개를 만들고 회원이 바로 들어가게 합니다. 예: {picked[0] && nameOf(picked[0])}</p>
          {again > 0 && <p className={ui.error}>이미 대화방이 있는 그룹 {again}개가 들어 있습니다. 대화방이 하나 더 생깁니다.</p>}
          {failed && <p className={ui.error} role="alert">{failed}</p>}
        </div>
      </Modal>
    </div>
  );
}
