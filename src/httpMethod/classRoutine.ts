import instance from '@/axiosInstance/axiosInstance'
import { classRoutineSearchParams, classRoutineTypes } from '@/types/classRoutine'
import { useAcademicYearStore } from '@/stores/academicYearStore'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

const getFormData = (formData: Partial<classRoutineTypes>) => {
  return {
    dayOfWeek: formData.dayOfWeek,
    startTime: formData.startTime,
    endTime: formData.endTime,
    isActive: formData.isActive,
    classRoomId: formData.classRoomId,
    classSectionId: formData.classSectionId,
    subjectId: formData.subjectId,
    staffId: formData.staffId,
    academicYearId: useAcademicYearStore.getState().selectedAcademicYearId
  }
}

export const listClassRoutine = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/classRoutine',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const addClassRoutine = async (formData: Partial<classRoutineTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: '/classRoutine/create',
      method: 'POST',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const updateClassRoutine = async (id: number, formData: Partial<classRoutineTypes>) => {
  try {
    const data = getFormData(formData)
    const res = await instance({
      url: `/classRoutine/${id}`,
      method: 'PUT',
      data
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

export const deleteClassRoutine = async (id: number) => {
  try {
    const res = await instance({
      url: `/classRoutine/${id}`,
      method: 'DELETE'
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}

// Filters by dayOfWeek, classSectionId, classRoomId, subjectId, staffId, academicYearId
export const searchClassRoutine = async (params: classRoutineSearchParams) => {
  try {
    const res = await instance({
      url: '/classRoutine/search',
      method: 'GET',
      params
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
