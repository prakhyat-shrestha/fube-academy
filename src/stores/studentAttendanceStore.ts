import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  CreateBulkStudentAttendancePayload,
  UpdateBulkStudentAttendancePayload,
  studentAttendanceTypes
} from '@/types/studentAttendance'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addBulkStudentAttendance,
  deleteStudentAttendance,
  getStudentAttendanceById,
  listStudentAttendance,
  searchStudentAttendance,
  updateBulkStudentAttendance
} from '@/httpMethod/studentAttendance'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface studentAttendanceState {
  studentAttendance: studentAttendanceTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfStudentAttendance: (page?: number, limit?: number) => Promise<void>
  getStudentAttendanceById: (id: number) => Promise<studentAttendanceTypes | undefined>
  addBulkStudentAttendance: (payload: CreateBulkStudentAttendancePayload) => Promise<boolean>
  updateBulkStudentAttendance: (payload: UpdateBulkStudentAttendancePayload) => Promise<boolean>
  deleteStudentAttendance: (id: number) => Promise<void>
  searchStudentAttendance: (search: string) => Promise<studentAttendanceTypes[] | undefined>
}

export const useStudentAttendanceStore = create<studentAttendanceState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      studentAttendance: [],
      isLoading: false,

      listOfStudentAttendance: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listStudentAttendance(page, limit)
          set({ isLoading: false, studentAttendance: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      getStudentAttendanceById: async id => {
        set({ isLoading: true })
        try {
          const res = await getStudentAttendanceById(id)
          set({ isLoading: false })
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      addBulkStudentAttendance: async payload => {
        set({ isLoading: true })
        try {
          const res = await addBulkStudentAttendance(payload)
          await get().listOfStudentAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student attendance added successfully.')
          return true
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
          return false
        }
      },

      updateBulkStudentAttendance: async payload => {
        set({ isLoading: true })
        try {
          const res = await updateBulkStudentAttendance(payload)
          await get().listOfStudentAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student attendance updated successfully.')
          return true
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
          return false
        }
      },

      deleteStudentAttendance: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteStudentAttendance(id)
          await get().listOfStudentAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student attendance deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchStudentAttendance: async search => {
        set({ isLoading: true })
        try {
          const res = await searchStudentAttendance(search)
          set({ isLoading: false })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'student-attendance-storage',
      partialize: state => ({ studentAttendance: state.studentAttendance })
    }
  )
)
