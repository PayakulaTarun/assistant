import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { 
  MessageSquare, Settings, Search, Calendar, Mail, Cpu, Activity,
  User, Send, Plus, Mic, MoreVertical, Bell, X, Paperclip,
  Copy, Check, ChevronDown, Hash, Clock, Zap, Shield,
  Menu, ChevronRight, ArrowDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import 'highlight.js/styles/github-dark.css';

/* ──────────────────────────────────────────────────
   Helpers
────────────────────────────────────────────────── */
function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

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
   Copy Button
────────────────────────────────────────────────── */
function CopyButton({ text }) {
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
function TypingDots() {
  return (
    <div className="flex items-center gap-1 p-1">
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-primary-400"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ──────────────────────────────────────────────────
   Tool Call Card
────────────────────────────────────────────────── */
function ToolCard({ tool }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="my-2 rounded-lg border border-primary-500/20 bg-primary-500/5 overflow-hidden"
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-mono text-primary-300 hover:bg-primary-500/10 transition-colors"
      >
        <Zap className="w-3.5 h-3.5 text-primary-400 shrink-0" />
        <span className="text-primary-400 font-bold">{tool.name}</span>
        <span className="text-gray-500 truncate flex-1 text-left">({tool.input})</span>
        <ChevronDown className={clsx('w-3.5 h-3.5 text-gray-500 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3">
              <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Output</p>
              <p className="text-xs text-gray-300 bg-black/20 rounded p-2 font-mono leading-relaxed">
                {tool.output || 'No output'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ──────────────────────────────────────────────────
   Message Bubble
────────────────────────────────────────────────── */
function Message({ m }) {
  const isUser = m.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={clsx('flex gap-3 group', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      <div className={clsx(
        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1',
        isUser ? 'bg-indigo-600 shadow-lg shadow-indigo-500/20' : 'bg-primary-600 shadow-lg shadow-primary-500/20'
      )}>
        {isUser ? <User className="w-4 h-4 text-white" /> : <Cpu className="w-4 h-4 text-white" />}
      </div>

      {/* Content */}
      <div className={clsx('flex flex-col gap-1 max-w-3xl', isUser ? 'items-end' : 'items-start')}>
        {/* Tools called */}
        {m.tools?.length > 0 && (
          <div className="w-full">
            {m.tools.map((t, i) => <ToolCard key={i} tool={t} />)}
          </div>
        )}

        {/* Bubble */}
        <div className={clsx(
          'relative rounded-2xl px-4 py-3',
          isUser
            ? 'bg-primary-600 shadow-lg shadow-primary-500/10 text-white rounded-tr-sm'
            : 'glass-card rounded-tl-sm'
        )}>
          {/* Image upload preview */}
          {m.image && (
            <img src={m.image} alt="Attached" className="rounded-lg mb-3 max-w-xs border border-white/20" />
          )}

          {/* Text — markdown for assistant, plain for user */}
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none
              prose-p:leading-relaxed prose-p:my-1
              prose-code:bg-black/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-primary-300 prose-code:text-xs
              prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl
              prose-headings:text-white prose-headings:font-bold
              prose-strong:text-white
              prose-a:text-primary-400 prose-a:underline-offset-2
              prose-li:my-0.5
            ">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {m.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Copy button */}
          <div className={clsx(
            'absolute -top-3 flex items-center gap-1',
            isUser ? 'left-0' : 'right-0'
          )}>
            <CopyButton text={m.content} />
          </div>
        </div>

        {/* Timestamp */}
        {m.timestamp && (
          <span className="text-[10px] text-gray-600 px-1">
            {formatTime(m.timestamp)}
          </span>
        )}
      </div>
    </motion.div>
  );
}

/* ──────────────────────────────────────────────────
   Connection Status Badge
────────────────────────────────────────────────── */
function ConnectionStatus({ status }) {
  const colors = { connected: 'bg-green-500', connecting: 'bg-amber-500', offline: 'bg-red-500' };
  const labels = { connected: 'Connected', connecting: 'Connecting...', offline: 'Offline' };
  return (
    <div className="flex items-center gap-2">
      <span className={clsx('relative flex h-2 w-2')}>
        <span className={clsx('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', colors[status])} />
        <span className={clsx('relative inline-flex rounded-full h-2 w-2', colors[status])} />
      </span>
      <span className="text-xs text-gray-400">{labels[status]}</span>
    </div>
  );
}

/* ──────────────────────────────────────────────────
   Scroll-to-bottom button
────────────────────────────────────────────────── */
function ScrollToBottom({ onClick, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
          onClick={onClick}
          className="absolute bottom-4 right-4 z-10 p-2 rounded-full bg-dark-card border border-dark-border shadow-xl hover:bg-dark-border transition-colors"
        >
          <ArrowDown className="w-4 h-4 text-gray-400" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ──────────────────────────────────────────────────
   Settings Panel
────────────────────────────────────────────────── */
function SettingsPanel({ open, onClose, settings, onSave }) {
  const [local, setLocal] = useState(settings);
  const update = (k, v) => setLocal(s => ({ ...s, [k]: v }));
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 h-full w-80 bg-dark-card border-l border-dark-border z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-dark-border">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary-400" />
                <h2 className="font-semibold">Settings</h2>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-dark-border transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* System Prompt */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                  System Prompt
                </label>
                <textarea
                  rows={5}
                  className="w-full glass-input text-sm resize-none p-3 rounded-xl"
                  value={local.systemPrompt}
                  onChange={e => update('systemPrompt', e.target.value)}
                  placeholder="You are a helpful AI operator..."
                />
              </div>
              {/* Temperature */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Temperature — {local.temperature}
                </label>
                <input
                  type="range" min={0} max={1} step={0.1}
                  value={local.temperature}
                  onChange={e => update('temperature', parseFloat(e.target.value))}
                  className="w-full accent-primary-500"
                />
                <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                  <span>Precise</span><span>Creative</span>
                </div>
              </div>
              {/* Model */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                  Model
                </label>
                <select
                  value={local.model}
                  onChange={e => update('model', e.target.value)}
                  className="w-full glass-input text-sm p-3 rounded-xl bg-dark-bg"
                >
                  <option value="gemini-1.5-flash-latest">Gemini 1.5 Flash</option>
                  <option value="gemini-1.5-pro-latest">Gemini 1.5 Pro</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t border-dark-border">
              <button
                onClick={() => { onSave(local); onClose(); }}
                className="w-full primary-btn py-3 rounded-xl font-semibold"
              >
                Save Settings
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ──────────────────────────────────────────────────
   Conversation List Item
────────────────────────────────────────────────── */
function ConvItem({ conv, active, onSelect, onDelete }) {
  return (
    <div
      className={clsx(
        'group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-all',
        active ? 'bg-primary-600/15 text-primary-300' : 'hover:bg-dark-border text-gray-400 hover:text-gray-200'
      )}
      onClick={() => onSelect(conv.id)}
    >
      <MessageSquare className="w-4 h-4 shrink-0" />
      <span className="text-xs font-medium truncate flex-1">{conv.title}</span>
      <button
        onClick={e => { e.stopPropagation(); onDelete(conv.id); }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 hover:text-red-400 transition-all"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

/* ──────────────────────────────────────────────────
   Main App
────────────────────────────────────────────────── */
const DEFAULT_SETTINGS = {
  systemPrompt: 'You are a powerful Personal AI Operator. Be concise, helpful, and proactive.',
  temperature: 0.7,
  model: 'gemini-1.5-flash-latest',
};

const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  content: "👋 Hello! I'm your **Personal AI Operator** — powered by Gemini.\n\nI can help you:\n- 🔍 **Search the web** for current information\n- 📁 **Manage files** in your workspace\n- 💡 **Answer questions** and help you think through problems\n- 🖼️ **Analyze images** — just attach one!\n\nWhat would you like to accomplish today?",
  timestamp: Date.now(),
};

function App() {
  // Conversations
  const [conversations, setConversations] = useLocalStorage('gsd-conversations', []);
  const [activeConvId, setActiveConvId] = useLocalStorage('gsd-active-conv', null);
  const activeConv = conversations.find(c => c.id === activeConvId);
  const messages = activeConv?.messages ?? [WELCOME_MSG];

  // UI state
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [image, setImage] = useState(null);
  const [connStatus, setConnStatus] = useState('connecting');
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settings, setSettings] = useLocalStorage('gsd-settings', DEFAULT_SETTINGS);
  const [retryCount, setRetryCount] = useState(0);

  const scrollRef = useRef(null);
  const chatRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Check backend connection
  useEffect(() => {
    const check = async () => {
      try {
        const r = await fetch('http://localhost:8000/health', { signal: AbortSignal.timeout(3000) });
        setConnStatus(r.ok ? 'connected' : 'offline');
        setRetryCount(0);
      } catch {
        setConnStatus('offline');
        setRetryCount(n => n + 1);
      }
    };
    check();
    const id = setInterval(check, 10000);
    return () => clearInterval(id);
  }, []);

  // Scroll to bottom
  const scrollToBottom = () => scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages]);

  // Scroll button visibility
  const handleScroll = () => {
    if (!chatRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
  };

  // Cmd/Ctrl+K focus input
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        textareaRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Auto-grow textarea
  const handleInputChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
  };

  // New conversation
  const newConversation = () => {
    const id = `conv-${Date.now()}`;
    const conv = { id, title: 'New Conversation', messages: [WELCOME_MSG], createdAt: Date.now() };
    setConversations(prev => [conv, ...prev]);
    setActiveConvId(id);
  };

  // Delete conversation
  const deleteConversation = (id) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConvId === id) setActiveConvId(conversations.find(c => c.id !== id)?.id ?? null);
  };

  // Update messages in active conv
  const updateMessages = (msgs) => {
    if (!activeConvId) return;
    setConversations(prev =>
      prev.map(c => c.id === activeConvId ? { ...c, messages: msgs } : c)
    );
  };

  // Send message
  const handleSend = async () => {
    if (!input.trim() && !image) return;
    
    // Ensure we have an active conversation
    let convId = activeConvId;
    if (!convId) {
      convId = `conv-${Date.now()}`;
      const title = input.slice(0, 40) || 'Image Chat';
      const conv = { id: convId, title, messages: [WELCOME_MSG], createdAt: Date.now() };
      setConversations(prev => [conv, ...prev]);
      setActiveConvId(convId);
    }
    
    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input,
      image,
      timestamp: Date.now(),
    };

    const currentMessages = [...(conversations.find(c => c.id === convId)?.messages ?? [WELCOME_MSG]), userMsg];
    
    // Auto-title from first user message
    const isFirst = currentMessages.filter(m => m.role === 'user').length === 1;
    const newTitle = isFirst ? input.slice(0, 40) || 'Image Chat' : undefined;

    setConversations(prev =>
      prev.map(c => c.id === convId
        ? { ...c, messages: currentMessages, ...(newTitle ? { title: newTitle } : {}) }
        : c
      )
    );
    setInput('');
    setImage(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setIsTyping(true);
    setConnStatus('connecting');

    const delay = ms => new Promise(r => setTimeout(r, ms));
    let aiContent = '';
    let tools = [];

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const resp = await fetch('http://localhost:8000/v1/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: currentMessages.slice(1).map(m => ({
              role: m.role,
              content: m.content,
              image_data: m.image ?? null,
            })),
            model: settings.model,
          }),
        });
        const data = await resp.json();
        aiContent = data.content;
        tools = data.tools ?? [];
        setConnStatus('connected');
        break;
      } catch {
        if (attempt === 2) {
          aiContent = '⚠️ **Backend offline.** Make sure the FastAPI server is running:\n```bash\ncd backend && python main.py\n```';
          setConnStatus('offline');
        } else {
          await delay(1000 * 2 ** attempt);
        }
      }
    }

    const aiMsg = {
      id: `msg-${Date.now() + 1}`,
      role: 'assistant',
      content: aiContent,
      tools,
      timestamp: Date.now(),
    };

    setConversations(prev =>
      prev.map(c => c.id === convId
        ? { ...c, messages: [...currentMessages, aiMsg] }
        : c
      )
    );
    setIsTyping(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file?.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-dark-bg text-gray-100 overflow-hidden">
      {/* ── Left Sidebar ── */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="border-r border-dark-border flex flex-col bg-dark-card/30 overflow-hidden shrink-0"
          >
            {/* Logo */}
            <div className="p-5 flex items-center gap-3 border-b border-dark-border">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-sm tracking-tight">AI OPERATOR</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">Personal</p>
              </div>
            </div>

            {/* New Chat */}
            <div className="px-4 pt-4 pb-2">
              <button
                onClick={newConversation}
                className="w-full flex items-center gap-2 p-2.5 rounded-lg border border-dashed border-dark-border text-gray-500 hover:text-gray-200 hover:border-primary-500/40 hover:bg-primary-500/5 transition-all text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>New Chat</span>
              </button>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
              {conversations.length === 0 ? (
                <p className="text-xs text-gray-600 text-center py-4 px-2">No conversations yet.<br/>Start one above!</p>
              ) : (
                conversations.map(c => (
                  <ConvItem
                    key={c.id}
                    conv={c}
                    active={c.id === activeConvId}
                    onSelect={setActiveConvId}
                    onDelete={deleteConversation}
                  />
                ))
              )}
            </div>

            {/* Nav */}
            <nav className="px-3 py-3 border-t border-dark-border space-y-1">
              <NavItem icon={<Search />} label="Research" />
              <NavItem icon={<Activity />} label="Automation Logs" />
              <NavItem icon={<Shield />} label="Security" />
            </nav>

            {/* User card */}
            <div className="p-4 border-t border-dark-border">
              <div className="flex items-center gap-3 p-3 glass-card">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">Tarun</p>
                  <p className="text-[10px] text-gray-400">Pro Plan</p>
                </div>
                <button
                  onClick={() => setSettingsOpen(true)}
                  className="p-1.5 rounded-lg hover:bg-dark-border transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-gray-500" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col relative min-w-0">
        {/* Header */}
        <header className="h-14 border-b border-dark-border flex items-center justify-between px-4 md:px-6 bg-dark-bg/80 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(o => !o)}
              className="p-2 rounded-lg hover:bg-dark-border transition-colors"
            >
              <Menu className="w-4 h-4 text-gray-400" />
            </button>
            <div>
              <h1 className="text-sm font-semibold leading-tight">
                {activeConv?.title ?? 'Personal AI Operator'}
              </h1>
              <p className="text-[10px] text-gray-500 leading-tight">Gemini 1.5 Flash · Multimodal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ConnectionStatus status={connStatus} />
            <button
              onClick={newConversation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dark-border hover:bg-dark-border transition-colors text-xs text-gray-400 hover:text-gray-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-lg hover:bg-dark-border transition-colors"
            >
              <Settings className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </header>

        {/* Chat Feed */}
        <div
          ref={chatRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto relative"
        >
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
            <AnimatePresence initial={false}>
              {messages.map(m => <Message key={m.id} m={m} />)}
            </AnimatePresence>

            {/* Typing indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shrink-0 mt-1">
                    <Cpu className="w-4 h-4 text-white" />
                  </div>
                  <div className="glass-card rounded-2xl rounded-tl-sm px-4 py-3">
                    <TypingDots />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={scrollRef} />
          </div>

          <ScrollToBottom visible={showScrollBtn} onClick={scrollToBottom} />
        </div>

        {/* Input Bar */}
        <div className="p-4 md:p-6 border-t border-dark-border bg-dark-bg/80 backdrop-blur-md shrink-0">
          <div className="max-w-3xl mx-auto relative group">
            {/* Image preview */}
            <AnimatePresence>
              {image && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                  className="absolute bottom-full mb-3 left-0 p-2 glass-card flex items-center gap-3 shadow-xl"
                >
                  <img src={image} alt="Preview" className="w-14 h-14 rounded-lg object-cover border border-primary-500/30" />
                  <div>
                    <p className="text-xs font-medium">Image attached</p>
                    <p className="text-[10px] text-gray-400">Ready to analyze</p>
                  </div>
                  <button onClick={() => setImage(null)} className="ml-2 p-1.5 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Glow */}
            <div className="absolute -inset-px bg-gradient-to-r from-primary-500 to-indigo-500 rounded-2xl blur opacity-0 group-focus-within:opacity-20 transition-opacity duration-500" />

            {/* Input */}
            <div className="relative flex items-end gap-2 bg-dark-card border border-dark-border rounded-2xl p-3 shadow-2xl">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              <button
                onClick={() => fileInputRef.current.click()}
                className="p-2 text-gray-500 hover:text-primary-400 transition-colors shrink-0 mb-0.5"
                title="Attach image"
              >
                <Paperclip className="w-4.5 h-4.5" />
              </button>
              <textarea
                ref={textareaRef}
                placeholder="Message AI Operator… (Cmd+K to focus)"
                rows={1}
                className="flex-1 bg-transparent border-none outline-none resize-none py-1.5 text-sm placeholder:text-gray-600 max-h-32 leading-relaxed"
                value={input}
                onChange={handleInputChange}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() && !image}
                className="primary-btn flex items-center gap-1.5 px-4 py-2 rounded-xl shrink-0 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
            <p className="text-[10px] text-center text-gray-600 mt-2 uppercase tracking-widest font-medium">
              AI Operator v1.0 • Gemini Multimodal • Shift+Enter for new line
            </p>
          </div>
        </div>
      </main>

      {/* ── Right Panel ── */}
      <aside className="w-72 border-l border-dark-border bg-dark-card/20 hidden xl:flex flex-col p-5 overflow-y-auto gap-6 shrink-0">
        <div>
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Runtime Status</h3>
          <div className="space-y-3">
            <StatusCard title="Memory" value="Session Active" color="text-primary-400" desc="ConversationBufferMemory online" />
            <StatusCard title="Model" value="Gemini 1.5 Flash" color="text-indigo-400" desc="Multimodal · 1M context window" />
          </div>
        </div>

        <div>
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Active Tools</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <ToolIcon icon={<Search className="w-4 h-4" />} label="Web Search" active />
            <ToolIcon icon={<Calendar className="w-4 h-4" />} label="Calendar" />
            <ToolIcon icon={<Mail className="w-4 h-4" />} label="Gmail" />
            <ToolIcon icon={<Activity className="w-4 h-4" />} label="Terminal" active />
          </div>
        </div>

        <div className="glass-card p-4 border-primary-500/20 bg-primary-500/5">
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-4 h-4 text-primary-400" />
            <p className="text-sm font-bold text-primary-300">Capabilities</p>
          </div>
          <ul className="space-y-2 text-xs text-gray-400">
            {['Multimodal image analysis', 'Web search & research', 'File read/write/delete', 'Session memory', 'Markdown + code output'].map(c => (
              <li key={c} className="flex items-center gap-2">
                <Check className="w-3 h-3 text-green-400 shrink-0" />
                {c}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Conversations</h3>
          <p className="text-2xl font-bold text-white">{conversations.length}</p>
          <p className="text-xs text-gray-500">{messages.filter(m => m.role === 'user').length} messages this session</p>
        </div>
      </aside>

      {/* Settings Slide-over */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={setSettings}
      />
    </div>
  );
}

/* ── Sub-components ── */
function NavItem({ icon, label, active = false }) {
  return (
    <button className={twMerge(
      'w-full flex items-center gap-3 p-2.5 rounded-lg transition-all text-left',
      active ? 'bg-primary-600/10 text-primary-400' : 'hover:bg-dark-border text-gray-500 hover:text-gray-200'
    )}>
      {React.cloneElement(icon, { className: 'w-4 h-4 shrink-0' })}
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

function StatusCard({ title, value, color, desc }) {
  return (
    <div className="glass-card p-3">
      <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">{title}</p>
      <p className={clsx('text-base font-bold mb-0.5', color)}>{value}</p>
      <p className="text-[10px] text-gray-600 leading-relaxed">{desc}</p>
    </div>
  );
}

function ToolIcon({ icon, label, active = false }) {
  return (
    <div className={twMerge(
      'p-3 rounded-xl flex flex-col items-center gap-1.5 border transition-all cursor-default',
      active
        ? 'border-primary-500/30 bg-primary-500/5 text-primary-400'
        : 'border-dark-border opacity-30 grayscale text-gray-500'
    )}>
      {icon}
      <span className="text-[9px] font-bold uppercase tracking-tight">{label}</span>
      {active && <span className="w-1.5 h-1.5 rounded-full bg-green-400" />}
    </div>
  );
}

export default App;
