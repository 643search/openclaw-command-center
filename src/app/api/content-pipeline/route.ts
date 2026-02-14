import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    // Mock content pipeline data
    const mockContentPipeline = {
      draft: 12,
      review: 6,
      approved: 4,
      published: 23,
      recent: [
        {
          title: 'The Hidden Costs of Franchise Ownership',
          status: 'draft',
          author: 'Penn AI Agent',
          created: Date.now() - 3600000,
        },
        {
          title: 'McDonald\'s vs Burger King: FDD Analysis',
          status: 'review',
          author: 'Atlas AI Agent',
          created: Date.now() - 7200000,
        },
        {
          title: 'Top 10 Franchise Red Flags to Avoid',
          status: 'published',
          author: 'Penn AI Agent',
          created: Date.now() - 86400000,
        },
      ]
    };

    try {
      // Try to read actual content queue
      const contentQueuePath = path.join(workspacePath, 'content', 'queue.md');
      const data = await fs.readFile(contentQueuePath, 'utf8');
      
      // Parse markdown content to extract status counts
      const draftMatches = data.match(/## Draft/gi);
      const reviewMatches = data.match(/## Review/gi);
      const approvedMatches = data.match(/## Approved/gi);
      const publishedMatches = data.match(/## Published/gi);
      
      // Count items in each section (basic parsing)
      const draftCount = (data.split('## Draft')[1]?.split('## ')[0]?.match(/^-/gm) || []).length;
      const reviewCount = (data.split('## Review')[1]?.split('## ')[0]?.match(/^-/gm) || []).length;
      const approvedCount = (data.split('## Approved')[1]?.split('## ')[0]?.match(/^-/gm) || []).length;
      const publishedCount = (data.split('## Published')[1]?.split('## ')[0]?.match(/^-/gm) || []).length;
      
      const contentPipeline = {
        draft: draftCount,
        review: reviewCount,
        approved: approvedCount,
        published: publishedCount,
        lastUpdated: Date.now(),
      };
      
      return NextResponse.json(contentPipeline);
    } catch (error) {
      // Fall back to mock data
      console.log('Using mock content pipeline data');
      return NextResponse.json(mockContentPipeline);
    }

  } catch (error) {
    console.error('Failed to read content pipeline:', error);
    return NextResponse.json(
      { error: 'Failed to read content pipeline' },
      { status: 500 }
    );
  }
}