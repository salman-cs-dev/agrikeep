import axiosClient from './axiosClient'

export const getProfileApi = () => axiosClient.get('/profile')

// Sending FormData: drop the instance's default JSON header so axios can set
// the multipart boundary itself.
export const updateProfileApi = (formData) =>
  axiosClient.put('/profile', formData, { headers: { 'Content-Type': undefined } })

export const changePasswordApi = (data) => axiosClient.put('/profile/change-password', data)

export const updateLocationApi = (data) => axiosClient.put('/profile/location', data)
