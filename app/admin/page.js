'use client';

import { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import Shell from '@/components/Shell';
import LogsModal from '@/components/LogsModal';
import styles from './admin.module.css';

export default function AdminPage() {
  return (
    <Shell requireAuth requireAdmin>
      <Admin />
    </Shell>
  );
}

function Admin() {
  const { token, api, toast } = useApp();
  const [apps, setApps] = useState([]);
  const [registry, setRegistry] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logsApp, setLogsApp] = useState(null);
  const [planUserId, setPlanUserId] = useState('');
  const [plan, setPlan] = useState('free');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [appsResp, regResp] = await Promise.all([
        fetch('/api/admin/apps', { headers: { Authorization: 'Bearer ' + token } }),
        fetch('/api/admin/registry', { headers: { Authorization: 'Bearer ' + token } }),
      ]);
      const appsData = await appsResp.json();
      const regData = await regResp.json();
      if (appsData.error) {
        toast('Erro admin: ' + appsData.error, 'error');
        setApps([]);
      } else {
        setApps(Array.isArray(appsData) ? appsData : []);
      }
      if (!regData.error) setRegistry(Array.isArray(regData) ? regData : []);
    } catch (e) {
      toast('Falha ao carregar dados admin', 'error');
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function appAction(id, action) {
    const data = await api(`/api/admin/apps/${id}/${action}`, { method: 'POST' });
    if (data.error) toast(data.error, 'error');
    else {
      toast(`✅ ${action} executado!`);
      setTimeout(load, 800);
    }
  }

  async function deleteApp(id, name) {
    if (!confirm(`⚠️ Excluir permanentemente "${name}"?\nEsta ação não pode ser desfeita.`)) return;
    const data = await api(`/api/admin/apps/${id}`, { method: 'DELETE' });
    if (data.error) toast(data.error, 'error');
    else {
      toast('App excluído!');
      load();
    }
  }

  async function setUserPlan() {
    if (!planUserId.trim()) {
      toast('Digite o ID do usuário', 'error');
      return;
    }
    const data = await api(`/api/admin/users/${planUserId.trim()}/plan`, {
      method: 'PATCH',
      body: JSON.stringify({ plan }),
    });
    if (data.error) toast(data.error, 'error');
    else toast('Plano atualizado!');
  }

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <div>
          <div className="eyebrow">Controle total</div>
          <h1 className={styles.title}>🛡️ Painel Admin</h1>
        </div>
        <button className="btn btn-ghost" onClick={load}>
          ↻ Atualizar
        </button>
      </header>

      <div className={styles.grid}>
        {/* apps table */}
        <div className={`${styles.card} ${styles.full}`}>
          <h3 className={styles.cardTitle}>📱 Todos os apps</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Usuário</th>
                  <th>Status</th>
                  <th>Plano</th>
                  <th>CPU</th>
                  <th>RAM</th>
                  <th>Disco</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className={styles.tcenter}>
                      Carregando...
                    </td>
                  </tr>
                ) : apps.length === 0 ? (
                  <tr>
                    <td colSpan={8} className={styles.tcenter}>
                      Nenhum app hospedado ainda
                    </td>
                  </tr>
                ) : (
                  apps.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.name}</strong>
                        <br />
                        <span className={styles.idSmall}>{a.id}</span>
                      </td>
                      <td>{a.username || '?'}</td>
                      <td>
                        <span style={{ color: a.isRunning ? 'var(--ok)' : 'var(--mute)', fontWeight: 700 }}>
                          {a.isRunning ? '🟢 Online' : '🔴 Offline'}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--orange)', fontWeight: 700 }}>
                          {(a.plan || 'free').toUpperCase()}
                        </span>
                      </td>
                      <td>{a.cpuPercent || 0}%</td>
                      <td>{a.memMb || 0} MB</td>
                      <td>{a.diskMb || 0} MB</td>
                      <td>
                        <div className={styles.rowActions}>
                          {!a.isRunning && (
                            <button className={`${styles.mini} ${styles.green}`} onClick={() => appAction(a.id, 'start')}>
                              ▶
                            </button>
                          )}
                          {a.isRunning && (
                            <button className={`${styles.mini} ${styles.red}`} onClick={() => appAction(a.id, 'stop')}>
                              ⏹
                            </button>
                          )}
                          {a.isRunning && (
                            <button className={`${styles.mini} ${styles.orange}`} onClick={() => appAction(a.id, 'restart')}>
                              ↻
                            </button>
                          )}
                          <button
                            className={`${styles.mini} ${styles.orange}`}
                            onClick={() => setLogsApp({ id: a.id, name: a.name })}
                          >
                            📋
                          </button>
                          <button className={`${styles.mini} ${styles.red}`} onClick={() => deleteApp(a.id, a.name)}>
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* registry */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>📋 Registro de ações</h3>
          <div className={styles.registry}>
            {registry.length === 0 ? (
              <p style={{ color: 'var(--mute)' }}>Nenhum registro ainda</p>
            ) : (
              registry.map((l, i) => (
                <div key={i} className={styles.regItem}>
                  <span className={styles.regUser}>{l.username}</span>
                  <span className={styles.regAction}>{l.action}</span>
                  <span className={styles.regDetails}>{l.details || ''}</span>
                  <div className={styles.regTime}>{new Date(l.timestamp).toLocaleString('pt-BR')}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* plan management */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>👤 Gerenciar plano</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <input
              className="field"
              placeholder="ID do usuário Discord"
              value={planUserId}
              onChange={(e) => setPlanUserId(e.target.value)}
            />
            <select className="field" value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option value="free">🆓 Free (85 MB)</option>
              <option value="ouro">🥇 Ouro (512 GB)</option>
              <option value="diamante">💎 Diamante (1 TB)</option>
            </select>
            <button className="btn btn-primary" onClick={setUserPlan}>
              Salvar plano
            </button>
          </div>
        </div>
      </div>

      {logsApp && <LogsModal appId={logsApp.id} appName={logsApp.name} onClose={() => setLogsApp(null)} />}
    </div>
  );
}
