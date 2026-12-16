import instance from '@/axiosInstance/axiosInstance'
import { incidentTypes } from '@/types/incident'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<incidentTypes>) => {
  return {
    title: formData.title,
    point: formData.point,
    isNegative: formData.isNegative,
    description: formData.description
  }
}

export const listIncident = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/incident',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addIncident = async (formData: Partial<incidentTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/incident/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateIncident = async (id: number, formData: Partial<incidentTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/incident/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteIncident = async (id: number) => {
  try {
    const res = await instance({
      url: `/incident/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchIncident = async (q: string) => {
  try {
    const res = await instance({
      url: '/incident/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
