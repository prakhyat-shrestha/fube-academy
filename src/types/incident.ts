export interface incidentTypes {
  id: number
  title: string
  point: number
  isNegative: boolean
  description: string
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
}
