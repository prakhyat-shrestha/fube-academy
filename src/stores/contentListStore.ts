import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { contentListTypes } from '@/types/contentList'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addContentList,
  deleteContentList,
  listContentList,
  searchContentList,
  updateContentList
} from '@/httpMethod/contentList'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface contentListState {
  contentList: contentListTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfContentList: (page?: number, limit?: number) => Promise<void>
  addContentList: (formData: Partial<contentListTypes>) => Promise<void>
  updateContentList: (id: number, formData: Partial<contentListTypes>) => Promise<void>
  deleteContentList: (id: number) => Promise<void>
  searchContentList: (search: string) => Promise<contentListTypes[] | undefined>
}

export const useContentListStore = create<contentListState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      contentList: [],
      isLoading: false,
      listOfContentList: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listContentList(page, limit)
          set({ isLoading: false, contentList: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addContentList: async formData => {
        set({ isLoading: true })
        try {
          const res = await addContentList(formData)
          await get().listOfContentList()
          set({ isLoading: false })
          alertSuccess(res.message || 'Content added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateContentList: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateContentList(id, formData)
          await get().listOfContentList()
          set({ isLoading: false })
          alertSuccess(res.message || 'Content updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteContentList: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteContentList(id)
          await get().listOfContentList()
          set({ isLoading: false })
          alertSuccess(res.message || 'Content deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchContentList: async search => {
        set({ isLoading: true })
        try {
          const res = await searchContentList(search)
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
      name: 'content-list-storage',
      partialize: state => ({ contentList: state.contentList })
    }
  )
)
