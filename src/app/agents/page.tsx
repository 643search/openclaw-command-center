"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import TabBar from "@/components/tab-bar";
import AgentsView from "@/components/agents-view";
import ModelsView from "@/components/models-view";
import { Users, Cpu } from "lucide-react";

const tabs = [
  { id: "agents", label: "Agents", icon: Users },
  { id: "models", label: "Models", icon: Cpu },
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

export default function AgentsPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "agents");

  const renderContent = () => {
    switch (activeTab) {
      case "agents":
        return <AgentsView />;
      case "models":
        return <ModelsView />;
      default:
        return <AgentsView />;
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
            AI Agents
          </h1>
          <p className="text-white/60 text-lg">
            Manage and monitor your autonomous AI agent ecosystem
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