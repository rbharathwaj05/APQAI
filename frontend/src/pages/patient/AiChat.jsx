import { useState, useEffect, useRef } from 'react';
import ChatMessage from '../../components/ChatMessage';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AiChat() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Initial focus
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || sending) return;

        const userMessage = {
            role: 'user',
            content: input.trim(),
            createdAt: new Date().toISOString()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setSending(true);

        try {
            // Using the new global chat route we will create in the backend
            const res = await api.post('/chat', {
                message: userMessage.content,
                history: messages // Pass limited history if needed, but the backend Ollama service can handle string passing too
            });
            
            const content = res.data.data?.response || res.data.reply || typeof res.data === 'string' ? res.data : 'I received your message!';

            const aiMessage = {
                role: 'assistant',
                content: content,
                createdAt: new Date().toISOString()
            };

            setMessages(prev => [...prev, aiMessage]);
        } catch (err) {
            console.error('Chat error:', err);
            const errorMessage = {
                role: 'assistant',
                content: `⚠️ **Error:** ${err.response?.data?.error || 'Failed to get AI response. Please try again.'}`,
                createdAt: new Date().toISOString()
            };
            setMessages(prev => [...prev, errorMessage]);
            toast.error('Connection to Medical AI failed.');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col bg-slate-900 rounded-2xl overflow-hidden shadow-xl border border-slate-800">
            {/* ─── Header ─── */}
            <div className="px-6 py-4 bg-slate-800/80 border-b border-slate-700 flex items-center justify-between backdrop-blur-md z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <div>
                        <h2 className="text-white font-bold tracking-tight">Health Assistant AI</h2>
                        <p className="text-xs text-cyan-300 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span> Online
                        </p>
                    </div>
                </div>
                <button 
                  onClick={() => setMessages([])} 
                  className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-lg transition-colors border border-slate-600"
                  title="Clear conversation"
                >
                    Clear Chat
                </button>
            </div>

            {/* ─── Messages ─── */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 scroll-smooth">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in px-4">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-700/20 border border-cyan-500/20 flex items-center justify-center mb-6 shadow-lg shadow-cyan-900/20">
                            <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" /></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-2">How can I help you today?</h2>
                        <p className="text-slate-400 text-sm max-w-md mb-8">
                            Ask me any medical questions, or inquire about symptoms. I am connected directly to your MediCore private network.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full">
                            {[
                                { icon: '🤒', text: 'I am feeling feverish today.' },
                                { icon: '💊', text: 'What are the side effects of Ibuprofen?' },
                                { icon: '🥗', text: 'Recommend a healthy diet for high blood pressure.' },
                                { icon: '🏃‍♂️', text: 'How do I treat a sprained ankle at home?' },
                            ].map((suggestion, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        setInput(suggestion.text);
                                        inputRef.current?.focus();
                                    }}
                                    className="px-4 py-3 bg-slate-800/50 border border-slate-700/50 hover:bg-slate-700/80 rounded-xl text-sm text-slate-300 hover:text-white hover:border-cyan-500/30 transition-all duration-200 text-left flex items-center gap-3"
                                >
                                    <span className="text-xl">{suggestion.icon}</span>
                                    <span>{suggestion.text}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="max-w-4xl mx-auto space-y-6">
                        {messages.map((msg, idx) => (
                            <ChatMessage key={idx} message={msg} />
                        ))}

                        {/* Typing Indicator */}
                        {sending && (
                            <div className="flex gap-4 animate-fade-in">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-600 to-blue-800 flex items-center justify-center shadow-md">
                                    <span className="text-white text-[10px] font-bold">AI</span>
                                </div>
                                <div className="bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 flex items-center gap-1.5 w-fit">
                                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* ─── Input Bar ─── */}
            <div className="p-4 sm:p-6 bg-slate-800 border-t border-slate-700">
                <form onSubmit={sendMessage} className="max-w-4xl mx-auto relative flex gap-3">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your medical question..."
                        disabled={sending}
                        className="flex-1 px-5 py-3.5 bg-slate-900 border border-slate-600 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all text-sm disabled:opacity-50 shadow-inner"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || sending}
                        className="px-5 py-3.5 bg-cyan-600 hover:bg-cyan-500 rounded-xl text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center shadow-md shadow-cyan-900/50"
                    >
                        <svg className="w-5 h-5 -rotate-45 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                </form>
                <p className="text-center text-slate-500 text-[10px] mt-3 uppercase tracking-wider font-semibold">
                    AI responses are not a substitute for professional medical advice.
                </p>
            </div>
        </div>
    );
}
