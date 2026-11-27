import instance from '@/axiosInstance/axiosInstance'
import { sharedContentTypes, updateSharedContentTypes } from '@/types/sharedContent'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: sharedContentTypes) => {
  return {
    title: formData.title,
    shareDate: formData.shareDate,
    validUpTo: formData.validUpTo,
    description: formData.description,
    sendType: formData.sendType,
    contentListId: formData.contentListId,
    groupRole: formData.groupRole,
    userId: formData.userId,
    classSectionId: formData.classSectionId
  }
}

const getUpdateFormData = (formData: updateSharedContentTypes) => {
  return {
    title: formData.title,
    shareDate: formData.shareDate,
    validUpTo: formData.validUpTo,
    description: formData.description,
    sendType: formData.sendType,
    contentListId: formData.contentListId,
    groupRole: formData.groupRole,
    userId: formData.userId,
    classSectionId: formData.classSectionId
  }
}

export const listSharedContent = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/sharedContent',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addSharedContent = async (formData: sharedContentTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/sharedContent/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateSharedContent = async (id: number, formData: updateSharedContentTypes) => {
  try {
    const data = getUpdateFormData(formData)
    const res = await instance({
      url: `/sharedContent/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteSharedContent = async (id: number) => {
  try {
    const res = await instance({
      url: `/sharedContent/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchSharedContent = async (q: string) => {
  try {
    const res = await instance({
      url: '/sharedContent/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
