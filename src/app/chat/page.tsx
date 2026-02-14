"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import TabBar from "@/components/tab-bar";
import ChatCenterView from "@/components/chat-center-view";
import CommandView from "@/components/command-view";
import { MessageSquare, Terminal } from "lucide-react";

const tabs = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "command", label: "Command", icon: Terminal },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24
    }
  }
};

export default function ChatPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "chat");

  const renderContent = () => {
    switch (activeTab) {
      case "chat":
        return <ChatCenterView />;
      case "command":
        return <CommandView />;
      default:
        return <ChatCenterView />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 custom-scrollbar">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        {/* Header */}
        <motion.div variants={item} className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Communication Hub
          </h1>
          <p className="text-white/60 text-lg">
            Direct communication with AI agents and system commands
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div variants={item}>
          <TabBar tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        </motion.div>

        {/* Content */}
        <motion.div variants={item} className="min-h-[600px]">
          {renderContent()}
        </motion.div>
      </motion.div>
    </div>
  );
}