import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'

vi.mock('@/api/client', () => ({
  api: vi.fn<(method: string, path: string, body?: unknown, opts?: { silentUnauthorized?: boolean }) => Promise<unknown>>(),
  ApiError: class extends Error {},
  setUnauthorizedHandler: vi.fn<(handler: () => void) => void>(),
}))

import App from '../App.vue'
import { useAuthStore } from '@/stores/auth'

const disclaimer =
  'Nestegg is a planning tool, not financial advice. Projections are estimates built from the assumptions you enter — they are not predictions or guarantees.'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: { template: '<div />' } },
    { path: '/portfolios', component: { template: '<div />' } },
  ],
})

describe('App', () => {
  it('shows the disclaimer in a footer when signed out', async () => {
    const wrapper = mount(App, { global: { plugins: [createPinia(), router] } })
    await router.isReady()
    const footer = wrapper.find('footer')
    expect(footer.exists()).toBe(true)
    expect(footer.text()).toBe(disclaimer)
  })

  it('shows the disclaimer in a footer when signed in', async () => {
    const pinia = createPinia()
    useAuthStore(pinia).user = { id: 1, email: 'a@b.c', birthDate: '1990-06-15', deathAge: 90 }
    const wrapper = mount(App, { global: { plugins: [pinia, router] } })
    await router.isReady()
    expect(wrapper.text()).toContain('Sign out')
    const footer = wrapper.find('footer')
    expect(footer.exists()).toBe(true)
    expect(footer.text()).toBe(disclaimer)
  })
})
