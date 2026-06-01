'use client';

import { useState } from 'react';
import { useApp, analyzeText } from '@/lib/store';
import Shell from '@/components/Shell';
import styles from './ia.module.css';

const QUICK = [
  { label: '📦 Cannot find module', q: 'Cannot find module' },
  { label: '🔑 Token inválido', q: 'Invalid token' },
  { label: '🔴 Erro de sintaxe', q: 'SyntaxError' },
  { label: '🔌 Porta já em uso', q: 'EADDRINUSE' },
  { label: '💾 Sem memória', q: 'heap out of memory' },
  { label: '🐍 Módulo Python', q: "ModuleNotFoundError: No module named 'discord'" },
];

export default function IaPage() {
  return (
    <Shell requireAuth>
      <AiHelper />
    </Shell>
  );
}

function AiHelper() {
  const { toast } = useApp();
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);

  function analyze(input) {
    const value = (input ?? text).trim();
    if (!value) {
      toast('Cole um erro primeiro', 'error');
      return;
    }
    const found = analyzeText(value);
    if (found.length) {
      setResult(found.join('\n\n────────────────\n\n'));
    } else {
      const hasErr = /error|fail|exception/i.test(value);
      setResult(
        hasErr
          ? '🔍 Erro detectado mas não reconhecido automaticamente.\n\nDicas gerais:\n• Verifique a linha indicada no stack trace\n• Instale as dependências: npm install\n• Configure as variáveis de ambiente\n• Consulte a documentação do erro específico'
          : '✅ Nenhum erro crítico detectado. O código parece estar funcionando normalmente!'
      );
    }
  }

  function quick(q) {
    setText(q);
    analyze(q);
  }

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <div className="eyebrow">Suporte inteligente</div>
        <h1 className={styles.title}>IA Helper</h1>
        <p className={styles.sub}>Cole o erro ou log abaixo. A IA reconhece o padrão e devolve a solução.</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.main}>
          <div className="card" style={{ padding: '1.4rem' }}>
            <h3 className={styles.cardTitle}>Analisar erro</h3>
            <textarea
              className={styles.textarea}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Cole seu erro aqui...\n\nExemplo:\nError: Cannot find module 'discord.js'\n    at Function.Module._resolveFilename...`}
              spellCheck={false}
            />
            <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => analyze()}>
              🔍 Analisar
            </button>
          </div>

          {result && (
            <div className="card" style={{ padding: '1.4rem', marginTop: '1.25rem' }}>
              <h3 className={styles.cardTitle}>💡 Resultado da análise</h3>
              <div className={styles.result}>{result}</div>
            </div>
          )}
        </div>

        <aside className="card" style={{ padding: '1.4rem' }}>
          <h3 className={styles.cardTitle}>⚡ Problemas comuns</h3>
          <div className={styles.quickList}>
            {QUICK.map((q) => (
              <button key={q.label} className={styles.quick} onClick={() => quick(q.q)}>
                {q.label}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
