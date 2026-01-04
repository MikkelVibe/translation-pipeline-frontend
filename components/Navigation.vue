<template>
  <nav class="border-b border-white/10 bg-[#0a0a0f]">
    <div class="container mx-auto px-4 sm:px-6">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <NuxtLink to="/" class="text-lg sm:text-xl font-semibold text-white flex-shrink-0">
          <span class="hidden sm:inline">Translation Pipeline</span>
          <span class="sm:hidden">Trans Pipeline</span>
        </NuxtLink>

        <!-- Desktop Navigation -->
        <div class="hidden md:flex items-center gap-8">
          <div class="flex gap-1">
            <NuxtLink
              v-for="link in links"
              :key="link.href"
              :to="link.href"
              :class="[
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive(link.href)
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              ]"
            >
              <component :is="link.icon" class="w-4 h-4" />
              {{ link.label }}
            </NuxtLink>
          </div>
          <div class="flex items-center gap-2">
            <div 
              :class="[
                'w-2 h-2 rounded-full',
                status === 'online' ? 'bg-green-500 animate-pulse' : '',
                status === 'offline' ? 'bg-red-500' : '',
                status === 'loading' ? 'bg-yellow-500 animate-pulse' : ''
              ]" 
            />
            <span class="text-sm text-gray-400">
              {{ status === 'online' ? 'Online' : status === 'offline' ? 'Offline' : 'Connecting...' }}
            </span>
          </div>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="md:hidden p-2 text-gray-400 hover:text-white"
        >
          <IconX v-if="mobileMenuOpen" class="w-6 h-6" />
          <IconMenu v-else class="w-6 h-6" />
        </button>
      </div>

      <!-- Mobile Navigation -->
      <div v-if="mobileMenuOpen" class="md:hidden py-4 border-t border-white/10">
        <div class="flex flex-col gap-2">
          <NuxtLink
            v-for="link in links"
            :key="link.href"
            :to="link.href"
            @click="mobileMenuOpen = false"
            :class="[
              'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
              isActive(link.href)
                ? 'bg-blue-500/20 text-blue-400'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            ]"
          >
            <component :is="link.icon" class="w-5 h-5" />
            {{ link.label }}
          </NuxtLink>
          <div class="flex items-center gap-2 px-4 py-3 mt-2 border-t border-white/10">
            <div 
              :class="[
                'w-2 h-2 rounded-full',
                status === 'online' ? 'bg-green-500 animate-pulse' : '',
                status === 'offline' ? 'bg-red-500' : '',
                status === 'loading' ? 'bg-yellow-500 animate-pulse' : ''
              ]" 
            />
            <span class="text-sm text-gray-400">
              {{ status === 'online' ? 'System Online' : status === 'offline' ? 'System Offline' : 'Connecting...' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const api = useApi()

const mobileMenuOpen = ref(false)
const status = ref<'loading' | 'online' | 'offline'>('loading')

// Ping backend every 30 seconds
const checkHealth = async () => {
  try {
    await api.ping()
    status.value = 'online'
  } catch {
    status.value = 'offline'
  }
}

// Initial check and set up interval
onMounted(() => {
  checkHealth()
  const interval = setInterval(checkHealth, 30000)
  onUnmounted(() => clearInterval(interval))
})

// Icon components (inline SVGs)
const IconDashboard = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`
}

const IconBriefcase = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>`
}

const IconSettings = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`
}

const IconFileText = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>`
}

const IconMenu = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`
}

const IconX = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
}

const links = [
  { href: '/', label: 'Dashboard', icon: IconDashboard },
  { href: '/jobs', label: 'Jobs', icon: IconBriefcase },
  { href: '/settings', label: 'Settings', icon: IconSettings },
  { href: '/prompts', label: 'Prompts', icon: IconFileText },
]

const isActive = (href: string) => {
  if (href === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(href)
}
</script>
