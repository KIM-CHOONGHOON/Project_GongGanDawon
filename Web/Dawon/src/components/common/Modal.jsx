// 모달 — 공통 인프라 (DESIGN_SYSTEM.md §5.1·§7.1)
// 왼쪽 위에 공간다원 로고 전체(24px, 링크 없음)를 항상 표시하고, 제목은 로고 오른쪽에 둡니다.
// Esc·딤 클릭으로 닫히며, 열려 있는 동안 본문 스크롤을 막습니다.
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconX } from '@tabler/icons-react';
import BrandLogo from './BrandLogo.jsx';
import styles from './Modal.module.css';

// 열린 순서대로 쌓아 둡니다 — 창 위에 창을 열었을 때 Esc 는 맨 위 창만 닫습니다 (2027-01-01, D-61)
const openStack = [];

export default function Modal({ open, title, onClose, children, footer, width = 480, closeOnDim = true }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  // 화면이 onClose를 매번 새로 만들어도 효과가 다시 돌지 않게 ref로 보관 (입력 중 포커스가 빠지는 문제 방지)
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const me = {};
    openStack.push(me);
    const onKey = (e) => { if (e.key === 'Escape' && openStack.at(-1) === me) onCloseRef.current?.(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      openStack.splice(openStack.indexOf(me), 1);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className={styles.dim} onMouseDown={(e) => { if (closeOnDim && e.target === e.currentTarget) onClose?.(); }}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        style={{ width }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
      >
        <div className={styles.head}>
          <BrandLogo size="modal" />
          {title && <h2 id={titleId} className={styles.title}>{title}</h2>}
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <IconX size={20} stroke={1.75} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
