import instance from '@/axiosInstance/axiosInstance'
import { assignIncidentTypes } from '@/types/assignIncident'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<assignIncidentTypes>) => {
  return {
    incidentId: formData.incidentId,
    studentId: formData.studentId,
    // backend expects a full ISO string
    date: formData.date ? new Date(formData.date).toISOString() : undefined
  }
}

export const listAssignIncident = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/assignIncident',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addAssignIncident = async (formData: Partial<assignIncidentTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/assignIncident/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateAssignIncident = async (id: number, formData: Partial<assignIncidentTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/assignIncident/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteAssignIncident = async (id: number) => {
  try {
    const res = await instance({
      url: `/assignIncident/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const searchAssignIncident = async (q: string) => {
  try {
    const res = await instance({
      url: '/assignIncident/search',
      method: 'GET',
      params: { q }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
