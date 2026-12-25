// W_Dawon_MBR_GRP_LST_510000 — 전체 그룹·회원 관리 목록 (WEB 관리자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_GRP_LST_510000 (전체 그룹·회원 관리 목록).md
// 탭: 그룹 보기 / 회원 보기. 검색 조건은 URL 쿼리스트링에 둡니다(연락처 검색은 제외 — 본문으로만).
// 회원번호는 화면·주소에 표시하지 않습니다. 하위 화면(W_Dawon_MBR_GRP_REG_510100)으로는 화면 내부 상태로 넘깁니다.
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Pagination from '../../../components/common/Pagination.jsx';
import SlidePanel from '../../../components/common/SlidePanel.jsx';
import ui from '../../../components/common/AdminPage.module.css';
import { getGroupMembers, getGroups, getUsers, searchUsers } from '../../../api/W_Dawon_MBR_GRP_LST_510000.api.js';
import styles from './W_Dawon_MBR_GRP_LST_510000.module.css';

const REG_PATH = '/web/admin/dawon/mbr/grp/reg/510100';
const GRP_TYPE_NM = { COMPANY: '회사', FRIEND: '친구', CLUB: '동호회' };
const GRP_ROLE_NM = { OWNER: '그룹장', ADMIN: '관리자', MEMBER: '회원' };
const JOIN_NM = { ACCEPTED: '수락', REQUESTED: '수락 대기', REJECTED: '거절', CANCELED: '요청 취소' };
const TYPE_NM = { GENERAL: '일반 회원', STAFF: '공간다원 직원', PLATFORM_PARTNER: '플랫폼 거래처' };
const ROLE_NM = { USER: '일반 사용자', ADMIN: '관리자' };
const STS_NM = { ACTIVE: '활성', INACTIVE: '비활성' };
const GROUP_KEYS = ['grpTypeCd', 'keyword', 'includeDeleted'];
const USER_KEYS = ['userStsCd', 'userRoleCd', 'userTypeCd', 'keyword', 'includeDeleted'];
const POLL_MS = 60000;

const pickParams = (sp, keys) => Object.fromEntries(keys.map((k) => [k, sp.get(k) ?? '']));
const ymd = (v) => (v ? v.slice(0, 10) : '-');

export default function W_Dawon_MBR_GRP_LST_510000() {
  const [sp, setSp] = useSearchParams();
  const navigate = useNavigate();
  const tab = sp.get('tab') === 'user' ? 'user' : 'group';
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const size = [20, 50, 100].includes(Number(sp.get('size'))) ? Number(sp.get('size')) : 20;
  const keys = tab === 'group' ? GROUP_KEYS : USER_KEYS;
  const spKey = sp.toString();

  const [draft, setDraft] = useState(() => pickParams(sp, keys));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');

  // 그룹 상세 패널
  const [selGroup, setSelGroup] = useState(null);
  const [members, setMembers] = useState(null);
  const [memberError, setMemberError] = useState('');

  // 회원 보기: 선택·연락처 검색
  const [checked, setChecked] = useState(() => new Map());
  const [contact, setContact] = useState({ kind: 'email', value: '' });
  const [contactResult, setContactResult] = useState(null);
  const [contactError, setContactError] = useState('');

  useEffect(() => { setDraft(pickParams(new URLSearchParams(spKey), tab === 'group' ? GROUP_KEYS : USER_KEYS)); }, [spKey, tab]);

  const load = useCallback(async (signal) => {
    const params = { ...pickParams(new URLSearchParams(spKey), keys), page, size };
    try {
      const res = tab === 'group' ? await getGroups(params, { signal }) : await getUsers(params, { signal });
      setData(res);
      setError('');
      setUpdatedAt(new Date().toTimeString().slice(0, 5));
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '목록을 불러오지 못했습니다.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spKey, tab, page, size]);

  useEffect(() => {
    const ctl = new AbortController();
    setData(null);
    load(ctl.signal);
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, POLL_MS);
    return () => { ctl.abort(); clearInterval(timer); };
  }, [load]);

  function setParams(next) {
    const merged = Object.fromEntries(Object.entries({ tab, ...next }).filter(([, v]) => v !== '' && v != null));
    setSp(merged);
  }
  function switchTab(t) {
    setChecked(new Map());
    setContactResult(null);
    setSelGroup(null);
    setSp(t === 'group' ? {} : { tab: t });
  }
  function search(e) {
    e?.preventDefault();
    if (draft.keyword && draft.keyword.trim().length < 2) { setError('검색어는 2자 이상 입력해 주세요.'); return; }
    setParams({ ...draft, keyword: draft.keyword.trim(), page: 1, size });
  }
  function reset() { setParams({ size }); }

  async function openGroup(g) {
    setSelGroup(g);
    setMembers(null);
    setMemberError('');
    try {
      const res = await getGroupMembers(g.grpId, sp.get('includeDeleted') === 'Y' ? 'Y' : '');
      setMembers(res.members);
    } catch (e) {
      setMemberError(e.message || '회원을 불러오지 못했습니다.');
    }
  }

  async function findContact(e) {
    e.preventDefault();
    setContactError('');
    try {
      const body = contact.kind === 'email' ? { email: contact.value.trim() } : { mobileNo: contact.value.trim() };
      setContactResult(await searchUsers(body));
    } catch (err) {
      setContactError(err.message || '찾지 못했습니다.');
    }
  }

  function toggle(u) {
    setChecked((prev) => {
      const next = new Map(prev);
      if (next.has(u.userId)) next.delete(u.userId); else next.set(u.userId, u);
      return next;
    });
  }
  const goChange = () => navigate(REG_PATH, { state: { users: [...checked.values()] } });

  const users = contactResult ? contactResult.users : (data?.users ?? []);
  const allChecked = users.length > 0 && users.every((u) => checked.has(u.userId));

  return (
    <div className={ui.page}>
      <div className={styles.topRow}>
        <div className={styles.tabs} role="tablist">
          {[['group', '그룹 보기'], ['user', '회원 보기']].map(([id, nm]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id}
              className={[styles.tab, tab === id ? styles.tabOn : ''].join(' ')} onClick={() => switchTab(id)}>{nm}</button>
          ))}
        </div>
        <span className={ui.caption}>{updatedAt && `60초마다 자동 갱신 · 마지막 갱신 ${updatedAt}`}</span>
        <Button variant="text" size="sm" onClick={() => load()} aria-label="새로고침"><IconRefresh size={18} /></Button>
        <Button size="sm" onClick={() => navigate(REG_PATH)}>회원·그룹 등록</Button>
      </div>

      <Card as="form" className={ui.search} onSubmit={search}>
        {tab === 'group' ? (
          <label className={ui.field}>
            <span className={ui.fieldLabel}>그룹 유형</span>
            <select className={ui.select} value={draft.grpTypeCd} onChange={(e) => setDraft({ ...draft, grpTypeCd: e.target.value })}>
              <option value="">전체</option>
              {Object.entries(GRP_TYPE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
            </select>
          </label>
        ) : (
          <>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>상태</span>
              <select className={ui.select} value={draft.userStsCd} onChange={(e) => setDraft({ ...draft, userStsCd: e.target.value })}>
                <option value="">전체</option><option value="ACTIVE">활성</option><option value="INACTIVE">비활성</option>
              </select>
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>권한</span>
              <select className={ui.select} value={draft.userRoleCd} onChange={(e) => setDraft({ ...draft, userRoleCd: e.target.value })}>
                <option value="">전체</option><option value="USER">일반 사용자</option><option value="ADMIN">관리자</option>
              </select>
            </label>
            <label className={ui.field}>
              <span className={ui.fieldLabel}>회원 구분</span>
              <select className={ui.select} value={draft.userTypeCd} onChange={(e) => setDraft({ ...draft, userTypeCd: e.target.value })}>
                <option value="">전체</option>
                {Object.entries(TYPE_NM).map(([cd, nm]) => <option key={cd} value={cd}>{nm}</option>)}
              </select>
            </label>
          </>
        )}
        <label className={[ui.field, styles.grow].join(' ')}>
          <span className={ui.fieldLabel}>{tab === 'group' ? '그룹명' : '이름'}</span>
          <input className={ui.input} value={draft.keyword} maxLength={50} placeholder="2자 이상"
            onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} />
        </label>
        <label className={ui.check}>
          <input type="checkbox" checked={draft.includeDeleted === 'Y'} onChange={(e) => setDraft({ ...draft, includeDeleted: e.target.checked ? 'Y' : '' })} />
          삭제 포함
        </label>
        <div className={ui.searchButtons}>
          <Button type="submit" size="sm">검색</Button>
          <Button variant="secondary" size="sm" onClick={reset}>초기화</Button>
        </div>
      </Card>

      {tab === 'user' && (
        <Card as="form" className={styles.contact} onSubmit={findContact}>
          <span className={ui.fieldLabel}>연락처로 찾기 (전체 값 일치)</span>
          <select className={ui.select} value={contact.kind} onChange={(e) => setContact({ kind: e.target.value, value: '' })} aria-label="연락처 종류">
            <option value="email">이메일</option><option value="mobile">휴대전화</option>
          </select>
          <input className={[ui.input, styles.grow].join(' ')} autoComplete="off" value={contact.value}
            type={contact.kind === 'email' ? 'email' : 'text'} inputMode={contact.kind === 'email' ? 'email' : 'numeric'}
            placeholder={contact.kind === 'email' ? 'name@example.com' : '010-0000-0000'}
            onChange={(e) => setContact({ ...contact, value: e.target.value })} />
          <Button type="submit" size="sm" variant="secondary" disabled={!contact.value.trim()}><IconSearch size={16} />찾기</Button>
          {contactResult && <Button size="sm" variant="text" onClick={() => { setContactResult(null); setContact({ ...contact, value: '' }); }}>결과 닫기</Button>}
          {contactError && <p className={ui.error} role="alert">{contactError}</p>}
        </Card>
      )}

      <Card>
        {error && <p className={ui.error} role="alert">{error}</p>}
        {tab === 'group' ? (
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr><th>그룹ID</th><th>그룹명</th><th>유형</th><th>그룹장</th><th className={ui.num}>수락 회원 수</th><th className={ui.num}>수락 대기</th><th>등록일</th></tr>
              </thead>
              <tbody>
                {(data?.groups ?? []).map((g) => (
                  <tr key={g.grpId} className={[selGroup?.grpId === g.grpId ? ui.selectedRow : '', g.delYn === 'Y' ? styles.deleted : ''].join(' ')}>
                    <td className={ui.mono}>{g.grpId}</td>
                    <td>
                      <button type="button" className={ui.rowButton} onClick={() => openGroup(g)}>{g.grpNm}</button>
                      {g.delYn === 'Y' && <span className={[ui.badge, styles.gap].join(' ')}>삭제</span>}
                    </td>
                    <td>{GRP_TYPE_NM[g.grpTypeCd] ?? g.grpTypeCd}</td>
                    <td>
                      {g.ownerUserNm ?? '-'}
                      {g.ownerJoinStsCd === 'REQUESTED' && <span className={[ui.badge, styles.gap].join(' ')}>그룹장 수락 대기</span>}
                    </td>
                    <td className={ui.num}>{g.mbrCnt}</td>
                    <td className={ui.num}>{g.reqCnt}</td>
                    <td className={ui.mono}>{ymd(g.regDt)}</td>
                  </tr>
                ))}
                {data && !data.groups?.length && <tr><td colSpan={7} className={ui.empty}>조건에 맞는 그룹이 없습니다</td></tr>}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <div className={ui.bar}>
              <span className={ui.barText}>
                {contactResult ? `연락처 검색 결과 ${contactResult.totalCnt}명` : '회원 목록'} · 선택 {checked.size}명
              </span>
              <Button size="sm" disabled={!checked.size} onClick={goChange}>구분·권한·상태 변경</Button>
            </div>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead>
                  <tr>
                    <th className={ui.center}>
                      <input type="checkbox" aria-label="이 페이지 모두 선택" checked={allChecked} onChange={() => setChecked((prev) => {
                        const next = new Map(prev);
                        users.forEach((u) => (allChecked ? next.delete(u.userId) : next.set(u.userId, u)));
                        return next;
                      })} />
                    </th>
                    <th>이름</th><th>휴대전화</th><th>이메일</th><th>회원 구분</th><th>권한</th><th>상태</th>
                    <th className={ui.num}>소속 그룹</th><th>최근 로그인</th><th>가입일</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.userId} className={[checked.has(u.userId) ? ui.selectedRow : '', u.delYn === 'Y' ? styles.deleted : ''].join(' ')}>
                      <td className={ui.center}><input type="checkbox" aria-label={`${u.userNm} 선택`} checked={checked.has(u.userId)} onChange={() => toggle(u)} /></td>
                      <td>{u.userNm}{u.nickNm && <span className={ui.muted}> ({u.nickNm})</span>}</td>
                      <td className={ui.muted}>{u.mobileNoMasked || '-'}</td>
                      <td className={ui.muted}>{u.emailMasked || '-'}</td>
                      <td>{u.userTypeCd === 'STAFF' ? <span className={[ui.badge, ui.badgeDark].join(' ')}>직원</span> : TYPE_NM[u.userTypeCd]}</td>
                      <td>{u.userRoleCd === 'ADMIN' ? <span className={[ui.badge, ui.badgeDark].join(' ')}>관리자</span> : ROLE_NM[u.userRoleCd]}</td>
                      <td className={u.userStsCd === 'ACTIVE' ? '' : styles.inactive}>{STS_NM[u.userStsCd] ?? u.userStsCd}</td>
                      <td className={ui.num}>{u.grpCnt}</td>
                      <td className={[ui.mono, ui.muted].join(' ')}>{u.lastLoginDt ? u.lastLoginDt.slice(0, 16) : '-'}</td>
                      <td className={ui.mono}>{ymd(u.regDt)}</td>
                    </tr>
                  ))}
                  {(contactResult || data) && !users.length && <tr><td colSpan={10} className={ui.empty}>조건에 맞는 회원이 없습니다</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
        {data && !contactResult && (
          <Pagination page={page} size={size} totalCnt={data.totalCnt}
            onChange={({ page: p, size: s }) => setParams({ ...pickParams(sp, keys), page: p, size: s })} />
        )}
      </Card>

      <SlidePanel
        open={!!selGroup}
        title={selGroup?.grpNm}
        onClose={() => setSelGroup(null)}
        footer={(
          <>
            <Button variant="secondary" onClick={() => navigate(REG_PATH, { state: { tab: 'group', grpId: selGroup.grpId } })}>그룹 정보 수정</Button>
            <Button onClick={() => navigate(REG_PATH, { state: { tab: 'invite', grpId: selGroup.grpId } })}>가입 요청 보내기</Button>
          </>
        )}
      >
        {selGroup && (
          <dl className={styles.info}>
            <dt>그룹ID</dt><dd className={ui.mono}>{selGroup.grpId}</dd>
            <dt>유형</dt><dd>{GRP_TYPE_NM[selGroup.grpTypeCd] ?? selGroup.grpTypeCd}</dd>
            <dt>그룹장</dt><dd>{selGroup.ownerUserNm ?? '-'}{selGroup.ownerJoinStsCd === 'REQUESTED' && ' (수락 대기)'}</dd>
            <dt>설명</dt><dd>{selGroup.grpDesc || '-'}</dd>
            <dt>회원</dt><dd>수락 {selGroup.mbrCnt} · 수락 대기 {selGroup.reqCnt}</dd>
          </dl>
        )}
        {memberError && <p className={ui.error} role="alert">{memberError}</p>}
        {members && (
          <table className={[ui.table, styles.memberTable].join(' ')}>
            <thead><tr><th>이름</th><th>표시명</th><th>역할</th><th>가입</th><th>계정</th></tr></thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.userId} className={m.delYn === 'Y' ? styles.deleted : ''}>
                  <td>{m.userNm}</td>
                  <td className={ui.muted}>{m.mbrAliasNm || '-'}</td>
                  <td>{GRP_ROLE_NM[m.grpRoleCd] ?? m.grpRoleCd}</td>
                  <td><span className={[styles.join, styles[`join_${m.joinStsCd}`]].join(' ')}>{JOIN_NM[m.joinStsCd] ?? m.joinStsCd}</span></td>
                  <td className={m.userStsCd === 'ACTIVE' ? '' : styles.inactive}>{STS_NM[m.userStsCd] ?? m.userStsCd}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SlidePanel>
    </div>
  );
}
