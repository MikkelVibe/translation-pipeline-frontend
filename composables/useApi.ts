import type {
  Job,
  JobItem,
  Language,
  Prompt,
  Settings,
  DashboardMetrics,
  ChartData,
  PaginatedResponse,
  CreateJobRequest,
  PromptRequest,
  LanguageRequest,
  SettingsUpdateRequest,
} from '~/types'

export const useApi = () => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiUrl as string

  const fetchApi = async <T>(
    endpoint: string,
    options: Parameters<typeof $fetch>[1] = {}
  ): Promise<T> => {
    return $fetch<T>(`${baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
  }

  // Dashboard
  const getDashboardMetrics = () => 
    fetchApi<DashboardMetrics>('/dashboard/metrics')

  const getDashboardCharts = () => 
    fetchApi<ChartData>('/dashboard/charts')

  // Jobs
  const getJobs = (params?: { status?: string; language?: string; page?: number; per_page?: number }) => {
    const query = new URLSearchParams()
    if (params?.status) query.set('status', params.status)
    if (params?.language) query.set('language', params.language)
    if (params?.page) query.set('page', params.page.toString())
    if (params?.per_page) query.set('per_page', params.per_page.toString())
    
    const queryString = query.toString()
    return fetchApi<PaginatedResponse<Job>>(`/jobs${queryString ? `?${queryString}` : ''}`)
  }

  const getJob = (id: number) => 
    fetchApi<Job>(`/jobs/${id}`)

  const getJobItems = (jobId: number, params?: { page?: number; per_page?: number }) => {
    const query = new URLSearchParams()
    if (params?.page) query.set('page', params.page.toString())
    if (params?.per_page) query.set('per_page', params.per_page.toString())
    
    const queryString = query.toString()
    return fetchApi<PaginatedResponse<JobItem>>(`/jobs/${jobId}/items${queryString ? `?${queryString}` : ''}`)
  }

  const getJobErrors = (jobId: number, params?: { page?: number; per_page?: number }) => {
    const query = new URLSearchParams()
    if (params?.page) query.set('page', params.page.toString())
    if (params?.per_page) query.set('per_page', params.per_page.toString())
    
    const queryString = query.toString()
    return fetchApi<PaginatedResponse<JobItem>>(`/jobs/${jobId}/errors${queryString ? `?${queryString}` : ''}`)
  }

  const createJob = (data: CreateJobRequest) =>
    fetchApi<Job>('/jobs', {
      method: 'POST',
      body: data,
    })

  // Languages
  const getLanguages = () => 
    fetchApi<Language[]>('/languages')

  const createLanguage = (data: LanguageRequest) =>
    fetchApi<Language>('/languages', {
      method: 'POST',
      body: data,
    })

  const updateLanguage = (id: number, data: LanguageRequest) =>
    fetchApi<Language>(`/languages/${id}`, {
      method: 'PUT',
      body: data,
    })

  const deleteLanguage = (id: number) =>
    fetchApi<void>(`/languages/${id}`, {
      method: 'DELETE',
    })

  // Prompts
  const getPrompts = () => 
    fetchApi<Prompt[]>('/prompts')

  const getPrompt = (id: number) =>
    fetchApi<Prompt>(`/prompts/${id}`)

  const createPrompt = (data: PromptRequest) =>
    fetchApi<Prompt>('/prompts', {
      method: 'POST',
      body: data,
    })

  const updatePrompt = (id: number, data: PromptRequest) =>
    fetchApi<Prompt>(`/prompts/${id}`, {
      method: 'PUT',
      body: data,
    })

  const deletePrompt = (id: number) =>
    fetchApi<void>(`/prompts/${id}`, {
      method: 'DELETE',
    })

  // Settings
  const getSettings = () => 
    fetchApi<Settings>('/app-settings')

  const updateSettings = (data: SettingsUpdateRequest) =>
    fetchApi<Settings>('/app-settings', {
      method: 'PUT',
      body: data,
    })

  // Health check
  const ping = () =>
    fetchApi<{ message: string; timestamp: string }>('/ping')

  return {
    // Dashboard
    getDashboardMetrics,
    getDashboardCharts,
    // Jobs
    getJobs,
    getJob,
    getJobItems,
    getJobErrors,
    createJob,
    // Languages
    getLanguages,
    createLanguage,
    updateLanguage,
    deleteLanguage,
    // Prompts
    getPrompts,
    getPrompt,
    createPrompt,
    updatePrompt,
    deletePrompt,
    // Settings
    getSettings,
    updateSettings,
    // Health
    ping,
  }
}
