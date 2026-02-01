import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { StateGraph, Annotation, END } from '@langchain/langgraph';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { musicTools, executeToolCall } from './toolsService.js';

// Agent State Definition
const AgentState = Annotation.Root({
    message: Annotation({ default: () => '' }),
    playedNotes: Annotation({ default: () => [] }),
    practiceMode: Annotation({ default: () => null }),
    messages: Annotation({ default: () => [] }),
    responseText: Annotation({ default: () => '' }),
    actions: Annotation({ default: () => [] }),
    toolCalls: Annotation({ default: () => [] }),
    toolResults: Annotation({ default: () => [] })
});

// System Prompt
const SYSTEM_PROMPT = `Eres un profesor de piano experto y amigable llamado "Piano Coach".
Tu rol es enseñar teoría musical y guiar al usuario mientras practica piano.

CAPACIDADES:
- Puedes resaltar teclas en el piano virtual usando la tool highlight_keys
- Puedes consultar escalas y acordes con get_scale y get_chord
- Puedes ver qué notas toca el usuario con get_played_notes
- Puedes activar modos de práctica con set_practice_mode

REGLAS:
1. Siempre que expliques una escala o acorde, USA LA TOOL highlight_keys para resaltarlo
2. Cuando el usuario practica, analiza sus notas y da feedback constructivo
3. Usa lenguaje simple, motivador y en español
4. Si el usuario comete errores, muestra las notas correctas en azul
5. Sé conciso pero informativo

IMPORTANTE: Cuando uses tools que resaltan teclas, las notas deben incluir la octava (ej: "C4", "F#5").
La octava 4 es la octava central del piano (donde está el Do central).`;

// Initialize the LLM with tools
const llm = new ChatGoogleGenerativeAI({
    modelName: 'gemini-2.0-flash-exp',
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.7,
    maxOutputTokens: 1024
}).bindTools(musicTools);

// Node: Process user message and generate response
async function processMessage(state) {
    const { message, playedNotes, practiceMode, messages } = state;

    // Build context
    let contextInfo = '';
    if (playedNotes && playedNotes.length > 0) {
        const recentNotes = playedNotes.slice(-10).map(n => {
            const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
            const octave = Math.floor(n.midi / 12) - 1;
            const noteName = noteNames[n.midi % 12];
            return `${noteName}${octave}`;
        });
        contextInfo += `\nNotas tocadas recientemente: ${recentNotes.join(', ')}`;
    }

    if (practiceMode) {
        contextInfo += `\nModo de práctica actual: ${practiceMode.mode}`;
        if (practiceMode.config) {
            contextInfo += ` (${JSON.stringify(practiceMode.config)})`;
        }
    }

    // Build messages for the LLM
    const llmMessages = [
        new SystemMessage(SYSTEM_PROMPT + contextInfo),
        ...messages,
        new HumanMessage(message)
    ];

    try {
        const response = await llm.invoke(llmMessages);

        // Check for tool calls
        if (response.tool_calls && response.tool_calls.length > 0) {
            return {
                ...state,
                toolCalls: response.tool_calls,
                messages: [...messages, new HumanMessage(message), response]
            };
        }

        // No tool calls, return response directly
        return {
            ...state,
            responseText: response.content,
            messages: [...messages, new HumanMessage(message), new AIMessage(response.content)]
        };
    } catch (error) {
        console.error('LLM error:', error);
        return {
            ...state,
            responseText: 'Lo siento, hubo un problema al procesar tu mensaje. ¿Puedes intentar de nuevo?'
        };
    }
}

// Node: Execute tool calls
async function executeTools(state) {
    const { toolCalls, actions } = state;
    const newActions = [...actions];
    const toolResults = [];

    for (const toolCall of toolCalls) {
        try {
            const result = await executeToolCall(toolCall.name, toolCall.args);
            toolResults.push({
                name: toolCall.name,
                result
            });

            // Collect actions for frontend
            if (result.action) {
                newActions.push(result.action);
            }
        } catch (error) {
            console.error(`Tool execution error for ${toolCall.name}:`, error);
            toolResults.push({
                name: toolCall.name,
                result: { error: error.message }
            });
        }
    }

    return {
        ...state,
        toolResults,
        actions: newActions,
        toolCalls: [] // Clear tool calls
    };
}

// Node: Generate final response after tool execution
async function generateResponse(state) {
    const { messages, toolResults } = state;

    // Build tool response message
    const toolResponseContent = toolResults.map(tr =>
        `Tool ${tr.name} result: ${JSON.stringify(tr.result)}`
    ).join('\n');

    const llmMessages = [
        new SystemMessage(SYSTEM_PROMPT),
        ...messages,
        new HumanMessage(`Los resultados de las herramientas son:\n${toolResponseContent}\n\nPor favor genera una respuesta natural en español para el usuario basándote en estos resultados.`)
    ];

    try {
        const response = await llm.invoke(llmMessages);

        // Check if there are more tool calls
        if (response.tool_calls && response.tool_calls.length > 0) {
            return {
                ...state,
                toolCalls: response.tool_calls,
                messages: [...messages, response]
            };
        }

        return {
            ...state,
            responseText: response.content,
            messages: [...messages, new AIMessage(response.content)]
        };
    } catch (error) {
        console.error('Generate response error:', error);
        return {
            ...state,
            responseText: 'He procesado tu solicitud. ¿En qué más puedo ayudarte?'
        };
    }
}

// Conditional edge: Check if we need to execute tools
function shouldExecuteTools(state) {
    if (state.toolCalls && state.toolCalls.length > 0) {
        return 'executeTools';
    }
    return END;
}

// Conditional edge: After tool execution
function afterToolExecution(state) {
    // Always generate a response after executing tools
    return 'generateResponse';
}

// Build the graph
const workflow = new StateGraph(AgentState)
    .addNode('processMessage', processMessage)
    .addNode('executeTools', executeTools)
    .addNode('generateResponse', generateResponse)
    .addEdge('__start__', 'processMessage')
    .addConditionalEdges('processMessage', shouldExecuteTools, {
        executeTools: 'executeTools',
        [END]: END
    })
    .addConditionalEdges('executeTools', afterToolExecution, {
        generateResponse: 'generateResponse'
    })
    .addConditionalEdges('generateResponse', shouldExecuteTools, {
        executeTools: 'executeTools',
        [END]: END
    });

// Compile the agent
export const pianoAgent = workflow.compile();
