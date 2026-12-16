import instance from '@/axiosInstance/axiosInstance'
import { vehicleFormTypes, vehicleListParams } from '@/types/vehicle'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<vehicleFormTypes>) => {
  return {
    vehicleNumber: formData.vehicleNumber,
    vehicleModel: formData.vehicleModel,
    yearMade: formData.yearMade || undefined,
    staffId: formData.staffId,
    note: formData.note
  }
}

// remove undefined / null / empty-string values so they are not sent as query params
let cleanParams = (params: Record<string, any>) => {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
}

export const listVehicle = async ({ page, limit, ...filters }: vehicleListParams) => {
  try {
    const res = await instance({
      url: '/vehicle',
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

export const addVehicle = async (formData: vehicleFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/vehicle/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateVehicle = async (id: number, formData: vehicleFormTypes) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/vehicle/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteVehicle = async (id: number) => {
  try {
    const res = await instance({
      url: `/vehicle/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchVehicle = async (q: string) => {
  try {
    const res = await instance({
      url: '/vehicle/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
