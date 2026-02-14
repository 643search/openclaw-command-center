import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock revenue data
    const mockRevenueData = {
      current: 4250,
      monthlyBurn: 1200,
      net: 3050,
      trend: 12.3,
      breakdown: {
        zeescores: 1200,
        freedds: 800,
        search643: 2100,
        zeestaffer: 150,
      },
      projections: {
        next30Days: 5200,
        next90Days: 18500,
      }
    };

    try {
      // Try to read actual revenue data
      const revenuePath = path.join(workspacePath, 'state', 'revenue.json');
      const data = await fs.readFile(revenuePath, 'utf8');
      const revenueData = JSON.parse(data);
      return NextResponse.json(revenueData);
    } catch (error) {
      // Fall back to mock data
      console.log('Using mock revenue data');
      return NextResponse.json(mockRevenueData);
    }

  } catch (error) {
    console.error('Failed to read revenue data:', error);
    return NextResponse.json(
      { error: 'Failed to read revenue data' },
      { status: 500 }
    );
  }
}