'use client';

export interface SecretFileModalProps {
  onClose: () => void;
}

export function SecretFileModal({ onClose }: SecretFileModalProps) {
  return (
    <div style={{ border: '1px solid currentColor', padding: '1rem' }}>
      <p>SecretFileModal (Member 2 Stub)</p>
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

export default SecretFileModal;
