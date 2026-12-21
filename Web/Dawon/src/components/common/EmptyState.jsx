// 빈 상태·안내 — 공통 인프라 (DESIGN_SYSTEM.md §5 미어캣 마스코트 표정)
// 마스코트 이미지가 아직 없어 원형 자리표시자로 표시합니다. 이미지가 정해지면 이 파일에서만 바꿉니다.
// mascot: watch(망보기) | alert(알리미어) | cheer(축하) | worry(걱정) | sad(시무룩)
import styles from './EmptyState.module.css';

const MASCOT_LABEL = {
  watch: '망보는 미어캣',
  alert: '손을 든 미어캣',
  cheer: '축하하는 미어캣',
  worry: '걱정하는 미어캣',
  sad: '시무룩한 미어캣',
};

export default function EmptyState({ mascot = 'watch', title, description, action }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.mascot} role="img" aria-label={MASCOT_LABEL[mascot] || MASCOT_LABEL.watch} />
      {title && <p className={styles.title}>{title}</p>}
      {description && <p className={styles.desc}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
