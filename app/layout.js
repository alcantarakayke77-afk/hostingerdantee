import { Schibsted_Grotesk, Hanken_Grotesk, Space_Mono } from 'next/font/google';
import './globals.css';
import Providers from './providers';

// Display: Schibsted Grotesk — sleek geometric grotesque (Xtract-like)
const display = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
});

// Body / UI: Hanken Grotesk — refined, readable
const body = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

// Mono: Space Mono — code, logs, machine labels
const mono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'Hostinger — Bot Manager',
  description: 'Hospede, gerencie e monitore seus bots em um só lugar. Automação inteligente para Discord.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#06060a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
