import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import Navigation from '~/components/Navigation.vue'

// Mock useRoute
vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => ({
    path: '/'
  }))
}))

// Mock NuxtLink component
const NuxtLinkStub = {
  name: 'NuxtLink',
  props: ['to'],
  template: '<a :href="to"><slot /></a>'
}

describe('Navigation', () => {
  const createWrapper = (routePath = '/') => {
    // Update route mock
    vi.mocked(require('vue-router').useRoute).mockReturnValue({
      path: routePath
    })
    
    return mount(Navigation, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub
        },
        mocks: {
          useRoute: () => ({ path: routePath })
        }
      }
    })
  }

  describe('Links rendering', () => {
    it('renders all navigation links', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      expect(wrapper.text()).toContain('Dashboard')
      expect(wrapper.text()).toContain('Jobs')
      expect(wrapper.text()).toContain('Settings')
      expect(wrapper.text()).toContain('Prompts')
    })

    it('renders correct hrefs for links', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const links = wrapper.findAll('a')
      const hrefs = links.map(link => link.attributes('href'))
      
      expect(hrefs).toContain('/')
      expect(hrefs).toContain('/jobs')
      expect(hrefs).toContain('/settings')
      expect(hrefs).toContain('/prompts')
    })
  })

  describe('Logo', () => {
    it('renders logo text', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      expect(wrapper.text()).toContain('Translation Pipeline')
    })

    it('logo links to home', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const logoLink = wrapper.find('a[href="/"]')
      expect(logoLink.exists()).toBe(true)
    })
  })

  describe('Status indicator', () => {
    it('shows online status', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      expect(wrapper.text()).toContain('Online')
    })

    it('has green indicator dot', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const indicator = wrapper.find('.bg-green-500')
      expect(indicator.exists()).toBe(true)
    })

    it('indicator has pulse animation', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const indicator = wrapper.find('.animate-pulse')
      expect(indicator.exists()).toBe(true)
    })
  })

  describe('Mobile menu', () => {
    it('mobile menu button exists', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const button = wrapper.find('button.md\\:hidden')
      expect(button.exists()).toBe(true)
    })

    it('mobile menu is closed by default', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      // Mobile menu should not be visible initially
      const mobileMenu = wrapper.find('.md\\:hidden.py-4')
      expect(mobileMenu.exists()).toBe(false)
    })

    it('mobile menu opens on button click', async () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const button = wrapper.find('button.md\\:hidden')
      await button.trigger('click')
      
      // Mobile menu should now be visible
      const mobileMenu = wrapper.find('.md\\:hidden.py-4')
      expect(mobileMenu.exists()).toBe(true)
    })

    it('mobile menu closes on button click when open', async () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const button = wrapper.find('button.md\\:hidden')
      
      // Open
      await button.trigger('click')
      expect(wrapper.find('.md\\:hidden.py-4').exists()).toBe(true)
      
      // Close
      await button.trigger('click')
      expect(wrapper.find('.md\\:hidden.py-4').exists()).toBe(false)
    })
  })

  describe('Styling', () => {
    it('has correct background color', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const nav = wrapper.find('nav')
      expect(nav.classes()).toContain('bg-[#0a0a0f]')
    })

    it('has bottom border', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const nav = wrapper.find('nav')
      expect(nav.classes()).toContain('border-b')
      expect(nav.classes()).toContain('border-white/10')
    })
  })

  describe('Desktop navigation', () => {
    it('desktop nav is hidden on mobile', () => {
      const wrapper = mount(Navigation, {
        global: {
          stubs: {
            NuxtLink: NuxtLinkStub
          }
        }
      })
      
      const desktopNav = wrapper.find('.hidden.md\\:flex')
      expect(desktopNav.exists()).toBe(true)
    })
  })
})
