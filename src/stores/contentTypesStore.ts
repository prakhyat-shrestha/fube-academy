import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { contentTypesTypes } from '@/types/contentTypes'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addContentTypes,
  deleteContentTypes,
  listContentTypes,
  searchContentTypes,
  updateContentTypes
} from '@/httpMethod/contentTypes'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface contentTypesState {
  contentTypes: contentTypesTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfContentTypes: (page?: number, limit?: number) => Promise<void>
  addContentTypes: (formData: Partial<contentTypesTypes>) => Promise<void>
  updateContentTypes: (id: number, formData: Partial<contentTypesTypes>) => Promise<void>
  deleteContentTypes: (id: number) => Promise<void>
  searchContentTypes: (search: string) => Promise<contentTypesTypes[] | undefined>
}

export const useContentTypesStore = create<contentTypesState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      contentTypes: [],
      isLoading: false,
      listOfContentTypes: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listContentTypes(page, limit)
          set({ isLoading: false, contentTypes: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addContentTypes: async formData => {
        set({ isLoading: true })
        try {
          const res = await addContentTypes(formData)
          await get().listOfContentTypes()
          set({ isLoading: false })
          alertSuccess(res.message || 'Content type added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateContentTypes: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateContentTypes(id, formData)
          await get().listOfContentTypes()
          set({ isLoading: false })
          alertSuccess(res.message || 'Content type updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteContentTypes: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteContentTypes(id)
          await get().listOfContentTypes()
          set({ isLoading: false })
          alertSuccess(res.message || 'Content type deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchContentTypes: async search => {
        set({ isLoading: true })
        try {
          const res = await searchContentTypes(search)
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
      name: 'content-types-storage',
      partialize: state => ({ contentTypes: state.contentTypes })
    }
  )
)
