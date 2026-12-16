export interface examAttendanceClassSectionTypes {
  class: { id: number; name: string }
  section: { id: number; name: string }
}

export interface examAttendanceSetupTypes {
  classSection: examAttendanceClassSectionTypes
  subject: { id: number; name: string }
  examType: { id: number; examName: string }
}

export interface examAttendanceStudentTypes {
  id: number
  IEMISNumber: string
  name: string
  rollNumber: string
}

export interface examAttendanceTypes {
  id: number
  examSetupId: number
  studentId: number
  attendance: boolean
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  examSetup: examAttendanceSetupTypes
  student: examAttendanceStudentTypes
  created: { id: number; name: string }
  updated: { id: number; name: string } | null
}

// studentId[i] <-> attendance[i]
export interface examAttendanceFormTypes {
  examSetupId: number
  studentId: number[]
  attendance: boolean[]
}

// Filters supported by GET /examAttendance
export interface examAttendanceFilterTypes {
  examSetupId?: number
  studentId?: number
  attendance?: boolean
}

export interface examAttendanceListParams extends examAttendanceFilterTypes {
  page: number
  limit: number
}
