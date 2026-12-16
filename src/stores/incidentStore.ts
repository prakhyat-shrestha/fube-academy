import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { incidentTypes } from '@/types/incident'
import { PaginationTypes } from '@/types/paginationTypes'
import { addIncident, deleteIncident, listIncident, searchIncident, updateIncident } from '@/httpMethod/incident'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface incidentState {
  incident: incidentTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfIncident: (page?: number, limit?: number) => Promise<void>
  addIncident: (formData: Partial<incidentTypes>) => Promise<void>
  updateIncident: (id: number, formData: Partial<incidentTypes>) => Promise<void>
  deleteIncident: (id: number) => Promise<void>
  searchIncident: (search: string) => Promise<incidentTypes[] | undefined>
}

export const useIncidentStore = create<incidentState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      incident: [],
      isLoading: false,
      listOfIncident: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listIncident(page, limit)
          set({ isLoading: false, incident: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addIncident: async formData => {
        set({ isLoading: true })
        try {
          const res = await addIncident(formData)
          await get().listOfIncident()
          set({ isLoading: false })
          alertSuccess(res.message || 'Incident added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateIncident: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateIncident(id, formData)
          await get().listOfIncident()
          set({ isLoading: false })
          alertSuccess(res.message || 'Incident updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteIncident: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteIncident(id)
          await get().listOfIncident()
          set({ isLoading: false })
          alertSuccess(res.message || 'Incident deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchIncident: async search => {
        set({ isLoading: true })
        try {
          const res = await searchIncident(search)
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
      name: 'incident-storage',
      partialize: state => ({ incident: state.incident })
    }
  )
)
