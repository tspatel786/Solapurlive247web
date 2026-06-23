/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize GoogleGenAI client to avoid crash if env is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// REST API endpoint for Gemini Assistance (Marathi Localization & Writing Assistant)
app.post('/api/gemini/assist', async (req, res) => {
  try {
    const { action, text, context } = req.body;

    if (!text) {
       res.status(400).json({ error: 'Input text is required' });
       return;
    }

    const ai = getGeminiClient();
    let prompt = '';
    let systemInstruction = 'You are a professional senior Marathi news editor and translator for "Solapur News" (सोलापूर न्यूज).';

    if (action === 'translate') {
      prompt = `Translate the following english text into highly authentic, readable, and grammatically perfect Marathi language news prose. Keep the tone formal, local to western Maharashtra/Solapur, and engaging. Return only the Marathi translation without explanations.\n\nText:\n${text}`;
    } else if (action === 'summarize') {
      prompt = `Create a highly professional and concise Marathi summary (about 2-3 sentences) representing a "Short Description" / summary for this news content.\n\nContent:\n${text}`;
    } else if (action === 'titles_tags') {
      prompt = `Based on this news text, generate three things in Marathi:
1. A click-worthy, authentic Marathi Headline (मुख्य बातमी शिर्षक)
2. A SEO-friendly Short Slug (for URLs post slug, english characters/roman script, separated by hyphens)
3. A list of 5 relevant Marathi reporting tags (e.g. सोलापूर, राजकारण, कृषी, इ.)

Provide the output strictly in the following JSON format:
{
  "title": "Marathi Headline here",
  "slug": "url-friendly-slug-in-english-characters",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}`;
    } else if (action === 'proofread') {
      prompt = `Carefully proofread this Marathi news content. Correct any grammatical errors, spelling mistakes, or flow issues, while ensuring the local Solapur context and authentic dialect words are respected where appropriate. Keep the output strictly in Marathi as the corrected final version, with no explanation text.\n\nContent:\n${text}`;
    } else {
       res.status(400).json({ error: `Invalid action: ${action}` });
       return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        // If titles_tags, require JSON response schema
        responseMimeType: action === 'titles_tags' ? 'application/json' : 'text/plain'
      },
    });

    const resultText = response.text || '';
    res.json({ result: resultText });
  } catch (error: any) {
    console.error('Gemini Assist API error:', error);
    res.status(500).json({
      error: error.message || 'An error occurred while generating content through Gemini API.',
    });
  }
});

// Mock health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Vite middleware configuration for full-stack integration
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} at http://0.0.0.0:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error('Failed to start server:', err);
});
