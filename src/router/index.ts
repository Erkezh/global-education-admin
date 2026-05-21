import { createRouter, createWebHistory } from 'vue-router'

import AdminLayout from '@/layouts/AdminLayout.vue'
import TestEditorView from '@/views/tests/TestEditorView.vue'
import TestsListView from '@/views/tests/TestsListView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AdminLayout,
      children: [
        {
          path: '',
          name: 'test-list',
          component: TestsListView,
        },
        {
          path: 'tests/new',
          name: 'test-create',
          component: TestEditorView,
        },
        {
          path: 'tests/:id',
          name: 'test-edit',
          component: TestEditorView,
        },
      ],
    },
  ],
})

export default router
