'use client';

import { useAudio } from '@/hooks/useAudio';
import { useI18n, type LangCode } from '@/hooks/useI18n';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import styles from './TopStatusBar.module.css';

interface TopStatusBarProps {
  ledActive?: boolean;
  onLedClick: () => void;
}

const LANG_CYCLE: LangCode[] = ['EN', 'HI', 'ES'];

export function TopStatusBar({ ledActive = false, onLedClick }: TopStatusBarProps) {
  const isOnline = useOnlineStatus();
  const { sfxOn, toggleSfx } = useAudio();
  const { lang, setLang } = useI18n();

  function cycleLang() {
    const next = LANG_CYCLE[(LANG_CYCLE.indexOf(lang) + 1) % LANG_CYCLE.length];
    setLang(next);
  }

  return (
    <div className={styles.bar} role="banner">
      {/* ── Left cluster ── */}
      <div className={styles.left}>
        {/* Disk activity LED — 5 clicks wired by Member 2 for secret unlock */}
        <button
          type="button"
          className={styles.led}
          onClick={onLedClick}
          aria-label="Disk activity LED — click 5 times to access hidden sector"
          aria-pressed={ledActive}
        >
          <span className="led-blink" aria-hidden="true">●</span>
        </button>

        <span className={styles.vol}>A:\RECOVERY</span>
      </div>

      {/* ── Right cluster — Member 3 slots ── */}
      <div className={styles.right}>
        {/* SLOT: net/offline status (Member 3: useOfflineStatus) */}
        <span
          className={isOnline ? styles.online : styles.offline}
          aria-live="polite"
          aria-atomic="true"
          title="Network status"
        >
          {isOnline ? '[NET: ONLINE]' : '[NET: OFFLINE]'}
        </span>

        {/* SLOT: SFX toggle (Member 3: useRetroAudio) */}
        <button
          type="button"
          className={styles.ctrl}
          onClick={toggleSfx}
          aria-pressed={sfxOn}
          aria-label={`Sound effects ${sfxOn ? 'on' : 'off'} — click to toggle`}
        >
          [SFX: {sfxOn ? 'ON' : 'OFF'}]
        </button>

        {/* SLOT: Language toggle (Member 3: useI18n) */}
        <button
          type="button"
          className={styles.ctrl}
          onClick={cycleLang}
          aria-label={`Language: ${lang}. Click to cycle EN, HI, ES`}
        >
          [LANG: {lang}]
        </button>
      </div>
    </div>
  );
}
