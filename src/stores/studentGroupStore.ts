import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { studentGroupTypes } from '@/types/studentGroup'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addStudentGroup,
  deleteStudentGroup,
  listStudentGroup,
  searchStudentGroup,
  updateStudentGroup
} from '@/httpMethod/studentGroup'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface studentGroupState {
  studentGroup: studentGroupTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfStudentGroup: (page?: number, limit?: number) => Promise<void>
  addStudentGroup: (formData: Partial<studentGroupTypes>) => Promise<void>
  updateStudentGroup: (id: number, formData: Partial<studentGroupTypes>) => Promise<void>
  deleteStudentGroup: (id: number) => Promise<void>
  searchStudentGroup: (search: string) => Promise<studentGroupTypes[] | undefined>
}

export const useStudentGroupStore = create<studentGroupState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      studentGroup: [],
      isLoading: false,
      listOfStudentGroup: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listStudentGroup(page, limit)
          set({ isLoading: false, studentGroup: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addStudentGroup: async formData => {
        set({ isLoading: true })
        try {
          const res = await addStudentGroup(formData)
          await get().listOfStudentGroup()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student group added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateStudentGroup: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateStudentGroup(id, formData)
          await get().listOfStudentGroup()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student group updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteStudentGroup: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteStudentGroup(id)
          await get().listOfStudentGroup()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student group deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchStudentGroup: async search => {
        set({ isLoading: true })
        try {
          const res = await searchStudentGroup(search)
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
      name: 'student-group-storage',
      partialize: state => ({ studentGroup: state.studentGroup })
    }
  )
)
