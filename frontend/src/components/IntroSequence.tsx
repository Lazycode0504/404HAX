"use client";
// src/components/IntroSequence.tsx
// Pitch-black #000000 pre-game typewriter intro with eerie ambience & immediate SKIP / AUDIO controls.

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./IntroSequence.module.css";

interface IntroSequenceProps {
  onComplete: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  playTypeTick: () => void;
  startIntroAmbience: () => void;
  stopIntroAmbience: () => void;
  t: (key: string) => string;
}

const CHAR_DELAY_MS = 28;
const PUNCTUATION_DELAY_MS = 150;
const POST_TYPE_HOLD_MS = 1450;

export default function IntroSequence({
  onComplete,
  audioEnabled,
  onToggleAudio,
  playTypeTick,
  startIntroAmbience,
  stopIntroAmbience,
  t,
}: IntroSequenceProps) {
  const fullMessage = t("intro.message");
  const prefersReduced = useReducedMotion();

  const [typedCount, setTypedCount] = useState(0);
  const [holdFinished, setHoldFinished] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const completedRef = useRef(false);

  const visibleCount = prefersReduced ? fullMessage.length : typedCount;
  const typingDone = visibleCount >= fullMessage.length;
  const showProceed = prefersReduced || holdFinished;

  // Keep ambient eerie drone synchronized while audio is turned ON during intro
  useEffect(() => {
    if (audioEnabled && !isLeaving) {
      startIntroAmbience();
    } else {
      stopIntroAmbience();
    }
  }, [audioEnabled, isLeaving, startIntroAmbience, stopIntroAmbience]);

  useEffect(() => {
    return () => {
      stopIntroAmbience();
    };
  }, [stopIntroAmbience]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    stopIntroAmbience();

    if (prefersReduced) {
      onComplete();
      return;
    }

    setIsLeaving(true);
    window.setTimeout(() => {
      onComplete();
    }, 320);
  }, [onComplete, prefersReduced, stopIntroAmbience]);

  // Character-by-character typewriter effect
  useEffect(() => {
    if (prefersReduced || typingDone || isLeaving) return;

    const currentChar = fullMessage[typedCount] ?? "";
    const delay =
      currentChar === "." || currentChar === ","
        ? PUNCTUATION_DELAY_MS
        : CHAR_DELAY_MS;

    const timer = window.setTimeout(() => {
      const nextCount = typedCount + 1;
      setTypedCount(nextCount);
      if (currentChar.trim().length > 0) {
        playTypeTick();
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [fullMessage, isLeaving, playTypeTick, prefersReduced, typedCount, typingDone]);

  // Brief ~1.5s hold after message completes before showing primary Investigate action
  useEffect(() => {
    if (!typingDone || prefersReduced || holdFinished || isLeaving) return;
    const holdTimer = window.setTimeout(() => {
      setHoldFinished(true);
    }, POST_TYPE_HOLD_MS);

    return () => window.clearTimeout(holdTimer);
  }, [holdFinished, isLeaving, prefersReduced, typingDone]);

  // Keyboard support: Escape skips anytime; Enter advances unless focus is on another button
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finishIntro();
        return;
      }

      if (event.key === "Enter") {
        const active = document.activeElement;
        if (active instanceof HTMLButtonElement) {
          return;
        }
        event.preventDefault();
        finishIntro();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishIntro]);

  const displayedText = fullMessage.slice(0, visibleCount);

  return (
    <section
      aria-label="Sector 404 detection sequence"
      className={`${styles.backdrop} ${isLeaving ? styles.fading : ""}`}
    >
      <div className={styles.topRow}>
        <p className={styles.sysTag}>{t("intro.tag")}</p>
        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={audioEnabled}
          aria-label={t("intro.audio_aria")}
          className={`${styles.btnLarge} ${audioEnabled ? styles.btnActiveAudio : ""}`}
        >
          {audioEnabled ? t("intro.audio_on") : t("intro.audio_off")}
        </button>
      </div>

      <div className={styles.centerStage}>
        <div className={styles.readoutBox}>
          <p className={styles.message} aria-live="polite">
            {displayedText}
            <span className={styles.cursor} aria-hidden="true">
              █
            </span>
          </p>
        </div>
      </div>

      <div className={styles.actionRow}>
        {showProceed && (
          <button
            type="button"
            onClick={finishIntro}
            aria-label={t("intro.proceed_aria")}
            className={`${styles.btnLarge} ${styles.btnProceed}`}
          >
            {t("intro.proceed")}
          </button>
        )}

        <div className={styles.rightActions}>
          <button
            type="button"
            onClick={finishIntro}
            aria-label={t("intro.skip_aria")}
            className={styles.btnLarge}
          >
            {t("intro.skip")}
          </button>
        </div>
      </div>
    </section>
  );
}
