import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { classRoutineSearchParams, classRoutineTypes } from '@/types/classRoutine'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addClassRoutine,
  deleteClassRoutine,
  listClassRoutine,
  searchClassRoutine,
  updateClassRoutine
} from '@/httpMethod/classRoutine'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface classRoutineState {
  classRoutine: classRoutineTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfClassRoutine: (page?: number, limit?: number) => Promise<void>
  // add/update/delete resolve to true on success so a dialog can stay open when the request fails
  addClassRoutine: (formData: Partial<classRoutineTypes>) => Promise<boolean>
  updateClassRoutine: (id: number, formData: Partial<classRoutineTypes>) => Promise<boolean>
  deleteClassRoutine: (id: number) => Promise<boolean>
  searchClassRoutine: (params: classRoutineSearchParams) => Promise<classRoutineTypes[] | undefined>
}

export const useClassRoutineStore = create<classRoutineState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      classRoutine: [],
      isLoading: false,
      listOfClassRoutine: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listClassRoutine(page, limit)
          set({ isLoading: false, classRoutine: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addClassRoutine: async formData => {
        set({ isLoading: true })
        try {
          const res = await addClassRoutine(formData)
          await get().listOfClassRoutine()
          set({ isLoading: false })
          alertSuccess(res.message || 'Class routine added successfully.')
          return true
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
          return false
        }
      },
      updateClassRoutine: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateClassRoutine(id, formData)
          await get().listOfClassRoutine()
          set({ isLoading: false })
          alertSuccess(res.message || 'Class routine updated successfully.')
          return true
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
          return false
        }
      },
      deleteClassRoutine: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteClassRoutine(id)
          await get().listOfClassRoutine()
          set({ isLoading: false })
          alertSuccess(res.message || 'Class routine deleted successfully.')
          return true
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
          return false
        }
      },
      searchClassRoutine: async params => {
        set({ isLoading: true })
        try {
          const res = await searchClassRoutine(params)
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
      name: 'class-routine-storage',
      partialize: state => ({ classRoutine: state.classRoutine })
    }
  )
)
