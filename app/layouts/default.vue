<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";

const toast = useToast();
const { data: meta } = await useMeta();

const items = computed<NavigationMenuItem[]>(() => [
  { label: "Przegląd", icon: "i-lucide-layout-dashboard", to: "/" },
  { label: "Pytania", icon: "i-lucide-list-checks", to: "/questions", badge: meta.value?.total || undefined },
  { label: "Fiszki", icon: "i-lucide-layers", to: "/flashcards", badge: meta.value?.due || undefined },
]);

const syncing = ref(false);
async function sync() {
  syncing.value = true;
  try {
    const r = await $fetch("/api/sync", { method: "POST" });
    toast.add({
      title: `Wczytano ${r.questions} pytań z ${r.files} plików`,
      description: r.errors.length ? `${r.errors.length} błędów w treści, szczegóły w konsoli serwera` : undefined,
      color: r.errors.length ? "warning" : "success",
    });
    if (r.errors.length) console.warn(r.errors);
    await refreshNuxtData();
  } finally {
    syncing.value = false;
  }
}
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar collapsible :default-size="15">
      <template #header="{ collapsed }">
        <span v-if="!collapsed" class="font-semibold tracking-tight">Interview Prep</span>
        <UIcon v-else name="i-lucide-graduation-cap" class="size-5" />
      </template>
      <template #default="{ collapsed }">
        <UNavigationMenu :collapsed="collapsed" :items="items" orientation="vertical" />
      </template>
      <template #footer="{ collapsed }">
        <div class="w-full space-y-2">
          <UButton
            :label="collapsed ? undefined : 'Przeładuj treści'"
            icon="i-lucide-refresh-cw"
            :loading="syncing"
            color="neutral"
            variant="outline"
            block
            @click="sync"
          />
          <p v-if="!collapsed && meta" class="text-xs text-muted">Dziś powtórzone: {{ meta.reviewedToday }}</p>
        </div>
      </template>
    </UDashboardSidebar>
    <slot />
  </UDashboardGroup>
</template>
