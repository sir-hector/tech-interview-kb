import { and, count, eq, isNotNull, lte, min, sql } from "drizzle-orm";
import type { Domain, Level, Status } from "#shared/types";

const { questions, progress, reviews } = schema;

export default defineEventHandler(() => {
  const db = useDb();

  const categories = db
    .select({
      domain: questions.domain,
      category: questions.category,
      slug: questions.categorySlug,
      count: count(),
      first: min(questions.position),
    })
    .from(questions)
    .groupBy(questions.domain, questions.categorySlug)
    .orderBy(min(questions.position))
    .all()
    .map(({ first: _first, ...c }) => c);

  const stats = db
    .select({ domain: questions.domain, level: questions.level, status: statusSql, count: count() })
    .from(questions)
    .leftJoin(progress, eq(progress.questionId, questions.id))
    .groupBy(questions.domain, questions.level, statusSql)
    .all() as { domain: Domain; level: Level; status: Status; count: number }[];

  const tagCounts = new Map<string, number>();
  for (const { tags } of db.select({ tags: questions.tags }).from(questions).all()) {
    for (const t of tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
  }
  const tags = [...tagCounts].sort((a, b) => b[1] - a[1]).map(([tag, n]) => ({ tag, count: n }));

  const due =
    db
      .select({ n: count() })
      .from(progress)
      .innerJoin(questions, eq(questions.id, progress.questionId))
      .where(and(isNotNull(progress.dueAt), lte(progress.dueAt, new Date().toISOString())))
      .get()?.n ?? 0;

  const reviewedToday =
    db
      .select({ n: count() })
      .from(reviews)
      .where(sql`date(${reviews.at}) = date('now')`)
      .get()?.n ?? 0;

  return { categories, stats, tags, due, reviewedToday, total: stats.reduce((s, r) => s + r.count, 0) };
});
