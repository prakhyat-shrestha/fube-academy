// httpMethod/examType.ts
import instance from '@/axiosInstance/axiosInstance'
import { examTypeFormTypes, examTypeListParams } from '@/types/examType'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<examTypeFormTypes>) => {
  return {
    examName: formData.examName,
    averagePassingExamination: formData.averagePassingExamination,
    averageMark: formData.averageMark
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listExamType = async ({ page, limit, ...filters }: examTypeListParams) => {
  try {
    const res = await instance({
      url: '/examType',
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

export const addExamType = async (formData: examTypeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/examType/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateExamType = async (id: number, formData: examTypeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/examType/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteExamType = async (id: number) => {
  try {
    const res = await instance({
      url: `/examType/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchExamType = async (q: string) => {
  try {
    const res = await instance({
      url: '/examType/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
