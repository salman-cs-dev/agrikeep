import axios from 'axios'
import env from '@/config/env'
import { emitUnauthorized, emitSessionExpired } from './authEvents'

const axiosClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

axiosClient.interceptors.response.use(
  (response) => {
    const body = response.data

    if (body?.success === true && body.data !== null && body.data !== undefined) {
      response.data =
        typeof body.data === 'object' && !Array.isArray(body.data)
          ? { success: body.success, message: body.message, ...body.data }
          : { success: body.success, message: body.message, data: body.data }
    }

    return response
  },
  (error) => {
    const isAuthRequest = error.config?.url?.startsWith('/auth/')
    const errorCode = error.response?.data?.code

    if (error.response?.status === 401 && !isAuthRequest) {
      if (errorCode === 'SESSION_EXPIRED') {
        emitSessionExpired()
      } else {
        emitUnauthorized()
      }
    }

    return Promise.reject(error)
  },
)

export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Something went wrong. Please try again.'

export default axiosClient
