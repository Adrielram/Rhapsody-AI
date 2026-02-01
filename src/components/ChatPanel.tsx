import { useState, useCallback, useRef, useEffect } from 'react'
import { Note, PracticeMode, Message, AgentAction } from '../types'
import { sendMessage } from '../services/aiService'
import './ChatPanel.css'

interface ChatPanelProps {
    playedNotes: Note[]
    practiceMode: PracticeMode | null
    onAgentAction: (action: AgentAction) => void
}

function ChatPanel({ playedNotes, practiceMode, onAgentAction }: ChatPanelProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: '¡Hola! 👋 Soy tu Piano Coach. Puedo ayudarte a aprender teoría musical, practicar escalas, acordes y más.\n\nPrueba preguntarme:\n• "Enséñame la escala de Do mayor"\n• "¿Qué es un acorde de séptima?"\n• "Quiero practicar arpegios"',
            timestamp: Date.now()
        }
    ])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Send message handler
    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault()

        const trimmedInput = input.trim()
        if (!trimmedInput || isLoading) return

        // Add user message
        const userMessage: Message = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: trimmedInput,
            timestamp: Date.now()
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        try {
            // Send to AI service
            const response = await sendMessage(trimmedInput, playedNotes, practiceMode)

            // Add assistant message
            const assistantMessage: Message = {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                content: response.text,
                timestamp: Date.now(),
                actions: response.actions
            }

            setMessages(prev => [...prev, assistantMessage])

            // Execute actions
            if (response.actions) {
                response.actions.forEach(action => {
                    onAgentAction(action)
                })
            }
        } catch (error) {
            console.error('Chat error:', error)

            const errorMessage: Message = {
                id: `error-${Date.now()}`,
                role: 'assistant',
                content: 'Lo siento, hubo un error al procesar tu mensaje. Por favor, intenta de nuevo.',
                timestamp: Date.now()
            }

            setMessages(prev => [...prev, errorMessage])
        } finally {
            setIsLoading(false)
            inputRef.current?.focus()
        }
    }, [input, isLoading, playedNotes, practiceMode, onAgentAction])

    // Format message content with markdown-like formatting
    const formatContent = (content: string) => {
        return content.split('\n').map((line, i) => {
            // Handle bullet points
            if (line.startsWith('• ') || line.startsWith('- ')) {
                return <li key={i}>{line.slice(2)}</li>
            }
            // Handle numbered lists
            if (/^\d+\.\s/.test(line)) {
                return <li key={i}>{line.replace(/^\d+\.\s/, '')}</li>
            }
            // Regular paragraph
            return line ? <p key={i}>{line}</p> : <br key={i} />
        })
    }

    return (
        <div className="chat-panel">
            <div className="chat-header">
                <h2>💬 Piano Coach</h2>
                <span className="chat-status">
                    {isLoading ? 'Pensando...' : 'En línea'}
                </span>
            </div>

            <div className="chat-messages">
                {messages.map(message => (
                    <div
                        key={message.id}
                        className={`message ${message.role}`}
                    >
                        <div className="message-content">
                            {formatContent(message.content)}
                        </div>
                        <span className="message-time">
                            {new Date(message.timestamp).toLocaleTimeString('es', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </span>
                    </div>
                ))}

                {isLoading && (
                    <div className="message assistant loading">
                        <div className="typing-indicator">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <form className="chat-input-form" onSubmit={handleSubmit}>
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Escribe tu pregunta..."
                    disabled={isLoading}
                    className="chat-input"
                />
                <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="btn btn-primary send-button"
                >
                    {isLoading ? '...' : '→'}
                </button>
            </form>
        </div>
    )
}

export default ChatPanel
