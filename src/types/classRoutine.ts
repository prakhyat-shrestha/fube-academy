export type WeekDays = 'SUNDAY' | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY'

export interface classRoutineTypes {
  id: number
  dayOfWeek: WeekDays
  startTime: string
  endTime: string
  isActive: boolean
  classRoomId: number
  classSectionId: number
  subjectId: number
  staffId: number
  academicYearId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  academicYear?: { id: number; title: string }
  classRoom?: { id: number; roomNumber: string }
  classSection?: {
    class: { id: number; name: string }
    section: { id: number; name: string }
  }
  subject?: { id: number; name: string }
  staff?: { id: number; name: string }
}

// Query params accepted by GET /classRoutine/search
export interface classRoutineSearchParams {
  dayOfWeek?: WeekDays
  classSectionId?: number
  classRoomId?: number
  subjectId?: number
  staffId?: number
  academicYearId?: number
}
