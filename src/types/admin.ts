export type TestStatus = 'draft' | 'published' | 'archived'

export interface SubjectSummary {
  id: string
  title: string
}

export interface ExamSummary {
  id: string
  title: string
}

export interface OptionRecord {
  id: string
  questionId: string
  text: string
  isCorrect: boolean
  position: number
}

export interface QuestionRecord {
  id: string
  testId: string
  prompt: string
  explanation: string
  position: number
  options: OptionRecord[]
}

export interface TestRecord {
  id: string
  title: string
  description: string
  status: TestStatus
  subjectId: string | null
  examId: string | null
  questionCount: number
  createdAt: string
  updatedAt: string
}

export interface TestDetails extends TestRecord {
  questions: QuestionRecord[]
}

export interface TestFilters {
  search: string
  status: TestStatus | 'all'
  subjectId: string | 'all'
}

export interface TestDraft {
  id: string
  title: string
  description: string
  status: TestStatus
  subjectId: string | null
  examId: string | null
  questions: QuestionDraft[]
}

export interface QuestionDraft {
  id: string
  prompt: string
  explanation: string
  position: number
  options: OptionDraft[]
}

export interface OptionDraft {
  id: string
  text: string
  isCorrect: boolean
  position: number
}

export interface AdminCatalog {
  subjects: SubjectSummary[]
  exams: ExamSummary[]
}

export interface AdminTestsService {
  getCatalog(): Promise<AdminCatalog>
  listTests(filters?: Partial<TestFilters>): Promise<TestRecord[]>
  getTestById(id: string): Promise<TestDetails | null>
  createEmptyDraft(): Promise<TestDraft>
  saveTest(draft: TestDraft): Promise<TestDetails>
  softDeleteTest(id: string): Promise<void>
}
