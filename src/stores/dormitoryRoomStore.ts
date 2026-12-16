import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { dormitoryRoomFilterTypes, dormitoryRoomFormTypes, dormitoryRoomTypes } from '@/types/dormitoryRoom'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addDormitoryRoom,
  deleteDormitoryRoom,
  listDormitoryRoom,
  searchDormitoryRoom,
  updateDormitoryRoom
} from '@/httpMethod/dormitoryRoom'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface dormitoryRoomState {
  dormitoryRoom: dormitoryRoomTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: dormitoryRoomFilterTypes

  listOfDormitoryRoom: (page?: number, limit?: number, filters?: dormitoryRoomFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addDormitoryRoom: (formData: dormitoryRoomFormTypes) => Promise<void>
  updateDormitoryRoom: (id: number, formData: dormitoryRoomFormTypes) => Promise<void>
  deleteDormitoryRoom: (id: number) => Promise<void>
  searchDormitoryRoom: (search: string) => Promise<dormitoryRoomTypes[] | undefined>
}

export const useDormitoryRoomStore = create<dormitoryRoomState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      dormitoryRoom: [],
      filters: {},
      isLoading: false,

      listOfDormitoryRoom: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listDormitoryRoom({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            dormitoryRoom: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfDormitoryRoom(1, get().pagination.limit, {})
      },

      addDormitoryRoom: async formData => {
        set({ isLoading: true })
        try {
          const res = await addDormitoryRoom(formData)
          await get().listOfDormitoryRoom()
          set({ isLoading: false })
          alertSuccess(res.message || 'Dormitory room added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateDormitoryRoom: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateDormitoryRoom(id, formData)
          await get().listOfDormitoryRoom()
          set({ isLoading: false })
          alertSuccess(res.message || 'Dormitory room updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteDormitoryRoom: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteDormitoryRoom(id)
          await get().listOfDormitoryRoom()
          set({ isLoading: false })
          alertSuccess(res.message || 'Dormitory room deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchDormitoryRoom: async search => {
        set({ isLoading: true })
        try {
          const res = await searchDormitoryRoom(search)
          set({ isLoading: false, dormitoryRoom: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'dormitoryRoom-storage',
      partialize: state => ({ dormitoryRoom: state.dormitoryRoom })
    }
  )
)
