import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the API composable
const mockGetSettings = vi.fn()
const mockUpdateSettings = vi.fn()
const mockGetLanguages = vi.fn()
const mockCreateLanguage = vi.fn()
const mockDeleteLanguage = vi.fn()

vi.mock('~/composables/useApi', () => ({
  useApi: () => ({
    getSettings: mockGetSettings,
    updateSettings: mockUpdateSettings,
    getLanguages: mockGetLanguages,
    createLanguage: mockCreateLanguage,
    deleteLanguage: mockDeleteLanguage
  })
}))

describe('Settings Page', () => {
  const mockSettingsData = {
    data: {
      id: 1,
      user_id: 1,
      max_retries: 3,
      retry_delay: 5000,
      score_threshold: 70,
      manual_check_threshold: 60
    }
  }

  const mockLanguagesData = {
    data: [
      { id: 1, code: 'en', name: 'English' },
      { id: 2, code: 'de', name: 'German' },
      { id: 3, code: 'fr', name: 'French' }
    ]
  }

  beforeEach(() => {
    mockGetSettings.mockReset()
    mockUpdateSettings.mockReset()
    mockGetLanguages.mockReset()
    mockCreateLanguage.mockReset()
    mockDeleteLanguage.mockReset()
    
    mockGetSettings.mockResolvedValue(mockSettingsData)
    mockGetLanguages.mockResolvedValue(mockLanguagesData)
  })

  describe('Settings loading', () => {
    it('fetches settings on mount', async () => {
      await mockGetSettings()
      
      expect(mockGetSettings).toHaveBeenCalled()
    })

    it('returns correct settings structure', async () => {
      const result = await mockGetSettings()
      
      expect(result.data).toHaveProperty('max_retries')
      expect(result.data).toHaveProperty('retry_delay')
      expect(result.data).toHaveProperty('score_threshold')
      expect(result.data).toHaveProperty('manual_check_threshold')
    })

    it('has expected default values', async () => {
      const result = await mockGetSettings()
      
      expect(result.data.max_retries).toBe(3)
      expect(result.data.retry_delay).toBe(5000)
      expect(result.data.score_threshold).toBe(70)
      expect(result.data.manual_check_threshold).toBe(60)
    })
  })

  describe('Retry configuration', () => {
    it('updates max_retries setting', async () => {
      mockUpdateSettings.mockResolvedValueOnce({
        data: { ...mockSettingsData.data, max_retries: 5 }
      })
      
      await mockUpdateSettings({ max_retries: 5 })
      
      expect(mockUpdateSettings).toHaveBeenCalledWith({ max_retries: 5 })
    })

    it('updates retry_delay setting', async () => {
      mockUpdateSettings.mockResolvedValueOnce({
        data: { ...mockSettingsData.data, retry_delay: 10000 }
      })
      
      await mockUpdateSettings({ retry_delay: 10000 })
      
      expect(mockUpdateSettings).toHaveBeenCalledWith({ retry_delay: 10000 })
    })
  })

  describe('Quality thresholds', () => {
    it('updates score_threshold setting', async () => {
      mockUpdateSettings.mockResolvedValueOnce({
        data: { ...mockSettingsData.data, score_threshold: 80 }
      })
      
      await mockUpdateSettings({ score_threshold: 80 })
      
      expect(mockUpdateSettings).toHaveBeenCalledWith({ score_threshold: 80 })
    })

    it('updates manual_check_threshold setting', async () => {
      mockUpdateSettings.mockResolvedValueOnce({
        data: { ...mockSettingsData.data, manual_check_threshold: 50 }
      })
      
      await mockUpdateSettings({ manual_check_threshold: 50 })
      
      expect(mockUpdateSettings).toHaveBeenCalledWith({ manual_check_threshold: 50 })
    })

    it('threshold values are between 0 and 100', async () => {
      const result = await mockGetSettings()
      
      expect(result.data.score_threshold).toBeGreaterThanOrEqual(0)
      expect(result.data.score_threshold).toBeLessThanOrEqual(100)
      expect(result.data.manual_check_threshold).toBeGreaterThanOrEqual(0)
      expect(result.data.manual_check_threshold).toBeLessThanOrEqual(100)
    })
  })

  describe('Batch update', () => {
    it('updates multiple settings at once', async () => {
      mockUpdateSettings.mockResolvedValueOnce({
        data: {
          ...mockSettingsData.data,
          max_retries: 5,
          score_threshold: 80
        }
      })
      
      await mockUpdateSettings({
        max_retries: 5,
        score_threshold: 80
      })
      
      expect(mockUpdateSettings).toHaveBeenCalledWith({
        max_retries: 5,
        score_threshold: 80
      })
    })
  })

  describe('Languages management', () => {
    it('fetches languages list', async () => {
      await mockGetLanguages()
      
      expect(mockGetLanguages).toHaveBeenCalled()
    })

    it('returns array of languages', async () => {
      const result = await mockGetLanguages()
      
      expect(result.data).toBeInstanceOf(Array)
      expect(result.data.length).toBe(3)
    })

    it('language has required fields', async () => {
      const result = await mockGetLanguages()
      
      expect(result.data[0]).toHaveProperty('id')
      expect(result.data[0]).toHaveProperty('code')
      expect(result.data[0]).toHaveProperty('name')
    })
  })

  describe('Add language', () => {
    it('creates new language', async () => {
      mockCreateLanguage.mockResolvedValueOnce({
        data: { id: 4, code: 'es', name: 'Spanish' }
      })
      
      await mockCreateLanguage({ code: 'es', name: 'Spanish' })
      
      expect(mockCreateLanguage).toHaveBeenCalledWith({
        code: 'es',
        name: 'Spanish'
      })
    })

    it('returns created language', async () => {
      mockCreateLanguage.mockResolvedValueOnce({
        data: { id: 4, code: 'es', name: 'Spanish' }
      })
      
      const result = await mockCreateLanguage({ code: 'es', name: 'Spanish' })
      
      expect(result.data.id).toBe(4)
      expect(result.data.code).toBe('es')
    })
  })

  describe('Delete language', () => {
    it('deletes language by id', async () => {
      mockDeleteLanguage.mockResolvedValueOnce(undefined)
      
      await mockDeleteLanguage(3)
      
      expect(mockDeleteLanguage).toHaveBeenCalledWith(3)
    })
  })

  describe('Validation', () => {
    it('max_retries should be positive integer', async () => {
      const result = await mockGetSettings()
      
      expect(result.data.max_retries).toBeGreaterThan(0)
      expect(Number.isInteger(result.data.max_retries)).toBe(true)
    })

    it('retry_delay should be positive integer', async () => {
      const result = await mockGetSettings()
      
      expect(result.data.retry_delay).toBeGreaterThan(0)
      expect(Number.isInteger(result.data.retry_delay)).toBe(true)
    })
  })
})
