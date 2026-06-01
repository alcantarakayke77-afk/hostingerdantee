'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import Navbar from './Navbar';
import LoginModal from './LoginModal';
import ToastViewport from './ToastViewport';
import ShaderBackground from './ShaderBackground';

/**
 * App shell: background atmosphere, navbar, login modal and toasts.
 * Pass `requireAuth` / `requireAdmin` to gate a page; unauthenticated users
 * are redirected home and prompted to log in.
 */
export default function Shell({ children, requireAuth = false, requireAdmin = false }) {
  const { token, user, ready } = useApp();
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (requireAuth && !token) {
      setLoginOpen(true);
    }
    if (requireAdmin && ready && (!user || !user.isAdmin)) {
      router.replace('/');
    }
  }, [ready, token, user, requireAuth, requireAdmin, router]);

  // allow any component (e.g. landing CTAs) to open the login modal
  useEffect(() => {
    const open = () => setLoginOpen(true);
    document.addEventListener('hbm:login', open);
    return () => document.removeEventListener('hbm:login', open);
  }, []);

  const gated = requireAuth && (!ready || !token);

  return (
    <>
      <ShaderBackground />
      <Navbar onLogin={() => setLoginOpen(true)} />
      <main style={{ position: 'relative', zIndex: 1 }}>
        {gated ? (
          <div
            style={{
              minHeight: '72vh',
              display: 'grid',
              placeItems: 'center',
              textAlign: 'center',
              padding: '2rem',
            }}
          >
            <div
              className="card"
              style={{ padding: 'clamp(2rem, 5vw, 3.5rem)', maxWidth: 460 }}
            >
              <div className="eyebrow" style={{ marginBottom: '1rem' }}>
                Acesso restrito
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 6vw, 2.8rem)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.02,
                  marginBottom: '0.9rem',
                }}
              >
                Entre para continuar
              </h2>
              <p style={{ color: 'var(--mute)', marginBottom: '1.6rem' }}>
                Você precisa estar autenticado para ver esta página.
              </p>
              <button className="btn btn-primary btn-lg" onClick={() => setLoginOpen(true)}>
                Entrar agora
              </button>
            </div>
          </div>
        ) : (
          children
        )}
      </main>
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <ToastViewport />
    </>
  );
}
