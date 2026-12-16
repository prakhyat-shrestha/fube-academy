export type AttendanceType = 'PRESENT' | 'LATE' | 'ABSENT' | 'HALF_DAY' | 'LEAVE'

export interface subjectWiseAttendanceTypes {
  id: number
  attendanceType: AttendanceType
  notes: string | null
  attendanceDate: string // ISO string, e.g. "2026-11-26T00:00:00.000Z"
  studentId: number
  classSectionId: number
  subjectId: number
  activeStatus: boolean
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  student: {
    id: number
    name: string
  }
  subject: {
    id: number
    name: string
  }
  classSection: {
    class: { id: number; name: string }
    section: { id: number; name: string }
  }
}

// POST /studentAttendance/create
export interface CreateSubjectWiseAttendanceRecord {
  studentId: number
  attendanceType: AttendanceType
  notes?: string | null
}

export interface CreateBulkSubjectWiseAttendancePayload {
  classSectionId: number
  subjectId: number
  attendanceDate: string // "YYYY-MM-DD"
  records: CreateSubjectWiseAttendanceRecord[]
}

// PUT /studentAttendance/bulk
export interface UpdateSubjectWiseAttendanceRecord {
  subjectWiseAttendanceId: number
  studentId: number
  attendanceType: AttendanceType
  notes?: string | null
}

export interface UpdateBulkSubjectWiseAttendancePayload {
  classSectionId?: number
  subjectId?: number
  attendanceDate?: string // "YYYY-MM-DD"
  records: UpdateSubjectWiseAttendanceRecord[]
}
