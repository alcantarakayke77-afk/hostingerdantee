'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';

export default function LoginModal({ open, onClose }) {
  const { api, login, toast } = useApp();
  const router = useRouter();
  const [adminPass, setAdminPass] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  function loginWithDiscord() {
    // remember where to land after auth, then hand off to the bot API which
    // redirects to Discord's consent screen.
    try {
      sessionStorage.setItem('hbm_redirect', '/dashboard');
    } catch {}
    window.location.href = '/api/auth/discord/login';
  }

  async function doAdminLogin() {
    if (!adminPass) {
      toast('Digite a senha admin', 'error');
      return;
    }
    setBusy(true);
    try {
      const data = await api('/api/auth/admin', {
        method: 'POST',
        body: JSON.stringify({ password: adminPass }),
      });
      if (data.token) {
        login(data.token, data.user || { userId: 'admin', username: 'Admin', isAdmin: true });
        onClose();
        router.push('/admin');
        toast('Admin autenticado 🛡️');
      } else {
        toast(data.error || 'Senha incorreta', 'error');
      }
    } catch (e) {
      toast('Falha de conexão com a API', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 430 }}>
        <div className="modal-head">
          <span className="modal-icon">🔐</span>
          <div className="modal-heading">
            <span className="modal-eyebrow">Acesso</span>
            <span className="modal-title">Entrar no painel</span>
          </div>
          <button className="modal-x" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ color: 'var(--mute)', fontSize: '0.92rem', lineHeight: 1.55 }}>
            Faça login com sua conta do Discord. Você precisa ser membro de um servidor
            autorizado para acessar o painel.
          </p>

          <button className="btn btn-discord btn-lg" onClick={loginWithDiscord} style={{ width: '100%' }}>
            <DiscordMark /> Continuar com Discord
          </button>

          <div className="auth-divider">
            <span>ou</span>
          </div>

          {!showAdmin ? (
            <button
              className="btn btn-ghost"
              onClick={() => setShowAdmin(true)}
              style={{ width: '100%' }}
            >
              Entrar como Admin
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label className="lbl">Senha Admin</label>
                <input
                  className="field"
                  type="password"
                  placeholder="••••••••"
                  value={adminPass}
                  autoFocus
                  onChange={(e) => setAdminPass(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && doAdminLogin()}
                />
              </div>
              <button className="btn btn-primary" onClick={doAdminLogin} disabled={busy} style={{ width: '100%' }}>
                {busy ? 'Entrando...' : 'Entrar como Admin'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DiscordMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.317 4.369A19.79 19.79 0 0 0 16.558 3.2a.074.074 0 0 0-.079.037c-.34.6-.717 1.385-.98 2.001a18.27 18.27 0 0 0-5 0 12.6 12.6 0 0 0-.995-2.001.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 5.66 4.369a.07.07 0 0 0-.032.027C2.7 8.75 1.96 13.02 2.27 17.24a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.371-.291a.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.245.198.372.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.029zM8.02 14.5c-1.182 0-2.157-1.085-2.157-2.42 0-1.333.956-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.419 0 1.334-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.42 0-1.333.955-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.419 0 1.334-.946 2.419-2.157 2.419z" />
    </svg>
  );
}
