'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import Shell from '@/components/Shell';
import Reveal from '@/components/Reveal';
import DeployFeed from '@/components/widgets/DeployFeed';
import AiChat from '@/components/widgets/AiChat';
import LiveMetrics from '@/components/widgets/LiveMetrics';
import CodeStream from '@/components/widgets/CodeStream';
import Pipeline from '@/components/widgets/Pipeline';
import styles from './home.module.css';

const PLANS = [
  {
    name: 'Free',
    price: 'R$ 0',
    period: '/mês',
    featured: false,
    cta: 'Começar grátis',
    blurb: 'Perfeito para quem está começando com bots.',
    features: ['85 MB de armazenamento', 'Node.js / Python / Java', 'Painel web completo', 'IA Helper integrada', 'Logs em tempo real'],
  },
  {
    name: 'Ouro',
    price: 'Premium',
    period: '',
    featured: true,
    cta: 'Obter no Discord',
    blurb: 'Para quem precisa de mais poder e prioridade.',
    features: ['512 GB de armazenamento', 'Prioridade nos recursos', 'Suporte prioritário', 'Tudo do Free +', 'Deploy sem limites'],
  },
  {
    name: 'Diamante',
    price: 'Elite',
    period: '',
    featured: false,
    cta: 'Obter no Discord',
    blurb: 'Recursos dedicados para operações sérias.',
    features: ['1 TB de armazenamento', 'Recursos dedicados', 'Suporte VIP 24/7', 'Tudo do Ouro +', 'Acesso antecipado'],
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Envie seu código',
    desc: 'Faça login com o Discord e suba o .zip do seu bot pelo painel. Suportamos Node.js, Python e Java.',
    widget: 'pipeline',
  },
  {
    n: '02',
    title: 'Nós colocamos no ar',
    desc: 'Extraímos os arquivos, instalamos as dependências e iniciamos o processo automaticamente.',
    widget: 'code',
  },
  {
    n: '03',
    title: 'Monitore tudo',
    desc: 'Acompanhe CPU, RAM e disco em tempo real, com logs transmitidos ao vivo via WebSocket.',
    widget: 'metrics',
  },
  {
    n: '04',
    title: 'Otimize com IA',
    desc: 'Cole um erro e a IA reconhece o padrão, explica a causa e devolve a solução na hora.',
    widget: 'chat',
  },
];

function HomePage() {
  return (
    <Shell>
      <Landing />
    </Shell>
  );
}

export default HomePage;

function StepWidget({ kind }) {
  if (kind === 'pipeline') return <Pipeline />;
  if (kind === 'code') return <CodeStream />;
  if (kind === 'metrics') return <LiveMetrics />;
  if (kind === 'chat') return <AiChat />;
  return null;
}

function Landing() {
  const { token, api } = useApp();
  const router = useRouter();
  const [appsCount, setAppsCount] = useState('50');

  useEffect(() => {
    api('/api/admin/apps')
      .then((d) => {
        if (Array.isArray(d)) setAppsCount(String(d.length));
      })
      .catch(() => {});
  }, [api]);

  const goStart = () => {
    if (token) router.push('/dashboard');
    else document.dispatchEvent(new CustomEvent('hbm:login'));
  };
  const openDiscord = () => window.open('https://discord.gg/KEhB75EJNZ', '_blank');

  return (
    <div className={styles.page}>
      {/* ---------- HERO ---------- */}
      <section className={styles.hero}>
        <span className={`pill reveal ${styles.heroPill}`} style={{ animationDelay: '0.05s' }}>
          <span className="new">NOVO</span> Hospedagem de bots com IA
        </span>

        <h1 className={`${styles.title} reveal-blur`} style={{ animationDelay: '0.12s' }}>
          Automação inteligente
          <br />
          para seus <span className={styles.grad}>bots de Discord</span>
        </h1>

        <p className={`${styles.lead} reveal`} style={{ animationDelay: '0.24s' }}>
          A Hostinger sobe, gerencia e monitora seus bots num só painel — com deploy
          em segundos, logs ao vivo e uma IA que resolve seus erros.
        </p>

        <div className={`${styles.heroBtns} reveal`} style={{ animationDelay: '0.32s' }}>
          <button className="btn btn-primary btn-lg" onClick={goStart}>
            Começar agora
          </button>
          <button className="btn btn-ghost btn-lg" onClick={openDiscord}>
            Entrar no Discord
          </button>
        </div>

        <div className={`${styles.trust} reveal`} style={{ animationDelay: '0.4s' }}>
          <div className={styles.avatars}>
            {['a', 'b', 'c', 'd'].map((x, i) => (
              <span key={x} className={styles.av} style={{ background: `hsl(${20 + i * 18} 90% ${55 - i * 6}%)` }} />
            ))}
          </div>
          Mais de {appsCount}+ desenvolvedores confiam na gente
        </div>
      </section>

      {/* ---------- MARQUEE ---------- */}
      <div className={styles.marqueeWrap}>
        <div className="marquee">
          <div className="marquee-track">
            <span>
              NODE.JS <b>✦</b> PYTHON <b>✦</b> JAVA <b>✦</b> DEPLOY EM SEGUNDOS <b>✦</b> LOGS AO VIVO <b>✦</b> IA HELPER <b>✦</b> EDITOR ONLINE <b>✦</b> 99.9% UPTIME <b>✦</b>&nbsp;
            </span>
            <span aria-hidden>
              NODE.JS <b>✦</b> PYTHON <b>✦</b> JAVA <b>✦</b> DEPLOY EM SEGUNDOS <b>✦</b> LOGS AO VIVO <b>✦</b> IA HELPER <b>✦</b> EDITOR ONLINE <b>✦</b> 99.9% UPTIME <b>✦</b>&nbsp;
            </span>
          </div>
        </div>
      </div>

      {/* ---------- SERVICES BENTO (live demos) ---------- */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <div className="eyebrow">Nossos recursos</div>
          <h2 className={styles.h2}>Soluções que levam seu bot ao próximo nível</h2>
          <p className={styles.sub}>
            Projetamos uma plataforma que faz o trabalho pesado, para você focar no código.
          </p>
        </div>

        <div className={styles.bento}>
          {/* row 1: deploy feed (wide) + ai chat */}
          <Reveal className={`${styles.bentoCard} ${styles.col7} card`} delay={0}>
            <div className={styles.bentoText}>
              <div className={styles.bentoTag}>Deploy & gestão</div>
              <h3 className={styles.bentoTitle}>Todos os seus apps, num só lugar</h3>
              <p className={styles.bentoDesc}>
                Suba, inicie, reinicie e acompanhe cada bot. O painel mostra o status de tudo em tempo real.
              </p>
            </div>
            <div className={styles.bentoDemo}>
              <DeployFeed />
            </div>
          </Reveal>

          <Reveal className={`${styles.bentoCard} ${styles.col5} card`} delay={120}>
            <div className={styles.bentoText}>
              <div className={styles.bentoTag}>IA Helper</div>
              <h3 className={styles.bentoTitle}>Delegue os problemas para a IA</h3>
              <p className={styles.bentoDesc}>
                Pergunte qualquer coisa ou cole um erro — a IA responde com a solução.
              </p>
            </div>
            <div className={styles.bentoDemo}>
              <AiChat />
            </div>
          </Reveal>

          {/* row 2: live metrics + code editor (wide) */}
          <Reveal className={`${styles.bentoCard} ${styles.col5} card`} delay={60}>
            <div className={styles.bentoText}>
              <div className={styles.bentoTag}>Monitoramento</div>
              <h3 className={styles.bentoTitle}>Métricas ao vivo</h3>
              <p className={styles.bentoDesc}>CPU, RAM e histórico, atualizados em tempo real.</p>
            </div>
            <div className={styles.bentoDemo}>
              <LiveMetrics />
            </div>
          </Reveal>

          <Reveal className={`${styles.bentoCard} ${styles.col7} card`} delay={180}>
            <div className={styles.bentoText}>
              <div className={styles.bentoTag}>Editor online</div>
              <h3 className={styles.bentoTitle}>Edite o código no navegador</h3>
              <p className={styles.bentoDesc}>Altere os arquivos do seu bot direto pelo painel, sem baixar nada.</p>
            </div>
            <div className={styles.bentoDemo}>
              <CodeStream />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- STATS ---------- */}
      <section className={styles.statsWrap}>
        <Reveal className={`${styles.stats} card`}>
          {[
            { v: `${appsCount}+`, l: 'Apps hospedados' },
            { v: '99.9%', l: 'Uptime garantido' },
            { v: '3', l: 'Linguagens' },
            { v: '24/7', l: 'Monitoramento' },
          ].map((s, i) => (
            <div key={i} className={styles.stat}>
              <div className={styles.statVal}>{s.v}</div>
              <div className={styles.statLabel}>{s.l}</div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* ---------- PROCESS (animated stepper) ---------- */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <div className="eyebrow">Como funciona</div>
          <h2 className={styles.h2}>Simples, inteligente e escalável</h2>
          <p className={styles.sub}>Do upload ao bot online — acompanhe cada etapa.</p>
        </div>

        <div className={styles.process}>
          {STEPS.map((s, i) => (
            <Reveal key={s.n} className={styles.processRow} delay={i * 90}>
              <div className={styles.processInfo}>
                <span className={styles.processN}>{s.n}</span>
                <div>
                  <h3 className={styles.processTitle}>{s.title}</h3>
                  <p className={styles.processDesc}>{s.desc}</p>
                </div>
              </div>
              <div className={`${styles.processDemo} card`}>
                <StepWidget kind={s.widget} />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- PRICING ---------- */}
      <section className={styles.section} id="planos">
        <div className={styles.sectionHead}>
          <div className="eyebrow">Planos</div>
          <h2 className={styles.h2}>O preço certo para cada tamanho</h2>
          <p className={styles.sub}>Comece de graça e escale quando o seu bot crescer.</p>
        </div>
        <div className={styles.plans}>
          {PLANS.map((p, i) => (
            <Reveal key={p.name} className={`${styles.plan} card ${p.featured ? styles.planFeatured : ''}`} delay={i * 100}>
              {p.featured && <span className={styles.planTag}>Popular</span>}
              <div className={styles.planName}>{p.name}</div>
              <div className={styles.planPrice}>
                {p.price}
                {p.period && <span className={styles.planPeriod}>{p.period}</span>}
              </div>
              <p className={styles.planBlurb}>{p.blurb}</p>
              <button
                className={`btn ${p.featured ? 'btn-primary' : 'btn-ghost'}`}
                style={{ width: '100%' }}
                onClick={p.name === 'Free' ? goStart : openDiscord}
              >
                {p.cta}
              </button>
              <div className={styles.planDivider} />
              <ul className={styles.planFeatures}>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className={styles.ctaWrap}>
        <Reveal className={`${styles.cta} card`}>
          <div className="eyebrow" style={{ justifyContent: 'center' }}>
            Bora começar
          </div>
          <h2 className={styles.ctaTitle}>
            Deixe a IA trabalhar para<br />você escalar mais rápido
          </h2>
          <p className={styles.ctaSub}>Suba seu primeiro bot agora. Leva menos de um minuto.</p>
          <div className={styles.heroBtns} style={{ justifyContent: 'center' }}>
            <button className="btn btn-primary btn-lg" onClick={goStart}>
              Criar meu primeiro deploy
            </button>
            <button className="btn btn-ghost btn-lg" onClick={openDiscord}>
              Falar no Discord
            </button>
          </div>
        </Reveal>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <span className={styles.footerMark}>Hostinger</span>
          <p className={styles.footerTag}>Automatize mais inteligente, otimize mais rápido, cresça mais forte.</p>
        </div>
        <div className={styles.footerLinks}>
          <a href="#planos">Planos</a>
          <a href="https://discord.gg/KEhB75EJNZ" target="_blank" rel="noreferrer">
            Discord ↗
          </a>
        </div>
        <span className={styles.footerCopy}>© {new Date().getFullYear()} Hostinger Bot Manager</span>
      </footer>
    </div>
  );
}
