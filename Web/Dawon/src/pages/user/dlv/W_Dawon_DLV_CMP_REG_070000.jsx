// W_Dawon_DLV_CMP_REG_070000 — 배송업체 개설·설정 (WEB 일반 사용자, 2026-12-26, D-35)
// 거래별 MD: docs/Web/Dawon/W_Dawon_DLV_CMP_REG_070000 (배송업체 개설·설정).md
// 업체가 없으면 개설(직원 확인을 마친 배송사 회원만), 있으면 탭 4개(기본 정보·설정·구성원·권역). 구성원·권역 탭은 .Tabs.jsx.
// 사장만 바꿀 수 있고 관리자는 보기만 합니다. 정지된 업체는 모두 보기만 합니다. 헤더·로고·푸터는 WebUserLayout.
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { IconClock } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { CHAT_PATH, DLV_COMPANY_PATH, DLV_DRIVER_PATH, DLV_GROUP_PATH, DLV_PARTNER_PATH, DLV_REQUEST_PATH, DLV_STATUS_PATH, LOGIN_PATH, PROFILE_PATH } from '../../../router/paths.js';
import { getCompanyInfo, postCompany, postRoom, putSetting } from '../../../api/W_Dawon_DLV_CMP_REG_070000.api.js';
import { MemberTab, ZoneTab } from './W_Dawon_DLV_CMP_REG_070000.Tabs.jsx';
import styles from './W_Dawon_DLV_CMP_REG_070000.module.css';

const STS_NM = { PENDING: '승인 대기', ACTIVE: '운영', SUSPENDED: '정지' };
const ROLE_NM = { OWNER: '사장', MANAGER: '관리자' };
const TABS = [
  { cd: 'INFO', nm: '기본 정보' },
  { cd: 'SETTING', nm: '설정' },
  { cd: 'MEMBER', nm: '구성원' },
  { cd: 'ZONE', nm: '권역' },
];
const NO_OPEN = {
  NOT_CARRIER: '배송업체는 회원상세구분이 배송사인 회원만 개설할 수 있습니다. 내 정보에서 배송사를 고르고 사업자 정보를 저장해 주세요.',
  NOT_VERIFIED: '사업자 정보를 공간다원 직원이 확인하고 있습니다. 확인이 끝나면 배송업체를 개설할 수 있습니다.',
  DUP_BIZ: '같은 사업자등록번호의 배송업체가 이미 있습니다. 그 업체의 사장에게 구성원 초대를 요청해 주세요.',
};
const NUMBERS = [
  { key: 'groupRadiusM', nm: '자동 묶음 반경', unit: 'm', min: 100, max: 20000 },
  { key: 'groupMaxBag', nm: '묶음 최대 봉투 수', unit: '개', min: 1, max: 999 },
  { key: 'fileRetentionDays', nm: '배송 파일 보관 일수', unit: '일', min: 1, max: 90 },
  { key: 'smsDayLimit', nm: '하루 문자 한도', unit: '건', min: 1, max: 1000 },
];
const fmtBizNo = (v) => String(v ?? '').replace(/\D/g, '').replace(/^(\d{3})(\d{2})(\d{5})$/, '$1-$2-$3');

export default function W_Dawon_DLV_CMP_REG_070000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [opening, setOpening] = useState(false);
  const [tab, setTab] = useState('INFO');
  const companyId = params.get('companyId');

  const load = useCallback(async (id) => {
    setError('');
    try {
      const d = await getCompanyInfo(id || undefined);
      const first = d.myCompanies[0]?.companyId;
      if (!id && first) setData(await getCompanyInfo(first));
      else setData(d);
    } catch (e) {
      setError(e.message || '배송업체 정보를 불러오지 못했습니다.');
    }
  }, []);

  useEffect(() => { if (isLoggedIn) load(companyId); }, [isLoggedIn, companyId, load]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <EmptyState
        title="로그인이 필요합니다"
        description="배송업체를 개설하거나 관리하려면 로그인해 주세요."
        action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: DLV_COMPANY_PATH } })}>로그인</Button>}
      />
    );
  }
  if (error) {
    return (
      <EmptyState symbol="noWay" title={error}
        action={<Button variant="secondary" onClick={() => (companyId ? setParams({}) : load(null))}>다시 불러오기</Button>} />
    );
  }
  if (!data) return null;

  const { myCompanies, open, company } = data;

  if (opening) {
    return (
      <OpenForm
        open={open}
        onCancel={() => setOpening(false)}
        onDone={(id) => { setOpening(false); setTab('INFO'); setParams({ companyId: id }); }}
      />
    );
  }

  if (!company) {
    return (
      <EmptyState
        symbol="noTalk"
        title="아직 등록된 배송업체가 없어요"
        description={open.canOpenYn === 'Y' ? '배송업체를 개설하면 구성원과 배송 권역을 관리할 수 있습니다.' : NO_OPEN[open.reasonCd]}
        action={open.canOpenYn === 'Y'
          ? <Button onClick={() => setOpening(true)}>업체 개설</Button>
          : open.reasonCd !== 'DUP_BIZ' && <Button variant="secondary" onClick={() => navigate(PROFILE_PATH)}>내 정보로 가기</Button>}
      />
    );
  }

  const canEdit = company.companyRoleCd === 'OWNER' && company.companyStsCd !== 'SUSPENDED';
  const onSaved = (next) => setData((prev) => ({
    ...prev,
    company: next,
    myCompanies: prev.myCompanies.map((c) => (c.companyId === next.companyId ? { ...c, companyNm: next.companyNm } : c)),
  }));

  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <h1 className={styles.title}>배송업체 설정</h1>
        <div className={styles.topRight}>
          {myCompanies.length > 1 && (
            <select className={styles.select} aria-label="배송업체 선택" value={company.companyId} onChange={(e) => setParams({ companyId: e.target.value })}>
              {myCompanies.map((c) => <option key={c.companyId} value={c.companyId}>{c.companyNm} ({ROLE_NM[c.companyRoleCd]})</option>)}
            </select>
          )}
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_STATUS_PATH}?companyId=${company.companyId}`)}>배송 현황</Button>}
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_REQUEST_PATH}?companyId=${company.companyId}`)}>배송 요청 목록</Button>}
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_GROUP_PATH}?companyId=${company.companyId}`)}>묶음·배차</Button>}
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_PARTNER_PATH}?companyId=${company.companyId}`)}>거래처 관리</Button>}
          {company.companyStsCd === 'ACTIVE' && <Button size="sm" variant="secondary" onClick={() => navigate(`${DLV_DRIVER_PATH}?companyId=${company.companyId}`)}>기사 관리</Button>}
          {open.canOpenYn === 'Y' && <Button size="sm" variant="secondary" onClick={() => setOpening(true)}>+ 업체 개설</Button>}
        </div>
      </div>

      <div className={styles.summary}>
        <h2 className={styles.h2}>{company.companyNm}</h2>
        <span className={`${styles.chip} ${styles[`sts${company.companyStsCd}`]}`}>{STS_NM[company.companyStsCd]}</span>
        <span className={styles.roleChip}>{ROLE_NM[company.companyRoleCd]}</span>
      </div>
      {company.companyStsCd === 'PENDING' && (
        <p className={styles.band}>
          <IconClock size={18} stroke={1.75} aria-hidden="true" />
          승인 대기 중입니다. 승인되면 배송 요청을 받을 수 있어요. 설정·구성원·권역은 지금 준비할 수 있습니다.
        </p>
      )}
      {company.companyStsCd === 'SUSPENDED' && <p className={styles.error} role="alert">정지된 업체입니다. 내용을 볼 수만 있습니다.</p>}
      {/* 관리자(W_Dawon_DLV_CMP_REG_570000)가 남긴 보완 요청·정지 사유 (D-36) */}
      {company.companyStsCd !== 'ACTIVE' && company.stsReasonCn && (
        <div className={styles.reasonBox}>
          <strong>{company.companyStsCd === 'PENDING' ? '보완 요청' : '정지 사유'}</strong>
          <span className={styles.caption}>{String(company.stsChgDt).slice(0, 16)}</span>
          <p>{company.stsReasonCn}</p>
        </div>
      )}
      {company.companyRoleCd === 'MANAGER' && <p className={styles.caption}>관리자는 보기만 할 수 있습니다. 변경은 사장에게 요청해 주세요.</p>}

      <div className={styles.tabs} role="tablist" aria-label="배송업체 설정">
        {TABS.map((t) => (
          <button key={t.cd} type="button" role="tab" aria-selected={tab === t.cd} className={[styles.tab, tab === t.cd ? styles.tabOn : ''].join(' ')} onClick={() => setTab(t.cd)}>{t.nm}</button>
        ))}
      </div>

      {/* key: 업체를 바꾸면 입력 중이던 값을 버리고 새 업체 값으로 다시 그립니다 */}
      {tab === 'INFO' && <InfoTab key={company.companyId} company={company} canEdit={canEdit} onSaved={onSaved} />}
      {tab === 'SETTING' && <SettingTab key={company.companyId} company={company} canEdit={canEdit} onSaved={onSaved} />}
      {tab === 'MEMBER' && <MemberTab key={company.companyId} companyId={company.companyId} canEdit={canEdit} />}
      {tab === 'ZONE' && <ZoneTab key={company.companyId} companyId={company.companyId} canEdit={canEdit} />}
    </div>
  );
}

function Message({ msg }) {
  return msg ? <p className={msg.ok ? styles.ok : styles.error} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p> : null;
}

/** 업체 개설 — 사업자등록번호는 회원 정보 값을 그대로 씁니다 */
function OpenForm({ open, onCancel, onDone }) {
  const [form, setForm] = useState({ companyNm: '', telNo: '', addr: open.addr ?? '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.companyNm.trim() || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const d = await postCompany(form);
      onDone(d.companyId);
    } catch (err) {
      setMsg({ ok: false, text: err.message || '업체를 개설하지 못했습니다.' });
      setBusy(false);
    }
  };

  return (
    <form className={`${styles.page} ${styles.openPage}`} onSubmit={submit}>
      <div>
        <h1 className={styles.title}>배송업체 개설</h1>
        <p className={styles.caption}>개설하면 공간다원 확인 후 배송 업무를 시작할 수 있습니다.</p>
      </div>
      <Card className={styles.section}>
        <label className={styles.field}>
          <span>업체명 <span className={styles.req}>*</span></span>
          <input value={form.companyNm} onChange={set('companyNm')} maxLength={100} required />
        </label>
        <label className={styles.field}>
          <span>사업자등록번호</span>
          <input value={fmtBizNo(open.bizRegNo)} readOnly />
          <span className={styles.hint}>회원 정보에서 확인된 번호를 씁니다. 이 번호로 대화방 배송과 연결됩니다.</span>
        </label>
        <label className={styles.field}>
          <span>대표 전화</span>
          <input value={form.telNo} onChange={set('telNo')} maxLength={20} inputMode="tel" placeholder="02-000-0000" />
        </label>
        <label className={styles.field}>
          <span>주소</span>
          <input value={form.addr} onChange={set('addr')} maxLength={300} placeholder="도로명 주소" />
        </label>
        <p className={styles.infoBox}>개설하면 업체 공지 대화방이 자동으로 만들어집니다.</p>
      </Card>
      <Message msg={msg} />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>취소</Button>
        <Button type="submit" disabled={busy || !form.companyNm.trim()}>{busy ? '개설하는 중…' : '업체 개설'}</Button>
      </div>
    </form>
  );
}

/** 바뀐 항목만 저장하는 공통 동작 */
function useSave(company, onSaved) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const save = async (body) => {
    setBusy(true);
    setMsg(null);
    try {
      const d = await putSetting(company.companyId, body);
      onSaved(d.company);
      setMsg({ ok: true, text: '저장했습니다.' });
    } catch (e) {
      setMsg({ ok: false, text: e.message || '저장하지 못했습니다.' });
    } finally {
      setBusy(false);
    }
  };
  return { busy, msg, setMsg, save };
}

function InfoTab({ company, canEdit, onSaved }) {
  const [form, setForm] = useState({ companyNm: company.companyNm, telNo: company.telNo ?? '', addr: company.addr ?? '' });
  const { busy, msg, setMsg, save } = useSave(company, onSaved);
  const [roomBusy, setRoomBusy] = useState(false);
  const changed = Object.fromEntries(Object.entries(form).filter(([k, v]) => v.trim() !== (company[k] ?? '')));
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const makeRoom = async () => {
    setRoomBusy(true);
    try {
      const d = await postRoom(company.companyId);
      onSaved({ ...company, roomId: d.roomId });
      setMsg({ ok: true, text: '업체 공지방을 만들었습니다.' });
    } catch (e) {
      setMsg({ ok: false, text: e.message || '공지방을 만들지 못했습니다.' });
    } finally {
      setRoomBusy(false);
    }
  };

  return (
    <>
      <Card className={styles.section}>
        <div className={styles.grid}>
          <label className={styles.field}>
            <span>업체명 <span className={styles.req}>*</span></span>
            <input value={form.companyNm} onChange={set('companyNm')} maxLength={100} readOnly={!canEdit} />
          </label>
          <label className={styles.field}>
            <span>사업자등록번호</span>
            <input value={fmtBizNo(company.bizRegNo) || '-'} readOnly />
          </label>
          <label className={styles.field}>
            <span>대표 전화</span>
            <input value={form.telNo} onChange={set('telNo')} maxLength={20} inputMode="tel" readOnly={!canEdit} />
          </label>
          <label className={`${styles.field} ${styles.full}`}>
            <span>주소</span>
            <input value={form.addr} onChange={set('addr')} maxLength={300} readOnly={!canEdit} />
          </label>
        </div>
        <div className={styles.roomRow}>
          <span>업체 공지 대화방</span>
          {company.roomId
            ? <Link className={styles.link} to={`${CHAT_PATH}/${company.roomId}`}>대화방 열기</Link>
            : canEdit
              ? <Button size="sm" variant="secondary" onClick={makeRoom} disabled={roomBusy}>{roomBusy ? '만드는 중…' : '공지방 만들기'}</Button>
              : <span className={styles.caption}>아직 없습니다</span>}
        </div>
      </Card>
      <Message msg={msg} />
      {canEdit && (
        <div className={styles.actions}>
          <Button onClick={() => save(changed)} disabled={busy || !form.companyNm.trim() || !Object.keys(changed).length}>{busy ? '저장 중…' : '저장'}</Button>
        </div>
      )}
    </>
  );
}

function Switch({ checked, onChange, disabled, label, hint }) {
  return (
    <div className={styles.switchRow}>
      <div>
        <p className={styles.switchLabel}>{label}</p>
        <p className={styles.caption}>{hint}</p>
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled}
        className={[styles.switch, checked ? styles.switchOn : ''].join(' ')} onClick={() => onChange(!checked)}><span /></button>
    </div>
  );
}

function SettingTab({ company, canEdit, onSaved }) {
  const [form, setForm] = useState({
    cutoffTm: company.cutoffTm,
    autoAcceptYn: company.autoAcceptYn,
    parseLlmYn: company.parseLlmYn,
    smsNotiYn: company.smsNotiYn,
    ...Object.fromEntries(NUMBERS.map((n) => [n.key, String(company[n.key])])),
  });
  const { busy, msg, save } = useSave(company, onSaved);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const errOf = (n) => {
    const v = Number(form[n.key]);
    return form[n.key] === '' || !Number.isInteger(v) || v < n.min || v > n.max ? `${n.min}~${n.max} 사이로 입력해 주세요` : '';
  };
  const invalid = NUMBERS.some(errOf) || !form.cutoffTm;
  const changed = Object.fromEntries(Object.entries(form).filter(([k, v]) => v !== String(company[k])));

  const submit = () => save(Object.fromEntries(Object.entries(changed).map(([k, v]) => [k, NUMBERS.some((n) => n.key === k) ? Number(v) : v])));

  const numberField = (key, hint) => {
    const n = NUMBERS.find((x) => x.key === key);
    const err = errOf(n);
    return (
      <label className={[styles.field, err ? styles.need : ''].join(' ')}>
        <span>{n.nm} ({n.unit})</span>
        <input type="number" inputMode="numeric" min={n.min} max={n.max} value={form[key]} readOnly={!canEdit} aria-invalid={!!err} onChange={(e) => set(key, e.target.value)} />
        {err ? <span className={styles.error}>{err}</span> : <span className={styles.hint}>{hint}</span>}
      </label>
    );
  };

  return (
    <>
      <Card className={styles.section}>
        <h3 className={styles.h3}>접수</h3>
        <label className={`${styles.field} ${styles.short}`}>
          <span>당일 접수 마감 시각</span>
          <input type="time" value={form.cutoffTm} readOnly={!canEdit} onChange={(e) => set('cutoffTm', e.target.value.slice(0, 5))} />
        </label>
        <p className={styles.hint}>마감 뒤 요청도 오늘 요청으로 받고 &quot;마감 후 요청&quot;으로 표시합니다.</p>
        <Switch label="자동 접수" hint="요청이 오면 바로 접수 상태로 바꿉니다." checked={form.autoAcceptYn === 'Y'} disabled={!canEdit} onChange={(v) => set('autoAcceptYn', v ? 'Y' : 'N')} />
      </Card>
      <Card className={styles.section}>
        <h3 className={styles.h3}>배송 묶음</h3>
        <div className={styles.grid}>
          {numberField('groupRadiusM', '권역에 반경이 없거나 권역 밖일 때, 이 거리 안의 배송지를 가깝다고 봅니다.')}
          {numberField('groupMaxBag', '이보다 많으면 묶음을 둘로 나눕니다.')}
        </div>
      </Card>
      <Card className={styles.section}>
        <h3 className={styles.h3}>문구 분석·파일</h3>
        <Switch label="AI 문구 분석" hint="약속어로 읽지 못한 문장을 AI가 도와 읽습니다." checked={form.parseLlmYn === 'Y'} disabled={!canEdit} onChange={(v) => set('parseLlmYn', v ? 'Y' : 'N')} />
        <div className={styles.short}>{numberField('fileRetentionDays', '바꾼 값은 이후 올리는 파일부터 적용됩니다.')}</div>
      </Card>
      <Card className={styles.section}>
        <h3 className={styles.h3}>직원 배송 알림</h3>
        <p className={styles.hint}>배차·변경·취소는 직원의 푸시로 먼저 보냅니다. 직원이 배차 목록에서 &quot;배송 알림 받기&quot;를 켜야 합니다.</p>
        <Switch label="푸시를 못 받으면 문자 보내기" hint="문자는 건마다 요금이 듭니다. 배송 건수와 확인 링크만 보내고 주소·전화번호는 넣지 않습니다." checked={form.smsNotiYn === 'Y'} disabled={!canEdit} onChange={(v) => set('smsNotiYn', v ? 'Y' : 'N')} />
        {form.smsNotiYn === 'Y' && <div className={styles.short}>{numberField('smsDayLimit', '한도를 넘으면 그날은 문자를 보내지 않습니다.')}</div>}
      </Card>
      <Message msg={msg} />
      {canEdit && (
        <div className={styles.actions}>
          <Button onClick={submit} disabled={busy || invalid || !Object.keys(changed).length}>{busy ? '저장 중…' : '저장'}</Button>
        </div>
      )}
    </>
  );
}
