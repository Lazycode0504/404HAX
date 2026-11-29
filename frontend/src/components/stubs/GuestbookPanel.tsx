'use client';

export interface GuestbookPanelProps {
  onClose: () => void;
}

export function GuestbookPanel({ onClose }: GuestbookPanelProps) {
  return (
    <div style={{ border: '1px solid currentColor', padding: '1rem' }}>
      <p>GuestbookPanel (Member 2 Stub)</p>
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

export default GuestbookPanel;
