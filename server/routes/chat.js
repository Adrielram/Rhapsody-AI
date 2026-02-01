import { Router } from 'express';
import { pianoAgent } from '../services/agentService.js';

export const chatRouter = Router();

chatRouter.post('/', async (req, res) => {
    try {
        const { message, context } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Invoke the agent
        const result = await pianoAgent.invoke({
            message,
            playedNotes: context?.playedNotes || [],
            practiceMode: context?.practiceMode || null
        });

        res.json({
            text: result.responseText,
            actions: result.actions || []
        });
    } catch (error) {
        console.error('Chat route error:', error);
        res.status(500).json({
            error: 'Internal server error',
            text: 'Lo siento, hubo un error procesando tu mensaje. Por favor intenta de nuevo.'
        });
    }
});
