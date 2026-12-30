import axiosClient from './axiosClient'

export const getMandiRatesApi = () => axiosClient.get('/mandi/rates')
