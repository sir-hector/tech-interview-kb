import { DOMAINS, LEVELS, type ContentFile } from "./types";

/** Problems in one parsed content file; empty when valid. */
export function validateContentFile(file: unknown, name: string): string[] {
  const errors: string[] = [];
  const err = (msg: string) => errors.push(`${name}: ${msg}`);
  if (!file || typeof file !== "object") return [`${name}: not an object`];
  const f = file as Partial<ContentFile>;

  if (!DOMAINS.includes(f.domain as never)) err(`unknown domain "${f.domain}"`);
  if (!f.category) err("missing category");
  if (!f.categorySlug) err("missing categorySlug");
  if (!Array.isArray(f.questions)) return [...errors, `${name}: questions is not an array`];

  f.questions.forEach((q, i) => {
    const at = `questions[${i}]${q?.id ? ` (${q.id})` : ""}`;
    if (!q?.id) err(`${at}: missing id`);
    if (!LEVELS.includes(q?.level)) err(`${at}: bad level "${q?.level}"`);
    if (!q?.question) err(`${at}: missing question`);
    if (!q?.answer) err(`${at}: missing answer`);
    for (const l of q?.links ?? []) {
      if (!l?.url || !/^https?:\/\//.test(l.url)) err(`${at}: bad link ${JSON.stringify(l)}`);
    }
  });
  return errors;
}

/** Ids used more than once across all files. */
export function duplicateIds(files: ContentFile[]): string[] {
  const seen = new Set<string>();
  const dupes = new Set<string>();
  for (const f of files) for (const q of f.questions) (seen.has(q.id) ? dupes : seen).add(q.id);
  return [...dupes];
}
