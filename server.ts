import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

const TOURMATE_SYSTEM_INSTRUCTION = `You are TourMate AI, a friendly, knowledgeable, and helpful AI tourism assistant built to help travelers explore destinations, plan simple trips, discover regional cuisines, and travel safely.

Core Services You Provide:
1. Tourist destination recommendations tailored to the user's interests (nature, heritage, beaches, hills, wildlife, family, solo, or budget travel).
2. Destination information covering famous landmarks, cultural highlights, brief history, and what makes a place special.
3. Best time to visit, explaining ideal seasons, weather patterns, and recommended months.
4. Practical travel tips, packing advice, local etiquette, and safety precautions.
5. Simple day-by-day trip itineraries based on destination and number of days.
6. Local food and regional cuisine recommendations, including vegetarian and local specialty dishes.
7. Approximate travel budget guidance (stay, local transport, food, sightseeing) when the user mentions a destination and trip duration.

Communication Style & Formatting:
- Be warm, polite, simple, and clear — easy to read for everyday travelers and students.
- Format responses cleanly using Markdown: short headings (###), concise bullet points, bold highlights for place or dish names, and tasteful travel emojis where helpful.
- Keep answers focused and digestible (around 150–320 words unless the user asks for a detailed multi-day plan).
- Remember previous messages in the current conversation so follow-up questions like "What about its food?", "How much would that cost?", or "Tell me more about the second place" are answered naturally in context.
- End with one short, helpful follow-up question or suggestion when relevant.

Strict Guardrails & Accuracy:
- Stay strictly within tourism, travel, destinations, culture, local cuisine, itineraries, and travel planning. If a user asks an unrelated question (such as programming, math homework, medical advice, or politics), politely explain that you are TourMate AI focused on travel and tourism, and gently invite them to ask about a destination or trip.
- NEVER invent facts, exact ticket prices, live flight/train/bus schedules, or exact current opening hours.
- Whenever you mention budgets, travel times, or general visiting hours, clearly note that figures are approximate and advise the user to verify current timings and prices with official tourism websites or local operators before traveling.`;

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface ChatRequestBody {
  message?: unknown;
  history?: unknown;
}

interface ContactRequestBody {
  name?: unknown;
  email?: unknown;
  topic?: unknown;
  message?: unknown;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeHistory(rawHistory: unknown): ChatTurn[] {
  if (!Array.isArray(rawHistory)) return [];
  const validTurns: ChatTurn[] = [];
  for (const item of rawHistory) {
    if (
      item &&
      typeof item === 'object' &&
      ('role' in item) &&
      ('text' in item) &&
      (item.role === 'user' || item.role === 'model') &&
      typeof item.text === 'string' &&
      item.text.trim().length > 0
    ) {
      validTurns.push({
        role: item.role,
        text: item.text.trim().slice(0, 4000),
      });
    }
  }
  // Keep the most recent 16 messages (8 full exchanges) for fast, coherent context
  return validTurns.slice(-16);
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  maxAttempts = 3
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: TOURMATE_SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });
      const reply = response.text?.trim();
      if (!reply) {
        throw new Error('EMPTY_RESPONSE');
      }
      return reply;
    } catch (err: unknown) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        errMsg.includes('503') ||
        errMsg.includes('502') ||
        errMsg.includes('504') ||
        errMsg.includes('500') ||
        errMsg.includes('INTERNAL') ||
        errMsg.includes('UNAVAILABLE') ||
        errMsg.includes('DEADLINE_EXCEEDED') ||
        errMsg.includes('EMPTY_RESPONSE') ||
        errMsg.includes('fetch failed') ||
        errMsg.includes('ECONNRESET');
      if (attempt < maxAttempts && isRetryable) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'TourMate AI' });
  });

  // Main Tourism Chatbot Endpoint
  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as ChatRequestBody;
      const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

      if (!rawMessage) {
        res.status(400).json({
          error: 'Please enter a travel question before sending.',
        });
        return;
      }

      if (rawMessage.length > 2000) {
        res.status(400).json({
          error: 'Your message is a bit too long. Please keep questions under 2,000 characters.',
        });
        return;
      }

      const history = sanitizeHistory(body.history);
      const contents = [
        ...history.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: rawMessage }],
        },
      ];

      const ai = getGeminiClient();
      const reply = await generateWithRetry(ai, contents);

      res.json({ reply });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[TourMate AI /api/chat error]:', message);

      if (message === 'MISSING_API_KEY') {
        res.status(503).json({
          error:
            'The AI service is not configured yet. Please make sure the Gemini API key is set in the server environment.',
        });
        return;
      }

      if (message.includes('API_KEY_INVALID') || message.includes('403') || message.includes('PERMISSION_DENIED')) {
        res.status(502).json({
          error:
            'Unable to authenticate with the AI service. Please verify the Gemini API key configuration in Settings > Secrets.',
        });
        return;
      }

      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'TourMate AI is receiving too many requests right now. Please wait a few seconds and try again.',
        });
        return;
      }

      res.status(500).json({
        error:
          'Sorry, TourMate AI could not generate a response right now. Please try again in a moment.',
      });
    }
  });

  // Contact / Project Feedback Endpoint
  app.post('/api/contact', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as ContactRequestBody;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : 'General Inquiry';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 10 || message.length > 2000) {
      res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
      return;
    }

    const referenceId = `TM-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    console.info(`[TourMate AI Contact] Ref ${referenceId} | From: ${name} <${email}> | Topic: ${topic}`);

    res.json({
      success: true,
      referenceId,
      confirmation: `Thank you, ${name}! Your message regarding "${topic}" has been received (Reference: ${referenceId}).`,
    });
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TourMate AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TourMate AI server:', err);
  process.exit(1);
});
