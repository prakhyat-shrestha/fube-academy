// types/examType.ts
export interface examTypeTypes {
  id: number
  examName: string
  averagePassingExamination: boolean
  averageMark: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  created: {
    id: number
    name: string
  }
  updated: {
    id: number
    name: string
  } | null
}

export interface examTypeFormTypes {
  id: number
  examName?: string
  averagePassingExamination?: boolean
  averageMark?: number
}

// Filters supported by GET /examType
export interface examTypeFilterTypes {
  examName?: string
  averagePassingExamination?: boolean
  averageMark?: number
}

export interface examTypeListParams extends examTypeFilterTypes {
  page: number
  limit: number
}
