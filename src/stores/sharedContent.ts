import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { sharedContentDisplayTypes, sharedContentTypes, updateSharedContentTypes } from '@/types/sharedContent'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addSharedContent,
  deleteSharedContent,
  listSharedContent,
  searchSharedContent,
  updateSharedContent
} from '@/httpMethod/sharedContent'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface sharedContentState {
  sharedContent: sharedContentDisplayTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfSharedContent: (page?: number, limit?: number) => Promise<void>
  addSharedContent: (formData: sharedContentTypes) => Promise<void>
  updateSharedContent: (id: number, formData: updateSharedContentTypes) => Promise<void>
  deleteSharedContent: (id: number) => Promise<void>
  searchSharedContent: (search: string) => Promise<sharedContentDisplayTypes[] | undefined>
}

export const useSharedContentStore = create<sharedContentState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      sharedContent: [],
      isLoading: false,
      listOfSharedContent: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listSharedContent(page, limit)
          set({ isLoading: false, sharedContent: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addSharedContent: async formData => {
        set({ isLoading: true })
        try {
          const res = await addSharedContent(formData)
          await get().listOfSharedContent()
          set({ isLoading: false })
          alertSuccess(res.message || 'Shared content added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateSharedContent: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateSharedContent(id, formData)
          await get().listOfSharedContent()
          set({ isLoading: false })
          alertSuccess(res.message || 'Shared content updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteSharedContent: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteSharedContent(id)
          await get().listOfSharedContent()
          set({ isLoading: false })
          alertSuccess(res.message || 'Shared content deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchSharedContent: async search => {
        set({ isLoading: true })
        try {
          const res = await searchSharedContent(search)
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
      name: 'shared-content-storage',
      partialize: state => ({ sharedContent: state.sharedContent })
    }
  )
)
