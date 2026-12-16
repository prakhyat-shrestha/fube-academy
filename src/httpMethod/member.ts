import instance from '@/axiosInstance/axiosInstance'
import { memberFormTypes, memberListParams } from '@/types/member'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<memberFormTypes>) => {
  return {
    memberType: formData.memberType,
    name: formData.name,
    memberId: formData.memberId,
    classSectionId: formData.classSectionId,
    studentId: formData.studentId,
    parentId: formData.parentId
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listMember = async ({ page, limit, ...filters }: memberListParams) => {
  try {
    const res = await instance({
      url: '/member',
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

export const addMember = async (formData: memberFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/member/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateMember = async (id: number, formData: memberFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/member/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteMember = async (id: number) => {
  try {
    const res = await instance({
      url: `/member/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchMember = async (q: string) => {
  try {
    const res = await instance({
      url: '/member/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
