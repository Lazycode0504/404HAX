'use client';

import { useCallback, useState } from 'react';

export interface UseAudioResult {
  playBeep: () => void;
  sfxOn: boolean;
  toggleSfx: () => void;
}

export function useAudio(): UseAudioResult {
  const [sfxOn, setSfxOn] = useState(false);

  const toggleSfx = useCallback(() => {
    setSfxOn((prev) => !prev);
  }, []);

  const playBeep = useCallback(() => {
    console.debug('[useAudio stub] playBeep');
  }, []);

  return { playBeep, sfxOn, toggleSfx };
}
