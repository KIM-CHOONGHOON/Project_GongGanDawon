// 권한 칩 — 공통 인프라 (DESIGN_SYSTEM.md §7.2: 허용 #10B981 10% / 차단 #FF5A5F 10% / 미지정 #3D2B1F 10% + 60%)
import styles from './AuthChip.module.css';

const LABEL = { ALLOW: '허용', DENY: '차단', NONE: '미지정' };

export default function AuthChip({ value = 'NONE', label }) {
  const v = LABEL[value] ? value : 'NONE';
  return <span className={[styles.chip, styles[v]].join(' ')}>{label ?? LABEL[v]}</span>;
}
