import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  activities: defineTable({
    type: v.string(),
    description: v.string(),
    timestamp: v.number(),
    metadata: v.optional(v.any()),
    userId: v.optional(v.string()),
    sessionId: v.optional(v.string()),
  }).index("by_timestamp", ["timestamp"]),

  calendarEvents: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    location: v.optional(v.string()),
    attendees: v.optional(v.array(v.string())),
    eventType: v.string(),
    color: v.optional(v.string()),
    reminders: v.optional(v.array(v.number())),
  }).index("by_start_time", ["startTime"]),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    category: v.string(),
    priority: v.number(),
    status: v.string(),
    assignedTo: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
    effort: v.optional(v.string()),
    reasoning: v.optional(v.string()),
    nextAction: v.optional(v.string()),
  }).index("by_category", ["category"]).index("by_priority", ["priority"]).index("by_status", ["status"]),

  contacts: defineTable({
    name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    role: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    lastContact: v.optional(v.number()),
    notes: v.optional(v.string()),
    pipeline: v.optional(v.string()),
    status: v.optional(v.string()),
  }).index("by_name", ["name"]).index("by_company", ["company"]),

  contentDrafts: defineTable({
    title: v.string(),
    content: v.string(),
    platform: v.string(),
    status: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
    publishedAt: v.optional(v.number()),
    author: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    metadata: v.optional(v.any()),
  }).index("by_status", ["status"]).index("by_platform", ["platform"]),

  ecosystemProducts: defineTable({
    name: v.string(),
    slug: v.string(),
    status: v.string(),
    description: v.optional(v.string()),
    healthScore: v.optional(v.number()),
    metrics: v.optional(v.any()),
    lastUpdated: v.number(),
    category: v.optional(v.string()),
    url: v.optional(v.string()),
  }).index("by_slug", ["slug"]).index("by_status", ["status"]),
});