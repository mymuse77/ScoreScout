'use client'

import { useState, useCallback, useRef } from 'react'
import { NOTES, NOTE_FREQUENCIES } from '@/types/game'
import { useAudio } from '@/hooks/useAudio'

interface ComposedNote {
  noteId: string
  duration: 'q' | 'e' | 'h' | 'w' // quarter, eighth, half, whole
}

export function LittleComposer() {
  const { playNote } = useAudio()
  const [composition, setComposition] = useState<ComposedNote[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [selectedDuration, setSelectedDuration] = useState<'q' | 'e' | 'h' | 'w'>('q')
  const audioContextRef = useRef<AudioContext | null>(null)

  const DURATION_LABELS: Record<string, string> = {
    'q': '四分音符',
    'e': '八分音符',
    'h': '二分音符',
    'w': '全音符',
  }

  const DURATION_MS: Record<string, number> = {
    'q': 500,
    'e': 250,
    'h': 1000,
    'w': 2000,
  }

  const addNote = useCallback((noteId: string) => {
    setComposition(prev => [...prev, { noteId, duration: selectedDuration }])
    playNote(noteId)
  }, [selectedDuration, playNote])

  const removeNote = useCallback((index: number) => {
    setComposition(prev => prev.filter((_, i) => i !== index))
  }, [])

  const clearComposition = useCallback(() => {
    setComposition([])
  }, [])

  const playComposition = useCallback(async () => {
    if (composition.length === 0) return

    setIsPlaying(true)
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    audioContextRef.current = audioContext

    for (let i = 0; i < composition.length; i++) {
      const composedNote = composition[i]
      const note = NOTES.find(n => n.id === composedNote.noteId)
      if (!note) continue

      const frequency = NOTE_FREQUENCIES[note.id]
      const duration = DURATION_MS[composedNote.duration]

      // Play the note
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime)
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0, audioContext.currentTime)
      gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.02)
      gainNode.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + 0.3)
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration / 1000)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + duration / 1000)

      // Wait for the duration
      await new Promise(resolve => setTimeout(resolve, duration))
    }

    setIsPlaying(false)
  }, [composition])

  const getNoteLabel = (noteId: string) => {
    const note = NOTES.find(n => n.id === noteId)
    return note ? `${note.solfege} (${note.name})` : noteId
  }

  const getDurationSymbol = (duration: string) => {
    switch (duration) {
      case 'q': return '♩'
      case 'e': return '♫'
      case 'h': return '𝅗𝅥'
      case 'w': return '𝅗𝅥𝅗𝅥'
      default: return '♩'
    }
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <div className="level-info">
          <h2>小小作曲家</h2>
          <p>创作你的旋律</p>
        </div>
      </div>

      {/* Composition canvas */}
      <div className="composition-canvas">
        <h3>🎼 你的作品</h3>
        {composition.length === 0 ? (
          <div className="empty-composition">
            点击下方的音符来创作你的旋律
          </div>
        ) : (
          <div className="composition-notes">
            {composition.map((item, index) => (
              <div
                key={index}
                className="composed-note"
                onClick={() => removeNote(index)}
              >
                <span className="note-symbol">{getDurationSymbol(item.duration)}</span>
                <span className="note-label">{getNoteLabel(item.noteId)}</span>
                <span className="remove-hint">×</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Duration selector */}
      <div className="duration-selector">
        <span>选择音符时值：</span>
        <div className="duration-buttons">
          {(['q', 'e', 'h', 'w'] as const).map((dur) => (
            <button
              key={dur}
              onClick={() => setSelectedDuration(dur)}
              className={`duration-button ${selectedDuration === dur ? 'selected' : ''}`}
            >
              <span className="duration-symbol">{getDurationSymbol(dur)}</span>
              <span>{DURATION_LABELS[dur]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Note selector */}
      <div className="note-selector">
        <span>点击添加音符：</span>
        <div className="note-buttons-grid">
          {NOTES.map((note) => (
            <button
              key={note.id}
              onClick={() => addNote(note.id)}
              disabled={isPlaying}
              className="composer-note-button"
            >
              <span className="note-solfege">{note.solfege}</span>
              <span className="note-name">{note.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Playback controls */}
      <div className="playback-controls">
        <button
          onClick={playComposition}
          disabled={isPlaying || composition.length === 0}
          className="play-composition-button"
        >
          {isPlaying ? '▶️ 播放中...' : '▶️ 播放作品'}
        </button>
        <button
          onClick={clearComposition}
          disabled={composition.length === 0}
          className="clear-button"
        >
          🗑️ 清空
        </button>
      </div>

      {/* Note count */}
      {composition.length > 0 && (
        <div className="composition-info">
          共 {composition.length} 个音符
        </div>
      )}

      {/* Instructions */}
      <div className="instructions">
        <p>🎯 创作说明：</p>
        <ol>
          <li>选择想要的音符时值（四分、八分等）</li>
          <li>点击音符按钮（1-7 Do-Si）添加到作品</li>
          <li>点击"播放作品"聆听你的创作</li>
          <li>点击音符可以删除它</li>
        </ol>
      </div>
    </div>
  )
}
