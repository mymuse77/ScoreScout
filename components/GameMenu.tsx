'use client'

import { useState } from 'react'
import { NoteMatchGame } from '@/components/NoteMatchGame'
import { RhythmWorkshop } from '@/components/RhythmWorkshop'
import { LittleComposer } from '@/components/LittleComposer'

type GameMode = 'menu' | 'note-match' | 'rhythm' | 'composer'

export function GameMenu() {
  const [currentMode, setCurrentMode] = useState<GameMode>('menu')

  if (currentMode === 'menu') {
    return (
      <div className="menu-container">
        <div className="welcome-section">
          <h2 className="welcome-title">🎵 欢迎来到乐谱侦察兵！</h2>
          <p className="welcome-subtitle">选择游戏模式开始你的音乐之旅</p>
        </div>

        <div className="game-modes">
          <button
            onClick={() => setCurrentMode('note-match')}
            className="game-mode-card"
          >
            <div className="mode-icon">🎹</div>
            <h3>音符消消乐</h3>
            <p>识别五线谱音符，点击正确的简谱数字</p>
            <div className="mode-features">
              <span>🎯 识谱训练</span>
              <span>🔊 听力练习</span>
            </div>
          </button>

          <button
            onClick={() => setCurrentMode('rhythm')}
            className="game-mode-card"
          >
            <div className="mode-icon">🥁</div>
            <h3>节奏工坊</h3>
            <p>聆听节奏并重现，掌握节拍时值</p>
            <div className="mode-features">
              <span>⏱️ 节奏感</span>
              <span>🎵 节拍训练</span>
            </div>
          </button>

          <button
            onClick={() => setCurrentMode('composer')}
            className="game-mode-card"
          >
            <div className="mode-icon">✍️</div>
            <h3>小小作曲家</h3>
            <p>创作属于你自己的旋律</p>
            <div className="mode-features">
              <span>🎼 创作自由</span>
              <span>🎶 即时播放</span>
            </div>
          </button>
        </div>

        <div className="learning-goals">
          <h3>📚 学习目标</h3>
          <ul>
            <li>掌握高音谱表 do-si (C4-B4) 的位置</li>
            <li>理解简谱 1-7 与五线谱的对应关系</li>
            <li>认识四分、八分、二分音符的时值</li>
            <li>培养基本的节奏感和乐感</li>
          </ul>
        </div>
      </div>
    )
  }

  return (
    <div className="game-mode-container">
      <button
        onClick={() => setCurrentMode('menu')}
        className="back-button"
      >
        ← 返回菜单
      </button>

      {currentMode === 'note-match' && <NoteMatchGame />}
      {currentMode === 'rhythm' && <RhythmWorkshop />}
      {currentMode === 'composer' && <LittleComposer />}
    </div>
  )
}
