export type dormitoryTypeEnum = 'BOYS' | 'GIRLS'

export interface dormitoryTypes {
  id: number
  name: string
  Type: dormitoryTypeEnum
  address: string
  inTake: string
  Description: string | null
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  created: {
    id: number
    name: string
  }
  updated: {
    id: number
    name: string
  } | null
}

export interface dormitoryFormTypes {
  id: number
  name?: string
  Type?: dormitoryTypeEnum
  address?: string
  inTake?: string
  Description?: string
}

// Filters supported by GET /dormitory
export interface dormitoryFilterTypes {
  name?: string
  Type?: dormitoryTypeEnum
}

export interface dormitoryListParams extends dormitoryFilterTypes {
  page: number
  limit: number
}
