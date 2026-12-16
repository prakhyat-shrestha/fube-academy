import instance from '@/axiosInstance/axiosInstance'

const getErrorMessage = (error: any) => {
  return error?.response?.data?.message || 'something went wrong'
}

export const listBehaviourReport = async (page: number, limit: number) => {
  try {
    const res = await instance({
      url: '/behaviourReport',
      method: 'GET',
      params: { page, limit }
    })
    return res.data
  } catch (err: any) {
    throw new Error(getErrorMessage(err))
  }
}
