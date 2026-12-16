export interface assignVehicleTypes {
  id: number
  routeId: number
  vehicleId: number
  isDeleted: boolean
  schoolId: number
  createdBy: number | null
  updatedBy: number | null
  createdAt: string
  updatedAt: string
  route: {
    id: number
    name: string
    farePrice: string
  }
  vehicle: {
    id: number
    vehicleNumber: string
    vehicleModel: string
  }
  created: {
    id: number
    name: string
  } | null
  updated: {
    id: number
    name: string
  } | null
}
