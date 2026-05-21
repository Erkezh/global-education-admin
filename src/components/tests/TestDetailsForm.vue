<script setup lang="ts">
import type { ExamSummary, SubjectSummary, TestDraft, TestStatus } from '@/types/admin'

defineProps<{
  draft: TestDraft
  subjects: SubjectSummary[]
  exams: ExamSummary[]
}>()

const emit = defineEmits<{
  updateField: [field: keyof Pick<TestDraft, 'title' | 'description' | 'status' | 'subjectId' | 'examId'>, value: string | TestStatus | null]
}>()
</script>

<template>
  <section class="details-form panel">
    <div class="form-header">
      <p class="step">Step 1</p>
      <h2>Details</h2>
      <p class="helper">Title, description, and settings.</p>
    </div>

    <div class="form-body">
      <label class="field">
        <span>Test title</span>
        <input
          :value="draft.title"
          type="text"
          placeholder="Например: Algebra Basics"
          @input="emit('updateField', 'title', ($event.target as HTMLInputElement).value)"
        />
      </label>

      <label class="field">
        <span>Description</span>
        <textarea
          :value="draft.description"
          rows="4"
          placeholder="Short test description"
          @input="emit('updateField', 'description', ($event.target as HTMLTextAreaElement).value)"
        ></textarea>
      </label>

      <div class="row">
        <label class="field">
          <span>Status</span>
          <select :value="draft.status" @change="emit('updateField', 'status', ($event.target as HTMLSelectElement).value as TestStatus)">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>

        <label class="field">
          <span>Subject</span>
          <select :value="draft.subjectId ?? ''" @change="emit('updateField', 'subjectId', ($event.target as HTMLSelectElement).value || null)">
            <option value="">Not selected</option>
            <option v-for="subject in subjects" :key="subject.id" :value="subject.id">
              {{ subject.title }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>Exam</span>
          <select :value="draft.examId ?? ''" @change="emit('updateField', 'examId', ($event.target as HTMLSelectElement).value || null)">
            <option value="">Not selected</option>
            <option v-for="exam in exams" :key="exam.id" :value="exam.id">
              {{ exam.title }}
            </option>
          </select>
        </label>
      </div>
    </div>
  </section>
</template>

<style scoped>
.panel {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow-md);
}

.details-form {
  overflow: hidden;
}

.form-header {
  padding: 22px 22px 14px;
  border-bottom: 1px solid #edf2ed;
}

.step {
  margin: 0 0 8px;
  color: var(--primary);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
}

.form-header h2 {
  margin: 0;
  font-size: 1.15rem;
}

.helper {
  margin: 8px 0 0;
  color: var(--text-soft);
  font-size: 0.88rem;
}

.form-body {
  padding: 20px 22px 22px;
}

.row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field + .field {
  margin-top: 14px;
}

.row .field + .field {
  margin-top: 0;
}

.field span {
  font-weight: 700;
  font-size: 0.8rem;
}

.field input,
.field textarea,
.field select {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-strong);
  background: #fff;
}

.field textarea {
  resize: vertical;
}

@media (max-width: 720px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>
