// W_Dawon_HOM_PLT_DTL_010100 — 플랫폼 상세 (WEB 일반 사용자, 공개)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_DTL_010100 (플랫폼 상세).md · 2027-01-01 작성 (D-65)
// 설명·앱 받기(QR·링크)·영상·다른 플랫폼. 문자 받기는 켜져 있을 때 공간다원 홈의 문자 받기로 연결합니다.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { IconBrandGooglePlay, IconWorld } from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import { PlatformMark, PlatformQr } from '../../../components/common/PlatformMark.jsx';
import VideoBox from '../../../components/common/VideoBox.jsx';
import { HOME_PATH, PLATFORM_DETAIL_PATH } from '../../../router/paths.js';
import { getPlatform } from '../../../api/W_Dawon_HOM_PLT_DTL_010100.api.js';
import styles from './W_Dawon_HOM_PLT_DTL_010100.module.css';

export default function W_Dawon_HOM_PLT_DTL_010100() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const platformId = params.get('platformId') ?? '';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const ac = new AbortController();
    setError('');
    getPlatform(platformId, { signal: ac.signal })
      .then((d) => { setData(d); window.scrollTo(0, 0); })
      .catch((e) => { if (e.name !== 'AbortError') { setData(null); setError(e.message || '정보를 불러오지 못했습니다.'); } });
    return () => ac.abort();
  }, [platformId]);

  if (error) return <EmptyState symbol="noScreen" title={error} action={<Button onClick={() => navigate(HOME_PATH)}>공간다원 홈으로</Button>} />;
  if (!data) return <p className={styles.caption} aria-busy="true">불러오는 중입니다</p>;
  const { platform: p, videos, others, smsEnabledYn } = data;
  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <Card className={styles.intro}>
          <div className={styles.head}>
            <PlatformMark key={p.platformId} platform={p} size="lg" />
            <div>
              <h1>{p.platformNm}</h1>
              <p className={styles.caption}>{p.summaryCn}</p>
            </div>
          </div>
          <p className={styles.desc}>{p.descCn}</p>
          <div className={styles.actions}>
            {p.playStoreUrl && <a className={styles.primary} href={p.playStoreUrl} target="_blank" rel="noopener noreferrer"><IconBrandGooglePlay size={20} aria-hidden="true" />Google Play에서 받기</a>}
            {p.webUrl && <a className={styles.secondary} href={p.webUrl} target="_blank" rel="noopener noreferrer"><IconWorld size={20} aria-hidden="true" />웹으로 이용</a>}
            {p.playStoreUrl && smsEnabledYn === 'Y' && <Link className={styles.secondary} to={`${HOME_PATH}?platformId=${p.platformId}#app-download`}>앱 링크를 문자로 받기</Link>}
          </div>
        </Card>
        {(p.playStoreUrl || p.qrYn === 'Y') && (
          <Card className={styles.qr}>
            <PlatformQr key={p.platformId} platform={p} />
            <p className={styles.caption}>휴대폰 카메라로 QR을 찍어 앱을 받으세요</p>
          </Card>
        )}
      </div>
      <section className={styles.section} aria-labelledby="dtl-video">
        <h2 id="dtl-video">소개 영상</h2>
        {videos.length ? <VideoBox key={p.platformId} videos={videos} /> : <Card><EmptyState symbol="noScreen" title="준비 중인 영상입니다" /></Card>}
      </section>
      {others.length > 0 && (
        <section className={styles.section} aria-labelledby="dtl-others">
          <h2 id="dtl-others">다른 플랫폼</h2>
          <div className={styles.chips}>{others.map((o) => <Link key={o.platformId} className={styles.chip} to={`${PLATFORM_DETAIL_PATH}?platformId=${o.platformId}`}>{o.platformNm}</Link>)}</div>
        </section>
      )}
    </div>
  );
}
