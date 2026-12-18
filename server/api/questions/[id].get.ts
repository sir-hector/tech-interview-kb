import { eq } from "drizzle-orm";
import type { QuestionDetail } from "#shared/types";

const { questions, progress } = schema;

export default defineEventHandler((event): QuestionDetail => {
  const id = getRouterParam(event, "id")!;
  const row = useDb()
    .select({ q: questions, p: progress })
    .from(questions)
    .leftJoin(progress, eq(progress.questionId, questions.id))
    .where(eq(questions.id, id))
    .get();
  if (!row) throw createError({ statusCode: 404, statusMessage: "Question not found" });
  const { q, p } = row;
  return {
    id: q.id,
    domain: q.domain,
    category: q.category,
    categorySlug: q.categorySlug,
    level: q.level,
    question: q.question,
    questionEn: q.questionEn,
    answer: q.answer,
    example: q.example,
    followUps: q.followUps,
    links: q.links,
    tags: q.tags,
    source: q.source,
    status: p?.status ?? "new",
    notes: p?.notes ?? "",
    hasNotes: !!p?.notes,
    dueAt: p?.dueAt ?? null,
    reps: p?.reps ?? 0,
    ease: p?.ease ?? 2.5,
    intervalDays: p?.intervalDays ?? 0,
  };
});
