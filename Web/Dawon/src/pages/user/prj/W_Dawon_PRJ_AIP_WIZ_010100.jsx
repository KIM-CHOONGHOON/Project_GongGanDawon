// W_Dawon_PRJ_AIP_WIZ_010100 — AI 프롬프트 생성 마법사 (WEB 직원 전용, 2027-01-01, D-50)
// 거래별 MD: docs/Web/Dawon/W_Dawon_PRJ_AIP_WIZ_010100 (AI 프롬프트 생성 마법사).md
// 3단계: ① 기본 개념·업무 분류 방향 ② 채널·폴더·인증·시험 순서 ③ 프롬프트·승인 요청. 왼쪽 입력 65%, 오른쪽 실시간 미리보기 35%.
// 왼쪽 메뉴에 프로젝트 선택·단계 바로가기, 상단 바에 DB·초안 저장·승인 요청(ADM)을 둡니다(StaffSlots, D-54).
// 미리보기 글은 서버가 저장과 같은 조립기로 만들고, 비밀값으로 보이는 부분은 가려서 돌려줍니다.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useSearchParams } from 'react-router-dom';
import {
  IconAlertTriangle, IconArrowDown, IconArrowUp, IconCheck, IconCopy, IconFolder, IconPlus, IconShieldLock, IconTrash,
} from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { StaffRail, StaffTools } from '../../../layouts/StaffSlots.jsx';
import { PROJECT_PATH, PROJECT_REG_PATH } from '../../../router/paths.js';
import {
  getInit, getProject, getVersion, postPreview, putCancel, putDraft, putGate, putRequest,
} from '../../../api/W_Dawon_PRJ_AIP_WIZ_010100.api.js';
import styles from './W_Dawon_PRJ_AIP_WIZ_010100.module.css';

const STEPS = ['기본 개념·업무 분류', '채널·인증·시험 순서', '프롬프트·승인'];
// 왼쪽 메뉴의 단계별 바로가기 — id 는 본문 카드의 id
const JUMPS = [
  [['wiz-concept', '기본 개념'], ['wiz-stack', '기술·DB·주소'], ['wiz-domains', '업무 분류·개발 방향']],
  [['wiz-channel', '채널·폴더'], ['wiz-auth', '인증'], ['wiz-gates', '개발 순서·시험(UT)']],
  [['wiz-check', '승인 전 확인'], ['wiz-prompt', '생성 프롬프트']],
];
const MAX_DOMAINS = 30;
const PRJ_KEYS = ['prjCd', 'prjNm', 'prjTypeCd', 'rootPath', 'storagePath', 'webUrl', 'apiUrl', 'conceptCn', 'webYn', 'appYn', 'iosYn',
  'webStackCd', 'appStackCd', 'backStackCd', 'dbCd', 'envKeyCn', 'authWebCds', 'authAppCds'];
const row = (lrgCd, midNm, directionCn, focusCn) => ({ lrgCd, midNm, directionCn, focusCn, promptYn: 'Y' });
const PRESETS = [
  { nm: '공통·인증', rows: [
    row('COM', '공통 코드·메시지', '코드와 안내 문구를 DB에서 읽는 공통 기능을 먼저 만든다', '없는 코드 처리, 메시지 코드 사용'),
    row('COM', '인증·로그인', '로그인, 토큰 갱신, 권한 확인을 공통으로 만든다', '로그인 실패 잠금, 토큰 만료, 권한 없는 접근 차단 시험'),
    row('MBR', '회원등록', '가입 정보와 약관 동의를 받아 회원을 등록한다', '개인정보 암호화, 중복 가입 확인'),
  ] },
  { nm: '프로젝트·스택', rows: [
    row('PRJ', '프로젝트 정보', '프로젝트의 개념, 경로, 기술 구성을 관리한다', '승인된 내용은 잠그고 새 버전으로 수정'),
    row('DEV', '개발 환경·배포', '채널별 폴더와 빌드, 배포 절차를 정한다', 'iOS와 Android 코드 분리, 환경 변수는 이름만 기록'),
  ] },
  { nm: '일정·대화', rows: [
    row('SCH', '일정·업무', '일정과 담당자를 등록하고 진행 상태를 공유한다', '상태 변경 이력, 참석자 권한'),
    row('CHT', '대화방', '대화방에서 메시지와 업무를 실시간으로 나눈다', '참여자만 조회, 끊긴 뒤 다시 연결 시험'),
  ] },
  { nm: '유지보수·영향도', rows: [
    row('MNT', '영향도 분석', '수정 전에 연결된 화면, API, 테이블을 조사해 보고한다', '승인 전 수정 금지, 회귀 시험'),
    row('MNT', '오류 대응', '오류를 접수하고 원인과 조치를 기록한다', '로그에 개인정보와 비밀값 금지'),
  ] },
];
const PROMPT_STYLE = {
  DRAFT: {},
  READY: { background: 'var(--color-primary-10)', color: 'var(--color-primary)' },
  LOCKED: { background: 'var(--color-text)', color: 'var(--color-card)' },
  REJECTED: { background: 'var(--color-alert-10)', color: 'var(--color-alert)' },
};
const UT_STYLE = {
  WAIT: {},
  PASSED: { background: 'var(--color-success-10)', color: 'var(--color-success)' },
  CRIT: { background: 'var(--color-alert-10)', color: 'var(--color-alert)' },
};


const toDraft = (d) => ({
  prj: Object.fromEntries(PRJ_KEYS.map((k) => [k, d.project[k] ?? (k.startsWith('auth') ? [] : '')])),
  domains: d.domains.map((x, i) => ({ ...x, directionCn: x.directionCn ?? '', focusCn: x.focusCn ?? '', key: i })),
  gates: d.gates.map((g) => ({ gateSeq: g.gateSeq, gateNm: g.gateNm, targetCn: g.targetCn ?? '' })),
});
const toBody = (draft) => ({ ...draft, domains: draft.domains.map(({ key, ...d }) => d) });

export default function W_Dawon_PRJ_AIP_WIZ_010100() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const prjId = params.get('prjId');
  const [init, setInit] = useState(null);
  const [info, setInfo] = useState(null); // 저장된 내용 (버전·시험 결과 포함)
  const [draft, setDraft] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [view, setView] = useState(null); // 미리보기 { promptCn, folder, missing, findings }
  const [viewErr, setViewErr] = useState('');
  const [step, setStep] = useState(0);
  const [jump, setJump] = useState(null); // 왼쪽 메뉴에서 누른 카드 id
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [gate, setGate] = useState(null); // 시험 결과 입력 { gateSeq, gateNm, utStsCd, evidenceCn }
  const [gateErr, setGateErr] = useState('');
  const [version, setVersion] = useState(null);
  const keyRef = useRef(1000);

  useEffect(() => {
    getInit()
      .then((d) => {
        setInit(d);
        if (!prjId && d.projects.length) setParams({ prjId: d.projects[0].prjId }, { replace: true });
      })
      .catch((e) => setError(e.message));
    // 처음 한 번만 — 프로젝트를 바꿔도 목록·코드는 같습니다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(async () => {
    const d = await getProject(prjId);
    setInfo(d);
    setDraft(toDraft(d));
    setView({ promptCn: d.promptCn, folder: d.folder, missing: d.missing, findings: [] });
    setDirty(false);
    return d;
  }, [prjId]);

  useEffect(() => {
    setInfo(null); setDraft(null); setError(''); setDone('');
    if (prjId) load().catch((e) => setError(e.message));
  }, [prjId, load]);

  // 단계를 바꿔 그린 뒤 누른 카드로 이동
  useEffect(() => {
    if (!jump) return;
    document.getElementById(jump)?.scrollIntoView({ block: 'start' });
    setJump(null);
  }, [jump, step]);

  // 입력이 멈추면 서버가 만든 미리보기로 갱신
  useEffect(() => {
    if (!draft || !dirty) return undefined;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        setView(await postPreview(toBody(draft), ctrl.signal));
        setViewErr('');
      } catch (e) {
        if (e.name !== 'AbortError') setViewErr(e.message);
      }
    }, 500);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [draft, dirty]);

  // 저장하지 않은 내용이 있으면 이동 전에 확인
  const blocker = useBlocker(({ currentLocation: a, nextLocation: b }) => dirty && (a.pathname !== b.pathname || a.search !== b.search));
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const codes = init?.codes ?? [];
  const nameOf = useMemo(() => (grp, cd) => codes.find((c) => c.grpCd === grp && c.dtlCd === cd)?.dtlNm ?? cd, [codes]);
  const group = (grp) => codes.filter((c) => c.grpCd === grp);

  const change = (next) => { setDraft(next); setDirty(true); setDone(''); setError(''); };
  const setPrj = (patch) => change({ ...draft, prj: { ...draft.prj, ...patch } });
  const setDomain = (i, patch) => change({ ...draft, domains: draft.domains.map((d, n) => (n === i ? { ...d, ...patch } : d)) });
  const moveDomain = (i, to) => {
    const list = [...draft.domains];
    [list[i], list[to]] = [list[to], list[i]];
    change({ ...draft, domains: list });
  };
  const addDomains = (rows) => {
    const fresh = rows.filter((r) => !r.midNm || !draft.domains.some((d) => d.lrgCd === r.lrgCd && d.midNm === r.midNm));
    if (!fresh.length) { setDone('이미 추가된 업무 분류입니다.'); return; }
    change({ ...draft, domains: [...draft.domains, ...fresh.map((r) => ({ ...r, key: keyRef.current++ }))].slice(0, MAX_DOMAINS) });
  };
  const setGateText = (i, patch) => change({ ...draft, gates: draft.gates.map((g, n) => (n === i ? { ...g, ...patch } : g)) });
  const toggleAuth = (key, cd) => {
    const cur = draft.prj[key];
    setPrj({ [key]: cur.includes(cd) ? cur.filter((c) => c !== cd) : [...cur, cd] });
  };

  const run = async (fn) => {
    setBusy(true); setError(''); setDone('');
    try { await fn(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const saveDraft = async () => {
    const r = await putDraft({ ...toBody(draft), prjId, versionNo: info.project.versionNo });
    await load();
    return r;
  };
  const save = () => run(async () => { const r = await saveDraft(); setDone(`초안을 저장했습니다 (v${r.verNo}).`); });
  const request = () => run(async () => {
    const versionNo = dirty || info.changedYn === 'Y' ? (await saveDraft()).versionNo : info.project.versionNo;
    const r = await putRequest({ prjId, versionNo });
    await load();
    setDone(r.approverCnt
      ? `v${r.verNo} 승인을 요청했습니다. 직원 관리자 ${r.approverCnt}명에게 알렸습니다.`
      : `v${r.verNo} 승인을 요청했습니다. 승인할 다른 직원 관리자가 아직 없습니다.`);
  });
  const cancel = () => run(async () => {
    await putCancel({ prjId, versionNo: info.project.versionNo });
    await load();
    setDone('승인 요청을 취소했습니다.');
  });
  const copy = (text) => run(async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      throw new Error('복사하지 못했습니다. 글을 직접 선택해 복사해 주세요.');
    }
    setDone('프롬프트를 복사했습니다.');
  });
  const saveGate = async () => {
    setBusy(true); setGateErr('');
    try {
      const r = await putGate({ prjId, gateSeq: gate.gateSeq, utStsCd: gate.utStsCd, evidenceCn: gate.evidenceCn });
      setInfo({ ...info, gates: r.gates });
      setGate(null);
      setDone('시험 결과를 저장했습니다.');
    } catch (e) {
      setGateErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (init && !init.projects.length && !prjId) {
    return (
      <Card>
        <EmptyState
          title="먼저 프로젝트를 등록해 주세요"
          description="프로젝트를 등록하면 개발 방향을 입력하고 프롬프트를 만들 수 있습니다."
          action={<Button onClick={() => navigate(PROJECT_REG_PATH)}>프로젝트 등록</Button>}
        />
      </Card>
    );
  }
  if (!init || !draft) {
    return error
      ? <div className={styles.page}><p className={ui.error} role="alert">{error}</p><Link className={ui.rowButton} to={PROJECT_PATH}>프로젝트 목록으로</Link></div>
      : <p className={ui.caption}>불러오는 중입니다</p>;
  }

  const { prj } = draft;
  const latest = info.versions[0];
  const sts = latest.promptStsCd;
  const closed = info.project.prjStsCd === 'CLOSED';
  const locked = sts === 'READY' || closed;
  const hasApp = prj.appYn === 'Y' || prj.iosYn === 'Y';
  const findings = view?.findings ?? [];
  const missing = view?.missing ?? [];
  const changed = info.changedYn === 'Y'; // 승인 뒤 기본정보가 바뀜 — 고친 내용이 없어도 새 버전으로 저장 가능
  const canRequest = !locked && !findings.length && !missing.length && !viewErr && (dirty || changed || sts !== 'LOCKED');

  const input = (key, label, opts = {}) => (
    <label className={[styles.field, opts.wide ? styles.wide : ''].join(' ')}>
      <span className={styles.label}>{label}</span>
      <input
        className={ui.input} value={prj[key]} maxLength={opts.max ?? 300} placeholder={opts.placeholder} readOnly={opts.readOnly}
        onChange={(e) => setPrj({ [key]: e.target.value })}
      />
    </label>
  );
  const choice = (key, label, grp, disabled) => (
    <div className={styles.field} role="radiogroup" aria-label={label}>
      <span className={styles.label}>{label}</span>
      <div className={styles.choices}>
        {group(grp).map((c) => (
          <label key={c.dtlCd} className={[styles.choice, prj[key] === c.dtlCd ? styles.choiceOn : ''].join(' ')}>
            <input type="radio" name={key} checked={prj[key] === c.dtlCd} disabled={disabled} onChange={() => setPrj({ [key]: c.dtlCd })} /> {c.dtlNm}
          </label>
        ))}
      </div>
    </div>
  );
  const check = (label, on, onChange, disabled) => (
    <label key={label} className={[styles.choice, on ? styles.choiceOn : ''].join(' ')}>
      <input type="checkbox" checked={on} disabled={disabled} onChange={onChange} /> {label}
    </label>
  );

  const actions = (
    <>
      <Button size="sm" variant="secondary" onClick={save} disabled={(!dirty && !changed) || locked || busy}>초안 저장</Button>
      {sts === 'READY'
        ? <Button size="sm" variant="secondary" onClick={cancel} disabled={busy || closed}>요청 취소</Button>
        : <Button size="sm" onClick={request} disabled={!canRequest || busy}>승인 요청(ADM)</Button>}
    </>
  );

  return (
    <div className={styles.page}>
      <StaffRail>
        <label className={styles.railPicker}>
          <span className={styles.label}>작업할 프로젝트</span>
          <select className={ui.select} value={prjId} onChange={(e) => setParams({ prjId: e.target.value })}>
            {!init.projects.some((p) => p.prjId === prjId) && <option value={prjId}>{info.project.prjNm}</option>}
            {init.projects.map((p) => <option key={p.prjId} value={p.prjId}>{p.prjNm} ({p.prjCd})</option>)}
          </select>
        </label>
        <nav aria-label="마법사 단계 바로가기">
          {STEPS.map((s, n) => (
            <div key={s}>
              <button type="button" className={[styles.railStep, n === step ? styles.railOn : ''].join(' ')} aria-current={n === step ? 'step' : undefined} onClick={() => setStep(n)}>{n + 1}. {s}</button>
              {n === step && JUMPS[n].map(([id, nm]) => <button key={id} type="button" className={styles.railJump} onClick={() => setJump(id)}>{nm}</button>)}
            </div>
          ))}
        </nav>
      </StaffRail>
      <StaffTools>
        {prj.dbCd && <span className={ui.badge}>DB: {nameOf('STACK_DB', prj.dbCd)} 단일</span>}
        {actions}
      </StaffTools>

      {/* 상태 */}
      <div className={styles.head}>
        <span className={ui.badge} style={PROMPT_STYLE[sts]}>{sts} · v{latest.verNo} {nameOf('PROMPT_STS', sts)}</span>
        {dirty && <span className={styles.dirty}>저장하지 않은 내용이 있습니다</span>}
        <div className={styles.headButtons}>
          <Link className={ui.rowButton} to={`${PROJECT_REG_PATH}?prjId=${prjId}`}>기본정보</Link>
        </div>
      </div>

      {sts === 'READY' && <p className={styles.notice}>승인 요청 중이라 내용을 바꿀 수 없습니다. {latest.reqUserNm} 직원이 {latest.reqDt?.slice(0, 16)}에 요청했습니다.</p>}
      {sts === 'REJECTED' && <p className={styles.noticeAlert}>반려되었습니다. 사유: {latest.reasonCn}</p>}
      {sts === 'LOCKED' && !dirty && (
        <p className={styles.notice}>
          v{latest.verNo}은 승인되어 잠겼습니다. 내용을 고쳐 저장하면 v{latest.verNo + 1} 초안이 새로 만들어집니다.
          {info.changedYn === 'Y' && ' 승인된 뒤 기본정보나 코드가 바뀌어 지금 내용과 승인본이 다릅니다.'}
        </p>
      )}
      {closed && <p className={styles.notice}>종료된 프로젝트라 수정할 수 없습니다.</p>}
      {error && <p className={ui.error} role="alert">{error}</p>}
      {done && <p className={ui.success} role="status">{done}</p>}

      <ol className={styles.stepper}>
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" className={[styles.step, i === step ? styles.stepOn : ''].join(' ')} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
              <span className={styles.stepNo}>{i + 1}</span>{s}
            </button>
          </li>
        ))}
      </ol>

      <div className={styles.split}>
        <fieldset className={styles.left} disabled={locked || busy}>
          {step === 0 && (
            <>
              <Card id="wiz-concept" className={styles.card}>
                <h2 className={ui.h2}>기본 개념</h2>
                <div className={styles.grid}>
                  {input('prjNm', '플랫폼명', { max: 100 })}
                  {input('prjCd', 'Git 스코프 (바꿀 수 없음)', { readOnly: true })}
                  {choice('prjTypeCd', '유형', 'PRJ_TYPE')}
                  <span />
                  {input('rootPath', '루트 경로')}
                  {input('storagePath', '저장소 경로')}
                  <label className={[styles.field, styles.wide].join(' ')}>
                    <span className={styles.label}>핵심 개념·방향</span>
                    <textarea
                      className={styles.textarea} rows={5} maxLength={3000} value={prj.conceptCn}
                      onChange={(e) => setPrj({ conceptCn: e.target.value })}
                      placeholder="누가, 무엇을, 왜 쓰는 플랫폼인지와 꼭 지켜야 할 방향을 적어 주세요"
                    />
                    <span className={styles.counter}>{prj.conceptCn.length} / 3000</span>
                  </label>
                </div>
              </Card>
              <Card id="wiz-stack" className={styles.card}>
                <h2 className={ui.h2}>기술·DB·주소</h2>
                <div className={styles.grid}>
                  {choice('webStackCd', '웹', 'STACK_WEB')}
                  {choice('appStackCd', '앱 (Android는 app, iOS는 ios 폴더)', 'STACK_APP')}
                  {choice('backStackCd', '서버', 'STACK_BACK')}
                  {choice('dbCd', '데이터베이스 (하나만)', 'STACK_DB')}
                  {input('webUrl', '화면 주소', { placeholder: 'https://' })}
                  {input('apiUrl', 'API 주소', { placeholder: 'https://' })}
                  <label className={[styles.field, styles.wide].join(' ')}>
                    <span className={styles.label}>환경 변수 이름</span>
                    <input className={ui.input} value={prj.envKeyCn} maxLength={1200} onChange={(e) => setPrj({ envKeyCn: e.target.value })} placeholder="DB_HOST, DB_NAME, JWT_SECRET" />
                    <span className={ui.caption}>.env 에 쓰는 이름만 쉼표로 적습니다. 값은 적을 수 없습니다.</span>
                  </label>
                </div>
              </Card>
              <Card id="wiz-domains" className={styles.card}>
                <div className={ui.bar}>
                  <h2 className={ui.h2} style={{ marginRight: 'auto' }}>업무 분류별 개발 방향과 중점 관리</h2>
                  <span className={ui.caption}>{draft.domains.length} / {MAX_DOMAINS}행</span>
                </div>
                <div className={styles.presets}>
                  <span className={ui.caption}>빠른 추가</span>
                  {PRESETS.map((p) => (
                    <button key={p.nm} type="button" className={styles.preset} disabled={draft.domains.length >= MAX_DOMAINS} onClick={() => addDomains(p.rows)}>
                      <IconPlus size={14} aria-hidden="true" /> {p.nm}
                    </button>
                  ))}
                </div>
                <div className={ui.tableWrap}>
                  <table className={styles.matrix}>
                    <colgroup><col className={styles.cLrg} /><col className={styles.cMid} /><col /><col /><col className={styles.cUse} /><col className={styles.cAct} /></colgroup>
                    <thead><tr><th>대분류</th><th>중분류</th><th>개발 방향</th><th>중점 관리 내용</th><th>프롬프트 반영</th><th>순서·삭제</th></tr></thead>
                    <tbody>
                      {draft.domains.map((d, i) => (
                        <tr key={d.key} className={d.promptYn === 'N' ? styles.off : ''}>
                          <td>
                            <select className={styles.cell} aria-label={`${i + 1}행 대분류`} value={d.lrgCd} onChange={(e) => setDomain(i, { lrgCd: e.target.value })}>
                              {group('PRJ_LRG').map((c) => <option key={c.dtlCd} value={c.dtlCd}>{c.dtlCd} {c.dtlNm}</option>)}
                            </select>
                          </td>
                          <td><textarea rows={3} maxLength={100} className={styles.cell} aria-label={`${i + 1}행 중분류`} value={d.midNm} onChange={(e) => setDomain(i, { midNm: e.target.value.replace(/\n/g, ' ') })} /></td>
                          <td><textarea rows={3} maxLength={500} className={styles.cell} aria-label={`${i + 1}행 개발 방향`} value={d.directionCn} onChange={(e) => setDomain(i, { directionCn: e.target.value })} /></td>
                          <td><textarea rows={3} maxLength={500} className={styles.cell} aria-label={`${i + 1}행 중점 관리 내용`} value={d.focusCn} onChange={(e) => setDomain(i, { focusCn: e.target.value })} placeholder="UT 게이트, OS 분리, 보안" /></td>
                          <td className={styles.center}>
                            <input type="checkbox" role="switch" className={styles.switch} aria-label={`${i + 1}행 프롬프트 반영`} checked={d.promptYn === 'Y'} onChange={(e) => setDomain(i, { promptYn: e.target.checked ? 'Y' : 'N' })} />
                          </td>
                          <td>
                            <div className={styles.rowActs}>
                              <button type="button" className={styles.icon} aria-label={`${i + 1}행 위로`} disabled={i === 0} onClick={() => moveDomain(i, i - 1)}><IconArrowUp size={16} /></button>
                              <button type="button" className={styles.icon} aria-label={`${i + 1}행 아래로`} disabled={i === draft.domains.length - 1} onClick={() => moveDomain(i, i + 1)}><IconArrowDown size={16} /></button>
                              <button type="button" className={[styles.icon, styles.iconDanger].join(' ')} aria-label={`${i + 1}행 삭제`} onClick={() => change({ ...draft, domains: draft.domains.filter((_, n) => n !== i) })}><IconTrash size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!draft.domains.length && <tr><td colSpan={6} className={ui.empty}>빠른 추가나 행 추가로 업무 분류를 넣어 주세요.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div>
                  <Button size="sm" variant="secondary" disabled={draft.domains.length >= MAX_DOMAINS} onClick={() => addDomains([row('COM', '', '', '')])}>
                    <IconPlus size={16} aria-hidden="true" /> 행 추가
                  </Button>
                </div>
              </Card>
            </>
          )}

          {step === 1 && (
            <>
              <Card id="wiz-channel" className={styles.card}>
                <h2 className={ui.h2}>개발 채널</h2>
                <div className={styles.choices}>
                  {check('웹 (web)', prj.webYn === 'Y', (e) => setPrj({ webYn: e.target.checked ? 'Y' : 'N' }))}
                  {check('Android 앱 (app)', prj.appYn === 'Y', (e) => setPrj({ appYn: e.target.checked ? 'Y' : 'N' }))}
                  {check('iOS 앱 (ios)', prj.iosYn === 'Y', (e) => setPrj({ iosYn: e.target.checked ? 'Y' : 'N' }))}
                </div>
                <h3 className={styles.h3}>폴더 구조 미리보기</h3>
                {view?.folder && (
                  <div className={styles.tree}>
                    <p><IconFolder size={16} aria-hidden="true" /> {view.folder.root}</p>
                    {view.folder.layers.map((l) => (
                      <p key={l} className={styles.leaf}>
                        <IconFolder size={16} aria-hidden="true" /> {l} / {`{${view.folder.channels.join(', ') || '채널'}}`} / {`{${view.folder.domains.join(', ') || '업무구분'}}`}
                      </p>
                    ))}
                  </div>
                )}
              </Card>
              <Card id="wiz-auth" className={styles.card}>
                <h2 className={ui.h2}>인증</h2>
                <div className={styles.grid}>
                  <div className={styles.field}>
                    <span className={styles.label}>공통·웹</span>
                    <div className={styles.choices}>{group('AUTH_WEB').map((c) => check(c.dtlNm, prj.authWebCds.includes(c.dtlCd), () => toggleAuth('authWebCds', c.dtlCd)))}</div>
                  </div>
                  <div className={styles.field}>
                    <span className={styles.label}>앱 전용</span>
                    <div className={styles.choices}>{group('AUTH_APP').map((c) => check(c.dtlNm, prj.authAppCds.includes(c.dtlCd), () => toggleAuth('authAppCds', c.dtlCd), !hasApp))}</div>
                    {!hasApp && <span className={ui.caption}>앱 채널을 고르면 선택할 수 있습니다.</span>}
                  </div>
                </div>
              </Card>
            </>
          )}

          {step === 2 && (
            <Card id="wiz-check" className={styles.card}>
              <h2 className={ui.h2}>승인 요청 전 확인</h2>
              <ul className={styles.checks}>
                <li className={missing.length ? styles.bad : styles.good}>
                  {missing.length ? <IconAlertTriangle size={18} /> : <IconCheck size={18} />}
                  {missing.length ? `채워야 할 내용: ${missing.join(', ')}` : '필수 내용을 모두 채웠습니다.'}
                </li>
                <li className={findings.length ? styles.bad : styles.good}>
                  {findings.length ? <IconAlertTriangle size={18} /> : <IconCheck size={18} />}
                  {findings.length
                    ? `비밀값이나 개인정보로 보이는 내용: ${findings.map((x) => `${x.label}(${x.kinds.join('·')})`).join(', ')}`
                    : '비밀값이나 개인정보로 보이는 내용이 없습니다.'}
                </li>
                <li className={init.approverCnt ? styles.good : styles.warn}>
                  {init.approverCnt ? <IconCheck size={18} /> : <IconAlertTriangle size={18} />}
                  {init.approverCnt ? `승인할 수 있는 다른 직원 관리자가 ${init.approverCnt}명 있습니다.` : '승인할 다른 직원 관리자가 없습니다. 본인이 요청한 건은 본인이 승인할 수 없습니다.'}
                </li>
              </ul>
              <p className={ui.info}>비밀값 검사는 모양으로 찾는 방식이라 모두 잡아 내지는 못합니다. 외부 AI 도구에 붙여 넣기 전에 글을 한 번 읽어 주세요.</p>
            </Card>
          )}
        </fieldset>

        {/* 시험 결과는 승인 상태와 관계없이 기록 — fieldset 밖 */}
        {step === 1 && (
          <Card id="wiz-gates" className={[styles.card, styles.gates].join(' ')}>
            <h2 className={ui.h2}>개발 순서와 시험(UT) 통과</h2>
            <p className={ui.caption}>앞 순위가 통과해야 다음 순위를 통과로 표시할 수 있습니다. 통과 기준을 바꾸면 그 순위부터 다시 대기가 됩니다.</p>
            <div className={ui.tableWrap}>
              <table className={styles.matrix}>
                <colgroup><col className={styles.cOn} /><col className={styles.cGate} /><col /><col className={styles.cSts} /><col className={styles.cRes} /></colgroup>
                <thead><tr><th>순위</th><th>단계</th><th>통과 기준</th><th>상태</th><th>결과</th></tr></thead>
                <tbody>
                  {draft.gates.map((g, i) => {
                    const s = info.gates[i];
                    return (
                      <tr key={g.gateSeq}>
                        <td className={styles.center}>{g.gateSeq}</td>
                        <td><textarea rows={2} maxLength={100} className={styles.cell} aria-label={`${g.gateSeq}순위 단계`} disabled={locked || busy} value={g.gateNm} onChange={(e) => setGateText(i, { gateNm: e.target.value.replace(/\n/g, ' ') })} /></td>
                        <td><textarea rows={2} maxLength={200} className={styles.cell} aria-label={`${g.gateSeq}순위 통과 기준`} disabled={locked || busy} value={g.targetCn} onChange={(e) => setGateText(i, { targetCn: e.target.value })} /></td>
                        <td className={styles.center}><span className={ui.badge} style={UT_STYLE[s.utStsCd]} title={nameOf('UT_STS', s.utStsCd)}>{s.utStsCd}</span></td>
                        <td>
                          <button
                            type="button" className={ui.rowButton} disabled={dirty || closed || busy} title={dirty ? '먼저 초안을 저장해 주세요' : undefined}
                            onClick={() => { setGateErr(''); setGate({ gateSeq: s.gateSeq, gateNm: s.gateNm, utStsCd: s.utStsCd, evidenceCn: s.evidenceCn ?? '' }); }}
                          >결과 입력</button>
                          {s.checkDt && <p className={ui.caption}>{s.checkUserNm} {s.checkDt.slice(5, 16)}</p>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        <aside className={styles.right}>
          <Card id="wiz-prompt" className={styles.card}>
            <div className={ui.bar}>
              <h2 className={ui.h2} style={{ marginRight: 'auto' }}>생성 프롬프트</h2>
              <Button size="sm" variant="secondary" onClick={() => copy(view.promptCn)} disabled={!view || findings.length > 0 || !!viewErr || busy}>
                <IconCopy size={16} aria-hidden="true" /> 프롬프트 복사
              </Button>
            </div>
            <p className={findings.length ? styles.guardBad : styles.guard}>
              <IconShieldLock size={16} aria-hidden="true" />
              {findings.length
                ? `비밀값으로 보이는 내용을 가렸습니다: ${findings.map((x) => x.label).join(', ')}`
                : '시크릿·.env 원문 자동 제외 / TB_MESSAGE_MASTER 기준'}
            </p>
            {viewErr && <p className={ui.error} role="alert">{viewErr}</p>}
            <pre className={step === 2 ? styles.promptTall : styles.prompt} tabIndex={0} aria-label="생성 프롬프트 미리보기">{view?.promptCn}</pre>
            {step === 2 && <div className={styles.promptActions}>{actions}</div>}
            <p className={ui.caption}>Claude Code, Antigravity AI 같은 개발 도구에 붙여 넣는 글입니다.{sts !== 'LOCKED' || dirty || changed ? ' 아직 승인되지 않은 내용입니다.' : ''}</p>
          </Card>
          <Card className={styles.card}>
            <h2 className={ui.h2}>버전</h2>
            <ul className={styles.versions}>
              {info.versions.map((v) => (
                <li key={v.promptId}>
                  <button type="button" className={ui.rowButton} onClick={() => run(async () => setVersion(await getVersion(v.promptId)))}>v{v.verNo}</button>
                  <span className={ui.badge} style={PROMPT_STYLE[v.promptStsCd]}>{nameOf('PROMPT_STS', v.promptStsCd)}</span>
                  <span className={ui.caption}>{(v.apprDt ?? v.reqDt ?? v.modDt).slice(0, 16)}{v.apprUserNm ? ` · ${v.apprUserNm}` : ''}</span>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>

      <div className={styles.foot}>
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>이전</Button>
        {step < 2 && <Button onClick={() => setStep(step + 1)}>다음</Button>}
      </div>

      <Modal
        open={!!gate} title={gate ? `${gate.gateSeq}순위 시험 결과` : ''} onClose={() => { if (!busy) setGate(null); }} closeOnDim={false}
        footer={(
          <>
            <Button variant="secondary" onClick={() => setGate(null)} disabled={busy}>취소</Button>
            <Button onClick={saveGate} disabled={busy || (gate?.utStsCd !== 'WAIT' && (gate?.evidenceCn.trim().length ?? 0) < 10)}>저장</Button>
          </>
        )}
      >
        {gate && (
          <div className={styles.modalBody}>
            <p className={ui.caption}>{gate.gateNm}</p>
            <div className={styles.choices}>
              {group('UT_STS').map((c) => (
                <label key={c.dtlCd} className={[styles.choice, gate.utStsCd === c.dtlCd ? styles.choiceOn : ''].join(' ')}>
                  <input type="radio" name="utSts" checked={gate.utStsCd === c.dtlCd} onChange={() => setGate({ ...gate, utStsCd: c.dtlCd })} /> {c.dtlNm}
                </label>
              ))}
            </div>
            <label className={styles.field}>
              <span className={styles.label}>증빙 (통과·실패는 10자 이상)</span>
              <textarea className={styles.textarea} rows={4} maxLength={1000} value={gate.evidenceCn} onChange={(e) => setGate({ ...gate, evidenceCn: e.target.value })} placeholder="실행한 시험과 결과. 예: npm test 32건 모두 통과" />
            </label>
            {gateErr && <p className={ui.error} role="alert">{gateErr}</p>}
          </div>
        )}
      </Modal>

      <Modal
        open={!!version} title={version ? `v${version.verNo} ${nameOf('PROMPT_STS', version.promptStsCd)}` : ''} width={720} onClose={() => setVersion(null)}
        footer={<Button variant="secondary" onClick={() => { copy(version.promptCn); setVersion(null); }}><IconCopy size={16} aria-hidden="true" /> 프롬프트 복사</Button>}
      >
        {version && <pre className={styles.promptTall}>{version.promptCn}</pre>}
      </Modal>

      <Modal
        open={blocker.state === 'blocked'} title="저장하지 않고 나갈까요?" onClose={() => blocker.reset?.()} closeOnDim={false}
        footer={(
          <>
            <Button variant="secondary" onClick={() => blocker.reset?.()}>계속 작성</Button>
            <Button variant="danger" onClick={() => blocker.proceed?.()}>나가기</Button>
          </>
        )}
      >
        <p>마지막으로 저장한 뒤 바꾼 내용이 사라집니다.</p>
      </Modal>
    </div>
  );
}
