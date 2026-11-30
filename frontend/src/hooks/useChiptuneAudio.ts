"use client";
// src/hooks/useChiptuneAudio.ts
// Zero-dependency Web Audio API synthesizer:
// - Starts ON by default (honoring explicit saved mute in localStorage) with seamless first-gesture resume
// - Intro screen eerie dark drone + static crackle + mechanical typing ticks
// - Haunting minor/Phrygian 8-bit haunted-cartridge OST (108–116 BPM) + dark retro SFX

import { useCallback, useEffect, useRef, useState } from "react";
import type { M2ThemeId } from "@/lib/m2Themes";

const AUDIO_PREF_KEY = "insert_disk_404_audio_pref";
const LOOKAHEAD_SECONDS = 0.16;
const SCHEDULER_INTERVAL_MS = 45;

export type AudioMode = "intro" | "game";

// Level 1 Night CRT (108 BPM): Eerie A Phrygian haunted-cartridge motif (A, Bb, C, C#, D, E, F, G)
const NIGHT_EERIE_LEAD: number[] = [
  440.0, 0, 523.25, 0, 466.16, 440.0, 0, 329.63,
  349.23, 0, 466.16, 440.0, 0, 0, 293.66, 0,
  440.0, 523.25, 698.46, 0, 659.25, 0, 587.33, 523.25,
  466.16, 440.0, 0, 415.30, 440.0, 0, 0, 0,
];

const NIGHT_EERIE_BASS: number[] = [
  55.0, 55.0, 110.0, 0, 58.27, 58.27, 116.54, 0,
  55.0, 55.0, 82.41, 0, 73.42, 0, 58.27, 0,
  55.0, 0, 110.0, 55.0, 87.31, 0, 82.41, 0,
  58.27, 0, 55.0, 0, 51.91, 0, 55.0, 0,
];

// Level 2 Dimmed Morning White (112 BPM): Sparse misty overcast Phrygian dread & hollow bell intervals
const MORNING_EERIE_LEAD: number[] = [
  523.25, 0, 466.16, 0, 440.0, 0, 659.25, 0,
  587.33, 0, 466.16, 440.0, 349.23, 0, 0, 0,
  698.46, 0, 659.25, 0, 466.16, 523.25, 440.0, 0,
  415.30, 0, 349.23, 329.63, 293.66, 0, 0, 0,
];

const MORNING_EERIE_BASS: number[] = [
  73.42, 0, 73.42, 146.83, 58.27, 0, 116.54, 0,
  65.41, 0, 87.31, 0, 55.0, 0, 55.0, 0,
  73.42, 0, 146.83, 0, 58.27, 0, 55.0, 0,
  51.91, 0, 58.27, 0, 55.0, 0, 49.0, 0,
];

// Level 3+ Haunted Dusk / Overdrive (116 BPM): Tense underground dungeon pulse with dissonant tritone drops
const OVERDRIVE_EERIE_LEAD: number[] = [
  440.0, 622.25, 0, 440.0, 659.25, 0, 466.16, 440.0,
  698.46, 0, 659.25, 622.25, 587.33, 0, 466.16, 0,
  440.0, 880.0, 0, 698.46, 622.25, 0, 587.33, 466.16,
  440.0, 415.30, 349.23, 0, 329.63, 0, 440.0, 0,
];

const OVERDRIVE_EERIE_BASS: number[] = [
  55.0, 110.0, 55.0, 58.27, 55.0, 110.0, 77.78, 0,
  58.27, 116.54, 58.27, 0, 73.42, 0, 58.27, 0,
  55.0, 110.0, 65.41, 55.0, 77.78, 0, 82.41, 0,
  58.27, 0, 51.91, 0, 55.0, 55.0, 49.0, 0,
];

function getTrackForTheme(theme: M2ThemeId) {
  if (theme === "morning") {
    return {
      lead: MORNING_EERIE_LEAD,
      bass: MORNING_EERIE_BASS,
      stepSec: 60 / 112 / 2,
    };
  }
  if (theme === "overdrive") {
    return {
      lead: OVERDRIVE_EERIE_LEAD,
      bass: OVERDRIVE_EERIE_BASS,
      stepSec: 60 / 116 / 2,
    };
  }
  return {
    lead: NIGHT_EERIE_LEAD,
    bass: NIGHT_EERIE_BASS,
    stepSec: 60 / 108 / 2,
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

function createNoiseBuffer(ctx: AudioContext, seconds = 1.6): AudioBuffer {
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
  // Default ON unless explicitly muted in localStorage
  const [audioEnabled, setAudioEnabled] = useState(true);

  const enabledRef = useRef(true);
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
      try {
        const ctx = new Ctor();
        const master = ctx.createGain();
        const music = ctx.createGain();
        const sfx = ctx.createGain();

        master.gain.value = enabledRef.current ? 0.36 : 0;
        music.gain.value = 0.28;
        sfx.gain.value = 0.65;

        music.connect(master);
        sfx.connect(master);
        master.connect(ctx.destination);

        ctxRef.current = ctx;
        masterGainRef.current = master;
        musicGainRef.current = music;
        sfxGainRef.current = sfx;
        noiseBufferRef.current = createNoiseBuffer(ctx, 1.6);
      } catch {
        return null;
      }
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
      // Ignore stopped nodes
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
    bus.gain.linearRampToValueAtTime(0.30, now + 0.45);
    bus.connect(master);

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.setValueAtTime(175, now);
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
    oscB.frequency.setValueAtTime(55.7, now);
    const gB = ctx.createGain();
    gB.gain.value = 0.28;
    oscB.connect(gB);
    gB.connect(droneFilter);

    const oscSub = ctx.createOscillator();
    oscSub.type = "sine";
    oscSub.frequency.setValueAtTime(77.78, now); // Dark tritone tension
    const gSub = ctx.createGain();
    gSub.gain.value = 0.16;
    oscSub.connect(gSub);
    gSub.connect(droneFilter);

    const staticSrc = ctx.createBufferSource();
    if (noiseBuf) {
      staticSrc.buffer = noiseBuf;
      staticSrc.loop = true;
      const staticFilter = ctx.createBiquadFilter();
      staticFilter.type = "bandpass";
      staticFilter.frequency.setValueAtTime(2100, now);
      staticFilter.Q.setValueAtTime(2.6, now);
      const gStatic = ctx.createGain();
      gStatic.gain.value = 0.05;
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

  const scheduleDarkChiptuneStep = useCallback(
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

      // Haunting hollow detuned square lead
      if (leadFreq > 0) {
        const toneFilter = ctx.createBiquadFilter();
        toneFilter.type = "lowpass";
        toneFilter.frequency.setValueAtTime(1750, when);
        toneFilter.connect(musicGain);

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const env = ctx.createGain();

        osc1.type = "square";
        osc2.type = "square";
        osc1.frequency.setValueAtTime(leadFreq, when);
        osc2.frequency.setValueAtTime(leadFreq * 1.0045, when); // eerie ghost detune

        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(0.09, when + 0.02);
        env.gain.exponentialRampToValueAtTime(0.001, when + stepSec * 0.92);

        const g2 = ctx.createGain();
        g2.gain.value = 0.55;

        osc1.connect(env);
        osc2.connect(g2);
        g2.connect(env);
        env.connect(toneFilter);

        osc1.start(when);
        osc2.start(when);
        osc1.stop(when + stepSec * 0.96);
        osc2.stop(when + stepSec * 0.96);
      }

      // Deep ominous low triangle drone / ostinato bass
      if (bassFreq > 0) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(bassFreq, when);
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(0.28, when + 0.015);
        env.gain.exponentialRampToValueAtTime(0.001, when + stepSec * 1.15);
        osc.connect(env);
        env.connect(musicGain);
        osc.start(when);
        osc.stop(when + stepSec * 1.2);
      }

      // Faint low-pass static ticks & ghostly glitch percussion
      if (noiseBuf && (idx % 4 === 2 || idx % 8 === 7)) {
        const isGlitchTick = idx % 8 === 7;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(isGlitchTick ? 2400 : 1200, when);

        const env = ctx.createGain();
        env.gain.setValueAtTime(isGlitchTick ? 0.055 : 0.08, when);
        env.gain.exponentialRampToValueAtTime(0.001, when + (isGlitchTick ? 0.035 : 0.08));

        src.connect(filter);
        filter.connect(env);
        env.connect(musicGain);
        src.start(when);
        src.stop(when + 0.09);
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
    nextNoteTimeRef.current = ctx.currentTime + 0.04;

    schedulerIdRef.current = window.setInterval(() => {
      const activeCtx = ctxRef.current;
      if (
        !activeCtx ||
        activeCtx.state !== "running" ||
        !enabledRef.current ||
        pausedRef.current ||
        modeRef.current !== "game"
      ) {
        return;
      }

      const track = getTrackForTheme(themeRef.current);
      while (nextNoteTimeRef.current < activeCtx.currentTime + LOOKAHEAD_SECONDS) {
        scheduleDarkChiptuneStep(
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
  }, [ensureAudioGraph, scheduleDarkChiptuneStep, stopScheduler]);

  const resumeAndStartActive = useCallback(() => {
    if (!enabledRef.current) return;
    const ctx = ensureAudioGraph();
    if (!ctx) return;

    const activate = () => {
      if (!enabledRef.current) return;
      if (masterGainRef.current) {
        masterGainRef.current.gain.setValueAtTime(0.36, ctx.currentTime);
      }
      if (modeRef.current === "intro") {
        startIntroAmbience();
      } else {
        startScheduler();
      }
    };

    if (ctx.state === "running") {
      activate();
    } else {
      ctx
        .resume()
        .then(activate)
        .catch(() => {
          // Suspended until browser gesture; handled cleanly by one-time unlock listener
        });
    }
  }, [ensureAudioGraph, startIntroAmbience, startScheduler]);

  // Initialize saved preference cleanly & attach one-time pointerdown/keydown AudioContext unlock
  useEffect(() => {
    let savedMuted = false;
    try {
      savedMuted = window.localStorage.getItem(AUDIO_PREF_KEY) === "off";
    } catch {
      savedMuted = false;
    }

    if (savedMuted) {
      enabledRef.current = false;
      setAudioEnabled(false);
      return;
    }

    enabledRef.current = true;
    setAudioEnabled(true);
    resumeAndStartActive();

    const onFirstGesture = () => {
      if (!enabledRef.current) return;
      resumeAndStartActive();
      if (ctxRef.current?.state === "running") {
        window.removeEventListener("pointerdown", onFirstGesture);
        window.removeEventListener("keydown", onFirstGesture);
      }
    };

    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
  }, [resumeAndStartActive]);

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
      resumeAndStartActive();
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
  }, [resumeAndStartActive, stopIntroAmbience, stopScheduler]);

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
    musicGainRef.current.gain.setValueAtTime(paused ? 0 : 0.28, ctx.currentTime);
  }, []);

  const ensureUnlockedForSfx = useCallback((): AudioContext | null => {
    if (!enabledRef.current) return null;
    const ctx = ensureAudioGraph();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }, [ensureAudioGraph]);

  const playTypeTick = useCallback(() => {
    const ctx = ensureUnlockedForSfx();
    const sfxGain = sfxGainRef.current;
    const noiseBuf = noiseBufferRef.current;
    if (!ctx || !sfxGain || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(840 + Math.random() * 190, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.018);
    env.gain.setValueAtTime(0.08, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    osc.connect(env);
    env.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.025);

    if (noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2800, now);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.065, now);
      nEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
      src.connect(filter);
      filter.connect(nEnv);
      nEnv.connect(sfxGain);
      src.start(now);
      src.stop(now + 0.015);
    }
  }, [ensureUnlockedForSfx]);

  // Tight hollow 8-bit upward sweep
  const playJump = useCallback(() => {
    const ctx = ensureUnlockedForSfx();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1900, now);
    filter.connect(sfxGain);

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.11);
    env.gain.setValueAtTime(0.16, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(env);
    env.connect(filter);
    osc.start(now);
    osc.stop(now + 0.13);
  }, [ensureUnlockedForSfx]);

  // Low filtered retro swoosh
  const playSlide = useCallback(() => {
    const ctx = ensureUnlockedForSfx();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(750, now);
    filter.connect(sfxGain);

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(84, now + 0.11);
    env.gain.setValueAtTime(0.20, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(env);
    env.connect(filter);
    osc.start(now);
    osc.stop(now + 0.13);
  }, [ensureUnlockedForSfx]);

  // Crunchy distorted 8-bit static crash + low thud
  const playHit = useCallback(() => {
    const ctx = ensureUnlockedForSfx();
    const sfxGain = sfxGainRef.current;
    const noiseBuf = noiseBufferRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const oscEnv = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.24);
    oscEnv.gain.setValueAtTime(0.30, now);
    oscEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(oscEnv);
    oscEnv.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);

    if (noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(980, now);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.28, now);
      nEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      src.connect(filter);
      filter.connect(nEnv);
      nEnv.connect(sfxGain);
      src.start(now);
      src.stop(now + 0.2);
    }
  }, [ensureUnlockedForSfx]);

  // Mysterious resonant minor-to-major 8-bit resolution chime
  const playWin = useCallback(() => {
    const ctx = ensureUnlockedForSfx();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const notes = [329.63, 440.0, 523.25, 493.88, 659.25, 830.61, 880.0];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.105;
      const isLast = idx === notes.length - 1;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.16, start);
      env.gain.exponentialRampToValueAtTime(0.001, start + (isLast ? 0.45 : 0.13));
      osc.connect(env);
      env.connect(sfxGain);
      osc.start(start);
      osc.stop(start + (isLast ? 0.48 : 0.15));
    });
  }, [ensureUnlockedForSfx]);

  // Crisp dark terminal blip
  const playClick = useCallback(() => {
    const ctx = ensureUnlockedForSfx();
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.setValueAtTime(480, now + 0.015);
    env.gain.setValueAtTime(0.10, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(env);
    env.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }, [ensureUnlockedForSfx]);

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
