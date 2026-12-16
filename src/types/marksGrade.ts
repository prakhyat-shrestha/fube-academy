// ===================== types/marksGrade.ts =====================
export interface marksGradeTypes {
  id: number
  gpa: string
  percentFrom: number
  percentTo: number
  gpaFrom: string
  gpaTo: string
  description: string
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

export interface marksGradeFormTypes {
  id: number
  gpa?: number
  percentFrom?: number
  percentTo?: number
  gpaFrom?: number
  gpaTo?: number
  description?: string
}

// Filters supported by GET /marks-grade
export interface marksGradeFilterTypes {
  gpa?: number
  percentFrom?: number
  percentTo?: number
}

export interface marksGradeListParams extends marksGradeFilterTypes {
  page: number
  limit: number
}
