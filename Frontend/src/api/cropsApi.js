import axiosClient from './axiosClient'

export const getCropsApi = () => axiosClient.get('/crops')

export const createCropApi = (data) => axiosClient.post('/crops/add', data)

export const getCropDetailApi = (cropId) => axiosClient.get(`/crops/${cropId}`)

export const addCropExpenseApi = (cropId, data) => axiosClient.post(`/crops/${cropId}/expenses`, data)

export const addCropSaleApi = (cropId, data) => axiosClient.post(`/crops/${cropId}/sales`, data)

export const addCropSalePaymentApi = (cropId, saleId, data) =>
  axiosClient.post(`/crops/${cropId}/sales/${saleId}/payments`, data)

export const updateCropApi = (cropId, data) => axiosClient.put(`/crops/${cropId}`, data)

export const deleteCropApi = (cropId) => axiosClient.delete(`/crops/${cropId}`)
