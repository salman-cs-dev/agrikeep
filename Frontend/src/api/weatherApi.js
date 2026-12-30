import axiosClient from './axiosClient'

export const getTodayWeatherApi = () => axiosClient.get('/weather/today')
