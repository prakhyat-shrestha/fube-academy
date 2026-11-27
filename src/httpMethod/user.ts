import instance from '@/axiosInstance/axiosInstance'
import { userFormTypes } from '@/types/user'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<userFormTypes>) => {
  return {
    name: formData.name,
    email: formData.email,
    // an empty password on update means "keep the current one"
    password: formData.password || undefined,
    phone: formData.phone,
    isActive: formData.isActive
  }
}

export const listUser = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/users',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addUser = async (formData: Partial<userFormTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/users/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateUser = async (id: number, formData: Partial<userFormTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/users/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteUser = async (id: number) => {
  try {
    const res = await instance({
      url: `/users/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchUser = async (q: string) => {
  try {
    const res = await instance({
      url: '/users/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
