'use client';

import { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import Shell from '@/components/Shell';
import DeployModal from '@/components/DeployModal';
import LogsModal from '@/components/LogsModal';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  return (
    <Shell requireAuth>
      <Dashboard />
    </Shell>
  );
}

function Dashboard() {
  const { token, user, api, apiForm, toast } = useApp();
  const [apps, setApps] = useState([]);
  const [sys, setSys] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deployOpen, setDeployOpen] = useState(false);
  const [logsApp, setLogsApp] = useState(null);

  const loadApps = useCallback(async () => {
    if (!token) return;
    const data = await api('/api/apps');
    if (data.error) {
      toast(data.error, 'error');
      setApps([]);
    } else {
      setApps(Array.isArray(data) ? data : []);
    }
    setLoading(false);
  }, [token, api, toast]);

  const loadSys = useCallback(async () => {
    if (!token) return;
    const data = await api('/api/system/stats');
    if (!data.error) setSys(data);
  }, [token, api]);

  useEffect(() => {
    loadApps();
    loadSys();
  }, [loadApps, loadSys]);

  useEffect(() => {
    const id = setInterval(() => {
      loadApps();
      loadSys();
    }, 15000);
    return () => clearInterval(id);
  }, [loadApps, loadSys]);

  async function appAction(appId, action) {
    const data = await api(`/api/apps/${appId}/${action}`, { method: 'POST' });
    if (data.error) {
      toast(data.error, 'error');
      return;
    }
    toast(action === 'start' ? 'App iniciado!' : action === 'stop' ? 'App parado!' : 'App reiniciado!');
    setTimeout(loadApps, 1000);
  }

  async function deleteApp(appId, name) {
    if (!confirm(`Tem certeza que quer excluir "${name}"?`)) return;
    const data = await api(`/api/apps/${appId}`, { method: 'DELETE' });
    if (data.error) {
      toast(data.error, 'error');
      return;
    }
    toast('App excluído!');
    loadApps();
  }

  function commit(appId) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.zip';
    input.onchange = async () => {
      const f = input.files[0];
      if (!f) return;
      toast('Fazendo commit...');
      const fd = new FormData();
      fd.append('file', f);
      const d = await apiForm(`/api/apps/${appId}/deploy`, fd);
      if (d.error) toast(d.error, 'error');
      else {
        toast('Commit realizado! 🎉');
        loadApps();
      }
    };
    input.click();
  }

  const sysCards = [
    { label: 'CPU servidor', val: sys ? sys.cpu + '%' : '—', pct: sys ? Number(sys.cpu) : 0 },
    {
      label: 'RAM servidor',
      val: sys ? `${sys.memUsed}/${sys.memTotal} GB` : '—',
      pct: sys ? (Number(sys.memUsed) / Number(sys.memTotal)) * 100 : 0,
    },
    {
      label: 'Disco',
      val: sys?.disk ? `${sys.disk.used}/${sys.disk.total} GB` : '—',
      pct: sys?.disk ? (Number(sys.disk.used) / Number(sys.disk.total)) * 100 : 0,
    },
    { label: 'Plano', val: (user?.plan || 'free').toUpperCase(), pct: null },
  ];

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <div>
          <div className="eyebrow">Painel</div>
          <h1 className={styles.title}>Meus apps</h1>
        </div>
        <div className={styles.headBtns}>
          <button className="btn btn-primary" onClick={() => setDeployOpen(true)}>
            + Novo deploy
          </button>
          <button className="btn btn-ghost" onClick={loadApps}>
            ↻ Atualizar
          </button>
        </div>
      </header>

      <section className={styles.sysGrid}>
        {sysCards.map((c) => (
          <div key={c.label} className={styles.sysCard}>
            <div className={styles.sysLabel}>{c.label}</div>
            <div className={styles.sysVal}>{c.val}</div>
            {c.pct !== null && (
              <div className="bar" style={{ marginTop: '0.6rem' }}>
                <i style={{ width: Math.min(c.pct, 100) + '%' }} />
              </div>
            )}
          </div>
        ))}
      </section>

      {loading ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>⏳</div>
          <p>Carregando apps...</p>
        </div>
      ) : apps.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>📦</div>
          <p>
            Nenhum app hospedado ainda.
            <br />
            Use <strong style={{ color: 'var(--orange)' }}>+ Novo deploy</strong> para começar!
          </p>
        </div>
      ) : (
        <section className={styles.grid}>
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onAction={appAction}
              onDelete={deleteApp}
              onLogs={() => setLogsApp({ id: app.id, name: app.name })}
              onCommit={() => commit(app.id)}
            />
          ))}
        </section>
      )}

      {deployOpen && <DeployModal onClose={() => setDeployOpen(false)} onDeployed={loadApps} />}
      {logsApp && <LogsModal appId={logsApp.id} appName={logsApp.name} onClose={() => setLogsApp(null)} />}
    </div>
  );
}

function AppCard({ app, onAction, onDelete, onLogs, onCommit }) {
  const isOn = app.isRunning;
  const cpuW = Math.min(app.cpuPercent || 0, 100);
  const memW = app.sizeMb ? Math.min(((app.memMb || 0) / app.sizeMb) * 100, 100) : 0;
  const diskW = app.sizeMb ? Math.min(((app.diskMb || 0) / app.sizeMb) * 100, 100) : 0;

  return (
    <div className={styles.card}>
      <div className={styles.cardHead}>
        <div className={styles.appName}>{app.name}</div>
        <div className={styles.cardMeta}>
          <span className={styles.lang}>{app.lang || '?'}</span>
          <span className={styles.status}>
            <span className={`dot ${isOn ? 'on' : 'off'}`} />
            {isOn ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      <div className={styles.statRow}>
        <div className={styles.miniStat}>
          <div className={styles.miniVal}>{app.cpuPercent || 0}%</div>
          <div className={styles.miniLabel}>CPU</div>
        </div>
        <div className={styles.miniStat}>
          <div className={styles.miniVal}>{app.memMb || 0}</div>
          <div className={styles.miniLabel}>RAM MB</div>
        </div>
        <div className={styles.miniStat}>
          <div className={styles.miniVal}>{app.diskMb || 0}</div>
          <div className={styles.miniLabel}>Disco MB</div>
        </div>
      </div>

      <Meter label="CPU" pct={cpuW} />
      <Meter label={`RAM (${app.memMb || 0}/${app.sizeMb} MB)`} pct={memW} />
      <Meter label={`Disco (${app.diskMb || 0}/${app.sizeMb} MB)`} pct={diskW} />

      <div className={styles.actions}>
        {!isOn && (
          <button className={`${styles.act} ${styles.actGreen}`} onClick={() => onAction(app.id, 'start')}>
            ▶ Iniciar
          </button>
        )}
        {isOn && (
          <button className={`${styles.act} ${styles.actRed}`} onClick={() => onAction(app.id, 'stop')}>
            ⏹ Parar
          </button>
        )}
        {isOn && (
          <button className={`${styles.act} ${styles.actOrange}`} onClick={() => onAction(app.id, 'restart')}>
            ↻ Reiniciar
          </button>
        )}
        <button className={`${styles.act} ${styles.actOrange}`} onClick={onLogs}>
          📋 Logs
        </button>
        <button className={`${styles.act} ${styles.actGhost}`} onClick={onCommit}>
          ⇪ Commit
        </button>
        <button className={`${styles.act} ${styles.actRed}`} onClick={() => onDelete(app.id, app.name)}>
          🗑
        </button>
      </div>

      <div className={styles.id}>
        ID: <span className="mono">{app.id}</span>
      </div>
    </div>
  );
}

function Meter({ label, pct }) {
  return (
    <div className={styles.meter}>
      <div className={styles.meterLabel}>{label}</div>
      <div className="bar">
        <i style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}
