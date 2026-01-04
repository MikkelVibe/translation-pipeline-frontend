<template>
  <div class="card p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-white">{{ title }}</h3>
      <slot name="actions" />
    </div>
    <div class="relative" :style="{ height: height }">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title: string
  height?: string
}

withDefaults(defineProps<Props>(), {
  height: '300px'
})
</script>
