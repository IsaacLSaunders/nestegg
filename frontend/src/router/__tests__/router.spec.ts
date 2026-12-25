import { describe, it, expect } from 'vitest'
import router from '@/router'

describe('router', () => {
  it.each(['/nope', '/a/b/c', '/portfolios/abc', '/accounts/12/unknown', '/nope/'])('resolves %s to not-found', (path) => {
    expect(router.resolve(path).name).toBe('not-found')
  })

  it('still resolves real routes', () => {
    expect(router.resolve('/portfolios/12').name).toBe('portfolio')
    expect(router.resolve('/portfolios/12/').name).toBe('portfolio')
    expect(router.resolve('/accounts/3/goal-seek').name).toBe('goal-seek')
    expect(router.resolve('/login').name).toBe('login')
  })
})
