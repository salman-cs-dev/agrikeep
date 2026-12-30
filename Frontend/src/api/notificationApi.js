import axiosClient from './axiosClient'

export const getNotificationsApi = (params = {}) =>
  axiosClient.get('/notifications', { params })

export const markNotificationReadApi = (id) =>
  axiosClient.patch(`/notifications/${id}/read`)

export const markAllNotificationsReadApi = () =>
  axiosClient.patch('/notifications/read-all')

export const deleteNotificationApi = (id) =>
  axiosClient.delete(`/notifications/${id}`)