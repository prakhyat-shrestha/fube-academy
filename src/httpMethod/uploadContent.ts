import instance from '@/axiosInstance/axiosInstance'
import { uploadContentFormTypes } from '@/types/uploadContent'
import { errorMessage, alertSuccess } from '@/views/errorHandling/error'

const getErrorMessage = (e: any) => {
  return e?.response?.data?.message || 'something went wrong.'
}

export const listUploadContent = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/uploadContent',
      method: 'GET',
      params: { page, limit }
    })

    return res.data
  } catch (err) {
    const message = getErrorMessage(err)
    throw message
  }
}

const getData = (formData: Partial<uploadContentFormTypes>) => {
  return {
    contentTitle: formData.contentTitle,
    contentType: formData.contentType,
    availability: formData.availability,
    classSectionId: formData.classSectionId,
    date: formData.date,
    description: formData.description,
    sourceUrl: formData.sourceUrl,
    file: formData.file
  }
}

export const addUploadContent = async (formData: Partial<uploadContentFormTypes>) => {
  const data = getData(formData)
  try {
    const res = await instance({
      url: '/uploadContent/create',
      method: 'POST',
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    return res.data
  } catch (err) {
    const message = getErrorMessage(err)
    throw message
  }
}

export const updateUploadContent = async (id: number, formData: Partial<uploadContentFormTypes>) => {
  const data = getData(formData)
  try {
    const res = await instance({
      url: `/uploadContent/${id}`,
      method: 'PUT',
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    return res.data
  } catch (err) {
    const message = getErrorMessage(err)
    throw message
  }
}

export const deleteUploadContent = async (id: number) => {
  try {
    const res = await instance({
      url: `/uploadContent/${id}`,
      method: 'DELETE'
    })

    return res.data
  } catch (err) {
    const message = getErrorMessage(err)
    throw message
  }
}

export const searchUploadContent = async (q: string) => {
  try {
    const res = await instance({
      url: '/uploadContent/search',
      method: 'GET',
      params: { q }
    })

    return res.data
  } catch (err) {
    const message = getErrorMessage(err)
    throw message
  }
}
