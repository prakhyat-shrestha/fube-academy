// @/types/evaluation.ts
export type evaluationCommentsTypes = 'WORST' | 'AVERAGE' | 'GOOD' | 'WELL_DONE'

export type evaluationHomeworkStatusTypes = 'NOT_COMPLETED' | 'PARTIAL_COMPLETED' | 'COMPLETED'

export interface evaluationStudentTypes {
  id: number
  name: string
  IEMISNumber: string
}

export interface evaluationHomeworkTypes {
  id: number
  assignedDate: string
  submissionDate: string
  allocatedMarks: number
  description: string
  attachedFile: string
}

export interface evaluationTypes {
  id: number
  studentId: number
  markObtained: number
  comments: evaluationCommentsTypes
  homeworkStatus: evaluationHomeworkStatusTypes
  downloadFile: string
  homeworkId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  student: evaluationStudentTypes
  homework: evaluationHomeworkTypes
}

export interface evaluationFormTypes {
  id: number
  studentId?: number
  markObtained?: number
  comments?: evaluationCommentsTypes
  homeworkStatus?: evaluationHomeworkStatusTypes
  downloadFile?: File | string | null
  homeworkId?: number
}

// Filters supported by GET /evaluation
export interface evaluationFilterTypes {
  homeworkId?: number
  studentId?: number
  comments?: evaluationCommentsTypes
  homeworkStatus?: evaluationHomeworkStatusTypes
}

export interface evaluationListParams extends evaluationFilterTypes {
  page: number
  limit: number
}
