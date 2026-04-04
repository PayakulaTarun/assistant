import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, X, Trash2, ShieldCheck, 
  Cpu, Thermometer, Database, Check 
} from 'lucide-react';
import { clsx } from 'clsx';

export function SettingsPanel({ open, onClose, settings, onSave }) {
  const [local, setLocal] = useState(settings);
  const [clearing, setClearing] = useState(false);
  const [clearStatus, setClearStatus] = useState(null);

  const update = (k, v) => setLocal(s => ({ ...s, [k]: v }));

  const handleClearMemory = async () => {
    setClearing(true);
    try {
      const r = await fetch('http://localhost:8000/v1/memory/clear', { method: 'POST' });
      if (r.ok) {
        setClearStatus('Memory database cleared successfully!');
        setTimeout(() => setClearStatus(null), 3000);
      }
    } catch {
      setClearStatus('Failed to connect to backend.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-40 backdrop-blur-sm shadow-2xl"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className="fixed right-0 top-0 h-full w-85 bg-dark-card border-l border-dark-border z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-dark-border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary-500/10 text-primary-400">
                  <Settings className="w-5 h-5 shadow-sm" />
                </div>
                <div>
                  <h2 className="font-extrabold text-sm uppercase tracking-widest text-white leading-none">System Utility</h2>
                  <p className="text-[10px] text-gray-500 uppercase tracking-[0.25em] mt-1.5 font-bold">Configuration</p>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="p-2 rounded-xl hover:bg-dark-border transition-colors text-gray-500 hover:text-white"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Context */}
            <div className="flex-1 overflow-y-auto p-8 space-y-9">
              {/* System Prompt Section */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="w-3.5 h-3.5 text-gray-600" />
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">Behavioral Matrix</label>
                </div>
                <textarea
                  rows={6}
                  className="w-full glass-input text-sm resize-none p-4 rounded-xl leading-relaxed bg-dark-bg/60 border-dark-border/60 hover:border-primary-500/30 transition-all font-medium"
                  value={local.systemPrompt}
                  onChange={e => update('systemPrompt', e.target.value)}
                  placeholder="You are a helpful AI operator..."
                />
              </section>

              {/* Temperature Slider */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-3.5 h-3.5 text-gray-600" />
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">Creativity Engine</label>
                  </div>
                  <span className="text-xs font-bold text-primary-400 font-mono tracking-tighter bg-primary-400/10 px-2.5 py-0.5 rounded-lg border border-primary-400/20">
                    {local.temperature.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range" min={0} max={1} step={0.1}
                  value={local.temperature}
                  onChange={e => update('temperature', parseFloat(e.target.value))}
                  className="w-full accent-primary-500 h-1.5 bg-dark-border rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-gray-700 mt-2.5">
                  <span>Logic</span><span>Synthesis</span>
                </div>
              </section>

              {/* Model Select */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Cpu className="w-3.5 h-3.5 text-gray-600" />
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">Model Core</label>
                </div>
                <select
                  value={local.model}
                  onChange={e => update('model', e.target.value)}
                  className="w-full glass-input text-sm p-4 rounded-xl bg-dark-bg/60 cursor-pointer font-bold border-dark-border/60 hover:border-primary-500/30 transition-all"
                >
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Performance)</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro (Reasoning)</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash (Next-Gen)</option>
                  <option value="gemini-2.0-pro-exp-02-05">Gemini 2.0 Pro Exp (Experimental)</option>
                </select>
              </section>

              {/* Clear Memory - M2.8 */}
              <section className="pt-4">
                <button
                  onClick={handleClearMemory}
                  disabled={clearing}
                  className="w-full flex items-center justify-center gap-3 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500/80 hover:bg-red-500/10 hover:text-red-400 transition-all font-bold text-xs uppercase tracking-widest disabled:opacity-50 shadow-sm"
                >
                  {clearing ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Database className="w-4 h-4" /></motion.div>
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  <span>Deep Memory Reset</span>
                </button>
                {clearStatus && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-bold text-center mt-3 text-red-400 uppercase tracking-widest">
                    {clearStatus}
                  </motion.p>
                )}
              </section>
            </div>

            {/* Footer / Save */}
            <div className="p-8 border-t border-dark-border bg-dark-card/80">
              <button
                onClick={() => { onSave(local); onClose(); }}
                className="w-full primary-btn py-4 rounded-xl font-black text-xs uppercase tracking-[0.3em] shadow-xl shadow-primary-600/10 active:scale-98"
              >
                Sync Configuration
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
