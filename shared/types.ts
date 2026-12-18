// Types and constants shared by the server and the browser (no Node APIs here).

export const DOMAINS = ["frontend", "backend", "architecture", "ai"] as const;
export type Domain = (typeof DOMAINS)[number];

export const LEVELS = ["junior", "mid", "senior"] as const;
export type Level = (typeof LEVELS)[number];

/** How well the user can answer a question. `new` = not assessed yet. */
export const STATUSES = ["new", "dont_know", "partial", "know"] as const;
export type Status = (typeof STATUSES)[number];

/** Flashcard self-assessment, Anki style. */
export const GRADES = ["again", "hard", "good", "easy"] as const;
export type Grade = (typeof GRADES)[number];

export const DOMAIN_LABELS: Record<Domain, string> = {
  frontend: "Frontend",
  backend: "Backend",
  architecture: "Architektura",
  ai: "AI",
};

export const DOMAIN_ICONS: Record<Domain, string> = {
  frontend: "i-lucide-monitor",
  backend: "i-lucide-server",
  architecture: "i-lucide-network",
  ai: "i-lucide-sparkles",
};

export const LEVEL_LABELS: Record<Level, string> = { junior: "Junior", mid: "Mid", senior: "Senior" };

export const STATUS_LABELS: Record<Status, string> = {
  new: "Nieoceniane",
  dont_know: "Nie znam",
  partial: "Ogarniam",
  know: "Umiem wyjaśnić",
};

export const STATUS_COLORS = {
  new: "neutral",
  dont_know: "error",
  partial: "warning",
  know: "success",
} as const satisfies Record<Status, string>;

export const LEVEL_COLORS = { junior: "info", mid: "primary", senior: "secondary" } as const satisfies Record<Level, string>;

export interface Link {
  title: string;
  url: string;
}

/** One entry of `content/<domain>/<category>.json`, see content/SCHEMA.md. */
export interface ContentQuestion {
  id: string;
  level: Level;
  question: string;
  questionEn?: string;
  answer: string;
  example?: string;
  followUps?: string[];
  links?: Link[];
  tags?: string[];
  source?: string;
}

export interface ContentFile {
  domain: Domain;
  category: string;
  categorySlug: string;
  questions: ContentQuestion[];
}

export interface QuestionListItem {
  id: string;
  domain: Domain;
  category: string;
  level: Level;
  question: string;
  status: Status;
  hasNotes: boolean;
}

export interface QuestionDetail extends QuestionListItem {
  categorySlug: string;
  questionEn: string | null;
  answer: string;
  example: string | null;
  followUps: string[];
  links: Link[];
  tags: string[];
  source: string | null;
  notes: string;
  dueAt: string | null;
  reps: number;
  ease: number;
  intervalDays: number;
}
