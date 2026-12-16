import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bookFilterTypes, bookFormTypes, bookTypes } from '@/types/book'
import { PaginationTypes } from '@/types/paginationTypes'
import { addBook, deleteBook, listBook, searchBook, updateBook } from '@/httpMethod/book'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface bookState {
  book: bookTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: bookFilterTypes

  listOfBook: (page?: number, limit?: number, filters?: bookFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addBook: (formData: bookFormTypes) => Promise<void>
  updateBook: (id: number, formData: bookFormTypes) => Promise<void>
  deleteBook: (id: number) => Promise<void>
  searchBook: (search: string) => Promise<bookTypes[] | undefined>
}

export const useBookStore = create<bookState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      book: [],
      filters: {},
      isLoading: false,

      listOfBook: async (page = get().pagination.page, limit = get().pagination.limit, filters = get().filters) => {
        set({ isLoading: true })
        try {
          const res = await listBook({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            book: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfBook(1, get().pagination.limit, {})
      },

      addBook: async formData => {
        set({ isLoading: true })
        try {
          const res = await addBook(formData)
          await get().listOfBook()
          set({ isLoading: false })
          alertSuccess(res.message || 'Book added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateBook: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateBook(id, formData)
          await get().listOfBook()
          set({ isLoading: false })
          alertSuccess(res.message || 'Book updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteBook: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteBook(id)
          await get().listOfBook()
          set({ isLoading: false })
          alertSuccess(res.message || 'Book deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchBook: async search => {
        set({ isLoading: true })
        try {
          const res = await searchBook(search)
          set({ isLoading: false, book: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'book-storage',
      partialize: state => ({ book: state.book })
    }
  )
)
