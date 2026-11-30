import React from 'react';

interface OfflineBadgeProps {
  isOnline: boolean;
  onlineLabel?: string;
  offlineLabel?: string;
}

/** Badge showing online/offline status, with optional i18n overrides. */
export const OfflineBadge: React.FC<OfflineBadgeProps> = ({
  isOnline,
  onlineLabel = 'NET: ONLINE',
  offlineLabel = 'DISK: LOCAL ONLY (OFFLINE)',
}) => {
  const label = isOnline ? onlineLabel : offlineLabel;
  const style: React.CSSProperties = {
    backgroundColor: isOnline ? '#9dff7a' : '#ffcf7b',
    color: '#1a1a16',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.9rem',
    marginLeft: '0.5rem',
  };
  return <span style={style}>{label}</span>
};
