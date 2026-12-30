import axiosClient from './axiosClient'

export const getFeaturedProductsApi = (limit = 3) =>
  axiosClient.get('/products/featured', { params: { limit } })

export const getProductsApi = (params) =>
  axiosClient.get('/products', { params })

export const getProductApi = (id) =>
  axiosClient.get(`/products/${id}`)

export const getShopApi = (id) =>
  axiosClient.get(`/products/shops/${id}`)