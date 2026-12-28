import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { routes } from '@/router/routes'

const makeRouter = () => createRouter({ history: createMemoryHistory(), routes })

describe('router', () => {
  it('serves the invitation at /wedding-dinner', async () => {
    const router = makeRouter()
    await router.push('/wedding-dinner')
    const route = router.currentRoute.value
    expect(route.path).toBe('/wedding-dinner')
    expect(route.matched[0]?.components?.default).toBeTruthy()
  })

  it('redirects unknown paths to /', async () => {
    const router = makeRouter()
    await router.push('/nao-existe/abc')
    expect(router.currentRoute.value.path).toBe('/')
  })
})
