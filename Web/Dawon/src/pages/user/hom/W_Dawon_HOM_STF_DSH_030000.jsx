// W_Dawon_HOM_STF_DSH_030000 — 직원 전용 홈 (WEB 직원 전용 영역, PGM_AREA_CD = STAFF)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_STF_DSH_030000 (직원 전용 홈).md
// 사이드바·상단 바·로고는 공통 레이아웃(WebAdminLayout)이 그립니다. 이 화면은 본문만 그립니다.
// KPI 4장 · 바로가기(메뉴 데이터 layouts/staffMenu.js) · 직원 공지. 화면이 보일 때 60초마다 다시 읽습니다.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconPin } from '@tabler/icons-react';
import Card from '../../../components/common/Card.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { useAuth } from '../../../router/useAuth.js';
import { API_CODE } from '../../../api/http.js';
import { getStaffHome } from '../../../api/W_Dawon_HOM_STF_DSH_030000.api.js';
import { visibleMenu } from '../../../layouts/staffMenu.js';
import styles from './W_Dawon_HOM_STF_DSH_030000.module.css';

const POLL_MS = 60 * 1000;
const USER_TYPE_LABEL = { GENERAL: '일반 회원', STAFF: '직원', PLATFORM_PARTNER: '플랫폼 거래처' };
const PGM_AUTH_PATH = '/web/admin/dawon/sys/pgm/mng/510000'; // W_Dawon_SYS_PGM_MNG_510000

const fmt = (n) => Number(n ?? 0).toLocaleString('ko-KR');

function KpiCard({ bar, title, children }) {
  return (
    <Card className={styles.kpi}>
      <span className={[styles.kpiBar, styles[bar]].join(' ')} aria-hidden="true" />
      <p className={styles.kpiTitle}>{title}</p>
      {children}
    </Card>
  );
}

function SmsChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.sentCnt + d.failedCnt + d.blockedCnt));
  return (
    <div className={styles.chart} role="img" aria-label="최근 7일 앱 링크 문자 건수">
      {days.map((d) => {
        const total = d.sentCnt + d.failedCnt + d.blockedCnt;
        return (
          <div key={d.dt} className={styles.chartCol} title={`${d.dt} 발송 ${d.sentCnt} · 실패 ${d.failedCnt} · 차단 ${d.blockedCnt}`}>
            <div className={styles.chartTrack}>
              <span className={styles.segBlocked} style={{ height: `${(d.blockedCnt / max) * 100}%` }} />
              <span className={styles.segFailed} style={{ height: `${(d.failedCnt / max) * 100}%` }} />
              <span className={styles.segSent} style={{ height: `${(d.sentCnt / max) * 100}%` }} />
            </div>
            <span className={styles.chartLabel}>{total ? fmt(total) : ''}</span>
            <span className={styles.chartLabel}>{d.dt.slice(8)}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function W_Dawon_HOM_STF_DSH_030000() {
  const { user, pgmAuth } = useAuth();
  const isAdmin = user?.userRoleCd === 'ADMIN';
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async (signal) => {
    try {
      const res = await getStaffHome({}, { signal });
      setData(res);
      setError(null);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError(err);
    }
  }, []);

  // 처음 1번 + 화면이 보일 때 60초 폴링, 다시 보이면 바로 갱신 (MD §1 동작 규칙)
  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load(ctrl.signal);
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') load(ctrl.signal);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      ctrl.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  if (error?.code === API_CODE.FORBIDDEN) {
    return <EmptyState symbol="noWay" title="공간다원 직원만 볼 수 있는 화면입니다" description={error.message} />;
  }
  if (!data) {
    return error
      ? <p className={styles.errorText} role="alert">{error.message}</p>
      : <p className={styles.loading}>불러오는 중입니다</p>;
  }

  const { members, sms, keys, unassignedPgmCnt, notices, serverDt } = data;
  const sum7 = sms.days.reduce(
    (a, d) => ({ sent: a.sent + d.sentCnt, failed: a.failed + d.failedCnt, blocked: a.blocked + d.blockedCnt }),
    { sent: 0, failed: 0, blocked: 0 },
  );
  const memberTotal = members.byType.reduce((n, t) => n + t.cnt, 0);
  const shortcuts = visibleMenu(user, pgmAuth).filter((c) => c.id !== 'dashboard');
  const canOpenPgmAuth = isAdmin && pgmAuth?.includes('W_Dawon_SYS_PGM_MNG_510000');

  return (
    <div className={styles.page}>
      {error && <p className={styles.errorText} role="alert">{error.message} (이전 값을 보여 줍니다)</p>}

      {/* 1. KPI 4장 */}
      <section className={styles.kpiGrid} aria-label="운영 지표">
        <KpiCard bar="barText" title="회원 현황">
          <p className={styles.kpiNumber}>{fmt(memberTotal)}</p>
          <ul className={styles.kpiList}>
            {members.byType.map((t) => (
              <li key={t.userTypeCd}><span>{USER_TYPE_LABEL[t.userTypeCd] ?? t.userTypeCd}</span><span>{fmt(t.cnt)}</span></li>
            ))}
          </ul>
          <p className={styles.kpiCaption}>오늘 가입 {fmt(members.todayJoinCnt)}</p>
        </KpiCard>

        <KpiCard bar="barPrimary" title="앱 링크 문자 (최근 7일)">
          <p className={styles.kpiNumber}>{fmt(sum7.sent + sum7.failed + sum7.blocked)}</p>
          <p className={styles.kpiCaption}>
            <span className={styles.success}>발송 {fmt(sum7.sent)}</span> · <span className={styles.primary}>실패 {fmt(sum7.failed)}</span> · <span className={styles.alert}>차단 {fmt(sum7.blocked)}</span>
          </p>
          <SmsChart days={sms.days} />
        </KpiCard>

        <KpiCard bar="barAlert" title="만료 임박 키">
          <p className={[styles.kpiNumber, keys.expire7Cnt || keys.expiredCnt ? styles.alert : ''].join(' ')}>
            {fmt(keys.expire7Cnt + keys.expiredCnt)}
          </p>
          <ul className={styles.kpiList}>
            <li><span>30일 이내</span><span className={styles.primary}>{fmt(keys.expire30Cnt)}</span></li>
            <li><span>7일 이내</span><span className={styles.alert}>{fmt(keys.expire7Cnt)}</span></li>
            <li><span>만료</span><span className={styles.alert}>{fmt(keys.expiredCnt)}</span></li>
          </ul>
          <p className={styles.kpiCaption}>키 값은 보여 주지 않고 건수만 셉니다</p>
        </KpiCard>

        <KpiCard bar="barText" title="권한 미지정 화면">
          <p className={styles.kpiNumber}>{fmt(unassignedPgmCnt)}</p>
          {canOpenPgmAuth
            ? <Link to={PGM_AUTH_PATH} className={styles.textLink}>화면 권한 관리로 이동</Link>
            : <p className={styles.kpiCaption}>회원 구분별 권한이 없는 화면</p>}
        </KpiCard>
      </section>

      {/* 2. 바로가기 — 사이드바와 같은 메뉴 데이터 */}
      <section className={styles.section} aria-labelledby="stf-shortcut">
        <h2 id="stf-shortcut" className={styles.h2}>바로가기</h2>
        {shortcuts.length ? (
          <div className={styles.shortcutGrid}>
            {shortcuts.map((cat) => {
              const { Icon } = cat;
              return (
                <Card key={cat.id} className={styles.shortcut}>
                  <p className={styles.shortcutTitle}>
                    <Icon size={20} stroke={1.75} className={styles.primary} aria-hidden="true" />
                    {cat.label}
                  </p>
                  <div className={styles.chips}>
                    {cat.groups.map((g) => (
                      <Link key={g.label} to={g.items[0].path} className={styles.chip}>{g.label}</Link>
                    ))}
                  </div>
                  <p className={styles.kpiCaption}>{cat.screenCnt}개 화면</p>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card><p className={styles.body}>관리 메뉴는 관리자 권한이 있는 직원만 볼 수 있습니다.</p></Card>
        )}
      </section>

      {/* 3. 직원 공지 */}
      <section className={styles.section} aria-labelledby="stf-notice">
        <h2 id="stf-notice" className={styles.h2}>직원 공지</h2>
        <Card>
          {notices.length ? (
            <ul className={styles.noticeList}>
              {notices.map((n) => (
                <li key={n.homNoticeId} className={styles.noticeRow}>
                  {n.pinYn === 'Y' && <IconPin size={16} className={styles.primary} aria-label="고정 공지" />}
                  <span className={styles.noticeTitle}>{n.noticeTitle}</span>
                  <span className={styles.kpiCaption}>{String(n.postStartDt).slice(0, 10)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="등록된 직원 공지가 없습니다" />
          )}
        </Card>
      </section>

      <p className={styles.refreshed}>60초마다 자동 갱신 · 마지막 갱신 {String(serverDt).slice(11, 16)}</p>
    </div>
  );
}
