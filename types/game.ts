export interface Note {
  id: string
  name: string
  solfege: string
  octave: number
  vexFlowKey: string
}

export interface GameState {
  currentLevel: number
  score: number
  streak: number
  totalQuestions: number
  correctAnswers: number
}

export type NoteStatus = 'idle' | 'correct' | 'incorrect'

export const NOTES: Note[] = [
  { id: 'c4', name: 'C', solfege: '1', octave: 4, vexFlowKey: 'c/4' },
  { id: 'd4', name: 'D', solfege: '2', octave: 4, vexFlowKey: 'd/4' },
  { id: 'e4', name: 'E', solfege: '3', octave: 4, vexFlowKey: 'e/4' },
  { id: 'f4', name: 'F', solfege: '4', octave: 4, vexFlowKey: 'f/4' },
  { id: 'g4', name: 'G', solfege: '5', octave: 4, vexFlowKey: 'g/4' },
  { id: 'a4', name: 'A', solfege: '6', octave: 4, vexFlowKey: 'a/4' },
  { id: 'b4', name: 'B', solfege: '7', octave: 4, vexFlowKey: 'b/4' },
]

export const NOTE_FREQUENCIES: Record<string, number> = {
  'c4': 261.63,
  'd4': 293.66,
  'e4': 329.63,
  'f4': 349.23,
  'g4': 392.00,
  'a4': 440.00,
  'b4': 493.88,
}
