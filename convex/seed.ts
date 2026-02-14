import { mutation } from "./_generated/server";

export const seedDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    // Clear existing data
    const tables = ['activities', 'calendarEvents', 'tasks', 'contacts', 'contentDrafts', 'ecosystemProducts'];
    for (const table of tables) {
      const items = await ctx.db.query(table as any).collect();
      for (const item of items) {
        await ctx.db.delete(item._id);
      }
    }

    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneHour = 60 * 60 * 1000;

    // Seed Activities
    const activities = [
      { type: "system", description: "OpenClaw Command Center deployed", timestamp: now - 2 * oneHour },
      { type: "agent", description: "Scout agent discovered new franchise opportunity", timestamp: now - 1 * oneHour },
      { type: "content", description: "New article published: 'Top 10 Franchise Red Flags'", timestamp: now - 30 * 60 * 1000 },
      { type: "communication", description: "Email response sent to potential client", timestamp: now - 15 * 60 * 1000 },
      { type: "system", description: "Backup completed successfully", timestamp: now - 5 * 60 * 1000 },
    ];

    for (const activity of activities) {
      await ctx.db.insert("activities", activity);
    }

    // Seed Calendar Events
    const calendarEvents = [
      {
        title: "Franchise Intelligence Team Standup",
        description: "Daily sync with AI agents",
        startTime: now + 2 * oneHour,
        endTime: now + 2 * oneHour + 30 * 60 * 1000,
        eventType: "meeting",
        color: "#3B82F6",
      },
      {
        title: "ZeeScores Platform Review",
        description: "Review Q1 analytics and user feedback",
        startTime: now + oneDay,
        endTime: now + oneDay + 2 * oneHour,
        eventType: "review",
        color: "#10B981",
      },
      {
        title: "FreeFDDs Content Strategy",
        description: "Plan next batch of FDD analyses",
        startTime: now + 2 * oneDay,
        endTime: now + 2 * oneDay + oneHour,
        eventType: "strategy",
        color: "#F59E0B",
      },
    ];

    for (const event of calendarEvents) {
      await ctx.db.insert("calendarEvents", event);
    }

    // Seed Tasks
    const tasks = [
      {
        title: "Analyze Planet Fitness FDD",
        description: "Deep dive into their latest disclosure document",
        category: "Revenue",
        priority: 1,
        status: "in-progress",
        effort: "4-6 hours",
        reasoning: "High traffic franchise with significant market presence",
        nextAction: "Review financial performance section",
        createdAt: now - oneDay,
        updatedAt: now - 2 * oneHour,
      },
      {
        title: "Draft comparison: Subway vs Jimmy John's",
        description: "Side-by-side franchise comparison article",
        category: "Content",
        priority: 2,
        status: "pending",
        effort: "2-3 hours",
        reasoning: "Popular comparison search with high SEO potential",
        nextAction: "Gather financial disclosure data",
        createdAt: now - 2 * oneDay,
        updatedAt: now - oneDay,
      },
      {
        title: "Implement automated FDD monitoring",
        description: "Set up alerts for new franchise disclosure filings",
        category: "Product",
        priority: 1,
        status: "approved",
        effort: "6-8 hours",
        reasoning: "Critical for staying ahead of competition",
        nextAction: "Research SEC filing APIs",
        createdAt: now - 3 * oneDay,
        updatedAt: now - oneHour,
      },
    ];

    for (const task of tasks) {
      await ctx.db.insert("tasks", task);
    }

    // Seed Contacts
    const contacts = [
      {
        name: "Sarah Mitchell",
        email: "sarah@franchiselaw.com",
        company: "Mitchell & Associates",
        role: "Franchise Attorney",
        pipeline: "prospect",
        status: "contacted",
        lastContact: now - 2 * oneDay,
        tags: ["legal", "franchise-law"],
      },
      {
        name: "Mike Rodriguez",
        email: "mrodriguez@qsrgroup.com",
        company: "QSR Investment Group",
        role: "Investment Director",
        pipeline: "meeting",
        status: "warm",
        lastContact: now - oneDay,
        tags: ["investor", "QSR"],
      },
      {
        name: "Jennifer Chen",
        email: "jen.chen@brandcapital.com",
        company: "Brand Capital Partners",
        role: "Portfolio Manager",
        pipeline: "proposal",
        status: "hot",
        lastContact: now - 3 * oneHour,
        tags: ["PE", "franchise-investment"],
      },
    ];

    for (const contact of contacts) {
      await ctx.db.insert("contacts", contact);
    }

    // Seed Content Drafts
    const contentDrafts = [
      {
        title: "The Hidden Costs of Franchise Ownership",
        content: "Many prospective franchisees focus solely on the initial investment...",
        platform: "blog",
        status: "draft",
        author: "Penn AI Agent",
        tags: ["franchise-costs", "investment", "due-diligence"],
        createdAt: now - oneDay,
        updatedAt: now - 2 * oneHour,
      },
      {
        title: "Why 67% of Franchisees Fail in Year 3",
        content: "Industry data reveals alarming failure rates...",
        platform: "twitter",
        status: "review",
        author: "Penn AI Agent",
        tags: ["failure-rates", "statistics", "franchise-research"],
        createdAt: now - 2 * oneDay,
        updatedAt: now - oneHour,
      },
      {
        title: "McDonald's vs Burger King: FDD Breakdown",
        content: "Complete financial comparison of two QSR giants...",
        platform: "blog",
        status: "approved",
        author: "Atlas AI Agent",
        tags: ["comparison", "QSR", "McDonald's", "Burger-King"],
        createdAt: now - 3 * oneDay,
        updatedAt: now - 30 * 60 * 1000,
      },
    ];

    for (const draft of contentDrafts) {
      await ctx.db.insert("contentDrafts", draft);
    }

    // Seed Ecosystem Products
    const ecosystemProducts = [
      {
        name: "ZeeScores",
        slug: "zeescores",
        status: "Active",
        description: "Anonymous franchise reviews and ratings platform",
        healthScore: 85,
        metrics: { users: 1247, reviews: 892, monthly_growth: 12.3 },
        category: "Platform",
        url: "https://zeescores.com",
        lastUpdated: now - oneHour,
      },
      {
        name: "FreeFDDs",
        slug: "freedds",
        status: "Active",
        description: "Free franchise disclosure documents and analysis",
        healthScore: 78,
        metrics: { documents: 456, downloads: 3421, monthly_growth: 8.7 },
        category: "Data",
        url: "https://freedds.com",
        lastUpdated: now - 2 * oneHour,
      },
      {
        name: "643 Search Group",
        slug: "643-search",
        status: "Active",
        description: "Executive recruiting for home services",
        healthScore: 92,
        metrics: { placements: 23, pipeline: 45, monthly_growth: 15.2 },
        category: "Services",
        url: "https://643search.com",
        lastUpdated: now - 30 * 60 * 1000,
      },
      {
        name: "ZeeStaffer",
        slug: "zeestaffer",
        status: "Development",
        description: "Global talent staffing for franchisees",
        healthScore: 65,
        metrics: { candidates: 234, clients: 12, monthly_growth: 5.1 },
        category: "Platform",
        url: "https://zeestaffer.com",
        lastUpdated: now - 3 * oneHour,
      },
    ];

    for (const product of ecosystemProducts) {
      await ctx.db.insert("ecosystemProducts", product);
    }

    return { success: true, message: "Database seeded successfully" };
  },
});