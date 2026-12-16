import instance from '@/axiosInstance/axiosInstance'
import { dormitoryFormTypes, dormitoryListParams } from '@/types/dormitory'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<dormitoryFormTypes>) => {
  return {
    name: formData.name,
    Type: formData.Type,
    address: formData.address,
    inTake: formData.inTake,
    Description: formData.Description
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listDormitory = async ({ page, limit, ...filters }: dormitoryListParams) => {
  try {
    const res = await instance({
      url: '/dormitory',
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

export const addDormitory = async (formData: dormitoryFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/dormitory/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateDormitory = async (id: number, formData: dormitoryFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/dormitory/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteDormitory = async (id: number) => {
  try {
    const res = await instance({
      url: `/dormitory/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchDormitory = async (q: string) => {
  try {
    const res = await instance({
      url: '/dormitory/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
