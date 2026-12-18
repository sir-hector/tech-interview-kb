import { sql } from "drizzle-orm";
import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { DOMAINS, GRADES, LEVELS, STATUSES, type Link } from "../../shared/types";

const now = sql`(datetime('now'))`;

/** Mirror of the JSON files in content/. Rebuilt on every server start; never edited by the app. */
export const questions = sqliteTable(
  "questions",
  {
    id: text("id").primaryKey(),
    domain: text("domain", { enum: DOMAINS }).notNull(),
    category: text("category").notNull(),
    categorySlug: text("category_slug").notNull(),
    level: text("level", { enum: LEVELS }).notNull(),
    question: text("question").notNull(),
    questionEn: text("question_en"),
    answer: text("answer").notNull(),
    example: text("example"),
    followUps: text("follow_ups", { mode: "json" }).$type<string[]>().notNull(),
    links: text("links", { mode: "json" }).$type<Link[]>().notNull(),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull(),
    source: text("source"),
    position: integer("position").notNull(),
  },
  (t) => [index("questions_domain_level").on(t.domain, t.level)],
);

/**
 * What the user knows. Keyed by question id but without a foreign key, so progress survives
 * a question being removed from content/ and coming back.
 */
export const progress = sqliteTable(
  "progress",
  {
    questionId: text("question_id").primaryKey(),
    status: text("status", { enum: STATUSES }).notNull().default("new"),
    notes: text("notes").notNull().default(""),
    // Spaced repetition (simplified SM-2).
    ease: real("ease").notNull().default(2.5),
    intervalDays: real("interval_days").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    dueAt: text("due_at"),
    updatedAt: text("updated_at").notNull().default(now),
  },
  (t) => [index("progress_due").on(t.dueAt)],
);

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionId: text("question_id").notNull(),
  grade: text("grade", { enum: GRADES }).notNull(),
  at: text("at").notNull().default(now),
});
