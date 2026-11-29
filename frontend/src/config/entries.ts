import { VALID_ROUTES } from './routes';

export type EntryKind = 'DIR' | 'EXE' | 'LOG' | 'TXT' | 'SYS';
export type TerminalView = 'repair' | 'guestbook' | 'recovery_log' | 'secret';

export interface DirectoryEntry {
  id: string;
  kind: EntryKind;
  name: string;
  path?: string;
  command: string;
  hidden?: boolean;
  view?: TerminalView;
}

const DIR_ENTRIES: DirectoryEntry[] = VALID_ROUTES.map((route) => ({
  id: `dir-${route.label.toLowerCase()}`,
  kind: 'DIR',
  name: route.label,
  path: route.path,
  command: `CD ${route.label}`,
}));

const STATIC_ENTRIES: DirectoryEntry[] = [
  {
    id: 'exe-repair',
    kind: 'EXE',
    name: 'REPAIR.EXE',
    command: 'RUN REPAIR',
    view: 'repair',
  },
  {
    id: 'log-guestbook',
    kind: 'LOG',
    name: 'GUESTBOOK.LOG',
    command: 'OPEN GUESTBOOK',
    view: 'guestbook',
  },
  {
    id: 'txt-recovery-log',
    kind: 'TXT',
    name: 'RECOVERY_LOG.TXT',
    command: 'OPEN LOG',
    view: 'recovery_log',
  },
  {
    id: 'sys-sector-00',
    kind: 'SYS',
    name: 'SECTOR_00.SYS',
    command: 'DIR /A',
    hidden: true,
    view: 'secret',
  },
];

export const ENTRIES: DirectoryEntry[] = [...DIR_ENTRIES, ...STATIC_ENTRIES];
