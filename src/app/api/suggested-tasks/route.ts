import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '~/.openclaw/workspace';

interface SuggestedTask {
  id: string;
  title: string;
  description: string;
  reasoning: string;
  nextAction: string;
  category: string;
  priority: number;
  effort: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
}

// Mock tasks data
const mockTasks: SuggestedTask[] = [
  {
    id: "1",
    title: "Expand ZeeScores franchise coverage to 500+ brands",
    description: "Add comprehensive coverage of emerging franchise concepts and regional brands to increase platform value",
    reasoning: "High demand from users requesting reviews of specific franchise brands not currently covered",
    nextAction: "Research top 100 requested franchise brands from user feedback and support tickets",
    category: "Revenue",
    priority: 1,
    effort: "3-4 weeks",
    status: "pending",
    createdAt: Date.now() - 3600000,
  },
  {
    id: "2",
    title: "Build automated FDD change detection system",
    description: "Create system to automatically detect changes in franchise disclosure documents and alert stakeholders",
    reasoning: "Manual FDD monitoring is time-intensive and prone to missing critical changes that affect franchise analysis",
    nextAction: "Set up document comparison pipeline using diff algorithms and schedule regular FDD downloads",
    category: "Product", 
    priority: 1,
    effort: "2-3 weeks",
    status: "approved",
    createdAt: Date.now() - 7200000,
  },
  {
    id: "3",
    title: "Launch verified franchise owner community forum",
    description: "Create private community platform for verified franchise owners to share experiences and insights",
    reasoning: "Community builds trust, increases platform stickiness, and provides valuable user-generated content",
    nextAction: "Design forum structure, verification process, and moderation guidelines",
    category: "Community",
    priority: 2,
    effort: "4-6 weeks",
    status: "pending", 
    createdAt: Date.now() - 10800000,
  },
  {
    id: "4",
    title: "Optimize Penn → Blake content production pipeline",
    description: "Streamline the content creation workflow to increase article output from 2 to 6 articles per week",
    reasoning: "Content is key driver of organic traffic and SEO performance, but current production is bottlenecked",
    nextAction: "Analyze current workflow bottlenecks and implement automation for research and formatting steps",
    category: "Operations",
    priority: 2,
    effort: "2-3 weeks",
    status: "approved",
    createdAt: Date.now() - 14400000,
  },
  {
    id: "5",
    title: "Develop franchise performance prediction model",
    description: "Build ML model to predict franchise success likelihood based on disclosure document data",
    reasoning: "Predictive insights would differentiate ZeeScores and provide high-value premium feature",
    nextAction: "Collect historical franchise performance data and identify key predictive variables",
    category: "Product",
    priority: 3,
    effort: "6-8 weeks",
    status: "pending",
    createdAt: Date.now() - 18000000,
  },
  {
    id: "6", 
    title: "Scale 643 Search Group executive recruitment",
    description: "Complete first 10 executive placements and establish systematic recruitment process",
    reasoning: "High-margin service with strong demand from home services franchisors seeking quality leadership",
    nextAction: "Build candidate pipeline and refine matching process between candidates and franchise opportunities",
    category: "Revenue",
    priority: 1,
    effort: "4-6 weeks",
    status: "pending",
    createdAt: Date.now() - 21600000,
  },
];

export async function GET(request: NextRequest) {
  try {
    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    
    try {
      // Try to read actual suggested tasks file
      const tasksPath = path.join(workspacePath, 'state', 'suggested-tasks.json');
      const data = await fs.readFile(tasksPath, 'utf8');
      const tasks = JSON.parse(data);
      
      return NextResponse.json({ tasks });
    } catch (error) {
      // Fall back to mock data
      console.log('Using mock suggested tasks data');
      return NextResponse.json({ tasks: mockTasks });
    }

  } catch (error) {
    console.error('Failed to read suggested tasks:', error);
    return NextResponse.json(
      { error: 'Failed to read suggested tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { taskId, action } = body;

    if (!taskId || !action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid request. taskId and action (approve/reject) are required.' },
        { status: 400 }
      );
    }

    const workspacePath = WORKSPACE_PATH.replace('~', process.env.HOME || '');
    const tasksPath = path.join(workspacePath, 'state', 'suggested-tasks.json');

    try {
      // Try to read and update actual file
      let tasks = mockTasks; // Start with mock data as fallback
      
      try {
        const data = await fs.readFile(tasksPath, 'utf8');
        tasks = JSON.parse(data).tasks || tasks;
      } catch (readError) {
        // File doesn't exist, we'll create it
        console.log('Creating new suggested-tasks.json file');
      }

      // Update the task status
      const updatedTasks = tasks.map((task: SuggestedTask) => 
        task.id === taskId 
          ? { ...task, status: action === 'approve' ? 'approved' : 'rejected' as const }
          : task
      );

      // Ensure state directory exists
      const stateDir = path.dirname(tasksPath);
      await fs.mkdir(stateDir, { recursive: true });

      // Write updated tasks back to file
      await fs.writeFile(tasksPath, JSON.stringify({ tasks: updatedTasks, lastUpdated: Date.now() }, null, 2));

      return NextResponse.json({ 
        success: true, 
        message: `Task ${taskId} has been ${action}d`,
        tasks: updatedTasks 
      });

    } catch (fileError) {
      console.error('File operation failed:', fileError);
      
      // Return success anyway for demo purposes
      return NextResponse.json({ 
        success: true, 
        message: `Task ${taskId} has been ${action}d (demo mode)`,
      });
    }

  } catch (error) {
    console.error('Failed to update suggested task:', error);
    return NextResponse.json(
      { error: 'Failed to update suggested task' },
      { status: 500 }
    );
  }
}