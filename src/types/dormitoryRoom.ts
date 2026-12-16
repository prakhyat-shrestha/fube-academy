export interface dormitoryRoomTypes {
  id: number
  dormitoryId: number
  roomNumber: string
  roomTypeId: number
  numberOfBed: string
  costPerBed: string
  description: string | null
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  dormitory: {
    id: number
    name: string
  }
  roomType: {
    id: number
    roomType: string
  }
  created: {
    id: number
    name: string
  }
  updated: {
    id: number
    name: string
  } | null
}

export interface dormitoryRoomFormTypes {
  id: number
  dormitoryId?: number
  roomNumber?: string
  roomTypeId?: number
  numberOfBed?: string
  costPerBed?: string
  description?: string
}

// Filters supported by GET /dormitoryRoom
export interface dormitoryRoomFilterTypes {
  dormitoryId?: number
  roomTypeId?: number
  roomNumber?: string
}

export interface dormitoryRoomListParams extends dormitoryRoomFilterTypes {
  page: number
  limit: number
}
