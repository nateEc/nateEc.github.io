import { onBeforeUnmount, onMounted, ref } from 'vue'

// Start both signal charts collapsed where the masthead stacks above the feed.
export function useCompactView() {
  const query = typeof window === 'undefined' ? null : window.matchMedia('(max-width: 820px)')
  const compact = ref(query?.matches ?? false)
  const update = (event: MediaQueryListEvent) => { compact.value = event.matches }
  onMounted(() => query?.addEventListener('change', update))
  onBeforeUnmount(() => query?.removeEventListener('change', update))
  return compact
}
