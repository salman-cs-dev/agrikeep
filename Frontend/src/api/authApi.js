import axiosClient from './axiosClient'

export const registerApi = (data) => axiosClient.post('/auth/register', data)

export const verifyOtpApi = (data) => axiosClient.post('/auth/verify-otp', data)

export const loginApi = (data) => axiosClient.post('/auth/login', data)

export const googleAuthApi = (code) => axiosClient.post('/auth/google', { code })

export const forgotPasswordApi = (data) => axiosClient.post('/auth/forgot-password', data)

export const verifyPasswordResetOtpApi = (data) =>
  axiosClient.post('/auth/verify-password-reset-otp', data)

export const resetPasswordApi = (data) => axiosClient.post('/auth/reset-password', data)

export const logoutApi = () => axiosClient.post('/auth/logout')
