'use client';

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type ActiveView = 'none' | 'repair' | 'guestbook' | 'recovery_log' | 'secret';

interface TerminalStateContextValue {
  activeView: ActiveView;
  secretRevealed: boolean;
  openView: (view: Exclude<ActiveView, 'none'>, triggerEl?: HTMLElement | null) => void;
  closeView: () => void;
  revealSecret: (openModal?: boolean, triggerEl?: HTMLElement | null) => void;
}

const TerminalStateContext = createContext<TerminalStateContextValue | null>(null);

export function TerminalStateProvider({ children }: { children: ReactNode }) {
  const [activeView, setActiveView] = useState<ActiveView>('none');
  const [secretRevealed, setSecretRevealed] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openView = useCallback(
    (view: Exclude<ActiveView, 'none'>, triggerEl?: HTMLElement | null) => {
      triggerRef.current =
        triggerEl ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      setActiveView(view);
    },
    [],
  );

  const closeView = useCallback(() => {
    setActiveView('none');
    const el = triggerRef.current;
    triggerRef.current = null;
    if (el) {
      requestAnimationFrame(() => el.focus());
    }
  }, []);

  const revealSecret = useCallback(
    (openModal = true, triggerEl?: HTMLElement | null) => {
      setSecretRevealed(true);
      if (openModal) {
        triggerRef.current =
          triggerEl ??
          (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        setActiveView('secret');
      }
    },
    [],
  );

  return (
    <TerminalStateContext.Provider
      value={{ activeView, secretRevealed, openView, closeView, revealSecret }}
    >
      {children}
    </TerminalStateContext.Provider>
  );
}

export function useTerminalState(): TerminalStateContextValue {
  const ctx = useContext(TerminalStateContext);
  if (!ctx) {
    throw new Error('useTerminalState must be used within TerminalStateProvider');
  }
  return ctx;
}
