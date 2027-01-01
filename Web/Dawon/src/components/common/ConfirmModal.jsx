// 확인 창 — 공통 인프라 (2027-01-01, D-64). 되돌릴 수 없는 일은 danger 로 빨간 버튼을 씁니다.
import Button from './Button.jsx';
import Modal from './Modal.jsx';
import styles from './MemberArea.module.css';

export default function ConfirmModal({ open, title, children, confirmText, danger = true, busy, onConfirm, onClose }) {
  return (
    <Modal open={open} title={title} onClose={onClose}
      footer={(
        <>
          <Button variant="secondary" disabled={busy} onClick={onClose}>취소</Button>
          <Button variant={danger ? 'danger' : 'primary'} disabled={busy} onClick={onConfirm}>{confirmText}</Button>
        </>
      )}>
      <div className={styles.modalText}>{children}</div>
    </Modal>
  );
}
