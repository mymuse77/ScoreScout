'use client'

import { useState, useCallback, useEffect } from 'react'
import { StaffNotation } from './StaffNotation'
import { useAudio } from '@/hooks/useAudio'
import { NOTES, Note, GameState } from '@/types/game'

const LEVELS = [
  { name: '新手', notes: ['c4', 'd4', 'e4'], requiredScore: 5 },
  { name: '进阶', notes: ['c4', 'd4', 'e4', 'f4', 'g4'], requiredScore: 8 },
  { name: '大师', notes: ['c4', 'd4', 'e4', 'f4', 'g4', 'a4', 'b4'], requiredScore: 10 },
]

type NoteStatus = 'idle' | 'correct' | 'incorrect'

export function NoteMatchGame() {
  const { playNote, playCorrectSound, playIncorrectSound } = useAudio()
  const [currentNote, setCurrentNote] = useState<Note>(NOTES[0])
  const [noteStatus, setNoteStatus] = useState<NoteStatus>('idle')
  const [gameState, setGameState] = useState<GameState>({
    currentLevel: 0,
    score: 0,
    streak: 0,
    totalQuestions: 0,
    correctAnswers: 0,
  })
  const [showLevelComplete, setShowLevelComplete] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [mounted, setMounted] = useState(false)

  const currentLevelConfig = LEVELS[gameState.currentLevel]
  const availableNotes = NOTES.filter(n => currentLevelConfig.notes.includes(n.id))

  useEffect(() => {
    setMounted(true)
  }, [])

  const generateNewNote = useCallback(() => {
    const randomNote = availableNotes[Math.floor(Math.random() * availableNotes.length)]
    setCurrentNote(randomNote)
    setNoteStatus('idle')
    setIsCorrect(false)
  }, [availableNotes])

  useEffect(() => {
    if (mounted) {
      generateNewNote()
    }
  }, [mounted])

  const handleAnswer = useCallback((solfege: string) => {
    if (noteStatus !== 'idle') return

    const correct = currentNote.solfege === solfege
    setIsCorrect(correct)
    setNoteStatus(correct ? 'correct' : 'incorrect')

    setGameState(prev => ({
      ...prev,
      totalQuestions: prev.totalQuestions + 1,
      correctAnswers: correct ? prev.correctAnswers + 1 : prev.correctAnswers,
      streak: correct ? prev.streak + 1 : 0,
      score: correct ? prev.score + 10 + (prev.streak * 2) : prev.score,
    }))

    if (correct) {
      playCorrectSound()
      playNote(currentNote.id)

      if (gameState.correctAnswers + 1 >= currentLevelConfig.requiredScore &&
          gameState.currentLevel < LEVELS.length - 1) {
        setTimeout(() => {
          setShowLevelComplete(true)
        }, 1000)
      } else {
        setTimeout(generateNewNote, 1000)
      }
    } else {
      playIncorrectSound()
      setTimeout(generateNewNote, 1500)
    }
  }, [currentNote, noteStatus, gameState, playCorrectSound, playIncorrectSound, playNote, generateNewNote, currentLevelConfig])

  const nextLevel = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      currentLevel: prev.currentLevel + 1,
      score: 0,
    }))
    setShowLevelComplete(false)
    generateNewNote()
  }, [generateNewNote])

  const replayNote = useCallback(() => {
    playNote(currentNote.id)
  }, [currentNote, playNote])

  const progressPercent = (gameState.correctAnswers / currentLevelConfig.requiredScore) * 100

  // Prevent hydration issues
  if (!mounted) {
    return <div style={{ minHeight: '400px' }} />
  }

  return (
    <div className="game-container">
      {/* Header */}
      <div className="game-header">
        <div className="level-info">
          <h2>关卡 {gameState.currentLevel + 1}: {currentLevelConfig.name}</h2>
          <p>点击正确的简谱数字！</p>
        </div>
        <div className="score-display">
          <div className="score-value">{gameState.score}</div>
          <div className="score-label">得分</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-container">
        <div className="progress-label">
          <span>进度</span>
          <span>{gameState.correctAnswers} / {currentLevelConfig.requiredScore}</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {/* Streak indicator */}
      {gameState.streak > 0 && (
        <div className="streak-badge">
          <div className="streak-content">
            🔥 {gameState.streak} 连击!
          </div>
        </div>
      )}

      {/* Staff notation display */}
      <div
        className={`staff-wrapper ${
          noteStatus === 'correct' ? 'animate-bounce-in' :
          noteStatus === 'incorrect' ? 'animate-shake' : ''
        }`}
        style={{
          background: noteStatus === 'correct' ? '#e8f5e9' :
                     noteStatus === 'incorrect' ? '#ffebee' : 'white'
        }}
      >
        <StaffNotation note={currentNote} width={280} height={140} />
        <button onClick={replayNote} className="replay-button">
          <span>🔊</span> 重播音符
        </button>
      </div>

      {/* Answer buttons */}
      <div>
        <div className="answer-grid">
          {['1', '2', '3', '4', '5', '6', '7'].map((num) => {
            const buttonClass = noteStatus === 'idle'
              ? 'answer-button'
              : currentNote.solfege === num
                ? 'answer-button correct'
                : 'answer-button incorrect'
            return (
              <button
                key={num}
                onClick={() => handleAnswer(num)}
                disabled={noteStatus !== 'idle'}
                className={buttonClass}
              >
                {num}
              </button>
            )
          })}
        </div>
        <div className="solfege-labels">
          {['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'].map((name) => (
            <div key={name} className="solfege-label">{name}</div>
          ))}
        </div>
      </div>

      {/* Level complete modal */}
      {showLevelComplete && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-emoji">🎉</div>
            <h3 className="modal-title">恭喜通关！</h3>
            <p className="modal-text">你已完成{currentLevelConfig.name}关卡！</p>
            <div className="modal-score">最终得分: {gameState.score}</div>
            <button onClick={nextLevel} className="next-level-button">
              下一关 →
            </button>
          </div>
        </div>
      )}

      {/* Feedback message */}
      {noteStatus === 'correct' && (
        <div className="feedback-message feedback-correct">
          ✨ 太棒了！正确！
        </div>
      )}
      {noteStatus === 'incorrect' && (
        <div className="feedback-message feedback-incorrect">
          💪 再试一次！正确答案是 {currentNote.solfege}
        </div>
      )}
    </div>
  )
}
