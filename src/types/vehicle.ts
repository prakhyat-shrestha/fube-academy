export interface vehicleStaffTypes {
  id: number
  name: string
  // add these in the backend `staff` select if you want them in the table
  drivingLicenseNumber?: string
  phone?: string
}

export interface vehicleTypes {
  id: number
  vehicleNumber: string
  vehicleModel: string
  yearMade: string | null
  staffId: number
  note: string
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  staff: vehicleStaffTypes
  created: {
    id: number
    name: string
  } | null
  updated: {
    id: number
    name: string
  } | null
}

export interface vehicleFormTypes {
  id: number
  vehicleNumber?: string
  vehicleModel?: string
  yearMade?: string
  staffId?: number
  note?: string
}

// Filters supported by GET /vehicle
export interface vehicleFilterTypes {
  staffId?: number
  vehicleNumber?: string
  vehicleModel?: string
  yearMade?: string
}

export interface vehicleListParams extends vehicleFilterTypes {
  page: number
  limit: number
}
