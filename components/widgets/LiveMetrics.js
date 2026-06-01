'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './widgets.module.css';

/** Animated CPU/RAM bars + sparkline that wiggle continuously. */
export default function LiveMetrics() {
  const [cpu, setCpu] = useState(34);
  const [ram, setRam] = useState(58);
  const [bars, setBars] = useState(() => Array.from({ length: 24 }, (_, i) => 30 + Math.sin(i) * 18 + 30));
  const raf = useRef(null);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t = 0;
    const id = setInterval(() => {
      t += 1;
      setCpu(() => Math.round(38 + Math.sin(t / 3) * 22 + Math.random() * 6));
      setRam(() => Math.round(55 + Math.cos(t / 4) * 16 + Math.random() * 4));
      setBars((prev) => {
        const next = prev.slice(1);
        next.push(28 + Math.abs(Math.sin(t / 2)) * 60 + Math.random() * 14);
        return next;
      });
    }, 900);
    return () => {
      clearInterval(id);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <div className={styles.metrics}>
      <div className={styles.metricRow}>
        <span>CPU</span>
        <span className={styles.metricVal}>{cpu}%</span>
      </div>
      <div className="bar">
        <i style={{ width: cpu + '%' }} />
      </div>
      <div className={styles.metricRow} style={{ marginTop: '0.7rem' }}>
        <span>RAM</span>
        <span className={styles.metricVal}>{ram}%</span>
      </div>
      <div className="bar">
        <i style={{ width: ram + '%' }} />
      </div>
      <div className={styles.spark}>
        {bars.map((h, i) => (
          <span key={i} className={styles.sparkBar} style={{ height: Math.min(h, 100) + '%' }} />
        ))}
      </div>
    </div>
  );
}
