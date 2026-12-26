import './ConfirmModal.css';

function ConfirmModal({
  isOpen,
  title,
  message,
  details = [],
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      className='confirm-modal-overlay'
      role='dialog'
      aria-modal='true'
      aria-labelledby='confirm-modal-title'
    >
      <div className='confirm-modal'>
        <h2 id='confirm-modal-title'>{title}</h2>
        <p className='confirm-modal-message'>{message}</p>

        {details.length > 0 && (
          <ul className='confirm-modal-details'>
            {details.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        )}

        <div className='confirm-modal-actions'>
          <button
            type='button'
            className='confirm-btn-cancel'
            onClick={onCancel}
            disabled={isProcessing}
          >
            {cancelLabel}
          </button>
          <button
            type='button'
            className='confirm-btn-danger'
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
