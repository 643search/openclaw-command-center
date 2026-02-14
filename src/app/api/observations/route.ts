import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock observations data
    const mockObservations = [
      {
        timestamp: Date.now() - 300000, // 5 minutes ago
        type: "info",
        message: "Scout agent successfully discovered 3 new franchise opportunities",
      },
      {
        timestamp: Date.now() - 900000, // 15 minutes ago
        type: "warning", 
        message: "FDD analysis queue is building up - 12 documents pending review",
      },
      {
        timestamp: Date.now() - 1800000, // 30 minutes ago
        type: "info",
        message: "ZeeScores received 8 new franchise reviews today",
      },
      {
        timestamp: Date.now() - 3600000, // 1 hour ago
        type: "error",
        message: "Content publishing failed for 'Top 10 Franchise Red Flags' article",
      },
      {
        timestamp: Date.now() - 7200000, // 2 hours ago
        type: "info", 
        message: "Atlas agent completed comparative analysis of 5 QSR brands",
      },
    ];

    try {
      // Try to read actual observations file
      const observationsPath = path.join(workspacePath, 'state', 'observations.md');
      const data = await fs.readFile(observationsPath, 'utf8');
      
      // Parse markdown observations - very basic parsing
      const observations = data.split('\n')
        .filter(line => line.trim())
        .slice(-20) // Last 20 observations
        .map((line, index) => ({
          timestamp: Date.now() - (index * 300000), // 5 minutes apart
          type: line.includes('ERROR') ? 'error' : 
                line.includes('WARN') ? 'warning' : 'info',
          message: line.replace(/^#+\s*/, '').replace(/^\[.*?\]\s*/, ''),
        }))
        .reverse();
      
      return NextResponse.json(observations);
    } catch (error) {
      // Fall back to mock data
      console.log('Using mock observations data');
      return NextResponse.json(mockObservations);
    }

  } catch (error) {
    console.error('Failed to read observations:', error);
    return NextResponse.json(
      { error: 'Failed to read observations' },
      { status: 500 }
    );
  }
}