import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send, Bot, User, Sparkles } from 'lucide-react';

function ChatAi({ problem }) {
    const [messages, setMessages] = useState([
        { role: 'model', parts:[{text: `Hi! I'm your AI coding assistant for "${problem?.title || 'this problem'}". Feel free to ask for hints, time complexity analysis, or debugging help!`}]}
    ]);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const onSubmit = async (data) => {
        const userMsg = data.message;
        const currentMessages = [...messages, { role: 'user', parts:[{text: userMsg}] }];
        setMessages(currentMessages);
        reset();
        setLoading(true);

        try {
            const response = await axiosClient.post("/ai/chat", {
                messages: currentMessages,
                title: problem.title,
                description: problem.description,
                testCases: problem.visibleTestCases,
                startCode: problem.startCode
            });

            setMessages(prev => [...prev, { 
                role: 'model', 
                parts:[{text: response.data.message}] 
            }]);
        } catch (error) {
            console.error("API Error:", error);
            setMessages(prev => [...prev, { 
                role: 'model', 
                parts:[{text: "Sorry, I ran into an issue processing your request. Please try again."}]
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[75vh] bg-slate-900/60 rounded-2xl border border-slate-800 overflow-hidden">
            
            {/* Header */}
            <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                        <Bot className="w-4 h-4" />
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-slate-200">NexCode AI Assistant</h4>
                        <p className="text-[10px] text-slate-400">Context aware debugging & hints</p>
                    </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Gemini Powered
                </span>
            </div>

            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
                {messages.map((msg, index) => {
                    const isUser = msg.role === "user";
                    return (
                        <div 
                            key={index} 
                            className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                        >
                            {!isUser && (
                                <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                                    <Bot className="w-4 h-4" />
                                </div>
                            )}

                            <div className={`max-w-[80%] p-3.5 rounded-2xl ${
                                isUser 
                                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-semibold rounded-tr-none shadow-[0_0_15px_rgba(6,182,212,0.2)]" 
                                    : "bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none leading-relaxed whitespace-pre-wrap font-mono"
                            }`}>
                                {msg.parts[0].text}
                            </div>

                            {isUser && (
                                <div className="w-7 h-7 rounded-lg bg-slate-800 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5 border border-slate-700">
                                    <User className="w-4 h-4" />
                                </div>
                            )}
                        </div>
                    );
                })}

                {loading && (
                    <div className="flex gap-3 justify-start items-center text-slate-400 text-xs font-mono">
                        <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4" />
                        </div>
                        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2">
                            <span className="loading loading-dots loading-xs text-cyan-400"></span>
                            <span>AI is thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form 
                onSubmit={handleSubmit(onSubmit)} 
                className="p-3 bg-slate-950 border-t border-slate-800"
            >
                <div className="flex items-center gap-2">
                    <input 
                        placeholder="Ask for hints or explain the algorithm..." 
                        className="flex-1 px-3.5 py-2 bg-slate-900 border border-slate-800 focus:border-cyan-500/80 rounded-xl text-xs text-slate-100 placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-cyan-500/20 font-sans" 
                        {...register("message", { required: true, minLength: 2 })}
                    />
                    <button 
                        type="submit" 
                        disabled={loading || errors.message}
                        className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 transition-all disabled:opacity-40 cursor-pointer shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ChatAi;