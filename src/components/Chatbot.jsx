import { useState, useEffect, useRef } from 'react';
import api from '../api';

const QUICK_REPLIES = [
  '🛍️ Show all products',
  '💰 Cheapest items',
  '🎧 Audio products',
  '💻 Electronics',
  '🚚 Delivery info',
  '💳 Payment methods',
  '↩️ Return policy',
  '🎁 Current offers',
];

function Message({ msg }) {
  const isBot = msg.from === 'bot';
  return (
    <div className={`flex items-end gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs flex-shrink-0 mb-1">🤖</div>
      )}
      <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-line leading-relaxed
        ${isBot ? 'bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100' : 'bg-indigo-600 text-white rounded-br-sm'}`}
      >
        {msg.text}
        <div className={`text-[10px] mt-1 ${isBot ? 'text-gray-400' : 'text-indigo-200'}`}>{msg.time}</div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs flex-shrink-0">🤖</div>
      <div className="bg-white border border-gray-100 shadow-sm px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1 items-center">
        {[0, 150, 300].map(d => (
          <span key={d} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
    </div>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{
    from: 'bot',
    text: "👋 Hi! I'm AnixBot, your shopping assistant.\n\nHow can I help you today?",
    time: getTime(),
  }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  function getTime() {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  useEffect(() => {
    if (open) { setUnread(0); setTimeout(() => inputRef.current?.focus(), 100); }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // Lock body scroll on mobile when open
  useEffect(() => {
    if (open && window.innerWidth < 640) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  async function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText) return;
    setInput('');
    setMessages(prev => [...prev, { from: 'user', text: userText, time: getTime() }]);
    setTyping(true);
    try {
      const res = await api.post('/chatbot/', { message: userText });
      await new Promise(r => setTimeout(r, 600));
      setTyping(false);
      setMessages(prev => [...prev, { from: 'bot', text: res.data.reply, time: getTime() }]);
      if (!open) setUnread(u => u + 1);
    } catch {
      setTyping(false);
      setMessages(prev => [...prev, { from: 'bot', text: '⚠️ Sorry, I am having trouble connecting. Please try again.', time: getTime() }]);
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  const chatWindow = (
    <div className={`
      flex flex-col bg-gray-50 overflow-hidden border border-gray-200
      fixed z-50 shadow-2xl
      bottom-0 left-0 right-0 h-[85vh] rounded-t-2xl
      sm:bottom-24 sm:right-6 sm:left-auto sm:w-96 sm:h-[520px] sm:rounded-2xl
    `}>
      {/* Header */}
      <div className="bg-indigo-600 px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-lg">🤖</div>
        <div className="flex-1">
          <p className="text-white font-semibold text-sm">AnixBot</p>
          <p className="text-indigo-200 text-xs flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
            Online · AnixCart Assistant
          </p>
        </div>
        <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white text-xl p-1">✕</button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => <Message key={i} msg={msg} />)}
        {typing && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Quick Replies */}
      <div className="px-3 py-2 flex gap-2 overflow-x-auto border-t border-gray-100 bg-white flex-shrink-0"
        style={{ scrollbarWidth: 'none' }}>
        {QUICK_REPLIES.map(q => (
          <button key={q} onClick={() => sendMessage(q)}
            className="flex-shrink-0 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-full transition whitespace-nowrap"
          >{q}</button>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-gray-100 flex gap-2 flex-shrink-0">
        <input
          ref={inputRef} value={input}
          onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
          placeholder="Type a message..."
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button onClick={() => sendMessage()} disabled={!input.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white w-10 h-10 rounded-xl flex items-center justify-center transition flex-shrink-0"
        >
          <svg className="w-4 h-4 rotate-90" fill="currentColor" viewBox="0 0 24 24">
            <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
          </svg>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl transition-transform hover:scale-110"
      >
        {open ? '✕' : '💬'}
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {unread}
          </span>
        )}
      </button>

      {/* Backdrop on mobile */}
      {open && (
        <>
          <div className="fixed inset-0 bg-black/30 z-40 sm:hidden" onClick={() => setOpen(false)} />
          {chatWindow}
        </>
      )}
      {open && <div className="hidden sm:block">{chatWindow}</div>}
    </>
  );
}
