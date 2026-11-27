import instance from '@/axiosInstance/axiosInstance'
import { contentListTypes } from '@/types/contentList'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<contentListTypes>) => {
  return {
    contentTypesId: formData.contentTypesId,
    url: formData.url,
    contentFile: formData.contentFile
  }
}

export const listContentList = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/contentList',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addContentList = async (formData: Partial<contentListTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/contentList/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateContentList = async (id: number, formData: Partial<contentListTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/contentList/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteContentList = async (id: number) => {
  try {
    const res = await instance({
      url: `/contentList/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchContentList = async (q: string) => {
  try {
    const res = await instance({
      url: '/contentList/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
