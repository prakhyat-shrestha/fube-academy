import instance from '@/axiosInstance/axiosInstance'
import { routeFormTypes, routeListParams } from '@/types/route'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<routeFormTypes>) => {
  return {
    name: formData.name,
    farePrice: formData.farePrice
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listRoute = async ({ page, limit, ...filters }: routeListParams) => {
  try {
    const res = await instance({
      url: '/route',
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

export const addRoute = async (formData: routeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/route/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateRoute = async (id: number, formData: routeFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/route/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteRoute = async (id: number) => {
  try {
    const res = await instance({
      url: `/route/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchRoute = async (q: string) => {
  try {
    const res = await instance({
      url: '/route/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
