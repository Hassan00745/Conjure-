import { useEffect, useState } from 'react';

const MESSAGES = [
  'Analyzing your idea…',
  'Designing the layout…',
  'Writing the code…',
  'Adding styling and polish…',
  'Making it mobile-friendly…',
  'Almost ready…',
];

export default function GeneratingView() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-16">
      {/* Orbital magic animation */}
      <div className="relative w-24 h-24 mb-10">
        {/* Center star */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-4xl text-violet-400 animate-pulse-glow">✦</span>
        </div>

        {/* Orbiting dots */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-3 h-3 rounded-full bg-violet-500"
            style={{
              position: 'absolute',
              animation: 'orbit 2.4s linear infinite',
            }}
          />
          <div
            className="w-2 h-2 rounded-full bg-cyan-400"
            style={{
              position: 'absolute',
              animation: 'orbit 2.4s linear infinite',
              animationDelay: '-0.8s',
            }}
          />
          <div
            className="w-2 h-2 rounded-full bg-pink-400"
            style={{
              position: 'absolute',
              animation: 'orbit 2.4s linear infinite',
              animationDelay: '-1.6s',
            }}
          />
        </div>
      </div>

      <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-white">
        Conjuring your app
      </h2>
      <p
        key={msgIndex}
        className="text-gray-400 text-base sm:text-lg text-center max-w-xs"
        style={{ animation: 'fadeIn 0.4s ease' }}
      >
        {MESSAGES[msgIndex]}
      </p>

      {/* Progress dots */}
      <div className="flex gap-2 mt-8">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-violet-500"
            style={{
              animation: `pulse 1.5s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
      </div>

      <p className="mt-8 text-xs text-gray-600 text-center max-w-sm">
        This usually takes 15–25 seconds. Claude is writing real, working code for you.
      </p>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
