<script setup lang="ts">
import { DOMAIN_ICONS, DOMAIN_LABELS, DOMAINS, LEVEL_LABELS, LEVELS, STATUS_LABELS, type Domain, type Level, type Status } from "#shared/types";

const { data: meta } = await useMeta();

type Counts = Partial<Record<Status, number>>;

function counts(domain?: Domain, level?: Level): Counts {
  const out: Counts = {};
  for (const r of meta.value?.stats ?? []) {
    if ((domain && r.domain !== domain) || (level && r.level !== level)) continue;
    out[r.status] = (out[r.status] ?? 0) + r.count;
  }
  return out;
}
const sum = (c: Counts) => Object.values(c).reduce((s, n) => s + (n ?? 0), 0);
const knownPct = (c: Counts) => (sum(c) ? Math.round(((c.know ?? 0) / sum(c)) * 100) : 0);

const overall = computed(() => counts());
const categoriesOf = (domain: Domain) => meta.value?.categories.filter((c) => c.domain === domain) ?? [];
</script>

<template>
  <UDashboardPanel id="overview">
    <template #header>
      <UDashboardNavbar title="Przegląd">
        <template #right>
          <UButton
            :label="meta?.due ? `Powtórki: ${meta.due}` : 'Ucz się z fiszek'"
            icon="i-lucide-layers"
            to="/flashcards"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div v-if="!meta?.total" class="p-8 text-center text-muted space-y-2">
        <p>Baza jest pusta. Dodaj pliki JSON do <code>content/</code> (format w <code>content/SCHEMA.md</code>) i kliknij „Przeładuj treści”.</p>
      </div>

      <div v-else class="space-y-6">
        <UCard>
          <div class="flex flex-wrap items-center gap-x-8 gap-y-3">
            <div>
              <p class="text-3xl font-semibold tabular-nums">{{ knownPct(overall) }}%</p>
              <p class="text-sm text-muted">umiesz wyjaśnić</p>
            </div>
            <div class="flex-1 min-w-60 space-y-2">
              <ProgressBar :counts="overall" />
              <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span v-for="s in (['know', 'partial', 'dont_know', 'new'] as const)" :key="s">
                  <NuxtLink :to="{ path: '/questions', query: { status: s } }" class="hover:text-highlighted">
                    {{ STATUS_LABELS[s] }}: <span class="font-medium text-default">{{ overall[s] ?? 0 }}</span>
                  </NuxtLink>
                </span>
              </div>
            </div>
          </div>
        </UCard>

        <div class="grid gap-4 xl:grid-cols-2">
          <UCard v-for="domain in DOMAINS" :key="domain">
            <template #header>
              <div class="flex items-center justify-between gap-2">
                <NuxtLink :to="{ path: '/questions', query: { domain } }" class="flex items-center gap-2 font-semibold hover:text-primary">
                  <UIcon :name="DOMAIN_ICONS[domain]" class="size-5" />
                  {{ DOMAIN_LABELS[domain] }}
                </NuxtLink>
                <span class="text-sm text-muted tabular-nums">{{ counts(domain).know ?? 0 }} / {{ sum(counts(domain)) }}</span>
              </div>
            </template>

            <div class="space-y-3">
              <NuxtLink
                v-for="level in LEVELS"
                :key="level"
                :to="{ path: '/questions', query: { domain, level } }"
                class="grid grid-cols-[4rem_1fr_4rem] items-center gap-3 text-sm group"
              >
                <span class="text-muted group-hover:text-highlighted">{{ LEVEL_LABELS[level] }}</span>
                <ProgressBar :counts="counts(domain, level)" />
                <span class="text-right tabular-nums text-muted">{{ sum(counts(domain, level)) }}</span>
              </NuxtLink>
            </div>

            <template v-if="categoriesOf(domain).length" #footer>
              <div class="flex flex-wrap gap-1.5">
                <UButton
                  v-for="c in categoriesOf(domain)"
                  :key="c.slug"
                  :label="`${c.category} · ${c.count}`"
                  :to="{ path: '/questions', query: { domain, category: c.slug } }"
                  size="xs"
                  color="neutral"
                  variant="soft"
                />
              </div>
            </template>
          </UCard>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
