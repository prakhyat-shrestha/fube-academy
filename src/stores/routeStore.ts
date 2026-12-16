import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { routeFilterTypes, routeFormTypes, routeTypes } from '@/types/route'
import { PaginationTypes } from '@/types/paginationTypes'
import { addRoute, deleteRoute, listRoute, searchRoute, updateRoute } from '@/httpMethod/route'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface routeState {
  route: routeTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: routeFilterTypes

  listOfRoute: (page?: number, limit?: number, filters?: routeFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addRoute: (formData: routeFormTypes) => Promise<void>
  updateRoute: (id: number, formData: routeFormTypes) => Promise<void>
  deleteRoute: (id: number) => Promise<void>
  searchRoute: (search: string) => Promise<routeTypes[] | undefined>
}

export const useRouteStore = create<routeState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      route: [],
      filters: {},
      isLoading: false,

      listOfRoute: async (page = get().pagination.page, limit = get().pagination.limit, filters = get().filters) => {
        set({ isLoading: true })
        try {
          const res = await listRoute({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            route: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfRoute(1, get().pagination.limit, {})
      },

      addRoute: async formData => {
        set({ isLoading: true })
        try {
          const res = await addRoute(formData)
          await get().listOfRoute()
          set({ isLoading: false })
          alertSuccess(res.message || 'Route added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateRoute: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateRoute(id, formData)
          await get().listOfRoute()
          set({ isLoading: false })
          alertSuccess(res.message || 'Route updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteRoute: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteRoute(id)
          await get().listOfRoute()
          set({ isLoading: false })
          alertSuccess(res.message || 'Route deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchRoute: async search => {
        set({ isLoading: true })
        try {
          const res = await searchRoute(search)
          set({ isLoading: false, route: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'route-storage',
      partialize: state => ({ route: state.route })
    }
  )
)
