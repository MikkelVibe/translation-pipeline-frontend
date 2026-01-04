import { config } from '@vue/test-utils'
import { vi } from 'vitest'
import { computed, ref, reactive, watch, watchEffect, onMounted, onUnmounted, nextTick } from 'vue'

// Make Vue composition API available globally
;(globalThis as any).computed = computed
;(globalThis as any).ref = ref
;(globalThis as any).reactive = reactive
;(globalThis as any).watch = watch
;(globalThis as any).watchEffect = watchEffect
;(globalThis as any).onMounted = onMounted
;(globalThis as any).onUnmounted = onUnmounted
;(globalThis as any).nextTick = nextTick

// Mock Nuxt composables
;(globalThis as any).useRoute = vi.fn(() => ({
  path: '/',
  params: {},
  query: {}
}))

;(globalThis as any).useRouter = vi.fn(() => ({
  push: vi.fn(),
  replace: vi.fn()
}))

;(globalThis as any).useRuntimeConfig = vi.fn(() => ({
  public: {
    apiUrl: 'http://translation-pipeline-backend.test/api'
  }
}))

;(globalThis as any).navigateTo = vi.fn()

// Mock NuxtLink component
config.global.stubs = {
  NuxtLink: {
    name: 'NuxtLink',
    props: ['to'],
    template: '<a :href="to"><slot /></a>'
  }
}
