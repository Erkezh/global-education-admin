<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import QuestionListEditor from '@/components/tests/QuestionListEditor.vue'
import TestDetailsForm from '@/components/tests/TestDetailsForm.vue'
import { useAdminTestsStore } from '@/stores/adminTests'
import type { OptionDraft, QuestionDraft, TestDraft } from '@/types/admin'

const store = useAdminTestsStore()
const route = useRoute()
const router = useRouter()

const isCreateMode = computed(() => route.name === 'test-create')
const draft = computed(() => store.activeDraft)

const updateDraft = (updater: (draft: TestDraft) => TestDraft) => {
  store.setDraft(updater)
}

const createOption = (position: number): OptionDraft => ({
  id: `option_${crypto.randomUUID()}`,
  text: '',
  isCorrect: position === 1,
  position,
})

const createQuestion = (position: number): QuestionDraft => ({
  id: `question_${crypto.randomUUID()}`,
  prompt: '',
  explanation: '',
  position,
  options: [createOption(1), createOption(2)],
})

const updateField = (field: keyof Pick<TestDraft, 'title' | 'description' | 'status' | 'subjectId' | 'examId'>, value: string | null) => {
  updateDraft((current) => ({
    ...current,
    [field]: value,
  }))
}

const addQuestion = () => {
  updateDraft((current) => ({
    ...current,
    questions: [...current.questions, createQuestion(current.questions.length + 1)].map((question, index) => ({
      ...question,
      position: index + 1,
    })),
  }))
}

const removeQuestion = (questionId: string) => {
  updateDraft((current) => ({
    ...current,
    questions: current.questions
      .filter((question) => question.id !== questionId)
      .map((question, index) => ({ ...question, position: index + 1 })),
  }))
}

const updateQuestion = (questionId: string, field: keyof Pick<QuestionDraft, 'prompt' | 'explanation'>, value: string) => {
  updateDraft((current) => ({
    ...current,
    questions: current.questions.map((question) =>
      question.id === questionId ? { ...question, [field]: value } : question,
    ),
  }))
}

const addOption = (questionId: string) => {
  updateDraft((current) => ({
    ...current,
    questions: current.questions.map((question) => {
      if (question.id !== questionId) return question

      const nextOptions = [...question.options, createOption(question.options.length + 1)].map((option, index) => ({
        ...option,
        position: index + 1,
      }))

      return { ...question, options: nextOptions }
    }),
  }))
}

const removeOption = (questionId: string, optionId: string) => {
  updateDraft((current) => ({
    ...current,
    questions: current.questions.map((question) => {
      if (question.id !== questionId) return question

      const remaining = question.options
        .filter((option) => option.id !== optionId)
        .map((option, index) => ({ ...option, position: index + 1 }))

      if (!remaining.some((option) => option.isCorrect) && remaining[0]) {
        remaining[0].isCorrect = true
      }

      return { ...question, options: remaining }
    }),
  }))
}

const updateOption = (
  questionId: string,
  optionId: string,
  field: keyof Pick<OptionDraft, 'text' | 'isCorrect'>,
  value: string | boolean,
) => {
  updateDraft((current) => ({
    ...current,
    questions: current.questions.map((question) => {
      if (question.id !== questionId) return question

      return {
        ...question,
        options: question.options.map((option) =>
          option.id === optionId ? { ...option, [field]: value } : option,
        ),
      }
    }),
  }))
}

const setCorrectOption = (questionId: string, optionId: string) => {
  updateDraft((current) => ({
    ...current,
    questions: current.questions.map((question) => {
      if (question.id !== questionId) return question

      return {
        ...question,
        options: question.options.map((option) => ({
          ...option,
          isCorrect: option.id === optionId,
        })),
      }
    }),
  }))
}

const save = async () => {
  const saved = await store.saveDraft()
  if (saved) {
    await router.replace({ name: 'test-edit', params: { id: saved.id } })
  }
}

const archive = async () => {
  if (!draft.value) return
  await store.archiveTest(draft.value.id)
}

onMounted(async () => {
  if (!store.catalog.subjects.length) {
    await store.boot()
  }

  if (isCreateMode.value) {
    if (!store.activeDraft) {
      await store.openNewDraft()
    }
    return
  }

  const id = route.params.id
  if (typeof id === 'string') {
    await store.openExistingDraft(id)
  }
})
</script>

<template>
  <div class="editor-page">
    <section class="panel editor-top">
      <div>
        <h2>{{ isCreateMode ? 'New Test' : 'Edit Test' }}</h2>
        <p>
          Edit the test details and questions below.
        </p>
      </div>

      <div class="editor-actions">
        <button class="secondary-btn" type="button" @click="router.push({ name: 'test-list' })">Back</button>
        <button class="danger-btn" type="button" :disabled="!draft" @click="archive">Archive</button>
        <button class="primary-btn" type="button" :disabled="!draft || store.saving" @click="save">
          {{ store.saving ? 'Saving...' : 'Save' }}
        </button>
      </div>
    </section>

    <div v-if="store.error" class="panel feedback error">{{ store.error }}</div>
    <div v-else-if="!draft" class="panel feedback">Preparing editor...</div>
    <template v-else>
      <TestDetailsForm
        :draft="draft"
        :subjects="store.catalog.subjects"
        :exams="store.catalog.exams"
        @update-field="updateField"
      />

      <QuestionListEditor
        :questions="draft.questions"
        @add-question="addQuestion"
        @remove-question="removeQuestion"
        @update-question="updateQuestion"
        @add-option="addOption"
        @remove-option="removeOption"
        @update-option="updateOption"
        @set-correct-option="setCorrectOption"
      />
    </template>
  </div>
</template>

<style scoped>
.editor-page {
  display: grid;
  gap: 16px;
}

.panel {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow-md);
}

.editor-top,
.feedback {
  padding: 22px;
}

.editor-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.editor-top h2 {
  margin: 0;
  font-size: 1.4rem;
}

.editor-top p {
  margin: 8px 0 0;
  color: var(--text-soft);
  max-width: 620px;
  font-size: 0.92rem;
}

.editor-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.primary-btn,
.secondary-btn,
.danger-btn {
  border: 0;
  border-radius: 12px;
  padding: 11px 15px;
  font-weight: 700;
}

.primary-btn {
  background: var(--primary);
  color: white;
}

.secondary-btn {
  background: var(--surface-muted);
  color: var(--text);
}

.danger-btn {
  background: rgba(214, 69, 69, 0.08);
  color: var(--danger);
}

.feedback {
  color: var(--text-soft);
  font-size: 0.92rem;
}

.feedback.error {
  color: var(--danger);
}

@media (max-width: 720px) {
  .editor-top,
  .editor-actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
