import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { roomTypeFilterTypes, roomTypeFormTypes, roomTypeTypes } from '@/types/roomType'
import { PaginationTypes } from '@/types/paginationTypes'
import { addRoomType, deleteRoomType, listRoomType, searchRoomType, updateRoomType } from '@/httpMethod/roomType'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface roomTypeState {
  roomType: roomTypeTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: roomTypeFilterTypes

  listOfRoomType: (page?: number, limit?: number, filters?: roomTypeFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addRoomType: (formData: roomTypeFormTypes) => Promise<void>
  updateRoomType: (id: number, formData: roomTypeFormTypes) => Promise<void>
  deleteRoomType: (id: number) => Promise<void>
  searchRoomType: (search: string) => Promise<roomTypeTypes[] | undefined>
}

export const useRoomTypeStore = create<roomTypeState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      roomType: [],
      filters: {},
      isLoading: false,

      listOfRoomType: async (page = get().pagination.page, limit = get().pagination.limit, filters = get().filters) => {
        set({ isLoading: true })
        try {
          const res = await listRoomType({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            roomType: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfRoomType(1, get().pagination.limit, {})
      },

      addRoomType: async formData => {
        set({ isLoading: true })
        try {
          const res = await addRoomType(formData)
          await get().listOfRoomType()
          set({ isLoading: false })
          alertSuccess(res.message || 'Room type added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateRoomType: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateRoomType(id, formData)
          await get().listOfRoomType()
          set({ isLoading: false })
          alertSuccess(res.message || 'Room type updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteRoomType: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteRoomType(id)
          await get().listOfRoomType()
          set({ isLoading: false })
          alertSuccess(res.message || 'Room type deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchRoomType: async search => {
        set({ isLoading: true })
        try {
          const res = await searchRoomType(search)
          set({ isLoading: false, roomType: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'roomType-storage',
      partialize: state => ({ roomType: state.roomType })
    }
  )
)
