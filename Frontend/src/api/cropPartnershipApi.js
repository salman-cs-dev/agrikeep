import axiosClient from './axiosClient'

export const searchCropPartnerApi = (email, cropId) =>
  axiosClient.get('/crops/partnership/search', { params: { email, cropId } })

export const getPartnershipRequestsApi = () => axiosClient.get('/crops/partnership/requests')

export const inviteCropPartnerApi = (cropId, data) =>
  axiosClient.post(`/crops/${cropId}/partnership/invite`, data)

export const acceptPartnershipRequestApi = (id) =>
  axiosClient.post(`/crops/partnership/requests/${id}/accept`)

export const rejectPartnershipRequestApi = (id) =>
  axiosClient.post(`/crops/partnership/requests/${id}/reject`)

export const cancelPartnershipRequestApi = (id) =>
  axiosClient.delete(`/crops/partnership/requests/${id}`)

export const removeCropPartnerApi = (cropId) => axiosClient.delete(`/crops/${cropId}/partnership`)

export const leaveCropPartnershipApi = (cropId) => axiosClient.post(`/crops/${cropId}/partnership/leave`)
