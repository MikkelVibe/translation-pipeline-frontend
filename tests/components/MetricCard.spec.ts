import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MetricCard from '~/components/MetricCard.vue'

describe('MetricCard', () => {
  describe('Basic rendering', () => {
    it('renders label correctly', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total Translations',
          value: 1234
        }
      })
      
      expect(wrapper.text()).toContain('Total Translations')
    })

    it('renders numeric value with formatting', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 1234567
        }
      })
      
      // Should be formatted with locale separators
      expect(wrapper.text()).toContain('1,234,567')
    })

    it('renders string value as-is', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Rate',
          value: '85%'
        }
      })
      
      expect(wrapper.text()).toContain('85%')
    })

    it('renders compact numbers when compact prop is true', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 1500000,
          compact: true
        }
      })
      
      // Should show compact format like 1.5M
      expect(wrapper.text()).toMatch(/1\.5M|1,5M/)
    })
  })

  describe('Subtitle', () => {
    it('renders subtitle when provided', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100,
          subtitle: 'Last 24 hours'
        }
      })
      
      expect(wrapper.text()).toContain('Last 24 hours')
    })

    it('does not render subtitle when not provided', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100
        }
      })
      
      expect(wrapper.find('.text-xs.text-gray-500').exists()).toBe(false)
    })
  })

  describe('Trend indicator', () => {
    it('shows positive trend with up arrow', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100,
          trend: 15
        }
      })
      
      expect(wrapper.text()).toContain('15%')
      // Should have green color for positive trend
      const trendDiv = wrapper.find('.flex.items-center.gap-1')
      expect(trendDiv.exists()).toBe(true)
      expect(trendDiv.classes()).toContain('text-green-400')
    })

    it('shows negative trend with down arrow', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100,
          trend: -10
        }
      })
      
      expect(wrapper.text()).toContain('10%')
      // Should have red color for negative trend
      expect(wrapper.find('.text-red-400').exists()).toBe(true)
    })

    it('does not show trend when not provided', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100
        }
      })
      
      expect(wrapper.find('.flex.items-center.gap-1').exists()).toBe(false)
    })

    it('respects trendPositive override', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Errors',
          value: 100,
          trend: -5,
          trendPositive: true // Even though trend is negative, we want it shown as positive (less errors is good)
        }
      })
      
      expect(wrapper.find('.text-green-400').exists()).toBe(true)
    })
  })

  describe('Variants', () => {
    it('renders default variant', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100,
          variant: 'default'
        }
      })
      
      expect(wrapper.find('.bg-gray-500\\/20').exists()).toBe(true)
    })

    it('renders success variant', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Completed',
          value: 100,
          variant: 'success'
        }
      })
      
      expect(wrapper.find('.bg-green-500\\/20').exists()).toBe(true)
    })

    it('renders warning variant', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Pending',
          value: 50,
          variant: 'warning'
        }
      })
      
      expect(wrapper.find('.bg-yellow-500\\/20').exists()).toBe(true)
    })

    it('renders danger variant', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Failed',
          value: 5,
          variant: 'danger'
        }
      })
      
      expect(wrapper.find('.bg-red-500\\/20').exists()).toBe(true)
    })

    it('renders info variant', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Active',
          value: 10,
          variant: 'info'
        }
      })
      
      expect(wrapper.find('.bg-blue-500\\/20').exists()).toBe(true)
    })
  })

  describe('Icon slot', () => {
    it('renders default icon placeholder when no icon provided', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100
        }
      })
      
      expect(wrapper.find('.w-5.h-5.bg-current').exists()).toBe(true)
    })

    it('renders custom icon in slot', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100
        },
        slots: {
          icon: '<svg data-testid="custom-icon"></svg>'
        }
      })
      
      expect(wrapper.find('[data-testid="custom-icon"]').exists()).toBe(true)
    })
  })

  describe('Card structure', () => {
    it('has card class', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100
        }
      })
      
      expect(wrapper.classes()).toContain('card')
    })

    it('has padding class', () => {
      const wrapper = mount(MetricCard, {
        props: {
          label: 'Total',
          value: 100
        }
      })
      
      expect(wrapper.classes()).toContain('p-6')
    })
  })
})
