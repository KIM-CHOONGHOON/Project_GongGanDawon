// W_Dawon_MBR_GRP_REG_010100 — 회원 및 그룹 등록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_010100 (회원 및 그룹 등록).md · 2027-01-01 작성 (D-64)
// 새 그룹 만들기 / ?grpId= 회원 추가 / ?grpId=&edit=Y 그룹 정보 수정. 추가한 회원은 본인이 수락해야 그룹 회원이 됩니다.
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IconX } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import LoginRequired from '../../../components/common/LoginRequired.jsx';
import MemberTabs from '../../../components/common/MemberTabs.jsx';
import { GROUP_PATH, INVITE_PATH } from '../../../router/paths.js';
import { addMembers, createGroup, getGroupForm, searchMember, updateGroup } from '../../../api/W_Dawon_MBR_GRP_REG_010100.api.js';
import styles from '../../../components/common/MemberArea.module.css';

function Page({ grpId, edit }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [info, setInfo] = useState({ grpNm: '', grpTypeCd: 'COMPANY', grpDesc: '' });
  const [picked, setPicked] = useState([]); // { key, dispNm, userId | findToken, mbrAliasNm }
  const [filter, setFilter] = useState('');
  const [keyword, setKeyword] = useState('');
  const [searchError, setSearchError] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // { grpId, addedCnt, skippedCnt }

  useEffect(() => {
    const ac = new AbortController();
    getGroupForm(grpId, { signal: ac.signal })
      .then((d) => { setForm(d); if (d.group) setInfo({ grpNm: d.group.grpNm, grpTypeCd: d.group.grpTypeCd, grpDesc: d.group.grpDesc ?? '' }); })
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message || '화면을 불러오지 못했습니다.'); });
    return () => ac.abort();
  }, [grpId]);

  const back = (id = grpId) => navigate(id ? `${GROUP_PATH}?grpId=${id}` : GROUP_PATH);
  const toggle = (m) => setPicked((prev) => (prev.some((p) => p.key === m.key) ? prev.filter((p) => p.key !== m.key) : prev.length < 100 ? [...prev, m] : prev));
  const search = async (e) => {
    e.preventDefault();
    setSearchError('');
    try {
      const { user } = await searchMember(keyword);
      setPicked((prev) => [...prev.filter((p) => p.key !== keyword.trim()), { key: keyword.trim(), dispNm: user.dispNm, findToken: user.findToken }]);
      setKeyword('');
    } catch (err) {
      setSearchError(err.message || '찾지 못했습니다.');
    }
  };
  const submit = async () => {
    setBusy(true);
    setError('');
    const members = picked.map(({ userId, findToken, mbrAliasNm }) => ({ userId, findToken, mbrAliasNm }));
    try {
      if (edit) { await updateGroup({ grpId, ...info }); back(); return; }
      const d = grpId ? await addMembers(grpId, members) : await createGroup({ ...info, members });
      if (!picked.length) { back(d.grpId); return; }
      setResult(d);
    } catch (e) {
      setError(e.message || '저장하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const title = edit ? '그룹 정보 수정' : grpId ? `${form?.group?.grpNm ?? '그룹'} 회원 추가` : '그룹 만들기';
  const friends = (form?.friends ?? []).filter((f) => !filter.trim() || f.dispNm.includes(filter.trim()));
  const ready = edit || !grpId ? info.grpNm.trim() : picked.length;

  if (result) {
    return (
      <Card className={styles.panel}>
        <h2>{grpId ? '가입 요청을 보냈습니다' : '그룹을 만들었습니다'}</h2>
        <p className={styles.text}>{result.addedCnt}명에게 가입 요청을 보냈습니다. 상대가 받은 초대에서 수락하면 그룹 회원이 됩니다.</p>
        {result.skippedCnt > 0 && <p className={styles.caption}>{result.skippedCnt}명은 이미 그룹에 있거나 지금은 요청할 수 없어 건너뛰었습니다.</p>}
        <div className={styles.row}><Button onClick={() => back(result.grpId)}>그룹 보기</Button></div>
      </Card>
    );
  }
  return (
    <>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {form && (edit || !grpId) && (
        <Card className={styles.panel}>
          <h2>{title}</h2>
          <label className={styles.field}><span>그룹 이름 *</span><input className={styles.input} value={info.grpNm} maxLength={50} onChange={(e) => setInfo({ ...info, grpNm: e.target.value })} /></label>
          <div className={styles.field}><span>유형</span>
            <div className={styles.seg} role="radiogroup" aria-label="유형">
              {form.types.map((t) => <button key={t.dtlCd} type="button" role="radio" aria-checked={info.grpTypeCd === t.dtlCd} className={info.grpTypeCd === t.dtlCd ? styles.on : ''} onClick={() => setInfo({ ...info, grpTypeCd: t.dtlCd })}>{t.dtlNm}</button>)}
            </div>
          </div>
          <label className={styles.field}><span>설명</span><textarea className={styles.input} value={info.grpDesc} maxLength={500} onChange={(e) => setInfo({ ...info, grpDesc: e.target.value })} /></label>
        </Card>
      )}
      {form && !edit && (
        <Card className={styles.panel}>
          <h2>{grpId ? title : '함께할 회원'}</h2>
          <p className={styles.caption}>{grpId ? '' : '나중에 추가해도 됩니다. '}고른 회원이 수락해야 그룹 회원이 됩니다.</p>
          {picked.length > 0 && (
            <ul className={styles.list} aria-label="고른 회원">
              {picked.map((p) => (
                <li key={p.key} className={styles.item}>
                  <span className={`${styles.name} ${styles.grow}`}>{p.dispNm}</span>
                  <input className={styles.input} style={{ width: 180, minHeight: 44 }} value={p.mbrAliasNm ?? ''} maxLength={20} placeholder="직함·별칭 (선택)" aria-label={`${p.dispNm} 직함·별칭`} onChange={(e) => setPicked((prev) => prev.map((x) => (x.key === p.key ? { ...x, mbrAliasNm: e.target.value } : x)))} />
                  <Button size="sm" variant="text" aria-label={`${p.dispNm} 빼기`} onClick={() => toggle(p)}><IconX size={18} aria-hidden="true" /></Button>
                </li>
              ))}
            </ul>
          )}
          <h3>친구에서 고르기</h3>
          {form.friends.length > 8 && <input className={styles.input} value={filter} placeholder="친구 이름" aria-label="친구 이름으로 거르기" onChange={(e) => setFilter(e.target.value)} />}
          {!form.friends.length && <p className={styles.caption}>아직 친구가 없습니다. 아래에서 번호나 이메일로 찾을 수 있습니다.</p>}
          <ul className={styles.list} style={{ maxHeight: 280, overflowY: 'auto' }}>
            {friends.map((f) => (
              <li key={f.userId}>
                <label className={styles.check}>
                  <input type="checkbox" disabled={f.inGroupYn === 'Y'} checked={f.inGroupYn === 'Y' || picked.some((p) => p.key === f.userId)} onChange={() => toggle({ key: f.userId, userId: f.userId, dispNm: f.dispNm })} />
                  {f.dispNm}{f.inGroupYn === 'Y' && <span className={styles.chip}>이미 있음</span>}
                </label>
              </li>
            ))}
          </ul>
          <h3>친구가 아닌 회원 찾기</h3>
          <form className={styles.row} onSubmit={search}>
            <input className={`${styles.input} ${styles.grow}`} value={keyword} maxLength={200} autoComplete="off" placeholder="휴대전화 번호·이메일·친구 코드 전체" aria-label="회원 찾기" onChange={(e) => setKeyword(e.target.value)} />
            <Button type="submit" variant="secondary" disabled={!keyword.trim()}>찾아서 추가</Button>
          </form>
          {searchError && <p className={styles.error} role="alert">{searchError}</p>}
          <p className={styles.caption}>아직 가입하지 않은 사람은 <Button size="sm" variant="text" onClick={() => navigate(grpId ? `${INVITE_PATH}?grpId=${grpId}` : INVITE_PATH)}>초대하기</Button>에서 초대 링크를 만들어 보내세요.</p>
        </Card>
      )}
      <div className={styles.row}>
        <Button disabled={busy || !ready} onClick={submit}>{edit ? '저장' : grpId ? `${picked.length}명에게 가입 요청` : '그룹 만들기'}</Button>
        <Button variant="secondary" disabled={busy} onClick={() => back()}>취소</Button>
      </div>
    </>
  );
}

export default function W_Dawon_MBR_GRP_REG_010100() {
  const [params] = useSearchParams();
  const grpId = params.get('grpId') ?? '';
  const edit = Boolean(grpId) && params.get('edit') === 'Y';
  return (
    <LoginRequired>
      <div className={styles.page}>
        <MemberTabs title="그룹" />
        <div className={styles.narrow}><Page key={`${grpId}${edit}`} grpId={grpId} edit={edit} /></div>
      </div>
    </LoginRequired>
  );
}
