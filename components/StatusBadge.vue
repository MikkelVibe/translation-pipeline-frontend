<template>
  <span :class="badgeClasses">
    {{ displayLabel }}
  </span>
</template>

<script setup lang="ts">
import type { JobStatus, JobItemStatus } from '~/types'

type Status = JobStatus | JobItemStatus

interface Props {
  status: Status
  size?: 'sm' | 'md'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'sm'
})

const statusConfig: Record<Status, { label: string; class: string }> = {
  // Job statuses
  pending: { label: 'Pending', class: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  running: { label: 'Running', class: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  completed: { label: 'Completed', class: 'bg-green-500/20 text-green-400 border-green-500/30' },
  failed: { label: 'Failed', class: 'bg-red-500/20 text-red-400 border-red-500/30' },
  // Job item statuses
  queued: { label: 'Queued', class: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  processing: { label: 'Processing', class: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  done: { label: 'Done', class: 'bg-green-500/20 text-green-400 border-green-500/30' },
  error: { label: 'Error', class: 'bg-red-500/20 text-red-400 border-red-500/30' },
}

const config = computed(() => statusConfig[props.status] || statusConfig.pending)

const displayLabel = computed(() => config.value.label)

const badgeClasses = computed(() => {
  const sizeClasses = props.size === 'sm' 
    ? 'px-2 py-0.5 text-xs' 
    : 'px-3 py-1 text-sm'
  
  return [
    'inline-flex items-center rounded-full font-medium border',
    sizeClasses,
    config.value.class
  ]
})
</script>
