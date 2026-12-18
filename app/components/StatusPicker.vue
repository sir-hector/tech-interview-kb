<script setup lang="ts">
import { STATUS_COLORS, STATUS_LABELS, type Status } from "#shared/types";

defineProps<{ status: Status }>();
defineEmits<{ change: [Status] }>();

const options = [
  { status: "dont_know", key: "1", icon: "i-lucide-circle-x" },
  { status: "partial", key: "2", icon: "i-lucide-circle-dashed" },
  { status: "know", key: "3", icon: "i-lucide-circle-check" },
] as const;
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <UButton
      v-for="o in options"
      :key="o.status"
      :label="STATUS_LABELS[o.status]"
      :icon="o.icon"
      :color="STATUS_COLORS[o.status]"
      :variant="status === o.status ? 'solid' : 'outline'"
      size="sm"
      @click="$emit('change', status === o.status ? 'new' : o.status)"
    >
      <template #trailing>
        <UKbd :value="o.key" size="sm" />
      </template>
    </UButton>
  </div>
</template>
