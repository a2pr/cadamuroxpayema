import { createRouter, createWebHistory } from 'vue-router'
import { routes, SITE_TITLE } from './routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.afterEach((to) => {
  document.title = (to.meta.title as string | undefined) ?? SITE_TITLE
})

export default router
