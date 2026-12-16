export interface bookTypes {
  id: number
  title: string
  bookCategoriesId: number
  subjectId: number
  bookNo: string
  ISBNNo: string
  publisherName: string
  authorName: string
  rackNumber: string
  quantity: string
  bookPrice: string
  description: string
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  bookCategories: {
    id: number
    name: string
  }
  subject: {
    id: number
    name: string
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

export interface bookFormTypes {
  id: number
  title?: string
  bookCategoriesId?: number
  subjectId?: number
  bookNo?: string
  ISBNNo?: string
  publisherName?: string
  authorName?: string
  rackNumber?: string
  quantity?: string
  bookPrice?: string
  description?: string
}

// Filters supported by GET /book
export interface bookFilterTypes {
  bookCategoriesId?: number
  subjectId?: number
}

export interface bookListParams extends bookFilterTypes {
  page: number
  limit: number
}
