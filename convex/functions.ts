import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Activities
export const getActivities = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    return await ctx.db
      .query("activities")
      .order("desc")
      .take(limit);
  },
});

export const addActivity = mutation({
  args: {
    type: v.string(),
    description: v.string(),
    metadata: v.optional(v.any()),
    userId: v.optional(v.string()),
    sessionId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("activities", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

// Calendar Events
export const getCalendarEvents = query({
  args: { 
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()) 
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("calendarEvents");
    
    if (args.startTime) {
      query = query.filter((q) => q.gte(q.field("startTime"), args.startTime!));
    }
    if (args.endTime) {
      query = query.filter((q) => q.lte(q.field("endTime"), args.endTime!));
    }
    
    return await query.order("asc").collect();
  },
});

export const createCalendarEvent = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    location: v.optional(v.string()),
    attendees: v.optional(v.array(v.string())),
    eventType: v.string(),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("calendarEvents", args);
  },
});

// Tasks
export const getTasks = query({
  args: { 
    category: v.optional(v.string()),
    status: v.optional(v.string()),
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("tasks");
    
    if (args.category) {
      query = query.filter((q) => q.eq(q.field("category"), args.category));
    }
    if (args.status) {
      query = query.filter((q) => q.eq(q.field("status"), args.status));
    }
    
    const limit = args.limit ?? 100;
    return await query.order("desc").take(limit);
  },
});

export const createTask = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    category: v.string(),
    priority: v.number(),
    status: v.string(),
    assignedTo: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    effort: v.optional(v.string()),
    reasoning: v.optional(v.string()),
    nextAction: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("tasks", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateTask = mutation({
  args: {
    id: v.id("tasks"),
    updates: v.object({
      title: v.optional(v.string()),
      description: v.optional(v.string()),
      status: v.optional(v.string()),
      priority: v.optional(v.number()),
      assignedTo: v.optional(v.string()),
      dueDate: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.id, {
      ...args.updates,
      updatedAt: Date.now(),
    });
  },
});

// Content Drafts
export const getContentDrafts = query({
  args: { 
    status: v.optional(v.string()),
    platform: v.optional(v.string()),
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("contentDrafts");
    
    if (args.status) {
      query = query.filter((q) => q.eq(q.field("status"), args.status));
    }
    if (args.platform) {
      query = query.filter((q) => q.eq(q.field("platform"), args.platform));
    }
    
    const limit = args.limit ?? 50;
    return await query.order("desc").take(limit);
  },
});

export const createContentDraft = mutation({
  args: {
    title: v.string(),
    content: v.string(),
    platform: v.string(),
    status: v.string(),
    author: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("contentDrafts", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Contacts
export const getContacts = query({
  args: { 
    pipeline: v.optional(v.string()),
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("contacts");
    
    if (args.pipeline) {
      query = query.filter((q) => q.eq(q.field("pipeline"), args.pipeline));
    }
    
    const limit = args.limit ?? 100;
    return await query.order("desc").take(limit);
  },
});

export const createContact = mutation({
  args: {
    name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    role: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    pipeline: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("contacts", args);
  },
});

// Ecosystem Products
export const getEcosystemProducts = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    let query = ctx.db.query("ecosystemProducts");
    
    if (args.status) {
      query = query.filter((q) => q.eq(q.field("status"), args.status));
    }
    
    return await query.order("desc").collect();
  },
});

export const getEcosystemProductBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("ecosystemProducts")
      .filter((q) => q.eq(q.field("slug"), args.slug))
      .first();
  },
});

export const updateEcosystemProduct = mutation({
  args: {
    id: v.id("ecosystemProducts"),
    updates: v.object({
      name: v.optional(v.string()),
      status: v.optional(v.string()),
      description: v.optional(v.string()),
      healthScore: v.optional(v.number()),
      metrics: v.optional(v.any()),
    }),
  },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.id, {
      ...args.updates,
      lastUpdated: Date.now(),
    });
  },
});