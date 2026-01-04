<template>
  <div class="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
    <div class="mb-6 sm:mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold text-white mb-2">Dashboard</h1>
      <p class="text-sm sm:text-base text-gray-400">Monitor translation pipeline performance and metrics</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="text-gray-400">Loading dashboard...</div>
    </div>

    <template v-else-if="metrics">
      <!-- Primary Metrics Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <MetricCard
          label="Total Translations"
          :value="metrics.totalTranslations"
          variant="info"
        >
          <template #icon>
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </template>
        </MetricCard>

        <MetricCard
          label="Total Jobs"
          :value="metrics.totalJobs"
          variant="default"
          class="cursor-pointer hover:border-white/30 transition-colors"
          @click="navigateToJobs()"
        >
          <template #icon>
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              <rect width="20" height="14" x="2" y="6" rx="2" />
            </svg>
          </template>
        </MetricCard>

        <MetricCard
          label="Completed Jobs"
          :value="metrics.completedJobs"
          variant="success"
          class="cursor-pointer hover:border-green-500/50 transition-colors"
          @click="navigateToJobs('completed')"
        >
          <template #icon>
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </template>
        </MetricCard>

        <MetricCard
          label="Error Rate"
          :value="formatPercentage(metrics.errorRate)"
          :variant="metrics.errorRate > 5 ? 'danger' : 'success'"
        >
          <template #icon>
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
          </template>
        </MetricCard>
      </div>

      <!-- Secondary Metrics -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div
          class="card p-4 sm:p-6 cursor-pointer hover:border-blue-500/50 transition-colors"
          @click="navigateToJobs('running')"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-400 mb-1">Active Jobs</p>
              <p class="text-xl sm:text-2xl font-bold text-white">{{ metrics.activeJobs }}</p>
            </div>
            <div class="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
          </div>
        </div>

        <div class="card p-4 sm:p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-400 mb-1">Queue Size</p>
              <p class="text-xl sm:text-2xl font-bold text-white">{{ metrics.queueSize }}</p>
            </div>
          </div>
        </div>

        <div class="card p-4 sm:p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-400 mb-1">Avg Score</p>
              <p class="text-xl sm:text-2xl font-bold text-white">{{ generateMockScore() }}%</p>
            </div>
            <svg class="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
        </div>

        <div
          class="card p-4 sm:p-6 cursor-pointer hover:border-red-500/50 transition-colors"
          @click="navigateToJobs('failed')"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-400 mb-1">Failed Jobs</p>
              <p class="text-xl sm:text-2xl font-bold text-white">{{ metrics.failedJobs }}</p>
            </div>
            <svg class="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <ChartCard title="Translations Over Time" v-if="chartData">
          <Line :data="translationsChartData" :options="chartOptions" />
        </ChartCard>

        <ChartCard title="Job Status Distribution" v-if="chartData">
          <Doughnut :data="statusChartData" :options="doughnutOptions" />
        </ChartCard>
      </div>

      <!-- Warnings -->
      <div
        v-if="metrics.errorRate > 5"
        class="mt-8 bg-orange-500/10 border border-orange-500/30 rounded-xl p-6"
      >
        <div class="flex items-start gap-3">
          <svg class="w-5 h-5 text-orange-400 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          <div>
            <h3 class="font-semibold text-orange-400 mb-2">System Alerts</h3>
            <ul class="space-y-1 text-sm text-gray-300">
              <li v-if="metrics.errorRate > 5">
                High error rate detected ({{ formatPercentage(metrics.errorRate) }})
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Line, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import type { DashboardMetrics, ChartData } from '~/types'
import { formatPercentage, generateMockScore } from '~/utils/formatters'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const router = useRouter()
const api = useApi()

const metrics = ref<DashboardMetrics | null>(null)
const chartData = ref<ChartData | null>(null)
const loading = ref(true)

// Auto-refresh every 30 seconds
let refreshInterval: ReturnType<typeof setInterval> | null = null

onMounted(async () => {
  await loadData()
  refreshInterval = setInterval(loadData, 30000)
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})

const loadData = async () => {
  try {
    const [metricsResponse, chartsResponse] = await Promise.all([
      api.getDashboardMetrics(),
      api.getDashboardCharts(),
    ])
    metrics.value = metricsResponse.data
    chartData.value = chartsResponse.data
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  } finally {
    loading.value = false
  }
}

const navigateToJobs = (status?: string) => {
  if (status) {
    router.push(`/jobs?status=${status}`)
  } else {
    router.push('/jobs')
  }
}

// Chart configurations
const translationsChartData = computed(() => {
  if (!chartData.value) return { labels: [], datasets: [] }

  return {
    labels: chartData.value.translationsOverTime.map(d => {
      const date = new Date(d.time)
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }),
    datasets: [
      {
        label: 'Translations',
        data: chartData.value.translationsOverTime.map(d => d.count),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  }
})

const statusChartData = computed(() => {
  if (!chartData.value) return { labels: [], datasets: [] }

  return {
    labels: chartData.value.jobStatusDistribution.map(d => 
      d.status.charAt(0).toUpperCase() + d.status.slice(1)
    ),
    datasets: [
      {
        data: chartData.value.jobStatusDistribution.map(d => d.count),
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',  // completed - green
          'rgba(59, 130, 246, 0.8)', // running - blue
          'rgba(239, 68, 68, 0.8)',  // failed - red
          'rgba(234, 179, 8, 0.8)',  // pending - yellow
        ],
      },
    ],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: 'rgb(156, 163, 175)',
      },
    },
  },
  scales: {
    x: {
      ticks: { color: 'rgb(156, 163, 175)' },
      grid: { color: 'rgba(255, 255, 255, 0.05)' },
    },
    y: {
      ticks: { color: 'rgb(156, 163, 175)' },
      grid: { color: 'rgba(255, 255, 255, 0.05)' },
    },
  },
}

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right' as const,
      labels: {
        color: 'rgb(156, 163, 175)',
      },
    },
  },
  onClick: (_event: unknown, elements: { index: number }[]) => {
    if (elements.length > 0 && chartData.value) {
      const index = elements[0].index
      const status = chartData.value.jobStatusDistribution[index].status.toLowerCase()
      navigateToJobs(status)
    }
  },
}
</script>
