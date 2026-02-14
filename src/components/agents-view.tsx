"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Activity,
  Clock,
  Cpu,
  Settings,
  FileText,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Search,
  MapPin,
  PenTool,
  Eye,
  Video,
  Zap,
} from "lucide-react";
import { formatRelativeTime, getStatusColor } from "@/lib/utils";

interface Agent {
  id: string;
  name: string;
  emoji?: string;
  role: string;
  model: string;
  level: string;
  status: "active" | "inactive" | "error";
  lastActivity: number;
  health: "healthy" | "degraded" | "error";
  description?: string;
  capabilities?: string[];
  rules?: string[];
  outputs?: number;
  subAgents?: number;
}

const agentIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "scout": Search,
  "atlas": MapPin, 
  "penn": PenTool,
  "blake": Eye,
  "kit": Video,
  "default": Bot,
};

export default function AgentsView() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await fetch('/api/agents');
        if (response.ok) {
          const data = await response.json();
          setAgents(data.agents || []);
        }
      } catch (error) {
        console.error('Failed to fetch agents:', error);
        // Mock data for demo
        setAgents([
          {
            id: "scout",
            name: "🔍 Scout",
            role: "Intelligence Gatherer",
            model: "gpt-4",
            level: "L2", 
            status: "active",
            lastActivity: Date.now() - 300000, // 5 minutes ago
            health: "healthy",
            description: "Autonomous intelligence gathering agent that monitors franchise news, FDD updates, and market trends.",
            capabilities: [
              "Real-time news monitoring across 50+ sources",
              "FDD change detection and analysis",
              "Market trend identification",
              "Social media sentiment analysis",
              "Competitive intelligence gathering"
            ],
            rules: [
              "Never publish information without verification",
              "Prioritize breaking news and regulatory changes",
              "Alert immediately on FDD amendments",
              "Maintain source credibility scoring"
            ],
            outputs: 1247,
            subAgents: 3,
          },
          {
            id: "atlas",
            name: "🗺 Atlas",
            role: "Data Analyst", 
            model: "claude-3-sonnet",
            level: "L3",
            status: "active",
            lastActivity: Date.now() - 600000, // 10 minutes ago
            health: "healthy",
            description: "Advanced data analysis agent specializing in FDD processing, financial analysis, and franchise performance metrics.",
            capabilities: [
              "FDD document processing and extraction",
              "Financial performance analysis",
              "YoY comparison reporting",
              "Risk assessment modeling",
              "Database management and queries"
            ],
            rules: [
              "Always cross-reference multiple data sources",
              "Flag discrepancies in financial reporting",
              "Maintain data accuracy above 99.5%",
              "Archive all analysis versions"
            ],
            outputs: 892,
            subAgents: 2,
          },
          {
            id: "penn",
            name: "✍️ Penn",
            role: "Content Writer",
            model: "gpt-4",
            level: "L2",
            status: "active",
            lastActivity: Date.now() - 120000, // 2 minutes ago
            health: "healthy", 
            description: "SEO-optimized content creation agent focused on franchise analysis articles and educational content.",
            capabilities: [
              "SEO-optimized article writing",
              "Franchise analysis and comparisons",
              "Educational content creation",
              "Keyword research and optimization",
              "Content strategy development"
            ],
            rules: [
              "All content must be factually accurate",
              "Include proper citations and sources",
              "Optimize for target keywords",
              "Maintain consistent brand voice"
            ],
            outputs: 456,
            subAgents: 1,
          },
          {
            id: "blake",
            name: "✅ Blake",
            role: "Editor & Publisher",
            model: "claude-3-haiku",
            level: "L2",
            status: "active",
            lastActivity: Date.now() - 180000, // 3 minutes ago
            health: "healthy",
            description: "Quality control and publishing agent that reviews content, manages publication workflow, and maintains editorial standards.",
            capabilities: [
              "Content quality review and editing",
              "Publication workflow management",
              "SEO optimization validation",
              "Brand consistency checking",
              "CMS integration and publishing"
            ],
            rules: [
              "Never publish unverified claims",
              "Maintain editorial calendar schedule",
              "Ensure all links and references work",
              "Check competitor content for originality"
            ],
            outputs: 234,
            subAgents: 0,
          },
          {
            id: "kit",
            name: "🎬 Kit",
            role: "Video Producer",
            model: "gpt-4",
            level: "L1", 
            status: "active",
            lastActivity: Date.now() - 900000, // 15 minutes ago
            health: "healthy",
            description: "Video content banking agent that generates video concepts and scripts from written content for future production.",
            capabilities: [
              "Video concept generation",
              "Script writing and storyboarding",
              "Content adaptation for video format",
              "Production planning and scheduling",
              "Video content banking and organization"
            ],
            rules: [
              "All video concepts must have clear value proposition",
              "Adapt content appropriately for video format", 
              "Maintain consistent video brand guidelines",
              "Bank concepts by priority and production complexity"
            ],
            outputs: 123,
            subAgents: 0,
          },
        ]);
      }
      setLoading(false);
    };

    fetchAgents();
    const interval = setInterval(fetchAgents, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const getHealthIcon = (health: string, status: string) => {
    if (status === "error") return <AlertCircle className="w-4 h-4 text-red-400" />;
    if (health === "healthy") return <CheckCircle className="w-4 h-4 text-green-400" />;
    if (health === "degraded") return <AlertCircle className="w-4 h-4 text-yellow-400" />;
    return <AlertCircle className="w-4 h-4 text-gray-400" />;
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "L1": return "bg-blue-500/20 text-blue-400";
      case "L2": return "bg-green-500/20 text-green-400"; 
      case "L3": return "bg-purple-500/20 text-purple-400";
      case "L4": return "bg-red-500/20 text-red-400";
      default: return "bg-gray-500/20 text-gray-400";
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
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

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-white/40">Loading AI agents...</div>
      </div>
    );
  }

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
            <Bot className="w-8 h-8 text-blue-400" />
            <div>
              <div className="text-2xl font-bold text-white">{agents.length}</div>
              <div className="text-sm text-white/60">Total Agents</div>
            </div>
          </div>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center space-x-3">
            <Activity className="w-8 h-8 text-green-400" />
            <div>
              <div className="text-2xl font-bold text-white">
                {agents.filter(a => a.status === "active").length}
              </div>
              <div className="text-sm text-white/60">Active</div>
            </div>
          </div>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-8 h-8 text-purple-400" />
            <div>
              <div className="text-2xl font-bold text-white">
                {agents.reduce((sum, agent) => sum + (agent.outputs || 0), 0)}
              </div>
              <div className="text-sm text-white/60">Total Outputs</div>
            </div>
          </div>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center space-x-3">
            <Zap className="w-8 h-8 text-yellow-400" />
            <div>
              <div className="text-2xl font-bold text-white">
                {agents.reduce((sum, agent) => sum + (agent.subAgents || 0), 0)}
              </div>
              <div className="text-sm text-white/60">Sub-Agents</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Agents Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {agents.map((agent, index) => {
          const AgentIcon = agentIcons[agent.id] || agentIcons.default;
          const isExpanded = expandedAgent === agent.id;
          
          return (
            <motion.div
              key={agent.id}
              variants={itemVariants}
              style={{ "--stagger-index": index } as React.CSSProperties}
              className="glass-card card-hover stagger-delay"
            >
              {/* Agent Card Header */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <AgentIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{agent.name}</h3>
                      <p className="text-sm text-white/60">{agent.role}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {getHealthIcon(agent.health, agent.status)}
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getLevelColor(agent.level)}`}>
                      {agent.level}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white/70">Status</span>
                    <span className={`text-sm font-medium ${getStatusColor(agent.status)}`}>
                      {agent.status.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white/70">Model</span>
                    <span className="text-sm text-white font-mono bg-white/10 px-2 py-1 rounded">
                      {agent.model}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white/70">Last Activity</span>
                    <span className="text-sm text-white/60">
                      {formatRelativeTime(agent.lastActivity)}
                    </span>
                  </div>

                  {agent.outputs !== undefined && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-white/70">Outputs</span>
                      <span className="text-sm text-green-400 font-medium">
                        {agent.outputs.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                {/* Expand Button */}
                <motion.button
                  onClick={() => setExpandedAgent(isExpanded ? null : agent.id)}
                  className="w-full mt-4 p-2 glass-button flex items-center justify-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="text-sm">
                    {isExpanded ? "Hide Details" : "Show Details"}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </motion.button>
              </div>

              {/* Expanded Details */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="border-t border-white/[0.06]"
                  >
                    <div className="p-6 space-y-6">
                      {/* Description */}
                      {agent.description && (
                        <div>
                          <h4 className="text-sm font-semibold text-white mb-2">Description</h4>
                          <p className="text-sm text-white/70">{agent.description}</p>
                        </div>
                      )}

                      {/* Capabilities */}
                      {agent.capabilities && (
                        <div>
                          <h4 className="text-sm font-semibold text-white mb-3">Capabilities</h4>
                          <div className="space-y-2">
                            {agent.capabilities.map((capability, idx) => (
                              <div key={idx} className="flex items-start space-x-2">
                                <CheckCircle className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                                <span className="text-xs text-white/70">{capability}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Rules */}
                      {agent.rules && (
                        <div>
                          <h4 className="text-sm font-semibold text-white mb-3">Operating Rules</h4>
                          <div className="space-y-2">
                            {agent.rules.map((rule, idx) => (
                              <div key={idx} className="flex items-start space-x-2">
                                <Settings className="w-3 h-3 text-blue-400 mt-0.5 flex-shrink-0" />
                                <span className="text-xs text-white/70">{rule}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}