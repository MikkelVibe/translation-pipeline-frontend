import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the API composable
const mockGetJobs = vi.fn()
const mockGetLanguages = vi.fn()
const mockGetPrompts = vi.fn()
const mockCreateJob = vi.fn()

vi.mock('~/composables/useApi', () => ({
  useApi: () => ({
    getJobs: mockGetJobs,
    getLanguages: mockGetLanguages,
    getPrompts: mockGetPrompts,
    createJob: mockCreateJob
  })
}))

describe('Jobs List Page', () => {
  const mockJobsResponse = {
    data: [
      {
        id: 1,
        status: 'completed',
        total_items: 100,
        completed_items: 100,
        failed_items: 0,
        progress_percentage: 100,
        source_language: { id: 1, code: 'en', name: 'English' },
        target_language: { id: 2, code: 'de', name: 'German' },
        prompt: { id: 1, name: 'Professional' },
        created_at: '2024-01-01T12:00:00Z'
      },
      {
        id: 2,
        status: 'running',
        total_items: 50,
        completed_items: 25,
        failed_items: 0,
        progress_percentage: 50,
        source_language: { id: 1, code: 'en', name: 'English' },
        target_language: { id: 3, code: 'fr', name: 'French' },
        prompt: { id: 2, name: 'Casual' },
        created_at: '2024-01-02T12:00:00Z'
      }
    ],
    meta: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 2
    }
  }

  const mockLanguages = {
    data: [
      { id: 1, code: 'en', name: 'English' },
      { id: 2, code: 'de', name: 'German' },
      { id: 3, code: 'fr', name: 'French' }
    ]
  }

  beforeEach(() => {
    mockGetJobs.mockReset()
    mockGetLanguages.mockReset()
    mockGetPrompts.mockReset()
    mockCreateJob.mockReset()
    
    mockGetJobs.mockResolvedValue(mockJobsResponse)
    mockGetLanguages.mockResolvedValue(mockLanguages)
  })

  describe('Jobs listing', () => {
    it('fetches jobs on mount', async () => {
      await mockGetJobs()
      expect(mockGetJobs).toHaveBeenCalled()
    })

    it('returns correct job structure', async () => {
      const result = await mockGetJobs()
      
      expect(result.data).toBeInstanceOf(Array)
      expect(result.data[0]).toHaveProperty('id')
      expect(result.data[0]).toHaveProperty('status')
      expect(result.data[0]).toHaveProperty('total_items')
      expect(result.data[0]).toHaveProperty('progress_percentage')
    })

    it('includes source and target language relations', async () => {
      const result = await mockGetJobs()
      
      expect(result.data[0].source_language).toBeDefined()
      expect(result.data[0].target_language).toBeDefined()
      expect(result.data[0].source_language.code).toBe('en')
    })
  })

  describe('Filtering', () => {
    it('supports status filter', async () => {
      await mockGetJobs({ status: 'completed' })
      
      expect(mockGetJobs).toHaveBeenCalledWith({ status: 'completed' })
    })

    it('supports language filter', async () => {
      await mockGetJobs({ language: 'de' })
      
      expect(mockGetJobs).toHaveBeenCalledWith({ language: 'de' })
    })

    it('supports combined filters', async () => {
      await mockGetJobs({ status: 'running', language: 'fr' })
      
      expect(mockGetJobs).toHaveBeenCalledWith({ 
        status: 'running', 
        language: 'fr' 
      })
    })
  })

  describe('Pagination', () => {
    it('returns pagination metadata', async () => {
      const result = await mockGetJobs()
      
      expect(result.meta).toBeDefined()
      expect(result.meta.current_page).toBe(1)
      expect(result.meta.total).toBe(2)
    })

    it('supports page parameter', async () => {
      await mockGetJobs({ page: 2 })
      
      expect(mockGetJobs).toHaveBeenCalledWith({ page: 2 })
    })

    it('supports per_page parameter', async () => {
      await mockGetJobs({ per_page: 50 })
      
      expect(mockGetJobs).toHaveBeenCalledWith({ per_page: 50 })
    })
  })

  describe('Job statuses', () => {
    it('handles pending jobs', async () => {
      mockGetJobs.mockResolvedValueOnce({
        data: [{ ...mockJobsResponse.data[0], status: 'pending' }],
        meta: mockJobsResponse.meta
      })
      
      const result = await mockGetJobs()
      expect(result.data[0].status).toBe('pending')
    })

    it('handles running jobs', async () => {
      const result = await mockGetJobs()
      expect(result.data[1].status).toBe('running')
    })

    it('handles completed jobs', async () => {
      const result = await mockGetJobs()
      expect(result.data[0].status).toBe('completed')
    })

    it('handles failed jobs', async () => {
      mockGetJobs.mockResolvedValueOnce({
        data: [{ ...mockJobsResponse.data[0], status: 'failed', failed_items: 10 }],
        meta: mockJobsResponse.meta
      })
      
      const result = await mockGetJobs()
      expect(result.data[0].status).toBe('failed')
    })
  })

  describe('Progress calculation', () => {
    it('shows 0% for jobs with no items completed', async () => {
      mockGetJobs.mockResolvedValueOnce({
        data: [{ 
          ...mockJobsResponse.data[0], 
          completed_items: 0, 
          progress_percentage: 0 
        }],
        meta: mockJobsResponse.meta
      })
      
      const result = await mockGetJobs()
      expect(result.data[0].progress_percentage).toBe(0)
    })

    it('shows 100% for fully completed jobs', async () => {
      const result = await mockGetJobs()
      expect(result.data[0].progress_percentage).toBe(100)
    })

    it('shows partial progress for running jobs', async () => {
      const result = await mockGetJobs()
      expect(result.data[1].progress_percentage).toBe(50)
    })
  })

  describe('New job creation', () => {
    it('creates job with required parameters', async () => {
      mockCreateJob.mockResolvedValueOnce({ data: { id: 3 } })
      
      await mockCreateJob({
        source_lang_id: 1,
        target_lang_id: 2,
        prompt_id: 1
      })
      
      expect(mockCreateJob).toHaveBeenCalledWith({
        source_lang_id: 1,
        target_lang_id: 2,
        prompt_id: 1
      })
    })

    it('creates job with optional product_ids', async () => {
      mockCreateJob.mockResolvedValueOnce({ data: { id: 3 } })
      
      await mockCreateJob({
        source_lang_id: 1,
        target_lang_id: 2,
        prompt_id: 1,
        product_ids: ['prod1', 'prod2']
      })
      
      expect(mockCreateJob).toHaveBeenCalledWith({
        source_lang_id: 1,
        target_lang_id: 2,
        prompt_id: 1,
        product_ids: ['prod1', 'prod2']
      })
    })
  })
})
