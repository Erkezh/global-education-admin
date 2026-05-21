<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { useAdminTestsStore } from '@/stores/adminTests'

const store = useAdminTestsStore()
const router = useRouter()

const subjectMap = computed(() => new Map(store.catalog.subjects.map((subject) => [subject.id, subject.title])))

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))

const openCreate = async () => {
  await store.openNewDraft()
  await router.push({ name: 'test-create' })
}

const archive = async (id: string) => {
  await store.archiveTest(id)
}

onMounted(async () => {
  if (!store.tests.length && !store.loading) {
    await store.boot()
  }
})
</script>

<template>
  <div class="tests-page">
    <section class="panel top-card">
      <div>
        <h2>All Tests</h2>
        <p>
          Browse existing tests or create a new one.
        </p>
      </div>
      <button class="create-btn" type="button" @click="openCreate">Create test</button>
    </section>

    <section class="panel filters-card">
      <label class="field search-field">
        <span>Search</span>
        <input
          :value="store.filters.search"
          type="search"
          placeholder="Search by test title"
          @input="store.setFilters({ search: ($event.target as HTMLInputElement).value })"
        />
      </label>

      <div class="filters-row">
        <label class="field">
          <span>Status</span>
          <select :value="store.filters.status" @change="store.setFilters({ status: ($event.target as HTMLSelectElement).value as typeof store.filters.status })">
            <option value="all">All</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>

        <label class="field">
          <span>Subject</span>
          <select :value="store.filters.subjectId" @change="store.setFilters({ subjectId: ($event.target as HTMLSelectElement).value })">
            <option value="all">All subjects</option>
            <option v-for="subject in store.catalog.subjects" :key="subject.id" :value="subject.id">
              {{ subject.title }}
            </option>
          </select>
        </label>

        <button class="reset-btn" type="button" @click="store.resetFilters()">Reset</button>
      </div>
    </section>

    <div v-if="store.error" class="panel state-card error">{{ store.error }}</div>
    <div v-else-if="store.loading" class="panel state-card">Loading tests...</div>
    <div v-else-if="!store.tests.length" class="panel state-card">No tests found.</div>

    <section v-else class="test-list">
      <article
        v-for="test in store.tests"
        :key="test.id"
        class="test-item panel"
      >
        <button class="open-area" type="button" @click="router.push({ name: 'test-edit', params: { id: test.id } })">
          <div class="item-top">
            <span class="status-pill" :class="test.status">{{ test.status }}</span>
            <span class="meta">{{ test.questionCount }} questions</span>
          </div>

          <h3>{{ test.title }}</h3>
          <p>{{ test.description || 'No description yet.' }}</p>

          <div class="item-bottom">
            <span>Subject: <strong>{{ test.subjectId ? subjectMap.get(test.subjectId) : 'Not set' }}</strong></span>
            <span>Updated: {{ formatDate(test.updatedAt) }}</span>
          </div>
        </button>

        <div class="item-actions">
          <button class="action-btn open-btn" type="button" @click="router.push({ name: 'test-edit', params: { id: test.id } })">
            Open
          </button>
          <button class="action-btn archive-btn" type="button" @click="archive(test.id)">
            Archive
          </button>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.tests-page {
  display: grid;
  gap: 16px;
}

.panel {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow-md);
}

.top-card {
  padding: 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.top-card h2 {
  margin: 0;
  font-size: 1.45rem;
}

.top-card p {
  margin: 8px 0 0;
  color: var(--text-soft);
  font-size: 0.92rem;
}

.create-btn,
.reset-btn,
.action-btn {
  border: 0;
  border-radius: 12px;
  font-weight: 700;
}

.create-btn {
  padding: 12px 18px;
  background: var(--primary);
  color: white;
}

.filters-card {
  padding: 20px;
}

.filters-row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 12px;
  margin-top: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field span {
  font-size: 0.82rem;
  font-weight: 700;
}

.field input,
.field select {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-strong);
  background: #fff;
}

.search-field {
  margin-bottom: 2px;
}

.reset-btn {
  align-self: end;
  padding: 12px 14px;
  background: var(--surface-muted);
  color: var(--text);
}

.state-card {
  padding: 20px;
  color: var(--text-soft);
  font-size: 0.92rem;
}

.state-card.error {
  color: var(--danger);
}

.test-list {
  display: grid;
  gap: 12px;
}

.test-item {
  padding: 0;
  overflow: hidden;
}

.open-area {
  width: 100%;
  text-align: left;
  border: 0;
  background: #fff;
  padding: 20px 20px 14px;
}

.item-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.status-pill {
  display: inline-flex;
  padding: 7px 11px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 700;
  text-transform: capitalize;
}

.status-pill.draft {
  background: var(--primary-soft);
  color: var(--primary);
}

.status-pill.published {
  background: rgba(0, 138, 27, 0.14);
  color: var(--primary);
}

.status-pill.archived {
  background: rgba(121, 135, 121, 0.16);
  color: var(--text-faint);
}

.meta {
  color: var(--text-faint);
  font-size: 0.8rem;
}

.open-area h3 {
  margin: 14px 0 8px;
  font-size: 1.04rem;
}

.open-area p {
  margin: 0;
  color: var(--text-soft);
  font-size: 0.92rem;
}

.item-bottom {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--text-faint);
  font-size: 0.82rem;
  }

.item-actions {
  display: flex;
  gap: 10px;
  padding: 0 20px 18px;
}

.action-btn {
  padding: 10px 14px;
}

.open-btn {
  background: var(--primary-soft);
  color: var(--primary);
}

.archive-btn {
  background: rgba(214, 69, 69, 0.08);
  color: var(--danger);
}

@media (max-width: 720px) {
  .top-card {
    flex-direction: column;
    align-items: stretch;
  }

  .filters-row {
    grid-template-columns: 1fr;
  }

  .item-bottom,
  .item-actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
