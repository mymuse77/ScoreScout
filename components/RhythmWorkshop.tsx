'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { RHYTHM_PATTERNS, DURATION_MS, NOTATION_SYMBOLS, RhythmPattern } from '@/types/rhythm'
import { useAudio } from '@/hooks/useAudio'

export function RhythmWorkshop() {
  const { playNote, playCorrectSound, playIncorrectSound } = useAudio()
  const [currentPattern, setCurrentPattern] = useState<RhythmPattern>(RHYTHM_PATTERNS[0])
  const [userPattern, setUserPattern] = useState<string[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle')
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0)

  const audioContextRef = useRef<AudioContext | null>(null)
  const drumSound = useCallback((duration: number) => {
    const audioContext = audioContextRef.current
    if (!audioContext) return

    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    // Create a drum-like sound
    oscillator.frequency.setValueAtTime(150, audioContext.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 0.1)
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.1)
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }, [])

  const playPattern = useCallback(async () => {
    setIsPlaying(true)
    setIsListening(false)
    setUserPattern([])
    setFeedback('idle')

    const audioContext = audioContextRef.current
    if (!audioContext) return

    // Play each note in the pattern with delay
    for (let i = 0; i < currentPattern.pattern.length; i++) {
      const duration = currentPattern.pattern[i]
      const ms = DURATION_MS[duration] || 1000

      // Visual feedback
      setCurrentNoteIndex(i)

      // Play drum sound
      drumSound(ms)

      await new Promise(resolve => setTimeout(resolve, ms))
    }

    setCurrentNoteIndex(-1)
    setIsPlaying(false)
    setIsListening(true)
  }, [currentPattern, drumSound])

  const addUserNote = useCallback((duration: string) => {
    if (!isListening) return

    const newPattern = [...userPattern, duration]
    setUserPattern(newPattern)

    // Play feedback sound
    playNote('c4')

    // Check if pattern is complete
    if (newPattern.length >= currentPattern.pattern.length) {
      checkAnswer(newPattern)
    }
  }, [isListening, userPattern, currentPattern, playNote])

  const checkAnswer = useCallback((pattern: string[]) => {
    const correct = pattern.every((note, i) => note === currentPattern.pattern[i])

    if (correct) {
      setFeedback('correct')
      playCorrectSound()
      setScore(s => s + 10 * level)

      setTimeout(() => {
        nextLevel()
      }, 1500)
    } else {
      setFeedback('incorrect')
      playIncorrectSound()

      setTimeout(() => {
        setUserPattern([])
        setFeedback('idle')
      }, 1500)
    }

    setIsListening(false)
  }, [currentPattern, level, playCorrectSound, playIncorrectSound])

  const nextLevel = useCallback(() => {
    const nextLevelIndex = (level % RHYTHM_PATTERNS.length)
    setLevel(l => l + 1)
    setCurrentPattern(RHYTHM_PATTERNS[nextLevelIndex])
    setUserPattern([])
    setFeedback('idle')
    setCurrentNoteIndex(-1)
  }, [level])

  const resetPattern = useCallback(() => {
    setUserPattern([])
    setFeedback('idle')
    setIsListening(false)
  }, [])

  return (
    <div className="game-container">
      <div className="game-header">
        <div className="level-info">
          <h2>节奏工坊</h2>
          <p>聆听并重现节奏</p>
        </div>
        <div className="score-display">
          <div className="score-value">{score}</div>
          <div className="score-label">得分</div>
        </div>
      </div>

      <div className="rhythm-display">
        <div className="pattern-name">{currentPattern.name}</div>

        {/* Pattern visualization */}
        <div className="pattern-visualization">
          {currentPattern.pattern.map((note, i) => (
            <div
              key={i}
              className={`pattern-note ${i === currentNoteIndex ? 'playing' : ''} ${
                i < userPattern.length
                  ? userPattern[i] === note ? 'correct' : 'incorrect'
                  : ''
              }`}
            >
              {NOTATION_SYMBOLS[note] || '♩'}
            </div>
          ))}
        </div>

        {/* Simplified notation display */}
        <div className="simplified-pattern">
          {currentPattern.displayPattern}
        </div>
      </div>

      {/* Play button */}
      {!isPlaying && !isListening && (
        <button
          onClick={playPattern}
          className="play-pattern-button"
          disabled={isPlaying}
        >
          🥁 播放节奏
        </button>
      )}

      {isPlaying && (
        <div className="playing-indicator">
          <span className="drum-emoji">🥁</span> 播放中...
        </div>
      )}

      {isListening && (
        <div className="listening-indicator">
          👂 你的回合！点击按钮重现节奏
        </div>
      )}

      {/* Rhythm input buttons */}
      <div className="rhythm-buttons">
        <button
          onClick={() => addUserNote('q')}
          disabled={!isListening}
          className="rhythm-button"
        >
          <span className="rhythm-symbol">♩</span>
          <span>四分音符</span>
        </button>
        <button
          onClick={() => addUserNote('e')}
          disabled={!isListening}
          className="rhythm-button"
        >
          <span className="rhythm-symbol">♫</span>
          <span>八分音符</span>
        </button>
        <button
          onClick={() => addUserNote('h')}
          disabled={!isListening}
          className="rhythm-button"
        >
          <span className="rhythm-symbol">𝅗𝅥</span>
          <span>二分音符</span>
        </button>
      </div>

      {/* User pattern display */}
      {userPattern.length > 0 && (
        <div className="user-pattern">
          <span>你的节奏: </span>
          {userPattern.map((note, i) => (
            <span key={i} className="user-pattern-note">
              {NOTATION_SYMBOLS[note] || '♩'}
            </span>
          ))}
        </div>
      )}

      {/* Reset button */}
      <button onClick={resetPattern} className="reset-button">
        重置
      </button>

      {/* Feedback */}
      {feedback === 'correct' && (
        <div className="feedback-message feedback-correct">
          🎵 完美节奏！
        </div>
      )}
      {feedback === 'incorrect' && (
        <div className="feedback-message feedback-incorrect">
          🔄 再试一次！
        </div>
      )}

      {/* Instructions */}
      <div className="instructions">
        <p>🎯 游戏说明：</p>
        <ol>
          <li>点击"播放节奏"聆听示范</li>
          <li>记住节奏的节拍和时值</li>
          <li>点击音符按钮重现相同的节奏</li>
        </ol>
      </div>
    </div>
  )
}
