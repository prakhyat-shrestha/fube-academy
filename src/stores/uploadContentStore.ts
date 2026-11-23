import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uploadContentTypes, uploadContentFormTypes } from '@/types/uploadContent'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addUploadContent,
  deleteUploadContent,
  listUploadContent,
  searchUploadContent,
  updateUploadContent
} from '@/httpMethod/uploadContent'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface uploadContentState {
  uploadContent: uploadContentTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfUploadContent: (page?: number, limit?: number) => Promise<void>
  addUploadContent: (formData: uploadContentFormTypes) => Promise<void>
  updateUploadContent: (id: number, formData: uploadContentFormTypes) => Promise<void>
  deleteUploadContent: (id: number) => Promise<void>
  searchUploadContent: (search: string) => Promise<uploadContentTypes[] | undefined>
}

export const useUploadContentStore = create<uploadContentState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      uploadContent: [],
      isLoading: false,
      listOfUploadContent: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listUploadContent(page, limit)
          set({ isLoading: false, uploadContent: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addUploadContent: async formData => {
        set({ isLoading: true })
        try {
          const res = await addUploadContent(formData)
          await get().listOfUploadContent()
          set({ isLoading: false })
          alertSuccess(res.message || 'Upload content added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateUploadContent: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateUploadContent(id, formData)
          await get().listOfUploadContent()
          set({ isLoading: false })
          alertSuccess(res.message || 'Upload content updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteUploadContent: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteUploadContent(id)
          await get().listOfUploadContent()
          set({ isLoading: false })
          alertSuccess(res.message || 'Upload content deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchUploadContent: async search => {
        set({ isLoading: true })
        try {
          const res = await searchUploadContent(search)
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
      name: 'upload-content-storage',
      partialize: state => ({ uploadContent: state.uploadContent })
    }
  )
)
