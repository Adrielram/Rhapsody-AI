import { tool } from '@langchain/core/tools';
import { z } from 'zod';

// ==================== TOOL DEFINITIONS ====================

// Tool 1: Highlight Keys
const highlightKeysTool = tool(
    async ({ notes, color, label }) => {
        return {
            success: true,
            highlighted: notes,
            color,
            label,
            action: {
                type: 'highlight',
                notes,
                color
            }
        };
    },
    {
        name: 'highlight_keys',
        description: 'Resalta teclas específicas en el piano virtual con un color. Usa esto para mostrar escalas, acordes o notas que el usuario debe tocar.',
        schema: z.object({
            notes: z.array(z.string()).describe('Notas a resaltar con octava, ej: ["C4", "E4", "G4"]'),
            color: z.enum(['blue', 'green', 'yellow', 'red']).describe('Color del resaltado: blue=tocar, green=correcto, red=incorrecto, yellow=acorde'),
            label: z.string().optional().describe('Etiqueta opcional para mostrar')
        })
    }
);

// Tool 2: Get Scale
const getScaleTool = tool(
    async ({ root, type, octave = 4 }) => {
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

        const scalePatterns = {
            major: [0, 2, 4, 5, 7, 9, 11],
            minor: [0, 2, 3, 5, 7, 8, 10],
            pentatonic: [0, 2, 4, 7, 9],
            blues: [0, 3, 5, 6, 7, 10],
            dorian: [0, 2, 3, 5, 7, 9, 10],
            mixolydian: [0, 2, 4, 5, 7, 9, 10]
        };

        const pattern = scalePatterns[type] || scalePatterns.major;
        const rootIndex = noteNames.indexOf(root.toUpperCase());

        if (rootIndex === -1) {
            return { error: `Nota raíz inválida: ${root}` };
        }

        const notes = pattern.map(interval => {
            const noteIndex = (rootIndex + interval) % 12;
            const noteOctave = octave + Math.floor((rootIndex + interval) / 12);
            return `${noteNames[noteIndex]}${noteOctave}`;
        });

        // Add octave note for complete scale
        notes.push(`${root.toUpperCase()}${octave + 1}`);

        return {
            scale: `${root} ${type}`,
            notes,
            pattern: pattern.map(i => i.toString())
        };
    },
    {
        name: 'get_scale',
        description: 'Obtiene las notas de una escala musical. Útil para enseñar escalas al usuario.',
        schema: z.object({
            root: z.string().describe('Nota raíz de la escala, ej: "C", "F#", "Bb"'),
            type: z.enum(['major', 'minor', 'pentatonic', 'blues', 'dorian', 'mixolydian']).describe('Tipo de escala'),
            octave: z.number().optional().describe('Octava inicial (default: 4)')
        })
    }
);

// Tool 3: Get Chord
const getChordTool = tool(
    async ({ root, type, inversion = 0 }) => {
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

        const chordPatterns = {
            major: [0, 4, 7],
            minor: [0, 3, 7],
            '7': [0, 4, 7, 10],
            maj7: [0, 4, 7, 11],
            min7: [0, 3, 7, 10],
            dim: [0, 3, 6],
            aug: [0, 4, 8],
            sus2: [0, 2, 7],
            sus4: [0, 5, 7]
        };

        const pattern = chordPatterns[type] || chordPatterns.major;
        const rootIndex = noteNames.indexOf(root.toUpperCase());

        if (rootIndex === -1) {
            return { error: `Nota raíz inválida: ${root}` };
        }

        let notes = pattern.map(interval => {
            const noteIndex = (rootIndex + interval) % 12;
            const noteOctave = 4 + Math.floor((rootIndex + interval) / 12);
            return `${noteNames[noteIndex]}${noteOctave}`;
        });

        // Apply inversions
        for (let i = 0; i < inversion && i < notes.length; i++) {
            const note = notes.shift();
            const match = note.match(/^([A-G]#?)(\d+)$/);
            if (match) {
                notes.push(`${match[1]}${parseInt(match[2]) + 1}`);
            }
        }

        return {
            chord: `${root}${type}`,
            notes,
            inversion
        };
    },
    {
        name: 'get_chord',
        description: 'Obtiene las notas de un acorde. Útil para enseñar acordes al usuario.',
        schema: z.object({
            root: z.string().describe('Nota raíz del acorde, ej: "C", "F#"'),
            type: z.enum(['major', 'minor', '7', 'maj7', 'min7', 'dim', 'aug', 'sus2', 'sus4']).describe('Tipo de acorde'),
            inversion: z.number().optional().describe('Inversión del acorde (0, 1, 2)')
        })
    }
);

// Tool 4: Set Practice Mode
const setPracticeModeTool = tool(
    async ({ mode, config }) => {
        return {
            success: true,
            mode,
            config,
            action: {
                type: 'set_practice_mode',
                mode,
                config
            }
        };
    },
    {
        name: 'set_practice_mode',
        description: 'Activa un modo de práctica guiada para el usuario.',
        schema: z.object({
            mode: z.enum(['scale_practice', 'chord_practice', 'free_play', 'ear_training']).describe('Modo de práctica'),
            config: z.object({
                scale: z.string().optional(),
                tempo: z.number().optional(),
                showHints: z.boolean().optional()
            }).optional().describe('Configuración del modo')
        })
    }
);

// Tool 5: Get Played Notes (simulated - actual data comes from frontend)
const getPlayedNotesTool = tool(
    async ({ count = 20 }) => {
        // In practice, this would be enhanced with actual played notes from state
        return {
            message: 'Para ver las notas tocadas, revisa el contexto de la conversación.',
            count
        };
    },
    {
        name: 'get_played_notes',
        description: 'Obtiene las últimas notas tocadas por el usuario para análisis.',
        schema: z.object({
            count: z.number().optional().describe('Cantidad de notas a obtener (default: 20)')
        })
    }
);

// Export all tools
export const musicTools = [
    highlightKeysTool,
    getScaleTool,
    getChordTool,
    setPracticeModeTool,
    getPlayedNotesTool
];

// Function to execute tool calls
export async function executeToolCall(name, args) {
    const toolMap = {
        highlight_keys: highlightKeysTool,
        get_scale: getScaleTool,
        get_chord: getChordTool,
        set_practice_mode: setPracticeModeTool,
        get_played_notes: getPlayedNotesTool
    };

    const tool = toolMap[name];
    if (!tool) {
        throw new Error(`Unknown tool: ${name}`);
    }

    return await tool.invoke(args);
}
