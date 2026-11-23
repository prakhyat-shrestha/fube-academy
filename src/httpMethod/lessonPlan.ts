import instance from '@/axiosInstance/axiosInstance'
import { lessonPlanTypes } from '@/types/lessonPlan'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<lessonPlanTypes>) => {
  const data = new FormData()
  if (formData.lessonId !== undefined) data.append('lessonId', String(formData.lessonId))
  if (formData.topicId !== undefined) data.append('topicId', String(formData.topicId))
  if (formData.descriptionId !== undefined) data.append('descriptionId', String(formData.descriptionId))
  if (formData.classRoutineId !== undefined) data.append('classRoutineId', String(formData.classRoutineId))
  if (formData.notes) data.append('notes', formData.notes)
  if (formData.staffId !== undefined) data.append('staffId', String(formData.staffId))
  if (formData.date) data.append('date', formData.date)
  if (formData.file instanceof File) data.append('file', formData.file)
  return data
}

export const listLessonPlan = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/lessonPlan',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addLessonPlan = async (formData: Partial<lessonPlanTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/lessonPlan/create',
      method: 'POST',
      // headers: { 'Content-Type': 'multipart/form-data' },
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateLessonPlan = async (id: number, formData: Partial<lessonPlanTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/lessonPlan/${id}`,
      method: 'PUT',
      // headers: { 'Content-Type': 'multipart/form-data' },
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteLessonPlan = async (id: number) => {
  try {
    const res = await instance({
      url: `/lessonPlan/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchLessonPlan = async (staffId: number) => {
  try {
    const q = staffId
    const res = await instance({
      url: '/lessonPlan/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
