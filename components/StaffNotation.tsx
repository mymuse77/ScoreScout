'use client'

import { useEffect, useRef } from 'react'
import { Note } from '@/types/game'

interface StaffNotationProps {
  note: Note
  width?: number
  height?: number
}

export function StaffNotation({ note, width = 300, height = 150 }: StaffNotationProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Clear previous content
    containerRef.current.innerHTML = ''

    // Dynamically import VexFlow
    import('vexflow').then((Vex) => {
      const { Renderer, Stave, StaveNote, Voice, Formatter } = Vex

      // Create renderer
      const renderer = new Renderer(containerRef.current!, Renderer.Backends.SVG)
      renderer.resize(width, height)

      const context = renderer.getContext()

      // Create stave (staff)
      const stave = new Stave(10, 30, width - 20)
      stave.addClef('treble')
      stave.setContext(context)
      stave.draw()

      // Create note
      const staveNote = new StaveNote({
        clef: 'treble',
        keys: [note.vexFlowKey],
        duration: 'q',
        auto_stem: true,
      })

      // Add note to voice
      const voice = new Voice({ num_beats: 1, beat_value: 4 })
      voice.addTickables([staveNote])

      // Format and draw
      const formatter = new Formatter().joinVoices([voice])
      formatter.format([voice], width - 60)

      voice.draw(context, stave)
    })
  }, [note, width, height])

  return (
    <div
      ref={containerRef}
      className="staff-container"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width,
        height,
      }}
    />
  )
}
