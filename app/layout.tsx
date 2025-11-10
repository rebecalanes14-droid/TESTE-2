
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Orçamentador • Rainha do Aço',
  description: 'Faça seu orçamento de porta de aço em menos de 1 minuto.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="container">
          <header className="header">
            <img src="/logo-rainha.svg" alt="Rainha do Aço" />
            <div>
              <div className="badge">TECNOLOGIA ALEMÃ · PADRÃO INTERNACIONAL</div>
              <div className="title">Orçamentador Oficial · Rainha do Aço 👑</div>
              <div className="subtitle">Sua cotação pronta em menos de 1 minuto — rápido e fácil.</div>
            </div>
          </header>
        </div>
        {children}
      </body>
    </html>
  );
}
