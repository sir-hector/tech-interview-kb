import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { duplicateIds, validateContentFile } from "#shared/content";
import type { ContentFile } from "#shared/types";

export interface SyncResult {
  files: number;
  questions: number;
  errors: string[];
}

/**
 * Replaces the `questions` table with what is in content/. Invalid files are skipped and reported;
 * the user's progress lives in another table and is untouched.
 */
export function syncContent(): SyncResult {
  const { contentDir } = useRuntimeConfig();
  const errors: string[] = [];
  const files: ContentFile[] = [];

  const names = readdirSync(contentDir, { recursive: true, encoding: "utf8" })
    .filter((n) => n.endsWith(".json"))
    .sort();
  for (const name of names) {
    try {
      const parsed = JSON.parse(readFileSync(join(contentDir, name), "utf8"));
      const problems = validateContentFile(parsed, name);
      if (problems.length) errors.push(...problems);
      else files.push(parsed);
    } catch (e) {
      errors.push(`${name}: ${(e as Error).message}`);
    }
  }
  const dupes = new Set(duplicateIds(files));
  if (dupes.size) errors.push(`duplicate ids (first occurrence kept): ${[...dupes].join(", ")}`);

  const db = useDb();
  const seen = new Set<string>();
  let position = 0;
  db.transaction((tx) => {
    tx.delete(schema.questions).run();
    for (const f of files) {
      for (const q of f.questions) {
        if (seen.has(q.id)) continue;
        seen.add(q.id);
        tx.insert(schema.questions)
          .values({
            id: q.id,
            domain: f.domain,
            category: f.category,
            categorySlug: f.categorySlug,
            level: q.level,
            question: q.question,
            questionEn: q.questionEn ?? null,
            answer: q.answer,
            example: q.example ?? null,
            followUps: q.followUps ?? [],
            links: q.links ?? [],
            tags: (q.tags ?? []).map((t) => t.toLowerCase()),
            source: q.source ?? null,
            position: position++,
          })
          .run();
      }
    }
  });

  return { files: files.length, questions: seen.size, errors };
}
