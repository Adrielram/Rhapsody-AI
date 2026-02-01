import { Note, PracticeMode, AgentAction } from '../types'

const API_URL = '/api/chat'

interface ChatResponse {
    text: string
    actions?: AgentAction[]
}

export async function sendMessage(
    message: string,
    playedNotes: Note[],
    practiceMode: PracticeMode | null
): Promise<ChatResponse> {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message,
                context: {
                    playedNotes: playedNotes.slice(-50), // Last 50 notes
                    practiceMode
                }
            })
        })

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`)
        }

        const data = await response.json()
        return data as ChatResponse
    } catch (error) {
        console.error('AI Service error:', error)

        // Fallback response when server is not available
        return generateFallbackResponse(message)
    }
}

// Fallback responses when backend is not available
function generateFallbackResponse(message: string): ChatResponse {
    const lowerMessage = message.toLowerCase()

    // Scale requests
    if (lowerMessage.includes('escala') && lowerMessage.includes('mayor')) {
        const match = lowerMessage.match(/(?:de\s+)?([a-g]#?b?)\s*mayor/i)
        const root = match?.[1]?.toUpperCase() || 'C'
        const notes = getMajorScale(root)

        return {
            text: `¡Claro! La escala de ${root} Mayor tiene las siguientes notas:\n\n${notes.join(' - ')}\n\nLas he resaltado en el piano para que puedas practicar. ¡Toca cada nota de izquierda a derecha!`,
            actions: [
                {
                    type: 'highlight',
                    notes: notes.map(n => n + '4'),
                    color: 'blue'
                }
            ]
        }
    }

    if (lowerMessage.includes('escala') && lowerMessage.includes('menor')) {
        const match = lowerMessage.match(/(?:de\s+)?([a-g]#?b?)\s*menor/i)
        const root = match?.[1]?.toUpperCase() || 'A'
        const notes = getMinorScale(root)

        return {
            text: `La escala de ${root} menor natural tiene estas notas:\n\n${notes.join(' - ')}\n\n¡Practica tocando cada nota!`,
            actions: [
                {
                    type: 'highlight',
                    notes: notes.map(n => n + '4'),
                    color: 'blue'
                }
            ]
        }
    }

    // Chord requests
    if (lowerMessage.includes('acorde')) {
        if (lowerMessage.includes('séptima') || lowerMessage.includes('septima') || lowerMessage.includes('7')) {
            return {
                text: `Un acorde de séptima dominante se forma con:\n\n• Tónica (1ª)\n• Tercera mayor (3ª)\n• Quinta justa (5ª)\n• Séptima menor (7ª)\n\nPor ejemplo, Do7 = C - E - G - Bb\n\n¡Prueba tocarlo en el piano!`,
                actions: [
                    {
                        type: 'highlight',
                        notes: ['C4', 'E4', 'G4', 'Bb4'],
                        color: 'yellow'
                    }
                ]
            }
        }

        return {
            text: `Los acordes se forman apilando terceras:\n\n• Acorde Mayor: 1 - 3 - 5 (ej: C - E - G)\n• Acorde Menor: 1 - b3 - 5 (ej: C - Eb - G)\n• Acorde Disminuido: 1 - b3 - b5\n• Acorde Aumentado: 1 - 3 - #5\n\n¿Quieres que te enseñe algún acorde específico?`,
            actions: [
                {
                    type: 'highlight',
                    notes: ['C4', 'E4', 'G4'],
                    color: 'yellow'
                }
            ]
        }
    }

    // Practice requests
    if (lowerMessage.includes('practicar') || lowerMessage.includes('práctica')) {
        return {
            text: `¡Excelente que quieras practicar! Puedo ayudarte con:\n\n• Escalas (mayores, menores, pentatónicas)\n• Acordes y progresiones\n• Arpegios\n• Ejercicios de independencia de dedos\n\nDime qué te gustaría practicar y te guiaré paso a paso.`
        }
    }

    // Default
    return {
        text: `Entiendo tu pregunta. Como Piano Coach puedo ayudarte con:\n\n• Teoría musical (escalas, acordes, intervalos)\n• Práctica guiada\n• Análisis de lo que tocas\n\n¿Qué te gustaría aprender hoy?`
    }
}

// Helper functions for music theory
function getMajorScale(root: string): string[] {
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    const pattern = [0, 2, 4, 5, 7, 9, 11]
    const rootIndex = notes.indexOf(root.replace('b', '#'))

    if (rootIndex === -1) return ['C', 'D', 'E', 'F', 'G', 'A', 'B']

    return pattern.map(interval => notes[(rootIndex + interval) % 12])
}

function getMinorScale(root: string): string[] {
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    const pattern = [0, 2, 3, 5, 7, 8, 10]
    const rootIndex = notes.indexOf(root.replace('b', '#'))

    if (rootIndex === -1) return ['A', 'B', 'C', 'D', 'E', 'F', 'G']

    return pattern.map(interval => notes[(rootIndex + interval) % 12])
}
