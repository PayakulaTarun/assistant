import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Zap, ChevronDown, User, Cpu } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/* ──────────────────────────────────────────────────
   Copy Button Component
────────────────────────────────────────────────── */
export function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-white/10 text-gray-400 hover:text-white"
      title="Copy message"
    >
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }}>
            <Check className="w-3.5 h-3.5 text-green-400" />
          </motion.span>
        ) : (
          <motion.span key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }}>
            <Copy className="w-3.5 h-3.5" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/* ──────────────────────────────────────────────────
   Typing Indicator (bouncing dots)
────────────────────────────────────────────────── */
export function TypingDots() {
  return (
    <div className="flex items-center gap-1 p-1">
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-primary-400"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ──────────────────────────────────────────────────
   Tool Card Component
────────────────────────────────────────────────── */
export function ToolCard({ tool }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="my-2 rounded-lg border border-primary-500/10 bg-primary-500/5 shadow-sm overflow-hidden"
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] uppercase tracking-widest font-bold text-primary-300 hover:bg-primary-500/10 transition-colors"
      >
        <Zap className="w-3 h-3 text-primary-400 shrink-0" />
        <span className="text-primary-400">{tool.name}</span>
        <span className="text-gray-500 truncate flex-1 text-left">({tool.input})</span>
        <ChevronDown className={clsx('w-3 h-3 text-gray-600 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="overflow-hidden bg-black/20"
          >
            <div className="px-3 py-2">
              <p className="text-[9px] uppercase tracking-widest text-gray-500 mb-1 font-bold">Tool Observation</p>
              <p className="text-xs text-gray-300 whitespace-pre-wrap leading-relaxed font-mono">
                {tool.output || 'Action completed successfully.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ──────────────────────────────────────────────────
   Avatar Component
────────────────────────────────────────────────── */
export function Avatar({ isUser }) {
  return (
    <div className={clsx(
      'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1',
      isUser ? 'bg-indigo-600 shadow-md shadow-indigo-500/10' : 'bg-primary-600 shadow-md shadow-primary-500/10'
    )}>
      {isUser ? <User className="w-4 h-4 text-white" /> : <Cpu className="w-4 h-4 text-white" />}
    </div>
  );
}
