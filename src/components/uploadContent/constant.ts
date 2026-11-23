import { Availability, ContentType } from '@/types/uploadContent'

export const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: 'ASSIGNMENT', label: 'Assignment' },
  { value: 'SYLLABUS', label: 'Syllabus' },
  { value: 'OTHER_DOWNLOAD', label: 'Other Downloads' }
]

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  ADMIN: 'All Admin',
  CLASS: 'Class',
  STUDENT: 'Student'
}

export const TYPE_LABEL: Record<ContentType, string> = {
  ASSIGNMENT: 'Assignment',
  SYLLABUS: 'Syllabus',
  OTHER_DOWNLOAD: 'Other Downloads'
}
