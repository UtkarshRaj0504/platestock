import React, { useState, useRef, useEffect } from 'react';
import { copilotService, ChatMessage } from '../../services/copilotService';
import { Button } from '../../components/ui/Button';
import { Bot, User, Sparkles, Send } from 'lucide-react';


export const InventoryCopilot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "👋 Hello! I am your **AI Kitchen Inventory Copilot**.\n\nI have real-time access to verified inventory stock, FEFO expiry schedules, demand forecasts, and waste logs. How can I assist your kitchen operations today?"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const reply = await copilotService.sendMessage(text, updatedMessages);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: '⚠️ I had trouble connecting to the backend service. Please ensure the server is running.'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    'Which items are expiring in the next 7 days?',
    'What should we reorder based on safety stock?',
    'How much food waste have we recorded this month?',
    'Suggest a recipe that uses our near-expiry tomatoes and paneer.'
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto h-[calc(100vh-5rem)] flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <Bot className="text-indigo-600" size={26} />
            <span>AI Kitchen Inventory Copilot</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Grounded intelligence powered by verified database numbers & FEFO analytics
          </p>
        </div>
        <div className="flex items-center space-x-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold">
          <Sparkles size={13} className="text-amber-500" />
          <span>Grounded Fact Engine</span>
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 shrink-0">
        <span className="text-xs font-bold text-gray-400 shrink-0 uppercase tracking-wider">Quick Prompts:</span>
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p)}
            className="px-3 py-1.5 bg-white border border-indigo-100 hover:border-indigo-400 hover:bg-indigo-50/50 text-indigo-700 text-xs rounded-xl font-medium shrink-0 transition-all cursor-pointer shadow-2xs"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto p-5 rounded-2xl bg-white border border-gray-200 shadow-sm space-y-4">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div key={index} className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                }`}
              >
                {isUser ? <User size={16} /> : <Bot size={18} />}
              </div>

              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-none shadow-sm'
                    : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-200 shadow-2xs whitespace-pre-wrap'
                }`}
              >
                {msg.content}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center space-x-3 text-gray-400 text-xs pl-1">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Bot size={18} className="animate-pulse" />
            </div>
            <span className="font-medium animate-pulse">Consulting inventory database & evaluating FEFO rules...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-sm flex items-center space-x-2 shrink-0">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask a question about food waste, upcoming expiry, demand forecasts, or stock reorders..."
          disabled={isLoading}
          className="flex-1 px-4 py-2.5 text-sm bg-transparent border-0 focus:outline-none text-gray-900"
        />
        <Button
          onClick={() => handleSendMessage()}
          disabled={isLoading || !inputValue.trim()}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm"
        >
          <span>Send</span>
          <Send size={14} />
        </Button>
      </div>
    </div>
  );
};
