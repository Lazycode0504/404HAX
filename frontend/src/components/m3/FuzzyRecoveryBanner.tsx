import React, { useEffect, useCallback } from 'react';
import { RouteInfo, FuzzyMatchResult } from '../../utils/fuzzyMatch';
import { useFuzzyRoute } from '../../hooks/useFuzzyRoute';

interface FuzzyRecoveryBannerProps {
  pathname: string;
  onNavigate: (path: string) => void;
  routes?: readonly RouteInfo[];
  labelFormatter?: (path: string) => string;
}

/**
 * Banner that displays the nearest valid route suggestion.
 * Highlights in the prescribed amber‑green colour (#9dff7a).
 * Allows navigation via click or pressing the Y / y key (unless focus is inside a form field).
 */
export const FuzzyRecoveryBanner: React.FC<FuzzyRecoveryBannerProps> = ({
  pathname,
  onNavigate,
  routes,
  labelFormatter,
}) => {
  const match = useFuzzyRoute(pathname, routes);

  const handleNavigate = useCallback(() => {
    if (match) {
      onNavigate(match.path);
    }
  }, [match, onNavigate]);

  // Key handling – only when no input‑like element has focus.
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const tag = target?.tagName?.toUpperCase();
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable;
      if (isEditable) return;
      if (e.key === 'Y' || e.key === 'y') {
        e.preventDefault();
        handleNavigate();
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handleNavigate]);

  if (!match) return null;

  const displayLabel = labelFormatter ? labelFormatter(match.path) : match.path;

  const bannerStyle: React.CSSProperties = {
    backgroundColor: '#9dff7a',
    color: '#1a1a16',
    padding: '0.5rem 1rem',
    margin: '1rem 0',
    borderRadius: '4px',
    cursor: 'pointer',
    userSelect: 'none',
  };

  return (
    <div style={bannerStyle} onClick={handleNavigate} role="button" tabIndex={0}>
      NEAREST VALID INODE: {displayLabel} — PRESS [Y] OR CLICK TO MOUNT
    </div>
  );
};
