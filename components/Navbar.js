'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/store';
import styles from './Navbar.module.css';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard', auth: true },
  { href: '/arquivos', label: 'Arquivos', auth: true },
  { href: '/ia', label: 'IA Helper', auth: true },
];

export default function Navbar({ onLogin }) {
  const { user, token, logout, toast } = useApp();
  const pathname = usePathname();

  const avatar = user
    ? user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.userId}/${user.avatar}.png`
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=ff5b04&color=120800&bold=true`
    : '';

  return (
    <nav className={styles.nav}>
      <Link href="/" className={styles.brand}>
        <span className={styles.mark} aria-hidden>
          <span className={styles.markDot} />
        </span>
        <span className={styles.brandText}>
          Hostinger<span className={styles.brandThin}>.bots</span>
        </span>
      </Link>

      <div className={styles.links}>
        {LINKS.map((l) => {
          const active = pathname === l.href;
          const handle = (e) => {
            if (l.auth && !token) {
              e.preventDefault();
              onLogin?.();
            }
          };
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={handle}
              className={`${styles.link} ${active ? styles.active : ''}`}
            >
              {l.label}
            </Link>
          );
        })}
        {user?.isAdmin && (
          <Link
            href="/admin"
            className={`${styles.link} ${pathname === '/admin' ? styles.active : ''}`}
          >
            Admin
          </Link>
        )}
      </div>

      <div className={styles.right}>
        {token && user ? (
          <div className={styles.userBox}>
            <img className={styles.avatar} src={avatar} alt={user.username} />
            <span className={styles.userName}>{user.username}</span>
            <button
              className="btn btn-ghost"
              onClick={() => {
                logout();
                toast('Você saiu da conta');
              }}
            >
              Sair
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={onLogin}>
            Entrar
          </button>
        )}
      </div>
    </nav>
  );
}
