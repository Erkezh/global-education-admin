import type {
  AdminCatalog,
  AdminTestsService,
  QuestionDraft,
  QuestionRecord,
  TestDetails,
  TestDraft,
  TestFilters,
  TestRecord,
} from '@/types/admin'

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms))
const STORAGE_KEY = 'global-education-admin-tests'

const createId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`

const catalog: AdminCatalog = {
  subjects: [
    { id: 'subject-math', title: 'Mathematics' },
    { id: 'subject-reading', title: 'Reading' },
    { id: 'subject-science', title: 'Science' },
  ],
  exams: [
    { id: 'exam-nis', title: 'NIS' },
    { id: 'exam-ktl', title: 'KTL' },
    { id: 'exam-rfms', title: 'RFMS' },
  ],
}

const seedTests: TestDetails[] = [
  {
    id: 'test_algebra_basics',
    title: 'Algebra Basics Sprint',
    description: 'Starter test for linear expressions and quick equation solving.',
    status: 'draft',
    subjectId: 'subject-math',
    examId: 'exam-school',
    questionCount: 2,
    createdAt: '2026-05-18T08:15:00.000Z',
    updatedAt: '2026-05-20T16:40:00.000Z',
    questions: [
      {
        id: 'question_linear_1',
        testId: 'test_algebra_basics',
        prompt: 'What is the value of x if x + 7 = 12?',
        explanation: 'This checks one-step equation solving.',
        position: 1,
        options: [
          { id: 'option_linear_1_a', questionId: 'question_linear_1', text: '3', isCorrect: false, position: 1 },
          { id: 'option_linear_1_b', questionId: 'question_linear_1', text: '5', isCorrect: true, position: 2 },
          { id: 'option_linear_1_c', questionId: 'question_linear_1', text: '7', isCorrect: false, position: 3 },
        ],
      },
      {
        id: 'question_linear_2',
        testId: 'test_algebra_basics',
        prompt: 'Which expression is equivalent to 3(x + 2)?',
        explanation: 'Tests distributive property.',
        position: 2,
        options: [
          { id: 'option_linear_2_a', questionId: 'question_linear_2', text: '3x + 6', isCorrect: true, position: 1 },
          { id: 'option_linear_2_b', questionId: 'question_linear_2', text: '3x + 2', isCorrect: false, position: 2 },
          { id: 'option_linear_2_c', questionId: 'question_linear_2', text: 'x + 6', isCorrect: false, position: 3 },
        ],
      },
    ],
  },
  {
    id: 'test_reading_inference',
    title: 'Reading Inference Checkpoint',
    description: 'Published set used to preview how production-ready content can look.',
    status: 'published',
    subjectId: 'subject-reading',
    examId: 'exam-nis',
    questionCount: 1,
    createdAt: '2026-05-15T10:00:00.000Z',
    updatedAt: '2026-05-21T07:30:00.000Z',
    questions: [
      {
        id: 'question_reading_1',
        testId: 'test_reading_inference',
        prompt: 'Why did the main character return to the library after school?',
        explanation: 'Inference question built for passage-based reading.',
        position: 1,
        options: [
          { id: 'option_reading_1_a', questionId: 'question_reading_1', text: 'To meet a friend', isCorrect: false, position: 1 },
          { id: 'option_reading_1_b', questionId: 'question_reading_1', text: 'To finish research for a project', isCorrect: true, position: 2 },
          { id: 'option_reading_1_c', questionId: 'question_reading_1', text: 'To return a lost notebook', isCorrect: false, position: 3 },
        ],
      },
    ],
  },
]

const canUseStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

const cloneDetails = (test: TestDetails): TestDetails => ({
  ...test,
  questions: test.questions.map((question) => ({
    ...question,
    options: question.options.map((option) => ({ ...option })),
  })),
})

const cloneTests = (items: TestDetails[]) => items.map(cloneDetails)

const loadStoredTests = (): TestDetails[] | null => {
  if (!canUseStorage()) {
    return null
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as TestDetails[]
    return Array.isArray(parsed) ? cloneTests(parsed) : null
  } catch {
    return null
  }
}

const saveStoredTests = (items: TestDetails[]) => {
  if (!canUseStorage()) {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

let tests: TestDetails[] = loadStoredTests() ?? cloneTests(seedTests)

const cloneQuestionDraft = (question: QuestionRecord): QuestionDraft => ({
  id: question.id,
  prompt: question.prompt,
  explanation: question.explanation,
  position: question.position,
  options: question.options.map((option) => ({
    id: option.id,
    text: option.text,
    isCorrect: option.isCorrect,
    position: option.position,
  })),
})

const matchesFilters = (test: TestDetails, filters: Partial<TestFilters>) => {
  const search = filters.search?.trim().toLowerCase()
  const matchesSearch = !search || [test.title, test.description].some((value) => value.toLowerCase().includes(search))
  const matchesStatus = !filters.status || filters.status === 'all' || test.status === filters.status
  const matchesSubject = !filters.subjectId || filters.subjectId === 'all' || test.subjectId === filters.subjectId
  return matchesSearch && matchesStatus && matchesSubject
}

const normalizeDraft = (draft: TestDraft): TestDetails => {
  const now = new Date().toISOString()
  const existing = tests.find((test) => test.id === draft.id)
  const baseCreatedAt = existing?.createdAt ?? now
  const questions = draft.questions.map((question, questionIndex) => {
    const questionId = question.id || createId('question')
    const options = question.options.map((option, optionIndex) => ({
      id: option.id || createId('option'),
      questionId,
      text: option.text.trim(),
      isCorrect: option.isCorrect,
      position: optionIndex + 1,
    }))

    return {
      id: questionId,
      testId: draft.id,
      prompt: question.prompt.trim(),
      explanation: question.explanation.trim(),
      position: questionIndex + 1,
      options,
    }
  })

  return {
    id: draft.id,
    title: draft.title.trim() || 'Untitled test',
    description: draft.description.trim(),
    status: draft.status,
    subjectId: draft.subjectId,
    examId: draft.examId,
    questionCount: questions.length,
    createdAt: baseCreatedAt,
    updatedAt: now,
    questions,
  }
}

class MockAdminTestsService implements AdminTestsService {
  async getCatalog() {
    await delay()
    return structuredClone(catalog)
  }

  async listTests(filters: Partial<TestFilters> = {}) {
    await delay()
    return tests
      .filter((test) => matchesFilters(test, filters))
      .map((test) => ({
        id: test.id,
        title: test.title,
        description: test.description,
        status: test.status,
        subjectId: test.subjectId,
        examId: test.examId,
        questionCount: test.questionCount,
        createdAt: test.createdAt,
        updatedAt: test.updatedAt,
      } satisfies TestRecord))
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
  }

  async getTestById(id: string) {
    await delay()
    const found = tests.find((test) => test.id === id)
    return found ? cloneDetails(found) : null
  }

  async createEmptyDraft() {
    await delay()
    return {
      id: createId('test'),
      title: '',
      description: '',
      status: 'draft',
      subjectId: catalog.subjects[0]?.id ?? null,
      examId: catalog.exams[0]?.id ?? null,
      questions: [
        {
          id: createId('question'),
          prompt: '',
          explanation: '',
          position: 1,
          options: [
            { id: createId('option'), text: '', isCorrect: true, position: 1 },
            { id: createId('option'), text: '', isCorrect: false, position: 2 },
          ],
        },
      ],
    }
  }

  async saveTest(draft: TestDraft) {
    await delay()
    const normalized = normalizeDraft(draft)
    const existingIndex = tests.findIndex((test) => test.id === draft.id)

    if (existingIndex >= 0) {
      tests.splice(existingIndex, 1, normalized)
    } else {
      tests = [normalized, ...tests]
    }

    saveStoredTests(tests)

    return cloneDetails(normalized)
  }

  async softDeleteTest(id: string) {
    await delay()
    tests = tests.map((test) => (test.id === id ? { ...test, status: 'archived', updatedAt: new Date().toISOString() } : test))
    saveStoredTests(tests)
  }
}

export const adminTestsService = new MockAdminTestsService()

export const mapDetailsToDraft = (test: TestDetails): TestDraft => ({
  id: test.id,
  title: test.title,
  description: test.description,
  status: test.status,
  subjectId: test.subjectId,
  examId: test.examId,
  questions: test.questions.map(cloneQuestionDraft),
})
