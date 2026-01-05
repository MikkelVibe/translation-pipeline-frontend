<template>
  <div class="container mx-auto p-3 sm:p-6 py-4 sm:py-8">
    <!-- Header -->
    <div class="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-white mb-2">Jobs</h1>
        <p class="text-sm sm:text-base text-gray-400">Monitor and manage translation jobs</p>
      </div>
      <button
        @click="showNewJobModal = true"
        class="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M5 12h14" />
        </svg>
        New Job
      </button>
    </div>

    <!-- Filters -->
    <div class="card p-3 sm:p-4 lg:p-6 mb-6">
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
        <!-- Search -->
        <div class="flex-1 min-w-0">
          <div class="relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              v-model="filters.search"
              type="text"
              placeholder="Search jobs..."
              class="input !pl-10"
            />
          </div>
        </div>

        <!-- Status Filter -->
        <select v-model="filters.status" @change="handleFilterChange" class="input">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>

        <!-- Language Filter -->
        <select v-model="filters.language" @change="handleFilterChange" class="input">
          <option value="">All Languages</option>
          <option v-for="lang in languages" :key="lang.id" :value="lang.code">
            {{ lang.name }}
          </option>
        </select>

        <!-- Apply Button -->
        <button
          @click="loadJobs"
          class="btn-primary flex items-center justify-center gap-2"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          <span class="hidden sm:inline">Apply Filters</span>
          <span class="sm:hidden">Apply</span>
        </button>
      </div>
    </div>

    <!-- Jobs Table/Cards -->
    <div class="card overflow-hidden">
      <!-- Loading State -->
      <div v-if="loading" class="p-8 sm:p-12 text-center text-gray-400">
        Loading jobs...
      </div>

      <!-- Empty State -->
      <div v-else-if="jobs.length === 0" class="p-8 sm:p-12 text-center text-gray-400">
        No jobs found
      </div>

      <!-- Jobs List -->
      <template v-else>
        <!-- Desktop Table -->
        <div class="hidden lg:block overflow-x-auto">
          <table class="w-full">
            <thead class="bg-[#0a0a0f] border-b border-white/10">
              <tr>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Job ID</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Status</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Language</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Progress</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Score</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Created</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/10">
              <tr
                v-for="job in jobs"
                :key="job.id"
                @click="navigateToJob(job.id)"
                class="hover:bg-white/5 cursor-pointer transition-colors"
              >
                <td class="px-6 py-4">
                  <span class="text-white font-mono text-sm">#{{ job.id }}</span>
                </td>
                <td class="px-6 py-4">
                  <StatusBadge :status="job.status" />
                </td>
                <td class="px-6 py-4 text-gray-300 text-sm">
                  {{ getLanguageLabel(job) }}
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2 min-w-[100px]">
                    <div class="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        class="h-full bg-blue-500 transition-all"
                        :style="{ width: `${job.progress_percentage}%` }"
                      />
                    </div>
                    <span class="text-xs text-gray-400 whitespace-nowrap">
                      {{ job.completed_items }}/{{ job.total_items }}
                    </span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span :class="getScoreClass(generateMockScore())">
                    {{ generateMockScore() }}%
                  </span>
                </td>
                <td class="px-6 py-4 text-gray-400 text-sm whitespace-nowrap">
                  {{ formatDate(job.created_at) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile Cards -->
        <div class="lg:hidden divide-y divide-white/10">
          <div
            v-for="job in jobs"
            :key="job.id"
            @click="navigateToJob(job.id)"
            class="p-4 sm:p-5 cursor-pointer hover:bg-white/5 transition-colors"
          >
            <div class="flex items-start justify-between gap-3 mb-3">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-white font-mono text-xs">#{{ job.id }}</span>
                </div>
                <div class="text-sm text-gray-300 truncate mb-1">
                  {{ getLanguageLabel(job) }}
                </div>
              </div>
              <div class="flex flex-col items-end gap-1 flex-shrink-0">
                <StatusBadge :status="job.status" />
                <span class="text-xs text-gray-500">{{ formatRelativeTime(job.created_at) }}</span>
              </div>
            </div>

            <!-- Progress bar -->
            <div class="space-y-1">
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-400">Progress</span>
                <span class="text-gray-400">
                  {{ job.completed_items }}/{{ job.total_items }}
                </span>
              </div>
              <div class="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  class="h-full bg-blue-500 transition-all"
                  :style="{ width: `${job.progress_percentage}%` }"
                />
              </div>
            </div>

            <!-- Metrics -->
            <div class="flex items-center gap-4 mt-3 text-xs">
              <div class="flex items-center gap-1.5">
                <span class="text-gray-400">Score:</span>
                <span :class="getScoreClass(generateMockScore())">
                  {{ generateMockScore() }}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:px-6 sm:py-4 border-t border-white/10">
          <div class="text-xs sm:text-sm text-gray-400">
            Showing {{ paginationStart }} to {{ paginationEnd }} of {{ total }} jobs
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="page = Math.max(1, page - 1)"
              :disabled="page === 1"
              class="p-2 bg-[#0a0a0f] border border-white/10 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/5 transition-colors"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <span class="text-xs sm:text-sm text-gray-400">
              Page {{ page }} of {{ totalPages }}
            </span>
            <button
              @click="page = Math.min(totalPages, page + 1)"
              :disabled="page === totalPages"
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

    <!-- New Job Modal -->
    <NewJobModal
      v-if="showNewJobModal"
      @close="showNewJobModal = false"
      @created="handleJobCreated"
    />
  </div>
</template>

<script setup lang="ts">
import type { Job, Language } from '~/types'
import { formatDate, formatRelativeTime, generateMockScore } from '~/utils/formatters'

const router = useRouter()
const route = useRoute()
const api = useApi()

const jobs = ref<Job[]>([])
const languages = ref<Language[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(true)
const showNewJobModal = ref(false)

const limit = 20

const filters = reactive({
  status: '',
  language: '',
  search: '',
})

// Get initial filter from URL
onMounted(async () => {
  const statusParam = route.query.status as string
  if (statusParam) {
    filters.status = statusParam
  }
  
  await Promise.all([loadJobs(), loadLanguages()])
})

// Watch for page changes
watch(page, () => {
  loadJobs()
})

const loadJobs = async () => {
  loading.value = true
  try {
    const response = await api.getJobs({
      status: filters.status || undefined,
      language: filters.language || undefined,
      page: page.value,
      per_page: limit,
    })
    jobs.value = response.data
    total.value = response.meta?.total ?? response.total ?? 0
  } catch (error) {
    console.error('Failed to load jobs:', error)
  } finally {
    loading.value = false
  }
}

const loadLanguages = async () => {
  try {
    const response = await api.getLanguages()
    languages.value = response
  } catch (error) {
    console.error('Failed to load languages:', error)
  }
}

const handleFilterChange = () => {
  page.value = 1
  loadJobs()
  
  // Update URL
  const query: Record<string, string> = {}
  if (filters.status) query.status = filters.status
  if (filters.language) query.language = filters.language
  router.push({ query })
}

const navigateToJob = (id: number) => {
  router.push(`/jobs/${id}`)
}

const handleJobCreated = (job: Job) => {
  showNewJobModal.value = false
  
  if (job?.id) {
    jobs.value = [job, ...jobs.value]
    router.push(`/jobs/${job.id}`)
  } else {
    // If job ID is missing, reload the jobs list and navigate to the first one
    console.warn('Job created but ID missing from response, reloading jobs list')
    loadJobs().then(() => {
      if (jobs.value.length > 0) {
        router.push(`/jobs/${jobs.value[0].id}`)
      }
    })
  }
}

const getLanguageLabel = (job: Job) => {
  const source = job.source_language?.name || job.source_language?.code || 'Unknown'
  const target = job.target_language?.name || job.target_language?.code || 'Unknown'
  return `${source} → ${target}`
}

const getScoreClass = (score: number) => {
  if (score >= 80) return 'text-sm font-medium text-green-400'
  if (score >= 60) return 'text-sm font-medium text-yellow-400'
  return 'text-sm font-medium text-red-400'
}

const totalPages = computed(() => Math.ceil(total.value / limit) || 1)
const paginationStart = computed(() => total.value === 0 ? 0 : (page.value - 1) * limit + 1)
const paginationEnd = computed(() => Math.min(page.value * limit, total.value))
</script>
