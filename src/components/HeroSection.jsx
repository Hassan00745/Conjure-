import { useState, useRef } from 'react';

const EXAMPLES = [
  {
    label: '🧮 Tutor calculator',
    prompt:
      'A fee calculator for a home tutor who charges PKR 800 per hour. Students can pick session length (1, 2, or 3 hours) and number of subjects (up to 5). Show the total fee with a breakdown.',
  },
  {
    label: '💅 Salon booking form',
    prompt:
      'A booking form for a beauty salon in Lahore that offers haircut, facial, manicure, and threading services. Collect customer name, phone number, service type, preferred date and time, and any special requests.',
  },
  {
    label: '💼 Freelancer landing page',
    prompt:
      'A professional landing page for a freelance graphic designer in Karachi who creates logos, social media posts, and business cards. Charges start from PKR 5,000. Include a portfolio section and a WhatsApp contact button.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '1',
    icon: '✏️',
    title: 'Describe what you want',
    desc: 'Write what you need in plain words — no technical knowledge required.',
  },
  {
    step: '2',
    icon: '⚡',
    title: 'Conjure builds it',
    desc: 'Our AI generates a complete, working web app with real functionality in seconds.',
  },
  {
    step: '3',
    icon: '🚀',
    title: 'Download & share',
    desc: 'Get a working HTML file you can share with anyone or put on your own website.',
  },
];

const PRICING = [
  {
    name: 'Free',
    price: 'PKR 0',
    period: '/month',
    features: ['3 generations per month', 'Download HTML files', 'Conjure watermark'],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Starter',
    price: 'PKR 999',
    period: '/month',
    features: ['20 generations per month', 'No watermark', 'Custom subdomain', 'Priority support'],
    cta: 'Get Starter',
    highlight: true,
  },
  {
    name: 'Pro',
    price: 'PKR 2,499',
    period: '/month',
    features: [
      'Unlimited generations',
      'Custom domain support',
      'Remix Gallery access',
      'API access (coming soon)',
    ],
    cta: 'Get Pro',
    highlight: false,
  },
];

export default function HeroSection({ onSubmit, onHistoryOpen, error }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef(null);
  const inputSectionRef = useRef(null);

  const handleExampleClick = (examplePrompt) => {
    setPrompt(examplePrompt);
    textareaRef.current?.focus();
    inputSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    await onSubmit(prompt.trim());
    setLoading(false);
  };

  return (
    <div className="min-h-screen">
      {/* ─── Hero ─── */}
      <section className="relative flex flex-col items-center justify-center min-h-screen px-4 pt-24 pb-16 text-center overflow-hidden">
        {/* Background glow */}
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
          }}
        />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 glass-card rounded-full px-4 py-1.5 mb-6 text-xs font-medium text-violet-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          AI-powered · No code required · Built for Pakistan
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-4 max-w-3xl">
          Turn your idea into a{' '}
          <span className="gradient-text">web app</span>
          {' '}— in seconds
        </h1>

        <p className="text-gray-400 text-base sm:text-lg max-w-xl mb-8 leading-relaxed">
          Describe what you want in plain words. Conjure generates a complete, working,
          shareable web app — no code, no tech skills, no dollars needed.
        </p>

        {/* Example chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              onClick={() => handleExampleClick(ex.prompt)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium glass-card-hover text-gray-300 hover:text-white transition-all active:scale-95"
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* ─── Main Input ─── */}
        <div ref={inputSectionRef} className="w-full max-w-2xl">
          <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-1 glow-violet-sm">
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your app in plain words… e.g. 'A booking form for my tailoring shop in Lahore that takes customer name, phone, and measurements'"
              rows={4}
              maxLength={1000}
              className="w-full bg-transparent px-5 pt-4 pb-2 text-white placeholder-gray-600 text-sm sm:text-base resize-none focus:outline-none leading-relaxed"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(e);
              }}
            />
            <div className="flex items-center justify-between px-5 pb-3">
              <span className="text-xs text-gray-600">
                {prompt.length}/1000 · Ctrl+Enter to submit
              </span>
              <button
                type="submit"
                disabled={!prompt.trim() || loading}
                className="btn-primary text-sm px-6 py-2.5 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">✦</span> Analyzing…
                  </>
                ) : (
                  <>✦ Conjure It</>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-3 px-4 py-2.5 rounded-xl bg-red-900/30 border border-red-500/30 text-red-300 text-sm text-left">
              ⚠ {error}
            </div>
          )}

          <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-600">
            <span>Free to start · No account needed</span>
            <button
              type="button"
              onClick={onHistoryOpen}
              className="text-violet-500 hover:text-violet-400 transition-colors underline underline-offset-2"
            >
              📂 My Apps
            </button>
          </div>
        </div>
      </section>

      {/* ─── How it works ─── */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              How Conjure works
            </h2>
            <p className="text-gray-400 text-sm sm:text-base">
              From idea to working app in under 30 seconds
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.step} className="glass-card rounded-2xl p-6 text-center">
                <div className="text-4xl mb-4">{step.icon}</div>
                <div className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1">
                  Step {step.step}
                </div>
                <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Use cases ─── */}
      <section className="py-16 px-4 bg-white/[0.02]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Built for Pakistani entrepreneurs
            </h2>
            <p className="text-gray-400 text-sm sm:text-base max-w-xl mx-auto">
              No USD payments. No confusing tools. Just describe what you need in plain words.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                emoji: '📐',
                title: 'Price Calculators',
                desc: 'Let customers calculate fees for your services — tutoring, tailoring, delivery — instantly.',
                examples: ['Tutor fee calculator', 'Delivery price estimator', 'Event catering quote'],
              },
              {
                emoji: '📅',
                title: 'Booking Forms',
                desc: 'Replace WhatsApp chaos with a proper booking form. Appointments go straight to your phone.',
                examples: ['Salon appointment form', 'Repair service inquiry', 'Consultation booking'],
              },
              {
                emoji: '🌐',
                title: 'Landing Pages',
                desc: 'A professional web presence for your services — shareable link, looks great on mobile.',
                examples: ['Freelancer portfolio', 'Service business page', 'Product launch page'],
              },
            ].map((uc) => (
              <div key={uc.title} className="glass-card-hover rounded-2xl p-5">
                <div className="text-3xl mb-3">{uc.emoji}</div>
                <h3 className="text-white font-semibold mb-2">{uc.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-4">{uc.desc}</p>
                <ul className="space-y-1">
                  {uc.examples.map((ex) => (
                    <li key={ex} className="text-xs text-gray-500 flex items-center gap-1.5">
                      <span className="text-violet-500">→</span> {ex}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing ─── */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Simple pricing in{' '}
              <span className="gradient-text-warm">Pakistani Rupees</span>
            </h2>
            <p className="text-gray-400 text-sm sm:text-base">
              No USD. No hidden fees. Pay via JazzCash, Easypaisa, or bank transfer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {PRICING.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl p-6 flex flex-col ${
                  tier.highlight
                    ? 'bg-violet-900/40 border border-violet-500/50 glow-violet-sm'
                    : 'glass-card'
                }`}
              >
                {tier.highlight && (
                  <div className="text-xs font-semibold text-violet-300 uppercase tracking-wider mb-2">
                    Most Popular
                  </div>
                )}
                <h3 className="text-white font-bold text-lg mb-1">{tier.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-extrabold gradient-text">{tier.price}</span>
                  <span className="text-gray-500 text-sm">{tier.period}</span>
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-emerald-400 flex-shrink-0 mt-0.5">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => inputSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
                    tier.highlight
                      ? 'btn-primary'
                      : 'border border-white/10 hover:border-white/20 text-gray-300 hover:text-white'
                  }`}
                >
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-gray-600 mt-6">
            Payments via WhatsApp for now · JazzCash/Easypaisa automation coming soon
          </p>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-white/5 px-4 py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-violet-400">✦</span>
          <span className="text-sm font-semibold gradient-text">Conjure</span>
        </div>
        <p className="text-xs text-gray-600">
          Built for Pakistan. Powered by Claude AI.
        </p>
      </footer>
    </div>
  );
}
