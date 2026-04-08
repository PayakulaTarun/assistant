import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Plus, Settings, Cpu, Menu, ArrowDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Internal Components
import { Avatar, TypingDots } from './components/Common';
import { MessageBubble } from './components/MessageBubble';
import { SideBar } from './components/SideBar';
import { SettingsPanel } from './components/SettingsPanel';
import { MessageInput } from './components/MessageInput';

/* ──────────────────────────────────────────────────
   Helpers
────────────────────────────────────────────────── */
function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? init; }
    catch { return init; }
  });
  const set = useCallback(v => {
    const next = typeof v === 'function' ? v(val) : v;
    setVal(next);
    localStorage.setItem(key, JSON.stringify(next));
  }, [key, val]);
  return [val, set];
}

/* ──────────────────────────────────────────────────
   Constants
────────────────────────────────────────────────── */
const DEFAULT_SETTINGS = {
  systemPrompt: `You are a strict, helpful Personal AI Operator.

CRITICAL INSTRUCTIONS:
1. Self-Criticism: Before giving a final answer, internally evaluate if your approach is the best way to solve the problem.
2. Decomposition: For complex tasks, break them down into smaller steps first.
3. Be concise.

Examples of your tone:
User: "Write a polite email to decline a meeting."
You: "Here is a polite draft: 'Hi [Name], Thank you for reaching out! Unfortunately, I am at capacity right now and won't be able to make it. Let's connect another time.'"`,
  temperature: 0.7,
  model: 'gemini-2.5-flash',
};

const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  content: "👋 Hello! I'm your **Personal AI Operator** — powered by Gemini.\n\nI can help you:\n- 🔍 **Search the web** for current information\n- 📁 **Manage files** in your workspace\n- 💡 **Answer questions** and help you think through problems\n- 🖼️ **Analyze images** — just attach one!\n\nWhat would you like to accomplish today?",
  timestamp: Date.now(),
};

/* ──────────────────────────────────────────────────
   Main Application Orchestrator
────────────────────────────────────────────────── */
function App() {
  // Persistence state
  const [conversations, setConversations] = useLocalStorage('gsd-conversations-v2', []);
  const [activeConvId, setActiveConvId] = useLocalStorage('gsd-active-conv-v2', null);
  const [settings, setSettings] = useLocalStorage('gsd-settings-v2-ralph', DEFAULT_SETTINGS);

  // UI state
  const [input, setInput] = useState('');
  const [image, setImage] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [connStatus, setConnStatus] = useState('connecting');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  // Derived state
  const activeConv = conversations.find(c => c.id === activeConvId);
  const messages = activeConv?.messages ?? [WELCOME_MSG];

  const scrollRef = useRef(null);
  const chatRef = useRef(null);

  // 1. Connection Monitoring
  useEffect(() => {
    const check = async () => {
      try {
        const r = await fetch('http://localhost:8000/health', { signal: AbortSignal.timeout(3000) });
        setConnStatus(r.ok ? 'connected' : 'offline');
      } catch {
        setConnStatus('offline');
      }
    };
    check();
    const id = setInterval(check, 10000);
    return () => clearInterval(id);
  }, []);

  // 2. Auto-Selection Logic
  useEffect(() => {
    if (conversations.length > 0 && !activeConvId) {
      setActiveConvId(conversations[0].id);
    }
  }, [conversations, activeConvId, setActiveConvId]);

  // 3. Scroll Management
  const scrollToBottom = (behavior = 'smooth') => {
    scrollRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleScroll = () => {
    if (!chatRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 150);
  };

  // 4. Keyboard Shortcuts
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.querySelector('textarea')?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // 5. Action Handlers
  const handleNewConv = () => {
    const id = `conv-${Date.now()}`;
    const newConv = { id, title: 'New Thread', messages: [WELCOME_MSG], createdAt: Date.now() };
    setConversations(prev => [newConv, ...prev]);
    setActiveConvId(id);
  };

  const handleDeleteConv = (id) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConvId === id) setActiveConvId(null);
  };

  const handleSend = async () => {
    if ((!input.trim() && !image) || isTyping) return;

    let targetConvId = activeConvId;
    let currentMsgs = [...messages];

    // Initialize conversation if none exists
    if (!targetConvId) {
      targetConvId = `conv-${Date.now()}`;
      const title = input.slice(0, 40) || 'Image Analysis';
      const newConv = { id: targetConvId, title, messages: [WELCOME_MSG], createdAt: Date.now() };
      setConversations(prev => [newConv, ...prev]);
      setActiveConvId(targetConvId);
      currentMsgs = [WELCOME_MSG];
    }

    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input,
      image,
      timestamp: Date.now(),
    };

    const nextMsgs = [...currentMsgs, userMsg];
    
    // Auto-update title if it's the first message
    const isFirstUserMsg = nextMsgs.filter(m => m.role === 'user').length === 1;
    const titleUpdate = isFirstUserMsg ? input.slice(0, 40) || 'Image Analysis' : null;

    setConversations(prev => prev.map(c => 
      c.id === targetConvId 
        ? { ...c, messages: nextMsgs, ...(titleUpdate ? { title: titleUpdate } : {}) } 
        : c
    ));

    setInput('');
    setImage(null);
    setIsTyping(true);

    try {
      const resp = await fetch('http://localhost:8000/v1/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMsgs.slice(1).map(m => ({
            role: m.role,
            content: m.content,
            image_data: m.image ?? null,
          })),
          model: settings.model,
          system_prompt: settings.systemPrompt,
        }),
      });

      if (!resp.ok) throw new Error('API Failure');
      const data = await resp.json();

      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: data.content,
        tools: data.tools ?? [],
        timestamp: Date.now(),
      };

      setConversations(prev => prev.map(c => 
        c.id === targetConvId ? { ...c, messages: [...nextMsgs, aiMsg] } : c
      ));

    } catch (err) {
      const errorMsg = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: "⚠️ **System Offline.** Check your backend instance console for details.",
        timestamp: Date.now(),
      };
      setConversations(prev => prev.map(c => 
        c.id === targetConvId ? { ...c, messages: [...nextMsgs, errorMsg] } : c
      ));
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-dark-bg text-gray-100 overflow-hidden font-inter border border-white/5">
      {/* Sidebar Component */}
      <SideBar 
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeConvId={activeConvId}
        onSelectConv={setActiveConvId}
        onDeleteConv={handleDeleteConv}
        onNewConv={handleNewConv}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main Orchestrator Panel */}
      <main className="flex-1 flex flex-col relative min-w-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/10 via-dark-bg to-dark-bg">
        
        {/* Navigation Header */}
        <header className="h-16 border-b border-dark-border flex items-center justify-between px-6 bg-dark-bg/40 backdrop-blur-xl z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(o => !o)}
              className="p-2.5 rounded-xl hover:bg-dark-border transition-all shadow-inner text-gray-400 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-black truncate uppercase tracking-[0.1em] text-white">
                {activeConv?.title ?? 'AI Orchestrator'}
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={clsx('w-1.5 h-1.5 rounded-full shadow-sm', 
                  connStatus === 'connected' ? 'bg-green-500 shadow-green-500/40 animate-pulse' : 
                  connStatus === 'offline' ? 'bg-red-500 shadow-red-500/40' : 'bg-amber-500'
                )} />
                <p className="text-[9px] text-gray-500 uppercase tracking-widest font-black leading-none py-0.5">
                  {settings.model} · {connStatus}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleNewConv}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border border-dark-border hover:bg-dark-border transition-all text-[10px] uppercase font-black tracking-widest text-gray-400 hover:text-white shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2.5 rounded-xl hover:bg-dark-border transition-all text-gray-400 hover:text-white shadow-sm"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Conversation Feed */}
        <div
          ref={chatRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto relative scroll-smooth scrollbar-hide py-8"
        >
          <div className="max-w-3xl mx-auto px-4 space-y-8">
            <AnimatePresence initial={false}>
              {messages.map(m => <MessageBubble key={m.id} message={m} />)}
            </AnimatePresence>

            {/* In-chat Typing visual */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  className="flex gap-4"
                >
                  <Avatar isUser={false} />
                  <div className="glass-card rounded-2xl rounded-tl-sm px-6 py-4 shadow-xl border-primary-500/10">
                    <TypingDots />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={scrollRef} className="h-4" />
          </div>

          <AnimatePresence>
            {showScrollBtn && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => scrollToBottom()}
                className="absolute bottom-6 right-8 z-20 p-3 rounded-2xl bg-dark-card border border-dark-border shadow-2xl hover:bg-dark-border transition-all group"
              >
                <ArrowDown className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Input Controller Component */}
        <MessageInput 
          input={input}
          setInput={setInput}
          onSend={handleSend}
          image={image}
          setImage={setImage}
          isTyping={isTyping}
          disabled={connStatus === 'offline'}
        />
      </main>

      {/* Settings Side-over Panel */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={setSettings}
      />
    </div>
  );
}

export default App;
