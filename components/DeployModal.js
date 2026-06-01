'use client';

import { useRef, useState } from 'react';
import { useApp } from '@/lib/store';
import styles from './DeployModal.module.css';

export default function DeployModal({ onClose, onDeployed }) {
  const { user, api, apiForm, toast } = useApp();
  const [name, setName] = useState('');
  const [sizeMb, setSizeMb] = useState('');
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const inputRef = useRef(null);

  function pickFile(f) {
    if (f) setFile(f);
  }

  async function deploy() {
    if (!name.trim() || !sizeMb || !file) {
      toast('Preencha tudo e selecione um .zip', 'error');
      return;
    }
    setBusy(true);
    setProgress(15);
    setStatus('Criando app...');

    try {
      const appData = await api('/api/apps/create', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          sizeMb: parseInt(sizeMb, 10),
          plan: user?.plan || 'free',
        }),
      });

      if (appData.error) {
        toast(appData.error, 'error');
        setBusy(false);
        setProgress(0);
        return;
      }

      setProgress(55);
      setStatus('Enviando arquivo e instalando dependências...');

      const fd = new FormData();
      fd.append('file', file);
      const deployData = await apiForm(`/api/apps/${appData.id}/deploy`, fd);

      setProgress(100);

      if (deployData.error) {
        toast(deployData.error, 'error');
      } else {
        toast('Deploy realizado com sucesso! 🎉');
        onDeployed?.();
        onClose();
      }
    } catch (e) {
      toast('Erro: ' + e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-head">
          <span className="modal-icon">🚀</span>
          <div className="modal-heading">
            <span className="modal-eyebrow">Deploy</span>
            <span className="modal-title">Novo deploy</span>
          </div>
          <button className="modal-x" onClick={onClose} aria-label="Fechar" disabled={busy}>
            ×
          </button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="lbl">Nome do app</label>
            <input className="field" placeholder="Meu Bot" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="lbl">Tamanho em MB</label>
            <input
              className="field"
              type="number"
              placeholder="85"
              value={sizeMb}
              onChange={(e) => setSizeMb(e.target.value)}
            />
          </div>
          <div>
            <label className="lbl">Arquivo .zip</label>
            <div
              className={`${styles.zone} ${drag ? styles.drag : ''}`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                pickFile(e.dataTransfer.files[0]);
              }}
            >
              <div className={styles.zoneIcon}>📦</div>
              <div className={styles.zoneText}>Clique ou arraste seu .zip aqui</div>
              {file && <div className={styles.zoneFile}>{file.name}</div>}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".zip"
              hidden
              onChange={(e) => pickFile(e.target.files[0])}
            />
          </div>

          {busy && (
            <div>
              <div className="bar" style={{ height: 8 }}>
                <i style={{ width: progress + '%' }} />
              </div>
              <p style={{ color: 'var(--mute)', fontSize: '0.84rem', marginTop: '0.5rem' }}>{status}</p>
            </div>
          )}

          <button className="btn btn-primary btn-lg" onClick={deploy} disabled={busy}>
            {busy ? 'Processando...' : '🚀 Fazer deploy'}
          </button>
        </div>
      </div>
    </div>
  );
}
