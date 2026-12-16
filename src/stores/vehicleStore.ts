import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { vehicleFilterTypes, vehicleFormTypes, vehicleTypes } from '@/types/vehicle'
import { PaginationTypes } from '@/types/paginationTypes'
import { addVehicle, deleteVehicle, listVehicle, searchVehicle, updateVehicle } from '@/httpMethod/vehicle'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface vehicleState {
  vehicle: vehicleTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: vehicleFilterTypes

  listOfVehicle: (page?: number, limit?: number, filters?: vehicleFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addVehicle: (formData: vehicleFormTypes) => Promise<void>
  updateVehicle: (id: number, formData: vehicleFormTypes) => Promise<void>
  deleteVehicle: (id: number) => Promise<void>
  searchVehicle: (search: string) => Promise<vehicleTypes[] | undefined>
}

export const useVehicleStore = create<vehicleState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      vehicle: [],
      filters: {},
      isLoading: false,

      listOfVehicle: async (page = get().pagination.page, limit = get().pagination.limit, filters = get().filters) => {
        set({ isLoading: true })
        try {
          const res = await listVehicle({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            vehicle: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfVehicle(1, get().pagination.limit, {})
      },

      addVehicle: async formData => {
        set({ isLoading: true })
        try {
          const res = await addVehicle(formData)
          await get().listOfVehicle()
          set({ isLoading: false })
          alertSuccess(res.message || 'Vehicle added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateVehicle: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateVehicle(id, formData)
          await get().listOfVehicle()
          set({ isLoading: false })
          alertSuccess(res.message || 'Vehicle updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteVehicle: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteVehicle(id)
          await get().listOfVehicle()
          set({ isLoading: false })
          alertSuccess(res.message || 'Vehicle deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchVehicle: async search => {
        set({ isLoading: true })
        try {
          const res = await searchVehicle(search)
          set({ isLoading: false, vehicle: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'vehicle-storage',
      partialize: state => ({ vehicle: state.vehicle })
    }
  )
)
