import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { examAttendanceFilterTypes, examAttendanceFormTypes, examAttendanceTypes } from '@/types/examAttendance'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addExamAttendance,
  deleteExamAttendance,
  listExamAttendance,
  searchExamAttendance,
  updateExamAttendance
} from '@/httpMethod/examAttendance'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface examAttendanceState {
  examAttendance: examAttendanceTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: examAttendanceFilterTypes

  listOfExamAttendance: (page?: number, limit?: number, filters?: examAttendanceFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addExamAttendance: (formData: examAttendanceFormTypes) => Promise<void>
  updateExamAttendance: (formData: examAttendanceFormTypes) => Promise<void>
  deleteExamAttendance: (id: number) => Promise<void>
  searchExamAttendance: (search: string, examSetupId?: number) => Promise<examAttendanceTypes[] | undefined>
}

export const useExamAttendanceStore = create<examAttendanceState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      examAttendance: [],
      filters: {},
      isLoading: false,

      listOfExamAttendance: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listExamAttendance({ page, limit, ...filters })
          set({ isLoading: false, examAttendance: res.data, pagination: res.pagination, filters })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfExamAttendance(1, get().pagination.limit, {})
      },

      addExamAttendance: async formData => {
        set({ isLoading: true })
        try {
          const res = await addExamAttendance(formData)
          await get().listOfExamAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam attendance added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateExamAttendance: async formData => {
        set({ isLoading: true })
        try {
          const res = await updateExamAttendance(formData)
          await get().listOfExamAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam attendance updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteExamAttendance: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteExamAttendance(id)
          await get().listOfExamAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam attendance deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchExamAttendance: async (search, examSetupId) => {
        set({ isLoading: true })
        try {
          const res = await searchExamAttendance(search, examSetupId)
          set({ isLoading: false, examAttendance: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'exam-attendance-storage',
      partialize: state => ({ examAttendance: state.examAttendance })
    }
  )
)
