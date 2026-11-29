'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useClientPathname } from '@/hooks/useClientPathname';
import styles from './RecoveryLog.module.css';

interface RecoveryLogProps {
  onClose: () => void;
}

export function RecoveryLog({ onClose }: RecoveryLogProps) {
  const pathname = useClientPathname();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <section
      className={styles.panel}
      role="region"
      aria-label="RECOVERY_LOG.TXT"
    >
      <div className={styles.header}>
        <span>RECOVERY_LOG.TXT — CRASH DUMP</span>
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
        >
          Close [ESC]
        </button>
      </div>

      <div className={styles.dump}>
        <p>BIOS DISK MONITOR v2.1 — POST-MORTEM LOG</p>
        <p>DRIVE: A:\RECOVERY | STATUS: SECTOR NOT FOUND (ERR 404)</p>
        <p className={styles.pathLine}>REQUESTED PATH: {pathname}</p>
        <p>INODE TABLE CHECK: NO ALLOCATION ENTRY FOR TARGET</p>
        <p>READ HEAD: PARKED ON TRACK 00 AFTER 3 RETRIES</p>
        <p>INTEGRITY: SYSTEM SHELL &amp; CORE PARTITIONS INTACT</p>
        <p>LAST KNOWN GOOD: /</p>
        <p>ACTION: RUN REPAIR.EXE OR MOUNT HOME PARTITION BELOW</p>
      </div>

      <div className={styles.actions}>
        <Link href="/" className={styles.homeLink}>
          [ HOME / ESCAPE ]
        </Link>
      </div>
    </section>
  );
}
