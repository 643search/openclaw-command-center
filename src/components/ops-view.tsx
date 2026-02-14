"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Server,
  GitBranch,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  Activity,
  Zap,
} from "lucide-react";
import { formatRelativeTime, getStatusColor } from "@/lib/utils";

interface SystemStatus {
  services: Array<{
    name: string;
    status: "UP" | "DOWN";
    port?: number;
    lastCheck: number;
  }>;
}

interface BranchStatus {
  current: string;
  behind: number;
  ahead: number;
  lastPull: number;
}

interface Observation {
  timestamp: number;
  type: "info" | "warning" | "error";
  message: string;
}

interface Priority {
  id: string;
  title: string;
  description: string;
  priority: number;
  category: string;
  createdAt: number;
}

export default function OperationsView() {
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [branchStatus, setBranchStatus] = useState<BranchStatus | null>(null);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [systemRes, obsRes, prioRes] = await Promise.all([
          fetch('/api/system-state'),
          fetch('/api/observations'),
          fetch('/api/priorities'),
        ]);

        if (systemRes.ok) {
          setSystemStatus(await systemRes.json());
        }
        if (obsRes.ok) {
          setObservations(await obsRes.json());
        }
        if (prioRes.ok) {
          setPriorities(await prioRes.json());
        }

        // Mock branch status for demo
        setBranchStatus({
          current: "main",
          behind: 2,
          ahead: 1,
          lastPull: Date.now() - 3600000, // 1 hour ago
        });
      } catch (error) {
        console.error('Failed to fetch operations data:', error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* System Health Section */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
            <Server className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">System Health</h2>
            <p className="text-white/60 text-sm">Service status and monitoring</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {systemStatus?.services?.map((service, index) => (
            <div key={service.name} className="glass-card p-4 border border-white/[0.06]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">{service.name}</span>
                <div className={`w-3 h-3 rounded-full ${service.status === 'UP' ? 'bg-green-400' : 'bg-red-400'}`} />
              </div>
              <div className="space-y-1 text-sm text-white/60">
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className={getStatusColor(service.status)}>{service.status}</span>
                </div>
                {service.port && (
                  <div className="flex justify-between">
                    <span>Port:</span>
                    <span>{service.port}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Last Check:</span>
                  <span>{formatRelativeTime(service.lastCheck)}</span>
                </div>
              </div>
            </div>
          )) || (
            <div className="col-span-full text-center py-8 text-white/40">
              Loading system status...
            </div>
          )}
        </div>
      </motion.div>

      {/* Branch Status & Observations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Branch Status */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <GitBranch className="w-4 h-4 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Repository Status</h3>
          </div>

          {branchStatus && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-white/70">Current Branch:</span>
                <span className="text-white font-mono bg-white/10 px-2 py-1 rounded">{branchStatus.current}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Behind Origin:</span>
                <span className="text-orange-400">{branchStatus.behind} commits</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Ahead Origin:</span>
                <span className="text-green-400">{branchStatus.ahead} commits</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Last Pull:</span>
                <span className="text-white/60">{formatRelativeTime(branchStatus.lastPull)}</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Recent Observations */}
        <motion.div variants={itemVariants} className="glass-card p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <Activity className="w-4 h-4 text-yellow-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Recent Observations</h3>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar">
            {observations.length > 0 ? observations.slice(0, 8).map((obs, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-white/[0.02] rounded-lg border border-white/[0.05]">
                <div className="mt-1">
                  {obs.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-red-400" />
                  ) : obs.type === 'warning' ? (
                    <AlertCircle className="w-4 h-4 text-yellow-400" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm">{obs.message}</p>
                  <p className="text-white/40 text-xs mt-1">{formatRelativeTime(obs.timestamp)}</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-white/40">
                No recent observations
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* System Priorities */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">System Priorities</h2>
            <p className="text-white/60 text-sm">Critical tasks and focus areas</p>
          </div>
        </div>

        <div className="space-y-3">
          {priorities.length > 0 ? priorities.slice(0, 6).map((priority) => (
            <div key={priority.id} className="flex items-center justify-between p-4 bg-white/[0.02] rounded-xl border border-white/[0.05] hover:bg-white/[0.04] transition-colors">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`w-2 h-2 rounded-full ${
                    priority.priority === 1 ? 'bg-red-400' :
                    priority.priority === 2 ? 'bg-yellow-400' : 'bg-green-400'
                  }`} />
                  <h4 className="text-white font-medium">{priority.title}</h4>
                  <span className="text-xs px-2 py-1 bg-white/10 rounded-full text-white/70">
                    {priority.category}
                  </span>
                </div>
                <p className="text-white/60 text-sm ml-5">{priority.description}</p>
              </div>
              <div className="text-white/40 text-xs">
                {formatRelativeTime(priority.createdAt)}
              </div>
            </div>
          )) : (
            <div className="text-center py-8 text-white/40">
              No system priorities defined
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}