'use client';

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import { parseCommand } from '@/lib/commandParser';
import { useAudio } from '@/hooks/useAudio';
import { useI18n } from '@/hooks/useI18n';
import { useTerminalState } from './TerminalStateContext';
import styles from './CommandLine.module.css';

const MAX_OUTPUT_LINES = 50;

export function CommandLine() {
  const router = useRouter();
  const { playBeep } = useAudio();
  const { setLang } = useI18n();
  const { secretRevealed, openView, revealSecret } = useTerminalState();

  const [input, setInput] = useState('');
  const [outputLines, setOutputLines] = useState<string[]>([]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const recoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [outputLines]);

  useEffect(() => {
    return () => {
      if (recoverTimerRef.current) {
        clearTimeout(recoverTimerRef.current);
      }
    };
  }, []);

  function appendOutput(lines: string[]) {
    if (lines.length === 0) return;
    setOutputLines((prev) => [...prev, ...lines].slice(-MAX_OUTPUT_LINES));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = input;
    const trimmed = raw.trim();
    const result = parseCommand(raw, { secretRevealed });

    setInput('');
    setHistoryIdx(-1);

    if (!trimmed) {
      return;
    }

    setCmdHistory((prev) => [...prev, trimmed].slice(-MAX_OUTPUT_LINES));

    if (result.action?.type === 'clear') {
      setOutputLines([]);
      return;
    }

    appendOutput([`A:\\RECOVERY> ${trimmed}`, ...result.output]);

    if (result.beep) {
      playBeep();
    }

    switch (result.action?.type) {
      case 'navigate':
        router.push(result.action.path);
        break;
      case 'open':
        openView(result.action.view, inputRef.current);
        break;
      case 'reveal_secret':
        revealSecret(false);
        break;
      case 'set_lang':
        setLang(result.action.lang);
        break;
      case 'recover': {
        const target = result.action.path;
        if (recoverTimerRef.current) clearTimeout(recoverTimerRef.current);
        recoverTimerRef.current = setTimeout(() => {
          router.push(target);
        }, 1000);
        break;
      }
      default:
        break;
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // Keep input keystrokes isolated from directory/global shortcuts
    e.stopPropagation();

    if (e.key === 'ArrowUp') {
      if (cmdHistory.length === 0) return;
      e.preventDefault();
      const nextIdx =
        historyIdx === -1 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      if (cmdHistory.length === 0 || historyIdx === -1) return;
      e.preventDefault();
      if (historyIdx >= cmdHistory.length - 1) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    }
  }

  return (
    <div className={styles.wrapper} role="region" aria-label="Terminal command line">
      {outputLines.length > 0 && (
        <div
          ref={outputRef}
          className={styles.history}
          aria-live="polite"
          aria-label="Command output history"
        >
          {outputLines.map((line, i) => (
            <div key={i} className={styles.historyLine}>
              {line}
            </div>
          ))}
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        <label htmlFor="terminal-cmd-input" className={styles.prompt}>
          A:\RECOVERY&gt;
        </label>
        <input
          ref={inputRef}
          id="terminal-cmd-input"
          type="text"
          className={styles.input}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setHistoryIdx(-1);
          }}
          onKeyDown={handleKeyDown}
          aria-label="Command input"
          placeholder="TYPE HELP"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
        <span className="cursor" aria-hidden="true" />
      </form>
    </div>
  );
}
