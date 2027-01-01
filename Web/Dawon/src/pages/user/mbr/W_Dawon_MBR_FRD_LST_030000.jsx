// W_Dawon_MBR_FRD_LST_030000 — 친구 목록 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_MBR_FRD_LST_030000 (친구 목록).md · 2027-01-01 작성 (D-64)
// 왼쪽은 친구·받은 요청·보낸 요청·차단 목록, 오른쪽은 고른 친구의 설정입니다. 직원은 직원 레이아웃에서 같은 화면을 씁니다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconStarFilled } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import ConfirmModal from '../../../components/common/ConfirmModal.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import LoginRequired from '../../../components/common/LoginRequired.jsx';
import MemberTabs from '../../../components/common/MemberTabs.jsx';
import Modal from '../../../components/common/Modal.jsx';
import { refreshFriendCount } from '../../../components/common/friendStore.js';
import { FRIEND_FIND_PATH, FRIEND_PATH, NEW_CHAT_PATH } from '../../../router/paths.js';
import { getSocket } from '../../../socket/socketClient.js';
import { changeFriend, getFriends, reportFriend, saveFriendSetting } from '../../../api/W_Dawon_MBR_FRD_LST_030000.api.js';
import styles from '../../../components/common/MemberArea.module.css';

const TABS = [['FRIEND', '친구'], ['RECEIVED', '받은 요청'], ['SENT', '보낸 요청'], ['BLOCKED', '차단']];
const EMPTY = { FRIEND: '아직 친구가 없어요', RECEIVED: '받은 요청이 없어요', SENT: '보낸 요청이 없어요', BLOCKED: '차단한 회원이 없어요' };
const DONE = { ACCEPT: '친구가 되었습니다.', REJECT: '요청을 거절했습니다.', CANCEL: '요청을 취소했습니다.', DELETE: '친구를 삭제했습니다.', BLOCK: '차단했습니다.', UNBLOCK: '차단을 풀었습니다. 다시 친구가 되려면 친구 요청을 보내 주세요.' };
const ASK = {
  DELETE: ['친구 삭제', '서로의 친구 목록에서 사라지고 1:1 대화에 글을 쓸 수 없습니다. 지난 대화는 남습니다.'],
  BLOCK: ['차단', '이 회원은 나에게 메시지나 친구 요청을 보낼 수 없습니다. 차단한 사실은 상대에게 알리지 않습니다.'],
};
const day = (v) => (v ? v.slice(0, 10) : '');

function Page() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(null); // 처음에는 받은 요청이 있으면 그 탭
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [filter, setFilter] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const [ask, setAsk] = useState(null); // { actionCd, item }
  const [report, setReport] = useState(null); // item
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const first = useRef(true);

  const load = useCallback(async (signal) => {
    try {
      let d = await getFriends(tab ?? 'FRIEND', { signal });
      if (first.current && !tab && d.receivedCnt > 0) d = await getFriends('RECEIVED', { signal });
      first.current = false;
      setData(d);
      setTab(d.tabCd);
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '목록을 불러오지 못했습니다.');
    }
  }, [tab]);

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    const s = getSocket();
    const again = () => load(ac.signal);
    const events = ['friend:requested', 'friend:accepted', 'friend:removed', 'friend:changed', 'connect'];
    events.forEach((e) => s.on(e, again));
    return () => { ac.abort(); events.forEach((e) => s.off(e, again)); };
  }, [load]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const act = async (item, actionCd) => {
    setBusy(true);
    try {
      await changeFriend(item.friendUserId, actionCd);
      setToast(DONE[actionCd]);
    } catch (e) {
      setToast(e.message || '처리하지 못했습니다.');
    } finally {
      setAsk(null);
      setBusy(false);
      load();
      refreshFriendCount();
    }
  };
  const chat = (f) => navigate(NEW_CHAT_PATH, { state: { returnTo: FRIEND_PATH, preset: { userId: f.friendUserId, dispNm: f.dispNm }, auto: true } });

  const list = data && data.tabCd === tab ? data.list : null;
  const hiddenCnt = tab === 'FRIEND' ? (list ?? []).filter((f) => f.hideYn === 'Y').length : 0;
  const shown = (list ?? []).filter((f) => (showHidden || f.hideYn !== 'Y' || tab !== 'FRIEND') && (!filter.trim() || `${f.dispNm} ${f.nickNm ?? ''}`.includes(filter.trim())));
  const selected = tab === 'FRIEND' ? (list ?? []).find((f) => f.friendUserId === selectedId) : null;

  return (
    <div className={styles.page}>
      <MemberTabs title="친구" />
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={tab === 'FRIEND' && list?.length > 0 ? styles.split : styles.narrow}>
        <Card className={styles.panel}>
          <div className={styles.tabs} role="tablist" aria-label="친구 목록">
            {TABS.map(([cd, nm]) => (
              <button key={cd} type="button" role="tab" aria-selected={tab === cd} className={`${styles.tab} ${tab === cd ? styles.tabOn : ''}`} onClick={() => { setTab(cd); setFilter(''); }}>
                {nm}{cd === 'RECEIVED' && data?.receivedCnt > 0 && <span className={styles.badge}>{data.receivedCnt}</span>}
              </button>
            ))}
          </div>
          {tab === 'FRIEND' && list?.length > 0 && <input className={styles.input} value={filter} aria-label="친구 이름으로 거르기" placeholder="이름·별명" onChange={(e) => setFilter(e.target.value)} />}
          {list && !list.length && (
            <EmptyState symbol="noTalk" title={EMPTY[tab]} description={tab === 'FRIEND' ? '친구가 되면 대화할 수 있어요.' : undefined}
              action={tab === 'FRIEND' ? <Button onClick={() => navigate(FRIEND_FIND_PATH)}>친구 찾기</Button> : undefined} />
          )}
          {list?.length > 0 && !shown.length && <p className={styles.caption}>{filter.trim() ? '찾는 친구가 없습니다.' : '모두 숨긴 친구입니다.'}</p>}
          <ul className={`${styles.list} ${styles.scroll}`}>
            {shown.map((f) => (
              <li key={f.friendUserId}>
                {tab === 'FRIEND' ? (
                  <button type="button" className={`${styles.item} ${selectedId === f.friendUserId ? styles.itemOn : ''}`} aria-pressed={selectedId === f.friendUserId} onClick={() => setSelectedId(f.friendUserId)}>
                    <span className={styles.avatar} aria-hidden="true">{[...f.dispNm][0]}</span>
                    <span className={styles.main}>
                      <span className={styles.name}>{f.dispNm}{f.favoriteYn === 'Y' && <IconStarFilled size={14} className={styles.star} aria-label="즐겨찾기" />}{f.hideYn === 'Y' && <span className={styles.chip}>숨김</span>}</span>
                      {f.friendNickNm && <span className={styles.caption}>{f.nickNm}</span>}
                    </span>
                  </button>
                ) : (
                  <div className={styles.item}>
                    <span className={styles.avatar} aria-hidden="true">{[...f.dispNm][0]}</span>
                    <div className={styles.main}>
                      <span className={styles.name}>{f.dispNm}</span>
                      {f.reqMsg && <p className={styles.text}>{f.reqMsg}</p>}
                      <p className={styles.caption}>{tab === 'BLOCKED' ? '내가 차단한 회원' : `${f.friendSrcNm} · ${day(f.reqDt)}`}</p>
                      {tab === 'RECEIVED' && (
                        <div className={styles.row}>
                          <Button size="sm" disabled={busy} onClick={() => act(f, 'ACCEPT')}>수락</Button>
                          <Button size="sm" variant="secondary" disabled={busy} onClick={() => act(f, 'REJECT')}>거절</Button>
                          <Button size="sm" variant="text" className={styles.dangerBtn} disabled={busy} onClick={() => setAsk({ actionCd: 'BLOCK', item: f })}>차단</Button>
                          <Button size="sm" variant="text" className={styles.dangerBtn} disabled={busy} onClick={() => setReport(f)}>신고</Button>
                        </div>
                      )}
                    </div>
                    {tab === 'SENT' && <Button size="sm" variant="secondary" disabled={busy} onClick={() => act(f, 'CANCEL')}>취소</Button>}
                    {tab === 'BLOCKED' && <Button size="sm" variant="secondary" disabled={busy} onClick={() => act(f, 'UNBLOCK')}>차단 해제</Button>}
                  </div>
                )}
              </li>
            ))}
          </ul>
          {hiddenCnt > 0 && <label className={styles.check}><input type="checkbox" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} />숨긴 친구 {hiddenCnt}명 보기</label>}
        </Card>

        {tab === 'FRIEND' && list?.length > 0 && (selected
          ? <FriendDetail key={selected.friendUserId} friend={selected} onChat={() => chat(selected)} onAsk={(actionCd) => setAsk({ actionCd, item: selected })} onReport={() => setReport(selected)} onSaved={(m) => { setToast(m); load(); }} />
          : <Card className={styles.panel}><p className={styles.caption}>친구를 고르면 대화를 시작하거나 별명을 정할 수 있습니다.</p></Card>)}
      </div>

      <ConfirmModal open={Boolean(ask)} busy={busy} title={ask && ASK[ask.actionCd][0]} confirmText={ask && ASK[ask.actionCd][0]} onClose={() => setAsk(null)} onConfirm={() => act(ask.item, ask.actionCd)}>
        {ask && <><p><b>{ask.item.dispNm}</b>님을 {ask.actionCd === 'BLOCK' ? '차단할까요?' : '친구에서 삭제할까요?'}</p><p>{ASK[ask.actionCd][1]}</p></>}
      </ConfirmModal>
      {report && <ReportModal friend={report} reasons={data?.reasons ?? []} onClose={() => setReport(null)} onDone={() => { setReport(null); setToast('신고를 접수했습니다.'); }} />}
      {toast && <div className={styles.toast} role="status">{toast}</div>}
    </div>
  );
}

function FriendDetail({ friend: f, onChat, onAsk, onReport, onSaved }) {
  const [nick, setNick] = useState(f.friendNickNm ?? '');
  const [error, setError] = useState('');
  const save = async (patch, message) => {
    setError('');
    try {
      await saveFriendSetting({ friendUserId: f.friendUserId, friendNickNm: f.friendNickNm, favoriteYn: f.favoriteYn, hideYn: f.hideYn, ...patch });
      onSaved(message);
    } catch (e) {
      setError(e.message || '저장하지 못했습니다.');
    }
  };
  return (
    <Card className={styles.panel}>
      <div className={styles.row}>
        <span className={styles.avatar} aria-hidden="true">{[...f.dispNm][0]}</span>
        <div className={styles.grow}>
          <h2>{f.dispNm}</h2>
          <p className={styles.caption}>{f.friendNickNm ? `대화명 ${f.nickNm} · ` : ''}{f.friendSrcNm} · {day(f.acceptDt)}부터 친구</p>
        </div>
        <Button onClick={onChat}>대화</Button>
      </div>
      <form className={styles.field} onSubmit={(e) => { e.preventDefault(); save({ friendNickNm: nick.trim() }, '별명을 저장했습니다.'); }}>
        <span>내가 부르는 별명</span>
        <div className={styles.row}>
          <input className={`${styles.input} ${styles.grow}`} value={nick} maxLength={20} placeholder="비우면 상대가 정한 대화명으로 보입니다" aria-label="별명" onChange={(e) => setNick(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={nick.trim() === (f.friendNickNm ?? '')}>저장</Button>
        </div>
      </form>
      <label className={styles.check}><input type="checkbox" checked={f.favoriteYn === 'Y'} onChange={(e) => save({ favoriteYn: e.target.checked ? 'Y' : 'N' }, e.target.checked ? '즐겨찾기에 넣었습니다.' : '즐겨찾기에서 뺐습니다.')} />즐겨찾기 (목록 위에 표시)</label>
      <label className={styles.check}><input type="checkbox" checked={f.hideYn === 'Y'} onChange={(e) => save({ hideYn: e.target.checked ? 'Y' : 'N' }, e.target.checked ? '친구를 숨겼습니다.' : '다시 보이게 했습니다.')} />목록에서 숨기기</label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.danger}>
        <Button size="sm" variant="text" className={styles.dangerBtn} onClick={() => onAsk('DELETE')}>친구 삭제</Button>
        <Button size="sm" variant="text" className={styles.dangerBtn} onClick={() => onAsk('BLOCK')}>차단</Button>
        <Button size="sm" variant="text" className={styles.dangerBtn} onClick={onReport}>신고</Button>
      </div>
    </Card>
  );
}

function ReportModal({ friend, reasons, onClose, onDone }) {
  const [reasonCd, setReasonCd] = useState('');
  const [cn, setCn] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async () => {
    setBusy(true);
    setError('');
    try {
      await reportFriend({ friendUserId: friend.friendUserId, reportReasonCd: reasonCd, reportCn: cn });
      onDone();
    } catch (e) {
      setError(e.message || '신고하지 못했습니다.');
      setBusy(false);
    }
  };
  return (
    <Modal open title="신고" onClose={onClose} closeOnDim={!cn}
      footer={<><Button variant="secondary" disabled={busy} onClick={onClose}>취소</Button><Button variant="danger" disabled={busy || !reasonCd} onClick={send}>신고</Button></>}>
      <div className={styles.panel}>
        <p className={styles.text}><b>{friend.dispNm}</b>님을 신고합니다. 신고한 사실은 상대에게 알리지 않습니다.</p>
        <label className={styles.field}><span>사유 *</span>
          <select className={styles.input} value={reasonCd} onChange={(e) => setReasonCd(e.target.value)}>
            <option value="">골라 주세요</option>
            {reasons.map((r) => <option key={r.dtlCd} value={r.dtlCd}>{r.dtlNm}</option>)}
          </select>
        </label>
        <label className={styles.field}><span>내용 ({[...cn].length}/200)</span><textarea className={styles.input} value={cn} maxLength={200} onChange={(e) => setCn(e.target.value)} /></label>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </div>
    </Modal>
  );
}

export default function W_Dawon_MBR_FRD_LST_030000() {
  return <LoginRequired><Page /></LoginRequired>;
}
