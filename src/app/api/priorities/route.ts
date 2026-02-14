import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock priorities data
    const mockPriorities = [
      {
        id: "1",
        title: "Scale ZeeScores franchise coverage",
        description: "Expand to 500+ franchise brands with verified reviews and performance data",
        priority: 1,
        category: "Revenue",
        createdAt: Date.now() - 86400000, // 1 day ago
      },
      {
        id: "2", 
        title: "Automate FDD change detection",
        description: "Build system to automatically detect and alert on franchise disclosure document changes",
        priority: 1,
        category: "Product",
        createdAt: Date.now() - 172800000, // 2 days ago
      },
      {
        id: "3",
        title: "Launch 643 Search executive placements",
        description: "Complete first 10 executive placements for home services franchisors",
        priority: 1,
        category: "Revenue",
        createdAt: Date.now() - 259200000, // 3 days ago
      },
      {
        id: "4",
        title: "Optimize content production pipeline", 
        description: "Streamline Penn → Blake workflow to publish 3x more franchise analysis content",
        priority: 2,
        category: "Operations",
        createdAt: Date.now() - 345600000, // 4 days ago
      },
      {
        id: "5",
        title: "Build franchise owner community",
        description: "Create verified community platform for franchise owners to share experiences",
        priority: 2,
        category: "Community",
        createdAt: Date.now() - 432000000, // 5 days ago
      },
    ];

    try {
      // Try to read actual priorities file
      const prioritiesPath = path.join(workspacePath, 'shared-context', 'priorities.md');
      const data = await fs.readFile(prioritiesPath, 'utf8');
      
      // Parse markdown priorities - basic parsing
      const priorities = [];
      const lines = data.split('\n');
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Look for priority markers like ## or ### or - [ ]
        if (line.match(/^#+\s+/) || line.match(/^-\s*\[.\]\s*/)) {
          const title = line.replace(/^#+\s*/, '').replace(/^-\s*\[.\]\s*/, '');
          
          // Try to extract description from next line
          let description = '';
          if (i + 1 < lines.length && lines[i + 1].trim() && !lines[i + 1].match(/^#+/)) {
            description = lines[i + 1].trim();
          }
          
          // Determine priority based on markdown level or keywords
          let priority = 3;
          if (line.includes('URGENT') || line.includes('P1') || line.match(/^##\s/)) {
            priority = 1;
          } else if (line.includes('HIGH') || line.includes('P2') || line.match(/^###\s/)) {
            priority = 2;
          }
          
          // Determine category from keywords
          let category = 'Operations';
          if (title.toLowerCase().includes('revenue') || title.toLowerCase().includes('money')) {
            category = 'Revenue';
          } else if (title.toLowerCase().includes('product') || title.toLowerCase().includes('feature')) {
            category = 'Product';
          } else if (title.toLowerCase().includes('content') || title.toLowerCase().includes('article')) {
            category = 'Content';
          }
          
          priorities.push({
            id: (i + 1).toString(),
            title,
            description,
            priority,
            category,
            createdAt: Date.now() - (i * 86400000), // Spread over days
          });
        }
      }
      
      return NextResponse.json(priorities.slice(0, 10)); // Limit to 10 priorities
    } catch (error) {
      // Fall back to mock data
      console.log('Using mock priorities data');
      return NextResponse.json(mockPriorities);
    }

  } catch (error) {
    console.error('Failed to read priorities:', error);
    return NextResponse.json(
      { error: 'Failed to read priorities' },
      { status: 500 }
    );
  }
}