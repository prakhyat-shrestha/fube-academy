// types/examSetup.ts
export interface examSetupClassSectionTypes {
  class: {
    id: number
    name: string
  }
  section: {
    id: number
    name: string
  }
}

export interface examSetupMarksDistributionTypes {
  id: number
  examTitle: string
  examMarks: number
}

export interface examSetupTypes {
  id: number
  examSystem: 'SINGLE_EXAM' | 'MULTI_EXAM'
  examTypeId: number
  classSectionId: number
  totalMarksPerSub: number
  subjectId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  examType: {
    examName: string
    averagePassingExamination: boolean
    averageMark: number
  }
  classSection: examSetupClassSectionTypes
  subject: {
    id: number
    name: string
  }
  marksDistribution: examSetupMarksDistributionTypes[]
  created: {
    id: number
    name: string
  }
  updated: {
    id: number
    name: string
  } | null
}

export interface examSetupFormTypes {
  id: number
  examSystem?: 'SINGLE_EXAM' | 'MULTI_EXAM'
  examTypeId?: number[]
  classId?: number
  subjectId?: number[]
  totalMarksPerSub?: number
  examTitle?: string[]
  examMarks?: number[]
}

// Filters supported by GET /examSetup
export interface examSetupFilterTypes {
  examSystem?: 'SINGLE_EXAM' | 'MULTI_EXAM'
  examTypeId?: number
  classId?: number
  subjectId?: number
  totalMarksPerSub?: number
  examTitle?: string
  examMarks?: number
}

export interface examSetupListParams extends examSetupFilterTypes {
  page: number
  limit: number
}
