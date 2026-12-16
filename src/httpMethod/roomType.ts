import instance from '@/axiosInstance/axiosInstance'
import { roomTypeFormTypes, roomTypeListParams } from '@/types/roomType'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<roomTypeFormTypes>) => {
  return {
    roomType: formData.roomType,
    Description: formData.Description
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listRoomType = async ({ page, limit, ...filters }: roomTypeListParams) => {
  try {
    const res = await instance({
      url: '/roomType',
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

export const addRoomType = async (formData: roomTypeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/roomType/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateRoomType = async (id: number, formData: roomTypeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/roomType/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteRoomType = async (id: number) => {
  try {
    const res = await instance({
      url: `/roomType/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchRoomType = async (q: string) => {
  try {
    const res = await instance({
      url: '/roomType/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
