export type WeekDayType = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export interface lessonPlanTypes {
  id: number
  lessonId: number
  topicId: number
  descriptionId: number
  notes: string | null
  staffId: number
  date: string
  file: string | File | null
  classRoutineId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  lesson?: {
    id: number
    lessonName: string
  }
  topic?: {
    id: number
    topicName: string
  }
  description?: {
    id: number
    description: string
  }
  staff?: {
    id: number
    name: string
  }
  classRoutine?: {
    id: number
    startTime: string
    endTime: string
    subject: {
      id: number
      name: string
    }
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
  }
}
