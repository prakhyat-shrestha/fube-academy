import instance from '@/axiosInstance/axiosInstance'
import { lessonTypes } from '@/types/lesson'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<lessonTypes>) => {
  return {
    lessonName: formData.lessonName,
    classSectionId: formData.classSectionId,
    subjectId: formData.subjectId,
    staffId: formData.staffId,
    topic: formData.topic?.map(t => ({
      id: t.id || undefined, // existing topics keep their id, new ones (0) have none
      topicName: t.topicName,
      description: t.description,
      status: t.status,
      completedDate: t.completedDate
    }))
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

export const addLesson = async (formData: Partial<lessonTypes>) => {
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

export const updateLesson = async (id: number, formData: Partial<lessonTypes>) => {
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
