import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { dormitoryFilterTypes, dormitoryFormTypes, dormitoryTypes } from '@/types/dormitory'
import { PaginationTypes } from '@/types/paginationTypes'
import { addDormitory, deleteDormitory, listDormitory, searchDormitory, updateDormitory } from '@/httpMethod/dormitory'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface dormitoryState {
  dormitory: dormitoryTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: dormitoryFilterTypes

  listOfDormitory: (page?: number, limit?: number, filters?: dormitoryFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addDormitory: (formData: dormitoryFormTypes) => Promise<void>
  updateDormitory: (id: number, formData: dormitoryFormTypes) => Promise<void>
  deleteDormitory: (id: number) => Promise<void>
  searchDormitory: (search: string) => Promise<dormitoryTypes[] | undefined>
}

export const useDormitoryStore = create<dormitoryState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      dormitory: [],
      filters: {},
      isLoading: false,

      listOfDormitory: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listDormitory({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            dormitory: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfDormitory(1, get().pagination.limit, {})
      },

      addDormitory: async formData => {
        set({ isLoading: true })
        try {
          const res = await addDormitory(formData)
          await get().listOfDormitory()
          set({ isLoading: false })
          alertSuccess(res.message || 'Dormitory added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateDormitory: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateDormitory(id, formData)
          await get().listOfDormitory()
          set({ isLoading: false })
          alertSuccess(res.message || 'Dormitory updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteDormitory: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteDormitory(id)
          await get().listOfDormitory()
          set({ isLoading: false })
          alertSuccess(res.message || 'Dormitory deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchDormitory: async search => {
        set({ isLoading: true })
        try {
          const res = await searchDormitory(search)
          set({ isLoading: false, dormitory: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'dormitory-storage',
      partialize: state => ({ dormitory: state.dormitory })
    }
  )
)
