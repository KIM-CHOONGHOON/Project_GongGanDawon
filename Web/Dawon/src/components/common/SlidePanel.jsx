// 슬라이드 패널 — 공통 인프라 (우측 480px, 모달과 같은 규격, 왼쪽 위 로고 24px, DESIGN_SYSTEM.md §7.1)
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconX } from '@tabler/icons-react';
import BrandLogo from './BrandLogo.jsx';
import styles from './SlidePanel.module.css';

export default function SlidePanel({ open, title, onClose, children, footer }) {
  const titleId = useId();
  // onClose가 매번 새로 만들어져도 Esc 처리기를 다시 등록하지 않도록 ref로 보관
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onCloseRef.current?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className={styles.dim} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <aside className={styles.panel} role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined}>
        <div className={styles.head}>
          <BrandLogo size="modal" />
          {title && <h2 id={titleId} className={styles.title}>{title}</h2>}
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <IconX size={20} stroke={1.75} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </aside>
    </div>,
    document.body,
  );
}
