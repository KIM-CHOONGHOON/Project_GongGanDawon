// 유튜브 영상 상자 — 공통 인프라 (2027-01-01, D-65). 왼쪽 플레이어 + 오른쪽 목록, 공간다원 홈과 플랫폼 상세가 함께 씁니다.
// 재생 버튼을 누르기 전에는 유튜브 플레이어를 불러오지 않습니다.
import { useState } from 'react';
import { IconPlayerPlayFilled } from '@tabler/icons-react';
import Card from './Card.jsx';
import styles from './VideoBox.module.css';

export function formatDuration(sec) {
  const n = Number(sec);
  if (!Number.isFinite(n) || n <= 0) return '';
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
}
const sub = (v) => [v.platformNm, formatDuration(v.durationSec)].filter(Boolean).join(' · ');

export default function VideoBox({ videos }) {
  const [playingId, setPlayingId] = useState(null);
  const current = videos.find((v) => v.videoId === playingId) || videos[0];
  const playerOn = Boolean(playingId);
  const play = (v) => setPlayingId(v.videoId);
  return (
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
              {sub(current)}
            </p>
          </div>
        )}
      </Card>

      <Card className={styles.listCard}>
        <ul className={styles.videoList}>
          {videos.map((v) => {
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
                      {sub(v)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
