// 버튼 — 공통 인프라 (DESIGN_SYSTEM.md §3)
// variant: primary(기본) | secondary(보조) | danger(위험) | text(텍스트)
import styles from './Button.module.css';

export default function Button({ variant = 'primary', size = 'md', type = 'button', className = '', ...rest }) {
  const cls = [styles.button, styles[variant], size === 'sm' ? styles.sm : '', className].filter(Boolean).join(' ');
  return <button type={type} className={cls} {...rest} />;
}
