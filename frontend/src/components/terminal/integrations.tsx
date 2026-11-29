'use client';

/**
 * Single integration seam for Member 2 & Member 3 code.
 * When teammates push their real implementations, update ONLY the import paths in this file.
 */

// Member 2 components (currently stubs)
export {
  SectorRunnerGame,
  GuestbookPanel,
  SecretFileModal,
  type SectorRunnerGameProps,
  type GuestbookPanelProps,
  type SecretFileModalProps,
} from '@/components/stubs';

// Member 3 hooks (currently stubs)
export {
  useAudio,
  useI18n,
  useOnlineStatus,
  useFuzzyMatch,
  type UseAudioResult,
  type UseI18nResult,
  type LangCode,
} from '@/hooks';
