// ===================== httpMethod/marksRegister.ts =====================
import instance from '@/axiosInstance/axiosInstance'
import { marksRegisterFormTypes, marksRegisterListParams } from '@/types/marksRegister'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<marksRegisterFormTypes>) => {
  return {
    examSetupId: formData.examSetupId,
    student: formData.student
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listMarksRegister = async ({ page, limit, ...filters }: marksRegisterListParams) => {
  try {
    const res = await instance({
      url: '/marksRegister',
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
export const markSheetReport = async ({ page, limit, ...filters }: marksRegisterListParams) => {
  try {
    const res = await instance({
      url: '/marksRegister/report',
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

export const addMarksRegister = async (formData: marksRegisterFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/marksRegister/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateMarksRegister = async (formData: marksRegisterFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/marksRegister`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteMarksRegister = async (id: number) => {
  try {
    const res = await instance({
      url: `/marksRegister/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchMarksRegister = async (q: string) => {
  try {
    const res = await instance({
      url: '/marksRegister/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
