import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  sessionId: string;
  channel?: string;
}

interface ChatSession {
  id: string;
  name: string;
  lastMessage: string;
  lastActivity: number;
  channel: "telegram" | "discord" | "webchat";
  messageCount: number;
  isActive: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock chat sessions and messages data
    const mockSessions: ChatSession[] = [
      {
        id: "main-session",
        name: "Main Session",
        lastMessage: "System status all green, agents operating normally.",
        lastActivity: Date.now() - 300000,
        channel: "webchat",
        messageCount: 127,
        isActive: true,
      },
      {
        id: "telegram-greg",
        name: "Greg (Telegram)",
        lastMessage: "Can you check the latest FDD updates?",
        lastActivity: Date.now() - 900000,
        channel: "telegram",
        messageCount: 45,
        isActive: false,
      },
      {
        id: "discord-ops",
        name: "ZeeScores Ops",
        lastMessage: "Scout found 3 new franchise opportunities",
        lastActivity: Date.now() - 1800000,
        channel: "discord", 
        messageCount: 89,
        isActive: false,
      },
    ];

    const mockMessages: ChatMessage[] = [
      {
        id: "1",
        role: "user",
        content: "What's the current status of all AI agents?",
        timestamp: Date.now() - 600000,
        sessionId: "main-session",
      },
      {
        id: "2", 
        role: "assistant",
        content: "All 5 AI agents are currently active and healthy:\n\n🔍 Scout - Monitoring 47 franchise news sources\n🗺 Atlas - Processing 3 FDD documents\n✍️ Penn - Writing franchise comparison article\n✅ Blake - Reviewing 2 articles for publication\n🎬 Kit - Banking 5 video concepts\n\nSystem performance is optimal with 98.3% uptime today.",
        timestamp: Date.now() - 590000,
        sessionId: "main-session",
      },
      {
        id: "3",
        role: "user",
        content: "Show me the revenue breakdown for this month",
        timestamp: Date.now() - 300000,
        sessionId: "main-session",
      },
      {
        id: "4",
        role: "assistant", 
        content: "Here's your current month revenue breakdown:\n\n💰 **Total Revenue**: $4,250\n\n**By Business Unit:**\n• ZeeScores: $1,200 (28%)\n• 643 Search Group: $2,100 (49%)\n• FreeFDDs: $800 (19%)\n• ZeeStaffer: $150 (4%)\n\n📈 **Trends:**\n• 643 Search showing strong growth (+23% MoM)\n• ZeeScores steady user acquisition\n• FreeFDDs building brand recognition\n\nProjected month-end total: $5,200",
        timestamp: Date.now() - 290000,
        sessionId: "main-session",
      },
    ];

    try {
      // Try to read actual chat history files
      const chatHistoryDir = path.join(workspacePath, 'chat');
      const sessions: ChatSession[] = [];
      const messages: ChatMessage[] = [];

      try {
        const files = await fs.readdir(chatHistoryDir);
        
        for (const file of files.filter(f => f.endsWith('.jsonl'))) {
          const filePath = path.join(chatHistoryDir, file);
          const content = await fs.readFile(filePath, 'utf8');
          
          const lines = content.split('\n').filter(line => line.trim());
          const sessionMessages = lines.map(line => {
            try {
              return JSON.parse(line) as ChatMessage;
            } catch {
              return null;
            }
          }).filter(Boolean) as ChatMessage[];

          messages.push(...sessionMessages);
          
          // Create session from messages
          if (sessionMessages.length > 0) {
            const lastMessage = sessionMessages[sessionMessages.length - 1];
            sessions.push({
              id: file.replace('.jsonl', ''),
              name: file.replace('.jsonl', '').replace(/-/g, ' '),
              lastMessage: lastMessage.content.substring(0, 100) + (lastMessage.content.length > 100 ? '...' : ''),
              lastActivity: lastMessage.timestamp,
              channel: "webchat", // Default to webchat
              messageCount: sessionMessages.length,
              isActive: false,
            });
          }
        }
      } catch (dirError) {
        // Chat history directory doesn't exist, use mock data
        console.log('Chat history directory not found, using mock data');
      }

      return NextResponse.json({ 
        sessions: sessions.length > 0 ? sessions : mockSessions,
        messages: messages.length > 0 ? messages : mockMessages,
      });

    } catch (error) {
      // Fall back to mock data
      console.log('Using mock chat history data');
      return NextResponse.json({ 
        sessions: mockSessions,
        messages: mockMessages,
      });
    }

  } catch (error) {
    console.error('Failed to read chat history:', error);
    return NextResponse.json(
      { error: 'Failed to read chat history' },
      { status: 500 }
    );
  }
}