<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div
      class="absolute inset-0 bg-black/60 backdrop-blur-sm"
      @click="$emit('close')"
    />

    <!-- Modal -->
    <div class="relative bg-[#0f0f17] border border-white/10 rounded-xl w-full max-w-lg overflow-hidden">
      <!-- Header -->
      <div class="flex items-center justify-between p-6 border-b border-white/10">
        <h2 class="text-xl font-semibold text-white">Create New Job</h2>
        <button
          @click="$emit('close')"
          class="p-2 text-gray-400 hover:text-white transition-colors"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
        <!-- Source Language -->
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">
            Source Language
          </label>
          <select v-model="form.source_lang_id" class="input w-full" required>
            <option value="" disabled>Select source language</option>
            <option v-for="lang in languages" :key="lang.id" :value="lang.id">
              {{ lang.name }} ({{ lang.code }})
            </option>
          </select>
        </div>

        <!-- Target Language -->
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">
            Target Language
          </label>
          <select v-model="form.target_lang_id" class="input w-full" required>
            <option value="" disabled>Select target language</option>
            <option
              v-for="lang in languages"
              :key="lang.id"
              :value="lang.id"
              :disabled="lang.id === form.source_lang_id"
            >
              {{ lang.name }} ({{ lang.code }})
            </option>
          </select>
        </div>

        <!-- Prompt -->
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">
            Prompt Template
          </label>
          <select v-model="form.prompt_id" class="input w-full" required>
            <option value="" disabled>Select prompt</option>
            <option v-for="prompt in prompts" :key="prompt.id" :value="prompt.id">
              {{ prompt.name }}
            </option>
          </select>
        </div>

        <!-- Product IDs (optional) -->
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">
            Product IDs (optional)
          </label>
          <textarea
            v-model="productIdsText"
            class="input w-full h-24 resize-none"
            placeholder="Enter product IDs, one per line or comma-separated"
          />
          <p class="text-xs text-gray-500 mt-1">
            Leave empty to process all products
          </p>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="text-sm text-red-400 bg-red-500/10 rounded-lg p-3">
          {{ error }}
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            @click="$emit('close')"
            class="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="submitting || !isFormValid"
            class="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ submitting ? 'Creating...' : 'Create Job' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Language, Prompt, Job } from '~/types'

const emit = defineEmits<{
  close: []
  created: [job: Job]
}>()

const api = useApi()

const languages = ref<Language[]>([])
const prompts = ref<Prompt[]>([])
const submitting = ref(false)
const error = ref('')
const productIdsText = ref('')

const form = reactive({
  source_lang_id: '' as number | '',
  target_lang_id: '' as number | '',
  prompt_id: '' as number | '',
})

const isFormValid = computed(() => {
  return form.source_lang_id && form.target_lang_id && form.prompt_id
})

onMounted(async () => {
  await Promise.all([loadLanguages(), loadPrompts()])
})

const loadLanguages = async () => {
  try {
    const response = await api.getLanguages()
    languages.value = response.data
  } catch (err) {
    console.error('Failed to load languages:', err)
  }
}

const loadPrompts = async () => {
  try {
    const response = await api.getPrompts()
    prompts.value = response.data
  } catch (err) {
    console.error('Failed to load prompts:', err)
  }
}

const handleSubmit = async () => {
  if (!isFormValid.value) return

  error.value = ''
  submitting.value = true

  try {
    // Parse product IDs from text
    const productIds = productIdsText.value
      .split(/[\n,]/)
      .map(id => id.trim())
      .filter(id => id.length > 0)

    const response = await api.createJob({
      source_lang_id: form.source_lang_id as number,
      target_lang_id: form.target_lang_id as number,
      prompt_id: form.prompt_id as number,
      product_ids: productIds.length > 0 ? productIds : undefined,
    })

    emit('created', response.data)
  } catch (err: any) {
    error.value = err?.data?.message || 'Failed to create job. Please try again.'
    console.error('Failed to create job:', err)
  } finally {
    submitting.value = false
  }
}
</script>
