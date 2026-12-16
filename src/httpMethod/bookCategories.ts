import instance from '@/axiosInstance/axiosInstance'
import { bookCategoriesFormTypes, bookCategoriesListParams } from '@/types/bookCategories'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<bookCategoriesFormTypes>) => {
  return {
    name: formData.name
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listBookCategories = async ({ page, limit, ...filters }: bookCategoriesListParams) => {
  try {
    const res = await instance({
      url: '/bookCategories',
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

export const addBookCategories = async (formData: bookCategoriesFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/bookCategories/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateBookCategories = async (id: number, formData: bookCategoriesFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/bookCategories/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteBookCategories = async (id: number) => {
  try {
    const res = await instance({
      url: `/bookCategories/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchBookCategories = async (q: string) => {
  try {
    const res = await instance({
      url: '/bookCategories/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
