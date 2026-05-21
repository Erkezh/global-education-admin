import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { adminTestsService, mapDetailsToDraft } from '@/services/admin-tests.service'
import type { AdminCatalog, TestDetails, TestDraft, TestFilters, TestRecord } from '@/types/admin'

const defaultFilters = (): TestFilters => ({
  search: '',
  status: 'all',
  subjectId: 'all',
})

export const useAdminTestsStore = defineStore('admin-tests', () => {
  const tests = ref<TestRecord[]>([])
  const catalog = ref<AdminCatalog>({ subjects: [], exams: [] })
  const filters = ref<TestFilters>(defaultFilters())
  const activeDraft = ref<TestDraft | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)

  const publishedCount = computed(() => tests.value.filter((test) => test.status === 'published').length)
  const draftCount = computed(() => tests.value.filter((test) => test.status === 'draft').length)

  const loadCatalog = async () => {
    catalog.value = await adminTestsService.getCatalog()
  }

  const loadTests = async () => {
    loading.value = true
    error.value = null

    try {
      tests.value = await adminTestsService.listTests(filters.value)
    } catch (caught) {
      error.value = caught instanceof Error ? caught.message : 'Failed to load tests'
    } finally {
      loading.value = false
    }
  }

  const boot = async () => {
    loading.value = true
    error.value = null

    try {
      await Promise.all([loadCatalog(), loadTests()])
    } catch (caught) {
      error.value = caught instanceof Error ? caught.message : 'Failed to initialize admin panel'
    } finally {
      loading.value = false
    }
  }

  const openNewDraft = async () => {
    activeDraft.value = await adminTestsService.createEmptyDraft()
  }

  const openExistingDraft = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      const details = await adminTestsService.getTestById(id)
      if (!details) {
        throw new Error('Test not found')
      }

      activeDraft.value = mapDetailsToDraft(details)
    } catch (caught) {
      error.value = caught instanceof Error ? caught.message : 'Failed to open test'
    } finally {
      loading.value = false
    }
  }

  const saveDraft = async () => {
    if (!activeDraft.value) {
      return null
    }

    saving.value = true
    error.value = null

    try {
      const saved = await adminTestsService.saveTest(activeDraft.value)
      await loadTests()
      activeDraft.value = mapDetailsToDraft(saved)
      return saved
    } catch (caught) {
      error.value = caught instanceof Error ? caught.message : 'Failed to save test'
      return null
    } finally {
      saving.value = false
    }
  }

  const archiveTest = async (id: string) => {
    saving.value = true
    error.value = null

    try {
      await adminTestsService.softDeleteTest(id)
      if (activeDraft.value?.id === id) {
        activeDraft.value.status = 'archived'
      }
      await loadTests()
    } catch (caught) {
      error.value = caught instanceof Error ? caught.message : 'Failed to archive test'
    } finally {
      saving.value = false
    }
  }

  const setFilters = async (next: Partial<TestFilters>) => {
    filters.value = { ...filters.value, ...next }
    await loadTests()
  }

  const resetFilters = async () => {
    filters.value = defaultFilters()
    await loadTests()
  }

  const setDraft = (updater: (draft: TestDraft) => TestDraft) => {
    if (!activeDraft.value) {
      return
    }

    activeDraft.value = updater(activeDraft.value)
  }

  const replaceDetails = (details: TestDetails) => {
    activeDraft.value = mapDetailsToDraft(details)
  }

  return {
    tests,
    catalog,
    filters,
    activeDraft,
    loading,
    saving,
    error,
    publishedCount,
    draftCount,
    boot,
    openNewDraft,
    openExistingDraft,
    saveDraft,
    archiveTest,
    setFilters,
    resetFilters,
    setDraft,
    replaceDetails,
  }
})
