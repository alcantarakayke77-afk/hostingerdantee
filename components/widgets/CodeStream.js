'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './widgets.module.css';

const LINES = [
  'const { Client } = require("discord.js");',
  'const bot = new Client({ intents: 32767 });',
  '',
  'bot.on("ready", () => {',
  '  console.log(`online: ${bot.user.tag}`);',
  '});',
  '',
  'bot.login(process.env.TOKEN);',
];

/** Code that types itself line-by-line, then resets. */
export default function CodeStream() {
  const [count, setCount] = useState(0);
  const [typed, setTyped] = useState('');
  const t = useRef(null);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(LINES.length);
      return;
    }
    if (count >= LINES.length) {
      t.current = setTimeout(() => {
        setCount(0);
        setTyped('');
      }, 2600);
      return () => clearTimeout(t.current);
    }
    const line = LINES[count];
    let i = 0;
    function tick() {
      i++;
      setTyped(line.slice(0, i));
      if (i >= line.length) {
        setTimeout(() => {
          setCount((c) => c + 1);
          setTyped('');
        }, 90);
        return;
      }
      t.current = setTimeout(tick, 22);
    }
    if (line.length === 0) {
      t.current = setTimeout(() => setCount((c) => c + 1), 80);
    } else {
      t.current = setTimeout(tick, 30);
    }
    return () => clearTimeout(t.current);
  }, [count]);

  return (
    <div className={styles.code}>
      <div className={styles.codeBar}>
        <span className={styles.codeDot} />
        <span className={styles.codeDot} />
        <span className={styles.codeDot} />
        <span className={styles.codeName}>index.js</span>
      </div>
      <pre className={styles.codeBody}>
        {LINES.slice(0, count).map((l, i) => (
          <div key={i} className={styles.codeLine}>
            <span className={styles.codeNum}>{i + 1}</span>
            <span dangerouslySetInnerHTML={{ __html: highlight(l) || '&nbsp;' }} />
          </div>
        ))}
        {count < LINES.length && (
          <div className={styles.codeLine}>
            <span className={styles.codeNum}>{count + 1}</span>
            <span dangerouslySetInnerHTML={{ __html: highlight(typed) }} />
            <span className={styles.codeCaret} />
          </div>
        )}
      </pre>
    </div>
  );
}

function highlight(s) {
  if (!s) return '';
  let out = s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  out = out.replace(/(".*?")/g, '<i class="' + styles.tokStr + '">$1</i>');
  out = out.replace(/\b(const|new|require|on|login|console)\b/g, '<i class="' + styles.tokKey + '">$1</i>');
  out = out.replace(/(`.*?`)/g, '<i class="' + styles.tokStr + '">$1</i>');
  return out;
}
