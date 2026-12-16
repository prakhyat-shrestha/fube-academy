import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bookCategoriesFilterTypes, bookCategoriesFormTypes, bookCategoriesTypes } from '@/types/bookCategories'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addBookCategories,
  deleteBookCategories,
  listBookCategories,
  searchBookCategories,
  updateBookCategories
} from '@/httpMethod/bookCategories'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface bookCategoriesState {
  bookCategories: bookCategoriesTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: bookCategoriesFilterTypes

  listOfBookCategories: (page?: number, limit?: number, filters?: bookCategoriesFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addBookCategories: (formData: bookCategoriesFormTypes) => Promise<void>
  updateBookCategories: (id: number, formData: bookCategoriesFormTypes) => Promise<void>
  deleteBookCategories: (id: number) => Promise<void>
  searchBookCategories: (search: string) => Promise<bookCategoriesTypes[] | undefined>
}

export const useBookCategoriesStore = create<bookCategoriesState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      bookCategories: [],
      filters: {},
      isLoading: false,

      listOfBookCategories: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listBookCategories({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            bookCategories: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfBookCategories(1, get().pagination.limit, {})
      },

      addBookCategories: async formData => {
        set({ isLoading: true })
        try {
          const res = await addBookCategories(formData)
          await get().listOfBookCategories()
          set({ isLoading: false })
          alertSuccess(res.message || 'Book category added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateBookCategories: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateBookCategories(id, formData)
          await get().listOfBookCategories()
          set({ isLoading: false })
          alertSuccess(res.message || 'Book category updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteBookCategories: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteBookCategories(id)
          await get().listOfBookCategories()
          set({ isLoading: false })
          alertSuccess(res.message || 'Book category deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchBookCategories: async search => {
        set({ isLoading: true })
        try {
          const res = await searchBookCategories(search)
          set({ isLoading: false, bookCategories: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'book-categories-storage',
      partialize: state => ({ bookCategories: state.bookCategories })
    }
  )
)
