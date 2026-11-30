"use client";
// src/components/Vector404Page.tsx
// Full 3-layer Sector 404 experience:
// - Pre-game black IntroSequence -> 404 Workspace
// - Layer 0: Theme-aware BrokenMonitorBackdrop
// - Layer 1: Interactive Cursor-Reactive Code Field
// - Layer 2: Top bar (Level + Offline indicator + Enlarged RETURN HOME & 8-BIT AUDIO) + Side-by-side Game & Square GUESTBOOK.LOG

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import BrokenMonitorBackdrop from "@/components/BrokenMonitorBackdrop";
import GuestbookPanel from "@/components/GuestbookPanel";
import IntroSequence from "@/components/IntroSequence";
import SectorRunnerGame from "@/components/SectorRunnerGame";
import { useChiptuneAudio } from "@/hooks/useChiptuneAudio";
import { useOfflineStatus } from "@/hooks/useOfflineStatus";
import { translateM2 } from "@/lib/m2Strings";
import { getThemeForLevel, M2_THEMES } from "@/lib/m2Themes";
import styles from "./Vector404Page.module.css";

export default function Vector404Page() {
  const [showIntro, setShowIntro] = useState(true);
  const [level, setLevel] = useState(1);

  const themeId = getThemeForLevel(level);
  const pal = M2_THEMES[themeId];
  const { isOnline } = useOfflineStatus();

  const {
    audioEnabled,
    toggleAudio,
    setAudioMode,
    setAudioTheme,
    startIntroAmbience,
    stopIntroAmbience,
    playTypeTick,
    playJump,
    playSlide,
    playHit,
    playWin,
    playClick,
  } = useChiptuneAudio();

  // Keep chiptune audio mode & theme in sync with intro/level state
  useEffect(() => {
    setAudioMode(showIntro ? "intro" : "game");
  }, [setAudioMode, showIntro]);

  useEffect(() => {
    setAudioTheme(themeId);
  }, [setAudioTheme, themeId]);

  const handleCompleteIntro = useCallback(() => {
    setShowIntro(false);
    setAudioMode("game");
  }, [setAudioMode]);

  const handleToggleAudio = useCallback(() => {
    toggleAudio();
  }, [toggleAudio]);

  const handleGameSfx = useCallback(
    (type: "jump" | "hit" | "win") => {
      if (type === "jump") playJump();
      else if (type === "hit") playHit();
      else if (type === "win") playWin();
    },
    [playHit, playJump, playWin]
  );

  const handleLevelChange = useCallback((nextLevel: number) => {
    setLevel(nextLevel);
  }, []);

  const handleWin = useCallback(() => {
    window.location.assign("/");
  }, []);

  const handleStay = useCallback(() => {
    playClick();
  }, [playClick]);

  const handleNoopClose = useCallback(() => {
    // Side-by-side square Guestbook remains permanently mounted
  }, []);

  const themeVars = {
    "--m2-bg": pal.bg,
    "--m2-surface": pal.surface,
    "--m2-surface-solid": pal.surfaceSolid,
    "--m2-text": pal.text,
    "--m2-muted": pal.muted,
    "--m2-border": pal.border,
    "--m2-accent": pal.accent,
    "--m2-accent-text": pal.accentText,
    "--m2-sun": pal.sunAccent,
    "--m2-footer": pal.footerText,
    "--m2-shadow": pal.shadow,
  } as CSSProperties;

  const levelPadded = String(level).padStart(2, "0");

  return (
    <>
      {showIntro && (
        <IntroSequence
          onComplete={handleCompleteIntro}
          audioEnabled={audioEnabled}
          onToggleAudio={handleToggleAudio}
          playTypeTick={playTypeTick}
          startIntroAmbience={startIntroAmbience}
          stopIntroAmbience={stopIntroAmbience}
          t={translateM2}
        />
      )}

      <BrokenMonitorBackdrop theme={themeId} />

      <main
        className={styles.layerRoot}
        data-theme={themeId}
        style={themeVars}
        inert={showIntro || undefined}
      >
        <div className={styles.workspace}>
          {/* Top Status & Enlarged Primary Controls Bar */}
          <header className={styles.topBar}>
            <div className={styles.statusCluster}>
              <h1 className={styles.title}>
                {translateM2("error.header_prefix")} {levelPadded}
              </h1>
              <span className={styles.themeTag}>{pal.label}</span>
              <span
                role="status"
                aria-live="polite"
                className={`${styles.netBadge} ${!isOnline ? styles.netBadgeOffline : ""}`}
              >
                {isOnline
                  ? translateM2("error.net_online")
                  : translateM2("error.net_offline")}
              </span>
            </div>

            <div className={styles.topActions}>
              <button
                type="button"
                onClick={handleToggleAudio}
                aria-pressed={audioEnabled}
                aria-label={translateM2("error.audio_aria")}
                className={`${styles.actionBtn} ${audioEnabled ? styles.actionBtnAccent : ""}`}
              >
                {audioEnabled
                  ? translateM2("error.audio_on")
                  : translateM2("error.audio_off")}
              </button>

              <a
                href="/"
                aria-label={translateM2("error.return_home_aria")}
                className={`${styles.actionBtn} ${styles.actionBtnAccent}`}
              >
                {translateM2("error.return_home")}
              </a>
            </div>
          </header>

          {/* Main Side-by-Side Split (>=960px) / Clean Stack (360px) */}
          <div className={styles.splitGrid}>
            {/* Left / Primary Window (~65%): Multi-Level Vector Runner */}
            <section
              aria-label={translateM2("error.stage_aria")}
              className={styles.gamePane}
            >
              <SectorRunnerGame
                onWin={handleWin}
                onExit={handleStay}
                playSfx={handleGameSfx}
                onSlide={playSlide}
                paused={showIntro}
                level={level}
                onLevelChange={handleLevelChange}
                t={translateM2}
              />

              <p className={styles.legendRow}>
                {translateM2("error.controls_legend")}
              </p>
            </section>

            {/* Right / Companion Window (~35%, Permanent Square GUESTBOOK.LOG) */}
            <aside
              aria-label={translateM2("error.guestbook_aria")}
              className={styles.chatPane}
            >
              <GuestbookPanel
                onClose={handleNoopClose}
                playClick={playClick}
                theme={themeId}
                t={translateM2}
              />
            </aside>
          </div>

          <footer className={styles.footerBar}>
            <p className={styles.signatureTag}>made by - CyberPookies</p>
          </footer>
        </div>
      </main>
    </>
  );
}
