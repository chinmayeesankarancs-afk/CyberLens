import { useState, useEffect } from 'react';
import { runAnalysis } from './services/analyzer';
import CyberLensCard from './components/CyberLensCard';
import type { AnalysisResult } from './types';

// Demo mode is active only during `vite dev` (import.meta.env.DEV === true).
// The production extension bundle sets DEV=false at build time, so the import
// of DemoPage is tree-shaken out entirely — zero demo code ships to users.
if (import.meta.env.DEV) {
  // Dynamic import keeps the demo module out of the type-checked production
  // path while still allowing the lazy load below.
}

function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    runAnalysis().then(setResult);
  }, []);

  if (!result) return null;
  return <CyberLensCard result={result} />;
}

// In dev, replace the entire app with the interactive demo.
let ExportedApp: typeof App;

if (import.meta.env.DEV) {
  const { default: DemoPage } = await import('./demo/DemoPage');
  ExportedApp = DemoPage as unknown as typeof App;
} else {
  ExportedApp = App;
}

export default ExportedApp;
