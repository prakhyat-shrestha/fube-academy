import instance from '@/axiosInstance/axiosInstance'
import { lessonFormTypes } from '@/types/lesson'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<lessonFormTypes>) => {
  const topicName = formData.topicName?.map(t => t.trim())

  // keep description aligned with topicName by index (backend requires equal length)
  const description = topicName ? topicName.map((_, i) => formData.description?.[i]?.trim() ?? '') : undefined

  return {
    lessonName: formData.lessonName?.trim(),
    classSectionId: formData.classSectionId,
    subjectId: formData.subjectId,
    status: formData.status,
    completedDate: formData.completedDate,
    staffId: formData.staffId,
    topicName,
    description
  }
}

export const listLesson = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/lesson',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const getLessonById = async (id: number) => {
  try {
    const res = await instance({
      url: `/lesson/${id}`,
      method: 'GET'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addLesson = async (formData: Partial<lessonFormTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/lesson/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateLesson = async (id: number, formData: Partial<lessonFormTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/lesson/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteLesson = async (id: number) => {
  try {
    const res = await instance({
      url: `/lesson/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchLesson = async (q: string) => {
  try {
    const res = await instance({
      url: '/lesson/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
