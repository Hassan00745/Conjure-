import { useState } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import CoachView from './components/CoachView';
import GeneratingView from './components/GeneratingView';
import PreviewView from './components/PreviewView';

export default function App() {
  const [step, setStep] = useState('home');
  const [prompt, setPrompt] = useState('');
  const [coachData, setCoachData] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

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
    setStep('generating'); // Show loading while we call coach

    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to analyze prompt');
      }

      const data = await res.json();

      if (data.needsClarification && data.questions?.length > 0) {
        setCoachData(data);
        setStep('coaching');
      } else {
        // Prompt is clear enough — go straight to generation
        const genData = await callGenerate(userPrompt, null);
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

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {step !== 'preview' && <Header onGetStarted={handleReset} />}

      {step === 'home' && (
        <HeroSection onSubmit={handlePromptSubmit} error={error} />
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
    </div>
  );
}
