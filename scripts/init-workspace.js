#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');

const WORKSPACE_PATH = process.env.OPENCLAW_WORKSPACE || '/app/workspace';

async function createDirectory(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
    console.log(`✓ Created directory: ${dirPath}`);
  } catch (error) {
    console.error(`Failed to create directory ${dirPath}:`, error.message);
  }
}

async function createFile(filePath, content) {
  try {
    await fs.writeFile(filePath, content);
    console.log(`✓ Created file: ${filePath}`);
  } catch (error) {
    console.error(`Failed to create file ${filePath}:`, error.message);
  }
}

async function initializeWorkspace() {
  console.log('🚀 Initializing OpenClaw workspace...');
  
  // Create directory structure
  const directories = [
    WORKSPACE_PATH,
    path.join(WORKSPACE_PATH, 'state'),
    path.join(WORKSPACE_PATH, 'agents'),
    path.join(WORKSPACE_PATH, 'content'),
    path.join(WORKSPACE_PATH, 'shared-context'),
    path.join(WORKSPACE_PATH, 'clients'),
    path.join(WORKSPACE_PATH, 'chat'),
    path.join(WORKSPACE_PATH, 'queue'),
  ];

  for (const dir of directories) {
    await createDirectory(dir);
  }

  // Create mock data files
  const mockSystemState = {
    services: [
      {
        name: 'OpenClaw Gateway',
        status: 'UP',
        port: 3000,
        lastCheck: Date.now() - 30000,
      },
      {
        name: 'Convex Database',
        status: 'UP',
        port: 443,
        lastCheck: Date.now() - 15000,
      },
      {
        name: 'Railway Deployment',
        status: 'UP',
        lastCheck: Date.now() - 5000,
      },
    ]
  };

  const mockAgentRegistry = {
    agents: [
      {
        id: 'scout',
        name: '🔍 Scout',
        role: 'Intelligence Gatherer',
        model: 'gpt-4',
        level: 'L2',
        status: 'active',
        health: 'healthy',
        lastActivity: Date.now() - 300000,
      },
      {
        id: 'atlas',
        name: '🗺 Atlas',
        role: 'Data Analyst',
        model: 'claude-3-sonnet',
        level: 'L3',
        status: 'active',
        health: 'healthy',
        lastActivity: Date.now() - 600000,
      },
      {
        id: 'penn',
        name: '✍️ Penn',
        role: 'Content Writer',
        model: 'gpt-4',
        level: 'L2',
        status: 'active',
        health: 'healthy',
        lastActivity: Date.now() - 120000,
      },
      {
        id: 'blake',
        name: '✅ Blake',
        role: 'Editor & Publisher',
        model: 'claude-3-haiku',
        level: 'L2',
        status: 'active',
        health: 'healthy',
        lastActivity: Date.now() - 180000,
      },
      {
        id: 'kit',
        name: '🎬 Kit',
        role: 'Video Producer',
        model: 'gpt-4',
        level: 'L1',
        status: 'active',
        health: 'healthy',
        lastActivity: Date.now() - 900000,
      },
    ],
    subAgents: 8,
    lastUpdated: Date.now(),
  };

  const mockCronJobs = {
    jobs: [
      {
        name: 'Franchise News Monitor',
        schedule: '*/15 * * * *',
        lastStatus: 'success',
        consecutiveErrors: 0,
        lastRun: Date.now() - 900000,
      },
      {
        name: 'FDD Analysis Pipeline',
        schedule: '0 */2 * * *',
        lastStatus: 'success',
        consecutiveErrors: 0,
        lastRun: Date.now() - 3600000,
      },
      {
        name: 'Content Publishing Queue',
        schedule: '0 9,17 * * *',
        lastStatus: 'success',
        consecutiveErrors: 0,
        lastRun: Date.now() - 28800000,
      },
    ]
  };

  const mockRevenueData = {
    current: 4250,
    monthlyBurn: 1200,
    net: 3050,
    trend: 12.3,
    lastUpdated: Date.now(),
  };

  const mockPriorities = `# System Priorities

## P1 - Scale ZeeScores franchise coverage
Expand to 500+ franchise brands with verified reviews and performance data.

## P1 - Automate FDD change detection  
Build system to automatically detect and alert on franchise disclosure document changes.

## P1 - Launch 643 Search executive placements
Complete first 10 executive placements for home services franchisors.

## P2 - Optimize content production pipeline
Streamline Penn → Blake workflow to publish 3x more franchise analysis content.

## P2 - Build franchise owner community
Create verified community platform for franchise owners to share experiences.
`;

  const mockObservations = `# System Observations

## 2024-02-13 23:00:00 - INFO - Command Center deployed to Railway successfully
## 2024-02-13 22:45:23 - INFO - Scout: Discovered 3 new franchise opportunities  
## 2024-02-13 22:43:15 - INFO - Penn: Article "Top 10 Franchise Red Flags" completed
## 2024-02-13 22:41:02 - INFO - Atlas: FDD analysis for Brand X completed
## 2024-02-13 22:38:44 - INFO - Blake: Published article to ZeeScores blog
## 2024-02-13 22:36:12 - INFO - System: Backup completed successfully
`;

  const mockContentQueue = `# Content Pipeline

## Draft
- "Hidden Costs of Franchise Ownership"
- "McDonald's vs Burger King: Financial Comparison"

## Review  
- "Why 67% of Franchisees Fail in Year 3"

## Approved
- "Rolling Suds Investigation: Red Flags Analysis"

## Published
- "Top 10 Franchise Red Flags to Avoid"
- "Subway Franchise: Complete Financial Breakdown"
`;

  // Write mock data files
  await createFile(
    path.join(WORKSPACE_PATH, 'state', 'servers.json'),
    JSON.stringify(mockSystemState, null, 2)
  );

  await createFile(
    path.join(WORKSPACE_PATH, 'agents', 'registry.json'),
    JSON.stringify(mockAgentRegistry, null, 2)
  );

  await createFile(
    path.join(WORKSPACE_PATH, 'state', 'crons.json'),
    JSON.stringify(mockCronJobs, null, 2)
  );

  await createFile(
    path.join(WORKSPACE_PATH, 'state', 'revenue.json'),
    JSON.stringify(mockRevenueData, null, 2)
  );

  await createFile(
    path.join(WORKSPACE_PATH, 'shared-context', 'priorities.md'),
    mockPriorities
  );

  await createFile(
    path.join(WORKSPACE_PATH, 'state', 'observations.md'),
    mockObservations
  );

  await createFile(
    path.join(WORKSPACE_PATH, 'content', 'queue.md'),
    mockContentQueue
  );

  console.log('✅ Workspace initialization complete!');
  console.log(`📁 Workspace location: ${WORKSPACE_PATH}`);
}

// Run if called directly
if (require.main === module) {
  initializeWorkspace().catch(console.error);
}

module.exports = { initializeWorkspace };