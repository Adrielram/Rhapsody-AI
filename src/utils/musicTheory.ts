// Music Theory Utilities

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

// Scale patterns (intervals from root)
const SCALE_PATTERNS: Record<string, number[]> = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    pentatonic: [0, 2, 4, 7, 9],
    blues: [0, 3, 5, 6, 7, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    harmonic_minor: [0, 2, 3, 5, 7, 8, 11],
    melodic_minor: [0, 2, 3, 5, 7, 9, 11]
}

// Chord patterns (intervals from root)
const CHORD_PATTERNS: Record<string, number[]> = {
    major: [0, 4, 7],
    minor: [0, 3, 7],
    '7': [0, 4, 7, 10],
    maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10],
    dim: [0, 3, 6],
    aug: [0, 4, 8],
    sus2: [0, 2, 7],
    sus4: [0, 5, 7],
    dim7: [0, 3, 6, 9],
    m7b5: [0, 3, 6, 10]
}

export function getNoteIndex(note: string): number {
    const cleanNote = note.replace(/\d+$/, '').toUpperCase()
    return NOTE_NAMES.indexOf(cleanNote)
}

export function midiToNoteName(midi: number): string {
    const octave = Math.floor(midi / 12) - 1
    const noteName = NOTE_NAMES[midi % 12]
    return `${noteName}${octave}`
}

export function noteNameToMidi(noteName: string): number {
    const match = noteName.match(/^([A-G]#?)(\d+)$/i)
    if (!match) return 60 // Default to C4

    const note = match[1].toUpperCase()
    const octave = parseInt(match[2])
    const noteIndex = NOTE_NAMES.indexOf(note)

    return (octave + 1) * 12 + noteIndex
}

export function getScale(root: string, type: string, octave: number = 4): string[] {
    const pattern = SCALE_PATTERNS[type] || SCALE_PATTERNS.major
    const rootIndex = getNoteIndex(root)

    if (rootIndex === -1) return []

    return pattern.map(interval => {
        const noteIndex = (rootIndex + interval) % 12
        const noteOctave = octave + Math.floor((rootIndex + interval) / 12)
        return `${NOTE_NAMES[noteIndex]}${noteOctave}`
    })
}

export function getChord(root: string, type: string, octave: number = 4, inversion: number = 0): string[] {
    const pattern = CHORD_PATTERNS[type] || CHORD_PATTERNS.major
    const rootIndex = getNoteIndex(root)

    if (rootIndex === -1) return []

    let notes = pattern.map(interval => {
        const noteIndex = (rootIndex + interval) % 12
        const noteOctave = octave + Math.floor((rootIndex + interval) / 12)
        return `${NOTE_NAMES[noteIndex]}${noteOctave}`
    })

    // Apply inversions
    for (let i = 0; i < inversion && i < notes.length; i++) {
        const note = notes.shift()!
        const match = note.match(/^([A-G]#?)(\d+)$/i)
        if (match) {
            const newOctave = parseInt(match[2]) + 1
            notes.push(`${match[1]}${newOctave}`)
        }
    }

    return notes
}

export function identifyChord(notes: string[]): string | null {
    if (notes.length < 3) return null

    // Get note indices without octaves
    const noteIndices = notes.map(n => getNoteIndex(n)).filter(i => i !== -1)
    if (noteIndices.length < 3) return null

    // Try each note as potential root
    for (let root = 0; root < 12; root++) {
        // Calculate intervals from this root
        const intervals = noteIndices.map(n => (n - root + 12) % 12).sort((a, b) => a - b)
        const intervalKey = intervals.join(',')

        // Check against known chord patterns
        for (const [chordType, pattern] of Object.entries(CHORD_PATTERNS)) {
            const patternKey = pattern.join(',')
            if (intervalKey === patternKey) {
                return `${NOTE_NAMES[root]}${chordType}`
            }
        }
    }

    return null
}

export function identifyScale(notes: string[]): string | null {
    if (notes.length < 5) return null

    // Get unique note indices
    const noteIndices = [...new Set(notes.map(n => getNoteIndex(n)))].filter(i => i !== -1)
    if (noteIndices.length < 5) return null

    // Try each note as potential root
    for (let root = 0; root < 12; root++) {
        const intervals = noteIndices.map(n => (n - root + 12) % 12).sort((a, b) => a - b)
        const intervalKey = intervals.join(',')

        for (const [scaleType, pattern] of Object.entries(SCALE_PATTERNS)) {
            const patternKey = pattern.join(',')
            if (intervalKey === patternKey) {
                return `${NOTE_NAMES[root]} ${scaleType}`
            }
        }
    }

    return null
}

// Get the next note in a scale
export function getNextScaleNote(currentNote: string, scale: string[], direction: 'up' | 'down' = 'up'): string | null {
    const currentIndex = scale.indexOf(currentNote)
    if (currentIndex === -1) return null

    if (direction === 'up') {
        return scale[currentIndex + 1] || null
    } else {
        return scale[currentIndex - 1] || null
    }
}
