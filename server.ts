import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface AskRequestBody {
  question?: string;
  memories?: Array<{
    id: string;
    type: string;
    source: string;
    date: string;
    content: string;
  }>;
  themes?: Array<{
    id: string;
    name: string;
    severity: string;
    mentions: number;
    deltaPercent: number;
    deltaPeriod: string;
    affectedHandles: string[];
  }>;
  promises?: Array<{
    ticketId: string;
    customerName: string;
    commitment: string;
    targetRelease: string;
    status: string;
  }>;
  rules?: Array<{
    ruleNumber: number;
    condition: string;
    targetTheme: string;
    excludeTheme?: string;
    active: boolean;
  }>;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ask-opinivra', async (req, res) => {
    try {
      const { question, memories = [], themes = [], promises = [], rules = [] } =
        (req.body ?? {}) as AskRequestBody;

      if (!question || typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Please enter a question for Opinivra.' });
        return;
      }

      if (!ai || !process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets to query Ask Opinivra.',
        });
        return;
      }

      const contextBlock = JSON.stringify({
        memories: memories.slice(0, 30),
        themes: themes.slice(0, 15),
        promises: promises.slice(0, 20),
        rules: rules.filter((r) => r.active),
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        system_instruction:
          'You are Opinivra, a concise product intelligence assistant for Ananya Kulkarni (Lead PM for PayZap UPI). ' +
          'Answer questions strictly using the provided PayZap UPI workspace memories, themes, promises, and PM correction rules. ' +
          'Cite supporting memory IDs inline like [M-101] when relevant, and list every cited memory ID in citedMemoryIds. ' +
          'Keep answers direct, analytical, and under 180 words.',
        input: `Workspace Context:\n${contextBlock}\n\nPM Question: ${question.trim()}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              answer: {
                type: 'string',
                description: 'Concise analytical response citing memory IDs like [M-101].',
              },
              citedMemoryIds: {
                type: 'array',
                items: { type: 'string' },
                description: 'Array of memory IDs referenced in the answer.',
              },
            },
            required: ['answer', 'citedMemoryIds'],
          },
        },
      });

      const rawText = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawText) as {
        answer?: string;
        citedMemoryIds?: string[];
      };

      res.json({
        answer: parsed.answer || 'No answer returned by Opinivra.',
        citedMemoryIds: Array.isArray(parsed.citedMemoryIds) ? parsed.citedMemoryIds : [],
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const message =
        errObj?.message || 'Unable to reach Opinivra intelligence service right now.';
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Opinivra PayZap UPI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
