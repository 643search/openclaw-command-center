"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  Settings,
  Users,
  MessageSquare,
  FileText,
  Send,
  Database,
  Code,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "HOME",
    href: "/",
    icon: Home,
  },
  {
    name: "OPS",
    href: "/ops",
    icon: Settings,
  },
  {
    name: "AGENTS",
    href: "/agents",
    icon: Users,
  },
  {
    name: "CHAT",
    href: "/chat",
    icon: MessageSquare,
  },
  {
    name: "CONTENT",
    href: "/content",
    icon: FileText,
  },
  {
    name: "COMMS",
    href: "/comms",
    icon: Send,
  },
  {
    name: "KNOWLEDGE",
    href: "/knowledge",
    icon: Database,
  },
  {
    name: "CODE",
    href: "/code",
    icon: Code,
  },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-nav">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex items-center space-x-3">
            <motion.div 
              className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Activity className="w-4 h-4 text-white" />
            </motion.div>
            <span className="hidden md:inline text-sm font-semibold text-white">
              OpenClaw Command Center
            </span>
          </div>

          {/* Navigation Items */}
          <div className="flex flex-1 justify-center">
            <div className="flex space-x-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || 
                  (item.href !== "/" && pathname.startsWith(item.href));
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex flex-1 items-center justify-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 nav-text font-medium",
                      isActive
                        ? "text-primary bg-primary/[0.06] border border-primary/[0.2]"
                        : "text-white/70 hover:text-white hover:bg-white/[0.05] border border-transparent"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Status Indicators */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <div className="live-indicator" />
              <span className="hidden md:inline text-xs text-white/60 font-mono">
                AUTO 15S
              </span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}