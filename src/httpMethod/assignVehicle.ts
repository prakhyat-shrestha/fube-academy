import instance from '@/axiosInstance/axiosInstance'
import { assignVehicleTypes } from '@/types/assignVehicle'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<assignVehicleTypes>) => {
  return {
    routeId: formData.routeId,
    vehicleId: formData.vehicleId
  }
}

export const listAssignVehicle = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/assignVehicle',
      method: 'GET',
      params: { page, limit }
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

export const addAssignVehicle = async (formData: Partial<assignVehicleTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/assignVehicle/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateAssignVehicle = async (id: number, formData: Partial<assignVehicleTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/assignVehicle/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteAssignVehicle = async (id: number) => {
  try {
    const res = await instance({
      url: `/assignVehicle/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchAssignVehicle = async (q: string) => {
  try {
    const res = await instance({
      url: '/assignVehicle/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
