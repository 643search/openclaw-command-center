import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock agent status for demonstration
    const mockAgentStatus = {
      activeAgents: 5,
      healthyAgents: 5,
      unhealthyAgents: 0,
      subAgents: 12,
      agents: [
        {
          id: 'scout',
          name: '🔍 Scout',
          role: 'Intelligence Gatherer',
          model: 'gpt-4',
          level: 'L2',
          status: 'active',
          lastActivity: Date.now() - 300000, // 5 minutes ago
        },
        {
          id: 'atlas',
          name: '🗺 Atlas',
          role: 'Data Analyst',
          model: 'claude-3-sonnet',
          level: 'L3',
          status: 'active',
          lastActivity: Date.now() - 600000, // 10 minutes ago
        },
        {
          id: 'penn',
          name: '✍️ Penn',
          role: 'Content Writer',
          model: 'gpt-4',
          level: 'L2',
          status: 'active',
          lastActivity: Date.now() - 120000, // 2 minutes ago
        },
        {
          id: 'blake',
          name: '✅ Blake',
          role: 'Editor & Publisher',
          model: 'claude-3-haiku',
          level: 'L2',
          status: 'active',
          lastActivity: Date.now() - 180000, // 3 minutes ago
        },
        {
          id: 'kit',
          name: '🎬 Kit',
          role: 'Video Producer',
          model: 'gpt-4',
          level: 'L1',
          status: 'active',
          lastActivity: Date.now() - 900000, // 15 minutes ago
        },
      ]
    };

    try {
      // Try to read actual agent registry
      const agentRegistryPath = path.join(workspacePath, 'agents', 'registry.json');
      const data = await fs.readFile(agentRegistryPath, 'utf8');
      const agentRegistry = JSON.parse(data);
      
      // Calculate status from registry
      const activeAgents = agentRegistry.agents?.filter((a: any) => a.status === 'active').length || 0;
      const healthyAgents = agentRegistry.agents?.filter((a: any) => a.health === 'healthy').length || 0;
      
      const agentStatus = {
        activeAgents,
        healthyAgents,
        unhealthyAgents: activeAgents - healthyAgents,
        subAgents: agentRegistry.subAgents || 0,
        agents: agentRegistry.agents || [],
      };
      
      return NextResponse.json(agentStatus);
    } catch (error) {
      // Fall back to mock data
      console.log('Using mock agent status data');
      return NextResponse.json(mockAgentStatus);
    }

  } catch (error) {
    console.error('Failed to read agent status:', error);
    return NextResponse.json(
      { error: 'Failed to read agent status' },
      { status: 500 }
    );
  }
}