import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  addStudentCategory,
  deleteStudentCategory,
  listStudentCategory,
  searchStudentCategory,
  updateStudentCategory
} from '@/httpMethod/studentCategory'
import { StudentCategoryTypes } from '@/types/studentCategory'
import { PaginationTypes } from '@/types/paginationTypes'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface studentCategoryState {
  studentCategory: StudentCategoryTypes[] | null
  isLoading: boolean
  pagination: PaginationTypes

  addStudentCategory: (formData: Partial<StudentCategoryTypes>) => Promise<any>
  listOfStudentCategory: (page?: number, limit?: number) => Promise<void>
  searchOfStudentCategory: (q: string) => Promise<void>
  deleteStudentCategory: (id: number) => Promise<any>
  updateStudentCategory: (id: number, formData: Partial<StudentCategoryTypes>) => Promise<any>
}

export const useStudentCategoryStore = create<studentCategoryState>()(
  persist(
    (set, get) => ({
      studentCategory: null,
      isLoading: false,
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },

      addStudentCategory: async formData => {
        set({
          isLoading: true
        })
        try {
          const res = await addStudentCategory(formData)

          set({
            isLoading: false
          })
          await get().listOfStudentCategory()
          alertSuccess(res.message)
          return res
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err || 'failed to add')
        }
      },

      listOfStudentCategory: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listStudentCategory(page, limit)
          set({
            studentCategory: res.data,
            pagination: res.pagination,
            isLoading: false
          })
        } catch (err: any) {
          set({
            isLoading: false
          })
          errorMessage(err || 'failed to fetch data')
        }
      },

      searchOfStudentCategory: async (q: string) => {
        set({ isLoading: true })
        try {
          const res = await searchStudentCategory(q)
          set({
            studentCategory: res.data,
            pagination: { page: 1, limit: res.data.length, total: res.data.length, totalPages: 1 },
            isLoading: false
          })
        } catch (err: any) {
          // backend returns 400 'Empty Data' when nothing matches -> show an empty table
          set({
            studentCategory: [],
            pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
            isLoading: false
          })
        }
      },

      deleteStudentCategory: async (id: number) => {
        set({ isLoading: true })
        try {
          const res = await deleteStudentCategory(id)
          set({ isLoading: false })
          await get().listOfStudentCategory()
          alertSuccess(res.message)
          return res
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err || 'unable to delete')
        }
      },

      updateStudentCategory: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateStudentCategory(id, formData)
          set({ isLoading: false })
          await get().listOfStudentCategory()
          alertSuccess(res.message)
          return res
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err || 'unable to update')
        }
      }
    }),
    {
      name: 'student-category-storage',
      partialize: state => ({ studentCategory: state.studentCategory })
    }
  )
)
