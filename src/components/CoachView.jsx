import { useState } from 'react';

export default function CoachView({ coachData, onSubmit, onBack }) {
  const [answers, setAnswers] = useState(
    Object.fromEntries((coachData?.questions ?? []).map((q) => [q, '']))
  );
  const [loading, setLoading] = useState(false);

  const allAnswered = Object.values(answers).every((a) => a.trim().length > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allAnswered) return;
    setLoading(true);
    await onSubmit(answers);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-16 pb-12">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl glass-card mb-4">
            <span className="text-2xl">🔍</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            A few quick questions
          </h2>
          <p className="text-gray-400 text-sm sm:text-base">
            Conjure understood your idea. To build something truly useful, help with these details:
          </p>
        </div>

        {/* What was understood */}
        {coachData?.summary && (
          <div className="glass-card rounded-xl p-4 mb-6 border-l-2 border-violet-500">
            <p className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-1">
              What I understood
            </p>
            <p className="text-gray-300 text-sm">{coachData.summary}</p>
          </div>
        )}

        {/* Questions form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {(coachData?.questions ?? []).map((question, i) => (
            <div key={i} className="glass-card rounded-xl p-4">
              <label className="block text-sm font-medium text-white mb-2">
                <span className="text-violet-400 mr-2">{i + 1}.</span>
                {question}
              </label>
              <input
                type="text"
                value={answers[question] ?? ''}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [question]: e.target.value }))
                }
                placeholder="Type your answer…"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-violet-500 focus:bg-white/8 transition-colors"
                autoFocus={i === 0}
              />
            </div>
          ))}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl text-gray-400 hover:text-white text-sm font-medium transition-colors border border-white/10 hover:border-white/20"
            >
              ← Start over
            </button>
            <button
              type="submit"
              disabled={!allAnswered || loading}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin text-base">✦</span>
                  Building…
                </>
              ) : (
                <>
                  Build it! <span>→</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
