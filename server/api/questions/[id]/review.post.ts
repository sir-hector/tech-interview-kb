import { eq } from "drizzle-orm";
import { review } from "#shared/srs";
import { GRADES, type Grade } from "#shared/types";

const { progress, reviews } = schema;

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id")!;
  const { grade } = await readBody<{ grade: Grade }>(event);
  if (!GRADES.includes(grade)) throw createError({ statusCode: 400, statusMessage: "Bad grade" });
  requireQuestion(id);

  const db = useDb();
  const current = db.select().from(progress).where(eq(progress.questionId, id)).get();
  const next = review(current ?? { ease: 2.5, intervalDays: 0, reps: 0 }, grade);
  const dueAt = new Date(Date.now() + next.dueInDays * 86_400_000).toISOString();

  db.transaction(() => {
    upsertProgress(id, { ease: next.ease, intervalDays: next.intervalDays, reps: next.reps, dueAt, status: next.status });
    db.insert(reviews).values({ questionId: id, grade }).run();
  });
  return { dueAt, status: next.status };
});
