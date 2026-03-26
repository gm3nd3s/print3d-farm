import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Print3D Farm - Serviço Profissional de Impressão 3D',
  description: 'Serviço profissional de impressão 3D com orçamento automático, preview 3D, e entrega rápida em Portugal. FDM e SLA com 12+ materiais.',
  keywords: ['impressão 3D', '3D printing', 'Portugal', 'FDM', 'SLA', 'protótipos', 'orçamento automático'],
  openGraph: {
    title: 'Print3D Farm - Impressão 3D Profissional',
    description: 'Serviço de impressão 3D com orçamento automático e entrega rápida.',
    type: 'website',
    locale: 'pt_PT',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-PT">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
