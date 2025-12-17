import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send, Loader } from "lucide-react";
import { getChatResponse } from "@/lib/gemini";

type Language = "en" | "ar" | "fr";

interface ChatbotProps {
  language: Language;
}

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export default function Chatbot({ language }: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! How can I help you today? I can answer questions about products, sellers, and our platform.",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const translations = {
    en: {
      title: "darna Assistant",
      subtitle: "Ask me about products, sellers, and more",
      placeholder: "Type your question...",
      send: "Send",
      suggestions: [
        "What are the best electronics?",
        "How do I become a seller?",
        "What payment methods do you accept?",
        "How do I track my order?",
      ],
    },
    ar: {
      title: "مساعد darna",
      subtitle: "اسألني عن المنتجات والبائعين والمزيد",
      placeholder: "اكتب سؤالك...",
      send: "إرسال",
      suggestions: [
        "ما أفضل الأجهزة الإلكترونية؟",
        "كيف أصبح بائعاً؟",
        "ما طرق الدفع المتاحة؟",
        "كيف أتتبع طلبي؟",
      ],
    },
    fr: {
      title: "Assistant darna",
      subtitle: "Posez-moi des questions sur les produits, vendeurs, et plus",
      placeholder: "Tapez votre question...",
      send: "Envoyer",
      suggestions: [
        "Quels sont les meilleurs produits électroniques?",
        "Comment devenir vendeur?",
        "Quels modes de paiement acceptez-vous?",
        "Comment suivre ma commande?",
      ],
    },
  };

  const t = translations[language];
  const isRtl = language === "ar";

  const handleSendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const botResponseText = await getChatResponse(messageText);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponseText,
        sender: "bot",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error getting chat response:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I encountered an error. Please try again.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }

    setLoading(false);
  };

  return (
    <div className={`w-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 ${isRtl ? "rtl" : "ltr"}`} dir={isRtl ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="bg-white border-b border-border sticky top-16 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-md">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {t.title}
              </h1>
              <p className="text-sm text-muted-foreground">{t.subtitle}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="max-w-4xl mx-auto px-4 py-8 min-h-screen flex flex-col">
        {/* Messages */}
        <div className="flex-1 space-y-4 mb-6 overflow-y-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                  message.sender === "user"
                    ? "bg-primary text-primary-foreground rounded-br-none shadow-md"
                    : "bg-white text-foreground border border-border rounded-bl-none shadow-sm"
                }`}
              >
                <p className="text-sm leading-relaxed">{message.text}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white text-foreground border border-border px-4 py-3 rounded-2xl rounded-bl-none flex items-center gap-2 shadow-sm">
                <Loader className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm">Typing...</span>
              </div>
            </div>
          )}

          {/* Suggestion Buttons Inside Chat */}
          {messages.length <= 2 && !loading && (
            <div className="flex justify-start mt-6">
              <div className="w-full max-w-lg">
                <p className="text-xs text-muted-foreground font-semibold mb-2 px-2">
                  {language === "ar" ? "اقترحات" : language === "fr" ? "Suggestions" : "Suggestions"}
                </p>
                <div className="space-y-2">
                  {t.suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(suggestion)}
                      className="w-full p-3 rounded-xl border border-primary/20 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 text-sm text-foreground text-left transition-all hover:border-primary/50 hover:shadow-md"
                    >
                      <span className="text-primary font-semibold text-xs mr-2">→</span>
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="flex gap-2 bg-white rounded-2xl border border-border p-3 shadow-lg">
          <Input
            type="text"
            placeholder={t.placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={loading}
            className="border-0 focus-visible:ring-0 text-foreground"
          />
          <Button
            onClick={() => handleSendMessage()}
            disabled={!input.trim() || loading}
            size="sm"
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
