// W_Dawon_SYS_SIT_MNG_520000 — 사이트·키 관리 (WEB 관리자 전용, SYS)
// 거래별 MD: docs/Web/Dawon/W_Dawon_SYS_SIT_MNG_520000 (사이트·키 관리).md · 2027-01-01 작성 (D-66)
// 원문 비밀값은 보기 창의 상태에만 잠깐 두고, 30초가 지나거나 창을 닫거나 다른 탭으로 가면 지웁니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconCopy, IconEye } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import { KpiCards, lastDays } from '../../../components/common/DayChart.jsx';
import Modal from '../../../components/common/Modal.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { createKey, createSite, deleteSite, getSite, getSiteLogs, getSites, revealKey, revokeKey, updateKey, updateSite } from '../../../api/W_Dawon_SYS_SIT_MNG_520000.api.js';
import styles from './W_Dawon_SYS_SIT_MNG_520000.module.css';

const FILTER = { siteOwnerCd: '', siteTypeCd: '', platformNm: '', keyword: '' };
const NEW_SITE = { siteOwnerCd: 'GONGGAN', platformNm: '', siteTypeCd: '', siteNm: '', siteUrl: '', mgrUserId: '', memoCn: '', useYn: 'Y' };
const NEW_KEY = { keyTypeCd: 'LOGIN_ACCOUNT', keyNm: '', loginId: '', secret: '', envVarNm: '', usePlaceCn: '', issueDt: '', expireDt: '', alertDays: 30 };
const LOG_ONLY = '이 키의 이력에 남습니다';
const KEY_BADGE = { ACTIVE: 'badgeOk', EXPIRED: 'badgeAlert' };
const MULTILINE = ['CERT', 'SSH_KEY'];
const text = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v ?? '']));
const remain = (k) => (k.remainDays === null ? '' : k.keyStsCd === 'EXPIRED' ? '만료됨' : `${k.remainDays}일 남음`);

/** 원문 보기·복사 창 */
function RevealModal({ target, onClose, onDone }) {
  const [reason, setReason] = useState('');
  const [pwd, setPwd] = useState('');
  const [shown, setShown] = useState(null); // { loginId, secret }
  const [left, setLeft] = useState(0);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  useEffect(() => {
    if (!shown) return undefined;
    const until = Date.now() + shown.revealSec * 1000;
    const hide = () => setShown(null);
    const tick = setInterval(() => { const s = Math.ceil((until - Date.now()) / 1000); if (s <= 0) hide(); else setLeft(s); }, 250);
    const away = () => { if (document.visibilityState === 'hidden') hide(); };
    document.addEventListener('visibilitychange', away);
    return () => { clearInterval(tick); document.removeEventListener('visibilitychange', away); };
  }, [shown]);

  const len = [...reason.trim()].length;
  async function run(logTypeCd) {
    setBusy(true);
    setMsg(null);
    try {
      const d = await revealKey({ siteKeyId: target.siteKeyId, pwd, logTypeCd, reasonCn: reason.trim() });
      if (!alive.current) return; // 기다리는 동안 창을 닫았으면 아무 데도 남기지 않음
      setPwd('');
      onDone();
      if (logTypeCd === 'VIEW') { setLeft(d.revealSec); setShown(d); return; }
      const value = d.secret ?? d.loginId;
      await navigator.clipboard.writeText(value);
      setMsg({ ok: true, text: `${d.secret ? '비밀값' : '로그인 ID'}을(를) 복사했습니다. 30초 뒤 클립보드를 비웁니다(이 창을 떠나 있으면 비우지 못할 수 있습니다).` });
      setTimeout(() => { navigator.clipboard.writeText('').catch(() => {}); }, d.revealSec * 1000);
    } catch (e) {
      if (alive.current) setMsg({ ok: false, text: e.name === 'NotAllowedError' ? '브라우저가 복사를 막았습니다. 30초 동안 보기를 쓰세요.' : e.message || '불러오지 못했습니다.' });
    } finally {
      if (alive.current) setBusy(false);
    }
  }
  const can = !busy && pwd && len >= 10 && len <= 500;
  return (
    <Modal open title="비밀값 보기" closeOnDim={false} onClose={onClose}
      footer={shown ? <Button variant="secondary" onClick={onClose}>닫기</Button> : (
        <><Button variant="secondary" onClick={onClose}>취소</Button><Button variant="secondary" disabled={!can} onClick={() => run('COPY')}><IconCopy size={18} aria-hidden="true" /> 바로 복사</Button><Button disabled={!can} onClick={() => run('VIEW')}><IconEye size={18} aria-hidden="true" /> 30초 동안 보기</Button></>
      )}>
      <div className={ui.form}>
        <p className={ui.caption}>{target.siteNm} · {target.keyNm}</p>
        {msg && <p className={msg.ok ? ui.success : ui.error} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>}
        {shown ? (
          <>
            {shown.loginId && <div className={ui.field}><span className={ui.fieldLabel}>로그인 ID</span><p className={styles.secret}>{shown.loginId}</p></div>}
            {shown.secret && <div className={ui.field}><span className={ui.fieldLabel}>비밀값</span><p className={styles.secret}>{shown.secret}</p></div>}
            <p className={left < 10 ? ui.error : ui.caption} aria-live="off">{left}초 뒤에 가립니다. 다른 탭으로 가도 바로 가립니다.</p>
          </>
        ) : (
          <>
            <label className={ui.field}><span className={ui.fieldLabel}>보는 이유 * ({len}/500, 10자 이상)</span><textarea className={ui.textarea} value={reason} maxLength={500} placeholder={LOG_ONLY} onChange={(e) => setReason(e.target.value)} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>내 로그인 비밀번호 *</span><input className={ui.input} type="password" autoComplete="current-password" value={pwd} maxLength={64} onChange={(e) => setPwd(e.target.value)} /></label>
            <p className={ui.info}>한 시간에 10번까지 볼 수 있습니다. 비밀번호를 5번 틀리면 로그인과 함께 10분 동안 잠깁니다.</p>
          </>
        )}
      </div>
    </Modal>
  );
}

export default function W_Dawon_SYS_SIT_MNG_520000() {
  const [draft, setDraft] = useState(FILTER);
  const [filter, setFilter] = useState({ ...FILTER, page: 1, size: 20 });
  const [data, setData] = useState(null);
  const [site, setSite] = useState(null); // 패널의 입력값 (siteId 가 없으면 새 등록)
  const [saved, setSaved] = useState(null);
  const [keys, setKeys] = useState([]);
  const [tab, setTab] = useState('info');
  const [logs, setLogs] = useState(null);
  const [logPage, setLogPage] = useState({ page: 1, size: 20 });
  const [keyForm, setKeyForm] = useState(null);
  const [keyReason, setKeyReason] = useState('');
  const [reveal, setReveal] = useState(null);
  const [asking, setAsking] = useState(null); // { kind: 'site'|'key', key }
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [panelMsg, setPanelMsg] = useState(null);
  const [modalError, setModalError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getSites(filter, { signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '사이트를 불러오지 못했습니다.');
    }
  }, [filter]);
  useEffect(() => { const ac = new AbortController(); load(ac.signal); return () => ac.abort(); }, [load]);

  const siteId = site?.siteId;
  const loadLogs = useCallback(async (signal) => {
    try { setLogs(await getSiteLogs({ siteId, ...lastDays(366), ...logPage }, { signal })); } catch (e) { if (e.name !== 'AbortError') setPanelMsg({ ok: false, text: e.message }); }
  }, [siteId, logPage]);
  useEffect(() => {
    if (tab !== 'log' || !siteId) return undefined;
    const ac = new AbortController();
    loadLogs(ac.signal);
    return () => ac.abort();
  }, [tab, siteId, loadLogs]);

  const opt = data?.options;
  const search = (next) => { setDraft(next); setFilter((f) => ({ ...next, page: 1, size: f.size })); };
  const setForm = (v) => { setSite(v); setSaved(v); };
  const dirty = Boolean(site) && Object.keys(NEW_SITE).some((k) => site[k] !== saved[k]);

  const readSite = useCallback(async (id) => {
    const d = await getSite(id);
    setForm(text(d.site));
    setKeys(d.keys);
  }, []);
  async function open(id, nextTab = 'info') {
    setNotice('');
    setPanelMsg(null);
    setLogs(null);
    setLogPage((p) => ({ ...p, page: 1 }));
    if (!id) { setForm({ ...NEW_SITE, siteTypeCd: opt?.types[0]?.dtlCd ?? '' }); setKeys([]); setTab('info'); return; }
    try { await readSite(id); setTab(nextTab); } catch (e) { setError(e.message); }
  }
  const close = () => { if (busy || (dirty && !window.confirm('저장하지 않은 내용이 있습니다. 닫을까요?'))) return; setSite(null); };

  async function saveSite() {
    setBusy(true);
    setPanelMsg(null);
    try {
      const d = site.siteId ? await updateSite(site) : await createSite(site);
      await readSite(d.siteId);
      setPanelMsg({ ok: true, text: site.siteId ? '저장했습니다.' : '등록했습니다. 이어서 키를 등록할 수 있습니다.' });
      if (!site.siteId) setTab('key');
      load();
    } catch (e) {
      setPanelMsg({ ok: false, text: e.message || '저장하지 못했습니다.' });
    } finally {
      setBusy(false);
    }
  }
  const openKey = (k) => { setModalError(''); setKeyReason(''); setKeyForm(k ? { ...text(k), loginId: '', secret: '' } : { ...NEW_KEY }); };
  async function saveKey() {
    setBusy(true);
    setModalError('');
    try {
      if (keyForm.siteKeyId) await updateKey({ ...keyForm, reasonCn: keyReason.trim() });
      else await createKey({ ...keyForm, siteId });
      setKeyForm(null); // 비밀값을 화면 상태에서 지움
      setPanelMsg({ ok: true, text: '키를 저장했습니다.' });
      await readSite(siteId);
      load();
    } catch (e) {
      setModalError(e.message || '저장하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }
  async function remove(reasonCn) {
    setBusy(true);
    setModalError('');
    try {
      if (asking.kind === 'site') {
        await deleteSite({ siteId, modDt: saved.modDt, reasonCn });
        setNotice(`'${saved.siteNm}' 사이트와 등록된 키를 삭제했습니다.`);
        setSite(null);
      } else {
        await revokeKey({ siteKeyId: asking.key.siteKeyId, modDt: asking.key.modDt, reasonCn });
        await readSite(siteId);
        setPanelMsg({ ok: true, text: '키를 폐기했습니다.' });
      }
      setAsking(null);
      load();
    } catch (e) {
      setModalError(e.message || '처리하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  const set = (k) => (e) => setSite({ ...site, [k]: e.target.value });
  const setK = (k) => (e) => setKeyForm({ ...keyForm, [k]: e.target.value });
  const rotating = Boolean(keyForm?.siteKeyId && keyForm.secret.trim());
  const reasonLen = [...keyReason.trim()].length;
  const keyOk = keyForm && keyForm.keyNm.trim() && (keyForm.siteKeyId ? !rotating || (reasonLen >= 10 && reasonLen <= 500) : (keyForm.secret.trim() || keyForm.envVarNm.trim()) && (keyForm.keyTypeCd !== 'LOGIN_ACCOUNT' || keyForm.loginId.trim()));

  return (
    <div className={ui.page}>
      <Card as="form" className={ui.search} onSubmit={(e) => { e.preventDefault(); search(draft); }}>
        <label className={ui.field}><span className={ui.fieldLabel}>소유</span><select className={ui.select} value={draft.siteOwnerCd} onChange={(e) => setDraft({ ...draft, siteOwnerCd: e.target.value })}><option value="">전체</option>{opt?.owners.map((o) => <option key={o.dtlCd} value={o.dtlCd}>{o.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>플랫폼</span><select className={ui.select} value={draft.platformNm} onChange={(e) => setDraft({ ...draft, platformNm: e.target.value })}><option value="">전체</option>{opt?.platforms.map((p) => <option key={p}>{p}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>유형</span><select className={ui.select} value={draft.siteTypeCd} onChange={(e) => setDraft({ ...draft, siteTypeCd: e.target.value })}><option value="">전체</option>{opt?.types.map((o) => <option key={o.dtlCd} value={o.dtlCd}>{o.dtlNm}</option>)}</select></label>
        <label className={ui.field}><span className={ui.fieldLabel}>사이트 이름·주소</span><input className={ui.input} value={draft.keyword} maxLength={50} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} /></label>
        <div className={ui.searchButtons}><Button type="submit" size="sm">검색</Button><Button variant="secondary" size="sm" onClick={() => search(FILTER)}>초기화</Button></div>
      </Card>
      {data && (
        <>
          <KpiCards items={[
            { label: '30일 안에 만료', value: data.expire30Cnt, tone: 'warn' },
            { label: '7일 안에 만료', value: data.expire7Cnt, tone: 'alert' },
            { label: '만료됨', value: data.expiredCnt, tone: 'alert' },
          ]} />
          {data.expiring.length > 0 && (
            <Card>
              <h2 className={ui.h2}>바꿔야 할 키</h2>
              <table className={ui.table}><thead><tr><th>키</th><th>사이트</th><th>만료일</th><th>남은 기간</th><th>담당 직원</th></tr></thead>
                <tbody>{data.expiring.map((k) => <tr key={k.siteKeyId}><td><button type="button" className={ui.rowButton} onClick={() => open(k.siteId, 'key')}>{k.keyNm}</button></td><td>{k.siteNm}</td><td>{k.expireDt}</td><td><span className={`${ui.badge} ${k.keyStsCd === 'EXPIRED' || k.remainDays <= 7 ? ui.badgeAlert : ui.badgeWarn}`}>{remain(k)}</span></td><td>{k.mgrUserNm ?? '-'}</td></tr>)}</tbody></table>
            </Card>
          )}
        </>
      )}
      <Card>
        <div className={ui.bar}>
          <p className={`${ui.info} ${ui.barText}`}>비밀값은 암호화해 저장하고 목록에는 보이지 않습니다. 서버가 쓰는 비밀값(DB·로그인·암호화 키)은 등록하지 말고 환경 변수 이름만 적으세요.</p>
          <Button size="sm" disabled={!opt} onClick={() => open(null)}>사이트 등록</Button>
        </div>
        {notice && <p className={ui.success} role="status">{notice}</p>}
        {error && <p className={ui.error} role="alert">{error}</p>}
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead><tr><th>사이트</th><th>소유</th><th>유형</th><th>주소</th><th>담당 직원</th><th className={ui.num}>키</th><th>가장 빠른 만료</th></tr></thead>
            <tbody>
              {data?.list.map((s) => (
                <tr key={s.siteId}>
                  <td><button type="button" className={ui.rowButton} onClick={() => open(s.siteId)}>{s.siteNm}</button>{s.useYn === 'N' && <span className={ui.badge}>사용 안 함</span>}</td>
                  <td>{s.platformNm ?? s.siteOwnerNm}</td><td>{s.siteTypeNm}</td>
                  <td className={styles.url}>{s.siteUrl ? <a href={s.siteUrl} target="_blank" rel="noopener noreferrer">{s.siteUrl.replace(/^https:\/\//, '')}</a> : '-'}</td>
                  <td>{s.mgrUserNm ?? '-'}</td><td className={ui.num}>{s.keyCnt}</td><td>{s.minExpireDt ?? '-'}</td>
                </tr>
              ))}
              {data && !data.list.length && <tr><td colSpan={7} className={ui.empty}>등록한 사이트가 없습니다</td></tr>}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={filter.page} size={filter.size} totalCnt={data.totalCnt} onChange={(p) => setFilter((f) => ({ ...f, ...p }))} />}
      </Card>

      <SlidePanel open={Boolean(site)} title={siteId ? saved?.siteNm : '사이트 등록'} onClose={close}
        footer={site && (
          <>
            {siteId && tab === 'info' && <Button variant="text" className={ui.dangerText} disabled={busy} onClick={() => { setModalError(''); setAsking({ kind: 'site' }); }}>삭제</Button>}
            <Button variant="secondary" disabled={busy} onClick={close}>닫기</Button>
            {tab === 'info' && <Button disabled={busy || !dirty || !site.siteNm.trim() || (site.siteOwnerCd === 'PLATFORM' && !site.platformNm)} onClick={saveSite}>{siteId ? '저장' : '등록'}</Button>}
            {tab === 'key' && <Button disabled={busy} onClick={() => openKey(null)}>키 등록</Button>}
          </>
        )}>
        {site && (
          <div className={ui.stack}>
            {siteId && <div className={ui.tabs} role="tablist">{[['info', '정보'], ['key', `키 ${keys.length}`], ['log', '이력']].map(([cd, nm]) => <button key={cd} type="button" role="tab" aria-selected={tab === cd} className={ui.tab} onClick={() => { setTab(cd); setPanelMsg(null); }}>{nm}</button>)}</div>}
            {panelMsg && <p className={panelMsg.ok ? ui.success : ui.error} role={panelMsg.ok ? 'status' : 'alert'}>{panelMsg.text}</p>}
            {tab === 'info' && (
              <div className={ui.form}>
                <div className={ui.pair}>
                  <label className={ui.field}><span className={ui.fieldLabel}>소유 *</span><select className={ui.select} value={site.siteOwnerCd} onChange={set('siteOwnerCd')}>{opt.owners.map((o) => <option key={o.dtlCd} value={o.dtlCd}>{o.dtlNm}</option>)}</select></label>
                  <label className={ui.field}><span className={ui.fieldLabel}>유형 *</span><select className={ui.select} value={site.siteTypeCd} onChange={set('siteTypeCd')}>{opt.types.map((o) => <option key={o.dtlCd} value={o.dtlCd}>{o.dtlNm}</option>)}</select></label>
                </div>
                {site.siteOwnerCd === 'PLATFORM' && <label className={ui.field}><span className={ui.fieldLabel}>플랫폼 *</span><select className={ui.select} value={site.platformNm} onChange={set('platformNm')}><option value="">고르세요</option>{opt.platforms.map((p) => <option key={p}>{p}</option>)}</select></label>}
                <label className={ui.field}><span className={ui.fieldLabel}>사이트 이름 *</span><input className={ui.input} value={site.siteNm} maxLength={100} onChange={set('siteNm')} /></label>
                <label className={ui.field}><span className={ui.fieldLabel}>주소</span><input className={ui.input} type="url" value={site.siteUrl} maxLength={300} placeholder="https://" onChange={set('siteUrl')} /></label>
                <label className={ui.field}><span className={ui.fieldLabel}>담당 직원 (만료 알림을 받음)</span><select className={ui.select} value={site.mgrUserId} onChange={set('mgrUserId')}><option value="">없음</option>{opt.staffs.map((s) => <option key={s.userId} value={s.userId}>{s.userNm}</option>)}</select></label>
                <label className={ui.field}><span className={ui.fieldLabel}>메모 (비밀번호와 키는 적지 마세요)</span><textarea className={ui.textarea} value={site.memoCn} maxLength={1000} onChange={set('memoCn')} /></label>
                <label className={ui.check}><input type="checkbox" checked={site.useYn === 'Y'} onChange={(e) => setSite({ ...site, useYn: e.target.checked ? 'Y' : 'N' })} />지금 쓰는 사이트</label>
              </div>
            )}
            {tab === 'key' && (
              <ul className={styles.keys}>
                {keys.map((k) => (
                  <li key={k.siteKeyId}>
                    <p className={styles.keyHead}><b>{k.keyNm}</b><span className={`${ui.badge} ${ui[KEY_BADGE[k.keyStsCd]] ?? ''}`}>{k.keyStsNm}</span></p>
                    <p className={ui.caption}>{k.keyTypeNm}{k.loginIdYn === 'Y' && ' · 로그인 ID ••••'}{k.secretYn === 'Y' ? ` · 비밀값 ••••${k.secretTail ?? ''}` : ' · 비밀값 없음'}{k.envVarNm && ` · ${k.envVarNm}`}</p>
                    <p className={ui.caption}>{k.expireDt ? `${k.expireDt} 만료 (${remain(k)})` : '만료 없음'}{k.usePlaceCn && ` · ${k.usePlaceCn}`}{k.lastRotateDt && ` · ${k.lastRotateDt.slice(0, 10)} 교체`}</p>
                    <div className={ui.bar}>
                      {(k.secretYn === 'Y' || k.loginIdYn === 'Y') && <Button size="sm" variant="secondary" onClick={() => setReveal({ siteKeyId: k.siteKeyId, keyNm: k.keyNm, siteNm: saved.siteNm })}>보기·복사</Button>}
                      <Button size="sm" variant="secondary" onClick={() => openKey(k)}>수정·교체</Button>
                      <Button size="sm" variant="text" className={ui.dangerText} onClick={() => { setModalError(''); setAsking({ kind: 'key', key: k }); }}>폐기</Button>
                    </div>
                  </li>
                ))}
                {!keys.length && <li className={ui.empty}>등록한 키가 없습니다</li>}
              </ul>
            )}
            {tab === 'log' && logs && (
              <>
                <ul className={styles.logs}>
                  {logs.list.map((l) => <li key={l.siteLogId}><p><b>{l.logTypeNm}</b> {l.keyNm ?? '사이트 정보'}</p><p className={ui.caption}>{l.regDt.slice(0, 16)} · {l.regUserNm ?? '-'} · {l.ipMasked || '-'}</p>{l.reasonCn && <p className={styles.reason}>{l.reasonCn}</p>}</li>)}
                  {!logs.list.length && <li className={ui.empty}>최근 1년의 이력이 없습니다</li>}
                </ul>
                <Pagination page={logPage.page} size={logPage.size} totalCnt={logs.totalCnt} onChange={(p) => setLogPage((v) => ({ ...v, ...p }))} />
              </>
            )}
          </div>
        )}
      </SlidePanel>

      <Modal open={Boolean(keyForm)} title={keyForm?.siteKeyId ? '키 수정·교체' : '키 등록'} closeOnDim={false} onClose={() => { if (!busy) setKeyForm(null); }}
        footer={<><Button variant="secondary" disabled={busy} onClick={() => setKeyForm(null)}>취소</Button><Button disabled={busy || !keyOk} onClick={saveKey}>{rotating ? '교체' : '저장'}</Button></>}>
        {keyForm && (
          <div className={ui.form}>
            {modalError && <p className={ui.error} role="alert">{modalError}</p>}
            {!keyForm.siteKeyId && <label className={ui.field}><span className={ui.fieldLabel}>유형 *</span><select className={ui.select} value={keyForm.keyTypeCd} onChange={setK('keyTypeCd')}>{opt.keyTypes.map((o) => <option key={o.dtlCd} value={o.dtlCd}>{o.dtlNm}</option>)}</select></label>}
            <label className={ui.field}><span className={ui.fieldLabel}>키 이름 *</span><input className={ui.input} value={keyForm.keyNm} maxLength={100} placeholder="예: 운영 API Key" onChange={setK('keyNm')} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>로그인 ID{keyForm.siteKeyId ? ' (바꿀 때만 입력)' : keyForm.keyTypeCd === 'LOGIN_ACCOUNT' ? ' *' : ''}</span><input className={ui.input} value={keyForm.loginId} maxLength={100} autoComplete="off" onChange={setK('loginId')} /></label>
            <label className={ui.field}><span className={ui.fieldLabel}>{keyForm.siteKeyId ? '새 비밀값 (교체할 때만 입력, 이전 값은 사라집니다)' : '비밀값'}</span>
              {MULTILINE.includes(keyForm.keyTypeCd)
                ? <textarea className={`${ui.textarea} ${styles.masked}`} value={keyForm.secret} maxLength={8192} autoComplete="off" spellCheck={false} onChange={setK('secret')} />
                : <input className={ui.input} type="password" value={keyForm.secret} maxLength={8192} autoComplete="new-password" onChange={setK('secret')} />}
            </label>
            {rotating && <label className={ui.field}><span className={ui.fieldLabel}>교체하는 이유 * ({reasonLen}/500, 10자 이상)</span><textarea className={ui.textarea} value={keyReason} maxLength={500} placeholder={LOG_ONLY} onChange={(e) => setKeyReason(e.target.value)} /></label>}
            <div className={ui.pair}>
              <label className={ui.field}><span className={ui.fieldLabel}>환경 변수 이름 (값 아님)</span><input className={ui.input} value={keyForm.envVarNm} maxLength={100} placeholder="SMS_API_KEY" onChange={(e) => setKeyForm({ ...keyForm, envVarNm: e.target.value.toUpperCase() })} /></label>
              <label className={ui.field}><span className={ui.fieldLabel}>사용처</span><input className={ui.input} value={keyForm.usePlaceCn} maxLength={300} onChange={setK('usePlaceCn')} /></label>
              <label className={ui.field}><span className={ui.fieldLabel}>발급일</span><input className={ui.input} type="date" value={keyForm.issueDt} onChange={setK('issueDt')} /></label>
              <label className={ui.field}><span className={ui.fieldLabel}>만료일 (비우면 만료 없음)</span><input className={ui.input} type="date" value={keyForm.expireDt} onChange={setK('expireDt')} /></label>
            </div>
            <label className={ui.field}><span className={ui.fieldLabel}>만료 며칠 전부터 알릴까요 (1~90)</span><input className={ui.input} type="number" min={1} max={90} value={keyForm.alertDays} onChange={setK('alertDays')} /></label>
          </div>
        )}
      </Modal>
      {reveal && <RevealModal key={reveal.siteKeyId} target={reveal} onClose={() => setReveal(null)} onDone={() => { if (tab === 'log') loadLogs(); }} />}
      <ReasonModal open={Boolean(asking)} danger title={asking?.kind === 'site' ? '사이트 삭제' : '키 폐기'} confirmLabel={asking?.kind === 'site' ? '삭제' : '폐기'} placeholder={LOG_ONLY} loading={busy} error={modalError} onConfirm={remove} onClose={() => setAsking(null)}
        description={asking?.kind === 'site' ? <p><b>{saved?.siteNm}</b>과(와) 등록된 키 {keys.length}개를 삭제합니다. 화면에서 되돌릴 수 없습니다. 이력은 남습니다.</p> : <p><b>{asking?.key?.keyNm}</b> 키를 폐기합니다. 다시 볼 수 없습니다. 그 사이트에서도 키를 직접 폐기해 주세요.</p>} />
    </div>
  );
}
