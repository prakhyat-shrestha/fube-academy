import instance from '@/axiosInstance/axiosInstance'
import { bookFormTypes, bookListParams } from '@/types/book'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<bookFormTypes>) => {
  return {
    title: formData.title,
    bookCategoriesId: formData.bookCategoriesId,
    subjectId: formData.subjectId,
    bookNo: formData.bookNo,
    ISBNNo: formData.ISBNNo,
    publisherName: formData.publisherName,
    authorName: formData.authorName,
    rackNumber: formData.rackNumber,
    quantity: formData.quantity,
    bookPrice: formData.bookPrice,
    description: formData.description
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listBook = async ({ page, limit, ...filters }: bookListParams) => {
  try {
    const res = await instance({
      url: '/book',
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

export const addBook = async (formData: bookFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/book/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateBook = async (id: number, formData: bookFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/book/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteBook = async (id: number) => {
  try {
    const res = await instance({
      url: `/book/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchBook = async (q: string) => {
  try {
    const res = await instance({
      url: '/book/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
