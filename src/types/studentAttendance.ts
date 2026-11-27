export type AttendanceType = 'PRESENT' | 'LATE' | 'ABSENT' | 'HALF_DAY' | 'LEAVE'

export interface studentAttendanceTypes {
  id: number
  attendanceType: AttendanceType
  notes: string | null
  attendanceDate: string // ISO string, e.g. "2026-11-26T00:00:00.000Z"
  studentId: number
  classSectionId: number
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
  classSection: {
    class: { id: number; name: string }
    section: { id: number; name: string }
  }
}

// POST /studentAttendance/create
export interface CreateStudentAttendanceRecord {
  studentId: number
  attendanceType: AttendanceType
  notes?: string | null
}

export interface CreateBulkStudentAttendancePayload {
  classSectionId: number
  attendanceDate: string // "YYYY-MM-DD"
  records: CreateStudentAttendanceRecord[]
}

// PUT /studentAttendance/bulk
export interface UpdateStudentAttendanceRecord {
  studentAttendanceId: number
  studentId: number
  attendanceType: AttendanceType
  notes?: string | null
}

export interface UpdateBulkStudentAttendancePayload {
  classSectionId?: number
  attendanceDate?: string // "YYYY-MM-DD"
  records: UpdateStudentAttendanceRecord[]
}
