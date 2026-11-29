"use client";
// src/hooks/useChiptuneAudio.ts
// Zero-dependency Web Audio API 8-bit chiptune music loop + game/UI SFX.
// Strictly muted (OFF) by default until explicit user toggle.

import { useCallback, useEffect, useRef, useState } from "react";

const AUDIO_PREF_KEY = "insert_disk_404_audio_pref";
const TEMPO_BPM = 140;
const STEP_SECONDS = 60 / TEMPO_BPM / 2; // 8th-note grid (~0.214s)
const LOOKAHEAD_SECONDS = 0.14;
const SCHEDULER_INTERVAL_MS = 40;

// 32-step (4-bar) NES-style minor chiptune melody & bass frequencies (Hz, 0 = rest)
const LEAD_MELODY: number[] = [
  440.0, 0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0,
  440.0, 0, 523.25, 659.25, 783.99, 659.25, 587.33, 0,
  698.46, 0, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25,
  493.88, 440.0, 392.0, 440.0, 523.25, 0, 440.0, 0,
];

const BASS_LINE: number[] = [
  110.0, 220.0, 110.0, 220.0, 110.0, 220.0, 110.0, 196.0,
  110.0, 220.0, 110.0, 220.0, 130.81, 261.63, 146.83, 196.0,
  174.61, 349.23, 174.61, 349.23, 130.81, 261.63, 130.81, 261.63,
  98.0, 196.0, 123.47, 246.94, 110.0, 220.0, 110.0, 0,
];

export interface UseChiptuneAudioResult {
  audioEnabled: boolean;
  toggleAudio: () => void;
  setMusicPaused: (paused: boolean) => void;
  playJump: () => void;
  playSlide: () => void;
  playHit: () => void;
  playWin: () => void;
  playClick: () => void;
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function useChiptuneAudio(): UseChiptuneAudioResult {
  // Always initialize muted OFF by default to respect autoplay & Gate 4 safety rules
  const [audioEnabled, setAudioEnabled] = useState(false);

  const enabledRef = useRef(false);
  const pausedRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const sfxGainRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  const schedulerIdRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef(0);
  const stepIndexRef = useRef(0);

  const ensureAudioGraph = useCallback((): AudioContext | null => {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;

    if (!ctxRef.current) {
      const ctx = new Ctor();
      const master = ctx.createGain();
      const music = ctx.createGain();
      const sfx = ctx.createGain();

      master.gain.value = 0.36;
      music.gain.value = 0.24;
      sfx.gain.value = 0.65;

      music.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);

      ctxRef.current = ctx;
      masterGainRef.current = master;
      musicGainRef.current = music;
      sfxGainRef.current = sfx;
      noiseBufferRef.current = createNoiseBuffer(ctx);
    }

    return ctxRef.current;
  }, []);

  const scheduleChiptuneStep = useCallback(
    (step: number, when: number) => {
      const ctx = ctxRef.current;
      const musicGain = musicGainRef.current;
      const noiseBuf = noiseBufferRef.current;
      if (!ctx || !musicGain || !enabledRef.current || pausedRef.current) return;

      const idx = step % LEAD_MELODY.length;
      const leadFreq = LEAD_MELODY[idx];
      const bassFreq = BASS_LINE[idx];

      // Square-wave lead channel
      if (leadFreq > 0) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(leadFreq, when);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(0.14, when + 0.01);
        env.gain.exponentialRampToValueAtTime(0.001, when + STEP_SECONDS * 0.85);
        osc.connect(env);
        env.connect(musicGain);
        osc.start(when);
        osc.stop(when + STEP_SECONDS * 0.9);
      }

      // Triangle-wave bass channel
      if (bassFreq > 0) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(bassFreq, when);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(0.24, when + 0.008);
        env.gain.exponentialRampToValueAtTime(0.001, when + STEP_SECONDS * 0.92);
        osc.connect(env);
        env.connect(musicGain);
        osc.start(when);
        osc.stop(when + STEP_SECONDS * 0.95);
      }

      // Retro noise hi-hat & snare on beats 2/4
      if (noiseBuf) {
        const isSnare = idx % 4 === 2;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = isSnare ? "bandpass" : "highpass";
        filter.frequency.setValueAtTime(isSnare ? 1900 : 5800, when);

        const env = ctx.createGain();
        env.gain.setValueAtTime(isSnare ? 0.14 : 0.05, when);
        env.gain.exponentialRampToValueAtTime(0.001, when + (isSnare ? 0.09 : 0.035));

        src.connect(filter);
        filter.connect(env);
        env.connect(musicGain);
        src.start(when);
        src.stop(when + 0.1);
      }
    },
    []
  );

  const stopScheduler = useCallback(() => {
    if (schedulerIdRef.current !== null) {
      window.clearInterval(schedulerIdRef.current);
      schedulerIdRef.current = null;
    }
  }, []);

  const startScheduler = useCallback(() => {
    const ctx = ensureAudioGraph();
    if (!ctx) return;

    stopScheduler();
    nextNoteTimeRef.current = ctx.currentTime + 0.03;

    schedulerIdRef.current = window.setInterval(() => {
      const activeCtx = ctxRef.current;
      if (!activeCtx || !enabledRef.current || pausedRef.current) return;

      while (
        nextNoteTimeRef.current <
        activeCtx.currentTime + LOOKAHEAD_SECONDS
      ) {
        scheduleChiptuneStep(stepIndexRef.current, nextNoteTimeRef.current);
        nextNoteTimeRef.current += STEP_SECONDS;
        stepIndexRef.current = (stepIndexRef.current + 1) % LEAD_MELODY.length;
      }
    }, SCHEDULER_INTERVAL_MS);
  }, [ensureAudioGraph, scheduleChiptuneStep, stopScheduler]);

  const toggleAudio = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setAudioEnabled(next);

    try {
      window.localStorage.setItem(AUDIO_PREF_KEY, next ? "on" : "off");
    } catch {
      // Ignore storage quota / disabled storage
    }

    if (next) {
      const ctx = ensureAudioGraph();
      if (ctx) {
        if (masterGainRef.current) {
          masterGainRef.current.gain.setValueAtTime(0.36, ctx.currentTime);
        }
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        startScheduler();
      }
    } else {
      stopScheduler();
      const ctx = ctxRef.current;
      if (ctx) {
        if (masterGainRef.current) {
          masterGainRef.current.gain.setValueAtTime(0, ctx.currentTime);
        }
        if (ctx.state === "running") {
          ctx.suspend().catch(() => {});
        }
      }
    }
  }, [ensureAudioGraph, startScheduler, stopScheduler]);

  const setMusicPaused = useCallback((paused: boolean) => {
    pausedRef.current = paused;
    const ctx = ctxRef.current;
    if (!ctx || !musicGainRef.current) return;
    musicGainRef.current.gain.setValueAtTime(
      paused ? 0 : 0.24,
      ctx.currentTime
    );
  }, []);

  const playJump = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioGraph();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.11);
    env.gain.setValueAtTime(0.18, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(env);
    env.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }, [ensureAudioGraph]);

  const playSlide = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioGraph();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.1);
    env.gain.setValueAtTime(0.22, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(env);
    env.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }, [ensureAudioGraph]);

  const playHit = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioGraph();
    const sfxGain = sfxGainRef.current;
    const noiseBuf = noiseBufferRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;

    // Low square crunch thud
    const osc = ctx.createOscillator();
    const oscEnv = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.2);
    oscEnv.gain.setValueAtTime(0.28, now);
    oscEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(oscEnv);
    oscEnv.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.23);

    // Noise burst
    if (noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1100, now);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.24, now);
      nEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      src.connect(filter);
      filter.connect(nEnv);
      nEnv.connect(sfxGain);
      src.start(now);
      src.stop(now + 0.17);
    }
  }, [ensureAudioGraph]);

  const playWin = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioGraph();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const notes = [440, 523.25, 659.25, 880, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.2, start);
      env.gain.exponentialRampToValueAtTime(
        0.001,
        start + (idx === notes.length - 1 ? 0.35 : 0.1)
      );
      osc.connect(env);
      env.connect(sfxGain);
      osc.start(start);
      osc.stop(start + (idx === notes.length - 1 ? 0.37 : 0.12));
    });
  }, [ensureAudioGraph]);

  const playClick = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioGraph();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(660, now + 0.015);
    env.gain.setValueAtTime(0.11, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(env);
    env.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }, [ensureAudioGraph]);

  useEffect(() => {
    return () => {
      stopScheduler();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopScheduler]);

  return {
    audioEnabled,
    toggleAudio,
    setMusicPaused,
    playJump,
    playSlide,
    playHit,
    playWin,
    playClick,
  };
}
