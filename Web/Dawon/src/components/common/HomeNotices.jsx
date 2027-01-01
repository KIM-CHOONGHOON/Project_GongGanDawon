// 홈페이지 공지 목록 — 공통 인프라 (2027-01-01, D-65). 공간다원 홈·회원 홈·직원 전용 홈이 함께 씁니다.
// 제목을 누르면 내용이 펼쳐집니다. 내용은 글자와 줄바꿈만 보여 줍니다(HTML 로 해석하지 않음).
import { useId, useState } from 'react';
import { IconChevronDown, IconPin } from '@tabler/icons-react';
import styles from './HomeNotices.module.css';

export default function HomeNotices({ notices, showTarget = false }) {
  const [openId, setOpenId] = useState(null);
  const baseId = useId();
  return (
    <ul className={styles.list}>
      {notices.map((n) => {
        const open = openId === n.homNoticeId;
        const bodyId = `${baseId}-${n.homNoticeId}`;
        return (
          <li key={n.homNoticeId}>
            <button type="button" className={styles.row} aria-expanded={open} aria-controls={bodyId} onClick={() => setOpenId(open ? null : n.homNoticeId)}>
              {n.pinYn === 'Y' && <IconPin className={styles.pin} size={16} aria-label="고정 공지" />}
              {showTarget && n.noticeTargetCd !== 'ALL' && <span className={styles.chip}>{n.noticeTargetNm}</span>}
              <span className={styles.title}>{n.noticeTitle}</span>
              <span className={styles.date}>{String(n.postStartDt || '').slice(0, 10)}</span>
              <IconChevronDown className={open ? styles.up : styles.down} size={18} aria-hidden="true" />
            </button>
            {open && <p id={bodyId} className={styles.body}>{n.noticeCn}</p>}
          </li>
        );
      })}
    </ul>
  );
}
