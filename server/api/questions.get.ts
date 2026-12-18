import { asc, eq, sql } from "drizzle-orm";
import type { QuestionListItem } from "#shared/types";

const { questions, progress } = schema;
const LEVEL_ORDER = sql`case ${questions.level} when 'junior' then 0 when 'mid' then 1 else 2 end`;

export default defineEventHandler((event): QuestionListItem[] => {
  const rows = useDb()
    .select({
      id: questions.id,
      domain: questions.domain,
      category: questions.category,
      level: questions.level,
      question: questions.question,
      status: statusSql,
      notes: progress.notes,
    })
    .from(questions)
    .leftJoin(progress, eq(progress.questionId, questions.id))
    .where(questionFilters(event))
    .orderBy(asc(LEVEL_ORDER), asc(questions.position))
    .all();
  return rows.map(({ notes, ...r }) => ({ ...r, status: r.status as QuestionListItem["status"], hasNotes: !!notes }));
});
