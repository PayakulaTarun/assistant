import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Settings, 
  Search, 
  Calendar, 
  Mail, 
  Cpu, 
  Activity, 
  User, 
  Send,
  Plus,
  Mic,
  MoreVertical,
  Bell,
  X,
  Paperclip
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', content: "Hello! I'm your Personal AI Operator. How can I assist you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const [image, setImage] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() && !image) return;
    
    const userMessage = { 
      id: Date.now(), 
      role: 'user', 
      content: input,
      image: image 
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setImage(null);
    setIsTyping(true);
    
    try {
      const response = await fetch('http://localhost:8000/v1/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...messages, userMessage].map(m => ({ 
            role: m.role, 
            content: m.content,
            image_data: m.image
          })) 
        })
      });
      
      const data = await response.json();
      setMessages(prev => [...prev, { 
        id: data.id, 
        role: 'assistant', 
        content: data.content 
      }]);
    } catch (error) {
      console.error("Backend Error:", error);
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: "I'm having trouble with my vision sensor. Check the backend connection." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-dark-bg text-gray-100 overflow-hidden">
      {/* Sidebar ... (remains same) */}
      <aside className="w-20 md:w-64 border-r border-dark-border flex flex-col bg-dark-card/30">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl hidden md:block tracking-tight">AI OPERATOR</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem icon={<MessageSquare />} label="Conversations" active />
          <NavItem icon={<Calendar />} label="Schedule" />
          <NavItem icon={<Mail />} label="Inbox" />
          <NavItem icon={<Search />} label="Research" />
          <NavItem icon={<Activity />} label="Automation Logs" />
        </nav>

        <div className="p-4 border-t border-dark-border">
          <NavItem icon={<Settings />} label="Settings" />
          <div className="mt-4 p-3 glass-card hidden md:flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium">Tarun</p>
              <p className="text-xs text-gray-400">Pro Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 border-b border-dark-border flex items-center justify-between px-8 bg-dark-bg/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold">Workspace / Multimodal Assistant</h2>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-dark-border rounded-lg transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary-500 rounded-full border-2 border-dark-bg"></span>
            </button>
            <button className="p-2 hover:bg-dark-border rounded-lg transition-colors">
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          <AnimatePresence>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={clsx(
                  "flex max-w-3xl",
                  m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={clsx(
                  "w-8 h-8 rounded-lg flex items-center justify-center mt-1 shrink-0",
                  m.role === 'user' ? "bg-indigo-600 ml-3" : "bg-primary-600 mr-3"
                )}>
                  {m.role === 'user' ? <User className="w-5 h-5" /> : <Cpu className="w-5 h-5" />}
                </div>
                <div className={clsx(
                  "p-4 rounded-2xl",
                  m.role === 'user' 
                    ? "bg-primary-600 shadow-lg shadow-primary-500/10 text-white rounded-tr-none" 
                    : "glass-card rounded-tl-none"
                )}>
                  {m.image && (
                    <img src={m.image} alt="User upload" className="rounded-lg mb-3 max-w-full h-auto border border-white/20" />
                  )}
                  <p className="text-sm md:text-base leading-relaxed">{m.content}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center mr-3 mt-1">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div className="p-4 glass-card rounded-2xl rounded-tl-none animate-pulse">
                <p className="text-sm">Evaluating vision data...</p>
              </div>
            </motion.div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-8">
          <div className="max-w-4xl mx-auto relative group">
            {image && (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="absolute bottom-full mb-4 left-0 p-2 glass-card flex items-center gap-2"
              >
                <img src={image} className="w-16 h-16 rounded-lg object-cover border border-primary-500/30" />
                <button onClick={() => setImage(null)} className="p-1 hover:bg-red-500/20 rounded-full text-red-400">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
            
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-1000"></div>
            <div className="relative flex items-center gap-2 bg-dark-bg border border-dark-border rounded-xl p-2 pl-4 pr-3 shadow-2xl">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
              <button 
                onClick={() => fileInputRef.current.click()}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <textarea
                placeholder="Ask me to analyze something..."
                rows="1"
                className="flex-1 bg-transparent border-none outline-none resize-none py-3 text-sm md:text-base max-h-32"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
              />
              <div className="flex items-center gap-1">
                <button className="p-2 text-gray-400 hover:text-white transition-colors">
                  <Mic className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleSendMessage}
                  disabled={!input.trim() && !image}
                  className="primary-btn flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-[10px] text-center text-gray-500 mt-3 uppercase tracking-widest font-semibold opacity-50">
              Personal AI Operator v1.0.0-alpha • Multimodal Mode Active
            </p>
          </div>
        </div>
      </main>

      {/* Right Sidebar - Status & Tooling */}
      <aside className="w-80 border-l border-dark-border bg-dark-card/20 hidden xl:flex flex-col p-6 overflow-y-auto">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6">Execution Runtime</h3>
        
        <div className="space-y-6">
          <StatusCard 
            title="System Memory" 
            value="84% Persistent" 
            color="text-primary-400" 
            desc="Long-term context buffer operational"
          />
          <StatusCard 
            title="Task Success" 
            value="100.0%" 
            color="text-green-400" 
            desc="Local sandbox runtime healthy"
          />
          
          <div className="mt-8">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Active Tools</h3>
            <div className="grid grid-cols-2 gap-3">
              <ToolIcon icon={<Search className="w-4 h-4" />} label="Web Search" active />
              <ToolIcon icon={<Calendar className="w-4 h-4" />} label="G-Calendar" active />
              <ToolIcon icon={<Mail className="w-4 h-4" />} label="Gmail" />
              <ToolIcon icon={<Cpu className="w-4 h-4" />} label="Terminal" active />
            </div>
          </div>

          <div className="mt-8 p-4 glass-card border-primary-500/20 bg-primary-500/5">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-primary-400" />
              <p className="text-sm font-bold">Automation Queue</p>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              Your "Weekly Analytics Report" task is scheduled for 18:00 UTC tomorrow.
            </p>
            <button className="text-xs font-semibold text-primary-400 hover:text-primary-300">
              Manage Workflows →
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function NavItem({ icon, label, active = false }) {
  return (
    <button
      className={twMerge(
        "w-full flex items-center gap-3 p-3 rounded-lg transition-all",
        active ? "bg-primary-600/10 text-primary-400" : "hover:bg-dark-border text-gray-400 hover:text-gray-200"
      )}
    >
      {React.cloneElement(icon, { className: "w-5 h-5" })}
      <span className="text-sm font-medium hidden md:block">{label}</span>
    </button>
  );
}

function StatusCard({ title, value, color, desc }) {
  return (
    <div className="glass-card p-4">
      <p className="text-xs text-gray-400 mb-1">{title}</p>
      <p className={clsx("text-2xl font-bold mb-1", color)}>{value}</p>
      <p className="text-[10px] text-gray-500">{desc}</p>
    </div>
  );
}

function ToolIcon({ icon, label, active = false }) {
  return (
    <div className={twMerge(
      "p-3 rounded-xl flex flex-col items-center gap-2 border transition-all",
      active ? "border-primary-500/30 bg-primary-500/5" : "border-dark-border opacity-40 grayscale"
    )}>
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
    </div>
  );
}

export default App;
