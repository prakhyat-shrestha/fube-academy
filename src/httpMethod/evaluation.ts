// @/httpMethod/evaluation.ts
import instance from '@/axiosInstance/axiosInstance'
import { evaluationFormTypes, evaluationListParams } from '@/types/evaluation'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<evaluationFormTypes>) => {
  return {
    studentId: formData.studentId,
    markObtained: formData.markObtained,
    comments: formData.comments,
    homeworkStatus: formData.homeworkStatus,
    downloadFile: formData.downloadFile,
    homeworkId: formData.homeworkId
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listEvaluation = async ({ page, limit, ...filters }: evaluationListParams) => {
  try {
    const res = await instance({
      url: '/evaluation',
      method: 'GET',
      params: cleanParams({ page, limit })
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

export const addEvaluation = async (formData: evaluationFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/evaluation/create',
      method: 'POST',
      data
      // headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateEvaluation = async (id: number, formData: evaluationFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/evaluation/${id}`,
      method: 'PUT',
      data
      // headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteEvaluation = async (id: number) => {
  try {
    const res = await instance({
      url: `/evaluation/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchEvaluation = async (q: string) => {
  try {
    const res = await instance({
      url: '/evaluation/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
