import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { memberFilterTypes, memberFormTypes, memberTypes } from '@/types/member'
import { PaginationTypes } from '@/types/paginationTypes'
import { addMember, deleteMember, listMember, searchMember, updateMember } from '@/httpMethod/member'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface memberState {
  member: memberTypes[]
  isLoading: boolean
  pagination: PaginationTypes
  filters: memberFilterTypes

  listOfMember: (page?: number, limit?: number, filters?: memberFilterTypes) => Promise<void>
  resetFilters: () => Promise<void>
  addMember: (formData: memberFormTypes) => Promise<void>
  updateMember: (id: number, formData: memberFormTypes) => Promise<void>
  deleteMember: (id: number) => Promise<void>
  searchMember: (search: string) => Promise<memberTypes[] | undefined>
}

export const useMemberStore = create<memberState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      member: [],
      filters: {},
      isLoading: false,

      listOfMember: async (page = get().pagination.page, limit = get().pagination.limit, filters = get().filters) => {
        set({ isLoading: true })
        try {
          const res = await listMember({ page, limit: limit, ...filters })
          set({
            isLoading: false,
            member: res.data,
            pagination: res.pagination,
            filters: filters
          })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      resetFilters: async () => {
        await get().listOfMember(1, get().pagination.limit, {})
      },

      addMember: async formData => {
        set({ isLoading: true })
        try {
          const res = await addMember(formData)
          await get().listOfMember()
          set({ isLoading: false })
          alertSuccess(res.message || 'Member added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      updateMember: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateMember(id, formData)
          await get().listOfMember()
          set({ isLoading: false })
          alertSuccess(res.message || 'Member updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },

      deleteMember: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteMember(id)
          await get().listOfMember()
          set({ isLoading: false })
          alertSuccess(res.message || 'Member deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },

      searchMember: async search => {
        set({ isLoading: true })
        try {
          const res = await searchMember(search)
          set({ isLoading: false, member: res.data, pagination: res.pagination })
          alertSuccess(res.message || 'Successfully searched.')
          return res.data
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      }
    }),
    {
      name: 'member-storage',
      partialize: state => ({ member: state.member })
    }
  )
)
