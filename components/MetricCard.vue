<template>
  <div class="card p-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div :class="iconContainerClasses">
          <slot name="icon">
            <div class="w-5 h-5 bg-current opacity-50 rounded" />
          </slot>
        </div>
        <div>
          <p class="text-sm text-gray-400">{{ label }}</p>
          <p class="text-2xl font-semibold text-white">{{ formattedValue }}</p>
        </div>
      </div>
      <div v-if="trend !== undefined" :class="trendClasses">
        <svg 
          v-if="trend > 0" 
          class="w-4 h-4" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
        </svg>
        <svg 
          v-else-if="trend < 0" 
          class="w-4 h-4" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
        <span class="text-sm font-medium">{{ Math.abs(trend) }}%</span>
      </div>
    </div>
    <div v-if="subtitle" class="mt-2">
      <p class="text-xs text-gray-500">{{ subtitle }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatNumber, formatCompactNumber } from '~/utils/formatters'

interface Props {
  label: string
  value: number | string
  trend?: number
  trendPositive?: boolean
  subtitle?: string
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  compact: false
})

const formattedValue = computed(() => {
  if (typeof props.value === 'string') return props.value
  return props.compact ? formatCompactNumber(props.value) : formatNumber(props.value)
})

const variantColors: Record<string, string> = {
  default: 'bg-gray-500/20 text-gray-400',
  success: 'bg-green-500/20 text-green-400',
  warning: 'bg-yellow-500/20 text-yellow-400',
  danger: 'bg-red-500/20 text-red-400',
  info: 'bg-blue-500/20 text-blue-400',
}

const iconContainerClasses = computed(() => [
  'p-2 rounded-lg',
  variantColors[props.variant]
])

const trendClasses = computed(() => {
  // Note: trendPositive defaults to false when not provided due to boolean prop handling
  // We only use trendPositive override when it's explicitly set to true
  const isPositive = props.trendPositive || (props.trend !== undefined && props.trend > 0)
  return [
    'flex items-center gap-1',
    isPositive ? 'text-green-400' : 'text-red-400'
  ]
})
</script>
