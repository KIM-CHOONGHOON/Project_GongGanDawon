// 카드 — 공통 인프라 (DESIGN_SYSTEM.md §3: 흰 배경, 1px 테두리, 모서리 16, 여백 16)
import styles from './Card.module.css';

export default function Card({ as: Tag = 'div', className = '', ...rest }) {
  return <Tag className={[styles.card, className].filter(Boolean).join(' ')} {...rest} />;
}
