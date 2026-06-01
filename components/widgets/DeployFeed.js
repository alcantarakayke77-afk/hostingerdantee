'use client';

import styles from './widgets.module.css';

const ITEMS = [
  { name: 'discord-music-bot', lang: 'Node.js', status: 'Online agora', dot: 'on' },
  { name: 'moderation-py', lang: 'Python', status: 'Deploy 2 min atrás', dot: 'on' },
  { name: 'ticket-system', lang: 'Node.js', status: 'Instalando deps…', dot: 'warn' },
  { name: 'economy-java', lang: 'Java', status: '70% enviado', dot: 'warn' },
  { name: 'reminder-bot', lang: 'Python', status: 'Reiniciado', dot: 'on' },
];

/** Infinite vertical marquee of "app cards" — like Xtract's All Tasks list. */
export default function DeployFeed() {
  const loop = [...ITEMS, ...ITEMS];
  return (
    <div className={styles.feed}>
      <div className={styles.feedHead}>
        <span className={styles.feedTitle}>Apps em execução</span>
        <span className={styles.feedCount}>● ao vivo</span>
      </div>
      <div className={styles.feedViewport}>
        <div className={styles.feedTrack}>
          {loop.map((it, i) => (
            <div className={styles.feedRow} key={i}>
              <span className={`${styles.feedDot} ${styles['dot_' + it.dot]}`} />
              <div className={styles.feedInfo}>
                <span className={styles.feedName}>{it.name}</span>
                <span className={styles.feedStatus}>{it.status}</span>
              </div>
              <span className={styles.feedLang}>{it.lang}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
