// ===================== types/marksRegister.ts =====================
// One row of the marks register result (GET /marks-register)
export interface obtainedMarksTypes {
  examTitle: string
  examMarks: number
  obtainedMarks: string
}

export interface marksRegisterRawTypes {
  id: number
  examSetupId: number
  studentId: number
  totalMarks: string
  totalMarksObtained: number
  teacherRemarks: string
  isDeleted: boolean
  schoolId: number
  createdBy: number
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  examSetup: {
    id: number
    examType: { id: number; examName: string; averageMark: number }
    classSection: { class: { id: number; name: string }; section: { id: number; name: string } }
    subject: { id: number; name: string }
  }
  student: { id: number; IEMISNumber: string; rollNumber: string; name: string }
  marksEntries: {
    id: number
    obtainedMarks: string
    marksDistribution: { id: number; examTitle: string; examMarks: number }
  }[]
  school: { id: number; name: string; address: string; email: string; phone: string }
  created: { id: number; name: string } | null
  updated: { id: number; name: string } | null
}

export interface marksRegisterTypes {
  id: number
  studentName: string
  IEMISNumber: string
  rollNumber: string
  position: number
  TotalMark: string
  passMarks: number
  obtainedMarks: obtainedMarksTypes[]
  totalObtainedMarks: number
  result: 'pass' | 'fail'
  grade: string | null
  description: string | null
  exam: string
  subject: string
  className: string
  sectionName: string
  schoolName: string
  schoolAddress: string
  schoolEmail: string
  schoolPhone: string
  schoolLogo: string
}

export interface marksRegisterEntryTypes {
  marksDistributionId: number | undefined
  obtainedMarks: number | undefined
}

export interface marksRegisterStudentTypes {
  studentId: number | undefined
  teacherRemarks?: string
  entries: marksRegisterEntryTypes[]
}

export interface marksRegisterFormTypes {
  examSetupId: number | undefined
  student: marksRegisterStudentTypes[]
}

// Filters supported by GET /marks-register
export interface marksRegisterFilterTypes {
  classId?: number | undefined
  classSectionId?: number | undefined
  examSetupId?: number | undefined
}

export interface marksRegisterListParams extends marksRegisterFilterTypes {
  page: number
  limit: number
}
