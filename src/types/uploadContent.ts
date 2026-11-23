export type ContentType = 'ASSIGNMENT' | 'SYLLABUS' | 'OTHER_DOWNLOAD'

export type Availability = 'ADMIN' | 'CLASS' | 'STUDENT'

export interface uploadContentTypes {
  id: number
  contentTitle: string
  contentType: ContentType
  availability: Availability[]
  classSectionId: number
  date: string
  description: string | null
  sourceUrl: string | null
  file: string | null
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
}

// What the form sends: `file` is a File on upload, `date` can be a string or Date
export type uploadContentFormTypes = Partial<Omit<uploadContentTypes, 'file' | 'date'>> & {
  date?: string | Date
  file?: File | null
}
