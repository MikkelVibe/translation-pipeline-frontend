<template>
  <div class="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
    <!-- Header -->
    <div class="mb-6 sm:mb-8">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold text-white mb-2">Prompts</h1>
          <p class="text-sm sm:text-base text-gray-400">Manage translation prompts</p>
        </div>
        <button @click="openCreateModal" class="btn-primary flex items-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          New Prompt
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="text-gray-400">Loading prompts...</div>
    </div>

    <!-- Main Content -->
    <template v-else>
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <!-- Prompts List (Column 1) -->
        <div class="lg:col-span-1">
          <div class="card p-4 sticky top-6">
            <h3 class="text-sm font-semibold text-gray-400 uppercase mb-3">All Prompts</h3>
            <div class="space-y-1">
              <button
                v-for="prompt in prompts"
                :key="prompt.id"
                @click="selectPrompt(prompt)"
                :class="[
                  'w-full text-left px-3 py-2.5 rounded-lg transition-colors',
                  selectedPrompt?.id === prompt.id
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                ]"
              >
                <div class="flex items-center justify-between">
                  <span class="font-medium truncate">{{ prompt.name }}</span>
                  <div class="flex items-center gap-2 ml-2 flex-shrink-0">
                    <span
                      v-if="prompt.is_active"
                      class="w-2 h-2 bg-green-500 rounded-full"
                      title="Active"
                    />
                  </div>
                </div>
              </button>

              <p v-if="prompts.length === 0" class="text-sm text-gray-500 text-center py-4">
                No prompts yet
              </p>
            </div>
          </div>
        </div>

        <!-- Prompt Content (Column 2) -->
        <div class="lg:col-span-2 space-y-4">
          <template v-if="selectedPrompt">
            <div class="mb-4">
              <h2 class="text-xl font-semibold text-white mb-1">{{ selectedPrompt.name }}</h2>
              <p class="text-sm text-gray-400">
                Created {{ formatDate(selectedPrompt.created_at) }}
              </p>
            </div>

            <div class="card p-6">
              <div class="flex items-start justify-between mb-4">
                <div class="flex items-center gap-3">
                  <h3 class="text-white font-semibold">Prompt Content</h3>
                  <span
                    v-if="selectedPrompt.is_active"
                    class="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded"
                  >
                    Active
                  </span>
                </div>
                <button
                  @click="openEditModal"
                  class="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </div>

              <div class="bg-[#0a0a0f] border border-white/10 rounded-lg p-4 text-sm text-gray-300 whitespace-pre-wrap max-h-[400px] overflow-y-auto">
                {{ selectedPrompt.content }}
              </div>
            </div>
          </template>

          <!-- Empty State -->
          <div v-else class="card p-12 text-center">
            <svg class="w-12 h-12 text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p class="text-gray-400 mb-2">Select a prompt to view its content</p>
            <button @click="openCreateModal" class="text-blue-400 hover:text-blue-300 text-sm">
              Create your first prompt
            </button>
          </div>
        </div>

        <!-- Prompt Details (Column 3) -->
        <div class="lg:col-span-1">
          <div class="card p-6 sticky top-6">
            <template v-if="selectedPrompt">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold text-white">Details</h3>
                <button
                  @click="openEditModal"
                  class="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </div>

              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-1">Name</label>
                  <p class="text-white">{{ selectedPrompt.name }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-1">Status</label>
                  <span
                    :class="[
                      'inline-flex items-center px-2 py-1 rounded text-xs font-medium',
                      selectedPrompt.is_active
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-500/20 text-gray-400'
                    ]"
                  >
                    {{ selectedPrompt.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-1">Created</label>
                  <p class="text-white">{{ formatDate(selectedPrompt.created_at) }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-1">Updated</label>
                  <p class="text-white">{{ formatDate(selectedPrompt.updated_at) }}</p>
                </div>

                <div class="pt-4 border-t border-white/10">
                  <button
                    @click="confirmDelete"
                    class="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Prompt
                  </button>
                </div>
              </div>
            </template>

            <template v-else>
              <div class="text-center py-12">
                <svg class="w-12 h-12 text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p class="text-gray-400">Select a prompt to view details</p>
              </div>
            </template>
          </div>
        </div>
      </div>
    </template>

    <!-- Create/Edit Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="closeModal" />
      <div class="relative bg-[#0f0f17] border border-white/10 rounded-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h2 class="text-xl font-semibold text-white mb-4">
          {{ editingPrompt ? 'Edit Prompt' : 'New Prompt' }}
        </h2>

        <form @submit.prevent="savePrompt" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Name</label>
            <input
              v-model="formData.name"
              type="text"
              class="input w-full"
              placeholder="e.g., Professional Translation"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Content</label>
            <textarea
              v-model="formData.content"
              rows="12"
              class="input w-full resize-y"
              placeholder="Enter your translation prompt..."
              required
            />
            <p class="text-xs text-gray-500 mt-1">
              Use variables like {source_language}, {target_language}, and {text} in your prompt
            </p>
          </div>

          <div v-if="formError" class="text-sm text-red-400">
            {{ formError }}
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="formSaving"
              class="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ formSaving ? 'Saving...' : (editingPrompt ? 'Update Prompt' : 'Create Prompt') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="showDeleteModal = false" />
      <div class="relative bg-[#0f0f17] border border-white/10 rounded-xl w-full max-w-md p-6">
        <h3 class="text-lg font-semibold text-white mb-2">Delete Prompt</h3>
        <p class="text-gray-400 mb-6">
          Are you sure you want to delete "{{ selectedPrompt?.name }}"? This action cannot be undone.
        </p>
        <div class="flex justify-end gap-3">
          <button
            @click="showDeleteModal = false"
            class="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            @click="deletePrompt"
            :disabled="deleting"
            class="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {{ deleting ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Prompt, PromptRequest } from '~/types'
import { formatDate } from '~/utils/formatters'

const api = useApi()

// State
const loading = ref(true)
const prompts = ref<Prompt[]>([])
const selectedPrompt = ref<Prompt | null>(null)

// Modal state
const showModal = ref(false)
const editingPrompt = ref<Prompt | null>(null)
const formData = reactive<PromptRequest>({ name: '', content: '' })
const formSaving = ref(false)
const formError = ref('')

// Delete modal state
const showDeleteModal = ref(false)
const deleting = ref(false)

// Load prompts on mount
onMounted(async () => {
  await loadPrompts()
})

const loadPrompts = async () => {
  try {
    const response = await api.getPrompts()
    prompts.value = response.data
    
    // Auto-select first prompt if none selected
    if (prompts.value.length > 0 && !selectedPrompt.value) {
      selectedPrompt.value = prompts.value[0]
    }
  } catch (error) {
    console.error('Failed to load prompts:', error)
  } finally {
    loading.value = false
  }
}

const selectPrompt = (prompt: Prompt) => {
  selectedPrompt.value = prompt
}

const openCreateModal = () => {
  editingPrompt.value = null
  formData.name = ''
  formData.content = ''
  formError.value = ''
  showModal.value = true
}

const openEditModal = () => {
  if (!selectedPrompt.value) return
  
  editingPrompt.value = selectedPrompt.value
  formData.name = selectedPrompt.value.name
  formData.content = selectedPrompt.value.content
  formError.value = ''
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingPrompt.value = null
  formError.value = ''
}

const savePrompt = async () => {
  formSaving.value = true
  formError.value = ''

  try {
    if (editingPrompt.value) {
      // Update existing prompt
      const response = await api.updatePrompt(editingPrompt.value.id, {
        name: formData.name,
        content: formData.content,
      })
      
      // Update in list
      const index = prompts.value.findIndex(p => p.id === editingPrompt.value!.id)
      if (index !== -1) {
        prompts.value[index] = response.data
      }
      
      // Update selected prompt
      selectedPrompt.value = response.data
    } else {
      // Create new prompt
      const response = await api.createPrompt({
        name: formData.name,
        content: formData.content,
      })
      
      prompts.value.push(response.data)
      selectedPrompt.value = response.data
    }

    closeModal()
  } catch (error: any) {
    formError.value = error?.data?.message || 'Failed to save prompt'
  } finally {
    formSaving.value = false
  }
}

const confirmDelete = () => {
  showDeleteModal.value = true
}

const deletePrompt = async () => {
  if (!selectedPrompt.value) return

  deleting.value = true

  try {
    await api.deletePrompt(selectedPrompt.value.id)
    
    // Remove from list
    prompts.value = prompts.value.filter(p => p.id !== selectedPrompt.value!.id)
    
    // Select another prompt or clear selection
    selectedPrompt.value = prompts.value.length > 0 ? prompts.value[0] : null
    
    showDeleteModal.value = false
  } catch (error: any) {
    alert(error?.data?.message || 'Failed to delete prompt')
  } finally {
    deleting.value = false
  }
}
</script>
