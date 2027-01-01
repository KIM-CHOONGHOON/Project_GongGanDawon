// W_Dawon_CHT_ROM_REG_010100 — 1대1 및 N대N 대화방 개설 (모달, WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_REG_010100 (1대1 및 N대N 대화방 개설).md
// 공간다원 직원은 회원 검색으로 친구가 아닌 회원과도 상담방(STAFF)을 엽니다(D-32). 그 밖의 회원은 친구만 고릅니다(F-11).
// 공통 라우터가 대화방 목록을 배경으로 이 모달을 띄웁니다. 열린 뒤 /web/dawon/cht/rom/lst/010000/{roomId} 로 이동합니다.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconSearch, IconStarFilled, IconX } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { createRoom, getCandidates, searchUsers } from '../../../api/W_Dawon_CHT_ROM_REG_010100.api.js';
import styles from './W_Dawon_CHT_ROM_REG_010100.module.css';

const LIST_PATH = '/web/dawon/cht/rom/lst/010000';
const NICK_MAX = 20;
const ROOM_NM_MAX = 100;
const MAX_MEMBERS = 50;
const len = (s) => [...(s ?? '')].length;
const TYPE_NM = { STAFF: '직원', GENERAL: '일반 회원', PLATFORM_PARTNER: '플랫폼 거래처' };

export default function W_Dawon_CHT_ROM_REG_010100() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || LIST_PATH;

  const [staffYn, setStaffYn] = useState('N');
  const [friends, setFriends] = useState([]);
  const [friendFilter, setFriendFilter] = useState('');
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  // 친구·그룹 화면에서 고른 상대 — preset { userId, dispNm }(auto 면 바로 열기), group { grpId, grpNm } (2027-01-01, D-64)
  const { preset, auto, group } = location.state ?? {};
  const autoRef = useRef(Boolean(preset && auto));
  const [selected, setSelected] = useState(() => (preset ? [{ ...preset, sub: '친구' }] : [])); // { userId, dispNm, sub }
  const [roomNm, setRoomNm] = useState(group?.grpNm ?? '');
  const [myNick, setMyNick] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;
    getCandidates()
      .then((d) => { setStaffYn(d.staffYn); setFriends(d.friends); })
      .catch((e) => setError(e.message))
      .finally(() => setLoaded(true));
  }, [isLoggedIn]);

  const close = () => navigate(returnTo, { replace: true });
  const isStaff = staffYn === 'Y';
  const isSelected = (id) => selected.some((s) => s.userId === id);
  const toggle = (u) => {
    setError('');
    setSelected((prev) => {
      if (prev.some((s) => s.userId === u.userId)) return prev.filter((s) => s.userId !== u.userId);
      if (prev.length >= MAX_MEMBERS) return prev;
      return [...prev, u];
    });
  };

  const filteredFriends = useMemo(() => {
    const f = friendFilter.trim();
    return f ? friends.filter((x) => x.dispNm.includes(f)) : friends;
  }, [friends, friendFilter]);

  const search = async (e) => {
    e?.preventDefault();
    const kw = keyword.trim();
    if (!kw) return;
    setSearching(true);
    setError('');
    try {
      const d = await searchUsers(kw);
      setResults(d.users);
    } catch (err) {
      setResults(null);
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const multi = Boolean(group) || selected.length >= 2;
  const nickTooLong = len(myNick.trim()) > NICK_MAX;
  const roomNmTooLong = len(roomNm.trim()) > ROOM_NM_MAX;
  const canSubmit = (group || selected.length > 0) && !nickTooLong && !roomNmTooLong && !saving;

  const submit = async () => {
    setSaving(true);
    setError('');
    try {
      const d = await createRoom({
        ...(group ? { grpId: group.grpId } : { userIds: selected.map((s) => s.userId) }),
        roomNm: multi ? roomNm.trim() || undefined : undefined,
        myRoomNickNm: myNick.trim() || undefined,
      });
      navigate(`${LIST_PATH}/${d.roomId}`, { replace: true, state: { toast: d.isExisting ? '기존 대화방으로 이동합니다.' : '' } });
    } catch (err) {
      if (err.detailCd === 'NOT_FRIEND') setError('친구인 회원과만 대화방을 열 수 있습니다.');
      else setError(err.message || '대화방을 열지 못했습니다.');
      setSaving(false);
    }
  };

  // 친구의 "대화"를 누른 경우 — 창을 거치지 않고 바로 열고, 실패하면 이 창에서 이유를 보여 줌
  useEffect(() => {
    if (!isLoggedIn || !autoRef.current) return;
    autoRef.current = false;
    submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  return (
    <Modal
      open
      title={group ? '그룹 대화 열기' : '새 대화'}
      onClose={close}
      width={720}
      footer={(
        <>
          <Button variant="secondary" onClick={close}>취소</Button>
          <Button onClick={submit} disabled={!canSubmit}>{saving ? '여는 중…' : '대화 시작'}</Button>
        </>
      )}
    >
      {group && <p className={styles.hint}>&lsquo;{group.grpNm}&rsquo; 그룹에서 가입을 수락한 회원이 모두 참여합니다. 나중에 들어온 회원은 자동으로 참여하지 않습니다.</p>}
      <div className={group ? undefined : styles.grid}>
        {!group && <div className={styles.pick}>
          {isStaff && (
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>회원 찾기 <span className={styles.staffTag}>직원</span></h3>
              <form className={styles.searchRow} onSubmit={search}>
                <label className={styles.searchBox}>
                  <IconSearch size={18} stroke={1.75} aria-hidden="true" />
                  <input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="이름·대화명 2자 이상, 또는 이메일·휴대전화 전체"
                    maxLength={100}
                    aria-label="회원 찾기"
                    autoComplete="off"
                  />
                </label>
                <Button type="submit" variant="secondary" size="sm" disabled={searching || !keyword.trim()}>{searching ? '찾는 중' : '찾기'}</Button>
              </form>
              <p className={styles.hint}>직원이 여는 방은 상담방으로 열리며 친구가 아니어도 대화할 수 있습니다.</p>
              {results && (
                <ul className={styles.list}>
                  {results.length === 0 && <li className={styles.empty}>찾은 회원이 없습니다.</li>}
                  {results.map((u) => {
                    const item = { userId: u.userId, dispNm: u.nickNm ? `${u.userNm}(${u.nickNm})` : u.userNm, sub: `${TYPE_NM[u.userTypeCd] ?? ''} · ${u.emailMasked || '이메일 없음'}` };
                    return (
                      <li key={u.userId}>
                        <label className={styles.item}>
                          <input type="checkbox" checked={isSelected(u.userId)} onChange={() => toggle(item)} />
                          <span className={styles.itemMain}>
                            <span className={styles.itemNm}>{item.dispNm}</span>
                            <span className={styles.itemSub}>{item.sub}</span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>친구 {friends.length}</h3>
            {friends.length > 5 && (
              <label className={styles.searchBox}>
                <IconSearch size={18} stroke={1.75} aria-hidden="true" />
                <input value={friendFilter} onChange={(e) => setFriendFilter(e.target.value)} placeholder="친구 이름" aria-label="친구 이름으로 거르기" />
              </label>
            )}
            {loaded && friends.length === 0 ? (
              isStaff ? <p className={styles.hint}>친구가 없습니다. 위에서 회원을 찾아 상담방을 여세요.</p>
                : <EmptyState symbol="noTalk" title="아직 친구가 없어요" description="친구가 되면 대화할 수 있어요." />
            ) : (
              <ul className={styles.list}>
                {filteredFriends.map((f) => {
                  const item = { userId: f.userId, dispNm: f.dispNm, sub: '친구' };
                  return (
                    <li key={f.userId}>
                      <label className={styles.item}>
                        <input type="checkbox" checked={isSelected(f.userId)} onChange={() => toggle(item)} />
                        <span className={styles.itemMain}><span className={styles.itemNm}>{f.dispNm}</span></span>
                        {f.favoriteYn === 'Y' && <IconStarFilled size={14} className={styles.star} aria-label="즐겨찾기" />}
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>}

        <div className={group ? styles.groupSide : styles.side}>
          {!group && <><h3 className={styles.sectionTitle}>선택 {selected.length}명 {selected.length > 0 && <span className={styles.kind}>{isStaff ? (multi ? '상담 그룹' : '1:1 상담') : (multi ? '그룹 대화' : '1:1 대화')}</span>}</h3>
          <div className={styles.chips}>
            {selected.length === 0 && <p className={styles.hint}>대화할 회원을 왼쪽에서 고르세요.</p>}
            {selected.map((s) => (
              <span key={s.userId} className={styles.chip}>
                {s.dispNm}
                <button type="button" onClick={() => toggle(s)} aria-label={`${s.dispNm} 빼기`}><IconX size={14} /></button>
              </span>
            ))}
          </div></>}
          {multi && (
            <label className={styles.field}>
              <span className={styles.fieldLabel}>방 이름</span>
              <input value={roomNm} onChange={(e) => setRoomNm(e.target.value)} maxLength={120} placeholder="비우면 참여자 이름으로 정합니다" />
              <span className={`${styles.count} ${roomNmTooLong ? styles.over : ''}`}>{len(roomNm.trim())}/{ROOM_NM_MAX}</span>
            </label>
          )}
          <label className={styles.field}>
            <span className={styles.fieldLabel}>이 방에서 쓸 내 대화명</span>
            <input value={myNick} onChange={(e) => setMyNick(e.target.value)} maxLength={40} placeholder="비우면 기본 대화명·실명" />
            <span className={`${styles.count} ${nickTooLong ? styles.over : ''}`}>{len(myNick.trim())}/{NICK_MAX}</span>
          </label>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </div>
      </div>
    </Modal>
  );
}
