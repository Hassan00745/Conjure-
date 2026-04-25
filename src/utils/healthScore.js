export function scoreApp(html) {
  const h = html.toLowerCase();

  const categories = [
    {
      name: 'Mobile Ready',
      icon: '📱',
      max: 20,
      score: Math.min(
        20,
        (h.includes('viewport') ? 10 : 0) +
          (h.includes('@media') ? 10 : 0)
      ),
      tip: 'Add viewport meta and CSS @media queries for a great mobile experience.',
    },
    {
      name: 'PKR Formatting',
      icon: '💰',
      max: 20,
      score: h.includes('pkr')
        ? 20
        : h.includes('rs.') || h.includes('rupee')
        ? 12
        : 0,
      tip: 'Format all prices as "PKR 1,500" so Pakistani customers recognise them instantly.',
    },
    {
      name: 'WhatsApp Ready',
      icon: '💬',
      max: 20,
      score: h.includes('wa.me') ? 20 : h.includes('whatsapp') ? 8 : 0,
      tip: 'Add a wa.me link so customers can reach you on WhatsApp with a single tap.',
    },
    {
      name: 'Form Validation',
      icon: '✅',
      max: 20,
      score: Math.min(
        20,
        (h.includes('required') ? 8 : 0) +
          (h.includes('error') || h.includes('invalid') ? 7 : 0) +
          (h.includes('pattern') ? 5 : 0)
      ),
      tip: 'Add required attributes and friendly error messages to prevent bad submissions.',
    },
    {
      name: 'Visual Polish',
      icon: '🎨',
      max: 20,
      score: Math.min(
        20,
        (h.includes('fonts.googleapis.com') ? 6 : 0) +
          (h.includes('transition') || h.includes(':hover') ? 7 : 0) +
          (h.includes('border-radius') ? 4 : 0) +
          (h.includes('box-shadow') || h.includes('gradient') ? 3 : 0)
      ),
      tip: 'Use Google Fonts, hover transitions, and rounded corners for a professional look.',
    },
  ];

  const overall = categories.reduce((s, c) => s + c.score, 0);
  return { overall, categories };
}

export function extractWhatsAppNumber(html) {
  const match = html.match(/wa\.me\/(\d{10,15})/);
  return match ? match[1] : null;
}

export function scoreColor(score) {
  if (score >= 80) return '#10b981'; // emerald
  if (score >= 55) return '#f59e0b'; // amber
  return '#ef4444'; // red
}

export function scoreLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Needs Work';
}
