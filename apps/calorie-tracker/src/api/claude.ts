import Anthropic from '@anthropic-ai/sdk';
import type { AnalysisResult } from '../types';

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

export async function analyzeFood(base64: string, mimeType: 'image/jpeg' | 'image/png' | 'image/webp'): Promise<AnalysisResult> {
  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mimeType, data: base64 },
          },
          {
            type: 'text',
            text: `Du bist ein Ernährungsexperte. Analysiere dieses Bild und schätze die Kalorien.
Antworte NUR mit einem JSON-Objekt in dieser Form (kein Markdown, keine Erklärungen):
{
  "estimatedCalories": <gesamte kcal als Integer>,
  "confidence": "high" | "medium" | "low",
  "description": "<ein Satz was zu sehen ist>",
  "items": [{ "name": "<Speise>", "calories": <kcal> }],
  "disclaimer": "<kurzer Hinweis zur Schätzungenauigkeit>"
}
Verwende typische Schweizer/Europäische Portionsgrößen als Referenz.`,
          },
        ],
      },
    ],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  // Strip potential markdown fences
  const json = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
  return JSON.parse(json) as AnalysisResult;
}
