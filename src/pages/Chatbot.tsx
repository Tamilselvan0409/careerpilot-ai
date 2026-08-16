import React, { useState, useEffect, useRef } from 'react';
import { Send, Brain, Trash2, Plus, Bot, User, Copy, ThumbsUp, Loader2 } from 'lucide-react';
import { supabase, geminiAI } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import type { ChatMessage } from '../lib/types';
import { LoadingDots } from '../components/ui/Loading';

interface ChatbotProps {}

const suggestions = [
  'What are the best companies for CSE placements?',
  'How should I prepare for a Google interview?',
  'What skills are most in-demand for ML engineers?',
  'Help me write a professional summary for my resume',
  'What is the difference between DSA and system design?',
  'Give me a 30-day placement preparation plan',
];

export const Chatbot: React.FC<ChatbotProps> = () => {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => crypto.randomUUID());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadHistory();
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadHistory = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('chat_history')
      .select('role, content, created_at')
      .eq('user_id', user.id)
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(50);
    if (data && data.length > 0) {
      setMessages(data.map(d => ({ role: d.role as 'user' | 'assistant', content: d.content })));
    } else {
      setMessages([{
        role: 'assistant',
        content: `Hi ${profile?.full_name?.split(' ')[0] ?? 'there'}! 👋 I'm your CareerPilot AI assistant. I'm here to help you with placement preparation, career guidance, resume tips, interview strategies, and much more. What would you like to work on today?`,
      }]);
    }
  };

  const clearHistory = async () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! Let's start fresh. How can I help you with your placement journey?",
    }]);
    if (user) {
      await supabase.from('chat_history').delete().eq('user_id', user.id).eq('session_id', sessionId);
    }
  };

  const sendMessage = async (text?: string) => {
    const msg = text ?? input.trim();
    if (!msg || loading) return;

    setInput('');
    const userMsg: ChatMessage = { role: 'user', content: msg };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    // Save user message
    if (user) {
      await supabase.from('chat_history').insert({ user_id: user.id, session_id: sessionId, role: 'user', content: msg });
    }

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const response = await geminiAI('chat', { message: msg, history });

      const aiMsg: ChatMessage = { role: 'assistant', content: response };
      setMessages([...newMessages, aiMsg]);

      if (user) {
        await supabase.from('chat_history').insert({ user_id: user.id, session_id: sessionId, role: 'assistant', content: response });
      }
    } catch {
      setMessages([...newMessages, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please check your Gemini API key configuration and try again.',
      }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const formatMessage = (content: string) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded font-mono text-sm">$1</code>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[800px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-bold">CareerPilot AI</h3>
            <div className="flex items-center gap-1.5 text-xs text-accent-400">
              <span className="w-1.5 h-1.5 bg-accent-400 rounded-full animate-pulse" />
              Online & Ready
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={clearHistory} className="btn-ghost text-xs py-1.5 px-3 text-surface-400">
            <Trash2 size={12} /> Clear
          </button>
          <button onClick={() => setMessages([{ role: 'assistant', content: 'Starting a new conversation! How can I help you today?' }])}
            className="btn-ghost text-xs py-1.5 px-3">
            <Plus size={12} /> New Chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto glass rounded-2xl p-4 space-y-4 mb-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shrink-0 mt-1">
                <Bot size={14} className="text-white" />
              </div>
            )}
            <div className="max-w-[80%] group">
              <div className={msg.role === 'user' ? 'chat-user' : 'chat-ai'}>
                <div
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                  className="leading-relaxed"
                />
              </div>
              <div className={`flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <button onClick={() => copyMessage(msg.content)} className="p-1 text-surface-500 hover:text-white transition-colors">
                  <Copy size={10} />
                </button>
              </div>
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-surface-600 flex items-center justify-center shrink-0 mt-1">
                <User size={14} className="text-white" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shrink-0">
              <Bot size={14} className="text-white" />
            </div>
            <div className="chat-ai">
              <LoadingDots />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-xs text-surface-500 mb-2 font-medium">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.slice(0, 3).map((s) => (
              <button key={s} onClick={() => sendMessage(s)}
                className="text-xs px-3 py-1.5 glass rounded-full text-surface-300 hover:text-white hover:bg-white/10 transition-all">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything about placements, careers, resumes..."
            rows={1}
            className="textarea w-full pr-12 resize-none"
            style={{ minHeight: '48px', maxHeight: '120px' }}
          />
        </div>
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="btn-primary px-4 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </div>

      <p className="text-xs text-surface-500 text-center mt-2">
        Powered by Google Gemini AI — Responses may not always be accurate. Verify important information.
      </p>
    </div>
  );
};
