import { and, eq, inArray, like, or, sql, type SQL } from "drizzle-orm";
import type { H3Event } from "h3";
import { DOMAINS, LEVELS, STATUSES } from "#shared/types";

const { questions, progress } = schema;

/** `coalesce(progress.status, 'new')`: questions without a progress row count as new. */
export const statusSql = sql<string>`coalesce(${progress.status}, 'new')`;

const list = (v: unknown) =>
  (Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : []).map(String).filter(Boolean);

/** WHERE clause from the URL filters shared by the question list and the flashcards. */
export function questionFilters(event: H3Event): SQL | undefined {
  const q = getQuery(event);
  const domains = list(q.domain).filter((d) => DOMAINS.includes(d as never)) as (typeof DOMAINS)[number][];
  const levels = list(q.level).filter((l) => LEVELS.includes(l as never)) as (typeof LEVELS)[number][];
  const statuses = list(q.status).filter((s) => STATUSES.includes(s as never));
  const categories = list(q.category);
  const tag = typeof q.tag === "string" ? q.tag.toLowerCase() : "";
  const search = typeof q.q === "string" ? q.q.trim() : "";

  const conds: (SQL | undefined)[] = [
    domains.length ? inArray(questions.domain, domains) : undefined,
    levels.length ? inArray(questions.level, levels) : undefined,
    categories.length ? inArray(questions.categorySlug, categories) : undefined,
    statuses.length ? inArray(statusSql, statuses) : undefined,
    tag ? sql`exists (select 1 from json_each(${questions.tags}) where value = ${tag})` : undefined,
  ];
  for (const word of search.split(/\s+/).filter(Boolean)) {
    const p = `%${word}%`;
    conds.push(
      or(
        like(questions.question, p),
        like(questions.questionEn, p),
        like(questions.answer, p),
        like(questions.tags, p),
        like(questions.category, p),
      ),
    );
  }
  return and(...conds);
}

export function requireQuestion(id: string) {
  const row = useDb().select({ id: questions.id }).from(questions).where(eq(questions.id, id)).get();
  if (!row) throw createError({ statusCode: 404, statusMessage: "Question not found" });
}

/** Insert-or-update the progress row of one question. */
export function upsertProgress(questionId: string, values: Partial<typeof progress.$inferInsert>) {
  useDb()
    .insert(progress)
    .values({ questionId, ...values })
    .onConflictDoUpdate({ target: progress.questionId, set: { ...values, updatedAt: sql`(datetime('now'))` } })
    .run();
}
