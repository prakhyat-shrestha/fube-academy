// ===================== store/marksRegister.ts =====================
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  marksRegisterFilterTypes,
  marksRegisterFormTypes,
  marksRegisterRawTypes,
  marksRegisterTypes
} from '@/types/marksRegister'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addMarksRegister,
  deleteMarksRegister,
  listMarksRegister,
  markSheetReport,
  searchMarksRegister,
  updateMarksRegister
} from '@/httpMethod/marksRegister'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface marksRegisterState {
  marksRegister: marksRegisterRawTypes[]
  markSheetReport: marksRegisterTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: marksRegisterFilterTypes

  listOfMarksRegister: (page?: number, limit?: number, filters?: marksRegisterFilterTypes) => Promise<void>
  listOfMarkSheetReport: (page?: number, limit?: number, filters?: marksRegisterFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addMarksRegister: (formData: marksRegisterFormTypes) => Promise<void>
  updateMarksRegister: (formData: marksRegisterFormTypes) => Promise<void>
  deleteMarksRegister: (id: number) => Promise<void>
  searchMarksRegister: (search: string) => Promise<marksRegisterRawTypes[] | undefined>
}

export const useMarksRegisterStore = create<marksRegisterState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      marksRegister: [],
      markSheetReport: [],
      filters: {},
      isLoading: false,

      listOfMarksRegister: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listMarksRegister({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            marksRegister: res.data,
            pagination: res.pagination
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      listOfMarkSheetReport: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await markSheetReport({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            markSheetReport: res.data,
            pagination: res.pagination
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfMarksRegister(1, get().pagination.limit, {})
      },

      addMarksRegister: async formData => {
        set({ isLoading: true })
        try {
          const res = await addMarksRegister(formData)
          await get().listOfMarksRegister()
          set({ isLoading: false })
          alertSuccess(res.message || 'Marks register added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateMarksRegister: async formData => {
        set({ isLoading: true })
        try {
          const res = await updateMarksRegister(formData)
          await get().listOfMarksRegister()
          set({ isLoading: false })
          alertSuccess(res.message || 'Marks register updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteMarksRegister: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteMarksRegister(id)
          await get().listOfMarksRegister()
          set({ isLoading: false })
          alertSuccess(res.message || 'Marks register deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchMarksRegister: async search => {
        set({ isLoading: true })
        try {
          const res = await searchMarksRegister(search)
          set({ isLoading: false, marksRegister: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'marks-register-storage',
      partialize: state => ({ marksRegister: state.marksRegister })
    }
  )
)
