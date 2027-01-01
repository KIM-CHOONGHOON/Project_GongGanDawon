// W_Dawon_HOM_MYP_DSH_020000 — 회원 홈 (WEB 일반 사용자)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_MYP_DSH_020000 (회원 홈).md · 2027-01-01 작성 (D-65)
// 공간톡 요약(오늘 일정·안 읽은 대화·받은 요청), 플랫폼 바로가기, 대상별 공지. 공간다원 홈에서 로그인하면 이 화면으로 옵니다.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconCalendarEvent, IconMessageCircle, IconUserPlus } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import HomeNotices from '../../../components/common/HomeNotices.jsx';
import LoginRequired from '../../../components/common/LoginRequired.jsx';
import { PlatformMark } from '../../../components/common/PlatformMark.jsx';
import { CALENDAR_PATH, CHAT_PATH, FRIEND_PATH, INVITE_INBOX_PATH, PLATFORM_DETAIL_PATH, STAFF_HOME_PATH } from '../../../router/paths.js';
import { getSocket } from '../../../socket/socketClient.js';
import { getMemberHome } from '../../../api/W_Dawon_HOM_MYP_DSH_020000.api.js';
import styles from './W_Dawon_HOM_MYP_DSH_020000.module.css';

const EVENTS = ['notice:new', 'room:updated', 'room:created', 'task:changed', 'friend:requested', 'friend:accepted', 'friend:removed', 'friend:changed', 'group:changed', 'connect'];

function Summary({ to, Icon, title, value, unit, caption, strong }) {
  return (
    <Link to={to} className={styles.summary}>
      <span className={styles.summaryTitle}><Icon size={20} stroke={1.75} className={styles.icon} aria-hidden="true" />{title}</span>
      <span className={`${styles.number} ${strong ? styles.strong : ''}`}>{value}<small>{unit}</small></span>
      <span className={styles.caption}>{caption}</span>
    </Link>
  );
}

function Page() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async (signal) => {
    try {
      setData(await getMemberHome({ signal }));
      setError('');
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message || '정보를 불러오지 못했습니다.');
    }
  }, []);
  // 새 소식이 오면 1초 모았다가 한 번만 다시 읽음, 탭으로 돌아와도 갱신
  useEffect(() => {
    const ac = new AbortController();
    let timer;
    const soon = () => { clearTimeout(timer); timer = setTimeout(() => load(ac.signal), 1000); };
    const onVisible = () => { if (document.visibilityState === 'visible') soon(); };
    load(ac.signal);
    const s = getSocket();
    EVENTS.forEach((e) => s.on(e, soon));
    document.addEventListener('visibilitychange', onVisible);
    return () => { ac.abort(); clearTimeout(timer); EVENTS.forEach((e) => s.off(e, soon)); document.removeEventListener('visibilitychange', onVisible); };
  }, [load]);

  if (!data) return error ? <p className={styles.error} role="alert">{error}</p> : <p className={styles.caption}>불러오는 중입니다</p>;
  const { user, summary: s, platforms, notices } = data;
  const reqCnt = s.friendReqCnt + s.joinReqCnt;
  return (
    <div className={styles.page}>
      <div className={styles.hello}>
        <h1>{user.nickNm ?? user.userNm}님, 반가워요</h1>
        <span className={styles.chip}>{user.userTypeNm}</span>
        {user.userTypeCd === 'STAFF' && <Link to={STAFF_HOME_PATH} className={styles.link}>직원 전용 홈으로</Link>}
      </div>
      {error && <p className={styles.error} role="alert">{error} (이전 값을 보여 줍니다)</p>}
      <section className={styles.summaryGrid} aria-label="공간톡 요약">
        <Summary to={CALENDAR_PATH} Icon={IconCalendarEvent} title="오늘 내 일정" value={s.todayTaskCnt} unit="건" caption={s.todayTaskCnt ? `내가 완료한 일정 ${s.todayDoneCnt}건` : '오늘은 일정이 없어요'} />
        <Summary to={CHAT_PATH} Icon={IconMessageCircle} title="안 읽은 대화방" value={s.unreadRoomCnt} unit="개" strong={s.unreadRoomCnt > 0} caption={s.unreadRoomCnt ? '새 메시지가 있어요' : '모두 읽었어요'} />
        <Summary to={s.friendReqCnt || !s.joinReqCnt ? FRIEND_PATH : INVITE_INBOX_PATH} Icon={IconUserPlus} title="받은 요청" value={reqCnt} unit="건" strong={reqCnt > 0} caption={`친구 ${s.friendReqCnt} · 그룹 ${s.joinReqCnt}`} />
      </section>
      <section className={styles.section} aria-labelledby="myp-notice">
        <h2 id="myp-notice">공지</h2>
        <Card>{notices.length ? <HomeNotices notices={notices} showTarget /> : <p className={styles.caption}>등록된 공지가 없습니다.</p>}</Card>
      </section>
      <section className={styles.section} aria-labelledby="myp-platform">
        <h2 id="myp-platform">공간다원 플랫폼</h2>
        {platforms.length ? (
          <div className={styles.platformGrid}>
            {platforms.map((p) => (
              <Card key={p.platformId} className={styles.platform}>
                <div className={styles.mark}><PlatformMark platform={p} /></div>
                <h3>{p.platformNm}</h3>
                <p className={styles.caption}>{p.summaryCn}</p>
                <div className={styles.actions}>
                  <Link className={styles.link} to={`${PLATFORM_DETAIL_PATH}?platformId=${p.platformId}`} aria-label={`${p.platformNm} 자세히 보기`}>자세히 보기</Link>
                  {p.webUrl && <a className={styles.link} href={p.webUrl} target="_blank" rel="noopener noreferrer">웹으로 이용</a>}
                  {p.playStoreUrl && <a className={styles.link} href={p.playStoreUrl} target="_blank" rel="noopener noreferrer">앱 받기</a>}
                </div>
              </Card>
            ))}
          </div>
        ) : <Card><EmptyState symbol="noScreen" title="준비 중인 플랫폼입니다" /></Card>}
      </section>
    </div>
  );
}

export default function W_Dawon_HOM_MYP_DSH_020000() {
  return <LoginRequired><Page /></LoginRequired>;
}
