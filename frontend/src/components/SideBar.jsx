import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, Settings, Search, Cpu, Activity,
  User, Plus, X, Shield 
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/* ──────────────────────────────────────────────────
   Conversation List Item Component
────────────────────────────────────────────────── */
export function ConvItem({ conv, active, onSelect, onDelete }) {
  return (
    <div
      className={clsx(
        'group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-all',
        active ? 'bg-primary-600/15 text-primary-300' : 'hover:bg-dark-border text-gray-400 hover:text-gray-200'
      )}
      onClick={() => onSelect(conv.id)}
    >
      <MessageSquare className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
      <span className="text-xs font-semibold truncate flex-1 tracking-tight">{conv.title}</span>
      <button
        onClick={e => { e.stopPropagation(); onDelete(conv.id); }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 hover:text-red-400 transition-all"
        title="Delete conversation"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}

/* ──────────────────────────────────────────────────
   Navigation List Item Component
────────────────────────────────────────────────── */
function NavItem({ icon, label, active = false }) {
  return (
    <button className={twMerge(
      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left group',
      active ? 'bg-primary-600/10 text-primary-400' : 'hover:bg-dark-border text-gray-500 hover:text-gray-200'
    )}>
      {React.cloneElement(icon, { className: 'w-4 h-4 shrink-0 group-hover:scale-110 transition-transform' })}
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}

/* ──────────────────────────────────────────────────
   Main SideBar Component
────────────────────────────────────────────────── */
export function SideBar({ 
  open, 
  onClose, 
  conversations, 
  activeConvId, 
  onSelectConv, 
  onDeleteConv, 
  onNewConv, 
  onOpenSettings 
}) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 264, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          className="border-r border-dark-border flex flex-col bg-dark-card/40 overflow-hidden shrink-0 h-full backdrop-blur-md"
        >
          {/* Logo Section */}
          <div className="p-6 flex items-center gap-3 border-b border-dark-border">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-extrabold text-sm tracking-tight leading-none">OPERATOR</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] mt-1.5 font-bold">Personal AI</p>
            </div>
          </div>

          {/* New Chat Action */}
          <div className="p-4">
            <button
              onClick={onNewConv}
              className="w-full flex items-center gap-2 p-3 rounded-xl border border-dashed border-dark-border text-gray-500 hover:text-primary-300 hover:border-primary-500/40 hover:bg-primary-500/5 transition-all text-sm font-bold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Thread</span>
            </button>
          </div>

          {/* History List */}
          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 scrollbar-hide">
            <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest px-1 mb-2">History</p>
            {conversations.length === 0 ? (
              <div className="text-center py-10 px-6 glass-card border-dashed">
                <p className="text-xs text-gray-600">No active threads.<br/>Start fresh today!</p>
              </div>
            ) : (
              conversations.map(c => (
                <ConvItem
                  key={c.id}
                  conv={c}
                  active={c.id === activeConvId}
                  onSelect={onSelectConv}
                  onDelete={onDeleteConv}
                />
              ))
            )}
          </div>

          {/* Quick Nav */}
          <nav className="px-4 py-4 border-t border-dark-border space-y-1">
            <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest px-1 mb-2">Utilities</p>
            <NavItem icon={<Search />} label="Research" />
            <NavItem icon={<Activity />} label="Logging" />
            <NavItem icon={<Shield />} label="Safety" />
          </nav>

          {/* User Card */}
          <div className="p-4 border-t border-dark-border bg-dark-card/60">
            <div className="flex items-center gap-3 p-3 glass-card hover:bg-dark-border transition-colors cursor-default">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold truncate uppercase tracking-tighter">Local Operator</p>
                <p className="text-[10px] text-primary-400/80 font-bold uppercase tracking-widest">v2.0 RALPH</p>
              </div>
              <button
                onClick={onOpenSettings}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-500 hover:text-white"
                title="System Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
