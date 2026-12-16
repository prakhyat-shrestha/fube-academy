import instance from '@/axiosInstance/axiosInstance'
import { examAttendanceFormTypes, examAttendanceListParams } from '@/types/examAttendance'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: examAttendanceFormTypes) => ({
  examSetupId: formData.examSetupId,
  studentId: formData.studentId,
  attendance: formData.attendance
})

// remove undefined / null / empty-string values so they are not sent as query params
const cleanParams = (params: Record<string, any>) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))

export const listExamAttendance = async ({ page, limit, ...filters }: examAttendanceListParams) => {
  try {
    const res = await instance({
      url: '/examAttendance',
      method: 'GET',
      params: cleanParams({ page, limit, ...filters })
    })
    return res.data
  } catch (err: any) {
    // current backend answers 400 "Empty Data" when nothing matches -> treat as empty list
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

export const addExamAttendance = async (formData: examAttendanceFormTypes) => {
  try {
    const res = await instance({
      url: '/examAttendance/create',
      method: 'POST',
      data: getFormData(formData)
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

// backend updates by examSetupId + studentId[] + attendance[] (not by row id)
export const updateExamAttendance = async (formData: examAttendanceFormTypes) => {
  try {
    const res = await instance({
      url: `/examAttendance/`,
      method: 'PUT',
      data: getFormData(formData)
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteExamAttendance = async (id: number) => {
  try {
    const res = await instance({ url: `/examAttendance/${id}`, method: 'DELETE' })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchExamAttendance = async (q: string, examSetupId?: number) => {
  try {
    const res = await instance({
      url: '/examAttendance/search',
      method: 'GET',
      params: cleanParams({ q, examSetupId })
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
