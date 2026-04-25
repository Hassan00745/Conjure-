import { getApps } from '../utils/history.js';

export default function Header({ onGetStarted, onHistoryOpen }) {
  const historyCount = getApps().length;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 bg-[#0a0a0f]/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <a href="/" className="flex items-center gap-2 group" onClick={(e) => { e.preventDefault(); onGetStarted?.(); }}>
          <span className="text-xl text-violet-400 group-hover:text-violet-300 transition-colors">✦</span>
          <span className="text-lg font-bold gradient-text">Conjure</span>
        </a>

        <nav className="flex items-center gap-2 sm:gap-6">
          <a
            href="#how-it-works"
            className="hidden sm:block text-sm text-gray-400 hover:text-white transition-colors"
          >
            How it works
          </a>
          <a
            href="#pricing"
            className="hidden sm:block text-sm text-gray-400 hover:text-white transition-colors"
          >
            Pricing
          </a>
          {historyCount > 0 && (
            <button
              onClick={onHistoryOpen}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-400 hover:text-white transition-colors glass-card rounded-lg hover:border-white/20"
            >
              <span>📂</span>
              <span className="hidden sm:block">My Apps</span>
              <span className="text-xs bg-violet-600 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {historyCount}
              </span>
            </button>
          )}
          <button
            onClick={onGetStarted}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-all hover:shadow-lg hover:shadow-violet-500/20 active:scale-95"
          >
            Try Free
          </button>
        </nav>
      </div>
    </header>
  );
}
