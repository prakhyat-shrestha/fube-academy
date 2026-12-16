import { incidentTypes } from '@/types/incident'

export interface assignIncidentTypes {
  id: number
  incidentId: number
  studentId: number
  date: string
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  incident?: Pick<incidentTypes, 'id' | 'title' | 'point' | 'isNegative' | 'description'>
  student?: {
    id: number
    name: string
  }
}
