"use client";
// src/hooks/useChiptuneAudio.ts
// Zero-dependency Web Audio API synthesizer:
// - Eerie dark ambient drone + static crackle & mechanical keystroke ticks for IntroSequence
// - Theme-reactive 8-bit NES/GameBoy chiptune background music loop
// - Crisp 8-bit SFX (jump, slide, hit, win, click)
// Strictly muted (OFF) by default until explicit user toggle.

import { useCallback, useEffect, useRef, useState } from "react";
import type { M2ThemeId } from "@/lib/m2Themes";

const AUDIO_PREF_KEY = "insert_disk_404_audio_pref";
const LOOKAHEAD_SECONDS = 0.14;
const SCHEDULER_INTERVAL_MS = 40;

export type AudioMode = "intro" | "game";

// Level 1 Night CRT: 140 BPM minor chiptune melody & bass (Hz, 0 = rest)
const NIGHT_LEAD: number[] = [
  440.0, 0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0,
  440.0, 0, 523.25, 659.25, 783.99, 659.25, 587.33, 0,
  698.46, 0, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25,
  493.88, 440.0, 392.0, 440.0, 523.25, 0, 440.0, 0,
];

const NIGHT_BASS: number[] = [
  110.0, 220.0, 110.0, 220.0, 110.0, 220.0, 110.0, 196.0,
  110.0, 220.0, 110.0, 220.0, 130.81, 261.63, 146.83, 196.0,
  174.61, 349.23, 174.61, 349.23, 130.81, 261.63, 130.81, 261.63,
  98.0, 196.0, 123.47, 246.94, 110.0, 220.0, 110.0, 0,
];

// Level 2 Morning White: 148 BPM brighter major-pentatonic daylight theme
const MORNING_LEAD: number[] = [
  523.25, 0, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
  523.25, 0, 659.25, 783.99, 1046.5, 880.0, 783.99, 0,
  698.46, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33,
  659.25, 783.99, 659.25, 587.33, 523.25, 0, 523.25, 0,
];

const MORNING_BASS: number[] = [
  130.81, 261.63, 130.81, 261.63, 146.83, 293.66, 146.83, 293.66,
  130.81, 261.63, 164.81, 329.63, 196.0, 392.0, 196.0, 293.66,
  174.61, 349.23, 174.61, 349.23, 164.81, 329.63, 146.83, 293.66,
  130.81, 261.63, 196.0, 392.0, 130.81, 261.63, 130.81, 0,
];

// Level 3+ Overdrive: 156 BPM high-energy octave-driven synth line
const OVERDRIVE_LEAD: number[] = [
  440.0, 880.0, 523.25, 659.25, 783.99, 659.25, 880.0, 523.25,
  440.0, 880.0, 659.25, 783.99, 1046.5, 987.77, 880.0, 659.25,
  587.33, 880.0, 698.46, 880.0, 659.25, 783.99, 587.33, 523.25,
  493.88, 659.25, 783.99, 659.25, 523.25, 440.0, 392.0, 440.0,
];

const OVERDRIVE_BASS: number[] = [
  110.0, 110.0, 220.0, 110.0, 130.81, 130.81, 261.63, 130.81,
  110.0, 110.0, 220.0, 110.0, 164.81, 329.63, 196.0, 164.81,
  146.83, 146.83, 293.66, 146.83, 130.81, 261.63, 146.83, 196.0,
  123.47, 246.94, 164.81, 329.63, 110.0, 220.0, 98.0, 110.0,
];

function getTrackForTheme(theme: M2ThemeId) {
  if (theme === "morning") {
    return {
      lead: MORNING_LEAD,
      bass: MORNING_BASS,
      stepSec: 60 / 148 / 2,
    };
  }
  if (theme === "overdrive") {
    return {
      lead: OVERDRIVE_LEAD,
      bass: OVERDRIVE_BASS,
      stepSec: 60 / 156 / 2,
    };
  }
  return {
    lead: NIGHT_LEAD,
    bass: NIGHT_BASS,
    stepSec: 60 / 140 / 2,
  };
}

export interface UseChiptuneAudioResult {
  audioEnabled: boolean;
  toggleAudio: () => void;
  setAudioMode: (mode: AudioMode) => void;
  setAudioTheme: (theme: M2ThemeId) => void;
  setMusicPaused: (paused: boolean) => void;
  startIntroAmbience: () => void;
  stopIntroAmbience: () => void;
  playTypeTick: () => void;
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

function createNoiseBuffer(ctx: AudioContext, seconds = 1.5): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

interface IntroAmbienceNodes {
  oscA: OscillatorNode;
  oscB: OscillatorNode;
  oscSub: OscillatorNode;
  staticSrc: AudioBufferSourceNode;
  bus: GainNode;
}

export function useChiptuneAudio(): UseChiptuneAudioResult {
  // Always initialize muted OFF by default to comply with autoplay & Gate 4 safety rules
  const [audioEnabled, setAudioEnabled] = useState(false);

  const enabledRef = useRef(false);
  const pausedRef = useRef(false);
  const modeRef = useRef<AudioMode>("intro");
  const themeRef = useRef<M2ThemeId>("night");

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const sfxGainRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const introNodesRef = useRef<IntroAmbienceNodes | null>(null);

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
      noiseBufferRef.current = createNoiseBuffer(ctx, 1.5);
    }

    return ctxRef.current;
  }, []);

  const stopIntroAmbience = useCallback(() => {
    const nodes = introNodesRef.current;
    const ctx = ctxRef.current;
    introNodesRef.current = null;
    if (!nodes || !ctx) return;

    const now = ctx.currentTime;
    try {
      nodes.bus.gain.cancelScheduledValues(now);
      nodes.bus.gain.setValueAtTime(nodes.bus.gain.value, now);
      nodes.bus.gain.linearRampToValueAtTime(0.0001, now + 0.18);
      nodes.oscA.stop(now + 0.2);
      nodes.oscB.stop(now + 0.2);
      nodes.oscSub.stop(now + 0.2);
      nodes.staticSrc.stop(now + 0.2);
    } catch {
      // Ignore already stopped oscillators
    }
  }, []);

  const startIntroAmbience = useCallback(() => {
    if (!enabledRef.current || modeRef.current !== "intro") return;
    const ctx = ensureAudioGraph();
    const master = masterGainRef.current;
    const noiseBuf = noiseBufferRef.current;
    if (!ctx || !master || introNodesRef.current) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(0.28, now + 0.45);
    bus.connect(master);

    // Eerie dark drone: detuned low oscillators through lowpass filter
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.setValueAtTime(190, now);
    droneFilter.connect(bus);

    const oscA = ctx.createOscillator();
    oscA.type = "sawtooth";
    oscA.frequency.setValueAtTime(55.0, now);
    const gA = ctx.createGain();
    gA.gain.value = 0.24;
    oscA.connect(gA);
    gA.connect(droneFilter);

    const oscB = ctx.createOscillator();
    oscB.type = "triangle";
    oscB.frequency.setValueAtTime(55.65, now); // slow eerie beating
    const gB = ctx.createGain();
    gB.gain.value = 0.28;
    oscB.connect(gB);
    gB.connect(droneFilter);

    const oscSub = ctx.createOscillator();
    oscSub.type = "sine";
    oscSub.frequency.setValueAtTime(82.41, now); // eerie fifth undertone
    const gSub = ctx.createGain();
    gSub.gain.value = 0.16;
    oscSub.connect(gSub);
    gSub.connect(droneFilter);

    // Faint filtered static crackle bed
    const staticSrc = ctx.createBufferSource();
    if (noiseBuf) {
      staticSrc.buffer = noiseBuf;
      staticSrc.loop = true;
      const staticFilter = ctx.createBiquadFilter();
      staticFilter.type = "bandpass";
      staticFilter.frequency.setValueAtTime(2400, now);
      staticFilter.Q.setValueAtTime(2.5, now);
      const gStatic = ctx.createGain();
      gStatic.gain.value = 0.055;
      staticSrc.connect(staticFilter);
      staticFilter.connect(gStatic);
      gStatic.connect(bus);
      staticSrc.start(now);
    }

    oscA.start(now);
    oscB.start(now);
    oscSub.start(now);

    introNodesRef.current = { oscA, oscB, oscSub, staticSrc, bus };
  }, [ensureAudioGraph]);

  const scheduleChiptuneStep = useCallback(
    (step: number, when: number, stepSec: number, lead: number[], bass: number[]) => {
      const ctx = ctxRef.current;
      const musicGain = musicGainRef.current;
      const noiseBuf = noiseBufferRef.current;
      if (!ctx || !musicGain || !enabledRef.current || pausedRef.current || modeRef.current !== "game") {
        return;
      }

      const idx = step % lead.length;
      const leadFreq = lead[idx];
      const bassFreq = bass[idx];

      if (leadFreq > 0) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(leadFreq, when);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(0.14, when + 0.01);
        env.gain.exponentialRampToValueAtTime(0.001, when + stepSec * 0.85);
        osc.connect(env);
        env.connect(musicGain);
        osc.start(when);
        osc.stop(when + stepSec * 0.9);
      }

      if (bassFreq > 0) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(bassFreq, when);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(0.24, when + 0.008);
        env.gain.exponentialRampToValueAtTime(0.001, when + stepSec * 0.92);
        osc.connect(env);
        env.connect(musicGain);
        osc.start(when);
        osc.stop(when + stepSec * 0.95);
      }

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
    if (modeRef.current !== "game" || !enabledRef.current) return;
    const ctx = ensureAudioGraph();
    if (!ctx) return;

    stopScheduler();
    nextNoteTimeRef.current = ctx.currentTime + 0.03;

    schedulerIdRef.current = window.setInterval(() => {
      const activeCtx = ctxRef.current;
      if (!activeCtx || !enabledRef.current || pausedRef.current || modeRef.current !== "game") {
        return;
      }

      const track = getTrackForTheme(themeRef.current);
      while (nextNoteTimeRef.current < activeCtx.currentTime + LOOKAHEAD_SECONDS) {
        scheduleChiptuneStep(
          stepIndexRef.current,
          nextNoteTimeRef.current,
          track.stepSec,
          track.lead,
          track.bass
        );
        nextNoteTimeRef.current += track.stepSec;
        stepIndexRef.current = (stepIndexRef.current + 1) % track.lead.length;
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
      // Ignore storage errors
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
        if (modeRef.current === "intro") {
          startIntroAmbience();
        } else {
          startScheduler();
        }
      }
    } else {
      stopScheduler();
      stopIntroAmbience();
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
  }, [ensureAudioGraph, startIntroAmbience, startScheduler, stopIntroAmbience, stopScheduler]);

  const setAudioMode = useCallback(
    (mode: AudioMode) => {
      if (modeRef.current === mode) return;
      modeRef.current = mode;
      if (!enabledRef.current) return;

      if (mode === "intro") {
        stopScheduler();
        startIntroAmbience();
      } else {
        stopIntroAmbience();
        startScheduler();
      }
    },
    [startIntroAmbience, startScheduler, stopIntroAmbience, stopScheduler]
  );

  const setAudioTheme = useCallback((theme: M2ThemeId) => {
    themeRef.current = theme;
  }, []);

  const setMusicPaused = useCallback((paused: boolean) => {
    pausedRef.current = paused;
    const ctx = ctxRef.current;
    if (!ctx || !musicGainRef.current) return;
    musicGainRef.current.gain.setValueAtTime(paused ? 0 : 0.24, ctx.currentTime);
  }, []);

  const playTypeTick = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioGraph();
    const sfxGain = sfxGainRef.current;
    const noiseBuf = noiseBufferRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const pitch = 980 + Math.random() * 240;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);
    env.gain.setValueAtTime(0.085, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    osc.connect(env);
    env.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.024);

    if (noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(3400, now);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.075, now);
      nEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
      src.connect(filter);
      filter.connect(nEnv);
      nEnv.connect(sfxGain);
      src.start(now);
      src.stop(now + 0.015);
    }
  }, [ensureAudioGraph]);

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
      stopIntroAmbience();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopIntroAmbience, stopScheduler]);

  return {
    audioEnabled,
    toggleAudio,
    setAudioMode,
    setAudioTheme,
    setMusicPaused,
    startIntroAmbience,
    stopIntroAmbience,
    playTypeTick,
    playJump,
    playSlide,
    playHit,
    playWin,
    playClick,
  };
}
