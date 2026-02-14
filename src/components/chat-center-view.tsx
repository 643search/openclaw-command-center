"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Mic,
  MicOff,
  Users,
  Bot,
  Clock,
  Phone,
  MessageCircle,
  Globe,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import VoiceInput from "@/components/voice-input";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  sessionId: string;
  channel?: string;
}

interface ChatSession {
  id: string;
  name: string;
  lastMessage: string;
  lastActivity: number;
  channel: "telegram" | "discord" | "webchat";
  messageCount: number;
  isActive: boolean;
}

const channelIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "telegram": Phone,
  "discord": MessageCircle,
  "webchat": Globe,
};

const channelColors: Record<string, string> = {
  "telegram": "text-blue-400 bg-blue-400/10",
  "discord": "text-purple-400 bg-purple-400/10", 
  "webchat": "text-green-400 bg-green-400/10",
};

export default function ChatCenterView() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        const response = await fetch('/api/chat-history');
        if (response.ok) {
          const data = await response.json();
          setSessions(data.sessions || []);
          setMessages(data.messages || []);
          if (data.sessions?.length > 0) {
            setActiveSession(data.sessions[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to fetch chat history:', error);
        // Mock data for demo
        setSessions([
          {
            id: "main-session",
            name: "Main Session",
            lastMessage: "System status all green, agents operating normally.",
            lastActivity: Date.now() - 300000,
            channel: "webchat",
            messageCount: 127,
            isActive: true,
          },
          {
            id: "telegram-greg",
            name: "Greg (Telegram)",
            lastMessage: "Can you check the latest FDD updates?",
            lastActivity: Date.now() - 900000,
            channel: "telegram",
            messageCount: 45,
            isActive: false,
          },
          {
            id: "discord-ops",
            name: "ZeeScores Ops",
            lastMessage: "Scout found 3 new franchise opportunities",
            lastActivity: Date.now() - 1800000,
            channel: "discord", 
            messageCount: 89,
            isActive: false,
          },
        ]);

        setMessages([
          {
            id: "1",
            role: "user",
            content: "What's the current status of all AI agents?",
            timestamp: Date.now() - 600000,
            sessionId: "main-session",
          },
          {
            id: "2", 
            role: "assistant",
            content: "All 5 AI agents are currently active and healthy:\n\n🔍 Scout - Monitoring 47 franchise news sources\n🗺 Atlas - Processing 3 FDD documents\n✍️ Penn - Writing franchise comparison article\n✅ Blake - Reviewing 2 articles for publication\n🎬 Kit - Banking 5 video concepts\n\nSystem performance is optimal with 98.3% uptime today.",
            timestamp: Date.now() - 590000,
            sessionId: "main-session",
          },
          {
            id: "3",
            role: "user",
            content: "Show me the revenue breakdown for this month",
            timestamp: Date.now() - 300000,
            sessionId: "main-session",
          },
          {
            id: "4",
            role: "assistant", 
            content: "Here's your current month revenue breakdown:\n\n💰 **Total Revenue**: $4,250\n\n**By Business Unit:**\n• ZeeScores: $1,200 (28%)\n• 643 Search Group: $2,100 (49%)\n• FreeFDDs: $800 (19%)\n• ZeeStaffer: $150 (4%)\n\n📈 **Trends:**\n• 643 Search showing strong growth (+23% MoM)\n• ZeeScores steady user acquisition\n• FreeFDDs building brand recognition\n\nProjected month-end total: $5,200",
            timestamp: Date.now() - 290000,
            sessionId: "main-session",
          },
        ]);

        if (sessions.length === 0) {
          setActiveSession("main-session");
        }
      }
      setLoading(false);
    };

    fetchChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeSession) return;

    const messageObj: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: newMessage.trim(),
      timestamp: Date.now(),
      sessionId: activeSession,
    };

    // Add user message immediately
    setMessages(prev => [...prev, messageObj]);
    setNewMessage("");

    try {
      // Send message to API
      await fetch('/api/chat-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: newMessage.trim(),
          sessionId: activeSession,
        }),
      });

      // Mock assistant response for demo
      setTimeout(() => {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "I've received your message and will process it accordingly. The system is functioning normally and all agents are operational.",
          timestamp: Date.now(),
          sessionId: activeSession,
        };
        setMessages(prev => [...prev, assistantMessage]);
      }, 1500);

    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceInput = (transcript: string) => {
    setNewMessage(transcript);
    inputRef.current?.focus();
  };

  const filteredMessages = messages.filter(msg => 
    !activeSession || msg.sessionId === activeSession
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
      {/* Sessions Sidebar */}
      <div className="lg:col-span-1 glass-card p-4">
        <div className="flex items-center space-x-3 mb-4">
          <Users className="w-5 h-5 text-white/70" />
          <h3 className="font-semibold text-white">Sessions</h3>
        </div>

        <div className="space-y-2 max-h-[calc(100vh-16rem)] overflow-y-auto custom-scrollbar">
          {sessions.map((session) => {
            const ChannelIcon = channelIcons[session.channel];
            const isActive = activeSession === session.id;
            
            return (
              <motion.button
                key={session.id}
                onClick={() => setActiveSession(session.id)}
                className={`w-full p-3 rounded-xl text-left transition-all duration-200 ${
                  isActive 
                    ? "bg-primary/[0.1] border border-primary/[0.2]" 
                    : "bg-white/[0.02] hover:bg-white/[0.05] border border-transparent"
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <ChannelIcon className="w-4 h-4 text-white/70" />
                    <span className="text-sm font-medium text-white truncate">
                      {session.name}
                    </span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${channelColors[session.channel]}`}>
                    {session.channel}
                  </span>
                </div>
                
                <p className="text-xs text-white/60 line-clamp-2 mb-2">
                  {session.lastMessage}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-white/40" />
                    <span className="text-xs text-white/40">
                      {formatRelativeTime(session.lastActivity)}
                    </span>
                  </div>
                  <span className="text-xs text-white/40">
                    {session.messageCount} msgs
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="lg:col-span-3 glass-card flex flex-col">
        {/* Chat Header */}
        <div className="p-4 border-b border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bot className="w-6 h-6 text-blue-400" />
              <div>
                <h3 className="font-semibold text-white">
                  {sessions.find(s => s.id === activeSession)?.name || "Select Session"}
                </h3>
                <p className="text-sm text-white/60">AI Agent Communication</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <VoiceInput
                onTranscript={handleVoiceInput}
                isEnabled={isVoiceEnabled}
                onToggle={setIsVoiceEnabled}
              />
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <AnimatePresence>
              {filteredMessages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[80%] ${
                    message.role === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-white/[0.05] text-white border border-white/[0.1]"
                  } rounded-xl px-4 py-3`}>
                    <div className="whitespace-pre-wrap text-sm">
                      {message.content}
                    </div>
                    <div className={`text-xs mt-2 ${
                      message.role === "user" 
                        ? "text-blue-100" 
                        : "text-white/50"
                    }`}>
                      {formatRelativeTime(message.timestamp)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-white/[0.06]">
          <div className="flex items-end space-x-3">
            <div className="flex-1">
              <textarea
                ref={inputRef}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message to the AI agents..."
                className="glass-input w-full min-h-[44px] max-h-32 resize-none"
                rows={1}
              />
            </div>
            
            <motion.button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className="glass-button p-3 disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Send className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}