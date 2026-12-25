// W_Dawon_CHT_ROM_LST_010000 — 대화방 목록 (WEB 일반 사용자 · 공간다원 직원은 직원 레이아웃에서 같은 화면을 씀, D-32)
// 거래별 MD: docs/Web/Dawon/W_Dawon_CHT_ROM_LST_010000 (대화방 목록).md
// 왼쪽 360px 목록 + 오른쪽에 선택한 대화방(라우터 중첩 경로 :roomId → W_Dawon_CHT_ROM_DTL_020000, 공통 라우터가 연결).
// 이 화면은 소켓 이벤트를 받기만 합니다(room:updated·room:created·room:member-left·room:closed).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { IconPlus, IconSearch, IconX } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { LOGIN_PATH } from '../../../router/paths.js';
import { getSocket } from '../../../socket/socketClient.js';
import { getRooms } from '../../../api/W_Dawon_CHT_ROM_LST_010000.api.js';
import styles from './W_Dawon_CHT_ROM_LST_010000.module.css';

const LIST_PATH = '/web/dawon/cht/rom/lst/010000';
const NEW_ROOM_PATH = '/web/dawon/cht/rom/reg/010100'; // W_Dawon_CHT_ROM_REG_010100 (모달)
const TABS = [
  { cd: 'ALL', label: '전체' },
  { cd: 'STAFF', label: '상담' },
  { cd: 'PERSONAL', label: '친구·그룹' },
  { cd: 'WORK', label: '거래처·업체' },
];
const TYPE_BADGE = { STAFF: '상담', PARTNER: '거래처', COMPANY: '업체' };
const EMPTY = { rooms: [], tabUnread: { ALL: 0, STAFF: 0, PERSONAL: 0, WORK: 0 }, totalUnreadMsgCnt: 0 };

/** 목록 시각 — 오늘은 HH:mm, 올해는 MM.DD, 그 전은 YYYY.MM.DD */
function timeLabel(dt) {
  if (!dt) return '';
  const [d, t] = dt.split(' ');
  const now = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  if (d === now) return t.slice(0, 5);
  if (d.slice(0, 4) === now.slice(0, 4)) return `${d.slice(5, 7)}.${d.slice(8, 10)}`;
  return d.replace(/-/g, '.');
}

const badgeText = (n) => (n > 99 ? '99+' : String(n));

export default function W_Dawon_CHT_ROM_LST_010000() {
  const { ready, isLoggedIn, user } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const selectedRoomId = pathname.match(/\/cht\/rom\/lst\/010000\/(R\d{9})/)?.[1] ?? null;
  const isNewRoomModal = pathname.startsWith(NEW_ROOM_PATH);

  const [tabCd, setTabCd] = useState('ALL');
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reloadTimer = useRef(null);
  const listRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await getRooms({ tabCd, keyword });
      setData(res);
      setError('');
    } catch (e) {
      setError(e.message || '대화방 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [tabCd, keyword]);

  useEffect(() => {
    if (isLoggedIn) load();
  }, [isLoggedIn, load]);

  // 검색어는 입력을 멈추고 0.3초 뒤에 적용
  useEffect(() => {
    const t = setTimeout(() => setKeyword(keywordInput.trim()), 300);
    return () => clearTimeout(t);
  }, [keywordInput]);

  // 소켓 이벤트 — 화면에서 바로 반영하고, 탭별 건수는 잠시 뒤 다시 받음
  const scheduleReload = useCallback(() => {
    clearTimeout(reloadTimer.current);
    reloadTimer.current = setTimeout(load, 600);
  }, [load]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    const s = getSocket();
    const onUpdated = (p) => {
      setData((prev) => {
        const idx = prev.rooms.findIndex((r) => r.roomId === p.roomId);
        if (idx < 0) return prev;
        const room = { ...prev.rooms[idx] };
        if (p.lastMsgCn !== undefined) room.lastMsgCn = p.lastMsgCn;
        if (p.lastMsgDt) room.lastMsgDt = p.lastMsgDt;
        if (typeof p.unreadCnt === 'number') room.unreadCnt = p.unreadCnt;
        const rest = prev.rooms.filter((_, i) => i !== idx);
        return { ...prev, rooms: p.lastMsgDt ? [room, ...rest] : prev.rooms.map((r, i) => (i === idx ? room : r)) };
      });
      scheduleReload();
    };
    const onMemberLeft = (p) => {
      if (!p.userIds?.includes(user?.userId)) return;
      setData((prev) => ({ ...prev, rooms: prev.rooms.filter((r) => r.roomId !== p.roomId) }));
      scheduleReload();
    };
    const onClosed = (p) => {
      setData((prev) => ({ ...prev, rooms: prev.rooms.map((r) => (r.roomId === p.roomId ? { ...r, closedYn: 'Y' } : r)) }));
    };
    s.on('room:updated', onUpdated);
    s.on('room:created', scheduleReload);
    s.on('room:member-left', onMemberLeft);
    s.on('room:closed', onClosed);
    s.on('connect', scheduleReload); // 끊긴 동안 놓친 이벤트 보충
    return () => {
      s.off('room:updated', onUpdated);
      s.off('room:created', scheduleReload);
      s.off('room:member-left', onMemberLeft);
      s.off('room:closed', onClosed);
      s.off('connect', scheduleReload);
      clearTimeout(reloadTimer.current);
    };
  }, [isLoggedIn, scheduleReload, user?.userId]);

  // 브라우저 탭 제목에 전체 안 읽은 수
  useEffect(() => {
    const prev = document.title;
    const n = data.totalUnreadMsgCnt;
    document.title = n > 0 ? `(${badgeText(n)}) 공간톡` : '공간톡';
    return () => { document.title = prev; };
  }, [data.totalUnreadMsgCnt]);

  // 키보드 ↑/↓ 로 대화방 이동, Enter 로 열기
  const onListKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = [...(listRef.current?.querySelectorAll('a[data-room]') ?? [])];
    if (!items.length) return;
    e.preventDefault();
    const cur = items.indexOf(document.activeElement);
    const next = e.key === 'ArrowDown' ? Math.min(items.length - 1, cur + 1) : Math.max(0, cur - 1);
    items[cur < 0 ? 0 : next].focus();
  };

  const rooms = useMemo(() => data.rooms, [data.rooms]);

  if (!ready) return null;
  if (!isLoggedIn) {
    return (
      <div className={styles.gate}>
        <EmptyState
          symbol="noWay"
          title="로그인이 필요합니다"
          description="대화는 로그인한 회원만 쓸 수 있습니다."
          action={<Link to={LOGIN_PATH} state={{ returnTo: pathname }}><Button>로그인</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.listPane} aria-label="대화방 목록">
        <div className={styles.listHead}>
          <h2 className={styles.title}>대화</h2>
          <Button size="sm" onClick={() => navigate(NEW_ROOM_PATH, { state: { returnTo: pathname } })}>
            <IconPlus size={18} stroke={2} aria-hidden="true" /> 새 대화
          </Button>
        </div>
        <label className={styles.search}>
          <IconSearch size={18} stroke={1.75} aria-hidden="true" />
          <input
            type="search"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="방 이름·대화명 검색"
            maxLength={50}
            aria-label="대화방 검색"
          />
          {keywordInput && (
            <button type="button" className={styles.clear} onClick={() => setKeywordInput('')} aria-label="검색어 지우기">
              <IconX size={16} />
            </button>
          )}
        </label>
        <div className={styles.tabs} role="tablist" aria-label="대화방 종류">
          {TABS.map((t) => (
            <button
              key={t.cd}
              type="button"
              role="tab"
              aria-selected={tabCd === t.cd}
              className={`${styles.tab} ${tabCd === t.cd ? styles.tabOn : ''}`}
              onClick={() => { setTabCd(t.cd); setLoading(true); }}
            >
              {t.label}
              {data.tabUnread[t.cd] > 0 && <span className={styles.tabBadge}>{badgeText(data.tabUnread[t.cd])}</span>}
            </button>
          ))}
        </div>

        <div className={styles.rooms} ref={listRef} onKeyDown={onListKeyDown}>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {!loading && !error && rooms.length === 0 && (
            <div className={styles.listEmpty}>
              <EmptyState
                symbol="noTalk"
                title={keyword ? '검색 결과가 없어요' : '아직 대화가 없어요'}
                description={keyword ? '다른 이름으로 찾아보세요.' : '새 대화를 열어 보세요.'}
              />
            </div>
          )}
          {rooms.map((r) => (
            <Link
              key={r.roomId}
              to={`${LIST_PATH}/${r.roomId}`}
              data-room={r.roomId}
              className={`${styles.room} ${r.roomId === selectedRoomId ? styles.roomOn : ''} ${r.closedYn === 'Y' ? styles.roomClosed : ''}`}
              aria-current={r.roomId === selectedRoomId ? 'page' : undefined}
            >
              <span className={styles.avatar} aria-hidden="true">{[...(r.roomNm || '?')][0]}</span>
              <span className={styles.roomMain}>
                <span className={styles.roomTop}>
                  <span className={styles.roomNm}>{r.roomNm}</span>
                  {TYPE_BADGE[r.roomTypeCd] && <span className={styles.typeBadge}>{TYPE_BADGE[r.roomTypeCd]}</span>}
                  {r.oneToOneYn === 'N' && <span className={styles.mbrCnt}>{r.mbrCnt}</span>}
                  <span className={styles.time}>{timeLabel(r.lastMsgDt)}</span>
                </span>
                <span className={styles.roomBottom}>
                  <span className={styles.preview}>{r.closedYn === 'Y' ? '종료됨' : r.lastMsgCn || '\u00a0'}</span>
                  {r.alertTaskCnt > 0 && <span className={styles.alertDot} title={`지연·미완료 업무 ${r.alertTaskCnt}건`} />}
                  {r.unreadCnt > 0 && (
                    <span className={`${styles.unread} ${r.notiLevelCd === 'OFF' ? styles.unreadMuted : ''}`} aria-label={`안 읽은 메시지 ${r.unreadCnt}건`}>
                      {badgeText(r.unreadCnt)}
                    </span>
                  )}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.chatPane} aria-label="대화">
        {selectedRoomId && !isNewRoomModal ? (
          <Outlet />
        ) : (
          <div className={styles.placeholder}>
            <EmptyState symbol="default" title="대화방을 선택하세요" description="왼쪽 목록에서 대화방을 고르거나 새 대화를 여세요." />
          </div>
        )}
      </section>
    </div>
  );
}
