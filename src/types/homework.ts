export interface homeworkClassSectionTypes {
  id: number
  class: {
    id: number
    name: string
  }
  section: {
    id: number
    name: string
  }
}

export interface homeworkEvaluationTypes {
  id: number
  created: {
    id: number
    name: string
  }
  createdAt: string
  updatedAt: string
}

export interface homeworkTypes {
  id: number
  classSectionId: number
  subjectId: number
  assignedDate: string
  submissionDate: string
  allocatedMarks: number
  description: string
  attachedFile: string
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  subject: {
    id: number
    name: string
  }
  created: {
    id: number
    name: string
  }
  updated: {
    id: number
    name: number
  }
  classSection: homeworkClassSectionTypes
  evaluation: homeworkEvaluationTypes[]
}

export interface homeworkFormTypes {
  id: number
  classSectionId?: number
  subjectId?: number
  assignedDate?: string
  submissionDate?: string
  allocatedMarks?: number
  description?: string
  attachedFile?: File | string | null
}

// Filters supported by GET /homework
export interface homeworkFilterTypes {
  classSectionId?: number
  subjectId?: number
  assignedDate?: string
  submissionDate?: string
  allocatedMarks?: number
}

export interface homeworkListParams extends homeworkFilterTypes {
  page: number
  limit: number
}
