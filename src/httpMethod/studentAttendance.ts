import instance from '@/axiosInstance/axiosInstance'
import { CreateBulkStudentAttendancePayload, UpdateBulkStudentAttendancePayload } from '@/types/studentAttendance'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

export const listStudentAttendance = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/studentAttendance',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const getStudentAttendanceById = async (id: number) => {
  try {
    const res = await instance({
      url: `/studentAttendance/${id}`,
      method: 'GET'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addBulkStudentAttendance = async (payload: CreateBulkStudentAttendancePayload) => {
  try {
    const res = await instance({
      url: '/studentAttendance/create',
      method: 'POST',
      data: payload
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateBulkStudentAttendance = async (payload: UpdateBulkStudentAttendancePayload) => {
  try {
    const res = await instance({
      url: '/studentAttendance/bulk',
      method: 'PUT',
      data: payload
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteStudentAttendance = async (id: number) => {
  try {
    const res = await instance({
      url: `/studentAttendance/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchStudentAttendance = async (q: string) => {
  try {
    const res = await instance({
      url: '/studentAttendance/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
