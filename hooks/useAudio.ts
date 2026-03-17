'use client'

import { useCallback, useRef, useEffect } from 'react'
import { NOTE_FREQUENCIES } from '@/types/game'

export function useAudio() {
  const audioContextRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return () => {
      audioContextRef.current?.close()
    }
  }, [])

  const playNote = useCallback((noteId: string) => {
    const audioContext = audioContextRef.current
    if (!audioContext) return

    const frequency = NOTE_FREQUENCIES[noteId]
    if (!frequency) return

    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime)
    oscillator.type = 'sine'

    // Envelope for piano-like sound
    gainNode.gain.setValueAtTime(0, audioContext.currentTime)
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.02)
    gainNode.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + 0.3)
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1.5)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 1.5)
  }, [])

  const playCorrectSound = useCallback(() => {
    const audioContext = audioContextRef.current
    if (!audioContext) return

    // Play a pleasant major triad
    const frequencies = [523.25, 659.25, 783.99] // C5, E5, G5
    frequencies.forEach((freq, i) => {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.05)
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0, audioContext.currentTime + i * 0.05)
      gainNode.gain.linearRampToValueAtTime(0.15, audioContext.currentTime + i * 0.05 + 0.02)
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + i * 0.05 + 0.5)

      oscillator.start(audioContext.currentTime + i * 0.05)
      oscillator.stop(audioContext.currentTime + i * 0.05 + 0.5)
    })
  }, [])

  const playIncorrectSound = useCallback(() => {
    const audioContext = audioContextRef.current
    if (!audioContext) return

    // Play a low "boop" sound
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.setValueAtTime(150, audioContext.currentTime)
    oscillator.type = 'sawtooth'

    gainNode.gain.setValueAtTime(0, audioContext.currentTime)
    gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.05)
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.3)
  }, [])

  return { playNote, playCorrectSound, playIncorrectSound }
}
