"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Cpu,
  Zap,
  DollarSign,
  Clock,
  TrendingUp,
  Activity,
  BarChart3,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";

interface Model {
  id: string;
  name: string;
  provider: string;
  type: "language" | "vision" | "embedding" | "code";
  status: "active" | "inactive" | "deprecated";
  costPer1k: number;
  tokensPerSecond: number;
  usageCount: number;
  successRate: number;
  avgResponseTime: number;
  assignedAgents: string[];
  capabilities: string[];
  contextWindow: number;
  lastUsed: number;
}

const modelTypeColors: Record<string, string> = {
  "language": "bg-blue-500/20 text-blue-400",
  "vision": "bg-purple-500/20 text-purple-400", 
  "embedding": "bg-green-500/20 text-green-400",
  "code": "bg-orange-500/20 text-orange-400",
};

const providerColors: Record<string, string> = {
  "OpenAI": "bg-emerald-500/20 text-emerald-400",
  "Anthropic": "bg-orange-500/20 text-orange-400",
  "Google": "bg-blue-500/20 text-blue-400",
  "Cohere": "bg-purple-500/20 text-purple-400",
};

export default function ModelsView() {
  const [sortBy, setSortBy] = useState<keyof Model>("usageCount");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Mock models data
  const models: Model[] = [
    {
      id: "gpt-4",
      name: "GPT-4",
      provider: "OpenAI",
      type: "language",
      status: "active",
      costPer1k: 0.03,
      tokensPerSecond: 50,
      usageCount: 15420,
      successRate: 98.2,
      avgResponseTime: 2.3,
      assignedAgents: ["Scout", "Penn", "Kit"],
      capabilities: ["Text generation", "Analysis", "Reasoning", "Code generation"],
      contextWindow: 8192,
      lastUsed: Date.now() - 120000, // 2 minutes ago
    },
    {
      id: "claude-3-sonnet", 
      name: "Claude 3 Sonnet",
      provider: "Anthropic",
      type: "language",
      status: "active",
      costPer1k: 0.015,
      tokensPerSecond: 75,
      usageCount: 12850,
      successRate: 97.8,
      avgResponseTime: 1.8,
      assignedAgents: ["Atlas"],
      capabilities: ["Analysis", "Reasoning", "Document processing", "Data extraction"],
      contextWindow: 200000,
      lastUsed: Date.now() - 600000, // 10 minutes ago
    },
    {
      id: "claude-3-haiku",
      name: "Claude 3 Haiku", 
      provider: "Anthropic",
      type: "language",
      status: "active",
      costPer1k: 0.0025,
      tokensPerSecond: 120,
      usageCount: 8940,
      successRate: 96.5,
      avgResponseTime: 1.2,
      assignedAgents: ["Blake"],
      capabilities: ["Fast processing", "Content review", "Basic analysis"],
      contextWindow: 200000,
      lastUsed: Date.now() - 180000, // 3 minutes ago
    },
    {
      id: "gpt-3.5-turbo",
      name: "GPT-3.5 Turbo",
      provider: "OpenAI", 
      type: "language",
      status: "active",
      costPer1k: 0.002,
      tokensPerSecond: 100,
      usageCount: 5240,
      successRate: 94.1,
      avgResponseTime: 1.5,
      assignedAgents: [],
      capabilities: ["Basic text generation", "Simple analysis", "Fast responses"],
      contextWindow: 16384,
      lastUsed: Date.now() - 3600000, // 1 hour ago
    },
    {
      id: "text-embedding-ada-002",
      name: "Text Embedding Ada-002",
      provider: "OpenAI",
      type: "embedding", 
      status: "active",
      costPer1k: 0.0001,
      tokensPerSecond: 500,
      usageCount: 23100,
      successRate: 99.7,
      avgResponseTime: 0.3,
      assignedAgents: ["Scout", "Atlas"],
      capabilities: ["Text embeddings", "Similarity search", "Semantic analysis"],
      contextWindow: 8191,
      lastUsed: Date.now() - 300000, // 5 minutes ago
    },
    {
      id: "gpt-4-vision",
      name: "GPT-4 Vision",
      provider: "OpenAI",
      type: "vision",
      status: "inactive",
      costPer1k: 0.01,
      tokensPerSecond: 20,
      usageCount: 450,
      successRate: 92.3,
      avgResponseTime: 4.2,
      assignedAgents: [],
      capabilities: ["Image analysis", "OCR", "Visual reasoning", "Chart interpretation"],
      contextWindow: 8192,
      lastUsed: Date.now() - 86400000, // 1 day ago
    },
  ];

  const sortedModels = [...models].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortOrder === "desc" ? bVal - aVal : aVal - bVal;
    }
    
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortOrder === "desc" ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
    }
    
    return 0;
  });

  const totalUsage = models.reduce((sum, model) => sum + model.usageCount, 0);
  const totalCost = models.reduce((sum, model) => sum + (model.usageCount * model.costPer1k / 1000), 0);
  const avgSuccessRate = models.reduce((sum, model) => sum + model.successRate, 0) / models.length;

  const handleSort = (field: keyof Model) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "desc" ? "asc" : "desc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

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
      {/* Summary Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center space-x-3">
            <Cpu className="w-8 h-8 text-blue-400" />
            <div>
              <div className="text-2xl font-bold text-white">{models.length}</div>
              <div className="text-sm text-white/60">Models Available</div>
            </div>
          </div>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center space-x-3">
            <Activity className="w-8 h-8 text-green-400" />
            <div>
              <div className="text-2xl font-bold text-white">{formatNumber(totalUsage)}</div>
              <div className="text-sm text-white/60">Total Usage</div>
            </div>
          </div>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center space-x-3">
            <DollarSign className="w-8 h-8 text-yellow-400" />
            <div>
              <div className="text-2xl font-bold text-white">{formatCurrency(totalCost)}</div>
              <div className="text-sm text-white/60">Total Cost</div>
            </div>
          </div>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-8 h-8 text-purple-400" />
            <div>
              <div className="text-2xl font-bold text-white">{avgSuccessRate.toFixed(1)}%</div>
              <div className="text-sm text-white/60">Avg Success Rate</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Models Table */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Model Inventory</h2>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-white/60">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as keyof Model)}
              className="glass-input bg-white/[0.02] text-white text-sm px-3 py-1 rounded-lg border border-white/[0.1]"
            >
              <option value="usageCount" className="bg-gray-900">Usage</option>
              <option value="successRate" className="bg-gray-900">Success Rate</option>
              <option value="costPer1k" className="bg-gray-900">Cost</option>
              <option value="avgResponseTime" className="bg-gray-900">Response Time</option>
              <option value="name" className="bg-gray-900">Name</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left py-3 text-sm font-medium text-white/70">Model</th>
                <th 
                  className="text-left py-3 text-sm font-medium text-white/70 cursor-pointer hover:text-white"
                  onClick={() => handleSort("usageCount")}
                >
                  Usage {sortBy === "usageCount" && (sortOrder === "desc" ? "↓" : "↑")}
                </th>
                <th 
                  className="text-left py-3 text-sm font-medium text-white/70 cursor-pointer hover:text-white"
                  onClick={() => handleSort("successRate")}
                >
                  Success Rate {sortBy === "successRate" && (sortOrder === "desc" ? "↓" : "↑")}
                </th>
                <th 
                  className="text-left py-3 text-sm font-medium text-white/70 cursor-pointer hover:text-white"
                  onClick={() => handleSort("costPer1k")}
                >
                  Cost/1K {sortBy === "costPer1k" && (sortOrder === "desc" ? "↓" : "↑")}
                </th>
                <th 
                  className="text-left py-3 text-sm font-medium text-white/70 cursor-pointer hover:text-white"
                  onClick={() => handleSort("avgResponseTime")}
                >
                  Response Time {sortBy === "avgResponseTime" && (sortOrder === "desc" ? "↓" : "↑")}
                </th>
                <th className="text-left py-3 text-sm font-medium text-white/70">Assigned Agents</th>
              </tr>
            </thead>
            <tbody>
              {sortedModels.map((model, index) => (
                <motion.tr
                  key={model.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                >
                  <td className="py-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          model.status === "active" ? "bg-green-400" : 
                          model.status === "inactive" ? "bg-yellow-400" : "bg-red-400"
                        }`} />
                        <div>
                          <div className="font-medium text-white">{model.name}</div>
                          <div className="text-xs text-white/60">{model.provider}</div>
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${modelTypeColors[model.type]}`}>
                        {model.type}
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="text-sm text-white">{formatNumber(model.usageCount)}</div>
                    <div className="text-xs text-white/50">calls</div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center space-x-2">
                      <div className="text-sm text-white">{model.successRate}%</div>
                      {model.successRate >= 95 ? (
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-yellow-400" />
                      )}
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="text-sm text-white">${model.costPer1k.toFixed(4)}</div>
                    <div className="text-xs text-white/50">per 1K tokens</div>
                  </td>
                  <td className="py-4">
                    <div className="text-sm text-white">{model.avgResponseTime}s</div>
                    <div className="text-xs text-white/50">average</div>
                  </td>
                  <td className="py-4">
                    <div className="flex flex-wrap gap-1">
                      {model.assignedAgents.length > 0 ? (
                        model.assignedAgents.map(agent => (
                          <span
                            key={agent}
                            className="text-xs px-2 py-1 bg-white/10 text-white/70 rounded-full"
                          >
                            {agent}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-white/40">None</span>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Model Details Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Chart Placeholder */}
        <div className="glass-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="w-6 h-6 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">Usage Trends</h3>
          </div>
          <div className="h-48 flex items-center justify-center border border-white/[0.06] rounded-xl">
            <div className="text-white/40 text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <div>Performance charts will be displayed here</div>
              <div className="text-sm mt-1">Real-time usage metrics and trends</div>
            </div>
          </div>
        </div>

        {/* Model Routing */}
        <div className="glass-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Zap className="w-6 h-6 text-yellow-400" />
            <h3 className="text-lg font-semibold text-white">Routing Configuration</h3>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-white/[0.02] rounded-lg border border-white/[0.05]">
              <div className="text-sm font-medium text-white mb-2">Primary Routes</div>
              <div className="text-xs text-white/70 space-y-1">
                <div>• Content generation → GPT-4</div>
                <div>• Data analysis → Claude 3 Sonnet</div>
                <div>• Quick tasks → Claude 3 Haiku</div>
                <div>• Embeddings → Text-Ada-002</div>
              </div>
            </div>
            
            <div className="p-3 bg-white/[0.02] rounded-lg border border-white/[0.05]">
              <div className="text-sm font-medium text-white mb-2">Failover Chain</div>
              <div className="text-xs text-white/70 space-y-1">
                <div>• GPT-4 → GPT-3.5 Turbo</div>
                <div>• Claude 3 Sonnet → GPT-4</div>
                <div>• Primary → Backup → Queue</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}