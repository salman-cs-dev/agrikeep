import axiosClient from './axiosClient'

export const getHisabTypesApi = () => axiosClient.get('/hisab/types')

export const createHisabTypeApi = (data) => axiosClient.post('/hisab/types', data)

export const updateHisabTypeApi = (typeId, data) => axiosClient.put(`/hisab/types/${typeId}`, data)

export const deleteHisabTypeApi = (typeId) => axiosClient.delete(`/hisab/types/${typeId}`)

export const getPeopleByTypeApi = (typeId) => axiosClient.get(`/hisab/types/${typeId}/people`)

export const createPersonApi = (typeId, data) => axiosClient.post(`/hisab/types/${typeId}/people`, data)

export const getPersonDetailApi = (personId) => axiosClient.get(`/hisab/people/${personId}`)

export const addEntryApi = (personId, data) => axiosClient.post(`/hisab/people/${personId}/entries`, data)

export const addHisabPaymentApi = (personId, data) => axiosClient.post(`/hisab/people/${personId}/payments`, data)

export const addCycleDebtPaymentApi = (personId, cycleId, data) =>
  axiosClient.post(`/hisab/people/${personId}/cycles/${cycleId}/payments`, data)

export const updatePersonApi = (personId, data) => axiosClient.put(`/hisab/people/${personId}`, data)

export const deletePersonApi = (personId) => axiosClient.delete(`/hisab/people/${personId}`)

export const settlePersonApi = (personId) => axiosClient.post(`/hisab/people/${personId}/settle`)
