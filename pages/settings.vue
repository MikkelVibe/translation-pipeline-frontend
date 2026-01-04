<template>
  <div class="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
    <div class="mb-6 sm:mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold text-white mb-2">Settings</h1>
      <p class="text-sm sm:text-base text-gray-400">Configure translation pipeline settings</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center min-h-[200px]">
      <div class="text-gray-400">Loading settings...</div>
    </div>

    <template v-else>
      <!-- Settings Form -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Retry Configuration -->
        <div class="card p-6">
          <h2 class="text-lg font-semibold text-white mb-4">Retry Configuration</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">
                Max Retries
              </label>
              <input
                v-model.number="settings.max_retries"
                type="number"
                min="1"
                max="10"
                class="input w-full"
              />
              <p class="text-xs text-gray-500 mt-1">
                Maximum number of retry attempts for failed translations (1-10)
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">
                Retry Delay (ms)
              </label>
              <input
                v-model.number="settings.retry_delay"
                type="number"
                min="1000"
                max="60000"
                step="1000"
                class="input w-full"
              />
              <p class="text-xs text-gray-500 mt-1">
                Delay between retry attempts in milliseconds (1000-60000)
              </p>
            </div>
          </div>
        </div>

        <!-- Quality Thresholds -->
        <div class="card p-6">
          <h2 class="text-lg font-semibold text-white mb-4">Quality Thresholds</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">
                Score Threshold
              </label>
              <div class="flex items-center gap-4">
                <input
                  v-model.number="settings.score_threshold"
                  type="range"
                  min="0"
                  max="100"
                  class="flex-1 accent-blue-500"
                />
                <span class="text-white font-medium w-12 text-right">
                  {{ settings.score_threshold }}%
                </span>
              </div>
              <p class="text-xs text-gray-500 mt-1">
                Minimum quality score for automatic approval
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">
                Manual Check Threshold
              </label>
              <div class="flex items-center gap-4">
                <input
                  v-model.number="settings.manual_check_threshold"
                  type="range"
                  min="0"
                  max="100"
                  class="flex-1 accent-blue-500"
                />
                <span class="text-white font-medium w-12 text-right">
                  {{ settings.manual_check_threshold }}%
                </span>
              </div>
              <p class="text-xs text-gray-500 mt-1">
                Scores below this threshold require manual review
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Save Button -->
      <div class="mt-6 flex items-center justify-between">
        <div v-if="saveSuccess" class="text-sm text-green-400">
          Settings saved successfully!
        </div>
        <div v-else-if="saveError" class="text-sm text-red-400">
          {{ saveError }}
        </div>
        <div v-else />

        <button
          @click="saveSettings"
          :disabled="saving"
          class="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ saving ? 'Saving...' : 'Save Settings' }}
        </button>
      </div>

      <!-- Languages Section -->
      <div class="mt-8">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-white">Languages</h2>
          <button @click="showAddLanguage = true" class="btn-secondary text-sm">
            Add Language
          </button>
        </div>

        <div class="card overflow-hidden">
          <table class="w-full">
            <thead class="bg-[#0a0a0f] border-b border-white/10">
              <tr>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Code</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-400">Name</th>
                <th class="px-6 py-4 text-right text-sm font-semibold text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/10">
              <tr v-for="lang in languages" :key="lang.id">
                <td class="px-6 py-4 text-white font-mono">{{ lang.code }}</td>
                <td class="px-6 py-4 text-gray-300">{{ lang.name }}</td>
                <td class="px-6 py-4 text-right">
                  <button
                    @click="deleteLanguage(lang.id)"
                    class="text-red-400 hover:text-red-300 text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
              <tr v-if="languages.length === 0">
                <td colspan="3" class="px-6 py-8 text-center text-gray-400">
                  No languages configured
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- Add Language Modal -->
    <div v-if="showAddLanguage" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="showAddLanguage = false" />
      <div class="relative bg-[#0f0f17] border border-white/10 rounded-xl w-full max-w-md p-6">
        <h3 class="text-lg font-semibold text-white mb-4">Add Language</h3>
        <form @submit.prevent="addLanguage" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Code</label>
            <input v-model="newLanguage.code" class="input w-full" placeholder="e.g., en, de, fr" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Name</label>
            <input v-model="newLanguage.name" class="input w-full" placeholder="e.g., English, German" required />
          </div>
          <div class="flex justify-end gap-3">
            <button type="button" @click="showAddLanguage = false" class="text-gray-400 hover:text-white">
              Cancel
            </button>
            <button type="submit" class="btn-primary">Add</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Settings, Language } from '~/types'

const api = useApi()

const loading = ref(true)
const saving = ref(false)
const saveSuccess = ref(false)
const saveError = ref('')
const showAddLanguage = ref(false)

const settings = reactive<Settings>({
  max_retries: 3,
  retry_delay: 5000,
  score_threshold: 70,
  manual_check_threshold: 60,
})

const languages = ref<Language[]>([])
const newLanguage = reactive({ code: '', name: '' })

onMounted(async () => {
  await Promise.all([loadSettings(), loadLanguages()])
})

const loadSettings = async () => {
  try {
    const response = await api.getSettings()
    Object.assign(settings, response.data)
  } catch (error) {
    console.error('Failed to load settings:', error)
  } finally {
    loading.value = false
  }
}

const loadLanguages = async () => {
  try {
    const response = await api.getLanguages()
    languages.value = response.data
  } catch (error) {
    console.error('Failed to load languages:', error)
  }
}

const saveSettings = async () => {
  saving.value = true
  saveSuccess.value = false
  saveError.value = ''

  try {
    await api.updateSettings({
      max_retries: settings.max_retries,
      retry_delay: settings.retry_delay,
      score_threshold: settings.score_threshold,
      manual_check_threshold: settings.manual_check_threshold,
    })
    saveSuccess.value = true
    setTimeout(() => { saveSuccess.value = false }, 3000)
  } catch (error: any) {
    saveError.value = error?.data?.message || 'Failed to save settings'
  } finally {
    saving.value = false
  }
}

const addLanguage = async () => {
  try {
    const response = await api.createLanguage({
      code: newLanguage.code,
      name: newLanguage.name,
    })
    languages.value.push(response.data)
    showAddLanguage.value = false
    newLanguage.code = ''
    newLanguage.name = ''
  } catch (error) {
    console.error('Failed to add language:', error)
  }
}

const deleteLanguage = async (id: number) => {
  if (!confirm('Are you sure you want to delete this language?')) return

  try {
    await api.deleteLanguage(id)
    languages.value = languages.value.filter(l => l.id !== id)
  } catch (error: any) {
    alert(error?.data?.message || 'Failed to delete language')
  }
}
</script>
