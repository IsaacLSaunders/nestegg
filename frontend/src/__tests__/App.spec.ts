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

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/', component: { template: '<div />' } }],
})

describe('App', () => {
  it('shows the disclaimer in a footer when signed out', async () => {
    const wrapper = mount(App, { global: { plugins: [createPinia(), router] } })
    await router.isReady()
    const footer = wrapper.find('footer')
    expect(footer.exists()).toBe(true)
    expect(footer.text()).toContain('Nestegg is a planning tool, not financial advice.')
    expect(footer.text()).toContain('they are not predictions or guarantees.')
  })
})
