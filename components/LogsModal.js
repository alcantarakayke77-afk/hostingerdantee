'use client';

import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { analyzeText } from '@/lib/store';
import styles from './LogsModal.module.css';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || undefined;

export default function LogsModal({ appId, appName, onClose }) {
  const [lines, setLines] = useState([{ text: 'Conectando...\n' }]);
  const [analysis, setAnalysis] = useState([]);
  const boxRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!appId) return;
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.emit('subscribe', { appId });

    socket.on('logHistory', (logs) => {
      const arr = Array.isArray(logs) && logs.length ? logs : [{ text: '(sem logs ainda)\n' }];
      setLines(arr);
      const joined = arr.map((l) => l.text).join('');
      if (/error|exception|fatal|cannot find/i.test(joined)) {
        setAnalysis(analyzeText(joined));
      }
    });

    socket.on('log', (data) => {
      if (data.appId && data.appId !== appId) return;
      setLines((prev) => [...prev, { text: data.text, err: /\[ERR\]/.test(data.text) }]);
    });

    socket.on('deployLog', (data) => {
      setLines((prev) => [...prev, { text: data.text }]);
    });

    return () => socket.disconnect();
  }, [appId]);

  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 920 }}>
        <div className="modal-head">
          <span className="modal-icon">📋</span>
          <div className="modal-heading">
            <span className="modal-eyebrow">Logs ao vivo</span>
            <span className="modal-title">{appName}</span>
          </div>
          <div className="modal-actions">
            <button className="btn btn-danger" onClick={() => setLines([])}>
              Limpar
            </button>
            <button className="modal-x" onClick={onClose} aria-label="Fechar">
              ×
            </button>
          </div>
        </div>
        <div className="modal-body">
          <div className={styles.box} ref={boxRef}>
            {lines.map((l, i) => (
              <span key={i} className={l.err ? styles.err : undefined}>
                {l.text}
              </span>
            ))}
          </div>
          {analysis.length > 0 && (
            <div className={styles.analysis}>
              <div className={styles.analysisHead}>🤖 IA — análise automática</div>
              <div className={styles.analysisBody}>{analysis.join('\n\n──────────\n\n')}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
