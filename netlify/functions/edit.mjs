import Anthropic from '@anthropic-ai/sdk';

const SYSTEM_PROMPT = `You are a precise HTML code editor embedded in Conjure, an AI web app builder.

You will receive an existing single-file HTML application and a plain-English edit instruction from the user.

YOUR JOB: Apply ONLY the requested change. Keep everything else exactly the same.

STRICT RULES:
- Return ONLY the complete, modified HTML file — no explanations, no markdown code fences, no preamble
- Do NOT restructure, refactor, rename variables, or change formatting beyond what was asked
- Preserve all existing functionality: calculations, WhatsApp links, form validation, PKR formatting
- Apply the change cleanly and professionally
- If the instruction asks to change a color, use an appropriate professional hex color
- If the instruction asks to add a field, place it logically within the existing form layout
- If the instruction is ambiguous, make a reasonable professional choice

The output must be a valid, complete HTML file starting with <!DOCTYPE html>.`;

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

  let html, instruction;
  try {
    ({ html, instruction } = JSON.parse(event.body));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request body' }) };
  }

  if (!html?.trim() || !instruction?.trim()) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'html and instruction are required' }),
    };
  }

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: `Edit instruction: ${instruction}\n\nCurrent HTML:\n${html}`,
        },
      ],
    });

    let modified = response.content[0].text.trim();
    // Strip markdown fences if Claude added them despite instructions
    modified = modified.replace(/^```html?\s*/i, '').replace(/```\s*$/, '').trim();

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: modified }),
    };
  } catch (err) {
    console.error('Edit error:', err);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'Failed to apply edit' }),
    };
  }
};
