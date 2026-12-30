import axiosClient from './axiosClient'

const isValidAnimalId = (animalId) =>
  Boolean(animalId) && animalId !== 'undefined' && animalId !== 'null'

const withAnimalId = (animalId, request) =>
  isValidAnimalId(animalId)
    ? request(animalId)
    : Promise.reject(new Error('Animal id is required'))

export const getAnimalsApi = () => axiosClient.get('/animals')

export const createAnimalApi = (data) => axiosClient.post('/animals/add', data)

export const getAnimalDetailApi = (animalId) =>
  withAnimalId(animalId, (id) => axiosClient.get(`/animals/${id}`))

export const updateAnimalApi = (animalId, data) =>
  withAnimalId(animalId, (id) => axiosClient.put(`/animals/${id}`, data))

export const deleteAnimalApi = (animalId) =>
  withAnimalId(animalId, (id) => axiosClient.delete(`/animals/${id}`))

export const setAnimalBreedingDateApi = (animalId, data) =>
  withAnimalId(animalId, (id) => axiosClient.post(`/animals/${id}/breeding-date`, data))

export const clearAnimalBreedingDateApi = (animalId) =>
  withAnimalId(animalId, (id) => axiosClient.delete(`/animals/${id}/breeding-date`))

export const addAnimalExpenseApi = (animalId, data) =>
  withAnimalId(animalId, (id) => axiosClient.post(`/animals/${id}/expenses`, data))
