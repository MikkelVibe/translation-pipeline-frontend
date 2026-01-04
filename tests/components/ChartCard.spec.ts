import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ChartCard from '~/components/ChartCard.vue'

describe('ChartCard', () => {
  describe('Title rendering', () => {
    it('renders title correctly', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Translations Over Time'
        }
      })
      
      expect(wrapper.text()).toContain('Translations Over Time')
    })

    it('renders title in h3 element with correct classes', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart'
        }
      })
      
      const h3 = wrapper.find('h3')
      expect(h3.exists()).toBe(true)
      expect(h3.text()).toBe('Test Chart')
      expect(h3.classes()).toContain('text-lg')
      expect(h3.classes()).toContain('font-semibold')
      expect(h3.classes()).toContain('text-white')
    })
  })

  describe('Height prop', () => {
    it('uses default height of 300px', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart'
        }
      })
      
      const container = wrapper.find('.relative')
      expect(container.attributes('style')).toContain('height: 300px')
    })

    it('uses custom height when provided', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart',
          height: '400px'
        }
      })
      
      const container = wrapper.find('.relative')
      expect(container.attributes('style')).toContain('height: 400px')
    })

    it('accepts different height formats', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart',
          height: '50vh'
        }
      })
      
      const container = wrapper.find('.relative')
      expect(container.attributes('style')).toContain('height: 50vh')
    })
  })

  describe('Default slot', () => {
    it('renders slot content', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart'
        },
        slots: {
          default: '<div data-testid="chart-content">Chart Here</div>'
        }
      })
      
      expect(wrapper.find('[data-testid="chart-content"]').exists()).toBe(true)
      expect(wrapper.text()).toContain('Chart Here')
    })

    it('slot content is inside the height container', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart',
          height: '200px'
        },
        slots: {
          default: '<canvas data-testid="canvas"></canvas>'
        }
      })
      
      const container = wrapper.find('.relative')
      expect(container.find('[data-testid="canvas"]').exists()).toBe(true)
    })
  })

  describe('Actions slot', () => {
    it('renders actions slot content', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart'
        },
        slots: {
          actions: '<button data-testid="action-btn">Export</button>'
        }
      })
      
      expect(wrapper.find('[data-testid="action-btn"]').exists()).toBe(true)
      expect(wrapper.text()).toContain('Export')
    })

    it('actions slot is in header area', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test Chart'
        },
        slots: {
          actions: '<button>Action</button>'
        }
      })
      
      const header = wrapper.find('.flex.items-center.justify-between')
      expect(header.find('button').exists()).toBe(true)
    })
  })

  describe('Card structure', () => {
    it('has card class', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test'
        }
      })
      
      expect(wrapper.classes()).toContain('card')
    })

    it('has padding', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test'
        }
      })
      
      expect(wrapper.classes()).toContain('p-6')
    })

    it('has header with margin bottom', () => {
      const wrapper = mount(ChartCard, {
        props: {
          title: 'Test'
        }
      })
      
      const header = wrapper.find('.flex.items-center.justify-between')
      expect(header.classes()).toContain('mb-4')
    })
  })
})
