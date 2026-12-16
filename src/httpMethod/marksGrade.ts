// ===================== httpMethod/marksGrade.ts =====================
import instance from '@/axiosInstance/axiosInstance'
import { marksGradeFormTypes, marksGradeListParams } from '@/types/marksGrade'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<marksGradeFormTypes>) => {
  return {
    gpa: formData.gpa,
    percentFrom: formData.percentFrom,
    percentTo: formData.percentTo,
    gpaFrom: formData.gpaFrom,
    gpaTo: formData.gpaTo,
    description: formData.description
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listMarksGrade = async ({ page, limit, ...filters }: marksGradeListParams) => {
  try {
    const res = await instance({
      url: '/marksGrade',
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

export const addMarksGrade = async (formData: marksGradeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/marksGrade/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateMarksGrade = async (id: number, formData: marksGradeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/marksGrade/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteMarksGrade = async (id: number) => {
  try {
    const res = await instance({
      url: `/marksGrade/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchMarksGrade = async (q: string) => {
  try {
    const res = await instance({
      url: '/marksGrade/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
