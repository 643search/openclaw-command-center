"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Server,
  Users,
  Calendar,
  DollarSign,
  FileText,
  BarChart3,
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { formatNumber, formatCurrency, formatPercentage, getStatusColor } from "@/lib/utils";

interface SystemHealth {
  services: Array<{
    name: string;
    status: "UP" | "DOWN";
    port?: number;
    lastCheck: number;
  }>;
}

interface AgentStatus {
  activeAgents: number;
  healthyAgents: number;
  unhealthyAgents: number;
  subAgents: number;
}

interface CronHealth {
  jobs: Array<{
    name: string;
    schedule: string;
    lastStatus: "success" | "error";
    consecutiveErrors: number;
  }>;
}

interface RevenueData {
  current: number;
  monthlyBurn: number;
  net: number;
  trend: number;
}

interface ContentPipeline {
  draft: number;
  review: number;
  approved: number;
  published: number;
}

export default function DashboardOverview() {
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatus | null>(null);
  const [cronHealth, setCronHealth] = useState<CronHealth | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null);
  const [contentPipeline, setContentPipeline] = useState<ContentPipeline | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number>(Date.now());

  // Convex queries for real-time data
  const activities = useQuery(api.functions.getActivities, { limit: 5 });
  const tasks = useQuery(api.functions.getTasks, { limit: 10 });
  const contentDrafts = useQuery(api.functions.getContentDrafts, { limit: 20 });

  // Fetch filesystem data
  const fetchSystemData = async () => {
    try {
      const [systemRes, agentRes, cronRes, revenueRes, contentRes] = await Promise.all([
        fetch('/api/system-state'),
        fetch('/api/agents'),
        fetch('/api/cron-health'),
        fetch('/api/revenue'),
        fetch('/api/content-pipeline'),
      ]);

      if (systemRes.ok) {
        setSystemHealth(await systemRes.json());
      }
      if (agentRes.ok) {
        setAgentStatus(await agentRes.json());
      }
      if (cronRes.ok) {
        setCronHealth(await cronRes.json());
      }
      if (revenueRes.ok) {
        setRevenueData(await revenueRes.json());
      }
      if (contentRes.ok) {
        setContentPipeline(await contentRes.json());
      }

      setLastUpdated(Date.now());
    } catch (error) {
      console.error('Failed to fetch system data:', error);
    }
  };

  // Auto-refresh every 15 seconds
  useEffect(() => {
    fetchSystemData();
    const interval = setInterval(fetchSystemData, 15000);
    return () => clearInterval(interval);
  }, []);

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
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {/* System Health Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <Server className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">System Health</h3>
              <p className="text-xs text-white/60">Service Status</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          {systemHealth?.services?.map((service, index) => (
            <div key={service.name} className="flex items-center justify-between">
              <span className="text-sm text-white/80">{service.name}</span>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${service.status === 'UP' ? 'bg-green-400' : 'bg-red-400'}`} />
                <span className={`text-xs font-medium ${getStatusColor(service.status)}`}>
                  {service.status}
                </span>
              </div>
            </div>
          )) || (
            <div className="text-sm text-white/40 text-center py-4">
              Loading system status...
            </div>
          )}
        </div>
      </motion.div>

      {/* Agent Status Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Agent Status</h3>
              <p className="text-xs text-white/60">AI Agent Health</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Active Agents</span>
            <span className="text-lg font-bold text-white">{agentStatus?.activeAgents || 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Healthy</span>
            <span className="text-sm font-medium text-green-400">{agentStatus?.healthyAgents || 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Sub-Agents</span>
            <span className="text-sm font-medium text-blue-400">{agentStatus?.subAgents || 0}</span>
          </div>
        </div>
      </motion.div>

      {/* Cron Health Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Cron Health</h3>
              <p className="text-xs text-white/60">Scheduled Jobs</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          {cronHealth?.jobs?.slice(0, 3).map((job, index) => (
            <div key={job.name} className="flex items-center justify-between">
              <span className="text-sm text-white/80 truncate">{job.name}</span>
              <div className="flex items-center space-x-1">
                {job.lastStatus === 'success' ? (
                  <CheckCircle className="w-3 h-3 text-green-400" />
                ) : (
                  <AlertCircle className="w-3 h-3 text-red-400" />
                )}
                {job.consecutiveErrors > 0 && (
                  <span className="text-xs text-red-400">({job.consecutiveErrors})</span>
                )}
              </div>
            </div>
          )) || (
            <div className="text-sm text-white/40 text-center py-4">
              Loading job status...
            </div>
          )}
        </div>
      </motion.div>

      {/* Revenue Tracker Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Revenue Tracker</h3>
              <p className="text-xs text-white/60">Financial Status</p>
            </div>
          </div>
          {revenueData?.trend && (
            <div className={`flex items-center space-x-1 ${revenueData.trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              <TrendingUp className={`w-4 h-4 ${revenueData.trend < 0 ? 'rotate-180' : ''}`} />
              <span className="text-sm font-medium">{formatPercentage(revenueData.trend)}</span>
            </div>
          )}
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Current Revenue</span>
            <span className="text-lg font-bold text-green-400">
              {formatCurrency(revenueData?.current || 0)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Monthly Burn</span>
            <span className="text-sm font-medium text-red-400">
              {formatCurrency(revenueData?.monthlyBurn || 0)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Net</span>
            <span className={`text-sm font-medium ${(revenueData?.net || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatCurrency(revenueData?.net || 0)}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Content Pipeline Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Content Pipeline</h3>
              <p className="text-xs text-white/60">Content Status</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Draft</span>
            <span className="text-sm font-medium text-blue-400">{contentPipeline?.draft || 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Review</span>
            <span className="text-sm font-medium text-yellow-400">{contentPipeline?.review || 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Approved</span>
            <span className="text-sm font-medium text-green-400">{contentPipeline?.approved || 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Published</span>
            <span className="text-sm font-medium text-purple-400">{contentPipeline?.published || 0}</span>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats Card */}
      <motion.div variants={itemVariants} className="glass-card p-6 card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-pink-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Quick Stats</h3>
              <p className="text-xs text-white/60">System Overview</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Total Tasks</span>
            <span className="text-sm font-medium text-white">{formatNumber(tasks?.length || 0)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Pending Approvals</span>
            <span className="text-sm font-medium text-orange-400">
              {tasks?.filter(t => t.status === 'pending')?.length || 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/80">Recent Activities</span>
            <span className="text-sm font-medium text-cyan-400">{activities?.length || 0}</span>
          </div>
          <div className="flex justify-between items-center text-xs text-white/40">
            <span>Last Updated</span>
            <span>{new Date(lastUpdated).toLocaleTimeString()}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}