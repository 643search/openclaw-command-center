"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import TabBar from "@/components/tab-bar";
import OperationsView from "@/components/ops-view";
import SuggestedTasksView from "@/components/suggested-tasks-view";
import CalendarView from "@/components/calendar-view";

const tabs = [
  { id: "operations", label: "Operations" },
  { id: "tasks", label: "Tasks" },
  { id: "calendar", label: "Calendar" },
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

export default function OpsPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "operations");

  const renderContent = () => {
    switch (activeTab) {
      case "operations":
        return <OperationsView />;
      case "tasks":
        return <SuggestedTasksView />;
      case "calendar":
        return <CalendarView />;
      default:
        return <OperationsView />;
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
            Operations Center
          </h1>
          <p className="text-white/60 text-lg">
            System monitoring, task management, and strategic planning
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