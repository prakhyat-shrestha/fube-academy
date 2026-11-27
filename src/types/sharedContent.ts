export type SendType = 'GROUP' | 'INDIVIDUAL' | 'CLASS'

export type GroupRoles = 'STUDENT' | 'PARENTS' | 'TEACHER' | 'ADMIN' | 'ACCOUNTANT' | 'LIBRARIAN' | 'DRIVER'

// a saved row as returned by the API (one content and at most one user per row)
export interface sharedContentDisplayTypes {
  id: number
  title: string
  shareDate: string
  validUpTo: string
  description: string | null
  sendType: SendType
  contentListId: number
  groupRole: GroupRoles[]
  userId: number | null
  classSectionId: number | null
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  contentList?: {
    id: number
    url: string
  }
  classSection?: {
    class: {
      id: number
      name: string
    }
    section: {
      id: number
      name: string
    }
  }
  user?: {
    id: number
    name: string
  }
  created?: {
    id: number
    name: string
  }
  updated?: {
    id: number
    name: string
  }
}

// create payload: the backend creates one row per content (and per user for INDIVIDUAL)
export interface sharedContentTypes {
  title: string
  shareDate: string
  validUpTo: string
  description?: string
  sendType: SendType
  contentListId: number[]
  groupRole?: GroupRoles[]
  userId?: number[]
  classSectionId?: number
}

// update payload: a saved row holds single ids
export interface updateSharedContentTypes extends Partial<Omit<sharedContentTypes, 'contentListId' | 'userId'>> {
  contentListId?: number
  userId?: number | null
}
