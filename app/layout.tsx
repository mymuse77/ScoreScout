import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'Score Scout - 乐谱侦察兵',
  description: '通过游戏学习简谱和五线谱',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="app-body">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
