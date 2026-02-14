"use client";

import { motion } from "framer-motion";
import DashboardOverview from "@/components/dashboard-overview";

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

export default function HomePage() {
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
            Mission Control
          </h1>
          <p className="text-white/60 text-lg">
            OpenClaw AI Agent System Dashboard
          </p>
        </motion.div>

        {/* Dashboard Overview */}
        <motion.div variants={item}>
          <DashboardOverview />
        </motion.div>
      </motion.div>
    </div>
  );
}