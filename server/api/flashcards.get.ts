import { and, asc, eq, isNotNull, isNull, lte, or, sql } from "drizzle-orm";

const { questions, progress } = schema;

/**
 * Today's flashcard queue for the current filters: cards that are due first (oldest due first),
 * then up to `newLimit` cards never reviewed, in content order (junior before senior).
 */
export default defineEventHandler((event) => {
  const query = getQuery(event);
  const newLimit = Math.min(100, Math.max(0, Number(query.newLimit ?? 15) || 0));
  const filters = questionFilters(event);
  const now = new Date().toISOString();
  const db = useDb();
  const base = () =>
    db
      .select({ id: questions.id, dueAt: progress.dueAt })
      .from(questions)
      .leftJoin(progress, eq(progress.questionId, questions.id));

  const due = base()
    .where(and(filters, isNotNull(progress.dueAt), lte(progress.dueAt, now)))
    .orderBy(asc(progress.dueAt))
    .all();
  const fresh = base()
    .where(and(filters, or(isNull(progress.dueAt), isNull(progress.questionId))))
    .orderBy(asc(sql`case ${questions.level} when 'junior' then 0 when 'mid' then 1 else 2 end`), asc(questions.position))
    .limit(newLimit)
    .all();
  const later = base()
    .where(and(filters, isNotNull(progress.dueAt), sql`${progress.dueAt} > ${now}`))
    .orderBy(asc(progress.dueAt))
    .limit(1)
    .get();

  return { ids: [...due, ...fresh].map((r) => r.id), dueCount: due.length, newCount: fresh.length, nextDueAt: later?.dueAt ?? null };
});
