'use client';

import { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import Shell from '@/components/Shell';
import styles from './arquivos.module.css';

export default function ArquivosPage() {
  return (
    <Shell requireAuth>
      <FileEditor />
    </Shell>
  );
}

function FileEditor() {
  const { token, api, toast } = useApp();
  const [appList, setAppList] = useState([]);
  const [appId, setAppId] = useState('');
  const [entries, setEntries] = useState([]);
  const [currentPath, setCurrentPath] = useState(''); // dir being browsed
  const [file, setFile] = useState(null); // selected file path
  const [content, setContent] = useState('');
  const [loadingTree, setLoadingTree] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    api('/api/apps').then((d) => {
      if (Array.isArray(d)) setAppList(d);
    });
  }, [token, api]);

  const loadTree = useCallback(
    async (id, dirPath = '') => {
      if (!id) return;
      setLoadingTree(true);
      setCurrentPath(dirPath);
      const qs = dirPath ? `?path=${encodeURIComponent(dirPath)}` : '';
      const data = await api(`/api/apps/${id}/files${qs}`);
      setLoadingTree(false);
      if (data.error) {
        toast(data.error, 'error');
        setEntries([]);
        return;
      }
      setEntries(Array.isArray(data) ? data : []);
    },
    [api, toast]
  );

  function onSelectApp(id) {
    setAppId(id);
    setFile(null);
    setContent('');
    setCurrentPath('');
    if (id) loadTree(id, '');
    else setEntries([]);
  }

  function openDir(entry) {
    // entry.path is relative from app root
    loadTree(appId, entry.path);
  }

  function goUp() {
    if (!currentPath) return;
    const parts = currentPath.split('/').filter(Boolean);
    parts.pop();
    loadTree(appId, parts.join('/'));
  }

  async function selectFile(entry) {
    setFile(entry.path);
    const data = await api(`/api/apps/${appId}/file?path=${encodeURIComponent(entry.path)}`);
    if (data.error) {
      toast(data.error, 'error');
      return;
    }
    setContent(data.content ?? '');
  }

  async function save() {
    if (!file || !appId) return;
    setSaving(true);
    const data = await api(`/api/apps/${appId}/file`, {
      method: 'POST',
      body: JSON.stringify({ path: file, content }),
    });
    setSaving(false);
    if (data.error) toast(data.error, 'error');
    else toast('Arquivo salvo! 💾');
  }

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <div>
          <div className="eyebrow">Código</div>
          <h1 className={styles.title}>Editor de arquivos</h1>
        </div>
      </header>

      <div className={styles.layout}>
        {/* sidebar: app select + tree */}
        <aside className={styles.sidebar}>
          <label className="lbl">Selecionar app</label>
          <select className="field" value={appId} onChange={(e) => onSelectApp(e.target.value)}>
            <option value="">— selecione —</option>
            {appList.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <div className={styles.tree}>
            {!appId ? (
              <p className={styles.treeHint}>Selecione um app acima</p>
            ) : loadingTree ? (
              <p className={styles.treeHint}>Carregando...</p>
            ) : (
              <>
                {currentPath && (
                  <button className={styles.item} onClick={goUp}>
                    <span className={styles.icon}>◀</span> Voltar
                  </button>
                )}
                {entries.length === 0 && <p className={styles.treeHint}>Pasta vazia</p>}
                {entries.map((e) => (
                  <button
                    key={e.path}
                    className={`${styles.item} ${file === e.path ? styles.selected : ''}`}
                    onClick={() => (e.isDir ? openDir(e) : selectFile(e))}
                  >
                    <span className={styles.icon}>{e.isDir ? '📁' : '📄'}</span>
                    {e.name}
                  </button>
                ))}
              </>
            )}
          </div>
        </aside>

        {/* editor */}
        <section className={styles.editorPane}>
          <div className={styles.editorBar}>
            <span className={`mono ${styles.editingName}`}>{file || 'Nenhum arquivo selecionado'}</span>
            {file && (
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving ? 'Salvando...' : '💾 Salvar'}
              </button>
            )}
          </div>
          <textarea
            className={styles.editor}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Selecione um arquivo para editar..."
            spellCheck={false}
            disabled={!file}
          />
        </section>
      </div>
    </div>
  );
}
