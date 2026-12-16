export interface bookCategoriesTypes {
  id: number
  name: string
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

export interface bookCategoriesFormTypes {
  id: number
  name?: string
}

// Filters supported by GET /book-categories
export interface bookCategoriesFilterTypes {}

export interface bookCategoriesListParams extends bookCategoriesFilterTypes {
  page: number
  limit: number
}
