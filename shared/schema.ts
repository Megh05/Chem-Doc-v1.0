import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  supplierDocument: text("supplier_document"),
  template: text("template"),
  fieldMappings: jsonb("field_mappings").default({}),
  ocrResult: jsonb("ocr_result"),
  llmMappings: jsonb("llm_mappings"),
  status: text("status").notNull().default("draft"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  content: text("content").notNull(),
  placeholders: jsonb("placeholders").default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
});

export const fieldMappingSchema = z.object({
  key: z.string(),
  value: z.string(),
  confidence: z.number().optional(),
  source: z.enum(["ocr", "llm", "manual"]).optional(),
});

export const ocrResultSchema = z.object({
  text: z.string(),
  confidence: z.number(),
  blocks: z.array(z.object({
    text: z.string(),
    confidence: z.number(),
    bbox: z.array(z.number()),
  })),
});

export const llmMappingSchema = z.object({
  field: z.string(),
  value: z.string(),
  confidence: z.number(),
  reasoning: z.string(),
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;
export type FieldMapping = z.infer<typeof fieldMappingSchema>;
export type OCRResult = z.infer<typeof ocrResultSchema>;
export type LLMMapping = z.infer<typeof llmMappingSchema>;
