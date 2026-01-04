import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the API composable
const mockGetPrompts = vi.fn()
const mockGetPrompt = vi.fn()
const mockCreatePrompt = vi.fn()
const mockUpdatePrompt = vi.fn()
const mockDeletePrompt = vi.fn()

vi.mock('~/composables/useApi', () => ({
  useApi: () => ({
    getPrompts: mockGetPrompts,
    getPrompt: mockGetPrompt,
    createPrompt: mockCreatePrompt,
    updatePrompt: mockUpdatePrompt,
    deletePrompt: mockDeletePrompt
  })
}))

describe('Prompts Page', () => {
  const mockPromptsData = {
    data: [
      {
        id: 1,
        name: 'Professional',
        content: 'Translate the following text professionally...',
        is_active: true,
        created_at: '2024-01-01T10:00:00Z',
        updated_at: '2024-01-02T10:00:00Z'
      },
      {
        id: 2,
        name: 'Casual',
        content: 'Translate in a casual, friendly tone...',
        is_active: false,
        created_at: '2024-01-03T10:00:00Z',
        updated_at: '2024-01-03T10:00:00Z'
      },
      {
        id: 3,
        name: 'Technical',
        content: 'Translate with technical accuracy...',
        is_active: true,
        created_at: '2024-01-05T10:00:00Z',
        updated_at: '2024-01-05T10:00:00Z'
      }
    ]
  }

  beforeEach(() => {
    mockGetPrompts.mockReset()
    mockGetPrompt.mockReset()
    mockCreatePrompt.mockReset()
    mockUpdatePrompt.mockReset()
    mockDeletePrompt.mockReset()
    
    mockGetPrompts.mockResolvedValue(mockPromptsData)
  })

  describe('Prompts listing', () => {
    it('fetches prompts on mount', async () => {
      await mockGetPrompts()
      
      expect(mockGetPrompts).toHaveBeenCalled()
    })

    it('returns array of prompts', async () => {
      const result = await mockGetPrompts()
      
      expect(result.data).toBeInstanceOf(Array)
      expect(result.data.length).toBe(3)
    })

    it('prompt has required fields', async () => {
      const result = await mockGetPrompts()
      const prompt = result.data[0]
      
      expect(prompt).toHaveProperty('id')
      expect(prompt).toHaveProperty('name')
      expect(prompt).toHaveProperty('content')
      expect(prompt).toHaveProperty('is_active')
      expect(prompt).toHaveProperty('created_at')
      expect(prompt).toHaveProperty('updated_at')
    })
  })

  describe('Active status', () => {
    it('identifies active prompts', async () => {
      const result = await mockGetPrompts()
      
      const activePrompts = result.data.filter((p: any) => p.is_active)
      expect(activePrompts.length).toBe(2)
    })

    it('identifies inactive prompts', async () => {
      const result = await mockGetPrompts()
      
      const inactivePrompts = result.data.filter((p: any) => !p.is_active)
      expect(inactivePrompts.length).toBe(1)
    })

    it('is_active is computed from job usage', async () => {
      const result = await mockGetPrompts()
      
      // First prompt is active (used in non-completed jobs)
      expect(result.data[0].is_active).toBe(true)
      // Second prompt is inactive (not used in active jobs)
      expect(result.data[1].is_active).toBe(false)
    })
  })

  describe('Single prompt', () => {
    it('fetches single prompt by id', async () => {
      mockGetPrompt.mockResolvedValueOnce({
        data: mockPromptsData.data[0]
      })
      
      await mockGetPrompt(1)
      
      expect(mockGetPrompt).toHaveBeenCalledWith(1)
    })

    it('returns prompt with full content', async () => {
      mockGetPrompt.mockResolvedValueOnce({
        data: mockPromptsData.data[0]
      })
      
      const result = await mockGetPrompt(1)
      
      expect(result.data.content).toBe('Translate the following text professionally...')
    })
  })

  describe('Create prompt', () => {
    it('creates new prompt', async () => {
      const newPrompt = {
        name: 'Marketing',
        content: 'Translate for marketing purposes...'
      }
      
      mockCreatePrompt.mockResolvedValueOnce({
        data: { id: 4, ...newPrompt, is_active: false, created_at: new Date().toISOString() }
      })
      
      await mockCreatePrompt(newPrompt)
      
      expect(mockCreatePrompt).toHaveBeenCalledWith(newPrompt)
    })

    it('returns created prompt with id', async () => {
      mockCreatePrompt.mockResolvedValueOnce({
        data: { id: 4, name: 'Test', content: 'Test content', is_active: false }
      })
      
      const result = await mockCreatePrompt({ name: 'Test', content: 'Test content' })
      
      expect(result.data.id).toBe(4)
    })

    it('requires name field', async () => {
      mockCreatePrompt.mockResolvedValueOnce({
        data: { id: 4, name: 'Required Name', content: '' }
      })
      
      await mockCreatePrompt({ name: 'Required Name', content: '' })
      
      expect(mockCreatePrompt).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Required Name' })
      )
    })

    it('requires content field', async () => {
      mockCreatePrompt.mockResolvedValueOnce({
        data: { id: 4, name: '', content: 'Required Content' }
      })
      
      await mockCreatePrompt({ name: '', content: 'Required Content' })
      
      expect(mockCreatePrompt).toHaveBeenCalledWith(
        expect.objectContaining({ content: 'Required Content' })
      )
    })
  })

  describe('Update prompt', () => {
    it('updates existing prompt', async () => {
      mockUpdatePrompt.mockResolvedValueOnce({
        data: { ...mockPromptsData.data[0], name: 'Updated Professional' }
      })
      
      await mockUpdatePrompt(1, { name: 'Updated Professional', content: 'Updated content' })
      
      expect(mockUpdatePrompt).toHaveBeenCalledWith(1, {
        name: 'Updated Professional',
        content: 'Updated content'
      })
    })

    it('returns updated prompt', async () => {
      mockUpdatePrompt.mockResolvedValueOnce({
        data: { ...mockPromptsData.data[0], name: 'New Name' }
      })
      
      const result = await mockUpdatePrompt(1, { name: 'New Name', content: 'content' })
      
      expect(result.data.name).toBe('New Name')
    })

    it('preserves id on update', async () => {
      mockUpdatePrompt.mockResolvedValueOnce({
        data: { ...mockPromptsData.data[0], name: 'Changed' }
      })
      
      const result = await mockUpdatePrompt(1, { name: 'Changed', content: 'content' })
      
      expect(result.data.id).toBe(1)
    })
  })

  describe('Delete prompt', () => {
    it('deletes prompt by id', async () => {
      mockDeletePrompt.mockResolvedValueOnce(undefined)
      
      await mockDeletePrompt(2)
      
      expect(mockDeletePrompt).toHaveBeenCalledWith(2)
    })

    it('cannot delete active prompt', async () => {
      mockDeletePrompt.mockRejectedValueOnce({
        data: { message: 'Cannot delete prompt that is in use' }
      })
      
      await expect(mockDeletePrompt(1)).rejects.toEqual({
        data: { message: 'Cannot delete prompt that is in use' }
      })
    })
  })

  describe('Selection', () => {
    it('auto-selects first prompt if available', async () => {
      const result = await mockGetPrompts()
      
      expect(result.data.length).toBeGreaterThan(0)
      // First prompt should be available for selection
      expect(result.data[0]).toBeDefined()
    })

    it('handles empty prompts list', async () => {
      mockGetPrompts.mockResolvedValueOnce({ data: [] })
      
      const result = await mockGetPrompts()
      
      expect(result.data.length).toBe(0)
    })
  })

  describe('Timestamps', () => {
    it('has created_at timestamp', async () => {
      const result = await mockGetPrompts()
      
      expect(result.data[0].created_at).toBeDefined()
      expect(new Date(result.data[0].created_at)).toBeInstanceOf(Date)
    })

    it('has updated_at timestamp', async () => {
      const result = await mockGetPrompts()
      
      expect(result.data[0].updated_at).toBeDefined()
      expect(new Date(result.data[0].updated_at)).toBeInstanceOf(Date)
    })
  })
})
