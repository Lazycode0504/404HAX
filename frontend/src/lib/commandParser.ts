import { ENTRIES, type DirectoryEntry, type TerminalView } from '@/config/entries';

export type LangArg = 'EN' | 'HI' | 'ES';

export type CommandAction =
  | { type: 'navigate'; path: string }
  | { type: 'open'; view: TerminalView }
  | { type: 'reveal_secret' }
  | { type: 'clear' }
  | { type: 'recover'; path: '/' }
  | { type: 'set_lang'; lang: LangArg };

export interface CommandContext {
  secretRevealed: boolean;
}

export interface CommandResult {
  output: string[];
  action?: CommandAction;
  beep?: boolean;
}

const UNKNOWN_COMMAND_MSG = 'Unknown command. Click any file above or type HELP.';

function formatEntryLine(entry: DirectoryEntry): string {
  return entry.path
    ? `[${entry.kind}] ${entry.name} (${entry.path})  -> ${entry.command}`
    : `[${entry.kind}] ${entry.name}  -> ${entry.command}`;
}

export function parseCommand(input: string, ctx: CommandContext): CommandResult {
  const normalized = input.trim().replace(/\s+/g, ' ');
  if (!normalized) {
    return { output: [] };
  }

  const parts = normalized.split(' ');
  const cmd = parts[0].toUpperCase();
  const arg = parts.slice(1).join(' ').toUpperCase();

  switch (cmd) {
    case 'HELP':
    case '?': {
      return {
        output: [
          'AVAILABLE COMMANDS:',
          '  HELP                         List available commands',
          '  DIR                          List Drive A: entries',
          '  DIR /A                       Reveal hidden system files',
          '  CD <HOME|ARCHIVE|STATUS|ABOUT>  Mount valid route',
          '  OPEN <GUESTBOOK|LOG|SECTOR_00>  Open file viewer',
          '  RUN REPAIR                   Launch REPAIR.EXE',
          '  RECOVER                      Restore boot sector & go home',
          '  LANG <EN|HI|ES>              Switch terminal language',
          '  CLEAR                        Clear terminal output',
        ],
      };
    }

    case 'DIR':
    case 'LS': {
      if (arg === '/A') {
        const lines = ENTRIES.map(formatEntryLine);
        return {
          output: ['VOLUME A:\\RECOVERY (SHOWING ALL):', ...lines],
          action: { type: 'reveal_secret' },
        };
      }
      if (arg === '') {
        const visible = ENTRIES.filter((e) => !e.hidden || ctx.secretRevealed);
        return {
          output: ['VOLUME A:\\RECOVERY:', ...visible.map(formatEntryLine)],
        };
      }
      return {
        output: ['Usage: DIR or DIR /A'],
        beep: true,
      };
    }

    case 'CD':
    case 'MOUNT': {
      if (!arg) {
        return {
          output: ['Usage: CD <HOME|ARCHIVE|STATUS|ABOUT>'],
          beep: true,
        };
      }
      const dirEntry = ENTRIES.find(
        (e) =>
          e.kind === 'DIR' &&
          (e.name.toUpperCase() === arg || e.path?.toUpperCase() === arg),
      );
      if (!dirEntry || !dirEntry.path) {
        return {
          output: ['Directory not found. Valid targets: HOME, ARCHIVE, STATUS, ABOUT.'],
          beep: true,
        };
      }
      return {
        output: [`Mounting ${dirEntry.path}...`],
        action: { type: 'navigate', path: dirEntry.path },
      };
    }

    case 'OPEN':
    case 'CAT': {
      if (!arg) {
        return {
          output: ['Usage: OPEN <GUESTBOOK|LOG|SECTOR_00>'],
          beep: true,
        };
      }

      const openTarget = ENTRIES.find((e) => {
        if (e.kind === 'DIR' || !e.view) return false;
        const nameUpper = e.name.toUpperCase();
        if (arg === nameUpper) return true;
        if (arg === 'GUESTBOOK' && e.id === 'log-guestbook') return true;
        if ((arg === 'LOG' || arg === 'RECOVERY_LOG') && e.id === 'txt-recovery-log') {
          return true;
        }
        if (arg === 'SECTOR_00' && e.id === 'sys-sector-00') return true;
        return false;
      });

      if (!openTarget || !openTarget.view) {
        return { output: ['File not found.'], beep: true };
      }

      if (openTarget.hidden && !ctx.secretRevealed) {
        return { output: ['File not found.'], beep: true };
      }

      return {
        output: [`Opening ${openTarget.name}...`],
        action: { type: 'open', view: openTarget.view },
      };
    }

    case 'RUN': {
      if (!arg) {
        return {
          output: ['Usage: RUN REPAIR'],
          beep: true,
        };
      }
      const exeTarget = ENTRIES.find(
        (e) =>
          e.kind === 'EXE' &&
          (e.name.toUpperCase() === arg || arg === 'REPAIR'),
      );
      if (!exeTarget || !exeTarget.view) {
        return {
          output: ['Executable not found. Try: RUN REPAIR'],
          beep: true,
        };
      }
      return {
        output: [`Executing ${exeTarget.name}...`],
        action: { type: 'open', view: exeTarget.view },
      };
    }

    case 'CLEAR':
    case 'CLS': {
      return {
        output: [],
        action: { type: 'clear' },
      };
    }

    case 'RECOVER': {
      return {
        output: ['Boot sector restored. Redirecting to /...'],
        action: { type: 'recover', path: '/' },
      };
    }

    case 'LANG': {
      if (arg === 'EN' || arg === 'HI' || arg === 'ES') {
        return {
          output: [`Language switched to ${arg}.`],
          action: { type: 'set_lang', lang: arg },
        };
      }
      return {
        output: ['Usage: LANG <EN|HI|ES>'],
        beep: true,
      };
    }

    default: {
      return {
        output: [UNKNOWN_COMMAND_MSG],
        beep: true,
      };
    }
  }
}
