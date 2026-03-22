import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, Bot, User, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface Message {
  _id: string;
  role: "user" | "ai";
  content: string;
  parsed?: { income: number; expenses: number; transactions: number; categories: string[] };
}

const suggestions = ["Add expense", "Upload invoice", "Show tax summary", "Categorize transactions"];

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await api.get('/chat/messages');
        setMessages(res.data.data);
      } catch (err) {
        toast.error("Failed to load chat history");
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, []);

  useEffect(() => { 
    bottomRef.current?.scrollIntoView({ behavior: "smooth" }); 
  }, [messages, typing]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    
    // Add temporary optimistic UI
    const tempId = Date.now().toString();
    const userMsg: Message = { _id: tempId, role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    
    try {
      const res = await api.post('/chat/messages', { content: text });
      if (res.data.success) {
        const { userMessage, aiMessage } = res.data.data;
        // Replace temp message and add AI message
        setMessages(prev => [
          ...prev.filter(m => m._id !== tempId),
          userMessage,
          aiMessage
        ]);
      }
    } catch (err) {
      toast.error("Failed to send message");
      // Remove failed message
      setMessages(prev => prev.filter(m => m._id !== tempId));
    } finally {
      setTyping(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-slide-up">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4 pr-1">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "ai" && (
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
              )}
              <div className={`max-w-[75%] ${msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}`}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.parsed && (
                  <div className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/10 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {msg.parsed.categories.map(cat => (
                        <span key={cat} className="suggestion-chip text-xs">{cat}</span>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div><span className="text-muted-foreground">Income</span><p className="font-semibold text-foreground">₹{msg.parsed.income.toLocaleString("en-IN")}</p></div>
                      <div><span className="text-muted-foreground">Expenses</span><p className="font-semibold text-foreground">₹{msg.parsed.expenses.toLocaleString("en-IN")}</p></div>
                      <div><span className="text-muted-foreground">Txns</span><p className="font-semibold text-foreground">{msg.parsed.transactions}</p></div>
                    </div>
                  </div>
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {typing && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="chat-bubble-ai flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Generating response...</span>
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-dot" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-dot" style={{ animationDelay: "0.2s" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-dot" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      <div className="flex flex-wrap gap-2 py-3">
        {suggestions.map(s => (
          <button key={s} onClick={() => sendMessage(s)} className="suggestion-chip">{s}</button>
        ))}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 p-3 glass-card">
        <button className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage(input)}
          placeholder="Ask about your finances (try: 'Show tax deductions' or 'Analyze my expenses')..."
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          disabled={typing}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || typing}
          className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
