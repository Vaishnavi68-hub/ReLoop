import React, { useState } from 'react';
import { Camera, Sparkles, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';
import type { ItemCategory, ItemCondition } from '../types';
import { Button, Select } from './ui';
import { clsx } from 'clsx';

interface AIAnalyzerProps {
  onResult: (result: { category: ItemCategory; condition: ItemCondition; material: string; name?: string }) => void;
  imageFile?: File | null;
}

interface AnalysisResult {
  category: ItemCategory;
  condition: ItemCondition;
  material: string;
  name: string;
  confidence: number;
  mode: 'ai' | 'manual';
}

const CATEGORY_OPTIONS: { value: ItemCategory; label: string }[] = [
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Books', label: 'Books' },
  { value: 'Clothing', label: 'Clothing' },
  { value: 'Appliances', label: 'Appliances' },
  { value: 'Construction Materials', label: 'Construction Materials' },
  { value: 'Other', label: 'Other' },
];

const CONDITION_OPTIONS: { value: ItemCondition; label: string }[] = [
  { value: 'Good', label: 'Good' },
  { value: 'Repairable', label: 'Repairable' },
  { value: 'Poor', label: 'Poor' },
];

// Simulated analysis based on filename hints
function simulateAnalysis(file: File): AnalysisResult {
  const name = file.name.toLowerCase();
  if (name.includes('desk') || name.includes('table')) {
    return { category: 'Furniture', condition: 'Good', material: 'Wood + Metal', name: 'Wooden Desk', confidence: 91, mode: 'ai' };
  }
  if (name.includes('chair')) {
    return { category: 'Furniture', condition: 'Good', material: 'Metal + Fabric', name: 'Office Chair', confidence: 88, mode: 'ai' };
  }
  if (name.includes('book') || name.includes('text')) {
    return { category: 'Books', condition: 'Good', material: 'Paper', name: 'Textbooks', confidence: 93, mode: 'ai' };
  }
  if (name.includes('laptop') || name.includes('computer')) {
    return { category: 'Electronics', condition: 'Repairable', material: 'Metal + Plastic', name: 'Laptop', confidence: 85, mode: 'ai' };
  }
  if (name.includes('light') || name.includes('led')) {
    return { category: 'Electronics', condition: 'Good', material: 'Plastic + Glass', name: 'LED Light', confidence: 89, mode: 'ai' };
  }
  // Generic fallback with simulated detection
  return { category: 'Furniture', condition: 'Good', material: 'Mixed', name: 'Item', confidence: 72, mode: 'ai' };
}

export function AIAnalyzer({ onResult, imageFile }: AIAnalyzerProps) {
  const [state, setState] = useState<'idle' | 'analyzing' | 'done' | 'manual'>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [manual, setManual] = useState({ category: '' as ItemCategory, condition: '' as ItemCondition, material: '' });

  function analyze() {
    if (!imageFile) {
      setState('manual');
      return;
    }
    setState('analyzing');

    // Simulate AI analysis (1.5s delay)
    setTimeout(() => {
      const res = simulateAnalysis(imageFile);
      setResult(res);
      setState('done');
      onResult({ category: res.category, condition: res.condition, material: res.material, name: res.name });
    }, 1500);
  }

  function applyManual() {
    if (!manual.category || !manual.condition) return;
    onResult({ category: manual.category, condition: manual.condition, material: manual.material });
    setState('done');
    setResult({
      category: manual.category,
      condition: manual.condition,
      material: manual.material,
      name: '',
      confidence: 100,
      mode: 'manual',
    });
  }

  if (state === 'idle') {
    return (
      <div className="border-2 border-dashed border-green-200 rounded-xl p-4 bg-green-50">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-green-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-charcoal-700">AI-Assisted Item Analysis</p>
            <p className="text-xs text-charcoal-500 mt-0.5">
              {imageFile ? 'Click to auto-detect category, condition and material.' : 'Upload a photo first, or use manual mode.'}
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <Button variant="primary" size="sm" onClick={analyze} icon={<Camera className="h-3.5 w-3.5" />} id="analyze-photo-btn">
            Analyze Photo
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setState('manual')} id="manual-mode-btn">
            Manual Mode
          </Button>
        </div>
      </div>
    );
  }

  if (state === 'analyzing') {
    return (
      <div className="border-2 border-dashed border-green-200 rounded-xl p-4 bg-green-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-primary rounded-lg flex items-center justify-center flex-shrink-0 animate-pulse">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-charcoal-700">Analyzing image...</p>
            <p className="text-xs text-charcoal-500">Detecting category, condition, and material</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 bg-green-100 rounded-full overflow-hidden">
          <div className="h-full bg-green-primary rounded-full animate-pulse w-3/4" />
        </div>
      </div>
    );
  }

  if (state === 'manual') {
    return (
      <div className="border-2 border-dashed border-charcoal-200 rounded-xl p-4 bg-charcoal-50">
        <p className="text-sm font-semibold text-charcoal-700 mb-3">Manual Classification</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Category</label>
            <select
              className="select text-sm"
              value={manual.category}
              onChange={e => setManual(m => ({ ...m, category: e.target.value as ItemCategory }))}
            >
              <option value="">Select...</option>
              {CATEGORY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Condition</label>
            <select
              className="select text-sm"
              value={manual.condition}
              onChange={e => setManual(m => ({ ...m, condition: e.target.value as ItemCondition }))}
            >
              <option value="">Select...</option>
              {CONDITION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
        <input
          className="input mt-3 text-sm"
          placeholder="Material (e.g. Wood + Metal)"
          value={manual.material}
          onChange={e => setManual(m => ({ ...m, material: e.target.value }))}
        />
        <div className="flex gap-2 mt-3">
          <Button variant="primary" size="sm" onClick={applyManual} disabled={!manual.category || !manual.condition}>
            Apply
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setState('idle')}>Back</Button>
        </div>
      </div>
    );
  }

  if (state === 'done' && result) {
    return (
      <div className={clsx(
        'border-2 rounded-xl p-4',
        result.mode === 'ai' ? 'border-green-300 bg-green-50' : 'border-charcoal-200 bg-charcoal-50'
      )}>
        <div className="flex items-start gap-3 mb-3">
          <div className={clsx(
            'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
            result.mode === 'ai' ? 'bg-green-primary' : 'bg-charcoal-600'
          )}>
            <CheckCircle className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-charcoal-700">
              {result.mode === 'ai' ? 'AI Analysis Complete' : 'Manual Classification Applied'}
            </p>
            {result.mode === 'ai' && (
              <p className="text-xs text-charcoal-500">{result.confidence}% confidence</p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {result.name && (
            <div className="col-span-3 bg-white rounded-lg p-2.5 text-xs">
              <span className="text-charcoal-400">Detected item: </span>
              <span className="font-semibold text-charcoal-700">{result.name}</span>
            </div>
          )}
          <div className="bg-white rounded-lg p-2.5 text-xs">
            <span className="text-charcoal-400 block">Category</span>
            <span className="font-semibold text-charcoal-700">{result.category}</span>
          </div>
          <div className="bg-white rounded-lg p-2.5 text-xs">
            <span className="text-charcoal-400 block">Condition</span>
            <span className="font-semibold text-charcoal-700">{result.condition}</span>
          </div>
          <div className="bg-white rounded-lg p-2.5 text-xs">
            <span className="text-charcoal-400 block">Material</span>
            <span className="font-semibold text-charcoal-700">{result.material || '—'}</span>
          </div>
        </div>
        <button
          onClick={() => setState('idle')}
          className="mt-2 text-xs text-charcoal-400 hover:text-charcoal-600 underline"
        >
          Re-analyze
        </button>
      </div>
    );
  }

  return null;
}
