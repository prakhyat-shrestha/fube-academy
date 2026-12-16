import instance from '@/axiosInstance/axiosInstance'
import {
  CreateBulkSubjectWiseAttendancePayload,
  UpdateBulkSubjectWiseAttendancePayload
} from '@/types/subjectWiseAttendance'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

export const listSubjectWiseAttendance = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/subjectWiseAttendance',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const getSubjectWiseAttendanceById = async (id: number) => {
  try {
    const res = await instance({
      url: `/subjectWiseAttendance/${id}`,
      method: 'GET'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addBulkSubjectWiseAttendance = async (payload: CreateBulkSubjectWiseAttendancePayload) => {
  try {
    const res = await instance({
      url: '/subjectWiseAttendance/create',
      method: 'POST',
      data: payload
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateBulkSubjectWiseAttendance = async (payload: UpdateBulkSubjectWiseAttendancePayload) => {
  try {
    const res = await instance({
      url: '/subjectWiseAttendance/bulk',
      method: 'PUT',
      data: payload
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteSubjectWiseAttendance = async (id: number) => {
  try {
    const res = await instance({
      url: `/subjectWiseAttendance/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchSubjectWiseAttendance = async (q: string) => {
  try {
    const res = await instance({
      url: '/subjectWiseAttendance/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
