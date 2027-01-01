// 회원 찾기 표 — 공통 인프라 (관리자 화면, 2027-01-01, D-66)
// 이메일·휴대전화는 전체 값으로만 찾고 요청 본문으로 보냅니다(주소에 남기지 않음). API 호출은 화면이 넘겨 준 search 가 합니다.
// search 는 바뀌지 않는 함수여야 합니다(useCallback 또는 모듈 함수).
import { useCallback, useEffect, useRef, useState } from 'react';
import Button from './Button.jsx';
import Card from './Card.jsx';
import Pagination from './Pagination.jsx';
import ui from './AdminPage.module.css';

const EMPTY = { keyword: '', email: '', mobileNo: '' };

/** columns: [{ head, cell(user), num }], extra: 추가 조건(체크) { key, label }, refreshKey 가 바뀌면 다시 읽음, children: 고른 회원의 상세(고르면 그 위치로 이동) */
export default function UserFinder({ search, columns, extra, selectedId, onSelect, refreshKey = 0, children }) {
  const [draft, setDraft] = useState(EMPTY);
  const [cond, setCond] = useState({ ...EMPTY, page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await search(cond, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '회원을 불러오지 못했습니다.');
    }
  }, [cond, search]);
  useEffect(() => { const ac = new AbortController(); load(ac.signal); return () => ac.abort(); }, [load, refreshKey]);

  const detail = useRef(null);
  useEffect(() => { if (selectedId) detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [selectedId]);

  const go = (next) => { setDraft(next); setCond((c) => ({ ...next, page: 1, size: c.size })); };
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });
  return (
    <>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); go(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>이름 (일부)</span><input className={ui.input} value={draft.keyword} maxLength={50} onChange={set('keyword')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>이메일 (전체)</span><input className={ui.input} type="email" value={draft.email} maxLength={254} autoComplete="off" onChange={set('email')} /></label>
        <label className={ui.field}><span className={ui.fieldLabel}>휴대전화 (전체)</span><input className={ui.input} inputMode="tel" value={draft.mobileNo} maxLength={20} autoComplete="off" onChange={set('mobileNo')} /></label>
        {extra && <label className={ui.check}><input type="checkbox" checked={draft[extra.key] === 'Y'} onChange={(e) => setDraft({ ...draft, [extra.key]: e.target.checked ? 'Y' : 'N' })} />{extra.label}</label>}
        <div className={ui.searchButtons}><Button type="submit" size="sm">검색</Button><Button variant="secondary" size="sm" onClick={() => go(EMPTY)}>초기화</Button></div>
      </Card>
      <Card>
        {error && <p className={ui.error} role="alert">{error}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>이름</th>{columns.map((c) => <th key={c.head} className={c.num ? ui.num : undefined}>{c.head}</th>)}</tr></thead>
            <tbody>
              {(data?.list ?? []).map((u) => (
                <tr key={u.userId} className={u.userId === selectedId ? ui.selectedRow : undefined}>
                  <td><button type="button" className={ui.rowButton} aria-pressed={u.userId === selectedId} onClick={() => onSelect(u)}>{u.userNm}</button></td>
                  {columns.map((c) => <td key={c.head} className={c.num ? ui.num : undefined}>{c.cell(u)}</td>)}
                </tr>
              ))}
              {data && !data.list.length && <tr><td colSpan={columns.length + 1} className={ui.empty}>조건에 맞는 회원이 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={cond.page} size={cond.size} totalCnt={data.totalCnt} onChange={(p) => setCond((c) => ({ ...c, ...p }))} />}
      </Card>
      <div ref={detail} className={ui.detail}>{children}</div>
    </>
  );
}
