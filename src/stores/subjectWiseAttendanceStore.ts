import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  CreateBulkSubjectWiseAttendancePayload,
  UpdateBulkSubjectWiseAttendancePayload,
  subjectWiseAttendanceTypes
} from '@/types/subjectWiseAttendance'

import { PaginationTypes } from '@/types/paginationTypes'
import {
  addBulkSubjectWiseAttendance,
  deleteSubjectWiseAttendance,
  getSubjectWiseAttendanceById,
  listSubjectWiseAttendance,
  searchSubjectWiseAttendance,
  updateBulkSubjectWiseAttendance
} from '@/httpMethod/subjectWiseAttendance'

import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface subjectWiseAttendanceState {
  subjectWiseAttendance: subjectWiseAttendanceTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfSubjectWiseAttendance: (page?: number, limit?: number) => Promise<void>
  getSubjectWiseAttendanceById: (id: number) => Promise<subjectWiseAttendanceTypes | undefined>
  addBulkSubjectWiseAttendance: (payload: CreateBulkSubjectWiseAttendancePayload) => Promise<boolean>
  updateBulkSubjectWiseAttendance: (payload: UpdateBulkSubjectWiseAttendancePayload) => Promise<boolean>
  deleteSubjectWiseAttendance: (id: number) => Promise<void>
  searchSubjectWiseAttendance: (search: string) => Promise<subjectWiseAttendanceTypes[] | undefined>
}

export const useSubjectWiseAttendanceStore = create<subjectWiseAttendanceState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      subjectWiseAttendance: [],
      isLoading: false,

      listOfSubjectWiseAttendance: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listSubjectWiseAttendance(page, limit)
          set({ isLoading: false, subjectWiseAttendance: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      getSubjectWiseAttendanceById: async id => {
        set({ isLoading: true })
        try {
          const res = await getSubjectWiseAttendanceById(id)
          set({ isLoading: false })
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      addBulkSubjectWiseAttendance: async payload => {
        set({ isLoading: true })
        try {
          const res = await addBulkSubjectWiseAttendance(payload)
          await get().listOfSubjectWiseAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student attendance added successfully.')
          return true
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
          return false
        }
      },

      updateBulkSubjectWiseAttendance: async payload => {
        set({ isLoading: true })
        try {
          const res = await updateBulkSubjectWiseAttendance(payload)
          await get().listOfSubjectWiseAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student attendance updated successfully.')
          return true
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
          return false
        }
      },

      deleteSubjectWiseAttendance: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteSubjectWiseAttendance(id)
          await get().listOfSubjectWiseAttendance()
          set({ isLoading: false })
          alertSuccess(res.message || 'Student attendance deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchSubjectWiseAttendance: async search => {
        set({ isLoading: true })
        try {
          const res = await searchSubjectWiseAttendance(search)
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
      name: 'subjectWise-attendance-storage',
      partialize: state => ({ subjectWiseAttendance: state.subjectWiseAttendance })
    }
  )
)
