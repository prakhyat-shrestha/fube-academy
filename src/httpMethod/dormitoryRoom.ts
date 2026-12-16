import instance from '@/axiosInstance/axiosInstance'
import { dormitoryRoomFormTypes, dormitoryRoomListParams } from '@/types/dormitoryRoom'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<dormitoryRoomFormTypes>) => {
  return {
    dormitoryId: formData.dormitoryId,
    roomNumber: formData.roomNumber,
    roomTypeId: formData.roomTypeId,
    numberOfBed: formData.numberOfBed,
    costPerBed: formData.costPerBed,
    description: formData.description
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listDormitoryRoom = async ({ page, limit, ...filters }: dormitoryRoomListParams) => {
  try {
    const res = await instance({
      url: '/dormitoryRoom',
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

export const addDormitoryRoom = async (formData: dormitoryRoomFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/dormitoryRoom/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateDormitoryRoom = async (id: number, formData: dormitoryRoomFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/dormitoryRoom/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteDormitoryRoom = async (id: number) => {
  try {
    const res = await instance({
      url: `/dormitoryRoom/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchDormitoryRoom = async (q: string) => {
  try {
    const res = await instance({
      url: '/dormitoryRoom/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
