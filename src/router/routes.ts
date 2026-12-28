import type { RouteRecordRaw } from 'vue-router'

export const SITE_TITLE = 'Cadamuro & Payema'

export const routes: RouteRecordRaw[] = [
  { path: '/', component: () => import('@/views/HomeView.vue'), meta: { title: SITE_TITLE } },
  {
    path: '/wedding-dinner',
    component: () => import('@/views/WeddingDinnerView.vue'),
    meta: { title: 'Save the Date' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]
