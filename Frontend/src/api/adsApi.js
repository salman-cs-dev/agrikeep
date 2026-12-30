import axiosClient from './axiosClient'

export const createAdApi = (formData) =>
  axiosClient.post('/ads', formData, { headers: { 'Content-Type': undefined } })

export const payFeeApi = (adId) => axiosClient.post('/ads/pay', { adId })

export const getAdsApi = () => axiosClient.get('/ads')

export const getAdDetailApi = (adId) => axiosClient.get(`/ads/${adId}`)

export const getMyAdsApi = () => axiosClient.get('/ads/my')

export const updateAdStatusApi = (adId, status) =>
  axiosClient.patch(`/ads/${adId}/status`, { status })

export const deleteAdApi = (adId) => axiosClient.delete(`/ads/${adId}`)
