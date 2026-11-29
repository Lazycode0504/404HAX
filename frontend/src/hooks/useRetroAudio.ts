import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Hook providing retro‑style web‑audio effects without any external assets.
 * All sound generation is done via the native AudioContext API.
 */
export function useRetroAudio() {
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientOscRef = useRef<OscillatorNode | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);

  // Lazily create AudioContext when first needed.
  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  }, []);

  // Helper to start the ambient CRT hum.
  const startAmbient = useCallback(() => {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 60; // 60 Hz hum
    gain.gain.value = 0.02; // ≤ 0.03 as required
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    ambientOscRef.current = osc;
    ambientGainRef.current = gain;
  }, [getAudioContext]);

  // Helper to stop the ambient hum.
  const stopAmbient = useCallback(() => {
    ambientOscRef.current?.stop();
    ambientOscRef.current?.disconnect();
    ambientGainRef.current?.disconnect();
    ambientOscRef.current = null;
    ambientGainRef.current = null;
  }, []);

  // Toggle SFX on/off.
  const toggleSfx = useCallback(() => {
    setSfxEnabled(prev => {
      const next = !prev;
      if (next) startAmbient(); else stopAmbient();
      return next;
    });
  }, [startAmbient, stopAmbient]);

  // Generic one‑shot oscillator helper.
  const playOsc = useCallback(
    (freq: number, type: OscillatorType = 'square', duration = 0.2) => {
      if (!sfxEnabled) return;
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = type;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.01);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    },
    [sfxEnabled, getAudioContext]
  );

  const playClick = useCallback(() => {
    if (!sfxEnabled) return;
    const ctx = getAudioContext();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.5));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1000;
    source.connect(filter).connect(ctx.destination);
    source.start();
    source.stop(ctx.currentTime + 0.08);
  }, [sfxEnabled, getAudioContext]);

  const playBeep = useCallback(() => {
    playOsc(800, 'square', 0.15);
  }, [playOsc]);

  const playDialup = useCallback(() => {
    if (!sfxEnabled) return;
    const ctx = getAudioContext();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.frequency.value = 1200;
    osc2.frequency.value = 2400;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.01);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.2);
    osc2.stop(ctx.currentTime + 0.2);
  }, [sfxEnabled, getAudioContext]);

  const playGameSfx = useCallback(
    (type: 'jump' | 'hit' | 'win') => {
      if (!sfxEnabled) return;
      const ctx = getAudioContext();
      switch (type) {
        case 'jump': {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(300, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.2);
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.2);
          break;
        }
        case 'hit': {
          const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.5;
          }
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          const gain = ctx.createGain();
          gain.gain.value = 0.2;
          source.connect(gain).connect(ctx.destination);
          source.start();
          source.stop(ctx.currentTime + 0.1);
          break;
        }
        case 'win': {
          const notes = [400, 600, 800];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.15 + 0.12);
            osc.connect(gain).connect(ctx.destination);
            osc.start(ctx.currentTime + idx * 0.15);
            osc.stop(ctx.currentTime + idx * 0.15 + 0.12);
          });
          break;
        }
      }
    },
    [sfxEnabled, getAudioContext]
  );

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      stopAmbient();
      audioCtxRef.current?.close();
    };
  }, [stopAmbient]);

  return {
    sfxEnabled,
    toggleSfx,
    playClick,
    playBeep,
    playDialup,
    playGameSfx,
  } as const;
}
