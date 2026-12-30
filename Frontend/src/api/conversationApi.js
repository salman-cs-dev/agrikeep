import axiosClient from './axiosClient'

export const listConversationsApi = () => axiosClient.get('/conversations')

export const startConversationApi = (participantId, adId) =>
  axiosClient.post('/conversations', { participantId, adId })

export const getConversationApi = (conversationId) =>
  axiosClient.get(`/conversations/${conversationId}`)

export const getMessagesApi = (conversationId, params) =>
  axiosClient.get(`/conversations/${conversationId}/messages`, { params })

export const sendMessageApi = (conversationId, data) =>
  axiosClient.post(`/conversations/${conversationId}/messages`, data)

// Sending FormData: drop the instance's default JSON header so axios can set
// the multipart boundary itself.
export const sendAudioMessageApi = (conversationId, formData) =>
  axiosClient.post(`/conversations/${conversationId}/messages/audio`, formData, {
    headers: { 'Content-Type': undefined }
  })

export const sendImageMessageApi = (conversationId, formData) =>
  axiosClient.post(`/conversations/${conversationId}/messages/image`, formData, {
    headers: { 'Content-Type': undefined }
  })

export const markConversationReadApi = (conversationId) =>
  axiosClient.patch(`/conversations/${conversationId}/read`)
