<script setup lang="ts">
import { DOMAIN_LABELS, LEVEL_COLORS, LEVEL_LABELS, type Status } from "#shared/types";

const props = defineProps<{ id: string }>();
const emit = defineEmits<{ status: [Status] }>();
const toast = useToast();

const { data: q } = await useFetch(() => `/api/questions/${encodeURIComponent(props.id)}`, { key: `question-${props.id}` });

const showEn = ref(false);

// Notes save themselves a moment after typing stops.
const notes = ref(q.value?.notes ?? "");
const saved = ref(true);
watch(notes, () => (saved.value = false));
watchDebounced(
  notes,
  async (value) => {
    try {
      await $fetch(`/api/questions/${encodeURIComponent(props.id)}/notes`, { method: "PUT", body: { notes: value } });
      saved.value = true;
    } catch {
      toast.add({ title: "Nie udało się zapisać notatki", color: "error" });
    }
  },
  { debounce: 600 },
);

defineShortcuts({
  e: () => (showEn.value = !showEn.value),
});
</script>

<template>
  <article v-if="q" class="max-w-3xl space-y-6">
    <header class="space-y-3">
      <div class="flex flex-wrap items-center gap-1.5 text-xs">
        <UBadge :label="LEVEL_LABELS[q.level]" :color="LEVEL_COLORS[q.level]" variant="subtle" />
        <UBadge :label="DOMAIN_LABELS[q.domain]" color="neutral" variant="subtle" />
        <UBadge :label="q.category" color="neutral" variant="outline" />
      </div>
      <h2 class="text-xl font-semibold text-highlighted leading-snug">{{ q.question }}</h2>
      <div v-if="q.questionEn">
        <UButton
          :label="showEn ? q.questionEn : 'Pokaż po angielsku'"
          icon="i-lucide-languages"
          color="neutral"
          variant="link"
          size="sm"
          class="px-0 text-left whitespace-normal"
          @click="showEn = !showEn"
        />
      </div>
      <StatusPicker :status="q.status" @change="(s) => { q!.status = s; emit('status', s); }" />
    </header>

    <QuestionAnswer :q="q" />

    <section>
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">Moje notatki</h3>
        <span class="text-xs text-muted">{{ saved ? "Zapisane" : "Zapisuję…" }}</span>
      </div>
      <UTextarea v-model="notes" :rows="3" autoresize placeholder="Własne słowa, przykład z projektu, co mnie zaskoczyło…" class="w-full" />
    </section>
  </article>
</template>
