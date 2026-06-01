'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const Ctx = createContext(null);

const TOKEN_KEY = 'hbm_token';
const USER_KEY = 'hbm_user';

export function AppProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState([]);

  // hydrate from localStorage on mount
  useEffect(() => {
    try {
      const t = localStorage.getItem(TOKEN_KEY);
      const u = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      if (t) setToken(t);
      if (u) setUser(u);
    } catch {}
    setReady(true);
  }, []);

  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3200);
  }, []);

  const login = useCallback((tok, usr) => {
    setToken(tok);
    setUser(usr);
    try {
      localStorage.setItem(TOKEN_KEY, tok);
      localStorage.setItem(USER_KEY, JSON.stringify(usr));
    } catch {}
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {}
  }, []);

  // generic JSON api helper
  const api = useCallback(
    async (path, opts = {}) => {
      const res = await fetch(path, {
        ...opts,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
          ...(opts.headers || {}),
        },
      });
      return res.json();
    },
    [token]
  );

  // multipart helper (deploy / commit)
  const apiForm = useCallback(
    async (path, formData) => {
      const res = await fetch(path, {
        method: 'POST',
        headers: token ? { Authorization: 'Bearer ' + token } : {},
        body: formData,
      });
      return res.json();
    },
    [token]
  );

  const value = useMemo(
    () => ({ token, user, ready, toasts, toast, login, logout, api, apiForm }),
    [token, user, ready, toasts, toast, login, logout, api, apiForm]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

/** Shared error-analysis patterns used by the AI Helper + live log analysis. */
export const ERROR_PATTERNS = [
  { re: /Cannot find module ['"](.+)['"]/i, fix: (m) => `Módulo não encontrado: ${m[1]}\n\nSolução:\n• Execute: npm install ${m[1]}\n• Ou adicione ao package.json e rode npm install`, tag: '📦' },
  { re: /MODULE_NOT_FOUND/i, fix: () => `Módulo não instalado\n\nSolução:\n• Execute: npm install\n• Verifique se o package.json está correto`, tag: '📦' },
  { re: /SyntaxError: (.+)/i, fix: (m) => `Erro de Sintaxe: ${m[1]}\n\nSolução:\n• Verifique a linha indicada no erro\n• Procure por: chaves não fechadas, vírgulas faltando, aspas não fechadas`, tag: '🔴' },
  { re: /TypeError: (.+) is not a function/i, fix: (m) => `${m[1]} não é uma função\n\nSolução:\n• Verifique se importou o módulo corretamente\n• Confirme o nome do método na documentação`, tag: '⚠️' },
  { re: /TypeError: Cannot read prop/i, fix: () => `Tentou acessar propriedade de undefined/null\n\nSolução:\n• Adicione verificação: if (variavel) { ... }\n• Use optional chaining: variavel?.propriedade`, tag: '⚠️' },
  { re: /ENOENT/i, fix: () => `Arquivo/diretório não encontrado\n\nSolução:\n• Verifique o caminho do arquivo\n• Use path.join(__dirname, 'arquivo') para caminhos relativos`, tag: '📁' },
  { re: /EADDRINUSE/i, fix: () => `Porta já em uso\n\nSolução:\n• Mude a porta no código\n• Ou encerre o processo: lsof -ti :PORTA | xargs kill`, tag: '🔌' },
  { re: /Invalid token/i, fix: () => `Token Discord inválido\n\nSolução:\n• Verifique o token no .env\n• Regenere em discord.com/developers/applications\n• Não compartilhe o token com ninguém!`, tag: '🔑' },
  { re: /Missing Permissions/i, fix: () => `Bot sem permissão\n\nSolução:\n• Vá em Server Settings > Roles > adicione permissões ao bot\n• Verifique as permissões no canal específico`, tag: '🔒' },
  { re: /heap out of memory/i, fix: () => `Sem memória heap (Node.js)\n\nSolução:\n• Execute: node --max-old-space-size=512 index.js\n• Ou aumente para 1024 se necessário\n• Verifique vazamentos de memória no código`, tag: '💾' },
  { re: /ModuleNotFoundError: No module named ['"](.+)['"]/i, fix: (m) => `Módulo Python não encontrado: ${m[1]}\n\nSolução:\n• Execute: pip install ${m[1]}\n• Adicione ao requirements.txt\n• Verifique se está usando o pip correto (pip3)`, tag: '🐍' },
  { re: /IndentationError/i, fix: () => `Erro de indentação Python\n\nSolução:\n• Use 4 espaços por nível de indentação\n• Não misture tabs e espaços\n• Configure seu editor para mostrar espaços`, tag: '📐' },
  { re: /rate limit/i, fix: () => `Rate limit atingido\n\nSolução:\n• Adicione delays entre requisições\n• Implemente um sistema de fila\n• Verifique limites da API do Discord`, tag: '⏳' },
  { re: /ETIMEDOUT/i, fix: () => `Timeout de conexão\n\nSolução:\n• Verifique sua conexão com a internet\n• Confirme se o serviço externo está online\n• Aumente o timeout nas configurações`, tag: '⏱️' },
];

export function analyzeText(text) {
  const results = [];
  for (const { re, fix, tag } of ERROR_PATTERNS) {
    const m = text.match(re);
    if (m) results.push(`${tag} ${fix(m)}`);
  }
  return results;
}
