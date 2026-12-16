export type memberTypeValues =
  'SUPER_ADMIN' | 'STUDENT' | 'PARENTS' | 'TEACHER' | 'ADMIN' | 'ACCOUNTANT' | 'RECEPTIONIST' | 'LIBRARIAN' | 'DRIVER'

export interface memberClassSectionTypes {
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

export interface memberTypes {
  id: number
  memberType: memberTypeValues
  name: string | null
  memberId: string
  classSectionId: number | null
  studentId: number | null
  parentId: number | null
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  classSection: memberClassSectionTypes | null
  student: {
    id: number
    name: string
  } | null
  parent: {
    id: number
    name: string
  } | null
  created: {
    id: number
    name: string
  }
  updated: {
    id: number
    name: string
  } | null
}

export interface memberFormTypes {
  id: number
  memberType?: memberTypeValues
  name?: string
  memberId?: string
  classSectionId?: number
  studentId?: number
  parentId?: number
}

// Filters supported by GET /member
export interface memberFilterTypes {
  memberType?: memberTypeValues
  classSectionId?: number
  studentId?: number
  parentId?: number
}

export interface memberListParams extends memberFilterTypes {
  page: number
  limit: number
}
