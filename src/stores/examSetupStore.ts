// store/examSetup.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { examSetupFilterTypes, examSetupFormTypes, examSetupTypes } from '@/types/examSetup'
import { PaginationTypes } from '@/types/paginationTypes'
import { addExamSetup, deleteExamSetup, listExamSetup, searchExamSetup, updateExamSetup } from '@/httpMethod/examSetup'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface examSetupState {
  examSetup: examSetupTypes[] | null
  isLoading: boolean
  pagination: PaginationTypes
  filters: examSetupFilterTypes

  listOfExamSetup: (page?: number, limit?: number, filters?: examSetupFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addExamSetup: (formData: examSetupFormTypes) => Promise<void>
  updateExamSetup: (id: number, formData: examSetupFormTypes) => Promise<void>
  deleteExamSetup: (id: number) => Promise<void>
  searchExamSetup: (search: string) => Promise<examSetupTypes[] | undefined>
}

export const useExamSetupStore = create<examSetupState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      examSetup: [],
      filters: {},
      isLoading: false,

      listOfExamSetup: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listExamSetup({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            examSetup: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfExamSetup(1, get().pagination.limit, {})
      },

      addExamSetup: async formData => {
        set({ isLoading: true })
        try {
          const res = await addExamSetup(formData)
          await get().listOfExamSetup()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam setup added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateExamSetup: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateExamSetup(id, formData)
          await get().listOfExamSetup()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam setup updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteExamSetup: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteExamSetup(id)
          await get().listOfExamSetup()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam setup deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchExamSetup: async search => {
        set({ isLoading: true })
        try {
          const res = await searchExamSetup(search)
          set({ isLoading: false, examSetup: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'examSetup-storage',
      partialize: state => ({ examSetup: state.examSetup })
    }
  )
)
