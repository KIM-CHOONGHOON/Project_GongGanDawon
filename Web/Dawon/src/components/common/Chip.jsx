// 선택 칩 — 공통 인프라 (선택 시 #D99B52 배경 + 흰 글자, DESIGN_SYSTEM.md §4.4)
import styles from './Chip.module.css';

export default function Chip({ selected = false, className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={[styles.chip, selected ? styles.selected : '', className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
