// types/examSchedule.ts
export interface examScheduleExamSetupTypes {
  id: number
  classSection: {
    class: {
      id: number
      name: string
    }
    section: {
      id: number
      name: string
    }
  }
  subject: {
    id: number
    name: string
  }
  examType: {
    id: number
    examName: string
  }
}

export interface examScheduleTypes {
  id: number
  examSetupId: number
  staffId: number
  classRoomId: number
  date: string
  startTime: string
  endTime: string
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  examSetup: examScheduleExamSetupTypes
  staff: {
    id: number
    name: string
  }
  classRoom: {
    id: number
    roomNumber: string
  }
  created: {
    id: number
    name: string
  }
  updated: {
    id: number
    name: string
  } | null
}

export interface examScheduleFormTypes {
  examSetupId: number | undefined
  staffId: number | undefined
  classRoomId: number | undefined
  date: string
  startTime: string
  endTime: string
}

// Filters supported by GET /examSchedule
export interface examScheduleFilterTypes {
  classId?: number | string
  classSectionId?: number | string
  examSetupId?: number | string
}

export interface examScheduleListParams extends examScheduleFilterTypes {
  page: number
  limit: number
}
