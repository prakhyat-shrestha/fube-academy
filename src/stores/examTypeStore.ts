// store/examType.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { examTypeFilterTypes, examTypeFormTypes, examTypeTypes } from '@/types/examType'
import { PaginationTypes } from '@/types/paginationTypes'
import { addExamType, deleteExamType, listExamType, searchExamType, updateExamType } from '@/httpMethod/examType'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface examTypeState {
  examType: examTypeTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: examTypeFilterTypes

  listOfExamType: (page?: number, limit?: number, filters?: examTypeFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addExamType: (formData: examTypeFormTypes) => Promise<void>
  updateExamType: (id: number, formData: examTypeFormTypes) => Promise<void>
  deleteExamType: (id: number) => Promise<void>
  searchExamType: (search: string) => Promise<examTypeTypes[] | undefined>
}

export const useExamTypeStore = create<examTypeState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      examType: [],
      filters: {},
      isLoading: false,

      listOfExamType: async (page = get().pagination.page, limit = get().pagination.limit, filters = get().filters) => {
        set({ isLoading: true })
        try {
          const res = await listExamType({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            examType: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfExamType(1, get().pagination.limit, {})
      },

      addExamType: async formData => {
        set({ isLoading: true })
        try {
          const res = await addExamType(formData)
          await get().listOfExamType()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam type added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateExamType: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateExamType(id, formData)
          await get().listOfExamType()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam type updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteExamType: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteExamType(id)
          await get().listOfExamType()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam type deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchExamType: async search => {
        set({ isLoading: true })
        try {
          const res = await searchExamType(search)
          set({ isLoading: false, examType: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'examType-storage',
      partialize: state => ({ examType: state.examType })
    }
  )
)
