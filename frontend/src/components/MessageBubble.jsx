import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { CopyButton, ToolCard, Avatar } from './Common';

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
      className={clsx('flex gap-3 group', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      <Avatar isUser={isUser} />

      <div className={clsx('flex flex-col gap-1 max-w-[85%] md:max-w-3xl', isUser ? 'items-end' : 'items-start')}>
        {/* Tools called (only assistant) */}
        {!isUser && message.tools?.length > 0 && (
          <div className="w-full">
            {message.tools.map((t, i) => <ToolCard key={`${message.id}-t-${i}`} tool={t} />)}
          </div>
        )}

        {/* Bubble */}
        <div className={clsx(
          'relative rounded-2xl px-4 py-3 shadow-md border border-dark-border',
          isUser
            ? 'bg-primary-600 shadow-primary-500/10 text-white rounded-tr-sm border-primary-500/20'
            : 'glass-card rounded-tl-sm'
        )}>
          {/* Image preview */}
          {message.image && (
            <img 
              src={message.image} 
              alt="Attached content" 
              className="rounded-lg mb-3 max-w-full max-h-96 object-contain border border-white/10" 
            />
          )}

          {/* Text content with Markdown support */}
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none
              prose-p:leading-relaxed prose-p:my-1.5
              prose-code:bg-black/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-primary-300 prose-code:text-xs
              prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl prose-pre:shadow-inner
              prose-headings:text-white prose-headings:font-bold prose-headings:mb-2
              prose-strong:text-white
              prose-a:text-primary-400 prose-a:underline-offset-2
              prose-li:my-1
              prose-table:border prose-table:border-dark-border
            ">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Copy button (hover only) */}
          <div className={clsx(
            'absolute -top-3 flex items-center gap-1',
            isUser ? 'left-0' : 'right-0'
          )}>
            <CopyButton text={message.content} />
          </div>
        </div>

        {/* Timestamp */}
        {message.timestamp && (
          <span className="text-[10px] text-gray-600 px-1 font-medium tracking-tight">
            {formatTime(message.timestamp)}
          </span>
        )}
      </div>
    </motion.div>
  );
}
