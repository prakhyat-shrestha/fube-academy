// @/stores/evaluationStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { evaluationFilterTypes, evaluationFormTypes, evaluationTypes } from '@/types/evaluation'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addEvaluation,
  deleteEvaluation,
  listEvaluation,
  searchEvaluation,
  updateEvaluation
} from '@/httpMethod/evaluation'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface evaluationState {
  evaluation: evaluationTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: evaluationFilterTypes

  listOfEvaluation: (page?: number, limit?: number) => Promise<void>
  resetFilters: () => Promise<void>
  addEvaluation: (formData: evaluationFormTypes) => Promise<void>
  updateEvaluation: (id: number, formData: evaluationFormTypes) => Promise<void>
  deleteEvaluation: (id: number) => Promise<void>
  searchEvaluation: (search: string) => Promise<evaluationTypes[] | undefined>
}

export const useEvaluationStore = create<evaluationState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      evaluation: [],
      filters: {},
      isLoading: false,

      listOfEvaluation: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listEvaluation({ page, limit })
          set({
            isLoading: false,
            evaluation: res.data,
            pagination: res.pagination
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfEvaluation(1, get().pagination.limit)
      },

      addEvaluation: async formData => {
        set({ isLoading: true })
        try {
          const res = await addEvaluation(formData)
          await get().listOfEvaluation()
          set({ isLoading: false })
          alertSuccess(res.message || 'Evaluation added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateEvaluation: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateEvaluation(id, formData)
          await get().listOfEvaluation()
          set({ isLoading: false })
          alertSuccess(res.message || 'Evaluation updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteEvaluation: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteEvaluation(id)
          await get().listOfEvaluation()
          set({ isLoading: false })
          alertSuccess(res.message || 'Evaluation deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchEvaluation: async search => {
        set({ isLoading: true })
        try {
          const res = await searchEvaluation(search)
          set({ isLoading: false, evaluation: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'evaluation-storage',
      partialize: state => ({ evaluation: state.evaluation })
    }
  )
)
