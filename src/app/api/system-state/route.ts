import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock system state for demonstration - replace with actual file reading
    const mockSystemState = {
      services: [
        {
          name: 'OpenClaw Gateway',
          status: 'UP' as const,
          port: 3000,
          lastCheck: Date.now() - 30000,
        },
        {
          name: 'Convex Database',
          status: 'UP' as const,
          port: 443,
          lastCheck: Date.now() - 15000,
        },
        {
          name: 'Telegram Bot',
          status: 'UP' as const,
          port: 8443,
          lastCheck: Date.now() - 45000,
        },
        {
          name: 'Discord Bot',
          status: 'UP' as const,
          port: 8080,
          lastCheck: Date.now() - 20000,
        },
        {
          name: 'Agent Coordination',
          status: 'UP' as const,
          lastCheck: Date.now() - 10000,
        },
      ]
    };

    try {
      // Try to read actual system state file
      const systemStatePath = path.join(workspacePath, 'state', 'servers.json');
      const data = await fs.readFile(systemStatePath, 'utf8');
      const systemState = JSON.parse(data);
      return NextResponse.json(systemState);
    } catch (error) {
      // Fall back to mock data if file doesn't exist
      console.log('Using mock system state data');
      return NextResponse.json(mockSystemState);
    }

  } catch (error) {
    console.error('Failed to read system state:', error);
    return NextResponse.json(
      { error: 'Failed to read system state' },
      { status: 500 }
    );
  }
}