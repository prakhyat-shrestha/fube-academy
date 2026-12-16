export interface behaviourReportIncidentTypes {
  id: number
  incidentId: number
  title: string
  point: number
  isNegative: boolean
  description: string | null
  date: string
}

export interface behaviourReportTypes {
  studentId: number
  studentName: string
  totalPoints: number
  totalIncidents: number
  lastIncidentDate: string
  incidents: behaviourReportIncidentTypes[]
}
