<script setup lang="ts">
import {
  DOMAIN_LABELS,
  DOMAINS,
  LEVEL_COLORS,
  LEVEL_LABELS,
  LEVELS,
  STATUS_COLORS,
  STATUS_LABELS,
  STATUSES,
  type Domain,
  type Level,
  type Status,
} from "#shared/types";

const toast = useToast();
const { filters, query, setFilters, clear } = useQuestionFilters();
const { data: meta } = await useMeta();
const { data, status: fetchStatus } = await useFetch("/api/questions", { query });
const items = computed(() => data.value ?? []);

// --- Filter controls ---
const domainOptions = DOMAINS.map((value) => ({ label: DOMAIN_LABELS[value], value }));
const levelOptions = LEVELS.map((value) => ({ label: LEVEL_LABELS[value], value }));
const statusOptions = STATUSES.map((value) => ({ label: STATUS_LABELS[value], value }));
const categoryOptions = computed(() =>
  (meta.value?.categories ?? [])
    .filter((c) => !filters.value.domain.length || filters.value.domain.includes(c.domain))
    .map((c) => ({ label: c.category, value: c.slug, description: DOMAIN_LABELS[c.domain] })),
);
const tagOptions = computed(() => (meta.value?.tags ?? []).map((t) => ({ label: `#${t.tag} (${t.count})`, value: t.tag })));

const search = ref(filters.value.q);
watchDebounced(search, (q) => setFilters({ q }), { debounce: 300 });
const hasFilters = computed(() => Object.keys(query.value).length > 0);

// --- Selection ---
const selectedId = ref<string | null>(null);
watch(
  items,
  (list) => {
    if (!list.some((i) => i.id === selectedId.value)) selectedId.value = list[0]?.id ?? null;
  },
  { immediate: true },
);
const selectedIndex = computed(() => items.value.findIndex((i) => i.id === selectedId.value));
function select(id: string) {
  selectedId.value = id;
  nextTick(() => document.getElementById(`q-${CSS.escape(id)}`)?.scrollIntoView({ block: "nearest" }));
}
function move(step: number) {
  const next = items.value[selectedIndex.value + step];
  if (next) select(next.id);
}

// --- Status ---
async function setStatus(status: Status, id = selectedId.value) {
  if (!id) return;
  const item = items.value.find((i) => i.id === id);
  const previous = item?.status;
  if (item) item.status = status;
  try {
    await $fetch(`/api/questions/${encodeURIComponent(id)}/status`, { method: "PUT", body: { status } });
  } catch {
    if (item && previous) item.status = previous;
    toast.add({ title: "Nie udało się zapisać statusu", color: "error" });
    return;
  }
  refreshNuxtData([`question-${id}`, "meta"]);
}

defineShortcuts({
  j: () => move(1),
  arrowdown: () => move(1),
  k: () => move(-1),
  arrowup: () => move(-1),
  1: () => setStatus("dont_know"),
  2: () => setStatus("partial"),
  3: () => setStatus("know"),
  0: () => setStatus("new"),
});
</script>

<template>
  <UDashboardPanel id="questions-list" :default-size="36" :min-size="26" :max-size="55" resizable>
    <template #header>
      <UDashboardNavbar title="Pytania">
        <template #trailing>
          <UBadge :label="String(items.length)" variant="subtle" />
        </template>
        <template #right>
          <UButton
            label="Fiszki z tych filtrów"
            icon="i-lucide-layers"
            size="sm"
            variant="soft"
            :to="{ path: '/flashcards', query }"
          />
        </template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <div class="flex flex-col gap-2 w-full py-2">
          <UInput v-model="search" icon="i-lucide-search" placeholder="Szukaj w pytaniach i odpowiedziach" size="sm" class="w-full" />
          <div class="flex flex-wrap gap-2">
            <USelectMenu
              :model-value="filters.domain"
              :items="domainOptions"
              value-key="value"
              multiple
              placeholder="Dziedzina"
              size="sm"
              class="w-36"
              @update:model-value="setFilters({ domain: $event as Domain[], category: [] })"
            />
            <USelectMenu
              :model-value="filters.level"
              :items="levelOptions"
              value-key="value"
              multiple
              placeholder="Poziom"
              size="sm"
              class="w-32"
              @update:model-value="setFilters({ level: $event as Level[] })"
            />
            <USelectMenu
              :model-value="filters.status"
              :items="statusOptions"
              value-key="value"
              multiple
              placeholder="Status"
              size="sm"
              class="w-36"
              @update:model-value="setFilters({ status: $event as Status[] })"
            />
            <USelectMenu
              :model-value="filters.category"
              :items="categoryOptions"
              value-key="value"
              multiple
              placeholder="Kategoria"
              size="sm"
              class="w-44"
              @update:model-value="setFilters({ category: $event as string[] })"
            />
            <USelectMenu
              :model-value="filters.tag || undefined"
              :items="tagOptions"
              value-key="value"
              placeholder="Tag"
              size="sm"
              class="w-36"
              @update:model-value="setFilters({ tag: ($event as string) ?? '' })"
            />
            <UButton v-if="hasFilters" label="Wyczyść" icon="i-lucide-x" size="sm" color="neutral" variant="ghost" @click="clear(); search = ''" />
          </div>
        </div>
      </UDashboardToolbar>
    </template>

    <template #body>
      <div v-if="!items.length && fetchStatus !== 'pending'" class="p-8 text-center text-muted">
        <p>Brak pytań dla tych filtrów.</p>
      </div>
      <div class="-mx-4 sm:-mx-6 divide-y divide-default">
        <button
          v-for="item in items"
          :id="`q-${item.id}`"
          :key="item.id"
          type="button"
          class="w-full text-left px-4 py-3 border-l-2 transition-colors focus-visible:outline-none"
          :class="item.id === selectedId ? 'border-primary bg-elevated' : 'border-transparent hover:bg-elevated/50'"
          @click="selectedId = item.id"
        >
          <p class="text-sm font-medium text-highlighted line-clamp-2">{{ item.question }}</p>
          <div class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
            <UBadge :label="LEVEL_LABELS[item.level]" :color="LEVEL_COLORS[item.level]" variant="subtle" size="sm" />
            <span class="text-muted truncate">{{ DOMAIN_LABELS[item.domain] }} · {{ item.category }}</span>
            <span class="ml-auto flex items-center gap-1.5">
              <UIcon v-if="item.hasNotes" name="i-lucide-notebook-pen" class="size-3.5 text-muted" title="Masz notatki" />
              <UBadge v-if="item.status !== 'new'" :label="STATUS_LABELS[item.status]" :color="STATUS_COLORS[item.status]" variant="outline" size="sm" />
            </span>
          </div>
        </button>
      </div>
    </template>
  </UDashboardPanel>

  <UDashboardPanel id="questions-detail" class="hidden lg:flex">
    <template #header>
      <UDashboardNavbar title="Odpowiedź">
        <template #right>
          <div class="hidden xl:flex items-center gap-3 text-xs text-muted">
            <span><UKbd value="J" /> <UKbd value="K" /> poruszanie</span>
            <span><UKbd value="1" /> <UKbd value="2" /> <UKbd value="3" /> status</span>
            <span><UKbd value="E" /> po angielsku</span>
          </div>
        </template>
      </UDashboardNavbar>
    </template>
    <template #body>
      <QuestionDetail v-if="selectedId" :id="selectedId" :key="selectedId" @status="setStatus($event)" />
      <p v-else class="p-8 text-center text-muted">Wybierz pytanie z listy.</p>
    </template>
  </UDashboardPanel>
</template>
