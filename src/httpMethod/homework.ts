import instance from '@/axiosInstance/axiosInstance'
import { homeworkFormTypes, homeworkListParams } from '@/types/homework'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<homeworkFormTypes>) => {
  return {
    classSectionId: formData.classSectionId,
    subjectId: formData.subjectId,
    assignedDate: formData.assignedDate,
    submissionDate: formData.submissionDate,
    allocatedMarks: formData.allocatedMarks,
    description: formData.description,
    attachedFile: formData.attachedFile
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listHomework = async ({ page, limit, ...filters }: homeworkListParams) => {
  try {
    const res = await instance({
      url: '/homework',
      method: 'GET',
      params: cleanParams({ page, limit, ...filters })
    })
    return res.data
  } catch (err: any) {
    // backend responds 400 "Empty Data" when nothing matches -> treat as empty list
    if (err?.response?.status === 400 && err?.response?.data?.message === 'Empty Data') {
      return {
        data: [],
        pagination: { page, limit, total: 0, totalPages: 1 },
        success: true,
        message: 'Empty Data'
      }
    }
    throw new Error(getErrorMessage(err))
  }
}

export const addHomework = async (formData: homeworkFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/homework/create',
      method: 'POST',
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateHomework = async (id: number, formData: homeworkFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/homework/${id}`,
      method: 'PUT',
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteHomework = async (id: number) => {
  try {
    const res = await instance({
      url: `/homework/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchHomework = async (q: string) => {
  try {
    const res = await instance({
      url: '/homework/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
