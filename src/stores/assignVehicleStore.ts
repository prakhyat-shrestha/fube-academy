import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { assignVehicleTypes } from '@/types/assignVehicle'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addAssignVehicle,
  deleteAssignVehicle,
  listAssignVehicle,
  searchAssignVehicle,
  updateAssignVehicle
} from '@/httpMethod/assignVehicle'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface assignVehicleState {
  assignVehicle: assignVehicleTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfAssignVehicle: (page?: number, limit?: number) => Promise<void>
  addAssignVehicle: (formData: Partial<assignVehicleTypes>) => Promise<void>
  updateAssignVehicle: (id: number, formData: Partial<assignVehicleTypes>) => Promise<void>
  deleteAssignVehicle: (id: number) => Promise<void>
  searchAssignVehicle: (search: string) => Promise<assignVehicleTypes[] | undefined>
}

export const useAssignVehicleStore = create<assignVehicleState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      assignVehicle: [],
      isLoading: false,
      listOfAssignVehicle: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listAssignVehicle(page, limit)
          set({ isLoading: false, assignVehicle: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addAssignVehicle: async formData => {
        set({ isLoading: true })
        try {
          const res = await addAssignVehicle(formData)
          await get().listOfAssignVehicle()
          set({ isLoading: false })
          alertSuccess(res.message || 'Assign vehicle added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateAssignVehicle: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateAssignVehicle(id, formData)
          await get().listOfAssignVehicle()
          set({ isLoading: false })
          alertSuccess(res.message || 'Assign vehicle updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteAssignVehicle: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteAssignVehicle(id)
          await get().listOfAssignVehicle()
          set({ isLoading: false })
          alertSuccess(res.message || 'Assign vehicle deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchAssignVehicle: async search => {
        set({ isLoading: true })
        try {
          const res = await searchAssignVehicle(search)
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
      name: 'assign-vehicle-storage',
      partialize: state => ({ assignVehicle: state.assignVehicle })
    }
  )
)
