import axiosClient from './axiosClient'

// Sending FormData: drop the instance's default JSON header so axios can set
// the multipart boundary itself.
export const submitFeedbackApi = (formData) =>
  axiosClient.post('/feedback/send', formData, { headers: { 'Content-Type': undefined } })
