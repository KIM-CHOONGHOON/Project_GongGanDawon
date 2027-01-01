// 사유 입력 모달 — 공통 인프라 (DESIGN_SYSTEM.md §7.2)
// 관리자 변경 작업의 사유 10~500자 필수. 글자 수 표시, 사유를 채우기 전에는 확인 버튼 비활성.
// 왼쪽 위 로고 24px 은 공통 Modal 이 그립니다.
import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import styles from './ReasonModal.module.css';

export const REASON_MIN = 10;
export const REASON_MAX = 500;

/**
 * open, title, description(변경 내용 요약), confirmLabel, danger(위험 버튼), loading, error,
 * onConfirm(reasonCn), onClose, children(사유 위에 넣을 추가 입력), placeholder(사유가 어디에 남는지 안내, 2027-01-01)
 */
export default function ReasonModal({
  open, title, description, confirmLabel = '확인', danger = false, loading = false, error = '',
  onConfirm, onClose, children, canConfirm = true, placeholder = '대상자에게 알림으로 전달됩니다',
}) {
  const [reason, setReason] = useState('');
  useEffect(() => { if (open) setReason(''); }, [open]);
  const len = reason.trim().length;
  const valid = len >= REASON_MIN && len <= REASON_MAX;

  return (
    <Modal
      open={open}
      title={title}
      onClose={loading ? undefined : onClose}
      closeOnDim={false}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>취소</Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={() => onConfirm?.(reason.trim())}
            disabled={!valid || !canConfirm || loading}
          >
            {loading ? '처리 중' : confirmLabel}
          </Button>
        </>
      )}
    >
      {description && <div className={styles.desc}>{description}</div>}
      {children}
      <label className={styles.label} htmlFor="reason-cn">변경 사유 (필수, {REASON_MIN}~{REASON_MAX}자)</label>
      <textarea
        id="reason-cn"
        className={styles.textarea}
        value={reason}
        maxLength={REASON_MAX}
        rows={4}
        onChange={(e) => setReason(e.target.value)}
        placeholder={placeholder}
      />
      <p className={[styles.count, len > 0 && !valid ? styles.bad : ''].join(' ')}>{len} / {REASON_MAX}</p>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </Modal>
  );
}
