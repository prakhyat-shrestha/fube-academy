export interface contentListTypes {
  id: number
  contentTypesId: number
  url: string
  contentFile: string | null
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  contentTypes?: {
    id: number
    name: string
  }
}
