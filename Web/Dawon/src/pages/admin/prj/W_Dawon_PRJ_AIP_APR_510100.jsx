// W_Dawon_PRJ_AIP_APR_510100 — 프롬프트 승인·반려 (WEB 관리자, 2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_APR_510100 (프롬프트 승인·반려).md
// 승인 요청을 먼저 보여 주고, 본문과 바로 앞 승인본에서 달라진 줄을 확인해 승인·반려합니다(사유 필수, 본인 요청은 처리 불가).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Chip from '../../../components/common/Chip.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getRequestDetail, getRequests, putDecision } from '../../../api/W_Dawon_PRJ_AIP_APR_510100.api.js';
import styles from './W_Dawon_PRJ_AIP_APR_510100.module.css';

const STS_NM = { READY: '승인 요청', LOCKED: '승인·잠금', REJECTED: '반려' };
const ACT_NM = { REQUEST: '승인 요청', CANCEL: '요청 취소', APPROVE: '승인', REJECT: '반려' };
const STS_STYLE = {
  READY: { background: 'var(--color-primary-10)', color: 'var(--color-primary)' },
  LOCKED: { background: 'var(--color-text)', color: 'var(--color-card)' },
  REJECTED: { background: 'var(--color-alert-10)', color: 'var(--color-alert)' },
};
const EMPTY = { promptStsCd: '', keyword: '' };

/** 앞 승인본과 줄 단위 비교 — 가장 긴 공통 줄을 기준으로 추가(+)·삭제(-)만 모음 */
function diffLines(prev, next) {
  const a = prev.split('\n'); const b = next.split('\n');
  const t = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  }
  const out = [];
  let i = 0; let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i += 1; j += 1; }
    else if (i < a.length && (j >= b.length || t[i + 1][j] >= t[i][j + 1])) { out.push({ op: '-', text: a[i] }); i += 1; }
    else { out.push({ op: '+', text: b[j] }); j += 1; }
  }
  return out.filter((l) => l.text.trim());
}

export default function W_Dawon_PRJ_AIP_APR_510100() {
  const [cond, setCond] = useState(EMPTY);
  const [query, setQuery] = useState({ ...EMPTY, page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('full');
  const [act, setAct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState('');

  const load = useCallback(async () => {
    try { setData(await getRequests(query)); setError(''); } catch (e) { setError(e.message); }
  }, [query]);
  useEffect(() => { load(); }, [load]);

  const open = async (promptId) => {
    setDone(''); setError('');
    try { setSel(await getRequestDetail(promptId)); setTab('full'); } catch (e) { setError(e.message); load(); }
  };
  const confirm = async (reasonCn) => {
    setSaving(true); setSaveErr('');
    try {
      await putDecision({ promptId: sel.detail.promptId, apprActCd: act, reasonCn });
      setDone(`"${sel.detail.prjNm}" v${sel.detail.verNo}을 ${ACT_NM[act]}했습니다.`);
      setAct(null); setSel(null);
      load();
    } catch (e) { setSaveErr(e.message); } finally { setSaving(false); }
  };

  const d = sel?.detail;
  const diff = useMemo(() => (sel?.prev ? diffLines(sel.prev.promptCn, sel.detail.promptCn) : null), [sel]);

  return (
    <div className={ui.page}>
      <p className={ui.caption}>직원이 요청한 개발 프롬프트를 확인하고 승인하거나 반려합니다. 승인하면 그 버전은 잠깁니다. 본인이 요청한 건은 처리할 수 없습니다.</p>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); setQuery({ ...cond, keyword: cond.keyword.trim(), page: 1, size: query.size }); }}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>상태</span>
          <select className={ui.select} value={cond.promptStsCd} onChange={(e) => setCond({ ...cond, promptStsCd: e.target.value })}>
            <option value="">전체</option>
            {Object.entries(STS_NM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>프로젝트 이름</span>
          <input className={ui.input} value={cond.keyword} maxLength={100} onChange={(e) => setCond({ ...cond, keyword: e.target.value })} placeholder="검색어" />
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm"><IconSearch size={16} aria-hidden="true" /> 검색</Button>
          <Button size="sm" variant="secondary" onClick={() => { setCond(EMPTY); setQuery({ ...EMPTY, page: 1, size: query.size }); }}><IconRefresh size={16} aria-hidden="true" /> 초기화</Button>
        </div>
      </Card>
      {done && <p className={ui.success} role="status">{done}</p>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      {data && (
        <>
          <p className={ui.caption}>승인 대기 {data.readyCnt}건</p>
          <Card className={ui.tableWrap}>
            <table className={ui.table}>
              <thead><tr><th>프로젝트</th><th>버전</th><th>상태</th><th>요청자</th><th>요청일시</th><th>처리자</th><th>처리일시</th></tr></thead>
              <tbody>
                {data.list.map((r) => (
                  <tr key={r.promptId}>
                    <td><button type="button" className={ui.rowButton} onClick={() => open(r.promptId)}>{r.prjNm}</button> <span className={ui.caption}>{r.prjCd}</span></td>
                    <td>v{r.verNo}</td>
                    <td><span className={ui.badge} style={STS_STYLE[r.promptStsCd]}>{STS_NM[r.promptStsCd]}</span></td>
                    <td>{r.reqUserNm}{r.selfYn === 'Y' && <span className={ui.caption}> 본인</span>}</td>
                    <td className={ui.muted}>{r.reqDt?.slice(0, 16)}</td>
                    <td>{r.apprUserNm ?? '-'}</td>
                    <td className={ui.muted}>{r.apprDt?.slice(0, 16) ?? '-'}</td>
                  </tr>
                ))}
                {!data.list.length && <tr><td colSpan={7} className={ui.empty}>승인 요청이 없습니다.</td></tr>}
              </tbody>
            </table>
          </Card>
          <Pagination page={query.page} size={query.size} totalCnt={data.totalCnt} onChange={(p) => setQuery({ ...query, ...p })} />
        </>
      )}

      <Modal
        open={!!sel && !act} width={880} title={d ? `${d.prjNm} v${d.verNo}` : ''} onClose={() => setSel(null)}
        footer={d?.promptStsCd === 'READY' && d.selfYn !== 'Y' && (
          <>
            <Button variant="danger" onClick={() => { setSaveErr(''); setAct('REJECT'); }}>반려</Button>
            <Button onClick={() => { setSaveErr(''); setAct('APPROVE'); }}>승인</Button>
          </>
        )}
      >
        {d && (
          <div className={styles.detail}>
            <p>
              <span className={ui.badge} style={STS_STYLE[d.promptStsCd]}>{STS_NM[d.promptStsCd]}</span>{' '}
              <span className={ui.caption}>{d.reqUserNm} · {d.reqDt?.slice(0, 16)} 요청</span>
            </p>
            {d.promptStsCd === 'READY' && d.selfYn === 'Y' && <p className={ui.error}>본인이 요청한 건입니다. 다른 직원 관리자가 처리해야 합니다.</p>}
            <div className={styles.tabs}>
              <Chip selected={tab === 'full'} onClick={() => setTab('full')}>전체 글</Chip>
              <Chip selected={tab === 'diff'} disabled={!diff} onClick={() => setTab('diff')}>{diff ? `v${sel.prev.verNo}에서 달라진 줄 ${diff.length}` : '앞 승인본 없음'}</Chip>
            </div>
            {tab === 'full'
              ? <pre className={styles.text}>{d.promptCn}</pre>
              : (
                <div className={styles.text}>
                  {diff.map((l, i) => <p key={i} className={l.op === '+' ? styles.add : styles.del}>{l.op === '+' ? '추가' : '삭제'} {l.text}</p>)}
                  {!diff.length && <p>달라진 줄이 없습니다.</p>}
                </div>
              )}
            <h3 className={ui.fieldLabel}>처리 이력</h3>
            <ul className={styles.history}>
              {sel.history.map((h) => <li key={h.apprId}>{h.regDt.slice(0, 16)} {h.userNm} <b>{ACT_NM[h.apprActCd]}</b>{h.reasonCn ? ` — ${h.reasonCn}` : ''}</li>)}
            </ul>
          </div>
        )}
      </Modal>
      <ReasonModal
        open={!!act} title={act ? `v${d?.verNo} ${ACT_NM[act]}` : ''} confirmLabel={act ? ACT_NM[act] : ''} danger={act === 'REJECT'} loading={saving} error={saveErr}
        description={act === 'APPROVE' ? '승인하면 이 버전은 잠기고, 이후 수정은 새 버전으로 만들어집니다.' : '요청한 직원이 내용을 고쳐 다시 요청할 수 있습니다.'}
        onConfirm={confirm} onClose={() => setAct(null)}
      />
    </div>
  );
}
