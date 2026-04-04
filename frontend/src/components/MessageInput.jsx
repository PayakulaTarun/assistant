import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Paperclip, Send, X } from 'lucide-react';
import { clsx } from 'clsx';

export function MessageInput({ 
  input, 
  setInput, 
  onSend, 
  image, 
  setImage, 
  isTyping, 
  disabled 
}) {
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file?.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="p-4 md:p-8 border-t border-dark-border bg-dark-bg/60 backdrop-blur-md shrink-0 shadow-2xl relative z-10">
      <div className="max-w-3xl mx-auto relative group">
        {/* Attachment preview with spring animation */}
        <AnimatePresence>
          {image && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              className="absolute bottom-full mb-4 left-0 p-3 glass-card flex items-center gap-4 shadow-2xl border-primary-500/20 bg-primary-500/5 ring-1 ring-primary-500/10"
            >
              <img src={image} alt="Preview" className="w-16 h-16 rounded-xl object-cover border border-primary-500/30 shadow-md shadow-primary-500/10" />
              <div className="min-w-40">
                <p className="text-xs font-black uppercase tracking-[0.1em] text-white">Visual Attachment</p>
                <p className="text-[10px] text-primary-400 font-bold uppercase tracking-widest mt-1">Ready for analysis</p>
              </div>
              <button 
                onClick={() => setImage(null)} 
                className="ml-2 p-2 hover:bg-red-500/20 rounded-xl text-red-400 transition-all shadow-inner active:scale-90"
              >
                <X className="w-4 h-4 shadow-sm" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Outer subtle glow */}
        <div className="absolute -inset-px bg-gradient-to-r from-primary-500 to-indigo-600 rounded-2xl blur-md opacity-0 group-focus-within:opacity-10 transition-opacity duration-1000" />

        {/* Input Bar container */}
        <div className="relative flex items-end gap-3 bg-dark-card/80 border border-dark-border rounded-2xl p-3 md:p-4 shadow-2xl ring-1 ring-white/5 overflow-hidden">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*" 
          />
          
          <button
            onClick={() => fileInputRef.current.click()}
            className="p-2.5 text-gray-500 hover:text-primary-400 hover:bg-primary-500/10 rounded-xl transition-all shrink-0 mb-0.5 active:scale-90"
            title="Attach visual data"
            disabled={disabled}
          >
            <Paperclip className="w-5 h-5 shadow-sm" />
          </button>
          
          <textarea
            ref={textareaRef}
            placeholder="Operator command… (Cmd+K to focus)"
            rows={1}
            className="flex-1 bg-transparent border-none outline-none resize-none py-2 text-sm placeholder:text-gray-700 max-h-40 leading-relaxed font-bold tracking-tight text-white scrollbar-hide"
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
          />
          
          <button
            onClick={onSend}
            disabled={disabled || (!input.trim() && !image)}
            className="primary-btn flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl shrink-0 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed shadow-xl shadow-primary-600/10 active:scale-95"
          >
            <Send className="w-4 h-4 shadow-md" />
            <span className="hidden sm:inline font-black uppercase tracking-[0.2em] text-xs">Send</span>
          </button>
        </div>

        {/* Status Indicators below input */}
        <div className="flex justify-between items-center px-4 mt-3">
          <p className="text-[10px] text-gray-700 font-extrabold uppercase tracking-[0.2em] leading-none">
            v2.0 Hybrid Reasoning
          </p>
          <p className="text-[10px] text-gray-800 font-black uppercase tracking-[0.25em] leading-none">
            Shift + Enter for multiline
          </p>
        </div>
      </div>
    </div>
  );
}
