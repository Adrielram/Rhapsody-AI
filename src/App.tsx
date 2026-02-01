import { useState, useCallback } from 'react'
import Piano from './components/Piano'
import ChatPanel from './components/ChatPanel'
import ControlPanel from './components/ControlPanel'
import { useMIDI } from './hooks/useMIDI'
import { useAudio } from './hooks/useAudio'
import { Note, PracticeMode, HighlightedKey } from './types'
import './styles/App.css'

function App() {
    // Estado de notas tocadas
    const [playedNotes, setPlayedNotes] = useState<Note[]>([])

    // Estado del modo de práctica
    const [practiceMode, setPracticeMode] = useState<PracticeMode | null>(null)

    // Teclas resaltadas por el agente
    const [highlightedKeys, setHighlightedKeys] = useState<HighlightedKey[]>([])

    // Teclas actualmente presionadas
    const [activeKeys, setActiveKeys] = useState<Set<number>>(new Set())

    // Hook de audio
    const { playNote, stopNote, isReady: audioReady, initAudio } = useAudio()

    // Handler para notas MIDI
    const handleNoteOn = useCallback((midiNote: number, velocity: number) => {
        // Agregar a notas tocadas
        const note: Note = {
            midi: midiNote,
            velocity,
            timestamp: Date.now()
        }
        setPlayedNotes(prev => [...prev.slice(-99), note])

        // Actualizar teclas activas
        setActiveKeys(prev => new Set([...prev, midiNote]))

        // Reproducir sonido
        playNote(midiNote, velocity)
    }, [playNote])

    const handleNoteOff = useCallback((midiNote: number) => {
        setActiveKeys(prev => {
            const next = new Set(prev)
            next.delete(midiNote)
            return next
        })
        stopNote(midiNote)
    }, [stopNote])

    // Hook MIDI
    const {
        isConnected,
        deviceName,
        error: midiError,
        requestAccess
    } = useMIDI(handleNoteOn, handleNoteOff)

    // Handler para acciones del agente
    const handleAgentAction = useCallback((action: {
        type: string
        notes?: string[]
        color?: string
        mode?: string
        config?: Record<string, unknown>
    }) => {
        switch (action.type) {
            case 'highlight':
                if (action.notes && action.color) {
                    const highlights: HighlightedKey[] = action.notes.map(note => ({
                        note,
                        color: action.color as 'blue' | 'green' | 'yellow' | 'red'
                    }))
                    setHighlightedKeys(highlights)
                }
                break
            case 'clear_highlight':
                setHighlightedKeys([])
                break
            case 'set_practice_mode':
                if (action.mode) {
                    setPracticeMode({
                        mode: action.mode,
                        config: action.config || {}
                    })
                }
                break
            case 'end_practice':
                setPracticeMode(null)
                setHighlightedKeys([])
                break
        }
    }, [])

    return (
        <div className="app">
            {/* Header */}
            <header className="app-header">
                <div className="header-content">
                    <h1 className="logo">
                        <span className="logo-icon">🎹</span>
                        Piano Coach
                    </h1>
                    <div className="connection-status">
                        <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`} />
                        <span className="status-text">
                            {isConnected ? deviceName : 'No MIDI conectado'}
                        </span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="app-main">
                {/* Left: Piano + Controls */}
                <div className="piano-section">
                    <ControlPanel
                        isConnected={isConnected}
                        audioReady={audioReady}
                        practiceMode={practiceMode}
                        onRequestMIDI={requestAccess}
                        onInitAudio={initAudio}
                        midiError={midiError}
                    />

                    <Piano
                        activeKeys={activeKeys}
                        highlightedKeys={highlightedKeys}
                        onKeyPress={handleNoteOn}
                        onKeyRelease={handleNoteOff}
                    />
                </div>

                {/* Right: Chat Panel */}
                <aside className="chat-section">
                    <ChatPanel
                        playedNotes={playedNotes}
                        practiceMode={practiceMode}
                        onAgentAction={handleAgentAction}
                    />
                </aside>
            </main>

            {/* Practice Mode Banner */}
            {practiceMode && (
                <div className="practice-banner animate-slide-up">
                    <span className="practice-icon">🎯</span>
                    <span className="practice-text">
                        Modo Práctica: {practiceMode.mode.replace('_', ' ')}
                    </span>
                </div>
            )}
        </div>
    )
}

export default App
