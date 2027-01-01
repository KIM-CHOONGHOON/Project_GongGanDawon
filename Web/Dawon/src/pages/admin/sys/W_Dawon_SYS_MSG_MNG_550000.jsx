// W_Dawon_SYS_MSG_MNG_550000 — 공통 메시지 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_MSG_MNG_550000 (공통 메시지 관리).md
// 오류·안내 문구만 고칩니다. 값이 들어가는 자리({0}, {1})는 그대로 두어야 하고, 저장하면 서버에 바로 적용됩니다.
import { useCallback, useEffect, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getMessages, updateMessage } from '../../../api/W_Dawon_SYS_MSG_MNG_550000.api.js';
import styles from './W_Dawon_SYS_MSG_MNG_550000.module.css';

const EMPTY = { lrgCd: '', msgLvlCd: '', keyword: '' };
const LVL_STYLE = { ERROR: styles.error, WARN: styles.warn, INFO: styles.info };
const slotsOf = (s) => (s.match(/\{\d\}/g) ?? []).sort();
const sameSlots = (a, b) => slotsOf(a).join() === slotsOf(b).join() && !/[{}]/.test(b.replace(/\{\d\}/g, ''));
/** 값 자리를 눈에 띄는 예시로 바꿔 보여 줌 */
const preview = (s) => s.split(/(\{\d\})/).map((part, i) => (/^\{\d\}$/.test(part) ? <mark key={i} className={styles.slot}>값 {Number(part[1]) + 1}</mark> : part));

export default function W_Dawon_SYS_MSG_MNG_550000() {
  const [draft, setDraft] = useState(EMPTY);
  const [filter, setFilter] = useState({ ...EMPTY, page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [item, setItem] = useState(null);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getMessages(filter, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '메시지를 불러오지 못했습니다.');
    }
  }, [filter]);
  useEffect(() => { const c = new AbortController(); load(c.signal); return () => c.abort(); }, [load]);

  function search(next) {
    setDraft(next);
    setFilter((f) => ({ ...next, keyword: next.keyword.trim(), page: 1, size: f.size }));
  }

  async function save(reasonCn) {
    setSaving(true);
    setSaveError('');
    try {
      await updateMessage({ msgCd: item.msgCd, msgCn: text.trim(), modDt: item.modDt, reasonCn });
      setNotice(`${item.msgCd} 문구를 저장했습니다. 지금부터 새 문구가 나갑니다.`);
      setItem(null);
      load();
    } catch (e) {
      setSaveError(e.message || '저장하지 못했습니다.');
      if (e.detailCd === 'COM_E_0005') load();
    } finally {
      setSaving(false);
    }
  }

  const list = data?.list ?? [];
  const slots = item ? slotsOf(item.msgCn) : [];
  const slotOk = !item || sameSlots(item.msgCn, text);

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>업무 대분류</span>
          <select className={ui.select} value={draft.lrgCd} onChange={(e) => setDraft({ ...draft, lrgCd: e.target.value })}>
            <option value="">전체</option>
            {(data?.lrgCds ?? []).map((cd) => <option key={cd} value={cd}>{cd}</option>)}
          </select>
        </label>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>구분</span>
          <select className={ui.select} value={draft.msgLvlCd} onChange={(e) => setDraft({ ...draft, msgLvlCd: e.target.value })}>
            <option value="">전체</option>
            {(data?.levels ?? []).map((l) => <option key={l.dtlCd} value={l.dtlCd}>{l.dtlNm}</option>)}
          </select>
        </label>
        <label className={[ui.field, styles.keyword].join(' ')}>
          <span className={ui.fieldLabel}>코드·문구</span>
          <input className={ui.input} value={draft.keyword} maxLength={50} placeholder="예: PRJ_E_0001, 사유" onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} />
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm">검색</Button>
          <Button variant="secondary" size="sm" onClick={() => search(EMPTY)}>초기화</Button>
        </div>
      </Card>

      <Card>
        <p className={ui.info}>서버가 화면에 보내는 오류·안내 문구입니다. 새 코드는 개발할 때 함께 등록합니다. 아직 옮기지 않은 기존 화면의 문구는 이 목록에 없습니다.</p>
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {error && <p className={ui.error} role="alert">{error}</p>}
        <div className={[ui.tableWrap, styles.table].join(' ')}>
          <table className={ui.table}>
            <thead><tr><th>코드</th><th>구분</th><th>문구</th><th>마지막 수정</th><th><span className={styles.sr}>관리</span></th></tr></thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.msgCd}>
                  <td className={styles.code}>{m.msgCd}</td>
                  <td><span className={[styles.lvl, LVL_STYLE[m.msgLvlCd]].join(' ')}>{m.msgLvlNm}</span></td>
                  <td className={styles.cn}>{preview(m.msgCn)}</td>
                  <td className={styles.mod}>{m.modDt.slice(0, 10)} {m.modUserNm ?? '시스템'}</td>
                  <td><Button variant="secondary" size="sm" aria-label={`${m.msgCd} 수정`} onClick={() => { setItem(m); setText(m.msgCn); setSaveError(''); setNotice(''); }}>수정</Button></td>
                </tr>
              ))}
              {data && !list.length && <tr><td colSpan={5} className={ui.empty}>조건에 맞는 메시지가 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={filter.page} size={filter.size} totalCnt={data.totalCnt} onChange={(p) => setFilter((f) => ({ ...f, ...p }))} />}
      </Card>

      <ReasonModal open={!!item} title="문구 수정" confirmLabel="저장" loading={saving} error={saveError}
        description={<><b>{item?.msgCd}</b> 문구를 고칩니다.{slots.length > 0 && <> 값이 들어가는 자리 <b>{slots.join(', ')}</b>을(를) 그대로 두어 주세요.</>}</>}
        canConfirm={!!item && !!text.trim() && slotOk && text.trim() !== item.msgCn} onConfirm={save} onClose={() => setItem(null)}>
        {item && (
          <div className={styles.form}>
            <label className={ui.fieldLabel} htmlFor="msg-cn">문구 ({text.length} / 500)</label>
            <textarea id="msg-cn" className={styles.textarea} rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value.replace(/\n/g, ' '))} />
            {!slotOk && <p className={ui.error} role="alert">{slots.length ? `값 자리 ${slots.join(', ')}이(가) 그대로 있어야 합니다.` : '이 문구에는 중괄호를 쓸 수 없습니다.'}</p>}
            <p className={styles.previewBox}><span className={ui.fieldLabel}>미리보기</span><span>{preview(text)}</span></p>
          </div>
        )}
      </ReasonModal>
    </div>
  );
}
