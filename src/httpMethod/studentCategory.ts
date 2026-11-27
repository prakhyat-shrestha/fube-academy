import instance from '@/axiosInstance/axiosInstance'
import { errorMessage, alertSuccess } from '@/views/errorHandling/error'
import { useAuthStore } from '@/stores/authStores'
import { StudentCategoryTypes } from '@/types/studentCategory'

const getErrorMessage = (e: any) => {
  return e?.response?.data?.message || 'something went wrong'
}

export const addStudentCategory = async (formData: Partial<StudentCategoryTypes>) => {
  const data = {
    category: formData.category
  }
  try {
    const res = await instance({
      url: '/studentCategory/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (e: any) {
    const message = getErrorMessage(e)
    throw message
  }
}

export const listStudentCategory = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/studentCategory',
      method: 'GET',
      params: { page, limit }
    })

    return res.data
  } catch (e: any) {
    const message = getErrorMessage(e)
    throw message
  }
}

export const updateStudentCategory = async (id: number, formData: Partial<StudentCategoryTypes>) => {
  const data = {
    category: formData.category
  }
  try {
    const res = await instance({
      url: `/studentCategory/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    const message = getErrorMessage(err)
    throw message
  }
}

export const deleteStudentCategory = async (id: number) => {
  try {
    const res = await instance({
      url: `/studentCategory/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    const message = getErrorMessage(err)
    throw message
  }
}

export const searchStudentCategory = async (q: string) => {
  try {
    const res = await instance({
      url: '/studentCategory/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    const message = getErrorMessage(err)
    throw message
  }
}
