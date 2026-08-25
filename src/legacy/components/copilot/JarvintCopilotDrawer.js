import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "../ui/sheet";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Sparkles, Send, Bot, User, ArrowUpRight, Zap, RefreshCw, X } from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const JarvintCopilotDrawer = () => {
  const {
    currentUser,
    isCopilotOpen,
    setIsCopilotOpen,
    copilotInitialPrompt,
    setCopilotInitialPrompt,
  } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load initial greeting or prompt
  useEffect(() => {
    if (isCopilotOpen && messages.length === 0) {
      const greeting =
        language === "id"
          ? `Halo **${currentUser?.name || "Faathir"}**! Saya **JARVINT Intelligence**, kopilot karir dan kolaborasi teknis Anda. Saya memahami profil Anda sebagai **${currentUser?.current_role || "AI Security Engineer"}** yang sedang membangun **${currentUser?.currently_building || "AI Cyber Defense"}**.\n\nApa yang ingin Anda capai hari ini? Temukan kolaborator, peluang kerja, topik riset, atau tim startup?`
          : `Hello **${currentUser?.name || "Faathir"}**! I am **JARVINT Intelligence**, your contextual builder and career copilot. I am calibrated to your identity as an **${currentUser?.current_role || "AI Security Engineer"}** currently building **${currentUser?.currently_building || "AI Cyber Defense"}**.\n\nHow can I accelerate your builder journey today?`;
      
      setMessages([
        {
          id: "welcome-msg",
          sender: "jarvint",
          content: greeting,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    }
  }, [isCopilotOpen, currentUser, language, messages.length]);

  // Handle injected prompt (e.g. from killer demo action)
  useEffect(() => {
    if (copilotInitialPrompt && isCopilotOpen) {
      sendMessage(copilotInitialPrompt);
      setCopilotInitialPrompt("");
    }
  }, [copilotInitialPrompt, isCopilotOpen]);

  const sendMessage = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim() || isStreaming) return;

    const userMsgId = `user-${Date.now()}`;
    const userMsg = {
      id: userMsgId,
      sender: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };

    const aiMsgId = `ai-${Date.now()}`;
    const initialAiMsg = {
      id: aiMsgId,
      sender: "jarvint",
      content: "",
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg, initialAiMsg]);
    setInputValue("");
    setIsStreaming(true);

    try {
      // Use fetch for SSE Streaming
      const response = await fetch(`${BACKEND_URL}/api/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: currentUser?.id || "user-faathir",
          message: text,
          language: language,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat stream network error");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.substring(6));
              if (data.type === "delta") {
                accumulated += data.content;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === aiMsgId ? { ...msg, content: accumulated } : msg
                  )
                );
              } else if (data.type === "done") {
                if (data.full_message) {
                  accumulated = data.full_message;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === aiMsgId ? { ...msg, content: accumulated } : msg
                    )
                  );
                }
              }
            } catch (e) {
              // non-json delta
            }
          }
        }
      }
    } catch (err) {
      console.error("Stream failed, falling back to REST endpoint", err);
      try {
        const res = await axios.post(`${BACKEND_URL}/api/chat/message`, {
          user_id: currentUser?.id || "user-faathir",
          message: text,
          language: language,
        });
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId ? { ...msg, content: res.data.content } : msg
          )
        );
      } catch (fallbackErr) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId
              ? {
                  ...msg,
                  content:
                    language === "id"
                      ? "Maaf, terjadi kendala saat memproses permintaan. Silakan coba lagi."
                      : "Sorry, an error occurred while streaming response. Please try again.",
                }
              : msg
          )
        );
      }
    } finally {
      setIsStreaming(false);
    }
  };

  const quickPrompts = [
    {
      key: "startup",
      label: language === "id" ? "🚀 Bangun Startup AI Cyber Defense" : "🚀 Build AI Cyber Startup",
      text:
        language === "id"
          ? "Saya ingin membangun startup AI Cybersecurity. Bantu saya menemukan tim, peluang, dan skill yang dibutuhkan."
          : "I want to build an AI cybersecurity startup. Help me find the people, opportunities and skills I need.",
    },
    {
      key: "learn",
      label: language === "id" ? "📚 Apa yang Harus Dipelajari?" : "📚 What to learn next?",
      text:
        language === "id"
          ? "Berdasarkan skill gap profil saya, apa teknologi yang paling krusial dipelajari selanjutnya?"
          : "Based on my profile skill gaps, what should I learn next to maximize my leverage?",
    },
    {
      key: "jobs",
      label: language === "id" ? "💼 Pekerjaan Paling Cocok" : "💼 Top Job Matches",
      text:
        language === "id"
          ? "Pekerjaan apa yang memiliki match score tertinggi untuk saya saat ini?"
          : "Which job opportunities have the highest match score for my profile?",
    },
    {
      key: "cofounder",
      label: language === "id" ? "🤝 Cari Co-Founder Teknis" : "🤝 Find Technical Co-founder",
      text:
        language === "id"
          ? "Bantu saya menemukan calon co-founder dengan keahlian komplementer di jaringan Jarvint."
          : "Help me find candidate technical co-founders with complementary skills in the Jarvint network.",
    },
  ];

  // Render simple markdown headers & lists
  const renderMessageContent = (content) => {
    const hasCreateProjectIntent =
      content.includes("AI Cyber Defense") ||
      content.includes("Build Together") ||
      content.includes("Buat Proyek") ||
      content.includes("Create Project");

    return (
      <div>
        <div className="text-xs leading-relaxed jarvint-markdown">
          <ReactMarkdown
            components={{
              h1: ({ node, ...props }) => (
                <h1 className="font-heading text-sm font-bold text-white mt-2 mb-1" {...props} />
              ),
              h2: ({ node, ...props }) => (
                <h2 className="font-heading text-sm font-bold text-white mt-2 mb-1" {...props} />
              ),
              h3: ({ node, ...props }) => (
                <h3 className="font-heading text-sm font-bold text-cyan-300 mt-3 mb-1" {...props} />
              ),
              strong: ({ node, ...props }) => (
                <strong className="text-white font-semibold" {...props} />
              ),
              em: ({ node, ...props }) => (
                <em className="text-cyan-300" {...props} />
              ),
              ul: ({ node, ...props }) => (
                <ul className="list-disc pl-4 space-y-0.5 my-1 text-gray-200" {...props} />
              ),
              ol: ({ node, ...props }) => (
                <ol className="list-decimal pl-4 space-y-0.5 my-1 text-gray-200" {...props} />
              ),
              li: ({ node, ...props }) => <li className="text-xs" {...props} />,
              p: ({ node, ...props }) => (
                <p className="text-xs text-gray-200 leading-relaxed mb-1.5" {...props} />
              ),
              a: ({ node, ...props }) => (
                <a
                  className="text-cyan-400 hover:text-cyan-300 underline"
                  target="_blank"
                  rel="noopener noreferrer"
                  {...props}
                />
              ),
              code: ({ node, inline, ...props }) => (
                <code
                  className={
                    inline
                      ? "px-1 py-0.5 rounded bg-[#0F121C] border border-[#272E3F] text-cyan-300 text-[10px] font-mono"
                      : "block p-2 rounded bg-[#0F121C] border border-[#272E3F] text-cyan-300 text-[10px] font-mono overflow-x-auto"
                  }
                  {...props}
                />
              ),
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
        {hasCreateProjectIntent && (
          <div className="mt-3 pt-3 border-t border-[#272E3F]">
            <Button
              data-testid="copilot-create-project-action-btn"
              size="sm"
              onClick={() => {
                setIsCopilotOpen(false);
                navigate("/build-together");
              }}
              className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold py-2 rounded-lg shadow-md flex items-center justify-center gap-2"
            >
              <Zap className="h-3.5 w-3.5 text-yellow-300" />
              <span>{t.copilot.createProjectAction}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <Sheet open={isCopilotOpen} onOpenChange={setIsCopilotOpen}>
      <SheetContent
        data-testid="jarvint-copilot-drawer"
        side="right"
        className="w-full sm:max-w-xl bg-[#0B0D14] border-l border-[#272E3F] p-0 flex flex-col text-white z-50"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#272E3F] bg-[#121520]/80 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 shadow-md shadow-blue-500/20">
              <Sparkles className="h-5 w-5 text-cyan-200 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading font-bold text-base text-white">
                  {t.copilot.title}
                </h2>
                <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-cyan-400 border border-cyan-500/20">
                  GPT-5.4
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                {currentUser?.name} · {currentUser?.current_role}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-copilot-btn"
            onClick={() => setIsCopilotOpen(false)}
            className="rounded-lg p-1 text-gray-400 hover:text-white hover:bg-[#1A1E2E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              data-testid={`copilot-msg-${msg.id}`}
              className={`flex gap-3 ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.sender === "jarvint" && (
                <div className="flex-shrink-0 h-7 w-7 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white text-xs mt-1 shadow-sm">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-xl p-3.5 ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-[#121520] border border-[#272E3F] text-gray-200 rounded-bl-none jarvint-card"
                }`}
              >
                {msg.sender === "jarvint" ? (
                  msg.content ? (
                    renderMessageContent(msg.content)
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                      <span>{t.copilot.thinking}</span>
                    </div>
                  )
                ) : (
                  <p className="text-xs">{msg.content}</p>
                )}
                <span className="block text-[9px] text-gray-400 text-right mt-1 font-mono">
                  {msg.timestamp}
                </span>
              </div>

              {msg.sender === "user" && (
                <div className="flex-shrink-0 h-7 w-7 rounded-lg bg-[#1A1E2E] border border-[#272E3F] flex items-center justify-center text-white text-xs mt-1">
                  <User className="h-4 w-4 text-gray-300" />
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Bar */}
        <div className="p-3 bg-[#0E111A] border-t border-[#272E3F]/80">
          <p className="text-[10px] uppercase font-mono tracking-wider text-gray-400 font-semibold mb-2">
            {t.copilot.quickPromptsTitle}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp.key}
                type="button"
                data-testid={`copilot-quick-prompt-${qp.key}`}
                disabled={isStreaming}
                onClick={() => sendMessage(qp.text)}
                className="text-[11px] px-2.5 py-1 rounded-md border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 transition-colors disabled:opacity-50"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <div className="p-3 sm:p-4 bg-[#121520] border-t border-[#272E3F]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2"
          >
            <Textarea
              data-testid="copilot-input-textarea"
              value={inputValue}
              rows={2}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={t.copilot.placeholder}
              className="flex-1 bg-[#090A0F] border-[#272E3F] text-white text-xs focus:border-cyan-500 resize-none min-h-[50px]"
            />
            <Button
              type="submit"
              data-testid="copilot-send-btn"
              disabled={!inputValue.trim() || isStreaming}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white px-4 flex items-center justify-center self-end h-[50px]"
            >
              {isStreaming ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
};