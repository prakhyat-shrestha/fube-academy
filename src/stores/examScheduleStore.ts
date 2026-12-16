// store/examSchedule.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { examScheduleFilterTypes, examScheduleFormTypes, examScheduleTypes } from '@/types/examSchedule'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addExamSchedule,
  deleteExamSchedule,
  listExamSchedule,
  searchExamSchedule,
  updateExamSchedule
} from '@/httpMethod/examSchedule'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface examScheduleState {
  examSchedule: examScheduleTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: examScheduleFilterTypes

  listOfExamSchedule: (page?: number, limit?: number, filters?: examScheduleFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addExamSchedule: (formData: examScheduleFormTypes) => Promise<void>
  updateExamSchedule: (id: number, formData: examScheduleFormTypes) => Promise<void>
  deleteExamSchedule: (id: number) => Promise<void>
  searchExamSchedule: (search: string) => Promise<examScheduleTypes[] | undefined>
}

export const useExamScheduleStore = create<examScheduleState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      examSchedule: [],
      filters: {},
      isLoading: false,

      listOfExamSchedule: async (
        page = get().pagination.page,
        limit = get().pagination.limit,
        filters = get().filters
      ) => {
        set({ isLoading: true })
        try {
          const res = await listExamSchedule({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            examSchedule: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfExamSchedule(1, get().pagination.limit, {})
      },

      addExamSchedule: async formData => {
        set({ isLoading: true })
        try {
          const res = await addExamSchedule(formData)
          await get().listOfExamSchedule()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam schedule added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateExamSchedule: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateExamSchedule(id, formData)
          await get().listOfExamSchedule()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam schedule updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteExamSchedule: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteExamSchedule(id)
          await get().listOfExamSchedule()
          set({ isLoading: false })
          alertSuccess(res.message || 'Exam schedule deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchExamSchedule: async search => {
        set({ isLoading: true })
        try {
          const res = await searchExamSchedule(search)
          set({ isLoading: false, examSchedule: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'examSchedule-storage',
      partialize: state => ({ examSchedule: state.examSchedule })
    }
  )
)
