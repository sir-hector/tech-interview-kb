<script setup lang="ts">
import { formatInterval, review } from "#shared/srs";
import {
  DOMAIN_LABELS,
  DOMAINS,
  LEVEL_COLORS,
  LEVEL_LABELS,
  LEVELS,
  type Domain,
  type Grade,
  type Level,
  type QuestionDetail,
} from "#shared/types";

const toast = useToast();
const { filters, query, setFilters } = useQuestionFilters();

const domainOptions = DOMAINS.map((value) => ({ label: DOMAIN_LABELS[value], value }));
const levelOptions = LEVELS.map((value) => ({ label: LEVEL_LABELS[value], value }));
const newLimit = useLocalStorage("flashcards-new-limit", 15);

// --- Session ---
const queue = ref<string[]>([]);
const done = ref(0);
const sessionInfo = ref<{ dueCount: number; newCount: number; nextDueAt: string | null } | null>(null);
const card = ref<QuestionDetail | null>(null);
const revealed = ref(false);
const loading = ref(false);

async function startSession() {
  loading.value = true;
  try {
    const r = await $fetch("/api/flashcards", { query: { ...query.value, newLimit: newLimit.value } });
    queue.value = r.ids;
    sessionInfo.value = r;
    done.value = 0;
    await loadCard();
  } finally {
    loading.value = false;
  }
}

async function loadCard() {
  revealed.value = false;
  const id = queue.value[0];
  card.value = id ? await $fetch<QuestionDetail>(`/api/questions/${encodeURIComponent(id)}`) : null;
}

await startSession();
watch(query, startSession);
watch(newLimit, useDebounceFn(startSession, 400));

const preview = computed(() =>
  card.value
    ? Object.fromEntries(
        (["again", "hard", "good", "easy"] as const).map((g) => [g, formatInterval(review(card.value!, g).dueInDays)]),
      )
    : {},
);

async function grade(g: Grade) {
  const c = card.value;
  if (!c || !revealed.value) return;
  try {
    await $fetch(`/api/questions/${encodeURIComponent(c.id)}/review`, { method: "POST", body: { grade: g } });
  } catch {
    toast.add({ title: "Nie udało się zapisać oceny", color: "error" });
    return;
  }
  queue.value.shift();
  // A forgotten card comes back at the end of this session.
  if (g === "again") queue.value.push(c.id);
  else done.value++;
  refreshNuxtData("meta");
  await loadCard();
}

const grades = [
  { grade: "again", label: "Nie wiem", color: "error", key: "1" },
  { grade: "hard", label: "Trudne", color: "warning", key: "2" },
  { grade: "good", label: "Dobrze", color: "success", key: "3" },
  { grade: "easy", label: "Łatwe", color: "info", key: "4" },
] as const;

defineShortcuts({
  " ": () => (revealed.value = true),
  enter: () => (revealed.value = true),
  1: () => grade("again"),
  2: () => grade("hard"),
  3: () => grade("good"),
  4: () => grade("easy"),
});

const total = computed(() => done.value + new Set(queue.value).size);
const nextDue = computed(() => {
  const at = sessionInfo.value?.nextDueAt;
  return at ? new Date(at).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : null;
});
</script>

<template>
  <UDashboardPanel id="flashcards">
    <template #header>
      <UDashboardNavbar title="Fiszki">
        <template #trailing>
          <UBadge v-if="total" :label="`${done} / ${total}`" variant="subtle" />
        </template>
        <template #right>
          <div class="hidden xl:flex items-center gap-3 text-xs text-muted">
            <span><UKbd value="Spacja" /> pokaż odpowiedź</span>
            <span><UKbd value="1" />–<UKbd value="4" /> ocena</span>
          </div>
        </template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <div class="flex flex-wrap items-center gap-2 py-2">
          <USelectMenu
            :model-value="filters.domain"
            :items="domainOptions"
            value-key="value"
            multiple
            placeholder="Wszystkie dziedziny"
            size="sm"
            class="w-44"
            @update:model-value="setFilters({ domain: $event as Domain[], category: [] })"
          />
          <USelectMenu
            :model-value="filters.level"
            :items="levelOptions"
            value-key="value"
            multiple
            placeholder="Każdy poziom"
            size="sm"
            class="w-36"
            @update:model-value="setFilters({ level: $event as Level[] })"
          />
          <UFormField label="Nowych na sesję" orientation="horizontal" size="sm" class="ml-2">
            <UInputNumber v-model="newLimit" :min="0" :max="100" :step="5" size="sm" class="w-28" />
          </UFormField>
          <span v-if="filters.category.length || filters.tag || filters.q || filters.status.length" class="text-xs text-muted">
            + filtry z listy pytań
          </span>
        </div>
      </UDashboardToolbar>
    </template>

    <template #body>
      <div v-if="loading && !card" class="p-8 text-center text-muted">Ładuję…</div>

      <div v-else-if="!card" class="max-w-xl mx-auto p-8 text-center space-y-3">
        <UIcon name="i-lucide-party-popper" class="size-10 text-primary" />
        <p class="text-lg font-semibold">{{ done ? `Koniec sesji: ${done} kart` : "Nic do powtórki" }}</p>
        <p class="text-muted text-sm">
          <template v-if="nextDue">Następna powtórka: {{ nextDue }}.</template>
          Zwiększ liczbę nowych kart albo zmień filtry, żeby uczyć się dalej.
        </p>
        <UButton label="Nowa sesja" icon="i-lucide-rotate-ccw" @click="startSession" />
      </div>

      <div v-else class="max-w-3xl mx-auto w-full space-y-6 pb-24">
        <UCard>
          <div class="space-y-3">
            <div class="flex flex-wrap items-center gap-1.5 text-xs">
              <UBadge :label="LEVEL_LABELS[card.level]" :color="LEVEL_COLORS[card.level]" variant="subtle" />
              <UBadge :label="DOMAIN_LABELS[card.domain]" color="neutral" variant="subtle" />
              <UBadge :label="card.category" color="neutral" variant="outline" />
              <UBadge v-if="card.reps === 0" label="Nowa" color="primary" variant="soft" />
            </div>
            <h2 class="text-xl font-semibold text-highlighted leading-snug">{{ card.question }}</h2>
            <p v-if="card.questionEn" class="text-sm text-muted italic">{{ card.questionEn }}</p>
          </div>
        </UCard>

        <div v-if="!revealed" class="text-center space-y-2">
          <p class="text-sm text-muted">Odpowiedz na głos albo w myślach, potem sprawdź.</p>
          <UButton label="Pokaż odpowiedź" icon="i-lucide-eye" size="lg" @click="revealed = true" />
        </div>

        <template v-else>
          <QuestionAnswer :q="card" />
          <div v-if="card.notes" class="rounded-md border border-default p-3 text-sm whitespace-pre-wrap">
            <p class="text-xs font-semibold uppercase tracking-wide text-muted mb-1">Moje notatki</p>
            {{ card.notes }}
          </div>
        </template>
      </div>

      <div
        v-if="card && revealed"
        class="sticky bottom-0 -mx-4 sm:-mx-6 border-t border-default bg-default/95 backdrop-blur px-4 py-3"
      >
        <div class="max-w-3xl mx-auto grid grid-cols-4 gap-2">
          <UButton
            v-for="g in grades"
            :key="g.grade"
            :color="g.color"
            variant="soft"
            block
            class="flex-col gap-0.5 py-2"
            @click="grade(g.grade)"
          >
            <span class="font-medium">{{ g.label }} <UKbd :value="g.key" size="sm" /></span>
            <span class="text-xs opacity-75">{{ preview[g.grade] }}</span>
          </UButton>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
