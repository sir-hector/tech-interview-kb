<script setup lang="ts">
import type { QuestionDetail } from "#shared/types";

defineProps<{ q: QuestionDetail }>();
</script>

<template>
  <div class="space-y-6">
    <section>
      <MDC :value="q.answer" :cache-key="`answer-${q.id}`" class="prose-answer" />
    </section>

    <section v-if="q.example">
      <h3 class="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Przykład</h3>
      <MDC :value="q.example" :cache-key="`example-${q.id}`" />
    </section>

    <section v-if="q.followUps.length">
      <h3 class="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Pytania dodatkowe</h3>
      <ul class="list-disc pl-5 space-y-1 text-sm">
        <li v-for="(f, i) in q.followUps" :key="i">{{ f }}</li>
      </ul>
    </section>

    <section v-if="q.links.length">
      <h3 class="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Źródła</h3>
      <ul class="space-y-1 text-sm">
        <li v-for="l in q.links" :key="l.url">
          <ULink :to="l.url" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-primary hover:underline">
            <UIcon name="i-lucide-external-link" class="size-3.5 shrink-0" />
            {{ l.title }}
          </ULink>
        </li>
      </ul>
    </section>

    <div v-if="q.tags.length || q.source" class="flex flex-wrap items-center gap-1.5">
      <UBadge v-if="q.source" :label="q.source" icon="i-lucide-book-open" color="secondary" variant="subtle" size="sm" />
      <UButton
        v-for="t in q.tags"
        :key="t"
        :label="`#${t}`"
        :to="{ path: '/questions', query: { tag: t } }"
        size="xs"
        color="neutral"
        variant="ghost"
      />
    </div>
  </div>
</template>
