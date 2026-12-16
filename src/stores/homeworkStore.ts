import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { homeworkFilterTypes, homeworkFormTypes, homeworkTypes } from '@/types/homework'
import { PaginationTypes } from '@/types/paginationTypes'
import { addHomework, deleteHomework, listHomework, searchHomework, updateHomework } from '@/httpMethod/homework'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface homeworkState {
  homework: homeworkTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: homeworkFilterTypes

  listOfHomework: (page?: number, limit?: number, filters?: homeworkFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addHomework: (formData: homeworkFormTypes) => Promise<void>
  updateHomework: (id: number, formData: homeworkFormTypes) => Promise<void>
  deleteHomework: (id: number) => Promise<void>
  searchHomework: (search: string) => Promise<homeworkTypes[] | undefined>
}

export const useHomeworkStore = create<homeworkState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      homework: [],
      filters: {},
      isLoading: false,

      listOfHomework: async (page = get().pagination.page, limit = get().pagination.limit, filters = get().filters) => {
        set({ isLoading: true })
        try {
          const res = await listHomework({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            homework: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfHomework(1, get().pagination.limit, {})
      },

      addHomework: async formData => {
        set({ isLoading: true })
        try {
          const res = await addHomework(formData)
          await get().listOfHomework()
          set({ isLoading: false })
          alertSuccess(res.message || 'Homework added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateHomework: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateHomework(id, formData)
          await get().listOfHomework()
          set({ isLoading: false })
          alertSuccess(res.message || 'Homework updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteHomework: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteHomework(id)
          await get().listOfHomework()
          set({ isLoading: false })
          alertSuccess(res.message || 'Homework deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchHomework: async search => {
        set({ isLoading: true })
        try {
          const res = await searchHomework(search)
          set({ isLoading: false, homework: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'homework-storage',
      partialize: state => ({ homework: state.homework })
    }
  )
)
