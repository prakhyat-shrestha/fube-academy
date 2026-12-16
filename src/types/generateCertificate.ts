export interface generateCertificateTypes {
  studentIds: number[]
  subject?: string
}

// for update (the backend schema is `.partial()`)
export type updateCertificateTypes = Partial<generateCertificateTypes>
