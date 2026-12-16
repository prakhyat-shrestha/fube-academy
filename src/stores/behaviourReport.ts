import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { behaviourReportTypes } from '@/types/behaviourReport'
import { PaginationTypes } from '@/types/paginationTypes'
import { listBehaviourReport } from '@/httpMethod/behaviourReport'
import { errorMessage } from '@/views/errorHandling/error'

interface behaviourReportState {
  behaviourReport: behaviourReportTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfBehaviourReport: (page?: number, limit?: number) => Promise<void>
}

export const useBehaviourReportStore = create<behaviourReportState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      behaviourReport: [],
      isLoading: false,
      listOfBehaviourReport: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listBehaviourReport(page, limit)
          set({ isLoading: false, behaviourReport: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      }
    }),
    {
      name: 'behaviour-report-storage',
      partialize: state => ({ behaviourReport: state.behaviourReport })
    }
  )
)
