import type { LocationQuery } from "vue-router";
import { DOMAINS, LEVELS, STATUSES, type Domain, type Level, type Status } from "#shared/types";

export interface QuestionFilters {
  domain: Domain[];
  level: Level[];
  status: Status[];
  category: string[];
  tag: string;
  q: string;
}

const list = (v: LocationQuery[string] | undefined) => (typeof v === "string" && v ? v.split(",") : []);
const only = <T extends string>(values: string[], allowed: readonly T[]) => values.filter((v): v is T => allowed.includes(v as T));

/** Filters live in the URL so a filtered view can be bookmarked and survives reloads. */
export function useQuestionFilters() {
  const route = useRoute();
  const router = useRouter();

  const filters = computed<QuestionFilters>(() => ({
    domain: only(list(route.query.domain), DOMAINS),
    level: only(list(route.query.level), LEVELS),
    status: only(list(route.query.status), STATUSES),
    category: list(route.query.category),
    tag: typeof route.query.tag === "string" ? route.query.tag : "",
    q: typeof route.query.q === "string" ? route.query.q : "",
  }));

  const query = computed(() => toQuery(filters.value));

  function setFilters(patch: Partial<QuestionFilters>) {
    router.replace({ query: toQuery({ ...filters.value, ...patch }) });
  }

  return { filters, query, setFilters, clear: () => router.replace({ query: {} }) };
}

export function toQuery(f: Partial<QuestionFilters>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(f)) {
    const s = Array.isArray(v) ? v.join(",") : (v ?? "");
    if (s) out[k] = s;
  }
  return out;
}
