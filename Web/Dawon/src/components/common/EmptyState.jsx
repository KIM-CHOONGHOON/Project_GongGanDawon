// 빈 상태·안내 — 공통 인프라 (DESIGN_SYSTEM.md §5 공간톡 심볼, D-29)
// 공간톡 심볼은 표정이 하나인 이미지입니다. 상태는 문구·색·아이콘으로 구분하고 심볼은 바꾸지 않습니다.
// mascot 속성은 예전 화면 호환용으로 받기만 하고 쓰지 않습니다.
import styles from './EmptyState.module.css';

const SYMBOL_SRC = '/brand/gonggantalk-symbol.png';

// eslint-disable-next-line no-unused-vars
export default function EmptyState({ mascot, title, description, action }) {
  return (
    <div className={styles.wrap}>
      <img className={styles.mascot} src={SYMBOL_SRC} alt="공간톡 심볼" width={96} height={96} />
      {title && <p className={styles.title}>{title}</p>}
      {description && <p className={styles.desc}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
