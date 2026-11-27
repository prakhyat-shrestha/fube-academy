// a user as returned by the API (password is never needed on the frontend)
export interface userTypes {
  id: number
  name: string | null
  email: string
  phone: string | null
  activeStatus: boolean
  isDeleted: boolean
  schoolId: number
  createdAt: string
  updatedAt: string
}

// create / update payload, matches CreateUserSchema (schoolId comes from the logged in user)
export interface userFormTypes {
  name?: string
  email: string
  password: string
  phone?: string
  isActive?: boolean
}
