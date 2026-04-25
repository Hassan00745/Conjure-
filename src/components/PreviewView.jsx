import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { scoreApp, extractWhatsAppNumber, scoreColor, scoreLabel } from '../utils/healthScore.js';

// ─── Download helper ───────────────────────────────────────────────────────────
function downloadHtml(html, title) {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(title || 'my-app').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Animated score bar ────────────────────────────────────────────────────────
function ScoreBar({ score, max = 20, color, animated }) {
  const pct = Math.round((score / max) * 100);
  return (
    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{
          width: animated ? `${pct}%` : '0%',
          background: color,
          transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />
    </div>
  );
}

// ─── Device frames ─────────────────────────────────────────────────────────────
const DEVICES = [
  { id: 'desktop', icon: '🖥', label: 'Desktop' },
  { id: 'tablet', icon: '📟', label: 'Tablet' },
  { id: 'mobile', icon: '📱', label: 'Mobile' },
];

const DEVICE_MAX_WIDTH = {
  desktop: '100%',
  tablet: '768px',
  mobile: '390px',
};

export default function PreviewView({ result, prompt, onReset }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [device, setDevice] = useState('desktop');
  const [editInstruction, setEditInstruction] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState(null);
  const [editHistory, setEditHistory] = useState([]);
  const [htmlStack, setHtmlStack] = useState([result?.html ?? '']);
  const [stackIndex, setStackIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [scoreAnimated, setScoreAnimated] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState(null);

  const editInputRef = useRef(null);

  const currentHtml = htmlStack[stackIndex];
  const { meta } = result ?? {};
  const health = scoreApp(currentHtml);
  const whatsappNumber = extractWhatsAppNumber(currentHtml);

  // Animate health score bars when that tab is opened
  useEffect(() => {
    if (activeTab === 'health') {
      const t = setTimeout(() => setScoreAnimated(true), 80);
      return () => clearTimeout(t);
    }
    setScoreAnimated(false);
  }, [activeTab]);

  // Generate WhatsApp QR code
  useEffect(() => {
    if (!whatsappNumber) return;
    QRCode.toDataURL(`https://wa.me/${whatsappNumber}`, {
      margin: 1,
      width: 200,
      color: { dark: '#1a1a2e', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [whatsappNumber]);

  const canUndo = stackIndex < htmlStack.length - 1;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentHtml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleApplyEdit = async (e) => {
    e.preventDefault();
    if (!editInstruction.trim() || editLoading) return;
    setEditLoading(true);
    setEditError(null);

    try {
      const res = await fetch('/api/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: currentHtml, instruction: editInstruction }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Edit failed (${res.status})`);
      }
      const { html: newHtml } = await res.json();

      // Push new HTML onto the stack (truncate forward history)
      const newStack = [newHtml, ...htmlStack.slice(stackIndex)];
      setHtmlStack(newStack);
      setStackIndex(0);
      setEditHistory((prev) => [
        { instruction: editInstruction, ts: new Date().toISOString() },
        ...prev,
      ]);
      setEditInstruction('');
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleUndo = () => {
    if (canUndo) setStackIndex((i) => i + 1);
  };

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `whatsapp-qr-${whatsappNumber}.png`;
    a.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0f]">
      {/* ── Top bar ── */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 bg-[#0a0a0f]/90 backdrop-blur-sm flex-shrink-0 flex-wrap">
        {/* Logo */}
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-violet-400 hover:text-violet-300 transition-colors flex-shrink-0"
        >
          <span className="text-base">✦</span>
          <span className="text-sm font-bold gradient-text hidden sm:block">Conjure</span>
        </button>

        <span className="text-white/10 hidden sm:block">|</span>

        {/* App title */}
        <h1 className="text-sm font-semibold text-white truncate flex-1 min-w-0">
          {meta?.title ?? 'Generated App'}
        </h1>

        {/* Device toggle */}
        <div className="flex items-center bg-white/5 rounded-lg p-0.5 flex-shrink-0">
          {DEVICES.map((d) => (
            <button
              key={d.id}
              onClick={() => setDevice(d.id)}
              title={d.label}
              className={`px-2 py-1 rounded text-xs transition-all ${
                device === d.id
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {d.icon}
            </button>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-300 hover:text-white glass-card hover:border-white/20 transition-all"
          >
            {copied ? '✓ Copied!' : '⎘ Copy'}
          </button>
          <button
            onClick={() => downloadHtml(currentHtml, meta?.title)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-600 hover:bg-violet-500 text-white transition-all"
          >
            ↓ Download
          </button>
          <button
            onClick={onReset}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-white glass-card hover:border-white/20 transition-all hidden sm:flex"
          >
            ✦ New
          </button>
        </div>
      </div>

      {/* ── Main split ── */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* Preview iframe */}
        <div className="flex-1 bg-gray-100 flex flex-col items-center justify-start overflow-auto min-h-[45vh] lg:min-h-0 relative">
          <div
            className="w-full h-full transition-all duration-300"
            style={{ maxWidth: DEVICE_MAX_WIDTH[device] }}
          >
            {/* Phone chrome for mobile */}
            {device === 'mobile' && (
              <div className="flex justify-center pt-4 px-4">
                <div
                  className="w-full rounded-[36px] overflow-hidden shadow-2xl"
                  style={{
                    border: '8px solid #1a1a2e',
                    maxWidth: 390,
                    background: '#1a1a2e',
                  }}
                >
                  {/* Notch */}
                  <div className="flex justify-center py-2 bg-[#1a1a2e]">
                    <div className="w-20 h-1.5 bg-[#2a2a3e] rounded-full" />
                  </div>
                  <iframe
                    srcDoc={currentHtml}
                    sandbox="allow-scripts allow-forms allow-modals allow-popups"
                    title="Mobile Preview"
                    className="w-full border-0"
                    style={{ height: '72vh', display: 'block' }}
                  />
                </div>
              </div>
            )}
            {device !== 'mobile' && (
              <iframe
                srcDoc={currentHtml}
                sandbox="allow-scripts allow-forms allow-modals allow-popups"
                title="App Preview"
                className="w-full h-full border-0"
                style={{ minHeight: '45vh' }}
              />
            )}
          </div>

          {/* Device label badge */}
          <div className="absolute bottom-3 left-3 px-2 py-1 rounded text-xs font-medium bg-black/50 text-gray-400 pointer-events-none">
            {DEVICES.find((d) => d.id === device)?.label} Preview
          </div>
        </div>

        {/* Meta / feature panel */}
        <div className="w-full lg:w-80 xl:w-96 flex-shrink-0 border-t lg:border-t-0 lg:border-l border-white/5 bg-[#0d0d14] flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-white/5 flex-shrink-0">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'health', label: `Health ${health.overall}` },
              { id: 'edit', label: 'Edit' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'text-white border-b-2 border-violet-500'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto">
            {/* ── Overview tab ── */}
            {activeTab === 'overview' && (
              <div className="p-5 space-y-5">
                <section>
                  <h2 className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-2">
                    What Was Built
                  </h2>
                  <p className="text-gray-300 text-sm leading-relaxed">{meta?.whatWasBuilt}</p>
                </section>

                {meta?.features?.length > 0 && (
                  <section>
                    <h2 className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-2">
                      Features
                    </h2>
                    <ul className="space-y-2">
                      {meta.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-emerald-400 flex-shrink-0 mt-0.5">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {meta?.howToUse && (
                  <section>
                    <h2 className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-2">
                      How to Use
                    </h2>
                    <div className="glass-card rounded-lg p-3">
                      <p className="text-gray-300 text-sm leading-relaxed">{meta.howToUse}</p>
                    </div>
                  </section>
                )}

                {/* WhatsApp QR Code — unique to Conjure */}
                {qrDataUrl && whatsappNumber && (
                  <section>
                    <h2 className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-2">
                      📲 WhatsApp QR Code
                    </h2>
                    <div className="glass-card rounded-xl p-4 flex flex-col items-center gap-3">
                      <img
                        src={qrDataUrl}
                        alt="WhatsApp QR Code"
                        className="w-32 h-32 rounded-lg"
                      />
                      <p className="text-xs text-gray-400 text-center leading-relaxed">
                        Print this QR code on your business card or shop window. Customers scan it to
                        open your WhatsApp directly.
                      </p>
                      <button
                        onClick={downloadQR}
                        className="w-full py-2 rounded-lg text-xs font-semibold border border-white/10 hover:border-white/20 text-gray-300 hover:text-white transition-all"
                      >
                        ↓ Download QR (PNG)
                      </button>
                    </div>
                  </section>
                )}

                {meta?.limitations?.length > 0 && (
                  <section>
                    <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                      Limitations
                    </h2>
                    <ul className="space-y-1">
                      {meta.limitations.map((l, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                          <span className="mt-0.5 flex-shrink-0">•</span>
                          {l}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => downloadHtml(currentHtml, meta?.title)}
                    className="w-full btn-primary text-sm flex items-center justify-center gap-2"
                  >
                    ↓ Download HTML
                  </button>
                  <button
                    onClick={onReset}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-medium text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-all"
                  >
                    ✦ Build Another App
                  </button>
                </div>

                <p className="text-xs text-gray-600 text-center">
                  Free tier · 3 apps/month ·{' '}
                  <a href="#pricing" className="text-violet-500 hover:text-violet-400 transition-colors">
                    Upgrade
                  </a>
                </p>
              </div>
            )}

            {/* ── Health Score tab ── */}
            {activeTab === 'health' && (
              <div className="p-5 space-y-5">
                {/* Overall score */}
                <div className="glass-card rounded-xl p-5 flex items-center gap-4">
                  <div>
                    <div
                      className="text-5xl font-black leading-none"
                      style={{ color: scoreColor(health.overall) }}
                    >
                      {health.overall}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">out of 100</div>
                  </div>
                  <div className="flex-1">
                    <div
                      className="text-sm font-bold mb-1"
                      style={{ color: scoreColor(health.overall) }}
                    >
                      {scoreLabel(health.overall)}
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: scoreAnimated ? `${health.overall}%` : '0%',
                          background: scoreColor(health.overall),
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5">
                      {health.overall >= 80
                        ? 'Your app is production-ready!'
                        : health.overall >= 55
                        ? 'A few improvements will make this shine.'
                        : 'Use the Edit tab to improve your score.'}
                    </p>
                  </div>
                </div>

                {/* Category breakdown */}
                <div className="space-y-3">
                  {health.categories.map((cat) => (
                    <div key={cat.name} className="glass-card rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm text-white font-medium flex items-center gap-1.5">
                          {cat.icon} {cat.name}
                        </span>
                        <span
                          className="text-sm font-bold"
                          style={{ color: scoreColor((cat.score / cat.max) * 100) }}
                        >
                          {cat.score}/{cat.max}
                        </span>
                      </div>
                      <ScoreBar
                        score={cat.score}
                        max={cat.max}
                        color={scoreColor((cat.score / cat.max) * 100)}
                        animated={scoreAnimated}
                      />
                      {cat.score < cat.max && (
                        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{cat.tip}</p>
                      )}
                    </div>
                  ))}
                </div>

                <p className="text-xs text-gray-600 text-center pb-1">
                  Switch to the{' '}
                  <button
                    onClick={() => {
                      setActiveTab('edit');
                      setTimeout(() => editInputRef.current?.focus(), 100);
                    }}
                    className="text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Edit tab
                  </button>{' '}
                  to fix any issues with a single instruction.
                </p>
              </div>
            )}

            {/* ── Edit tab ── */}
            {activeTab === 'edit' && (
              <div className="p-5 space-y-5">
                <div>
                  <h2 className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1">
                    Quick Edit
                  </h2>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Describe a change in plain words. No code needed.
                  </p>
                </div>

                <form onSubmit={handleApplyEdit} className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Change primary color to green',
                      'Add an email field',
                      'Make text larger',
                      'Add dark mode',
                      'Translate labels to Urdu',
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          setEditInstruction(suggestion);
                          editInputRef.current?.focus();
                        }}
                        className="px-2.5 py-1 rounded-full text-xs text-gray-400 hover:text-white glass-card hover:border-violet-500/40 transition-all"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>

                  <textarea
                    ref={editInputRef}
                    value={editInstruction}
                    onChange={(e) => setEditInstruction(e.target.value)}
                    placeholder="e.g. 'Change the button color to green' or 'Add an email field after the name field'"
                    rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white placeholder-gray-600 text-sm resize-none focus:outline-none focus:border-violet-500 transition-colors"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleApplyEdit(e);
                    }}
                  />

                  {editError && (
                    <p className="text-xs text-red-400 bg-red-900/20 border border-red-500/20 rounded-lg px-3 py-2">
                      ⚠ {editError}
                    </p>
                  )}

                  <div className="flex gap-2">
                    {canUndo && (
                      <button
                        type="button"
                        onClick={handleUndo}
                        className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-all"
                      >
                        ↩ Undo
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={!editInstruction.trim() || editLoading}
                      className="flex-1 btn-primary text-sm flex items-center justify-center gap-2"
                    >
                      {editLoading ? (
                        <>
                          <span className="animate-spin">✦</span> Applying…
                        </>
                      ) : (
                        'Apply Edit'
                      )}
                    </button>
                  </div>
                </form>

                {/* Edit history */}
                {editHistory.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                      Edit History
                    </h3>
                    <ul className="space-y-1.5">
                      {editHistory.map((e, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-500">
                          <span className="text-violet-600 flex-shrink-0 mt-0.5">✓</span>
                          <span>{e.instruction}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-xs text-gray-600 pb-1">
                  Each edit uses one generation credit. Starter plan: 20/month.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
