import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { userTypes, userFormTypes } from '@/types/user'
import { PaginationTypes } from '@/types/paginationTypes'
import { addUser, deleteUser, listUser, searchUser, updateUser } from '@/httpMethod/user'
import { alertSuccess, errorMessage } from '@/views/errorHandling/error'

interface userState {
  users: userTypes[]
  isLoading: boolean
  pagination: PaginationTypes

  listOfUser: (page?: number, limit?: number) => Promise<void>
  addUser: (formData: Partial<userFormTypes>) => Promise<void>
  updateUser: (id: number, formData: Partial<userFormTypes>) => Promise<void>
  deleteUser: (id: number) => Promise<void>
  searchUser: (search: string) => Promise<userTypes[] | undefined>
}

export const useUserStore = create<userState>()(
  persist(
    (set, get) => ({
      pagination: { page: 1, limit: 100, total: 0, totalPages: 1 },
      users: [],
      isLoading: false,
      listOfUser: async (page = get().pagination.page, limit = get().pagination.limit) => {
        set({ isLoading: true })
        try {
          const res = await listUser(page, limit)
          set({ isLoading: false, users: res.data, pagination: res.pagination })
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      addUser: async formData => {
        set({ isLoading: true })
        try {
          const res = await addUser(formData)
          await get().listOfUser()
          set({ isLoading: false })
          alertSuccess(res.message || 'User added successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      updateUser: async (id, formData) => {
        set({ isLoading: true })
        try {
          const res = await updateUser(id, formData)
          await get().listOfUser()
          set({ isLoading: false })
          alertSuccess(res.message || 'User updated successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong')
        }
      },
      deleteUser: async id => {
        set({ isLoading: true })
        try {
          const res = await deleteUser(id)
          await get().listOfUser()
          set({ isLoading: false })
          alertSuccess(res.message || 'User deleted successfully.')
        } catch (err: any) {
          set({ isLoading: false })
          errorMessage(err?.message || 'Something went wrong.')
        }
      },
      searchUser: async search => {
        set({ isLoading: true })
        try {
          const res = await searchUser(search)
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
      name: 'user-storage',
      partialize: state => ({ users: state.users })
    }
  )
)
