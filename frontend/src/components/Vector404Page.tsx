"use client";

import { useCallback } from "react";
import BrokenMonitorBackdrop from "@/components/BrokenMonitorBackdrop";
import SectorRunnerGame from "@/components/SectorRunnerGame";
import { useChiptuneAudio } from "@/hooks/useChiptuneAudio";
import { translateM2 } from "@/lib/m2Strings";
import styles from "./Vector404Page.module.css";

export default function Vector404Page() {
  const {
    audioEnabled,
    toggleAudio,
    playJump,
    playSlide,
    playHit,
    playWin,
    playClick,
  } = useChiptuneAudio();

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

  const handleWin = useCallback(() => {
    window.location.assign("/");
  }, []);

  const handleStay = useCallback(() => {
    playClick();
  }, [playClick]);

  return (
    <>
      <BrokenMonitorBackdrop />

      <main className={styles.layerRoot}>
        <div className={styles.workspace}>
          {/* Compact Top Bar */}
          <header className={styles.topBar}>
            <h1 className={styles.title}>{translateM2("error.header")}</h1>

            <div className={styles.topActions}>
              <button
                type="button"
                onClick={handleToggleAudio}
                aria-pressed={audioEnabled}
                aria-label={translateM2("error.audio_aria")}
                className={`${styles.audioBtn} ${audioEnabled ? styles.audioBtnOn : ""}`}
              >
                {audioEnabled
                  ? translateM2("error.audio_on")
                  : translateM2("error.audio_off")}
              </button>

              <a
                href="/"
                aria-label={translateM2("error.return_home_aria")}
                className={styles.returnHome}
              >
                {translateM2("error.return_home")}
              </a>
            </div>
          </header>

          {/* Main Side-by-Side Split (>=960px) / Clean Stack (360px) */}
          <div className={styles.splitGrid}>
            {/* Left / Primary Window (~65%): Vector Parkour Runner */}
            <section
              aria-label={translateM2("error.stage_aria")}
              className={styles.gamePane}
            >
              <SectorRunnerGame
                onWin={handleWin}
                onExit={handleStay}
                playSfx={handleGameSfx}
                onSlide={playSlide}
                t={translateM2}
              />

              <p className={styles.legendRow}>
                {translateM2("error.controls_legend")}
              </p>
            </section>

            {/* Right / Companion Window (~35%, Square Chat Slot for Phase 4) */}
            <aside
              aria-label={translateM2("error.guestbook_aria")}
              className={styles.chatPane}
            >
              <div className={styles.chatPlaceholderHeader}>
                <span>
                  <span className={styles.signalDot} aria-hidden="true">
                    ●
                  </span>
                  {translateM2("error.guestbook_signal").replace(/^●\s*/, "")}
                </span>
              </div>
              <div className={styles.chatPlaceholderBody}>
                {translateM2("error.guestbook_slot_msg")}
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
