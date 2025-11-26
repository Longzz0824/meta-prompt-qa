import React, { useState, KeyboardEvent } from 'react';
import { ArrowUp, Sparkles, Link2, Link } from 'lucide-react';

interface InputAreaProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
  followUpMode: boolean;
  onToggleFollowUp: () => void;
  hasHistory: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ 
  onSubmit, 
  isLoading, 
  followUpMode, 
  onToggleFollowUp,
  hasHistory 
}) => {
  const [value, setValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSubmit(value);
        setValue('');
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto relative group">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
      <div className="relative bg-surface rounded-xl border border-surfaceHighlight shadow-2xl">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask an interview question..."
          className="w-full bg-transparent text-primary placeholder-gray-500 px-6 py-5 text-lg focus:outline-none resize-none h-20"
          disabled={isLoading}
        />
        <div className="flex items-center justify-between px-4 py-3 border-t border-surfaceHighlight">
          {/* Follow-up Mode Toggle */}
          <button
            onClick={onToggleFollowUp}
            disabled={!hasHistory || isLoading}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              followUpMode
                ? 'bg-blue-600/20 text-blue-400 border border-blue-600/40'
                : hasHistory
                ? 'bg-surfaceHighlight text-gray-400 hover:text-gray-300 hover:bg-surfaceHighlight/80'
                : 'bg-surfaceHighlight/50 text-gray-600 cursor-not-allowed'
            }`}
            title={hasHistory ? '基于上一个问题追问' : '需要先提问才能追问'}
          >
            {followUpMode ? <Link2 size={14} /> : <Link size={14} />}
            {followUpMode ? '追问模式' : '独立提问'}
          </button>

          <div className="flex items-center gap-3">
            {isLoading && (
              <span className="text-xs text-secondary animate-pulse flex items-center gap-1">
                <Sparkles size={12} /> Thinking...
              </span>
            )}
            <button
              onClick={() => {
                if (value.trim() && !isLoading) {
                  onSubmit(value);
                  setValue('');
                }
              }}
              disabled={!value.trim() || isLoading}
              className={`p-2 rounded-lg transition-all duration-200 ${
                value.trim() && !isLoading
                  ? 'bg-white text-black hover:bg-gray-200 shadow-lg shadow-white/10'
                  : 'bg-surfaceHighlight text-gray-500 cursor-not-allowed'
              }`}
            >
              <ArrowUp size={20} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};