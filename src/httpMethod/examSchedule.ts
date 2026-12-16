// httpMethod/examSchedule.ts
import instance from '@/axiosInstance/axiosInstance'
import { examScheduleFormTypes, examScheduleListParams } from '@/types/examSchedule'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<examScheduleFormTypes>) => {
  return {
    examSetupId: formData.examSetupId,
    staffId: formData.staffId,
    classRoomId: formData.classRoomId,
    date: formData.date,
    startTime: formData.startTime,
    endTime: formData.endTime
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listExamSchedule = async ({ page, limit, ...filters }: examScheduleListParams) => {
  try {
    const res = await instance({
      url: '/examSchedule',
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

export const addExamSchedule = async (formData: examScheduleFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/examSchedule/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateExamSchedule = async (id: number, formData: examScheduleFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/examSchedule/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteExamSchedule = async (id: number) => {
  try {
    const res = await instance({
      url: `/examSchedule/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchExamSchedule = async (q: string) => {
  try {
    const res = await instance({
      url: '/examSchedule/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
