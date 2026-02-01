import { memo, useCallback, useState } from 'react'
import { HighlightedKey } from '../types'
import './PianoKey.css'

interface PianoKeyProps {
    midiNote: number
    isBlack: boolean
    isActive: boolean
    highlight?: HighlightedKey
    onKeyDown: (midiNote: number) => void
    onKeyUp: (midiNote: number) => void
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function midiToNoteName(midi: number): string {
    const octave = Math.floor(midi / 12) - 1
    const noteName = NOTE_NAMES[midi % 12]
    return `${noteName}${octave}`
}

function PianoKey({
    midiNote,
    isBlack,
    isActive,
    highlight,
    onKeyDown,
    onKeyUp
}: PianoKeyProps) {
    const [isMouseDown, setIsMouseDown] = useState(false)

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault()
        setIsMouseDown(true)
        onKeyDown(midiNote)
    }, [midiNote, onKeyDown])

    const handleMouseUp = useCallback(() => {
        if (isMouseDown) {
            setIsMouseDown(false)
            onKeyUp(midiNote)
        }
    }, [midiNote, onKeyUp, isMouseDown])

    const handleMouseEnter = useCallback((e: React.MouseEvent) => {
        // Support drag-to-play
        if (e.buttons === 1) {
            setIsMouseDown(true)
            onKeyDown(midiNote)
        }
    }, [midiNote, onKeyDown])

    const handleMouseLeave = useCallback(() => {
        if (isMouseDown) {
            setIsMouseDown(false)
            onKeyUp(midiNote)
        }
    }, [midiNote, onKeyUp, isMouseDown])

    // Build class names
    const classNames = [
        'piano-key',
        isBlack ? 'black' : 'white',
        isActive ? 'active' : '',
        highlight ? `highlight-${highlight.color}` : '',
        highlight?.pulse ? 'pulse' : ''
    ].filter(Boolean).join(' ')

    // Get display text for white keys (show C notes)
    const noteName = midiToNoteName(midiNote)
    const showLabel = !isBlack && noteName.startsWith('C')

    return (
        <div
            className={classNames}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onTouchStart={() => onKeyDown(midiNote)}
            onTouchEnd={() => onKeyUp(midiNote)}
            data-note={noteName}
        >
            {showLabel && (
                <span className="key-label">{noteName}</span>
            )}
            {highlight?.label && (
                <span className="key-highlight-label">{highlight.label}</span>
            )}
        </div>
    )
}

export default memo(PianoKey)
