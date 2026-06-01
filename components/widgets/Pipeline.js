'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './widgets.module.css';

const STEPS = ['Recebendo .zip', 'Extraindo arquivos', 'npm install', 'Iniciando processo', 'Bot online'];

/** A deploy checklist that completes itself top-to-bottom on loop. */
export default function Pipeline() {
  const [done, setDone] = useState(0);
  const t = useRef(null);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDone(STEPS.length);
      return;
    }
    if (done >= STEPS.length) {
      t.current = setTimeout(() => setDone(0), 2200);
    } else {
      t.current = setTimeout(() => setDone((d) => d + 1), 850);
    }
    return () => clearTimeout(t.current);
  }, [done]);

  return (
    <div className={styles.pipe}>
      {STEPS.map((s, i) => {
        const state = i < done ? 'done' : i === done ? 'active' : 'idle';
        return (
          <div key={s} className={`${styles.pipeRow} ${styles['pipe_' + state]}`}>
            <span className={styles.pipeIcon}>
              {state === 'done' ? '✓' : state === 'active' ? <span className={styles.pipeSpin} /> : i + 1}
            </span>
            <span className={styles.pipeLabel}>{s}</span>
            {state === 'done' && <span className={styles.pipeOk}>OK</span>}
          </div>
        );
      })}
    </div>
  );
}
