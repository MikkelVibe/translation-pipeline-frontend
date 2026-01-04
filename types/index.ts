// Job statuses matching backend enums
export type JobStatus = 'pending' | 'running' | 'completed' | 'failed'
export type JobItemStatus = 'queued' | 'processing' | 'done' | 'error'

// Language model
export interface Language {
  id: number
  code: string
  name: string
  created_at: string
  updated_at: string
}

// Prompt model
export interface Prompt {
  id: number
  name: string
  content: string
  is_active?: boolean
  created_at: string
  updated_at: string
}

// Translation model
export interface Translation {
  id: number
  job_item_id: number
  source_text: Record<string, string>
  translated_text: Record<string, string>
  created_at: string
  updated_at: string
}

// JobItem model
export interface JobItem {
  id: number
  job_id: number
  external_id: string
  status: JobItemStatus
  error_message: string | null
  translation?: Translation
  created_at: string
  updated_at: string
}

// Job model with computed attributes
export interface Job {
  id: number
  user_id: number
  integration_id: number | null
  source_lang_id: number
  target_lang_id: number
  prompt_id: number
  total_items: number
  // Computed attributes from backend
  status: JobStatus
  completed_items: number
  failed_items: number
  progress_percentage: number
  // Relations
  source_language?: Language
  target_language?: Language
  prompt?: Prompt
  items?: JobItem[]
  created_at: string
  updated_at: string
}

// Dashboard metrics response
export interface DashboardMetrics {
  totalTranslations: number
  totalJobs: number
  activeJobs: number
  failedJobs: number
  completedJobs: number
  queueSize: number
  errorRate: number
}

// Chart data types
export interface TimeSeriesDataPoint {
  time: string
  count: number
}

export interface StatusDistributionDataPoint {
  status: string
  count: number
}

export interface ChartData {
  translationsOverTime: TimeSeriesDataPoint[]
  jobStatusDistribution: StatusDistributionDataPoint[]
}

// Settings model
export interface Settings {
  id?: number
  user_id?: number
  max_retries: number
  retry_delay: number
  score_threshold: number
  manual_check_threshold: number
  created_at?: string
  updated_at?: string
}

// Laravel pagination meta
export interface PaginationLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  links: Array<{
    url: string | null
    label: string
    active: boolean
  }>
  path: string
  per_page: number
  to: number | null
  total: number
}

// Paginated response wrapper (supports both Laravel raw pagination and API Resource format)
export interface PaginatedResponse<T> {
  data: T[]
  links?: PaginationLinks
  meta?: PaginationMeta
  // Raw Laravel pagination fields (when not using API Resources)
  total?: number
  current_page?: number
  per_page?: number
  last_page?: number
  from?: number | null
  to?: number | null
}

// Single item response wrapper
export interface DataResponse<T> {
  data: T
}

// API error response
export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

// Create job request
export interface CreateJobRequest {
  source_lang_id: number
  target_lang_id: number
  prompt_id: number
  product_ids?: string[]
}

// Create/Update prompt request
export interface PromptRequest {
  name: string
  content: string
}

// Create/Update language request
export interface LanguageRequest {
  code: string
  name: string
}

// Update settings request
export interface SettingsUpdateRequest {
  max_retries?: number
  retry_delay?: number
  score_threshold?: number
  manual_check_threshold?: number
}
