export interface roomTypeTypes {
  id: number
  roomType: string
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

export interface roomTypeFormTypes {
  id: number
  roomType?: string
  Description?: string
}

// Filters supported by GET /roomType
export interface roomTypeFilterTypes {
  roomType?: string
}

export interface roomTypeListParams extends roomTypeFilterTypes {
  page: number
  limit: number
}
