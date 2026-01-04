<template>
  <div class="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="text-gray-400">Loading job details...</div>
    </div>

    <!-- Not Found State -->
    <div v-else-if="!job" class="text-center py-12">
      <p class="text-gray-400 mb-4">Job not found</p>
      <button
        @click="router.push('/jobs')"
        class="btn-primary"
      >
        Back to Jobs
      </button>
    </div>

    <!-- Job Details -->
    <template v-else>
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="router.push('/jobs')"
          class="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m12 19-7-7 7-7M19 12H5" />
          </svg>
          Back to Jobs
        </button>
        <div class="flex items-start justify-between">
          <div>
            <h1 class="text-2xl sm:text-3xl font-bold text-white mb-2">Job #{{ job.id }}</h1>
            <div class="flex items-center gap-2 text-gray-400">
              <span>{{ getLanguageLabel(job) }}</span>
            </div>
          </div>
          <StatusBadge :status="job.status" size="md" />
        </div>
      </div>

      <!-- Metadata Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <div class="card p-6">
          <div class="flex items-center gap-3 mb-2">
            <svg class="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
            </svg>
            <span class="text-sm text-gray-400">Language</span>
          </div>
          <p class="text-white font-medium">{{ getLanguageLabel(job) }}</p>
        </div>

        <div class="card p-6">
          <div class="flex items-center gap-3 mb-2">
            <svg class="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span class="text-sm text-gray-400">Created</span>
          </div>
          <p class="text-white font-medium">{{ formatDate(job.created_at) }}</p>
        </div>

        <div class="card p-6">
          <div class="flex items-center gap-3 mb-2">
            <svg class="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
              <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            </svg>
            <span class="text-sm text-gray-400">Prompt</span>
          </div>
          <p class="text-white font-medium">{{ job.prompt?.name || 'N/A' }}</p>
        </div>

        <div class="card p-6">
          <div class="flex items-center gap-3 mb-2">
            <svg class="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span class="text-sm text-gray-400">Score</span>
          </div>
          <p class="text-white font-medium">{{ generateMockScore() }}%</p>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="card p-6 mb-8">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-gray-400">Progress</span>
          <span class="text-sm text-white font-medium">{{ job.progress_percentage.toFixed(1) }}%</span>
        </div>
        <div class="h-3 bg-white/10 rounded-full overflow-hidden mb-4">
          <div
            class="h-full bg-blue-500 transition-all"
            :style="{ width: `${job.progress_percentage}%` }"
          />
        </div>
        <div class="grid grid-cols-3 gap-4 text-center">
          <div>
            <p class="text-2xl font-bold text-white">{{ job.total_items }}</p>
            <p class="text-xs text-gray-400">Total</p>
          </div>
          <div>
            <p class="text-2xl font-bold text-green-400">{{ job.completed_items }}</p>
            <p class="text-xs text-gray-400">Completed</p>
          </div>
          <div>
            <p class="text-2xl font-bold text-red-400">{{ job.failed_items }}</p>
            <p class="text-xs text-gray-400">Failed</p>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="card overflow-hidden">
        <div class="flex border-b border-white/10">
          <button
            @click="activeTab = 'items'"
            :class="[
              'flex-1 px-6 py-4 text-sm font-medium transition-colors',
              activeTab === 'items'
                ? 'bg-blue-500/20 text-blue-400 border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            ]"
          >
            Items ({{ itemsTotal }})
          </button>
          <button
            @click="activeTab = 'errors'"
            :class="[
              'flex-1 px-6 py-4 text-sm font-medium transition-colors',
              activeTab === 'errors'
                ? 'bg-blue-500/20 text-blue-400 border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            ]"
          >
            Errors ({{ errorsTotal }})
          </button>
        </div>

        <div class="p-6">
          <!-- Items Tab -->
          <div v-if="activeTab === 'items'">
            <div v-if="itemsLoading" class="text-center text-gray-400 py-8">
              Loading items...
            </div>
            <div v-else-if="items.length === 0" class="text-center text-gray-400 py-8">
              No items found
            </div>
            <template v-else>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div
                  v-for="item in items"
                  :key="item.id"
                  @click="selectedItem = item"
                  class="bg-[#0a0a0f] border border-white/10 rounded-lg p-3 cursor-pointer hover:border-white/20 hover:bg-white/5 transition-colors h-28 flex flex-col overflow-hidden"
                >
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <StatusBadge :status="item.status" size="sm" />
                    <span class="text-xs font-medium text-white shrink-0">{{ generateMockScore() }}%</span>
                  </div>
                  <p class="text-xs text-gray-500 truncate mb-1" :title="item.external_id">{{ item.external_id }}</p>
                  <div v-if="item.translation?.translated_text" class="text-xs text-gray-400 line-clamp-2 flex-1 overflow-hidden">
                    {{ formatTranslationText(item.translation.translated_text) }}
                  </div>
                  <div v-else-if="item.error_message" class="text-xs text-red-400 line-clamp-2 flex-1 overflow-hidden">
                    {{ item.error_message }}
                  </div>
                  <div v-else class="text-xs text-gray-500 italic flex-1">No translation yet</div>
                </div>
              </div>

              <!-- Items Pagination -->
              <div v-if="itemsTotal > limit" class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-6 border-t border-white/10">
                <div class="text-xs sm:text-sm text-gray-400">
                  Showing {{ itemsPaginationStart }} to {{ itemsPaginationEnd }} of {{ itemsTotal }} items
                </div>
                <div class="flex items-center gap-2">
                  <button
                    @click="itemsPage = Math.max(1, itemsPage - 1)"
                    :disabled="itemsPage === 1"
                    class="p-2 bg-[#0a0a0f] border border-white/10 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/5 transition-colors"
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <span class="text-xs sm:text-sm text-gray-400">
                    Page {{ itemsPage }} of {{ itemsTotalPages }}
                  </span>
                  <button
                    @click="itemsPage = Math.min(itemsTotalPages, itemsPage + 1)"
                    :disabled="itemsPage === itemsTotalPages"
                    class="p-2 bg-[#0a0a0f] border border-white/10 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/5 transition-colors"
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>
            </template>
          </div>

          <!-- Errors Tab -->
          <div v-if="activeTab === 'errors'">
            <div v-if="errorsLoading" class="text-center text-gray-400 py-8">
              Loading errors...
            </div>
            <div v-else-if="errors.length === 0" class="text-center text-gray-400 py-8">
              No errors found
            </div>
            <template v-else>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div
                  v-for="item in errors"
                  :key="item.id"
                  @click="selectedItem = item"
                  class="bg-[#0a0a0f] border border-red-500/30 rounded-lg p-3 cursor-pointer hover:border-red-500/50 hover:bg-red-500/5 transition-colors h-28 flex flex-col overflow-hidden"
                >
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="px-2 py-0.5 text-xs font-medium bg-red-500/20 text-red-400 rounded shrink-0">
                      Error
                    </span>
                    <span class="text-xs text-gray-500 truncate">{{ formatRelativeTime(item.updated_at) }}</span>
                  </div>
                  <p class="text-xs text-gray-500 truncate mb-1" :title="item.external_id">{{ item.external_id }}</p>
                  <p class="text-xs text-red-400 line-clamp-2 flex-1 overflow-hidden">
                    {{ item.error_message }}
                  </p>
                </div>
              </div>

              <!-- Errors Pagination -->
              <div v-if="errorsTotal > limit" class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-6 border-t border-white/10">
                <div class="text-xs sm:text-sm text-gray-400">
                  Showing {{ errorsPaginationStart }} to {{ errorsPaginationEnd }} of {{ errorsTotal }} errors
                </div>
                <div class="flex items-center gap-2">
                  <button
                    @click="errorsPage = Math.max(1, errorsPage - 1)"
                    :disabled="errorsPage === 1"
                    class="p-2 bg-[#0a0a0f] border border-white/10 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/5 transition-colors"
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <span class="text-xs sm:text-sm text-gray-400">
                    Page {{ errorsPage }} of {{ errorsTotalPages }}
                  </span>
                  <button
                    @click="errorsPage = Math.min(errorsTotalPages, errorsPage + 1)"
                    :disabled="errorsPage === errorsTotalPages"
                    class="p-2 bg-[#0a0a0f] border border-white/10 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/5 transition-colors"
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </template>

    <!-- Item Detail Modal -->
    <div v-if="selectedItem" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="selectedItem = null" />
      <div class="relative bg-[#0f0f17] border border-white/10 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <!-- Modal Header -->
        <div class="flex items-center justify-between p-4 border-b border-white/10">
          <div class="flex items-center gap-3 min-w-0 flex-1 mr-2">
            <StatusBadge :status="selectedItem.status" size="sm" class="shrink-0" />
            <span class="text-white font-medium truncate" :title="selectedItem.external_id">{{ selectedItem.external_id }}</span>
          </div>
          <button
            @click="selectedItem = null"
            class="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors shrink-0"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-4 overflow-y-auto max-h-[calc(90vh-120px)] space-y-4">
          <!-- Metadata -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="overflow-hidden">
              <p class="text-xs text-gray-500 mb-1">External ID</p>
              <p class="text-sm text-white font-mono truncate" :title="selectedItem.external_id">{{ selectedItem.external_id }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 mb-1">Score</p>
              <p class="text-sm text-white font-medium">{{ generateMockScore() }}%</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 mb-1">Created</p>
              <p class="text-sm text-gray-300">{{ formatDate(selectedItem.created_at) }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 mb-1">Updated</p>
              <p class="text-sm text-gray-300">{{ formatDate(selectedItem.updated_at) }}</p>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="selectedItem.error_message" class="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <p class="text-xs text-red-400 font-medium mb-1">Error</p>
            <p class="text-sm text-red-300">{{ selectedItem.error_message }}</p>
          </div>

          <!-- Translation Fields -->
          <div v-if="selectedItem.translation" class="space-y-4">
            <div
              v-for="field in getTranslationFields(selectedItem.translation)"
              :key="field.key"
              class="bg-[#0a0a0f] border border-white/10 rounded-lg overflow-hidden"
            >
              <div class="px-3 py-2 bg-white/5 border-b border-white/10">
                <p class="text-xs font-medium text-white capitalize">{{ formatFieldName(field.key) }}</p>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10">
                <div class="p-3">
                  <p class="text-xs text-gray-500 mb-1">Source</p>
                  <p class="text-sm text-gray-400 whitespace-pre-wrap">{{ field.source || 'N/A' }}</p>
                </div>
                <div class="p-3">
                  <p class="text-xs text-gray-500 mb-1">Translated</p>
                  <p class="text-sm text-white whitespace-pre-wrap">{{ field.translated || 'N/A' }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- No Translation -->
          <div v-else class="text-center py-8 text-gray-500">
            No translation data available
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="flex justify-end p-4 border-t border-white/10">
          <button
            @click="selectedItem = null"
            class="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Job, JobItem } from '~/types'
import { formatDate, formatRelativeTime, generateMockScore } from '~/utils/formatters'

const route = useRoute()
const router = useRouter()
const api = useApi()

const job = ref<Job | null>(null)
const items = ref<JobItem[]>([])
const errors = ref<JobItem[]>([])
const loading = ref(true)
const activeTab = ref<'items' | 'errors'>('items')
const selectedItem = ref<JobItem | null>(null)

// Pagination state
const itemsPage = ref(1)
const itemsTotal = ref(0)
const itemsLoading = ref(false)

const errorsPage = ref(1)
const errorsTotal = ref(0)
const errorsLoading = ref(false)

const limit = 48

const jobId = computed(() => Number(route.params.id))

// Computed pagination values for items
const itemsTotalPages = computed(() => Math.ceil(itemsTotal.value / limit) || 1)
const itemsPaginationStart = computed(() => itemsTotal.value === 0 ? 0 : (itemsPage.value - 1) * limit + 1)
const itemsPaginationEnd = computed(() => {
  if (itemsTotal.value === 0) return 0
  return itemsPaginationStart.value + items.value.length - 1
})

// Computed pagination values for errors
const errorsTotalPages = computed(() => Math.ceil(errorsTotal.value / limit) || 1)
const errorsPaginationStart = computed(() => errorsTotal.value === 0 ? 0 : (errorsPage.value - 1) * limit + 1)
const errorsPaginationEnd = computed(() => {
  if (errorsTotal.value === 0) return 0
  return errorsPaginationStart.value + errors.value.length - 1
})

onMounted(async () => {
  await loadJobDetails()
})

// Watch for page changes
watch(itemsPage, () => loadItems())
watch(errorsPage, () => loadErrors())

const loadJobDetails = async () => {
  loading.value = true
  try {
    const jobResponse = await api.getJob(jobId.value)
    job.value = jobResponse.data
    
    // Load items and errors in parallel
    await Promise.all([loadItems(), loadErrors()])
  } catch (error) {
    console.error('Failed to load job details:', error)
  } finally {
    loading.value = false
  }
}

const loadItems = async () => {
  itemsLoading.value = true
  try {
    const response = await api.getJobItems(jobId.value, { page: itemsPage.value, per_page: limit })
    items.value = response.data
    itemsTotal.value = response.meta?.total ?? response.total ?? 0
  } catch (error) {
    console.error('Failed to load items:', error)
  } finally {
    itemsLoading.value = false
  }
}

const loadErrors = async () => {
  errorsLoading.value = true
  try {
    const response = await api.getJobErrors(jobId.value, { page: errorsPage.value, per_page: limit })
    errors.value = response.data
    errorsTotal.value = response.meta?.total ?? response.total ?? 0
  } catch (error) {
    console.error('Failed to load errors:', error)
  } finally {
    errorsLoading.value = false
  }
}

const getLanguageLabel = (job: Job) => {
  const source = job.source_language?.name || job.source_language?.code || 'Unknown'
  const target = job.target_language?.name || job.target_language?.code || 'Unknown'
  return `${source} → ${target}`
}

const formatTranslationText = (text: Record<string, string>) => {
  // Return first value from the JSON object (truncated for cards)
  const values = Object.values(text)
  if (values.length === 0) return 'N/A'
  return values[0].substring(0, 200) + (values[0].length > 200 ? '...' : '')
}

const formatFullTranslationText = (text: Record<string, string>) => {
  // Return all values from the JSON object for the modal
  const entries = Object.entries(text)
  if (entries.length === 0) return 'N/A'
  if (entries.length === 1) return entries[0][1]
  return entries.map(([key, value]) => `${key}: ${value}`).join('\n\n')
}

const getTranslationFields = (translation: { source_text: Record<string, string>, translated_text: Record<string, string> }) => {
  const sourceKeys = Object.keys(translation.source_text || {})
  const translatedKeys = Object.keys(translation.translated_text || {})
  const allKeys = [...new Set([...sourceKeys, ...translatedKeys])]
  
  return allKeys.map(key => ({
    key,
    source: translation.source_text?.[key] || '',
    translated: translation.translated_text?.[key] || ''
  }))
}

const formatFieldName = (key: string) => {
  // Convert snake_case or camelCase to readable format
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
}
</script>
