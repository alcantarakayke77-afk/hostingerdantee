'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import Shell from '@/components/Shell';
import styles from './callback.module.css';

export default function AuthCallbackPage() {
  return (
    <Shell>
      <Callback />
    </Shell>
  );
}

function Callback() {
  const { login, toast } = useApp();
  const router = useRouter();
  const [status, setStatus] = useState('loading'); // loading | error
  const [message, setMessage] = useState('Concluindo seu login...');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // avoid double-run in strict mode
    ran.current = true;

    // error returned via query (?error=...)
    const query = new URLSearchParams(window.location.search);
    const qErr = query.get('error');
    if (qErr) {
      setStatus('error');
      setMessage(decodeURIComponent(qErr));
      return;
    }

    // token returned via hash (#token=...)
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const token = hash.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Token não recebido. Tente entrar novamente.');
      return;
    }

    // clean the hash from the URL so the token isn't left in the address bar
    window.history.replaceState(null, '', window.location.pathname);

    (async () => {
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: 'Bearer ' + token },
        });
        const data = await res.json();
        if (!res.ok || data.error || !data.user) {
          throw new Error(data.error || 'Sessão inválida.');
        }
        login(token, data.user);
        toast('Bem-vindo, ' + data.user.username + '!');
        const dest = (() => {
          try {
            return sessionStorage.getItem('hbm_redirect') || '/dashboard';
          } catch {
            return '/dashboard';
          }
        })();
        try {
          sessionStorage.removeItem('hbm_redirect');
        } catch {}
        router.replace(dest);
      } catch (e) {
        setStatus('error');
        setMessage(e.message || 'Falha ao concluir o login.');
      }
    })();
  }, [login, toast, router]);

  return (
    <div className={styles.wrap}>
      <div className={`card ${styles.box}`}>
        {status === 'loading' ? (
          <>
            <div className={styles.spinner} />
            <h1 className={styles.title}>Entrando…</h1>
            <p className={styles.msg}>{message}</p>
          </>
        ) : (
          <>
            <div className={styles.errIcon}>⚠️</div>
            <h1 className={styles.title}>Não foi possível entrar</h1>
            <p className={styles.msg}>{message}</p>
            <button className="btn btn-primary btn-lg" onClick={() => router.replace('/')}>
              Voltar ao início
            </button>
          </>
        )}
      </div>
    </div>
  );
}
