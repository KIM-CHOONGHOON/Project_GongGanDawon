// W_Dawon_MBR_PRF_UPD_040000 — 회원 정보·사업자 정보 (WEB 일반 사용자, 2026-12-25, D-34)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_PRF_UPD_040000 (회원 정보·사업자 정보).md
// 회원상세구분(없음/판매점/구매점/배송사)을 고르고, "없음"이 아니면 사업자등록번호·업장 주소·대표자·업태·업종을 필수로 받습니다.
// 사업자등록증을 올리면(동의 시) AI 가 항목을 읽어 칸을 채우고, 회원이 확인한 뒤 저장합니다. 헤더·로고·푸터는 WebUserLayout.
// 공간다원 직원이 확인(W_Dawon_MBR_PRF_UPD_540000)하면 사업자 회원으로 표시됩니다. 배송 기능은 2027-01-01 다른 프로젝트로 분리했습니다(D-53).
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { DEVICE_PATH, FIND_ACCOUNT_PATH, LOGIN_PATH, PROFILE_PATH, WITHDRAW_PATH } from '../../../router/paths.js';
import { getBizFile, getMyInfo, postBizFile, putMyInfo } from '../../../api/W_Dawon_MBR_PRF_UPD_040000.api.js';
import styles from './W_Dawon_MBR_PRF_UPD_040000.module.css';

const TYPES = [
  { cd: 'NONE', nm: '없음', hint: '일반 회원입니다. 사업자 정보를 받지 않습니다.' },
  { cd: 'SELLER', nm: '판매점', hint: '도매점(파는 쪽)입니다.' },
  { cd: 'BUYER', nm: '구매점', hint: '소매점(사는 쪽)입니다.' },
  { cd: 'CARRIER', nm: '배송사', hint: '배송업체입니다.' },
];
const STS_NM = { WAIT: '확인 대기', VERIFIED: '확인 완료', REJECTED: '반려' };
const EXTRACT_MSG = {
  OK: 'AI가 사업자등록증에서 항목을 읽어 칸을 채웠습니다. 맞는지 확인한 뒤 저장해 주세요.',
  NOT_CONFIGURED: '자동 추출을 아직 쓸 수 없습니다. 항목을 직접 입력해 주세요.',
  NOT_CERT: '사업자등록증으로 보이지 않습니다. 파일을 확인하거나 직접 입력해 주세요.',
  REFUSED: '자동 추출을 하지 못했습니다. 직접 입력해 주세요.',
  FAILED: '자동 추출을 하지 못했습니다. 직접 입력해 주세요.',
};
const REQUIRED = ['bizRegNo', 'bizAddr', 'ceoNm', 'bizCondNm', 'bizItemNm'];
const empty = { nickNm: '', userBizTypeCd: 'NONE', bizRegNo: '', ceoNm: '', bizAddr: '', bizAddrDtl: '', bizCondNm: '', bizItemNm: '' };
const fmtBizNo = (v) => {
  const d = String(v ?? '').replace(/\D/g, '').slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 5) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;
};

export default function W_Dawon_MBR_PRF_UPD_040000() {
  const { ready, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { text, ok }
  const [needKeys, setNeedKeys] = useState([]);
  const [aiAgree, setAiAgree] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [extractMsg, setExtractMsg] = useState('');

  const fill = (d) => {
    setInfo(d);
    setForm({
      nickNm: d.nickNm ?? '',
      userBizTypeCd: d.userBizTypeCd ?? 'NONE',
      bizRegNo: fmtBizNo(d.bizRegNo),
      ceoNm: d.ceoNm ?? '',
      bizAddr: d.bizAddr ?? '',
      bizAddrDtl: d.bizAddrDtl ?? '',
      bizCondNm: d.bizCondNm ?? '',
      bizItemNm: d.bizItemNm ?? '',
    });
  };

  const load = useCallback(async () => {
    try {
      fill(await getMyInfo());
    } catch (e) {
      setMsg({ text: e.message || '회원 정보를 불러오지 못했습니다.', ok: false });
    }
  }, []);

  useEffect(() => { if (isLoggedIn) load(); }, [isLoggedIn, load]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <div className={styles.page}>
        <EmptyState
          title="로그인이 필요합니다"
          description="회원 정보를 보려면 로그인해 주세요."
          action={<Button onClick={() => navigate(LOGIN_PATH, { state: { returnTo: PROFILE_PATH } })}>로그인</Button>}
        />
      </div>
    );
  }
  if (!info) return <div className={styles.page}>{msg && <p className={styles.error}>{msg.text}</p>}</div>;

  const isBiz = form.userBizTypeCd !== 'NONE';
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const missing = isBiz ? REQUIRED.filter((k) => !String(form[k]).trim()) : [];
  const bizNoDigits = form.bizRegNo.replace(/\D/g, '');

  const save = async () => {
    if (isBiz && (missing.length || bizNoDigits.length !== 10)) {
      setNeedKeys(bizNoDigits.length !== 10 ? [...new Set([...missing, 'bizRegNo'])] : missing);
      setMsg({ text: '필수 항목을 모두 입력해 주세요.', ok: false });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const d = await putMyInfo({ ...form, bizRegNo: bizNoDigits });
      fill(d);
      setNeedKeys([]);
      setMsg({ text: d.waitYn === 'Y' ? '저장했습니다. 공간다원 직원이 사업자 정보를 확인합니다.' : '저장했습니다.', ok: true });
    } catch (e) {
      if (Array.isArray(e.data?.fields)) setNeedKeys(e.data.fields);
      if (e.detailCd === 'BIZ_REG_NO') setNeedKeys(['bizRegNo']);
      setMsg({ text: e.message || '저장하지 못했습니다.', ok: false });
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    setExtractMsg('');
    setMsg(null);
    try {
      const d = await postBizFile(file, aiAgree ? 'Y' : 'N');
      setInfo((prev) => ({ ...prev, bizFile: d.bizFile, bizVerifyStsCd: d.bizVerifyStsCd ?? prev.bizVerifyStsCd }));
      if (d.extract?.status === 'OK') {
        const f = d.extract.fields;
        set({
          bizRegNo: f.bizRegNo ? fmtBizNo(f.bizRegNo) : form.bizRegNo,
          ceoNm: f.ceoNm ?? form.ceoNm,
          bizAddr: f.bizAddr ?? form.bizAddr,
          bizCondNm: f.bizCondNm ?? form.bizCondNm,
          bizItemNm: f.bizItemNm ?? form.bizItemNm,
        });
      }
      setExtractMsg(d.extract?.status === 'SKIPPED' ? '사업자등록증을 저장했습니다. 항목은 직접 입력해 주세요.' : EXTRACT_MSG[d.extract?.status] ?? '');
    } catch (e) {
      setMsg({ text: e.message || '파일을 올리지 못했습니다.', ok: false });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const viewFile = async () => {
    try {
      const blob = await getBizFile();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) {
      setMsg({ text: e.message || '파일을 열지 못했습니다.', ok: false });
    }
  };

  const field = (key, label, { required = false, full = false, placeholder = '', max = 100, readOnly = false, value, onChange } = {}) => (
    <label className={[styles.field, full ? styles.full : '', needKeys.includes(key) ? styles.need : ''].join(' ')}>
      <span>{label}{required && <span className={styles.req}> *</span>}</span>
      <input value={value ?? form[key]} maxLength={max} placeholder={placeholder} readOnly={readOnly}
        onChange={onChange ?? ((e) => set({ [key]: e.target.value }))} aria-required={required || undefined} />
    </label>
  );

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>회원 정보</h1>
      <p className={styles.caption}>대화명과 회원상세구분·사업자 정보를 관리합니다.</p>

      <Card className={styles.section}>
        <h2 className={styles.h2}>기본 정보</h2>
        <div className={styles.grid}>
          {field('userNm', '이름', { readOnly: true, value: info.userNm })}
          {field('nickNm', '기본 대화명 (모든 대화방)', { max: 20, placeholder: info.userNm })}
          {field('email', '이메일 (로그인 ID)', { readOnly: true, value: info.emailMasked })}
          {field('mobile', '휴대전화', { readOnly: true, value: info.mobileMasked || '-' })}
        </div>
        {/* 계정 보호 화면 (2027-01-01, D-62) */}
        <div className={styles.fileRow}>
          <Button size="sm" variant="secondary" onClick={() => navigate(`${FIND_ACCOUNT_PATH}?tab=change`)}>비밀번호 변경</Button>
          <Button size="sm" variant="secondary" onClick={() => navigate(`${FIND_ACCOUNT_PATH}?tab=mobile`)}>휴대전화 변경</Button>
          <Button size="sm" variant="secondary" onClick={() => navigate(DEVICE_PATH)}>로그인 기기 관리</Button>
        </div>
      </Card>

      <Card className={styles.section}>
        <h2 className={styles.h2}>
          회원상세구분
          {isBiz && info.bizVerifyStsCd && <span className={`${styles.sts} ${styles[`sts${info.bizVerifyStsCd}`]}`}>{STS_NM[info.bizVerifyStsCd]}</span>}
        </h2>
        <div className={styles.typeSeg} role="radiogroup" aria-label="회원상세구분">
          {TYPES.map((t) => (
            <button type="button" key={t.cd} role="radio" aria-checked={form.userBizTypeCd === t.cd}
              className={[styles.typeBtn, form.userBizTypeCd === t.cd ? styles.typeOn : ''].join(' ')}
              onClick={() => { set({ userBizTypeCd: t.cd }); setNeedKeys([]); }}>{t.nm}</button>
          ))}
        </div>
        <p className={styles.typeHint}>{TYPES.find((t) => t.cd === form.userBizTypeCd)?.hint}</p>
        {isBiz && info.bizVerifyStsCd === 'REJECTED' && <p className={styles.error}>사업자 정보가 반려되었습니다. 알림의 사유를 보고 고친 뒤 다시 저장해 주세요.</p>}
        {form.userBizTypeCd === 'NONE' && info.userBizTypeCd !== 'NONE' && <p className={styles.error}>저장하면 사업자 정보와 올린 사업자등록증이 지워집니다.</p>}
      </Card>

      {isBiz && (
        <Card className={styles.section}>
          <h2 className={styles.h2}>사업자 정보</h2>
          <div className={styles.fileRow}>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className={styles.hiddenInput}
              onChange={(e) => upload(e.target.files?.[0])} aria-label="사업자등록증 파일" />
            <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? '올리는 중…' : info.bizFile ? '사업자등록증 바꾸기' : '사업자등록증 올리기'}
            </Button>
            {info.bizFile && <Button size="sm" variant="text" onClick={viewFile}>올린 파일 보기 ({info.bizFile.orgNm}.{info.bizFile.ext})</Button>}
            <span className={styles.caption}>이미지(png·jpg·webp)·PDF, 10MB 이하</span>
          </div>
          <label className={styles.agree}>
            <input type="checkbox" checked={aiAgree} onChange={(e) => setAiAgree(e.target.checked)} disabled={info.aiExtractYn !== 'Y'} />
            <span>
              AI로 항목 자동 읽기 — 사업자등록증 이미지가 항목 추출을 위해 외부 AI(Anthropic Claude)로 전송됩니다(대표자 이름·주소 포함, 결과는 저장 전에 직접 확인).
              {info.aiExtractYn !== 'Y' && ' 지금은 쓸 수 없어 직접 입력해 주세요.'}
            </span>
          </label>
          {extractMsg && <p className={styles.extract} role="status">{extractMsg}</p>}
          <div className={styles.grid}>
            {field('bizRegNo', '사업자등록번호', { required: true, placeholder: '000-00-00000', max: 12, onChange: (e) => set({ bizRegNo: fmtBizNo(e.target.value) }) })}
            {field('ceoNm', '대표자', { required: true, max: 50 })}
            {field('bizAddr', '업장 주소', { required: true, full: true, max: 300, placeholder: '도로명 주소' })}
            {field('bizAddrDtl', '상세 주소', { full: true, max: 200, placeholder: '층·호수 (선택)' })}
            {field('bizCondNm', '업태', { required: true, placeholder: '예: 도소매' })}
            {field('bizItemNm', '업종(종목)', { required: true, placeholder: '예: 의류' })}
          </div>
          <p className={styles.caption}>사업자 정보를 바꾸면 다시 확인 대기가 됩니다.</p>
        </Card>
      )}

      {msg && <p className={msg.ok ? styles.ok : styles.error} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>}
      <div className={styles.actions}>
        <Button onClick={save} disabled={busy}>{busy ? '저장 중…' : '저장'}</Button>
      </div>
      {/* 회원 탈퇴 (2027-01-01, D-70) — 직원 여부와 관계없이 보이고 막히는 조건은 그 화면이 안내 */}
      <p className={styles.withdraw}><Link to={WITHDRAW_PATH}>회원 탈퇴</Link></p>
    </div>
  );
}
