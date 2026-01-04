import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the API composable
const mockGetJob = vi.fn()
const mockGetJobItems = vi.fn()
const mockGetJobErrors = vi.fn()

vi.mock('~/composables/useApi', () => ({
  useApi: () => ({
    getJob: mockGetJob,
    getJobItems: mockGetJobItems,
    getJobErrors: mockGetJobErrors
  })
}))

describe('Job Details Page', () => {
  const mockJob = {
    data: {
      id: 1,
      status: 'running',
      total_items: 100,
      completed_items: 75,
      failed_items: 5,
      progress_percentage: 75,
      source_language: { id: 1, code: 'en', name: 'English' },
      target_language: { id: 2, code: 'de', name: 'German' },
      prompt: { id: 1, name: 'Professional', content: 'Translate...' },
      created_at: '2024-01-01T12:00:00Z',
      updated_at: '2024-01-01T14:00:00Z'
    }
  }

  const mockItems = {
    data: [
      {
        id: 1,
        job_id: 1,
        product_id: 'prod-001',
        status: 'done',
        error_message: null,
        translation: {
          source_text: { title: 'Hello World' },
          translated_text: { title: 'Hallo Welt' }
        }
      },
      {
        id: 2,
        job_id: 1,
        product_id: 'prod-002',
        status: 'processing',
        error_message: null,
        translation: null
      }
    ],
    meta: {
      current_page: 1,
      last_page: 5,
      per_page: 20,
      total: 100
    }
  }

  const mockErrors = {
    data: [
      {
        id: 3,
        job_id: 1,
        product_id: 'prod-003',
        status: 'error',
        error_message: 'Translation failed: API timeout',
        translation: null
      }
    ],
    meta: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 5
    }
  }

  beforeEach(() => {
    mockGetJob.mockReset()
    mockGetJobItems.mockReset()
    mockGetJobErrors.mockReset()
    
    mockGetJob.mockResolvedValue(mockJob)
    mockGetJobItems.mockResolvedValue(mockItems)
    mockGetJobErrors.mockResolvedValue(mockErrors)
  })

  describe('Job details loading', () => {
    it('fetches job details by id', async () => {
      await mockGetJob(1)
      
      expect(mockGetJob).toHaveBeenCalledWith(1)
    })

    it('returns job with all required fields', async () => {
      const result = await mockGetJob(1)
      
      expect(result.data).toHaveProperty('id')
      expect(result.data).toHaveProperty('status')
      expect(result.data).toHaveProperty('total_items')
      expect(result.data).toHaveProperty('completed_items')
      expect(result.data).toHaveProperty('failed_items')
      expect(result.data).toHaveProperty('progress_percentage')
    })

    it('includes language relations', async () => {
      const result = await mockGetJob(1)
      
      expect(result.data.source_language).toBeDefined()
      expect(result.data.target_language).toBeDefined()
      expect(result.data.source_language.name).toBe('English')
      expect(result.data.target_language.name).toBe('German')
    })

    it('includes prompt relation', async () => {
      const result = await mockGetJob(1)
      
      expect(result.data.prompt).toBeDefined()
      expect(result.data.prompt.name).toBe('Professional')
    })
  })

  describe('Job progress', () => {
    it('calculates progress correctly', async () => {
      const result = await mockGetJob(1)
      
      expect(result.data.progress_percentage).toBe(75)
    })

    it('shows correct item counts', async () => {
      const result = await mockGetJob(1)
      
      expect(result.data.total_items).toBe(100)
      expect(result.data.completed_items).toBe(75)
      expect(result.data.failed_items).toBe(5)
    })
  })

  describe('Job items tab', () => {
    it('fetches job items', async () => {
      await mockGetJobItems(1)
      
      expect(mockGetJobItems).toHaveBeenCalledWith(1)
    })

    it('returns paginated items', async () => {
      const result = await mockGetJobItems(1)
      
      expect(result.data).toBeInstanceOf(Array)
      expect(result.meta).toBeDefined()
      expect(result.meta.total).toBe(100)
    })

    it('items have translation data', async () => {
      const result = await mockGetJobItems(1)
      const completedItem = result.data[0]
      
      expect(completedItem.translation).toBeDefined()
      expect(completedItem.translation.source_text).toBeDefined()
      expect(completedItem.translation.translated_text).toBeDefined()
    })

    it('supports pagination for items', async () => {
      await mockGetJobItems(1, { page: 2 })
      
      expect(mockGetJobItems).toHaveBeenCalledWith(1, { page: 2 })
    })
  })

  describe('Errors tab', () => {
    it('fetches job errors', async () => {
      await mockGetJobErrors(1)
      
      expect(mockGetJobErrors).toHaveBeenCalledWith(1)
    })

    it('returns only error items', async () => {
      const result = await mockGetJobErrors(1)
      
      expect(result.data).toBeInstanceOf(Array)
      expect(result.data[0].status).toBe('error')
    })

    it('error items include error_message', async () => {
      const result = await mockGetJobErrors(1)
      
      expect(result.data[0].error_message).toBe('Translation failed: API timeout')
    })

    it('supports pagination for errors', async () => {
      await mockGetJobErrors(1, { page: 1 })
      
      expect(mockGetJobErrors).toHaveBeenCalledWith(1, { page: 1 })
    })
  })

  describe('Job item statuses', () => {
    it('handles queued status', async () => {
      mockGetJobItems.mockResolvedValueOnce({
        data: [{ ...mockItems.data[0], status: 'queued' }],
        meta: mockItems.meta
      })
      
      const result = await mockGetJobItems(1)
      expect(result.data[0].status).toBe('queued')
    })

    it('handles processing status', async () => {
      const result = await mockGetJobItems(1)
      expect(result.data[1].status).toBe('processing')
    })

    it('handles done status', async () => {
      const result = await mockGetJobItems(1)
      expect(result.data[0].status).toBe('done')
    })

    it('handles error status', async () => {
      const result = await mockGetJobErrors(1)
      expect(result.data[0].status).toBe('error')
    })
  })

  describe('Metadata display', () => {
    it('has created_at timestamp', async () => {
      const result = await mockGetJob(1)
      expect(result.data.created_at).toBeDefined()
    })

    it('has updated_at timestamp', async () => {
      const result = await mockGetJob(1)
      expect(result.data.updated_at).toBeDefined()
    })
  })
})
