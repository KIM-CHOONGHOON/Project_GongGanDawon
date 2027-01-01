// 업무 상태 칩 — 공통 인프라 (DESIGN_SYSTEM.md §4: 대기 시계 · 완료 체크 · 지연 모래시계 · 미완료 느낌표)
import { IconAlertTriangle, IconCheck, IconClock, IconHourglass } from '@tabler/icons-react';
import styles from './TaskStatusChip.module.css';

const STATUS = {
  PENDING: { nm: '대기', Icon: IconClock },
  DONE: { nm: '완료', Icon: IconCheck },
  DELAYED: { nm: '지연', Icon: IconHourglass },
  INCOMPLETE: { nm: '미완료', Icon: IconAlertTriangle },
};

export default function TaskStatusChip({ cd, label }) {
  const { nm, Icon } = STATUS[cd] ?? STATUS.PENDING;
  return <span className={`${styles.chip} ${styles[cd] ?? ''}`}><Icon size={14} stroke={2} aria-hidden="true" />{label ?? nm}</span>;
}
