"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Filter,
  Plus,
  Check,
  X,
  Clock,
  DollarSign,
  Package,
  Users,
  FileText,
  Settings,
  BarChart3,
  Briefcase,
} from "lucide-react";
import { formatRelativeTime, getPriorityColor } from "@/lib/utils";

interface SuggestedTask {
  id: string;
  title: string;
  description: string;
  reasoning: string;
  nextAction: string;
  category: string;
  priority: number;
  effort: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
}

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "Revenue": DollarSign,
  "Product": Package,
  "Community": Users,
  "Content": FileText,
  "Operations": Settings,
  "Clients": Briefcase,
  "Trading": BarChart3,
  "Brand": BarChart3,
};

const categories = [
  "All",
  "Revenue",
  "Product",
  "Community", 
  "Content",
  "Operations",
  "Clients",
  "Trading",
  "Brand"
];

const statusFilters = ["All", "pending", "approved", "rejected"];

export default function SuggestedTasksView() {
  const [suggestedTasks, setSuggestedTasks] = useState<SuggestedTask[]>([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  // Get tasks from Convex
  const tasks = useQuery(api.functions.getTasks, { limit: 50 });

  useEffect(() => {
    const fetchSuggestedTasks = async () => {
      try {
        const response = await fetch('/api/suggested-tasks');
        if (response.ok) {
          const data = await response.json();
          setSuggestedTasks(data.tasks || []);
        }
      } catch (error) {
        console.error('Failed to fetch suggested tasks:', error);
        // Mock data for demo
        setSuggestedTasks([
          {
            id: "1",
            title: "Expand ZeeScores franchise coverage",
            description: "Add 50 more franchise brands to the review platform",
            reasoning: "High demand for coverage of emerging franchise concepts",
            nextAction: "Research top requested franchise brands from user feedback",
            category: "Revenue",
            priority: 1,
            effort: "2-3 weeks",
            status: "pending",
            createdAt: Date.now() - 3600000,
          },
          {
            id: "2", 
            title: "Automate FDD change detection",
            description: "Build system to automatically detect changes in franchise disclosure documents",
            reasoning: "Manual FDD monitoring is time-intensive and error-prone",
            nextAction: "Set up document comparison pipeline using diff algorithms",
            category: "Product",
            priority: 1,
            effort: "1-2 weeks",
            status: "approved",
            createdAt: Date.now() - 7200000,
          },
          {
            id: "3",
            title: "Launch franchise owner community forum",
            description: "Create private community for verified franchise owners to share experiences",
            reasoning: "Community builds trust and increases platform stickiness",
            nextAction: "Design forum structure and verification process",
            category: "Community",
            priority: 2,
            effort: "3-4 weeks", 
            status: "pending",
            createdAt: Date.now() - 10800000,
          },
        ]);
      }
      setLoading(false);
    };

    fetchSuggestedTasks();
  }, []);

  const handleTaskAction = async (taskId: string, action: "approve" | "reject") => {
    try {
      const response = await fetch('/api/suggested-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, action }),
      });

      if (response.ok) {
        setSuggestedTasks(prev => 
          prev.map(task => 
            task.id === taskId 
              ? { ...task, status: action === "approve" ? "approved" : "rejected" }
              : task
          )
        );
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const filteredTasks = suggestedTasks.filter(task => {
    const categoryMatch = categoryFilter === "All" || task.category === categoryFilter;
    const statusMatch = statusFilter === "All" || task.status === statusFilter;
    return categoryMatch && statusMatch;
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header & Filters */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-white">Strategic Tasks</h2>
          <p className="text-white/60">AI-suggested tasks based on business priorities</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Category Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-white/60" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="glass-input bg-white/[0.02] text-white text-sm px-3 py-2 rounded-lg border border-white/[0.1] focus:border-white/[0.2]"
            >
              {categories.map(category => (
                <option key={category} value={category} className="bg-gray-900 text-white">
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input bg-white/[0.02] text-white text-sm px-3 py-2 rounded-lg border border-white/[0.1] focus:border-white/[0.2]"
          >
            {statusFilters.map(status => (
              <option key={status} value={status} className="bg-gray-900 text-white">
                {status === "All" ? "All Status" : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      {/* Tasks Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {filteredTasks.map((task, index) => {
          const CategoryIcon = categoryIcons[task.category] || Settings;
          
          return (
            <motion.div
              key={task.id}
              variants={itemVariants}
              style={{ "--stagger-index": index } as React.CSSProperties}
              className="glass-card p-6 card-hover stagger-delay"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getPriorityColor(task.priority)}`}>
                    <CategoryIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs px-2 py-1 bg-white/10 rounded-full text-white/70">
                      {task.category}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    task.priority === 1 ? 'bg-red-400' :
                    task.priority === 2 ? 'bg-yellow-400' : 'bg-green-400'
                  }`} />
                  <span className="text-xs text-white/60">P{task.priority}</span>
                </div>
              </div>

              {/* Content */}
              <div className="space-y-4 mb-6">
                <h3 className="text-white font-semibold">{task.title}</h3>
                <p className="text-white/70 text-sm">{task.description}</p>
                
                <div className="space-y-2">
                  <div>
                    <span className="text-xs text-white/50">Reasoning:</span>
                    <p className="text-white/60 text-sm mt-1">{task.reasoning}</p>
                  </div>
                  
                  <div>
                    <span className="text-xs text-white/50">Next Action:</span>
                    <p className="text-white/60 text-sm mt-1">{task.nextAction}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-white/50">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{task.effort}</span>
                  </div>
                  <span>{formatRelativeTime(task.createdAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  task.status === 'approved' ? 'bg-green-400/20 text-green-400' :
                  task.status === 'rejected' ? 'bg-red-400/20 text-red-400' :
                  'bg-yellow-400/20 text-yellow-400'
                }`}>
                  {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                </div>

                {task.status === 'pending' && (
                  <div className="flex items-center space-x-2">
                    <motion.button
                      onClick={() => handleTaskAction(task.id, "approve")}
                      className="p-2 bg-green-400/20 hover:bg-green-400/30 text-green-400 rounded-lg transition-colors spring-button"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Check className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      onClick={() => handleTaskAction(task.id, "reject")}
                      className="p-2 bg-red-400/20 hover:bg-red-400/30 text-red-400 rounded-lg transition-colors spring-button"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {loading && (
        <div className="text-center py-12">
          <div className="text-white/40">Loading strategic tasks...</div>
        </div>
      )}

      {!loading && filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-white/40">No tasks found for the selected filters</div>
        </div>
      )}
    </motion.div>
  );
}