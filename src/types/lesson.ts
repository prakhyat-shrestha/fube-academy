export type TopicStatus = 'COMPLETED' | 'INCOMPLETE'

export interface topicTypes {
  id: number
  topicName: string
  lessonId: number
  completedDate: string | null
  status: TopicStatus
  description: string | null
}

export interface lessonTypes {
  id: number
  lessonName: string
  classSectionId: number
  subjectId: number
  staffId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  topic: topicTypes[]
  classSection: {
    id: number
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
  staff: {
    id: number
    name: string
  }
}
