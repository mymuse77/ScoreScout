'use client'

import { GameMenu } from '@/components/GameMenu'

export default function Home() {
  return (
    <main className="main-container">
      <div className="game-wrapper">
        <h1 className="app-title">
          乐谱侦察兵
        </h1>
        <p className="app-subtitle">
          Score Scout - 音乐学习之旅
        </p>

        <div className="game-card">
          <GameMenu />
        </div>
      </div>
    </main>
  )
}
