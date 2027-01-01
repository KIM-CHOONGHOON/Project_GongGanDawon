// W_Dawon_PRJ_INF_REG_010150 — 프로젝트 기본정보 등록·수정 (WEB 직원 전용, 2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_INF_REG_010150 (프로젝트 기본정보 등록).md
// 주소에 ?prjId= 가 있으면 수정, 없으면 등록. 등록하면 마법사로 이동합니다. Git 스코프는 등록 뒤 바꿀 수 없습니다.
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { PROJECT_PATH, PROMPT_WIZARD_PATH } from '../../../router/paths.js';
import { getInit, postProject, putProject } from '../../../api/W_Dawon_PRJ_INF_REG_010150.api.js';
import styles from './W_Dawon_PRJ_INF_REG_010150.module.css';

const EMPTY = {
  prjCd: '', prjNm: '', prjTypeCd: 'OWN', prjStsCd: 'ACTIVE', platformId: '', clientNm: '', pmUserId: '',
  rootPath: '', storagePath: '', webUrl: '', apiUrl: '',
};
const PRJ_CD_RE = /^[a-z][a-z0-9-]{1,29}$/;

export default function W_Dawon_PRJ_INF_REG_010150() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const prjId = params.get('prjId');
  const [init, setInit] = useState(null);
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    setInit(null); setError(''); setDone(''); setF(EMPTY);
    getInit(prjId)
      .then((d) => {
        if (!alive) return;
        setInit(d);
        if (d.project) setF(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, d.project[k] ?? ''])));
      })
      .catch((e) => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, [prjId]);

  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setDone(''); };
  const ready = init?.project?.promptStsCd === 'READY';
  const valid = f.prjNm.trim() && (prjId || PRJ_CD_RE.test(f.prjCd)) && (f.prjTypeCd !== 'ORDER' || f.clientNm.trim());

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setDone('');
    try {
      if (prjId) {
        const r = await putProject({ ...f, prjId, versionNo: init.project.versionNo });
        setInit({ ...init, project: { ...init.project, versionNo: r.versionNo } });
        setDone('저장했습니다.');
      } else {
        const r = await postProject(f);
        navigate(`${PROMPT_WIZARD_PATH}?prjId=${r.prjId}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!init) return error ? <p className={ui.error} role="alert">{error}</p> : <p className={ui.caption}>불러오는 중입니다</p>;

  const input = (key, label, opts = {}) => (
    <label className={[styles.field, opts.wide ? styles.wide : ''].join(' ')}>
      <span className={styles.label}>{label}{opts.required && ' *'}</span>
      <input className={ui.input} value={f[key]} onChange={set(key)} maxLength={opts.max ?? 300} placeholder={opts.placeholder} disabled={opts.disabled} />
      {opts.help && <span className={ui.caption}>{opts.help}</span>}
    </label>
  );
  const select = (key, label, options, empty) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={ui.select} value={f[key]} onChange={set(key)}>
        {empty && <option value="">{empty}</option>}
        {options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
      </select>
    </label>
  );
  const codeOptions = (grp) => init.codes.filter((c) => c.grpCd === grp).map((c) => [c.dtlCd, c.dtlNm]);

  return (
    <form className={styles.page} onSubmit={submit}>
      {ready && <p className={styles.notice}>승인 요청 중이라 수정할 수 없습니다. 마법사에서 요청을 취소한 뒤 수정해 주세요.</p>}
      <fieldset className={styles.fieldset} disabled={ready || saving}>
        <Card className={styles.card}>
          <h2 className={ui.h2}>기본 정보</h2>
          <div className={styles.grid}>
            {input('prjNm', '프로젝트 이름', { required: true, max: 100 })}
            {input('prjCd', 'Git 스코프', {
              required: true, max: 30, disabled: !!prjId, placeholder: 'gdw-mgmt',
              help: prjId ? '등록한 뒤에는 바꿀 수 없습니다.' : '영문 소문자로 시작, 소문자·숫자·하이픈 2~30자. 등록 뒤 바꿀 수 없습니다.',
            })}
            {select('prjTypeCd', '유형', codeOptions('PRJ_TYPE'))}
            {f.prjTypeCd === 'ORDER' && input('clientNm', '발주처', { required: true, max: 100, help: '생성 프롬프트에는 넣지 않습니다.' })}
            {select('prjStsCd', '진행 상태', codeOptions('PRJ_STS'))}
            {select('pmUserId', '담당자', init.staffs.map((s) => [s.userId, s.userNm]), '정하지 않음')}
            {select('platformId', '홈페이지 플랫폼', init.platforms.map((p) => [p.platformId, p.platformNm]), '연결하지 않음')}
          </div>
        </Card>
        <Card className={styles.card}>
          <h2 className={ui.h2}>경로와 주소</h2>
          <div className={styles.grid}>
            {input('rootPath', '프로젝트 루트 경로', { wide: true, placeholder: 'C:\\GongGanDaWon_Full_Project\\...' })}
            {input('storagePath', '자료 저장소 경로', { wide: true, placeholder: 'C:\\GongGanDaWon_Storage\\...' })}
            {input('webUrl', '화면 주소', { placeholder: 'https://' })}
            {input('apiUrl', 'API 주소', { placeholder: 'https://' })}
          </div>
          <p className={ui.caption}>비밀번호, 키, 토큰은 적지 마세요. 그렇게 보이는 내용이 있으면 저장되지 않습니다.</p>
        </Card>
      </fieldset>
      {error && <p className={ui.error} role="alert">{error}</p>}
      {done && <p className={ui.success} role="status">{done}</p>}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => navigate(PROJECT_PATH)}>목록</Button>
        {prjId && <Button variant="secondary" onClick={() => navigate(`${PROMPT_WIZARD_PATH}?prjId=${prjId}`)}>마법사 열기</Button>}
        <Button type="submit" disabled={!valid || ready || saving}>{saving ? '저장 중' : prjId ? '저장' : '등록하고 마법사로'}</Button>
      </div>
    </form>
  );
}
