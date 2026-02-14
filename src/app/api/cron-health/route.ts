import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock cron health data
    const mockCronHealth = {
      jobs: [
        {
          name: 'Franchise News Monitor',
          schedule: '*/15 * * * *',
          lastStatus: 'success' as const,
          consecutiveErrors: 0,
          lastRun: Date.now() - 900000, // 15 minutes ago
        },
        {
          name: 'FDD Analysis Pipeline',
          schedule: '0 */2 * * *',
          lastStatus: 'success' as const,
          consecutiveErrors: 0,
          lastRun: Date.now() - 3600000, // 1 hour ago
        },
        {
          name: 'Content Publishing Queue',
          schedule: '0 9,17 * * *',
          lastStatus: 'success' as const,
          consecutiveErrors: 0,
          lastRun: Date.now() - 28800000, // 8 hours ago
        },
        {
          name: 'Agent Health Check',
          schedule: '*/5 * * * *',
          lastStatus: 'success' as const,
          consecutiveErrors: 0,
          lastRun: Date.now() - 300000, // 5 minutes ago
        },
        {
          name: 'Revenue Sync',
          schedule: '0 0 * * *',
          lastStatus: 'error' as const,
          consecutiveErrors: 1,
          lastRun: Date.now() - 3600000, // 1 hour ago
        },
        {
          name: 'Backup System',
          schedule: '0 2 * * *',
          lastStatus: 'success' as const,
          consecutiveErrors: 0,
          lastRun: Date.now() - 79200000, // 22 hours ago
        },
      ]
    };

    try {
      // Try to read actual cron state
      const cronStatePath = path.join(workspacePath, 'state', 'crons.json');
      const data = await fs.readFile(cronStatePath, 'utf8');
      const cronState = JSON.parse(data);
      return NextResponse.json(cronState);
    } catch (error) {
      // Fall back to mock data
      console.log('Using mock cron health data');
      return NextResponse.json(mockCronHealth);
    }

  } catch (error) {
    console.error('Failed to read cron health:', error);
    return NextResponse.json(
      { error: 'Failed to read cron health' },
      { status: 500 }
    );
  }
}