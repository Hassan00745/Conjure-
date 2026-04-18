export default function Header({ onGetStarted }) {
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
