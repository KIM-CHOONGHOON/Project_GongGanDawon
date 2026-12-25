// W_Dawon_HOM_PLT_LST_010000 — 공간다원 홈 (WEB 일반 사용자, 공개 화면)
// 거래별 MD: docs/Web/Dawon/W_Dawon_HOM_PLT_LST_010000 (공간다원 홈).md
// 시안: docs/PROMPT_TEMPLATES.md §4.1 · 디자인: DESIGN_SYSTEM.md §8
// 헤더·로고·푸터는 WebUserLayout 이 그립니다. 이 화면은 본문만 그립니다.
// 플랫폼·영상·공지는 모두 API 데이터 행을 반복해 그립니다(플랫폼이 늘어도 구조 불변).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  IconApps,
  IconBrandGooglePlay,
  IconBus,
  IconCalendarEvent,
  IconChevronLeft,
  IconChevronRight,
  IconFlower,
  IconMessage,
  IconPalette,
  IconPin,
  IconPlayerPlayFilled,
  IconSpray,
  IconWorld,
} from '@tabler/icons-react';
import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Chip from '../../../components/common/Chip.jsx';
import EmptyState from '../../../components/common/EmptyState.jsx';
import Turnstile, { isTurnstileConfigured } from '../../../components/common/Turnstile.jsx';
import { API_CODE } from '../../../api/http.js';
import {
  fetchHome,
  logoImageUrl,
  qrImageUrl,
  requestAppLinkSms,
} from '../../../api/W_Dawon_HOM_PLT_LST_010000.api.js';
import styles from './W_Dawon_HOM_PLT_LST_010000.module.css';

// DB 아이콘 이름(Tabler 웹폰트 형식) → 아이콘 컴포넌트. 없는 이름은 기본 아이콘(IconApps)
const ICON_MAP = {
  'ti-flower': IconFlower,
  'ti-spray': IconSpray,
  'ti-bus': IconBus,
  'ti-palette': IconPalette,
  'ti-calendar-event': IconCalendarEvent,
};

const ALL = 'ALL';
const MOBILE_RE = /^010\d{8}$/;

function formatDuration(sec) {
  const n = Number(sec);
  if (!Number.isFinite(n) || n <= 0) return '';
  const m = Math.floor(n / 60);
  const s = String(n % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** 플랫폼 표시: 로고 저장 파일이 있으면 로고, 없으면 Tabler 아이콘 (D-28) */
function PlatformMark({ platform, size = 'md' }) {
  const [logoFailed, setLogoFailed] = useState(false);
  if (platform.logoYn === 'Y' && !logoFailed) {
    return (
      <img
        className={size === 'sm' ? styles.logoSm : styles.logo}
        src={logoImageUrl(platform.platformId)}
        alt={`${platform.platformNm} 로고`}
        loading="lazy"
        onError={() => setLogoFailed(true)}
      />
    );
  }
  const Icon = ICON_MAP[platform.iconNm] || IconApps;
  return <Icon className={styles.icon} size={size === 'sm' ? 20 : 32} stroke={1.75} aria-hidden="true" />;
}

/** Google Play QR: 저장 파일 우선, 없으면 Google Play 주소로 생성 (D-27) */
function PlatformQr({ platform }) {
  const [imgFailed, setImgFailed] = useState(false);
  if (!platform) return <div className={styles.qrEmpty}>앱 준비 중</div>;
  if (platform.qrYn === 'Y' && !imgFailed) {
    return (
      <img
        className={styles.qrImage}
        src={qrImageUrl(platform.platformId)}
        alt={`${platform.platformNm} 앱 설치 QR 코드`}
        onError={() => setImgFailed(true)}
      />
    );
  }
  if (platform.playStoreUrl) {
    return (
      <QRCodeSVG
        className={styles.qrSvg}
        value={platform.playStoreUrl}
        size={160}
        level="M"
        role="img"
        aria-label={`${platform.platformNm} 앱 설치 QR 코드`}
      />
    );
  }
  return <div className={styles.qrEmpty}>앱 준비 중</div>;
}

/** 앱 링크를 문자로 받기 바 — 발송이 꺼져 있으면(smsEnabledYn = 'N') 비활성으로 표시 (A안)
 *  플랫폼 선택은 오른쪽 QR 카드와 함께 씁니다. */
function SmsBar({ platforms, selected, onSelect, enabled, onDisabled }) {
  const [mobile, setMobile] = useState('');
  const [agree, setAgree] = useState(false);
  const [botToken, setBotToken] = useState(null);
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null); // { type: 'error' | 'success', text }

  const hasApp = Boolean(selected?.playStoreUrl);
  const canSend = enabled && hasApp && !sending;

  async function handleSubmit(e) {
    e.preventDefault();
    setResult(null);
    if (!canSend) return;
    const digits = mobile.replace(/[^0-9]/g, '');
    if (!MOBILE_RE.test(digits)) return setResult({ type: 'error', text: '010으로 시작하는 휴대전화 번호 11자리를 입력해 주세요.' });
    if (!agree) return setResult({ type: 'error', text: '문자 수신에 동의해 주세요.' });
    if (!isTurnstileConfigured) return setResult({ type: 'error', text: '봇 확인이 준비 중이라 지금은 보낼 수 없습니다.' });
    if (!botToken) return setResult({ type: 'error', text: '봇 확인을 완료해 주세요.' });

    setSending(true);
    try {
      const data = await requestAppLinkSms({ platformId: selected.platformId, mobile: digits, agreeYn: 'Y', botToken });
      if (data?.sendStsCd === 'SENT') {
        setResult({ type: 'success', text: '앱 링크를 문자로 보냈습니다.' });
        setMobile('');
        setAgree(false);
      } else {
        setResult({ type: 'error', text: '문자를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.' });
      }
    } catch (err) {
      if (err?.code === API_CODE.CONFLICT && err.detailCd === 'SMS_DISABLED') {
        onDisabled();
        return;
      }
      setResult({ type: 'error', text: err?.message || '문자를 보내지 못했습니다.' });
    } finally {
      setSending(false);
      // Turnstile 토큰은 한 번만 쓸 수 있어 위젯을 다시 그립니다
      setBotToken(null);
      setTurnstileKey((k) => k + 1);
    }
  }

  let guide = '입력한 번호는 저장하지 않습니다.';
  if (!enabled) guide = '문자 받기는 준비 중입니다. QR을 찍어 앱을 받으세요.';
  else if (!hasApp) guide = '이 플랫폼은 앱을 준비 중입니다.';

  return (
    <div className={styles.smsWrap}>
      <Card as="form" className={styles.smsCard} onSubmit={handleSubmit} noValidate aria-labelledby="sms-title">
        <div className={styles.smsLabel}>
          <IconMessage className={styles.icon} size={22} stroke={1.75} aria-hidden="true" />
          <h2 id="sms-title" className={styles.smsTitle}>앱 링크 문자 받기</h2>
        </div>
        <label className={styles.srOnly} htmlFor="sms-platform">플랫폼</label>
        <select
          id="sms-platform"
          className={`${styles.select} ${styles.smsSelect}`}
          value={selected?.platformId || ''}
          onChange={(e) => {
            setResult(null);
            onSelect(e.target.value);
          }}
        >
          {platforms.map((p) => (
            <option key={p.platformId} value={p.platformId}>{p.platformNm}</option>
          ))}
        </select>
        <label className={styles.srOnly} htmlFor="sms-mobile">본인 휴대전화 번호</label>
        <input
          id="sms-mobile"
          className={styles.input}
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          maxLength={13}
          placeholder="본인 휴대전화 번호"
          value={mobile}
          disabled={!enabled}
          onChange={(e) => setMobile(e.target.value)}
        />
        <label className={enabled ? styles.agree : `${styles.agree} ${styles.agreeDisabled}`}>
          <input type="checkbox" checked={agree} disabled={!enabled} onChange={(e) => setAgree(e.target.checked)} />
          수신 동의
        </label>
        <Button type="submit" disabled={!canSend}>
          {sending ? '보내는 중' : '받기'}
        </Button>
      </Card>
      <div className={styles.smsGuide}>
        <p className={styles.caption}>{guide}</p>
        {enabled && isTurnstileConfigured && <Turnstile key={turnstileKey} action="hom_sms" onToken={setBotToken} />}
      </div>
      {result && (
        <p className={result.type === 'error' ? styles.errorText : styles.successText} role="status">
          {result.text}
        </p>
      )}
    </div>
  );
}

/** 영상 영역 — 플랫폼 칩 + 플레이어 + 목록 */
function VideoSection({ platforms, videos, filterId, onFilter }) {
  const chipsRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);
  const [playerOn, setPlayerOn] = useState(false);

  const filtered = useMemo(
    () => (filterId === ALL ? videos : videos.filter((v) => v.platformId === filterId)),
    [videos, filterId],
  );
  const current = filtered.find((v) => v.videoId === playingId) || filtered[0] || null;

  useEffect(() => {
    setPlayerOn(false);
  }, [filterId]);

  function scrollChips(dir) {
    chipsRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });
  }

  function play(video) {
    setPlayingId(video.videoId);
    setPlayerOn(true);
  }

  return (
    <section id="videos" className={styles.section} aria-labelledby="videos-title">
      <div className={styles.sectionHead}>
        <h2 id="videos-title" className={styles.h2}>영상으로 보는 공간다원</h2>
        <p className={styles.caption}>플랫폼을 고르면 해당 영상만 보여요</p>
      </div>

      <div className={styles.chipRow}>
        <button type="button" className={styles.arrow} onClick={() => scrollChips(-1)} aria-label="플랫폼 칩 왼쪽으로">
          <IconChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className={styles.chips} ref={chipsRef}>
          <Chip selected={filterId === ALL} onClick={() => onFilter(ALL)}>전체</Chip>
          {platforms.map((p) => (
            <Chip key={p.platformId} selected={filterId === p.platformId} onClick={() => onFilter(p.platformId)}>
              {p.platformNm}
            </Chip>
          ))}
        </div>
        <button type="button" className={styles.arrow} onClick={() => scrollChips(1)} aria-label="플랫폼 칩 오른쪽으로">
          <IconChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      {filtered.length === 0 ? (
        <Card className={styles.videoEmpty}>
          <EmptyState symbol="noScreen" title="준비 중인 영상입니다" />
        </Card>
      ) : (
        <div className={styles.videoGrid}>
          <Card className={styles.playerCard}>
            <div className={styles.player}>
              {playerOn && current ? (
                <iframe
                  className={styles.iframe}
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(current.youtubeVideoId)}?autoplay=1&rel=0`}
                  title={current.videoTitle}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <button
                  type="button"
                  className={styles.playButton}
                  onClick={() => current && play(current)}
                  aria-label={`${current?.videoTitle || '영상'} 재생`}
                >
                  <IconPlayerPlayFilled size={56} aria-hidden="true" />
                </button>
              )}
            </div>
            {current && (
              <div className={styles.playerInfo}>
                <p className={styles.bodyStrong}>{current.videoTitle}</p>
                <p className={styles.caption}>
                  {current.platformNm}
                  {formatDuration(current.durationSec) && ` · ${formatDuration(current.durationSec)}`}
                </p>
              </div>
            )}
          </Card>

          <Card className={styles.listCard}>
            <ul className={styles.videoList}>
              {filtered.map((v) => {
                const active = current && v.videoId === current.videoId;
                return (
                  <li key={v.videoId}>
                    <button
                      type="button"
                      className={active ? `${styles.videoRow} ${styles.videoRowActive}` : styles.videoRow}
                      onClick={() => play(v)}
                      aria-current={active ? 'true' : undefined}
                    >
                      <img
                        className={styles.thumb}
                        src={`https://i.ytimg.com/vi/${encodeURIComponent(v.youtubeVideoId)}/mqdefault.jpg`}
                        alt=""
                        loading="lazy"
                      />
                      <span className={styles.videoText}>
                        <span className={styles.videoTitle}>{v.videoTitle}</span>
                        <span className={styles.caption}>
                          {v.platformNm}
                          {formatDuration(v.durationSec) && ` · ${formatDuration(v.durationSec)}`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      )}
    </section>
  );
}

export default function W_Dawon_HOM_PLT_LST_010000() {
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedId, setSelectedId] = useState(null); // 상단 문자 받기·QR 카드에서 함께 쓰는 플랫폼
  const [videoFilter, setVideoFilter] = useState(ALL);
  const [smsHidden, setSmsHidden] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    fetchHome({ signal: controller.signal })
      .then((result) => {
        setData(result);
        const first = result.platforms.find((p) => p.qrYn === 'Y' || p.playStoreUrl) || result.platforms[0];
        setSelectedId((prev) => prev || first?.platformId || null);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setLoadError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  // 헤더 메뉴(#platforms·#videos·#app-download·#about) 로 들어오면 해당 영역으로 이동
  useEffect(() => {
    if (loading || !location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    requestAnimationFrame(() => scrollToId(id));
  }, [location.hash, loading]);

  const platforms = useMemo(() => data?.platforms ?? [], [data]);
  const selected = platforms.find((p) => p.platformId === selectedId) || null;
  const smsEnabled = data?.smsEnabledYn === 'Y' && !smsHidden;

  const showVideos = useCallback((platformId) => {
    setVideoFilter(platformId);
    scrollToId('videos');
  }, []);

  if (loading && !data) {
    return <p className={styles.loading} aria-busy="true">불러오는 중…</p>;
  }
  if (loadError && !data) {
    return (
      <EmptyState
        mascot="sad"
        title="정보를 불러오지 못했습니다"
        description={loadError.message}
        action={<Button onClick={() => setReloadKey((k) => k + 1)}>다시 시도</Button>}
      />
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.srOnly}>공간다원 홈</h1>

      {/* 1. 앱 링크 문자 받기 + Google Play QR (헤더 "앱 다운로드" 위치) */}
      <section id="app-download" className={styles.top} aria-label="앱 받기">
        <SmsBar
          platforms={platforms}
          selected={selected}
          onSelect={setSelectedId}
          enabled={smsEnabled}
          onDisabled={() => setSmsHidden(true)}
        />
        <Card className={styles.qrCard}>
          <div className={styles.qrBox}>
            <PlatformQr key={selected?.platformId || 'none'} platform={selected} />
          </div>
          <p className={styles.caption}>
            {smsEnabled ? 'QR을 찍거나 문자로 링크 받기' : '휴대폰 카메라로 QR을 찍어 앱을 받으세요'}
          </p>
        </Card>
      </section>

      {/* 2. 영상 */}
      <VideoSection platforms={platforms} videos={data.videos} filterId={videoFilter} onFilter={setVideoFilter} />

      {/* 3. 플랫폼 설명 카드 */}
      <section id="platforms" className={styles.section} aria-labelledby="platforms-title">
        <div className={styles.sectionHead}>
          <h2 id="platforms-title" className={styles.h2}>공간다원 플랫폼</h2>
        </div>
        {platforms.length === 0 ? (
          <Card><EmptyState symbol="noScreen" title="준비 중인 플랫폼입니다" /></Card>
        ) : (
          <div className={styles.platformGrid}>
            {platforms.map((p) => (
              <Card key={p.platformId} as="article" className={styles.platformCard}>
                <div className={styles.markBox}><PlatformMark platform={p} /></div>
                <h3 className={styles.bodyStrong}>{p.platformNm}</h3>
                <p className={styles.caption}>{p.summaryCn}</p>
                <p className={styles.desc}>{p.descCn}</p>
                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.textButton}
                    onClick={() => showVideos(p.platformId)}
                    disabled={!p.videoCnt}
                  >
                    {p.videoCnt ? `영상 보기 (${p.videoCnt})` : '영상 준비 중'}
                  </button>
                  <span className={styles.badges}>
                    {p.webUrl && (
                      <a className={styles.badge} href={p.webUrl} target="_blank" rel="noopener noreferrer">
                        <IconWorld size={14} aria-hidden="true" />웹
                      </a>
                    )}
                    {p.playStoreUrl && (
                      <a className={styles.badge} href={p.playStoreUrl} target="_blank" rel="noopener noreferrer">
                        <IconBrandGooglePlay size={14} aria-hidden="true" />Google Play
                      </a>
                    )}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 4. 공지 (전체 대상, 최대 5건) */}
      {data.notices.length > 0 && (
        <section id="notices" className={styles.section} aria-labelledby="notices-title">
          <div className={styles.sectionHead}>
            <h2 id="notices-title" className={styles.h2}>공지</h2>
          </div>
          <Card>
            <ul className={styles.noticeList}>
              {data.notices.map((n) => (
                <li key={n.homNoticeId} className={styles.noticeRow}>
                  {n.pinYn === 'Y' && <IconPin className={styles.icon} size={16} aria-label="고정 공지" />}
                  <span className={styles.noticeTitle}>{n.noticeTitle}</span>
                  <span className={styles.caption}>{String(n.postStartDt || '').slice(0, 10)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
    </div>
  );
}
