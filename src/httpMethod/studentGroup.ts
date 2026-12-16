import instance from '@/axiosInstance/axiosInstance'
import { studentGroupTypes } from '@/types/studentGroup'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<studentGroupTypes>) => {
  return {
    name: formData.name
  }
}

export const listStudentGroup = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/studentGroup',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addStudentGroup = async (formData: Partial<studentGroupTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/studentGroup/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateStudentGroup = async (id: number, formData: Partial<studentGroupTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/studentGroup/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteStudentGroup = async (id: number) => {
  try {
    const res = await instance({
      url: `/studentGroup/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchStudentGroup = async (q: string) => {
  try {
    const res = await instance({
      url: '/studentGroup/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
