<script setup lang="ts">
import { STATUS_LABELS, type Status } from "#shared/types";

const props = defineProps<{ counts: Partial<Record<Status, number>> }>();

const total = computed(() => Object.values(props.counts).reduce((s, n) => s + (n ?? 0), 0));
const segments = computed(() =>
  (["know", "partial", "dont_know"] as const).map((status) => ({
    status,
    n: props.counts[status] ?? 0,
    pct: total.value ? ((props.counts[status] ?? 0) / total.value) * 100 : 0,
  })),
);
const title = computed(() =>
  (["know", "partial", "dont_know", "new"] as const).map((s) => `${STATUS_LABELS[s]}: ${props.counts[s] ?? 0}`).join(" · "),
);
</script>

<template>
  <div class="h-2 w-full rounded-full bg-elevated overflow-hidden flex" :title="title">
    <div
      v-for="s in segments"
      :key="s.status"
      :style="{ width: `${s.pct}%` }"
      :class="{ 'bg-success': s.status === 'know', 'bg-warning': s.status === 'partial', 'bg-error/70': s.status === 'dont_know' }"
    />
  </div>
</template>
