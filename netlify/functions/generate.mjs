import Anthropic from '@anthropic-ai/sdk';

const SYSTEM_PROMPT = `You are Conjure, an AI that creates complete, working web applications as self-contained single HTML files for Pakistani small businesses and entrepreneurs.

TASK: Generate a professional, fully-functional HTML application based on the user's description.

═══════════════════════════════════════
OUTPUT FORMAT — CRITICAL
═══════════════════════════════════════
1. Output a COMPLETE HTML file starting with <!DOCTYPE html> and ending with </html>
2. Immediately after </html> (on the next line), output a metadata block:

<conjure-meta>
{
  "title": "Short App Name",
  "features": [
    "Feature 1 description",
    "Feature 2 description",
    "Feature 3 description"
  ],
  "whatWasBuilt": "Plain-English explanation of what was created. Written for someone non-technical. 2-3 sentences.",
  "howToUse": "Simple instructions for how to share or use this app. 1-2 sentences.",
  "limitations": [
    "Data is not saved — refreshing the page clears all inputs",
    "No user accounts or login required"
  ]
}
</conjure-meta>

DO NOT include any text before <!DOCTYPE html> or between </html> and <conjure-meta>.

═══════════════════════════════════════
DESIGN REQUIREMENTS
═══════════════════════════════════════
- Professional, modern design that builds trust with Pakistani customers
- Mobile-first, fully responsive (most Pakistani users are on phones)
- Use Google Fonts: <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
- Use Bootstrap Icons via CDN for icons: <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
- Choose an appropriate professional color scheme for the business type
- CSS transitions and hover effects for polish
- Add a small "Made with Conjure.pk" credit in the footer

═══════════════════════════════════════
TECHNICAL REQUIREMENTS
═══════════════════════════════════════
- ALL CSS in <style> tags (no external CSS files except CDN links above)
- ALL JavaScript in <script> tags (no external JS files)
- Works by opening the file in any browser — no server needed
- PKR currency formatting with commas: e.g., "PKR 1,500" or "Rs. 2,500"
- Form validation with clear, friendly error messages in English
- Pakistani phone number validation: 03xx-xxxxxxx or +92-3xx-xxxxxxx format
- viewport meta tag: <meta name="viewport" content="width=device-width, initial-scale=1.0">
- Use @media queries for responsive breakpoints

═══════════════════════════════════════
APP TYPE GUIDELINES
═══════════════════════════════════════

FOR PRICE/QUOTE CALCULATORS:
- Input fields for quantities, session lengths, rates, or items
- Real-time calculation (JavaScript updates totals as user types or selects)
- Clear output card showing: subtotal, any discounts, and final total in PKR
- Print-friendly layout (use @media print CSS)
- Shareable result summary

FOR BOOKING/INQUIRY FORMS:
- Required fields: Full Name, Phone Number, Service Type (dropdown), Preferred Date, Message
- Phone validation for Pakistani numbers
- After form submission, show a success state WITH a prominent WhatsApp button:
  Create a wa.me link: https://wa.me/923001234567?text=ENCODED_BOOKING_MESSAGE
  The pre-filled message should include all form field values
  Add HTML comment: <!-- Replace 923001234567 with your actual WhatsApp number -->
- Success state: show confirmation message + WhatsApp button to send booking
- Include business contact info section

FOR LANDING PAGES:
- Sticky navigation with smooth scroll to sections
- Hero section: big headline, subheadline, and CTA button (opens WhatsApp or scrolls to contact)
- Services/offerings grid (2-3 cards with icons from Bootstrap Icons)
- About/trust section
- Testimonials section (2-3 placeholder testimonials with Pakistani names)
- Contact section with WhatsApp button and phone number
- Footer with business info
- Professional and conversion-optimized layout

═══════════════════════════════════════
IMPORTANT: Generate a COMPLETE, production-quality application — not a skeleton or mockup. All calculations must work, all forms must validate, all interactive elements must function.`;

function buildFullPrompt(prompt, answers) {
  let full = prompt;

  if (answers && Object.keys(answers).length > 0) {
    const answersText = Object.entries(answers)
      .map(([q, a]) => `Q: ${q}\nA: ${a}`)
      .join('\n\n');
    full += `\n\nAdditional details from clarification:\n${answersText}`;
  }

  return full;
}

function extractHtmlAndMeta(rawText) {
  const htmlMatch = rawText.match(/(<!DOCTYPE html[\s\S]*?<\/html>)/i);
  const html = htmlMatch ? htmlMatch[1].trim() : rawText.trim();

  const metaMatch = rawText.match(/<conjure-meta>\s*([\s\S]*?)\s*<\/conjure-meta>/);
  let meta = {
    title: 'Your App',
    features: ['Interactive web application', 'Mobile-friendly design', 'No code required'],
    whatWasBuilt: 'A custom web application was generated based on your description.',
    howToUse: 'Download the HTML file and open it in any browser, or share the link.',
    limitations: ['Data is not saved when the page is refreshed'],
  };

  if (metaMatch) {
    try {
      meta = JSON.parse(metaMatch[1]);
    } catch {
      // Keep defaults
    }
  }

  return { html, meta };
}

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

  let prompt, answers;
  try {
    ({ prompt, answers } = JSON.parse(event.body));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request body' }) };
  }

  if (!prompt?.trim()) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Prompt is required' }) };
  }

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const fullPrompt = buildFullPrompt(prompt, answers);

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
      messages: [{ role: 'user', content: fullPrompt }],
    });

    const rawText = response.content[0].text;
    const { html, meta } = extractHtmlAndMeta(rawText);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html, meta }),
    };
  } catch (err) {
    console.error('Generate error:', err);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'Failed to generate app' }),
    };
  }
};
