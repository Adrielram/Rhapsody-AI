// Types for Piano Coach Application

export interface Note {
    midi: number
    velocity: number
    timestamp: number
    name?: string
}

export interface HighlightedKey {
    note: string  // e.g., "C4", "F#5"
    color: 'blue' | 'green' | 'yellow' | 'red'
    pulse?: boolean
    label?: string
}

export interface PracticeMode {
    mode: string
    config: {
        scale?: string
        tempo?: number
        showHints?: boolean
    }
}

export interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: number
    actions?: AgentAction[]
}

export interface AgentAction {
    type: 'highlight' | 'clear_highlight' | 'set_practice_mode' | 'end_practice'
    notes?: string[]
    color?: string
    mode?: string
    config?: Record<string, unknown>
}

export interface MIDIDevice {
    id: string
    name: string
    manufacturer: string
}

// Music theory types
export interface Scale {
    name: string
    root: string
    type: string
    notes: string[]
}

export interface Chord {
    name: string
    root: string
    type: string
    notes: string[]
    inversion?: number
}

// Agent state for LangGraph
export interface AgentState {
    messages: Message[]
    playedNotes: Note[]
    currentMode: string | null
    highlightedKeys: HighlightedKey[]
    pendingActions: AgentAction[]
}
