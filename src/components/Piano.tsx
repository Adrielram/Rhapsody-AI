import { memo, useCallback } from 'react'
import PianoKey from './PianoKey'
import { HighlightedKey } from '../types'
import './Piano.css'

interface PianoProps {
    activeKeys: Set<number>
    highlightedKeys: HighlightedKey[]
    onKeyPress: (midiNote: number, velocity: number) => void
    onKeyRelease: (midiNote: number) => void
}

// Piano range: A0 (21) to C8 (108) = 88 keys
const FIRST_NOTE = 21 // A0
const LAST_NOTE = 108 // C8

// Note names for checking black keys
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function isBlackKey(midiNote: number): boolean {
    const noteName = NOTE_NAMES[midiNote % 12]
    return noteName.includes('#')
}

function midiToNoteName(midi: number): string {
    const octave = Math.floor(midi / 12) - 1
    const noteName = NOTE_NAMES[midi % 12]
    return `${noteName}${octave}`
}

function Piano({ activeKeys, highlightedKeys, onKeyPress, onKeyRelease }: PianoProps) {
    // Create array of keys
    const keys = []
    for (let midi = FIRST_NOTE; midi <= LAST_NOTE; midi++) {
        keys.push(midi)
    }

    // Find highlight for a key
    const getHighlight = useCallback((midiNote: number): HighlightedKey | undefined => {
        const noteName = midiToNoteName(midiNote)
        return highlightedKeys.find(h => h.note === noteName)
    }, [highlightedKeys])

    // Handle mouse/touch events for virtual piano
    const handleKeyDown = useCallback((midiNote: number) => {
        onKeyPress(midiNote, 100) // Default velocity for mouse clicks
    }, [onKeyPress])

    const handleKeyUp = useCallback((midiNote: number) => {
        onKeyRelease(midiNote)
    }, [onKeyRelease])

    return (
        <div className="piano-container">
            <div className="piano">
                <div className="piano-keys">
                    {keys.map(midi => {
                        const isBlack = isBlackKey(midi)
                        const isActive = activeKeys.has(midi)
                        const highlight = getHighlight(midi)

                        return (
                            <PianoKey
                                key={midi}
                                midiNote={midi}
                                isBlack={isBlack}
                                isActive={isActive}
                                highlight={highlight}
                                onKeyDown={handleKeyDown}
                                onKeyUp={handleKeyUp}
                            />
                        )
                    })}
                </div>
            </div>

            {/* Legend */}
            <div className="piano-legend">
                <div className="legend-item">
                    <span className="legend-color" style={{ background: 'var(--color-key-highlight-blue)' }} />
                    <span>Toca esta nota</span>
                </div>
                <div className="legend-item">
                    <span className="legend-color" style={{ background: 'var(--color-key-highlight-green)' }} />
                    <span>Correcto</span>
                </div>
                <div className="legend-item">
                    <span className="legend-color" style={{ background: 'var(--color-key-highlight-red)' }} />
                    <span>Incorrecto</span>
                </div>
                <div className="legend-item">
                    <span className="legend-color" style={{ background: 'var(--color-key-highlight-yellow)' }} />
                    <span>Acorde</span>
                </div>
            </div>
        </div>
    )
}

export default memo(Piano)
