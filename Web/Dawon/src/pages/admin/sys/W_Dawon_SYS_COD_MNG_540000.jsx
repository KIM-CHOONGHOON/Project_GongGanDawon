// W_Dawon_SYS_COD_MNG_540000 — 공통 코드 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_COD_MNG_540000 (공통 코드 관리).md
// 왼쪽에서 코드 그룹을 고르고 오른쪽에서 이름·순서를 고칩니다. 코드값은 바꿀 수 없고, 추가·사용 중지는 허용된 그룹만 됩니다.
import { useCallback, useEffect, useState } from 'react';
import { IconInfoCircle, IconPlus } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { addCode, getCodeDetail, getCodeGroups, updateCode } from '../../../api/W_Dawon_SYS_COD_MNG_540000.api.js';
import styles from './W_Dawon_SYS_COD_MNG_540000.module.css';

const validOrder = (v) => /^\d{1,4}$/.test(v);

export default function W_Dawon_SYS_COD_MNG_540000() {
  const [draft, setDraft] = useState('');
  const [keyword, setKeyword] = useState('');
  const [groups, setGroups] = useState(null);
  const [grpCd, setGrpCd] = useState('');
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState(null); // { item(null이면 추가), dtlCd, dtlNm, sortOrd, useYn }
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const loadGroups = useCallback(async (signal) => {
    try {
      const { list } = await getCodeGroups(keyword, { signal });
      setGroups(list);
      setGrpCd((cur) => (list.some((g) => g.grpCd === cur) ? cur : list[0]?.grpCd ?? ''));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '코드 그룹을 불러오지 못했습니다.');
    }
  }, [keyword]);

  const loadDetail = useCallback(async (signal) => {
    if (!grpCd) { setDetail(null); return; }
    try {
      setDetail(await getCodeDetail(grpCd, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '코드 항목을 불러오지 못했습니다.');
    }
  }, [grpCd]);

  useEffect(() => { const c = new AbortController(); loadGroups(c.signal); return () => c.abort(); }, [loadGroups]);
  useEffect(() => { const c = new AbortController(); loadDetail(c.signal); return () => c.abort(); }, [loadDetail]);

  const group = detail?.group.grpCd === grpCd ? detail.group : null; // 그룹을 바꾸는 사이 옛 항목을 보이지 않음
  const list = group ? detail.list : [];
  const ext = group?.extYn === 'Y';

  function openForm(item) {
    setSaveError('');
    setNotice('');
    setForm(item
      ? { item, dtlCd: item.dtlCd, dtlNm: item.dtlNm, sortOrd: String(item.sortOrd), useYn: item.useYn }
      : { item: null, dtlCd: '', dtlNm: '', sortOrd: String(Math.max(0, ...list.map((i) => i.sortOrd)) + 1), useYn: 'Y' });
  }

  async function save(reasonCn) {
    setSaving(true);
    setSaveError('');
    const common = { grpCd, dtlNm: form.dtlNm.trim(), sortOrd: Number(form.sortOrd), reasonCn };
    try {
      if (form.item) await updateCode({ ...common, codeDtlId: form.item.codeDtlId, useYn: form.useYn, modDt: form.item.modDt });
      else await addCode({ ...common, dtlCd: form.dtlCd });
      setNotice(form.item ? `${form.dtlCd} 코드를 저장했습니다.` : `${form.dtlCd} 코드를 추가했습니다.`);
      setForm(null);
      loadGroups();
      loadDetail();
    } catch (e) {
      setSaveError(e.message || '저장하지 못했습니다.');
      if (e.detailCd === 'COM_E_0005') loadDetail();
    } finally {
      setSaving(false);
    }
  }

  const changed = form && (!form.item
    || form.dtlNm.trim() !== form.item.dtlNm || Number(form.sortOrd) !== form.item.sortOrd || form.useYn !== form.item.useYn);
  const canSave = form && form.dtlNm.trim() && validOrder(form.sortOrd) && changed && (form.item || /^[A-Z][A-Z0-9_]{1,29}$/.test(form.dtlCd));

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); setKeyword(draft.trim()); }}>
        <label className={[ui.field, styles.keyword].join(' ')}>
          <span className={ui.fieldLabel}>그룹·코드·이름</span>
          <input className={ui.input} value={draft} maxLength={50} placeholder="예: USER_TYPE, 회원 구분" onChange={(e) => setDraft(e.target.value)} />
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm">검색</Button>
          <Button variant="secondary" size="sm" onClick={() => { setDraft(''); setKeyword(''); }}>초기화</Button>
        </div>
      </Card>
      {error && <p className={ui.error} role="alert">{error}</p>}

      <div className={styles.cols}>
        <Card className={styles.groups}>
          <p className={styles.listHead}>코드 그룹 {groups?.length ?? 0}개</p>
          <ul className={styles.list}>
            {(groups ?? []).map((g) => (
              <li key={g.grpCd}>
                <button type="button" aria-pressed={g.grpCd === grpCd}
                  className={[styles.group, g.grpCd === grpCd ? styles.on : ''].join(' ')}
                  onClick={() => { setGrpCd(g.grpCd); setNotice(''); }}>
                  <span className={styles.groupNm}>{g.grpNm}</span>
                  <span className={styles.groupCd}>{g.grpCd} · {g.dtlCnt}개{g.stopCnt ? ` (중지 ${g.stopCnt})` : ''}</span>
                </button>
              </li>
            ))}
            {groups && !groups.length && <li className={ui.empty}>조건에 맞는 코드가 없습니다</li>}
          </ul>
        </Card>

        <Card className={styles.detail}>
          {group && (
            <>
              <div className={ui.bar}>
                <h2 className={[ui.h2, styles.head].join(' ')}>{group.grpNm} <span className={styles.groupCd}>{group.grpCd}</span></h2>
                {ext && <Button size="sm" onClick={() => openForm(null)}><IconPlus size={16} aria-hidden="true" /> 항목 추가</Button>}
              </div>
              <p className={[ui.info, styles.info].join(' ')}>
                <IconInfoCircle size={18} aria-hidden="true" />
                {ext
                  ? '이름과 순서를 고치고, 항목을 추가하거나 사용 중지할 수 있습니다. 코드값은 바꿀 수 없습니다.'
                  : '서버 규칙에 쓰는 코드라서 이름과 순서만 고칠 수 있습니다.'}
                {' '}이름을 코드에 직접 적어 둔 기존 화면에는 바뀐 이름이 보이지 않습니다.
              </p>
              {notice && <p className={ui.success} role="status">{notice}</p>}
              <div className={ui.tableWrap}>
                <table className={ui.table}>
                  <thead><tr><th className={ui.num}>순서</th><th>코드</th><th>이름</th><th className={styles.wide}>부가 속성</th><th>상태</th><th className={styles.wide}>마지막 수정</th><th><span className={styles.sr}>관리</span></th></tr></thead>
                  <tbody>
                    {list.map((i) => (
                      <tr key={i.codeDtlId} className={i.useYn === 'N' ? styles.stop : ''}>
                        <td className={ui.num}>{i.sortOrd}</td>
                        <td className={styles.code}>{i.dtlCd}</td>
                        <td className={styles.nm}>{i.dtlNm}</td>
                        <td className={[ui.muted, styles.wide].join(' ')}>{[i.attr1, i.attr2].filter(Boolean).join(' · ') || '-'}</td>
                        <td className={styles.sts}><span className={ui.badge}>{i.useYn === 'Y' ? '사용' : '중지'}</span></td>
                        <td className={[styles.mod, styles.wide].join(' ')}>{i.modDt.slice(0, 10)} {i.modUserNm ?? '시스템'}</td>
                        <td><Button variant="secondary" size="sm" onClick={() => openForm(i)} aria-label={`${i.dtlNm} 수정`}>수정</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </div>

      <ReasonModal open={!!form} title={form?.item ? '코드 수정' : '코드 항목 추가'} confirmLabel={form?.item ? '저장' : '추가'}
        description={<><b>{group?.grpNm}</b> {form?.item ? <>의 <b>{form.dtlCd}</b> 코드를 고칩니다.</> : '그룹에 항목을 추가합니다. 추가한 코드값은 나중에 바꾸거나 지울 수 없습니다.'}</>}
        loading={saving} error={saveError} canConfirm={!!canSave} onConfirm={save} onClose={() => setForm(null)}>
        {form && (
          <div className={styles.form}>
            {!form.item && (
              <label className={ui.field}>
                <span className={ui.fieldLabel}>코드 {group?.codeLen ? `(영문 대문자 ${group.codeLen}자)` : '(영문 대문자로 시작, 대문자·숫자·밑줄 2~30자)'}</span>
                <input className={ui.input} value={form.dtlCd} maxLength={group?.codeLen ?? 30} onChange={(e) => setForm({ ...form, dtlCd: e.target.value.toUpperCase() })} />
              </label>
            )}
            <label className={ui.field}>
              <span className={ui.fieldLabel}>이름</span>
              <input className={ui.input} value={form.dtlNm} maxLength={100} onChange={(e) => setForm({ ...form, dtlNm: e.target.value })} />
            </label>
            <div className={styles.row}>
              <label className={ui.field}>
                <span className={ui.fieldLabel}>순서 (0~9999)</span>
                <input className={ui.input} inputMode="numeric" value={form.sortOrd} maxLength={4} onChange={(e) => setForm({ ...form, sortOrd: e.target.value.replace(/\D/g, '') })} />
              </label>
              {form.item && ext && (
                <label className={ui.check}>
                  <input type="checkbox" checked={form.useYn === 'Y'} onChange={(e) => setForm({ ...form, useYn: e.target.checked ? 'Y' : 'N' })} /> 사용
                </label>
              )}
            </div>
          </div>
        )}
      </ReasonModal>
    </div>
  );
}
