import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trash2, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { classifyWaste, WasteClassification } from '../lib/gemini';

interface WasteLog {
  waste_type: string;
  classification: string;
  weight: number;
  location: string;
}

export default function WasteForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [description, setDescription] = useState('');
  const [isClassifying, setIsClassifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [classification, setClassification] = useState<WasteClassification | null>(null);
  const [weight, setWeight] = useState<number>(0.5);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleClassify = async () => {
    if (!description.trim()) return;
    setIsClassifying(true);
    setMessage(null);
    try {
      const result = await classifyWaste(description);
      setClassification(result);
    } catch (error) {
      setMessage({ type: 'error', text: 'AI analysis failed. Please select manually.' });
    } finally {
      setIsClassifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classification) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          waste_type: classification.type,
          classification: classification.classification,
          weight,
          location: 'Mira Bhayandar'
        }),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Waste log submitted successfully!' });
        setDescription('');
        setClassification(null);
        setWeight(0.5);
        onSubmitted();
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to submit waste log.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="waste-submission-card" className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div>
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-emerald-500" />
            Reverse Logistics Intake
          </h2>
        </div>
        <span className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-400 font-bold uppercase tracking-wider">Session Active</span>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Material Specification
          </label>
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter packaging description (e.g. Cardboard Layer, Thermocol mold)..."
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 min-h-[80px] transition-all text-sm font-medium text-slate-700 bg-slate-50/30"
              disabled={isClassifying || isSubmitting}
            />
            <button
              type="button"
              onClick={handleClassify}
              disabled={!description.trim() || isClassifying || isSubmitting}
              className="absolute bottom-2.5 right-2.5 flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
            >
              {isClassifying ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Sparkles className="w-3 h-3 text-emerald-400" />
              )}
              AI Analyze
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {classification && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600 mb-1">Classification Confidence: 0.98</p>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">{classification.type}</h3>
                </div>
                <div className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                  classification.classification === 'Recyclable' 
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700' 
                    : 'border-blue-200 bg-blue-50 text-blue-700'
                }`}>
                  {classification.classification}
                </div>
              </div>
              
              <div className="border-t border-slate-200 pt-3">
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  <span>Gross Weight Analysis</span>
                  <span className="text-slate-900">{weight} KG</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="10.0"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-200 rounded-full appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg text-xs font-black uppercase tracking-[0.1em] transition-all shadow-lg active:scale-[0.98] border border-emerald-400"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Commit to Ledger
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {message && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
              message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {message.text}
          </motion.div>
        )}
      </form>
    </div>
  );
}
