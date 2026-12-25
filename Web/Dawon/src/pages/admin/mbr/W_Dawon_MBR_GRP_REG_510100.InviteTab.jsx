// W_Dawon_MBR_GRP_REG_510100 — 탭 "일괄 가입 요청" (이 화면 전용 하위 컴포넌트, 다른 화면과 공유하지 않음)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_REG_510100 (회원·그룹 대리 및 일괄 등록).md §3.7·§3.10
// 가입 회원만 그룹 가입 요청(REQUESTED)을 받고, 미가입은 결과에 표시만 합니다(문자·번호 저장 없음).
// 엑셀은 브라우저에서만 읽고(read-excel-file) 파일을 서버에 올리지 않습니다. 양식은 브라우저에서 만듭니다(write-excel-file).
import { useEffect, useRef, useState } from 'react';
import { readSheet } from 'read-excel-file/browser';
import writeExcelFile from 'write-excel-file/browser';
import { IconDownload, IconPlus, IconTrash, IconUpload } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import ReasonModal from '../../../components/common/ReasonModal.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { checkRows, getGroup, registerRequests } from '../../../api/W_Dawon_MBR_GRP_REG_510100.api.js';
import styles from './W_Dawon_MBR_GRP_REG_510100.module.css';

const MAX_ROWS = 500;
const GRP_TYPE_NM = { COMPANY: '회사', FRIEND: '친구', CLUB: '동호회' };
const RESULT = {
  OK: { nm: '요청 가능', cls: 'ok' },
  NOT_JOINED: { nm: '미가입', cls: 'muted' },
  ALREADY_MEMBER: { nm: '이미 소속', cls: 'muted' },
  REQUESTED: { nm: '요청 중', cls: 'muted' },
  ERROR: { nm: '오류', cls: 'err' },
};
const HEADER = ['이름', '휴대전화', '이메일', '그룹 내 표시명', '그룹 역할'];
const emptyRow = (rowNo) => ({ rowNo, userNm: '', mobileNo: '', email: '', mbrAliasNm: '', grpRoleCd: 'MEMBER' });

/** 엑셀·붙여넣기 셀 → 문자열 (휴대전화가 숫자로 읽혀 앞의 0이 빠진 경우 복원) */
function cellText(v, isMobile) {
  if (v === null || v === undefined || v instanceof Date) return '';
  let s = String(v).trim();
  if (isMobile && /^1\d{8,9}$/.test(s)) s = `0${s}`;
  return s;
}
function toRows(matrix) {
  const body = matrix.filter((r) => Array.isArray(r) && r.some((c) => cellText(c) !== ''));
  if (body.length && cellText(body[0][0]) === '이름') body.shift();
  return body.slice(0, MAX_ROWS + 1).map((r, i) => ({
    rowNo: i + 1,
    userNm: cellText(r[0]).slice(0, 50),
    mobileNo: cellText(r[1], true).slice(0, 20),
    email: cellText(r[2]).slice(0, 254),
    mbrAliasNm: cellText(r[3]).slice(0, 50),
    grpRoleCd: cellText(r[4]) === '관리자' ? 'ADMIN' : 'MEMBER',
  }));
}
const renumber = (list) => list.map((r, i) => ({ ...r, rowNo: i + 1 }));

export default function InviteTab({ initialGrpId }) {
  const [mode, setMode] = useState(initialGrpId ? 'EXISTING' : 'NEW');
  const [grpIdInput, setGrpIdInput] = useState(initialGrpId || '');
  const [group, setGroup] = useState(null);
  const [groupError, setGroupError] = useState('');
  const [form, setForm] = useState({ grpNm: '', grpTypeCd: 'COMPANY', grpDesc: '', ownerKind: 'email', ownerValue: '' });
  const [rows, setRows] = useState(() => [emptyRow(1)]);
  const [paste, setPaste] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [check, setCheck] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', err: false });
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const fileRef = useRef(null);

  async function loadGroup(id) {
    setGroupError('');
    setGroup(null);
    setCheck(null);
    if (!/^G\d{9}$/.test(id || '')) { setGroupError('그룹ID는 G와 숫자 9자리입니다.'); return; }
    try {
      const res = await getGroup(id);
      if (res.group.delYn === 'Y') { setGroupError('삭제된 그룹입니다.'); return; }
      setGroup(res.group);
    } catch (e) {
      setGroupError(e.message || '그룹을 불러오지 못했습니다.');
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (initialGrpId) loadGroup(initialGrpId); }, [initialGrpId]);

  // 행을 바꾸면 이전 검증 결과는 무효
  const setAll = (next) => { setRows(next.length ? next : [emptyRow(1)]); setCheck(null); };
  const filledRows = rows.filter((r) => r.userNm || r.mobileNo || r.email);
  const updateRow = (i, patch) => setAll(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  function applyMatrix(matrix, source) {
    const next = toRows(matrix);
    if (next.length > MAX_ROWS) { setMsg({ text: `한 번에 최대 ${MAX_ROWS}행까지입니다. ${source}에 ${MAX_ROWS}행이 넘습니다.`, err: true }); return; }
    setAll(next);
    setMsg({ text: `${source}에서 ${next.length}행을 읽었습니다. "검증"을 눌러 주세요.`, err: false });
  }
  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.xlsx$/i.test(file.name)) { setMsg({ text: '.xlsx 파일만 읽을 수 있습니다.', err: true }); return; }
    try {
      const sheets = await readSheet(file);
      const matrix = Array.isArray(sheets?.[0]?.data) ? sheets[0].data : sheets;
      applyMatrix(matrix, '엑셀 파일');
    } catch {
      setMsg({ text: '엑셀 파일을 읽지 못했습니다. 양식을 확인해 주세요.', err: true });
    }
  }
  function applyPaste() {
    applyMatrix(paste.split(/\r?\n/).map((line) => line.split('\t')), '붙여넣은 내용');
    setPaste('');
    setShowPaste(false);
  }
  async function downloadTemplate() {
    await writeExcelFile([HEADER, ['홍길동', '010-0000-0000', 'hong@example.com', '팀장', '회원']])
      .toFile('공간다원_그룹_일괄가입요청_양식.xlsx');
  }

  async function runCheck() {
    setBusy(true);
    setMsg({ text: '', err: false });
    try {
      const list = renumber(filledRows);
      const res = await checkRows({ grpId: mode === 'EXISTING' ? group?.grpId : undefined, rows: list });
      setRows(list.length ? list : [emptyRow(1)]);
      setCheck(res);
    } catch (e) {
      setMsg({ text: e.message || '검증하지 못했습니다.', err: true });
    } finally {
      setBusy(false);
    }
  }

  const groupReady = mode === 'EXISTING' ? !!group : (form.grpNm.trim().length >= 2 && !!form.ownerValue.trim());
  const newGroupOnly = mode === 'NEW' && filledRows.length === 0;
  const canRequest = groupReady && (newGroupOnly || (check && check.okCnt > 0));
  const resultByRow = new Map((check?.rows ?? []).map((r) => [r.rowNo, r]));

  async function confirm(reasonCn) {
    setSaving(true);
    setSaveError('');
    try {
      const owner = form.ownerKind === 'email' ? { email: form.ownerValue.trim() } : { mobileNo: form.ownerValue.trim() };
      const list = renumber(filledRows);
      const body = mode === 'EXISTING'
        ? { grpMode: 'EXISTING', grpId: group.grpId, rows: list, reasonCn }
        : { grpMode: 'NEW', grpNm: form.grpNm.trim(), grpTypeCd: form.grpTypeCd, grpDesc: form.grpDesc.trim(), owner, rows: list, reasonCn };
      const res = await registerRequests(body);
      const total = res.requestedNewCnt + (res.ownerRequestedYn === 'Y' ? 1 : 0);
      setMsg({
        text: `${res.newGroupYn === 'Y' ? `새 그룹(${res.grpId})을 만들고 ` : ''}가입 요청 ${total}건을 보냈습니다. `
          + `미가입 ${res.notJoinedCnt}명, 이미 소속·요청 중 ${res.alreadyCnt + res.requestedCnt}명, 오류 ${res.errorCnt}행은 건너뛰었습니다. `
          + '대상 회원이 받은 초대·소속 수락에서 수락해야 그룹 회원이 됩니다.',
        err: false,
      });
      setModal(false);
      setAll([]);
      if (res.newGroupYn === 'Y') { setMode('EXISTING'); setGrpIdInput(res.grpId); loadGroup(res.grpId); }
    } catch (e) {
      setSaveError(e.message || '요청하지 못했습니다.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Card className={styles.section}>
        <h3 className={styles.h3}>1. 그룹</h3>
        <div className={styles.radios} role="radiogroup" aria-label="그룹 선택">
          {[['NEW', '새 그룹'], ['EXISTING', '기존 그룹']].map(([v, nm]) => (
            <label key={v} className={ui.check}>
              <input type="radio" name="grpMode" checked={mode === v} onChange={() => { setMode(v); setCheck(null); }} />{nm}
            </label>
          ))}
        </div>
        {mode === 'EXISTING' ? (
          <div className={ui.search}>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>그룹ID</span>
              <input className={ui.input} value={grpIdInput} maxLength={10} placeholder="G000000001" onChange={(e) => setGrpIdInput(e.target.value.trim())} />
            </label>
            <Button size="sm" variant="secondary" onClick={() => loadGroup(grpIdInput)}>불러오기</Button>
            {group && <p className={styles.groupInfo}><b>{group.grpNm}</b> · {GRP_TYPE_NM[group.grpTypeCd] ?? group.grpTypeCd}{group.grpDesc ? ` · ${group.grpDesc}` : ''}</p>}
            {groupError && <p className={ui.error} role="alert">{groupError}</p>}
          </div>
        ) : (
          <div className={ui.search}>
            <label className={[ui.field, styles.grow].join(' ')}>
              <span className={ui.fieldLabel}>그룹명 (2~100자)</span>
              <input className={ui.input} value={form.grpNm} maxLength={100} onChange={(e) => setForm({ ...form, grpNm: e.target.value })} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>유형</span>
              <select className={ui.select} value={form.grpTypeCd} onChange={(e) => setForm({ ...form, grpTypeCd: e.target.value })}>
                {Object.entries(GRP_TYPE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
              </select>
            </label>
            <label className={[ui.field, styles.grow].join(' ')}>
              <span className={ui.fieldLabel}>설명 (선택)</span>
              <input className={ui.input} value={form.grpDesc} maxLength={500} onChange={(e) => setForm({ ...form, grpDesc: e.target.value })} />
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>그룹장 연락처</span>
              <select className={ui.select} value={form.ownerKind} onChange={(e) => setForm({ ...form, ownerKind: e.target.value, ownerValue: '' })}>
                <option value="email">이메일</option><option value="mobile">휴대전화</option>
              </select>
            </label>
            <label className={[ui.field, styles.grow].join(' ')}>
              <span className={ui.fieldLabel}>그룹장 {form.ownerKind === 'email' ? '이메일' : '휴대전화'} (가입한 회원)</span>
              <input className={ui.input} autoComplete="off" value={form.ownerValue} maxLength={254} onChange={(e) => setForm({ ...form, ownerValue: e.target.value })} />
            </label>
          </div>
        )}
        <p className={ui.caption}>기존 그룹은 회원 관리 &gt; 전체 그룹·회원 관리 목록의 그룹 상세에서 "가입 요청 보내기"를 누르면 자동으로 채워집니다.</p>
      </Card>

      <Card className={styles.section}>
        <div className={ui.bar}>
          <h3 className={[styles.h3, ui.barText].join(' ')}>2. 회원 ({filledRows.length}/{MAX_ROWS}행)</h3>
          <Button size="sm" variant="text" onClick={downloadTemplate}><IconDownload size={16} />양식 내려받기</Button>
          <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}><IconUpload size={16} />엑셀 업로드</Button>
          <input ref={fileRef} type="file" accept=".xlsx" hidden onChange={onFile} aria-label="엑셀 파일 선택" />
          <Button size="sm" variant="secondary" onClick={() => setShowPaste((v) => !v)}>붙여넣기</Button>
          <Button size="sm" variant="secondary" disabled={rows.length >= MAX_ROWS} onClick={() => setAll([...rows, emptyRow(rows.length + 1)])}><IconPlus size={16} />행 추가</Button>
          <Button size="sm" variant="text" onClick={() => setAll([])}>전체 지우기</Button>
        </div>
        <p className={ui.caption}>열 순서: 이름 · 휴대전화 · 이메일 · 그룹 내 표시명 · 그룹 역할(회원/관리자). 휴대전화·이메일 중 하나는 필수이며 가입한 회원만 요청됩니다. 파일은 서버에 올라가지 않습니다.</p>
        {showPaste && (
          <div className={styles.paste}>
            <textarea className={styles.pasteArea} rows={5} value={paste} onChange={(e) => setPaste(e.target.value)}
              placeholder="엑셀에서 복사한 행을 붙여넣으세요 (탭으로 구분, 머리글 행은 있어도 됩니다)" aria-label="붙여넣기" />
            <Button size="sm" disabled={!paste.trim()} onClick={applyPaste}>표에 넣기</Button>
          </div>
        )}
        {msg.text && <p className={msg.err ? ui.error : ui.success} role="status">{msg.text}</p>}
        <div className={ui.tableWrap}>
          <table className={[ui.table, styles.editTable].join(' ')}>
            <thead>
              <tr><th className={ui.num}>행</th><th>이름</th><th>휴대전화</th><th>이메일</th><th>표시명</th><th>역할</th><th>검증 결과</th><th aria-label="삭제" /></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const res = resultByRow.get(r.rowNo);
                return (
                  <tr key={r.rowNo} className={res?.result === 'ERROR' ? styles.errRow : ''}>
                    <td className={ui.num}>{r.rowNo}</td>
                    <td><input className={styles.cell} value={r.userNm} maxLength={50} aria-label={`${r.rowNo}행 이름`} onChange={(e) => updateRow(i, { userNm: e.target.value })} /></td>
                    <td><input className={styles.cell} value={r.mobileNo} maxLength={20} aria-label={`${r.rowNo}행 휴대전화`} onChange={(e) => updateRow(i, { mobileNo: e.target.value })} /></td>
                    <td><input className={styles.cell} value={r.email} maxLength={254} aria-label={`${r.rowNo}행 이메일`} onChange={(e) => updateRow(i, { email: e.target.value })} /></td>
                    <td><input className={styles.cell} value={r.mbrAliasNm} maxLength={50} aria-label={`${r.rowNo}행 표시명`} onChange={(e) => updateRow(i, { mbrAliasNm: e.target.value })} /></td>
                    <td>
                      <select className={styles.cell} value={r.grpRoleCd} aria-label={`${r.rowNo}행 역할`} onChange={(e) => updateRow(i, { grpRoleCd: e.target.value })}>
                        <option value="MEMBER">회원</option><option value="ADMIN">관리자</option>
                      </select>
                    </td>
                    <td>
                      {res && (
                        <span className={styles.result}>
                          <span className={[styles.chip, styles[`chip_${RESULT[res.result].cls}`]].join(' ')}>{RESULT[res.result].nm}</span>
                          {res.userNmMasked && <span className={ui.muted}>{res.userNmMasked}{res.nameMatchYn === 'N' && ' (이름 다름)'}</span>}
                          {res.errorMsg && <span className={styles.errText}>{res.errorMsg}</span>}
                        </span>
                      )}
                    </td>
                    <td><Button size="sm" variant="text" aria-label={`${r.rowNo}행 삭제`} onClick={() => setAll(rows.filter((_, j) => j !== i))}><IconTrash size={16} /></Button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className={styles.section}>
        <div className={ui.bar}>
          <span className={ui.barText}>
            {check
              ? `검증 결과: 요청 가능 ${check.okCnt} · 미가입 ${check.notJoinedCnt} · 이미 소속 ${check.alreadyCnt} · 요청 중 ${check.requestedCnt} · 오류 ${check.errorCnt}`
              : '3. "검증"으로 가입 여부를 확인한 뒤 요청합니다.'}
          </span>
          <Button size="sm" variant="secondary" disabled={busy || !filledRows.length || (mode === 'EXISTING' && !group)} onClick={runCheck}>{busy ? '검증 중' : '검증'}</Button>
          <Button size="sm" disabled={!canRequest} onClick={() => { setSaveError(''); setModal(true); }}>
            {check?.errorCnt ? '오류 행 제외하고 요청' : '가입 요청 보내기'}
          </Button>
        </div>
      </Card>

      <ReasonModal
        open={modal}
        title="그룹 가입 요청"
        description={<>
          {mode === 'NEW' ? <>새 그룹 <b>{form.grpNm.trim()}</b>을 만들고 그룹장{newGroupOnly ? '' : '과 '}</> : <><b>{group?.grpNm}</b> 그룹에 </>}
          {!newGroupOnly && <>요청 가능한 회원 <b>{check?.okCnt ?? 0}명</b></>}에게 가입 요청을 보냅니다.
          대상 회원이 받은 초대·소속 수락에서 수락해야 그룹 회원이 됩니다.
        </>}
        confirmLabel="요청 보내기"
        loading={saving}
        error={saveError}
        onConfirm={confirm}
        onClose={() => setModal(false)}
      />
    </>
  );
}
