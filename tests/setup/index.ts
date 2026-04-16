import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { getCookie, setCookie, deleteCookie, createError } from 'h3'

// ── Vue auto-imports (normally handled by Nuxt's Vite plugin) ──────────────
Object.assign(globalThis, { ref, computed, watch, onMounted, onUnmounted })

// ── H3 auto-imports (normally handled by Nitro) ───────────────────────────
Object.assign(globalThis, { getCookie, setCookie, deleteCookie, createError })

// ── Nuxt runtime globals ──────────────────────────────────────────────────

// Keyed shared state — mirrors useState semantics across calls in a test
const stateMap = new Map<string, ReturnType<typeof ref>>();
(globalThis as any).useState = (key: string, init?: () => unknown) => {
  if (!stateMap.has(key)) stateMap.set(key, ref(init?.() ?? null))
  return stateMap.get(key)!
};

(globalThis as any).navigateTo = vi.fn();
(globalThis as any).useRequestHeaders = vi.fn(() => ({}))

const fetchMock = vi.fn();
(fetchMock as any).raw = vi.fn();
(globalThis as any).$fetch = fetchMock

// Clear shared state and mocks between tests
afterEach(() => {
  stateMap.clear()
  vi.clearAllMocks();
  // Restore $fetch.raw after clearAllMocks recreates fetchMock's calls
  (globalThis as any).$fetch.raw = vi.fn()
})
