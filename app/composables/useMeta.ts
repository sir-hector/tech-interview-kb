/** App-wide counts, categories and tags. Refresh with `refreshNuxtData("meta")` after any change. */
export function useMeta() {
  return useFetch("/api/meta", { key: "meta" });
}
