<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const pageTitle = computed(() => {
  if (route.name === 'test-create') return 'New Test'
  if (route.name === 'test-edit') return 'Edit Test'
  return 'Tests'
})

const pageDescription = computed(() => {
  if (route.name === 'test-list') {
    return 'Create, organize, and edit test content.'
  }

  return 'Update test details, questions, and answer options.'
})
</script>

<template>
  <div class="admin-shell">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <div class="brand-badge">GE</div>
          <div class="brand-copy">
            <p class="brand-kicker">Global Education Admin</p>
            <h1>{{ pageTitle }}</h1>
            <p>{{ pageDescription }}</p>
          </div>
        </div>

        <nav class="nav">
          <RouterLink :to="{ name: 'test-list' }" class="nav-link" :class="{ active: route.name === 'test-list' }">
            All Tests
          </RouterLink>
          <RouterLink :to="{ name: 'test-create' }" class="nav-link" :class="{ active: route.name === 'test-create' }">
            New Test
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(246, 248, 246, 0.97);
  border-bottom: 1px solid var(--border);
}

.topbar-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 18px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-badge {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: var(--primary);
  color: white;
  font-weight: 800;
}

.brand-kicker {
  margin: 0 0 4px;
  color: var(--primary);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.brand-copy h1 {
  margin: 0;
  font-size: 1.35rem;
  letter-spacing: -0.04em;
}

.brand-copy p:last-child {
  margin: 6px 0 0;
  color: var(--text-soft);
  font-size: 0.92rem;
}

.nav {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.nav-link {
  padding: 10px 14px;
  border-radius: 999px;
  color: var(--text-soft);
  font-weight: 600;
}

.nav-link.active {
  background: var(--primary-soft);
  color: var(--primary);
}

.content {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 16px 48px;
}

@media (max-width: 760px) {
  .topbar-inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .nav {
    width: 100%;
  }

  .nav-link {
    flex: 1;
    text-align: center;
  }
}
</style>
