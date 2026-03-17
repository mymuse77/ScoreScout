export interface RhythmPattern {
  id: string
  name: string
  pattern: string[] // Array of note durations: 'q' (quarter), 'e' (eighth), 'h' (half), etc.
  displayPattern: string // Visual representation like "X X | X -"
}

export interface ComposedNote {
  noteId: string
  position: number // Position in the composition
}

export const RHYTHM_PATTERNS: RhythmPattern[] = [
  {
    id: 'pattern1',
    name: '简单节拍',
    pattern: ['q', 'q', 'q', 'q'],
    displayPattern: 'X X X X',
  },
  {
    id: 'pattern2',
    name: '交替节奏',
    pattern: ['q', 'q', 'h'],
    displayPattern: 'X X | X -',
  },
  {
    id: 'pattern3',
    name: '八分音符',
    pattern: ['e', 'e', 'e', 'e', 'q', 'q'],
    displayPattern: 'XX XX | X X',
  },
  {
    id: 'pattern4',
    name: '复合节奏',
    pattern: ['q', 'e', 'e', 'q', 'h'],
    displayPattern: 'X XX | X | X -',
  },
]

// Duration to milliseconds mapping (at 60 BPM)
export const DURATION_MS: Record<string, number> = {
  'w': 4000,  // whole note
  'h': 2000,  // half note
  'q': 1000,  // quarter note
  'e': 500,   // eighth note
  's': 250,   // sixteenth note
}

// Visual symbols for notation
export const NOTATION_SYMBOLS: Record<string, string> = {
  'w': '𝅗𝅥',
  'h': '𝅗𝅥',
  'q': '♩',
  'e': '♫',
  's': '𝅘𝅥𝅯',
}
