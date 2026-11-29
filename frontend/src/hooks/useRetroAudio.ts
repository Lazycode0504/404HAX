export const useRetroAudio = () => {
  const sfxEnabled = false as const;
  const toggleSfx = () => {};
  const playClick = () => {};
  const playBeep = () => {};
  const playDialup = () => {};
  const playGameSfx = (_type: 'jump' | 'hit' | 'win') => {};
  return { sfxEnabled, toggleSfx, playClick, playBeep, playDialup, playGameSfx } as const;
};
