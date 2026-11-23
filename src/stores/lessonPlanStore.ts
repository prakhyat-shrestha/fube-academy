import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { lessonPlanTypes } from '@/types/lessonPlan'
import { PaginationTypes } from '@/types/paginationTypes'
import {
  addLessonPlan,
  deleteLessonPlan,
  listLessonPlan,
  searchLessonPlan,
  updateLessonPlan
} from '@/httpMethod/lessonPlan'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface lessonPlanState {
  lessonPlan: lessonPlanTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfLessonPlan: (page?: number, limit?: number) => Promise<void>
  addLessonPlan: (formData: Partial<lessonPlanTypes>) => Promise<void>
  updateLessonPlan: (id: number, formData: Partial<lessonPlanTypes>) => Promise<void>
  deleteLessonPlan: (id: number) => Promise<void>
  searchLessonPlan: (staffId: number) => Promise<lessonPlanTypes[] | undefined>
}

export const useLessonPlanStore = create<lessonPlanState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      lessonPlan: [],
      isLoading: false,
      listOfLessonPlan: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listLessonPlan(page, limit)
          set({ isLoading: false, lessonPlan: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addLessonPlan: async formData => {
        set({ isLoading: true })
        try {
          const res = await addLessonPlan(formData)
          await get().listOfLessonPlan()
          set({ isLoading: false })
          alertSuccess(res.message || 'Lesson plan added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateLessonPlan: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateLessonPlan(id, formData)
          await get().listOfLessonPlan()
          set({ isLoading: false })
          alertSuccess(res.message || 'Lesson plan updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteLessonPlan: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteLessonPlan(id)
          await get().listOfLessonPlan()
          set({ isLoading: false })
          alertSuccess(res.message || 'Lesson plan deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchLessonPlan: async staffId => {
        set({ isLoading: true })
        try {
          const res = await searchLessonPlan(staffId)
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
      name: 'lesson-plan-storage',
      partialize: state => ({ lessonPlan: state.lessonPlan })
    }
  )
)
