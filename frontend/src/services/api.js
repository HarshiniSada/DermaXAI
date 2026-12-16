
import axios from 'axios'

export const API_BASE_URL = 'http://127.0.0.1:8001'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
})

// Backend health check
export async function checkHealth() {
  const response = await api.get('/health')
  return response.data
}

// Trained model availability
export async function getModelStatus() {
  const response = await api.get('/model-status')
  return response.data
}

// Image classification and Grad-CAM
export async function predictImage(file) {
  const formData = new FormData()

  formData.append('file', file)

  const response = await api.post(
    '/predict',
    formData
  )

  return response.data
}

// Evaluation metrics
export async function getMetrics() {
  const response = await api.get('/metrics')
  return response.data
}

// Training accuracy and loss
export async function getTrainingHistory() {
  const response = await api.get('/training-history')
  return response.data
}

// Grad-CAM gallery
export async function getGallery() {
  const response = await api.get('/gallery')
  return response.data
}

// Generate complete image URL
export function getImageUrl(path) {
  return path ? `${API_BASE_URL}${path}` : null
}

// Handle API errors
export function getApiError(error) {
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.'
  }

  if (!error.response) {
    return 'Unable to connect to the backend. Please check whether FastAPI is running.'
  }

  return 'Something went wrong. Please try again.'
}

export default api
