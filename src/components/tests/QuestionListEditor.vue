<script setup lang="ts">
import type { OptionDraft, QuestionDraft } from '@/types/admin'

defineProps<{
  questions: QuestionDraft[]
}>()

const emit = defineEmits<{
  addQuestion: []
  removeQuestion: [questionId: string]
  updateQuestion: [questionId: string, field: keyof Pick<QuestionDraft, 'prompt' | 'explanation'>, value: string]
  addOption: [questionId: string]
  removeOption: [questionId: string, optionId: string]
  updateOption: [questionId: string, optionId: string, field: keyof Pick<OptionDraft, 'text' | 'isCorrect'>, value: string | boolean]
  setCorrectOption: [questionId: string, optionId: string]
}>()
</script>

<template>
  <section class="question-editor">
    <div class="editor-header panel">
      <div>
        <p class="step">Step 2</p>
        <h2>Questions</h2>
        <p class="helper">Add questions and mark the correct answer.</p>
      </div>
    </div>

    <div class="question-stack">
      <article v-for="question in questions" :key="question.id" class="question-card panel">
        <div class="question-top">
          <span class="question-number">Question {{ question.position }}</span>
          <button class="remove-question-btn" type="button" @click="emit('removeQuestion', question.id)">
            Remove
          </button>
        </div>

        <label class="field">
          <span>Question</span>
          <textarea
            :value="question.prompt"
            rows="3"
            placeholder="Enter your question"
            @input="emit('updateQuestion', question.id, 'prompt', ($event.target as HTMLTextAreaElement).value)"
          ></textarea>
        </label>

        <label class="field">
          <span>Explanation</span>
          <textarea
            :value="question.explanation"
            rows="2"
            placeholder="Optional explanation"
            @input="emit('updateQuestion', question.id, 'explanation', ($event.target as HTMLTextAreaElement).value)"
          ></textarea>
        </label>

        <div class="options-block">
          <div class="options-head">
            <div>
              <h3>Options</h3>
              <p>Select one correct option.</p>
            </div>

            <button class="add-option-btn" type="button" @click="emit('addOption', question.id)">
              Add option
            </button>
          </div>

          <div class="options-list">
            <div v-for="option in question.options" :key="option.id" class="option-item">
              <label class="radio-wrap">
                <input
                  :checked="option.isCorrect"
                  type="radio"
                  :name="`question-${question.id}`"
                  @change="emit('setCorrectOption', question.id, option.id)"
                />
                <span>Correct</span>
              </label>

              <input
                class="option-input"
                :value="option.text"
                type="text"
                placeholder="Option text"
                @input="emit('updateOption', question.id, option.id, 'text', ($event.target as HTMLInputElement).value)"
              />

              <button class="delete-option-btn" type="button" @click="emit('removeOption', question.id, option.id)">
                Remove
              </button>
            </div>
          </div>
        </div>
      </article>

      <button class="add-question-bottom" type="button" @click="emit('addQuestion')" aria-label="Add question">
        +
      </button>
    </div>
  </section>
</template>

<style scoped>
.question-editor {
  display: grid;
  gap: 14px;
}

.panel {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow-md);
}

.editor-header,
.question-card {
  padding: 22px;
}

.step {
  margin: 0 0 8px;
  color: var(--primary);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
}

.editor-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.editor-header h2,
.options-head h3 {
  margin: 0;
  font-size: 1.15rem;
}

.helper,
.options-head p {
  margin: 8px 0 0;
  color: var(--text-soft);
  font-size: 0.88rem;
}

.question-stack {
  display: grid;
  gap: 14px;
}

.question-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.question-number {
  font-weight: 700;
  color: var(--primary);
  font-size: 0.88rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field + .field {
  margin-top: 14px;
}

.field span {
  font-weight: 700;
  font-size: 0.8rem;
}

.field textarea,
.option-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-strong);
  background: #fff;
}

.options-block {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #edf2ed;
}

.options-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.options-list {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}

.option-item {
  display: grid;
  grid-template-columns: 120px 1fr auto;
  gap: 10px;
  align-items: center;
  padding: 12px;
  border-radius: 12px;
  background: var(--surface-muted);
}

.radio-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 0.84rem;
}

.add-option-btn,
.remove-question-btn,
.delete-option-btn,
.add-question-bottom {
  border: 0;
  border-radius: 12px;
  font-weight: 700;
}

.add-option-btn {
  padding: 10px 14px;
  background: var(--primary-soft);
  color: var(--primary);
}

.remove-question-btn,
.delete-option-btn {
  padding: 10px 12px;
  background: rgba(214, 69, 69, 0.08);
  color: var(--danger);
}

.add-question-bottom {
  width: 52px;
  height: 52px;
  margin: 2px auto 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  font-size: 1.7rem;
  line-height: 1;
}

@media (max-width: 720px) {
  .editor-header,
  .question-top,
  .options-head {
    flex-direction: column;
    align-items: stretch;
  }

  .option-item {
    grid-template-columns: 1fr;
  }
}
</style>
