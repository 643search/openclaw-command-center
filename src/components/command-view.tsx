"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Terminal,
  Play,
  Square,
  RotateCcw,
  Activity,
  Settings,
  Database,
  Zap,
  FileText,
  Users,
  BarChart3,
  Clock,
} from "lucide-react";

interface QuickCommand {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  command: string;
  category: string;
  shortcut?: string;
}

const quickCommands: QuickCommand[] = [
  {
    id: "status",
    name: "System Status",
    description: "Check overall system health and agent status",
    icon: Activity,
    command: "status --all",
    category: "System",
    shortcut: "Ctrl+S",
  },
  {
    id: "agents",
    name: "List Agents", 
    description: "Show all AI agents and their current status",
    icon: Users,
    command: "agents list --detailed",
    category: "Agents",
  },
  {
    id: "logs",
    name: "View Logs",
    description: "Display recent system logs and activities",
    icon: FileText,
    command: "logs show --recent --level=info",
    category: "System",
  },
  {
    id: "restart-agent",
    name: "Restart Agent",
    description: "Restart a specific AI agent",
    icon: RotateCcw,
    command: "agent restart --name={{agent_name}}",
    category: "Agents",
  },
  {
    id: "backup",
    name: "Backup System",
    description: "Create system backup and save workspace state",
    icon: Database,
    command: "backup create --include-workspace",
    category: "System",
  },
  {
    id: "metrics",
    name: "Performance Metrics",
    description: "Show system performance and usage metrics",
    icon: BarChart3,
    command: "metrics show --period=24h",
    category: "Monitoring",
  },
  {
    id: "deploy",
    name: "Deploy Updates", 
    description: "Deploy pending system updates",
    icon: Zap,
    command: "deploy --check-dependencies",
    category: "System",
  },
  {
    id: "schedule",
    name: "View Schedule",
    description: "Show upcoming tasks and scheduled jobs", 
    icon: Clock,
    command: "schedule list --upcoming",
    category: "Monitoring",
  },
];

const categories = ["All", "System", "Agents", "Monitoring"];

interface CommandExecution {
  id: string;
  command: string;
  status: "running" | "completed" | "failed";
  output: string;
  startTime: number;
  endTime?: number;
}

export default function CommandView() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [commandHistory, setCommandHistory] = useState<CommandExecution[]>([]);
  const [customCommand, setCustomCommand] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);

  const filteredCommands = quickCommands.filter(cmd => 
    selectedCategory === "All" || cmd.category === selectedCategory
  );

  const executeCommand = async (command: string) => {
    const executionId = Date.now().toString();
    const execution: CommandExecution = {
      id: executionId,
      command,
      status: "running",
      output: "",
      startTime: Date.now(),
    };

    setCommandHistory(prev => [execution, ...prev]);
    setIsExecuting(true);

    try {
      // Mock command execution
      await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2000));
      
      // Mock different outputs based on command
      let output = "";
      if (command.includes("status")) {
        output = `✅ System Status: HEALTHY
🤖 Agents: 5/5 active
💾 Memory: 76% used (6.1GB / 8GB)
📊 CPU: 34% average
🌐 Network: Connected
⚡ Uptime: 7d 14h 23m`;
      } else if (command.includes("agents list")) {
        output = `📋 AI Agents Status:

🔍 Scout      [ACTIVE]   Last: 2m ago    Model: gpt-4
🗺 Atlas      [ACTIVE]   Last: 10m ago   Model: claude-3-sonnet  
✍️ Penn       [ACTIVE]   Last: 1m ago    Model: gpt-4
✅ Blake      [ACTIVE]   Last: 3m ago    Model: claude-3-haiku
🎬 Kit        [ACTIVE]   Last: 15m ago   Model: gpt-4

All agents responding normally.`;
      } else if (command.includes("logs")) {
        output = `📝 Recent System Logs:

[2024-02-13 22:45:23] INFO  Scout: Discovered 3 new franchise opportunities
[2024-02-13 22:43:15] INFO  Penn: Article "Top 10 Franchise Red Flags" completed
[2024-02-13 22:41:02] INFO  Atlas: FDD analysis for Brand X completed
[2024-02-13 22:38:44] INFO  Blake: Published article to ZeeScores blog
[2024-02-13 22:36:12] INFO  System: Backup completed successfully`;
      } else if (command.includes("metrics")) {
        output = `📊 Performance Metrics (Last 24h):

🔥 API Calls: 15,420 total
📈 Success Rate: 98.3%
⏱️  Avg Response: 1.8s  
💰 Cost: $47.23
🚀 Peak TPS: 12.4
📱 Active Users: 234`;
      } else if (command.includes("backup")) {
        output = `💾 Backup Operation:

✅ Database backup: 247MB
✅ Workspace files: 1.2GB  
✅ Agent configurations: 45KB
✅ System logs: 89MB

Total backup size: 1.5GB
Backup location: /backups/2024-02-13-224523.tar.gz`;
      } else {
        output = `Command executed successfully: ${command}

Output would appear here based on the specific command.
This is a demonstration of the command interface.`;
      }

      // Update execution with results
      setCommandHistory(prev => 
        prev.map(exec => 
          exec.id === executionId 
            ? { ...exec, status: "completed", output, endTime: Date.now() }
            : exec
        )
      );

    } catch (error) {
      // Handle command failure
      setCommandHistory(prev => 
        prev.map(exec => 
          exec.id === executionId 
            ? { 
                ...exec, 
                status: "failed", 
                output: `Error executing command: ${error}`,
                endTime: Date.now() 
              }
            : exec
        )
      );
    }

    setIsExecuting(false);
  };

  const executeCustomCommand = () => {
    if (!customCommand.trim()) return;
    executeCommand(customCommand.trim());
    setCustomCommand("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      executeCustomCommand();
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
      {/* Command Input */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Terminal className="w-6 h-6 text-green-400" />
          <h2 className="text-xl font-bold text-white">Command Terminal</h2>
        </div>

        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <textarea
              value={customCommand}
              onChange={(e) => setCustomCommand(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter custom command... (e.g., 'agents status', 'backup create')"
              className="glass-input w-full min-h-[44px] font-mono text-sm"
              rows={1}
            />
          </div>
          
          <motion.button
            onClick={executeCustomCommand}
            disabled={!customCommand.trim() || isExecuting}
            className="glass-button px-4 py-3 disabled:opacity-50"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Play className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.div>

      {/* Quick Commands */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Quick Commands</h3>
          
          <div className="flex space-x-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  selectedCategory === category
                    ? "bg-primary/[0.2] text-primary"
                    : "bg-white/[0.05] text-white/70 hover:bg-white/[0.1]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCommands.map((cmd, index) => {
            const Icon = cmd.icon;
            
            return (
              <motion.div
                key={cmd.id}
                variants={itemVariants}
                style={{ "--stagger-index": index } as React.CSSProperties}
                className="glass-card p-4 card-hover cursor-pointer stagger-delay"
                onClick={() => executeCommand(cmd.command)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-400" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-white">{cmd.name}</h4>
                      {cmd.shortcut && (
                        <span className="text-xs px-2 py-1 bg-white/10 rounded text-white/60 font-mono">
                          {cmd.shortcut}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-white/70 mb-2">{cmd.description}</p>
                    
                    <code className="text-xs font-mono text-green-400 bg-black/20 px-2 py-1 rounded">
                      {cmd.command}
                    </code>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Command History */}
      {commandHistory.length > 0 && (
        <motion.div variants={itemVariants} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Command History</h3>
          
          <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
            {commandHistory.map((execution) => (
              <div
                key={execution.id}
                className="p-4 bg-white/[0.02] rounded-xl border border-white/[0.05]"
              >
                <div className="flex items-center justify-between mb-2">
                  <code className="text-sm font-mono text-white">
                    $ {execution.command}
                  </code>
                  
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      execution.status === "running" ? "bg-yellow-400 animate-pulse" :
                      execution.status === "completed" ? "bg-green-400" : "bg-red-400"
                    }`} />
                    <span className={`text-xs font-medium ${
                      execution.status === "running" ? "text-yellow-400" :
                      execution.status === "completed" ? "text-green-400" : "text-red-400"
                    }`}>
                      {execution.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                {execution.output && (
                  <pre className="text-sm text-white/80 font-mono bg-black/20 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">
                    {execution.output}
                  </pre>
                )}
                
                <div className="flex justify-between text-xs text-white/50 mt-2">
                  <span>Started: {new Date(execution.startTime).toLocaleTimeString()}</span>
                  {execution.endTime && (
                    <span>
                      Duration: {((execution.endTime - execution.startTime) / 1000).toFixed(1)}s
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}