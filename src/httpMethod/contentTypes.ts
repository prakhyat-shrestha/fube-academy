import instance from '@/axiosInstance/axiosInstance'
import { contentTypesTypes } from '@/types/contentTypes'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<contentTypesTypes>) => {
  return {
    name: formData.name,
    description: formData.description
  }
}

export const listContentTypes = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/contentTypes',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addContentTypes = async (formData: Partial<contentTypesTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/contentTypes/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateContentTypes = async (id: number, formData: Partial<contentTypesTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/contentTypes/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteContentTypes = async (id: number) => {
  try {
    const res = await instance({
      url: `/contentTypes/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchContentTypes = async (q: string) => {
  try {
    const res = await instance({
      url: '/contentTypes/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
