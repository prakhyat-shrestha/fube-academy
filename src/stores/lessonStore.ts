import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { lessonFormTypes, lessonTypes } from '@/types/lesson'
import { PaginationTypes } from '@/types/paginationTypes'
import { addLesson, deleteLesson, getLessonById, listLesson, searchLesson, updateLesson } from '@/httpMethod/lesson'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface lessonState {
  lesson: lessonTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfLesson: (page?: number, limit?: number) => Promise<void>
  getLessonById: (id: number) => Promise<lessonTypes | undefined>
  addLesson: (formData: Partial<lessonFormTypes>) => Promise<void>
  updateLesson: (id: number, formData: Partial<lessonFormTypes>) => Promise<void>
  deleteLesson: (id: number) => Promise<void>
  searchLesson: (search: string) => Promise<lessonTypes[] | undefined>
}

export const useLessonStore = create<lessonState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      lesson: [],
      isLoading: false,
      listOfLesson: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listLesson(page, limit)
          set({ isLoading: false, lesson: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      getLessonById: async id => {
        set({ isLoading: true })
        try {
          const res = await getLessonById(id)
          set({ isLoading: false })
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addLesson: async formData => {
        set({ isLoading: true })
        try {
          const res = await addLesson(formData)
          await get().listOfLesson()
          set({ isLoading: false })
          alertSuccess(res.message || 'Lesson added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateLesson: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateLesson(id, formData)
          await get().listOfLesson()
          set({ isLoading: false })
          alertSuccess(res.message || 'Lesson updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteLesson: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteLesson(id)
          await get().listOfLesson()
          set({ isLoading: false })
          alertSuccess(res.message || 'Lesson deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchLesson: async search => {
        set({ isLoading: true })
        try {
          const res = await searchLesson(search)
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
      name: 'lesson-storage',
      partialize: state => ({ lesson: state.lesson })
    }
  )
)
