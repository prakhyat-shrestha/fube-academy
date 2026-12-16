// ===================== store/marksGrade.ts =====================
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { marksGradeFilterTypes, marksGradeFormTypes, marksGradeTypes } from '@/types/marksGrade'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addMarksGrade,
  deleteMarksGrade,
  listMarksGrade,
  searchMarksGrade,
  updateMarksGrade
} from '@/httpMethod/marksGrade'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface marksGradeState {
  marksGrade: marksGradeTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: marksGradeFilterTypes

  listOfMarksGrade: (page?: number, limit?: number, filters?: marksGradeFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addMarksGrade: (formData: marksGradeFormTypes) => Promise<void>
  updateMarksGrade: (id: number, formData: marksGradeFormTypes) => Promise<void>
  deleteMarksGrade: (id: number) => Promise<void>
  searchMarksGrade: (search: string) => Promise<marksGradeTypes[] | undefined>
}

export const useMarksGradeStore = create<marksGradeState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      marksGrade: [],
      filters: {},
      isLoading: false,

      listOfMarksGrade: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listMarksGrade({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            marksGrade: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfMarksGrade(1, get().pagination.limit, {})
      },

      addMarksGrade: async formData => {
        set({ isLoading: true })
        try {
          const res = await addMarksGrade(formData)
          await get().listOfMarksGrade()
          set({ isLoading: false })
          alertSuccess(res.message || 'Marks grade added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateMarksGrade: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateMarksGrade(id, formData)
          await get().listOfMarksGrade()
          set({ isLoading: false })
          alertSuccess(res.message || 'Marks grade updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteMarksGrade: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteMarksGrade(id)
          await get().listOfMarksGrade()
          set({ isLoading: false })
          alertSuccess(res.message || 'Marks grade deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchMarksGrade: async search => {
        set({ isLoading: true })
        try {
          const res = await searchMarksGrade(search)
          set({ isLoading: false, marksGrade: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'marks-grade-storage',
      partialize: state => ({ marksGrade: state.marksGrade })
    }
  )
)
