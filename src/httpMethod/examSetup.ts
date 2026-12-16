// httpMethod/examSetup.ts
import instance from '@/axiosInstance/axiosInstance'
import { examSetupFormTypes, examSetupListParams } from '@/types/examSetup'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<examSetupFormTypes>) => {
  return {
    examSystem: formData.examSystem,
    examTypeId: formData.examTypeId,
    classId: formData.classId,
    subjectId: formData.subjectId,
    totalMarksPerSub: formData.totalMarksPerSub,
    examTitle: formData.examTitle,
    examMarks: formData.examMarks
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listExamSetup = async ({ page, limit, ...filters }: examSetupListParams) => {
  try {
    const res = await instance({
      url: '/examSetup',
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

export const addExamSetup = async (formData: examSetupFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/examSetup/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateExamSetup = async (id: number, formData: examSetupFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/examSetup/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteExamSetup = async (id: number) => {
  try {
    const res = await instance({
      url: `/examSetup/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchExamSetup = async (q: string) => {
  try {
    const res = await instance({
      url: '/examSetup/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
