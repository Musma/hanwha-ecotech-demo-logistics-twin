import {
  createRouter,
  createWebHashHistory,
  type RouteRecordRaw,
} from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/dashboard' },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/pages/dashboard/index.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/login.vue'),
    meta: { layout: 'blank' },
  },
  {
    path: '/jibun',
    name: 'jibun',
    component: () => import('@/pages/jibun/index.vue'),
  },
  {
    path: '/jibun-usage',
    name: 'jibun-usage',
    component: () => import('@/pages/jibun-usage/index.vue'),
  },
  {
    path: '/materials',
    name: 'materials',
    component: () => import('@/pages/materials/index.vue'),
  },
  {
    path: '/jibun-master',
    name: 'jibun-master',
    component: () => import('@/pages/jibun-master/index.vue'),
  },
  {
    path: '/blocks',
    name: 'blocks',
    component: () => import('@/pages/blocks/index.vue'),
  },
  {
    path: '/dispatch',
    name: 'dispatch',
    component: () => import('@/pages/dispatch/index.vue'),
  },
  {
    path: '/system',
    name: 'system',
    component: () => import('@/pages/system/index.vue'),
  },
  // 디자인시스템 컴포넌트 육안 확인용. 사이드바 메뉴에는 노출하지 않는다.
  {
    path: '/ui-preview',
    name: 'ui-preview',
    component: () => import('@/pages/ui-preview/index.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
