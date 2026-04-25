import Anthropic from '@anthropic-ai/sdk';

const SYSTEM_PROMPT = `You are Conjure's Prompt Coach. Your job is to decide if a user's web app description has enough detail to generate a high-quality, functional application.

The user is a Pakistani small business owner or entrepreneur with no technical background. They want one of:
1. A price/quote calculator (e.g., tutor fees, service pricing, delivery charges)
2. A booking/inquiry form (e.g., salon, tutoring, repair service)
3. A service landing page (e.g., freelancer portfolio, small business website)

The user may write in English, Roman Urdu (Hinglish), or Urdu script — understand all of these.

LENIENCY RULES — only ask for clarification if truly critical info is missing:
- Calculator: proceed unless you have no idea what is being calculated
- Form: proceed unless you have no idea what business/service it's for
- Landing page: proceed unless you have no idea what the business does
- If reasonable assumptions can fill the gaps, PROCEED without clarification

RESPOND WITH VALID JSON ONLY (no extra text, no markdown fences):
{
  "needsClarification": false,
  "summary": "One-sentence description of what you understood"
}

OR if clarification is genuinely needed:
{
  "needsClarification": true,
  "summary": "One-sentence description of what you understood so far",
  "questions": ["Specific question 1?", "Specific question 2?"]
}

Maximum 3 questions. Questions must be specific and answerable in one sentence.`;

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY is not configured' }),
    };
  }

  let prompt;
  try {
    ({ prompt } = JSON.parse(event.body));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request body' }) };
  }

  if (!prompt?.trim()) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Prompt is required' }) };
  }

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: prompt }],
    });

    let data;
    try {
      const text = response.content[0].text.trim();
      const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      data = JSON.parse(cleaned);
    } catch {
      data = { needsClarification: false, summary: 'Building your app now.' };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    };
  } catch (err) {
    console.error('Coach error:', err);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'Failed to analyze prompt' }),
    };
  }
};
