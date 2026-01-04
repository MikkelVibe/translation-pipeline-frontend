import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusBadge from '~/components/StatusBadge.vue'

describe('StatusBadge', () => {
  // Job statuses
  describe('Job statuses', () => {
    it('renders pending status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'pending' }
      })
      
      expect(wrapper.text()).toBe('Pending')
      expect(wrapper.classes()).toContain('bg-yellow-500/20')
      expect(wrapper.classes()).toContain('text-yellow-400')
    })

    it('renders running status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'running' }
      })
      
      expect(wrapper.text()).toBe('Running')
      expect(wrapper.classes()).toContain('bg-blue-500/20')
      expect(wrapper.classes()).toContain('text-blue-400')
    })

    it('renders completed status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'completed' }
      })
      
      expect(wrapper.text()).toBe('Completed')
      expect(wrapper.classes()).toContain('bg-green-500/20')
      expect(wrapper.classes()).toContain('text-green-400')
    })

    it('renders failed status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'failed' }
      })
      
      expect(wrapper.text()).toBe('Failed')
      expect(wrapper.classes()).toContain('bg-red-500/20')
      expect(wrapper.classes()).toContain('text-red-400')
    })
  })

  // Job item statuses
  describe('Job item statuses', () => {
    it('renders queued status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'queued' }
      })
      
      expect(wrapper.text()).toBe('Queued')
      expect(wrapper.classes()).toContain('bg-yellow-500/20')
      expect(wrapper.classes()).toContain('text-yellow-400')
    })

    it('renders processing status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'processing' }
      })
      
      expect(wrapper.text()).toBe('Processing')
      expect(wrapper.classes()).toContain('bg-blue-500/20')
      expect(wrapper.classes()).toContain('text-blue-400')
    })

    it('renders done status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'done' }
      })
      
      expect(wrapper.text()).toBe('Done')
      expect(wrapper.classes()).toContain('bg-green-500/20')
      expect(wrapper.classes()).toContain('text-green-400')
    })

    it('renders error status with correct label and styling', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'error' }
      })
      
      expect(wrapper.text()).toBe('Error')
      expect(wrapper.classes()).toContain('bg-red-500/20')
      expect(wrapper.classes()).toContain('text-red-400')
    })
  })

  // Size variants
  describe('Size variants', () => {
    it('renders small size by default', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'pending' }
      })
      
      expect(wrapper.classes()).toContain('px-2')
      expect(wrapper.classes()).toContain('py-0.5')
      expect(wrapper.classes()).toContain('text-xs')
    })

    it('renders small size explicitly', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'pending', size: 'sm' }
      })
      
      expect(wrapper.classes()).toContain('px-2')
      expect(wrapper.classes()).toContain('py-0.5')
      expect(wrapper.classes()).toContain('text-xs')
    })

    it('renders medium size', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'pending', size: 'md' }
      })
      
      expect(wrapper.classes()).toContain('px-3')
      expect(wrapper.classes()).toContain('py-1')
      expect(wrapper.classes()).toContain('text-sm')
    })
  })

  // Common styling
  describe('Common styling', () => {
    it('has rounded-full class', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'pending' }
      })
      
      expect(wrapper.classes()).toContain('rounded-full')
    })

    it('has border class', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'pending' }
      })
      
      expect(wrapper.classes()).toContain('border')
    })

    it('has font-medium class', () => {
      const wrapper = mount(StatusBadge, {
        props: { status: 'pending' }
      })
      
      expect(wrapper.classes()).toContain('font-medium')
    })
  })
})
