export interface routeTypes {
  id: number
  name: string
  farePrice: string
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  created: {
    id: number
    name: string
  } | null
  updated: {
    id: number
    name: string
  } | null
}

export interface routeFormTypes {
  id: number
  name?: string
  farePrice?: string
}

// Filters supported by GET /route
export interface routeFilterTypes {
  name?: string
  farePrice?: string
}

export interface routeListParams extends routeFilterTypes {
  page: number
  limit: number
}
