export interface descriptionTypes {
  id: number
  description: string
  topicId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
}

export interface topicTypes {
  id: number
  topicName: string
  lessonId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  description: descriptionTypes | null
}

export type Status = 'COMPLETED' | 'PARTIAL_COMPLETED' | 'INCOMPLETE'

export interface lessonTypes {
  id: number
  lessonName: string
  classSectionId: number
  subjectId: number
  status: Status
  completedDate: string | null
  staffId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  topic: topicTypes[]
  staff: {
    id: number
    name: string
  }
  classSection: {
    id: number
    class: { id: number; name: string }
    section: { id: number; name: string }
  }
  subject: { id: number; name: string }
}

// Shape of the form / request body (topicName[i] pairs with description[i])
export interface lessonFormTypes {
  lessonName: string
  classSectionId: number
  subjectId: number
  status: Status
  completedDate: string | null
  staffId: number | null
  topicName: string[]
  description: string[]
}

// Handy for pre-filling an edit form from a fetched lesson
export const lessonToFormData = (lesson: lessonTypes): lessonFormTypes => ({
  lessonName: lesson.lessonName,
  classSectionId: lesson.classSectionId,
  subjectId: lesson.subjectId,
  status: lesson.status,
  topicName: lesson.topic.map(t => t.topicName),
  description: lesson.topic.map(t => t.description?.description ?? ''),
  completedDate: lesson.completedDate ? lesson.completedDate.slice(0, 10) : null,
  staffId: lesson.staffId
})
