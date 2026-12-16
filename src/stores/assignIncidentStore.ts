import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { assignIncidentTypes } from '@/types/assignIncident'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addAssignIncident,
  deleteAssignIncident,
  listAssignIncident,
  searchAssignIncident,
  updateAssignIncident
} from '@/httpMethod/assignIncident'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface assignIncidentState {
  assignIncident: assignIncidentTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfAssignIncident: (page?: number, limit?: number) => Promise<void>
  addAssignIncident: (formData: Partial<assignIncidentTypes>) => Promise<void>
  updateAssignIncident: (id: number, formData: Partial<assignIncidentTypes>) => Promise<void>
  deleteAssignIncident: (id: number) => Promise<void>
  searchAssignIncident: (search: string) => Promise<assignIncidentTypes[] | undefined>
}

export const useAssignIncidentStore = create<assignIncidentState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      assignIncident: [],
      isLoading: false,
      listOfAssignIncident: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listAssignIncident(page, limit)
          set({ isLoading: false, assignIncident: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addAssignIncident: async formData => {
        set({ isLoading: true })
        try {
          const res = await addAssignIncident(formData)
          await get().listOfAssignIncident()
          set({ isLoading: false })
          alertSuccess(res.message || 'Assign incident added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateAssignIncident: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateAssignIncident(id, formData)
          await get().listOfAssignIncident()
          set({ isLoading: false })
          alertSuccess(res.message || 'Assign incident updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteAssignIncident: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteAssignIncident(id)
          await get().listOfAssignIncident()
          set({ isLoading: false })
          alertSuccess(res.message || 'Assign incident deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchAssignIncident: async search => {
        set({ isLoading: true })
        try {
          const res = await searchAssignIncident(search)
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
      name: 'assign-incident-storage',
      partialize: state => ({ assignIncident: state.assignIncident })
    }
  )
)
