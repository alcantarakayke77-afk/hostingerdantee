'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './widgets.module.css';

const PHRASES = [
  'Por que meu bot caiu?',
  'Cannot find module discord.js',
  'Como reiniciar o app?',
  'Analise meus logs de erro',
];

const CHIPS = ['Analisar logs', 'Reiniciar', 'Ver métricas', 'Corrigir erro'];

/** Typing-effect prompt box like Xtract's "What can I help with?" widget. */
export default function AiChat() {
  const [text, setText] = useState('');
  const [idx, setIdx] = useState(0);
  const timer = useRef(null);

  useEffect(() => {
    const phrase = PHRASES[idx];
    let i = 0;
    let typing = true;
    function tick() {
      if (typing) {
        i++;
        setText(phrase.slice(0, i));
        if (i >= phrase.length) {
          typing = false;
          timer.current = setTimeout(tick, 1400);
          return;
        }
        timer.current = setTimeout(tick, 55);
      } else {
        i--;
        setText(phrase.slice(0, i));
        if (i <= 0) {
          setIdx((p) => (p + 1) % PHRASES.length);
          return;
        }
        timer.current = setTimeout(tick, 28);
      }
    }
    timer.current = setTimeout(tick, 300);
    return () => clearTimeout(timer.current);
  }, [idx]);

  return (
    <div className={styles.chat}>
      <div className={styles.chatLabel}>Como posso ajudar?</div>
      <div className={styles.chatInput}>
        <span className={styles.chatText}>
          {text}
          <span className={styles.caret} />
        </span>
      </div>
      <div className={styles.chatChips}>
        {CHIPS.map((c) => (
          <span key={c} className={styles.chatChip}>
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}
