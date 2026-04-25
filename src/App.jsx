import { useState } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import CoachView from './components/CoachView';
import GeneratingView from './components/GeneratingView';
import PreviewView from './components/PreviewView';
import AppHistory from './components/AppHistory';
import { saveApp } from './utils/history.js';

export default function App() {
  const [step, setStep] = useState('home');
  const [prompt, setPrompt] = useState('');
  const [coachData, setCoachData] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  async function callGenerate(userPrompt, answers) {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: userPrompt, answers: answers ?? undefined }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Generation failed (${res.status})`);
    }
    return res.json();
  }

  const handlePromptSubmit = async (userPrompt) => {
    setPrompt(userPrompt);
    setError(null);
    setStep('generating');

    try {
      const coachRes = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt }),
      });

      if (!coachRes.ok) {
        const body = await coachRes.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to analyze prompt');
      }

      const coachData = await coachRes.json();

      if (coachData.needsClarification && coachData.questions?.length > 0) {
        setCoachData(coachData);
        setStep('coaching');
      } else {
        const genData = await callGenerate(userPrompt, null);
        saveApp({ prompt: userPrompt, html: genData.html, meta: genData.meta });
        setResult(genData);
        setStep('preview');
      }
    } catch (err) {
      setError(err.message);
      setStep('home');
    }
  };

  const handleCoachSubmit = async (answers) => {
    setStep('generating');
    try {
      const genData = await callGenerate(prompt, answers);
      saveApp({ prompt, html: genData.html, meta: genData.meta });
      setResult(genData);
      setStep('preview');
    } catch (err) {
      setError(err.message);
      setStep('home');
    }
  };

  const handleReset = () => {
    setStep('home');
    setPrompt('');
    setCoachData(null);
    setResult(null);
    setError(null);
  };

  const handleRestore = (app) => {
    setPrompt(app.prompt);
    setResult({ html: app.html, meta: app.meta });
    setStep('preview');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {step !== 'preview' && (
        <Header
          onGetStarted={handleReset}
          onHistoryOpen={() => setHistoryOpen(true)}
        />
      )}

      {step === 'home' && (
        <HeroSection
          onSubmit={handlePromptSubmit}
          onHistoryOpen={() => setHistoryOpen(true)}
          error={error}
        />
      )}

      {step === 'coaching' && (
        <CoachView
          coachData={coachData}
          onSubmit={handleCoachSubmit}
          onBack={handleReset}
        />
      )}

      {step === 'generating' && <GeneratingView />}

      {step === 'preview' && (
        <PreviewView result={result} prompt={prompt} onReset={handleReset} />
      )}

      {historyOpen && (
        <AppHistory
          onRestore={handleRestore}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </div>
  );
}
