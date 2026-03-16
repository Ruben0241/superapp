import { useState } from 'react';
import type { AnalysisResult } from '../types';
import { analyzeFood } from '../api/claude';
import { resizeAndEncode } from '../lib/imageUtils';

type State = 'idle' | 'loading' | 'success' | 'error';

export function useCalorieAnalysis() {
  const [state, setState] = useState<State>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function analyze(file: File) {
    setState('loading');
    setResult(null);
    setError(null);
    try {
      const { base64, mimeType } = await resizeAndEncode(file);
      const analysis = await analyzeFood(base64, mimeType);
      setResult(analysis);
      setState('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analyse fehlgeschlagen');
      setState('error');
    }
  }

  function reset() {
    setState('idle');
    setResult(null);
    setError(null);
  }

  return { state, result, error, analyze, reset };
}
