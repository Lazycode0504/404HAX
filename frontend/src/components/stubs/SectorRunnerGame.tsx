'use client';

export interface SectorRunnerGameProps {
  onClose: () => void;
}

export function SectorRunnerGame({ onClose }: SectorRunnerGameProps) {
  return (
    <div style={{ border: '1px solid currentColor', padding: '1rem' }}>
      <p>SectorRunnerGame (Member 2 Stub)</p>
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

export default SectorRunnerGame;
