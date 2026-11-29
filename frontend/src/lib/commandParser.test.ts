import { describe, expect, it } from 'vitest';
import { parseCommand } from './commandParser';

describe('parseCommand', () => {
  it('handles HELP (case-insensitive with extra whitespace)', () => {
    const res = parseCommand('  help  ', { secretRevealed: false });
    expect(res.output.length).toBeGreaterThan(1);
    expect(res.output[0]).toContain('AVAILABLE COMMANDS');
    expect(res.beep).toBeUndefined();
  });

  it('handles DIR hiding SECTOR_00.SYS when not revealed', () => {
    const res = parseCommand('dir', { secretRevealed: false });
    const joined = res.output.join('\n');
    expect(joined).toContain('HOME');
    expect(joined).toContain('REPAIR.EXE');
    expect(joined).not.toContain('SECTOR_00.SYS');
  });

  it('handles DIR /A revealing SECTOR_00.SYS', () => {
    const res = parseCommand('  dir   /a ', { secretRevealed: false });
    expect(res.output.join('\n')).toContain('SECTOR_00.SYS');
    expect(res.action).toEqual({ type: 'reveal_secret' });
  });

  it('handles CD HOME navigating to /', () => {
    const res = parseCommand('cd home', { secretRevealed: false });
    expect(res.action).toEqual({ type: 'navigate', path: '/' });
  });

  it('handles CD nonsense with friendly hint and beep', () => {
    const res = parseCommand('CD nonsense', { secretRevealed: false });
    expect(res.action).toBeUndefined();
    expect(res.beep).toBe(true);
    expect(res.output[0]).toContain('Directory not found');
  });

  it('handles RUN REPAIR opening SectorRunnerGame', () => {
    const res = parseCommand('run   repair', { secretRevealed: false });
    expect(res.action).toEqual({ type: 'open', view: 'repair' });
  });

  it('handles OPEN GUESTBOOK opening GuestbookPanel', () => {
    const res = parseCommand('OPEN GUESTBOOK', { secretRevealed: false });
    expect(res.action).toEqual({ type: 'open', view: 'guestbook' });
  });

  it('gates OPEN SECTOR_00 behind secretRevealed', () => {
    const locked = parseCommand('OPEN SECTOR_00', { secretRevealed: false });
    expect(locked.output).toEqual(['File not found.']);
    expect(locked.beep).toBe(true);

    const unlocked = parseCommand('OPEN SECTOR_00', { secretRevealed: true });
    expect(unlocked.action).toEqual({ type: 'open', view: 'secret' });
  });

  it('handles LANG ES', () => {
    const res = parseCommand('lang es', { secretRevealed: false });
    expect(res.action).toEqual({ type: 'set_lang', lang: 'ES' });
    expect(res.output[0]).toContain('ES');
  });

  it('handles empty input by doing nothing', () => {
    const res = parseCommand('   ', { secretRevealed: false });
    expect(res.output).toEqual([]);
    expect(res.action).toBeUndefined();
    expect(res.beep).toBeUndefined();
  });

  it('handles unknown command with exact message and beep', () => {
    const res = parseCommand('foobar', { secretRevealed: false });
    expect(res.output).toEqual([
      'Unknown command. Click any file above or type HELP.',
    ]);
    expect(res.beep).toBe(true);
  });
});
